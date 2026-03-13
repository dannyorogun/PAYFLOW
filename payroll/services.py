from datetime import date
from django.db.models import Sum
from .models import PayoutRequest


def calculate_earned_salary(user):
    if not user.start_date:
        return 0

    today = date.today()

    days_worked = (today - user.start_date).days
    if days_worked < 0:
        days_worked = 0

    daily_rate = user.monthly_salary / 30
    earned = daily_rate * min(days_worked, 30)

    return earned


def calculate_total_withdrawn(user):
    total = PayoutRequest.objects.filter(
        user=user,
        status="approved"
    ).aggregate(total=Sum("amount"))["total"]

    return total or 0