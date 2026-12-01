from rest_framework import serializers

from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password", "role",
                  "phone_number", "id_number", "location"]

    def validate_role(self, value):
        if value not in (User.Role.PRODUCER, User.Role.BUYER):
            raise serializers.ValidationError("Role must be producer or buyer.")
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