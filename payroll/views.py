from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from .models import AuditLog, Notification, PayoutRequest, Transaction
from .serializers import PayoutRequestSerializer, AdminUpdatePayoutSerializer, TransactionSerializer
from django.contrib.auth import get_user_model
from django.db.models import Sum
from rest_framework.generics import ListAPIView
from django_filters.rest_framework import DjangoFilterBackend # type: ignore
from rest_framework.filters import OrderingFilter
import csv
from django.http import HttpResponse
from datetime import date, datetime, timezone
from django.db import models  # ✅ add this
from django.utils import timezone

def calculate_earned_salary(user):
    if not user.monthly_salary:
        return 0

    now = timezone.now()

    # ✅ Start of current month
    start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    # If user joined AFTER month started, use their start_date
    if user.start_date:
        user_start = datetime.combine(user.start_date, datetime.min.time())
        user_start = timezone.make_aware(user_start)

        start_time = max(start_of_month, user_start)
    else:
        start_time = start_of_month

    seconds_worked = (now - start_time).total_seconds()

    seconds_in_month = 30 * 24 * 60 * 60

    earned = (float(user.monthly_salary) / seconds_in_month) * seconds_worked

    # 🔒 Cap at monthly salary
    earned = min(earned, float(user.monthly_salary))

    return round(earned, 2)

def calculate_total_withdrawn(user):
    """
    Calculate total amount user has already withdrawn this month.
    """
    total = PayoutRequest.objects.filter(
        user=user,
        status="approved",
        created_at__month=date.today().month,
        created_at__year=date.today().year
    ).aggregate(total=models.Sum("amount"))["total"] or 0
    return float(total)

class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        earned = calculate_earned_salary(user)
        withdrawn = calculate_total_withdrawn(user)
        available = earned - withdrawn

        recent_requests = PayoutRequest.objects.filter(
            user=user
        ).order_by("-created_at")[:5]

        return Response({
            "monthly_salary": user.monthly_salary,
            "earned": earned,
            "withdrawn": withdrawn,
            "available": available,
            "recent_requests": PayoutRequestSerializer(
                recent_requests,
                many=True
            ).data
        })

class CreatePayoutRequestView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        amount = request.data.get("amount")

        if not amount:
            return Response({"error": "Amount is required"}, status=400)

        try:
            amount = float(amount)
        except:
            return Response({"error": "Invalid amount"}, status=400)

        earned = calculate_earned_salary(user)
        withdrawn = calculate_total_withdrawn(user)
        available = round(earned - withdrawn, 2)

        print("Amount:", amount)
        print("Available:", available)

        if amount > available:
            return Response(
                {"error": f"You can only withdraw ${available}"},
                status=400
            )

        serializer = PayoutRequestSerializer(data={"amount": amount})

        if serializer.is_valid():
            serializer.save(user=user)
            return Response(serializer.data)

        print("Serializer Errors:", serializer.errors)
        return Response(serializer.errors, status=400)
    
class AdminUpdatePayoutView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        payout = get_object_or_404(PayoutRequest, pk=pk)

        previous_status = payout.status

        serializer = AdminUpdatePayoutSerializer(
            payout,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            updated_payout = serializer.save()

            # ✅ Only trigger once when moving to approved
            if (
                previous_status != "approved"
                and serializer.validated_data.get("status") == "approved"
            ):

                Transaction.objects.create(
                    user=updated_payout.user,
                    transaction_type="withdrawal",
                    amount=updated_payout.amount,
                    reference=f"PAYOUT-{updated_payout.id}"
                )

                Notification.objects.create(
                    user=updated_payout.user,
                    message=f"Your payout of {updated_payout.amount} has been approved."
                )

                AuditLog.objects.create(
                    user=request.user,
                    action=f"Approved payout {updated_payout.id}"
                )

            return Response(serializer.data)

        return Response(serializer.errors, status=400)

 
class TransactionHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        transactions = request.user.transactions.all().order_by("-created_at")

        return Response(
            TransactionSerializer(transactions, many=True).data
        )
    
class AdminSummaryView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):

        User = get_user_model()

        total_users = User.objects.count()

        total_approved = PayoutRequest.objects.filter(
            status="approved"
        ).aggregate(total=Sum("amount"))["total"] or 0

        total_pending = PayoutRequest.objects.filter(
            status="pending"
        ).count()

        return Response({
            "total_users": total_users,
            "total_approved_payouts": total_approved,
            "total_pending_requests": total_pending
        })
    
class AdminPayoutListView(ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = PayoutRequestSerializer
    queryset = PayoutRequest.objects.all()

    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ["status", "user"]
    ordering_fields = ["created_at", "amount"]


class ExportPayoutCSVView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):

        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="payouts.csv"'

        writer = csv.writer(response)
        writer.writerow(["User", "Amount", "Status", "Created At"])

        payouts = PayoutRequest.objects.all()

        for payout in payouts:
            writer.writerow([
                payout.user.email,
                payout.amount,
                payout.status,
                payout.created_at
            ])

        return response