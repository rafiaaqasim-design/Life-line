from rest_framework import serializers
from .models import (
    CustomUser, MedicalCondition, HealthMetric, DailyGoal,
    MentalHealthCheckin, EmergencyContact, Doctor, Notification
)


class UserSerializer(serializers.ModelSerializer):
    """Serialize user data"""
    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'date_of_birth', 'persona', 'gender', 'phone_number',
            'profile_picture', 'bio', 'is_family_head', 'family_head'
        ]
        read_only_fields = ['id']


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serialize user registration data"""
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = CustomUser
        fields = [
            'username', 'email', 'password', 'password2', 'first_name',
            'last_name', 'date_of_birth', 'persona', 'gender', 'phone_number'
        ]

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match'})
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        user = CustomUser(**validated_data)
        user.set_password(password)
        user.save()
        return user


class MedicalConditionSerializer(serializers.ModelSerializer):
    """Serialize medical condition data"""
    class Meta:
        model = MedicalCondition
        fields = [
            'id', 'condition', 'diagnosed_date', 'notes',
            'doctor_consultation_required', 'is_verified_by_doctor'
        ]
        read_only_fields = ['id']


class HealthMetricSerializer(serializers.ModelSerializer):
    """Serialize health metric data"""
    class Meta:
        model = HealthMetric
        fields = [
            'id', 'metric_type', 'value', 'unit', 'recorded_at', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class DailyGoalSerializer(serializers.ModelSerializer):
    """Serialize daily goal data"""
    class Meta:
        model = DailyGoal
        fields = [
            'id', 'goal_text', 'goal_type', 'target_value',
            'current_value', 'completed', 'date'
        ]
        read_only_fields = ['id']


class MentalHealthCheckinSerializer(serializers.ModelSerializer):
    """Serialize mental health check-in data"""
    class Meta:
        model = MentalHealthCheckin
        fields = [
            'id', 'mood', 'responses', 'notes', 'date',
            'requires_attention', 'alert_sent', 'created_at'
        ]
        read_only_fields = ['id', 'created_at', 'requires_attention', 'alert_sent']


class EmergencyContactSerializer(serializers.ModelSerializer):
    """Serialize emergency contact data"""
    class Meta:
        model = EmergencyContact
        fields = [
            'id', 'name', 'relationship', 'email', 'phone_number', 'is_primary'
        ]
        read_only_fields = ['id']


class DoctorSerializer(serializers.ModelSerializer):
    """Serialize doctor information"""
    class Meta:
        model = Doctor
        fields = [
            'id', 'name', 'specialization', 'email', 'phone_number',
            'clinic_address', 'is_primary'
        ]
        read_only_fields = ['id']


class NotificationSerializer(serializers.ModelSerializer):
    """Serialize notification data"""
    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type', 'title', 'message', 'read', 'link', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
