from rest_framework import serializers

from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password", "role",
                  "phone_number", "id_number", "location"]

    def validate_username(self, value):
        if len(value) < 4:
            raise serializers.ValidationError(
                "Username must be at least 4 characters."
            )
        if not value[0].isalpha():
            raise serializers.ValidationError(
                "Username must start with a letter."
            )
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                "This username is already taken."
            )
        return value

    def validate_role(self, value):
        if value not in (User.Role.PRODUCER, User.Role.BUYER):
            raise serializers.ValidationError("Role must be producer or buyer.")
        return value

    def validate_id_number(self, value):
        if value and User.objects.filter(id_number=value).exists():
            raise serializers.ValidationError(
                "An account with this ID number already exists."
            )
        return value

    def validate_email(self, value):
        if value and User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )
        return value

    def validate_phone_number(self, value):
        if value and User.objects.filter(phone_number=value).exists():
            raise serializers.ValidationError(
                "An account with this phone number already exists."
            )
        return value

    def validate(self, data):
        if data.get("role") == User.Role.PRODUCER:
            if not (data.get("phone_number") and data.get("id_number") and data.get("location")):
                raise serializers.ValidationError(
                    "Producers must give phone number, ID number and location."
                )
        return data

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.is_approved = user.role == User.Role.BUYER
        user.save()
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "role",
                  "phone_number", "location", "is_approved"]