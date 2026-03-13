from django.contrib.auth import authenticate
from rest_framework import serializers
from .models import User
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework import exceptions




class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ("email", "password", "monthly_salary", "start_date")

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(
            username=data["email"],  # because USERNAME_FIELD = email
            password=data["password"]
        )

        if not user:
            raise serializers.ValidationError("Invalid credentials")

        data["user"] = user
        return data
    
class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    # Tell SimpleJWT to use email instead of username
    username_field = 'email'

    def validate(self, attrs):
        email = attrs.get("email")
        password = attrs.get("password")

        if not email or not password:
            raise exceptions.AuthenticationFailed("Email and password are required")

        # Authenticate against Django backend
        user = authenticate(request=self.context.get("request"), email=email, password=password)

        if user is None:
            raise exceptions.AuthenticationFailed("Incorrect credentials")

        # Now call super() with the correct key
        data = super().validate({"email": email, "password": password})

        # Add custom claims
        data["email"] = user.email
        data["is_employee"] = user.is_employee
        return data