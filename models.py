from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from cryptography.fernet import Fernet
import os

# Encryption key for sensitive health data
ENCRYPTION_KEY = os.getenv('ENCRYPTION_KEY', Fernet.generate_key())
cipher_suite = Fernet(ENCRYPTION_KEY)

class CustomUser(AbstractUser):
    """Extended User model with additional fields"""
    PERSONA_CHOICES = [
        ('kid', 'Kid (10-12)'),
        ('teen', 'Teen (13-19)'),
        ('adult', 'Adult (20-59)'),
        ('senior', 'Senior (60+)'),
        ('pregnancy', 'Pregnancy'),
    ]

    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=15, blank=True)
    date_of_birth = models.DateField()
    persona = models.CharField(max_length=20, choices=PERSONA_CHOICES)
    gender = models.CharField(max_length=10, choices=[('M', 'Male'), ('F', 'Female'), ('Other', 'Other')])

    # Family system
    family_head = models.ForeignKey('self', null=True, blank=True, on_delete=models.SET_NULL, related_name='family_members')
    is_family_head = models.BooleanField(default=False)

    # OAuth
    oauth_provider = models.CharField(max_length=20, blank=True)
    oauth_id = models.CharField(max_length=255, blank=True, unique=True, null=True)

    # Profile data
    profile_picture = models.ImageField(upload_to='profiles/', blank=True)
    bio = models.TextField(blank=True)

    # Health preferences
    notifications_email = models.BooleanField(default=True)
    notifications_inapp = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'users'

    def __str__(self):
        return f"{self.username} ({self.persona})"


class MedicalCondition(models.Model):
    """Medical conditions that users can have"""
    CONDITION_CHOICES = [
        ('hypertension', 'Hypertension (High Blood Pressure)'),
        ('diabetes_type1', 'Diabetes Type 1'),
        ('diabetes_type2', 'Diabetes Type 2'),
        ('asthma', 'Asthma'),
        ('anxiety', 'Anxiety Disorder'),
        ('depression', 'Depression'),
        ('arthritis', 'Arthritis'),
        ('heart_condition', 'Heart Condition'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='medical_conditions')
    condition = models.CharField(max_length=50, choices=CONDITION_CHOICES)
    diagnosed_date = models.DateField()
    notes = models.TextField(blank=True)
    doctor_consultation_required = models.BooleanField(default=True, help_text="Doctor's consultation required for proper diagnosis")
    is_verified_by_doctor = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['user', 'condition']
        db_table = 'medical_conditions'

    def __str__(self):
        return f"{self.user.username} - {self.get_condition_display()}"


class HealthMetric(models.Model):
    """Daily health metrics tracking"""
    METRIC_TYPES = [
        ('steps', 'Steps'),
        ('heart_rate', 'Heart Rate (bpm)'),
        ('blood_pressure', 'Blood Pressure (systolic/diastolic)'),
        ('weight', 'Weight (kg)'),
        ('sleep', 'Sleep (hours)'),
        ('water_intake', 'Water Intake (glasses)'),
        ('exercise', 'Exercise (minutes)'),
        ('temperature', 'Body Temperature (°C)'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='health_metrics')
    metric_type = models.CharField(max_length=50, choices=METRIC_TYPES)
    value = models.CharField(max_length=255)  # encrypted
    unit = models.CharField(max_length=20)
    recorded_at = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'health_metrics'
        ordering = ['-recorded_at']

    def encrypt_value(self, value):
        """Encrypt sensitive health data"""
        return cipher_suite.encrypt(value.encode()).decode()

    def decrypt_value(self):
        """Decrypt sensitive health data"""
        return cipher_suite.decrypt(self.value.encode()).decode()

    def __str__(self):
        return f"{self.user.username} - {self.get_metric_type_display()}"


class DailyGoal(models.Model):
    """Daily health goals for users"""
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='daily_goals')
    goal_text = models.CharField(max_length=255)
    goal_type = models.CharField(max_length=50)  # e.g., 'steps', 'exercise', 'water', 'medication'
    target_value = models.IntegerField()
    current_value = models.IntegerField(default=0)
    completed = models.BooleanField(default=False)
    date = models.DateField(default=timezone.now)

    class Meta:
        db_table = 'daily_goals'
        unique_together = ['user', 'goal_type', 'date']

    def __str__(self):
        return f"{self.user.username} - {self.goal_text}"


class MentalHealthCheckin(models.Model):
    """Daily mental health check-ins for all personas"""
    MOOD_CHOICES = [(i, str(i)) for i in range(1, 11)]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='mental_health_checkins')
    date = models.DateField(default=timezone.now)

    # Age-appropriate mood tracking
    mood = models.IntegerField(choices=MOOD_CHOICES, help_text="1=Very Bad, 10=Excellent")

    # Additional questions (JSON format for flexibility)
    responses = models.JSONField(default=dict, blank=True)  # Store age-appropriate Q&A

    # Notes
    notes = models.TextField(blank=True)

    # Risk flags
    requires_attention = models.BooleanField(default=False)
    alert_sent = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'mental_health_checkins'
        unique_together = ['user', 'date']
        ordering = ['-date']

    def __str__(self):
        return f"{self.user.username} - {self.date} (Mood: {self.mood})"


