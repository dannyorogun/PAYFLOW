from datetime import datetime, timezone
from django.db.models import Sum
from .models import PayoutRequest


def calculate_earned_salary(user):
    if not user.start_date:
        return 0

    now = timezone.now()
    start = datetime.combine(user.start_date, datetime.min.time())
    start = timezone.make_aware(start)

    seconds_worked = (now - start).total_seconds()

    seconds_in_month = 30 * 24 * 60 * 60

    earned = (float(user.monthly_salary) / seconds_in_month) * seconds_worked

    # 🔒 Cap at monthly salary
    earned = min(earned, float(user.monthly_salary))

    return round(earned, 2)


def calculate_total_withdrawn(user):
    total = PayoutRequest.objects.filter(
        user=user,
        status="approved"
    ).aggregate(total=Sum("amount"))["total"]

    return total or 0