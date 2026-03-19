from rest_framework import serializers
from .models import PayoutRequest,Transaction


class PayoutRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = PayoutRequest
        fields = ["id", "amount", "status", "created_at"]
        read_only_fields = ["id", "status", "created_at"]


class AdminUpdatePayoutSerializer(serializers.ModelSerializer):
    class Meta:
        model = PayoutRequest
        fields = ["status"]

    def validate_status(self, value):
        if value not in ["approved", "rejected"]:
            raise serializers.ValidationError("Invalid status")
        return value
    
class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = "__all__"