class MentalHealthAlert(models.Model):
    """Track mental health alerts and thresholds"""
    ALERT_LEVELS = [
        ('info', 'Info'),
        ('warning', 'Warning'),
        ('critical', 'Critical'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='mental_health_alerts')
    checkin = models.ForeignKey(MentalHealthCheckin, on_delete=models.CASCADE, related_name='alerts')
    level = models.CharField(max_length=20, choices=ALERT_LEVELS)
    message = models.TextField()
    resolved = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'mental_health_alerts'

    def __str__(self):
        return f"{self.user.username} - {self.get_level_display()}"


class EmergencyContact(models.Model):
    """Emergency contacts for users"""
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='emergency_contacts')
    name = models.CharField(max_length=255)
    relationship = models.CharField(max_length=100)
    email = models.EmailField()
    phone_number = models.CharField(max_length=15)
    is_primary = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'emergency_contacts'

    def __str__(self):
        return f"{self.user.username} - {self.name}"


class Doctor(models.Model):
    """Doctor information for users"""
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='doctors')
    name = models.CharField(max_length=255)
    specialization = models.CharField(max_length=100)
    email = models.EmailField()
    phone_number = models.CharField(max_length=15)
    clinic_address = models.TextField()
    is_primary = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'doctors'

    def __str__(self):
        return f"{self.user.username} - Dr. {self.name}"


class AlertLog(models.Model):
    """Log all alerts sent to users and emergency contacts"""
    ALERT_TYPES = [
        ('missed_medication', 'Missed Medication'),
        ('abnormal_vitals', 'Abnormal Vitals'),
        ('mental_health_drop', 'Mental Health Drop'),
        ('goal_missed', 'Goal Missed'),
        ('appointment_due', 'Appointment Due'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='alert_logs')
    alert_type = models.CharField(max_length=50, choices=ALERT_TYPES)
    title = models.CharField(max_length=255)
    message = models.TextField()

    # Recipients
    recipient_type = models.CharField(max_length=50)  # 'user', 'family_head', 'emergency_contact', 'doctor'
    recipient_email = models.EmailField()

    # Status
    sent = models.BooleanField(default=False)
    read = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    sent_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'alert_logs'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_alert_type_display()} - {self.user.username}"


class HealthReport(models.Model):
    """Generate PDF health reports for doctor visits"""
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='health_reports')
    report_type = models.CharField(max_length=100)  # e.g., 'weekly', 'monthly', 'custom'
    title = models.CharField(max_length=255)
    period_start = models.DateField()
    period_end = models.DateField()
    report_file = models.FileField(upload_to='reports/')

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'health_reports'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.report_type} ({self.period_start})"


class Notification(models.Model):
    """In-app notifications for users"""
    NOTIFICATION_TYPES = [
        ('alert', 'Alert'),
        ('reminder', 'Reminder'),
        ('achievement', 'Achievement'),
        ('family_update', 'Family Update'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=50, choices=NOTIFICATION_TYPES)
    title = models.CharField(max_length=255)
    message = models.TextField()
    read = models.BooleanField(default=False)
    link = models.CharField(max_length=500, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.title}"
