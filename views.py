from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Q
from django.core.mail import send_mail
from django.utils import timezone
from datetime import timedelta, datetime

from .models import (
    CustomUser, MedicalCondition, HealthMetric, DailyGoal,
    MentalHealthCheckin, EmergencyContact, Doctor, AlertLog,
    HealthReport, Notification, MentalHealthAlert
)
from .serializers import (
    UserSerializer, UserRegistrationSerializer, MedicalConditionSerializer,
    HealthMetricSerializer, DailyGoalSerializer, MentalHealthCheckinSerializer,
    EmergencyContactSerializer, DoctorSerializer, NotificationSerializer
)


class UserRegistrationView(generics.CreateAPIView):
    """User registration endpoint"""
    permission_classes = [AllowAny]
    serializer_class = UserRegistrationSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)


class UserLoginView(generics.GenericAPIView):
    """User login with email and password"""
    permission_classes = [AllowAny]
    serializer_class = UserSerializer

    def post(self, request, *args, **kwargs):
        email = request.data.get('email')
        password = request.data.get('password')

        try:
            user = CustomUser.objects.get(email=email)
            if user.check_password(password):
                refresh = RefreshToken.for_user(user)
                return Response({
                    'user': UserSerializer(user).data,
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                }, status=status.HTTP_200_OK)
            else:
                return Response(
                    {'error': 'Invalid credentials'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class GoogleOAuthView(generics.GenericAPIView):
    """Google OAuth authentication"""
    permission_classes = [AllowAny]

    def post(self, request):
        token = request.data.get('token')

        # Verify Google token
        from google.auth.transport import requests
        from google.oauth2 import id_token

        try:
            idinfo = id_token.verify_oauth2_token(
                token,
                requests.Request(),
                settings.GOOGLE_OAUTH_CLIENT_ID
            )

            email = idinfo['email']
            first_name = idinfo.get('given_name', '')
            last_name = idinfo.get('family_name', '')
            picture = idinfo.get('picture', '')

            user, created = CustomUser.objects.get_or_create(
                email=email,
                defaults={
                    'username': email.split('@')[0],
                    'first_name': first_name,
                    'last_name': last_name,
                    'oauth_provider': 'google',
                    'oauth_id': idinfo['sub'],
                }
            )

            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'created': created,
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class UserViewSet(viewsets.ModelViewSet):
    """User profile management"""
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # If user is family head, can view all family members
        if user.is_family_head:
            return CustomUser.objects.filter(
                Q(id=user.id) | Q(family_head=user)
            )
        return CustomUser.objects.filter(id=user.id)

    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user profile"""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def family_members(self, request):
        """Get family members (Family Head only)"""
        if not request.user.is_family_head:
            return Response(
                {'error': 'Only Family Head can view family members'},
                status=status.HTTP_403_FORBIDDEN
            )

        members = CustomUser.objects.filter(family_head=request.user)
        serializer = self.get_serializer(members, many=True)
        return Response(serializer.data)


class MedicalConditionViewSet(viewsets.ModelViewSet):
    """Medical condition management"""
    serializer_class = MedicalConditionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # Family Head can view all members' conditions
        if user.is_family_head:
            return MedicalCondition.objects.filter(
                Q(user=user) | Q(user__family_head=user)
            )
        return MedicalCondition.objects.filter(user=user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class HealthMetricViewSet(viewsets.ModelViewSet):
    """Health metrics tracking"""
    serializer_class = HealthMetricSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_family_head:
            return HealthMetric.objects.filter(
                Q(user=user) | Q(user__family_head=user)
            )
        return HealthMetric.objects.filter(user=user)

    def perform_create(self, serializer):
        metric = serializer.save(user=self.request.user)
        # Check for abnormal vitals
        self._check_abnormal_vitals(metric)

    def _check_abnormal_vitals(self, metric):
        """Check if vitals are abnormal and send alerts"""
        user = metric.user
        abnormal = False
        alert_message = ""

        if metric.metric_type == 'blood_pressure':
            # Age-wise thresholds
            if user.persona == 'kid':
                normal_systolic = (90, 110)
            elif user.persona == 'teen':
                normal_systolic = (100, 120)
            elif user.persona == 'senior':
                normal_systolic = (130, 160)
            else:
                normal_systolic = (110, 140)

            # Check if user has hypertension
            if user.medical_conditions.filter(condition='hypertension').exists():
                normal_systolic = (120, 180)

        # Create alert if abnormal
        if abnormal:
            self._create_alert(user, alert_message)

    def _create_alert(self, user, message):
        """Create and send alert"""
        try:
            # Send email to user
            send_mail(
                'Health Alert - Lifeline',
                message,
                'noreply@lifeline.health',
                [user.email],
                fail_silently=True,
            )

            # Create notification
            Notification.objects.create(
                user=user,
                notification_type='alert',
                title='Health Alert',
                message=message
            )

            # If user is minor, alert family head
            if user.family_head:
                send_mail(
                    f'Health Alert - {user.first_name}',
                    f"{user.first_name}: {message}",
                    'noreply@lifeline.health',
                    [user.family_head.email],
                    fail_silently=True,
                )

        except Exception as e:
            print(f"Error sending alert: {e}")


class DailyGoalViewSet(viewsets.ModelViewSet):
    """Daily goals management"""
    serializer_class = DailyGoalSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        today = timezone.now().date()
        if user.is_family_head:
            return DailyGoal.objects.filter(
                Q(user=user) | Q(user__family_head=user),
                date=today
            )
        return DailyGoal.objects.filter(user=user, date=today)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['post'])
    def mark_complete(self, request):
        """Mark goal as complete"""
        goal_id = request.data.get('goal_id')
        try:
            goal = DailyGoal.objects.get(id=goal_id, user=request.user)
            goal.completed = True
            goal.save()
            return Response({'status': 'Goal marked complete'})
        except DailyGoal.DoesNotExist:
            return Response({'error': 'Goal not found'}, status=status.HTTP_404_NOT_FOUND)


class MentalHealthCheckinViewSet(viewsets.ModelViewSet):
    """Mental health check-ins"""
    serializer_class = MentalHealthCheckinSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_family_head:
            return MentalHealthCheckin.objects.filter(
                Q(user=user) | Q(user__family_head=user)
            )
        return MentalHealthCheckin.objects.filter(user=user)

    def perform_create(self, serializer):
        checkin = serializer.save(user=self.request.user)
        # Analyze mental health data
        self._analyze_mental_health(checkin)

    def _analyze_mental_health(self, checkin):
        """Analyze mental health and create alerts if needed"""
        user = checkin.user

        # Age-wise thresholds
        thresholds = {
            'kid': {'warning': 4, 'critical': 2},
            'teen': {'warning': 5, 'critical': 3},
            'adult': {'warning': 4, 'critical': 2},
            'senior': {'warning': 3, 'critical': 1},
            'pregnancy': {'warning': 4, 'critical': 2},
        }

        threshold = thresholds.get(user.persona, {'warning': 4, 'critical': 2})

        if checkin.mood <= threshold['critical']:
            level = 'critical'
            message = f"Critical mental health alert for {user.first_name}: Mood score is {checkin.mood}"
        elif checkin.mood <= threshold['warning']:
            level = 'warning'
            message = f"Mental health warning for {user.first_name}: Mood score is {checkin.mood}"
        else:
            return

        # Create alert
        alert = MentalHealthAlert.objects.create(
            user=user,
            checkin=checkin,
            level=level,
            message=message
        )

        # Send notifications
        self._send_mental_health_alert(user, alert, message)

    def _send_mental_health_alert(self, user, alert, message):
        """Send mental health alert to user and contacts"""
        try:
            # Alert user
            send_mail(
                'Mental Health Check-in Alert',
                message,
                'noreply@lifeline.health',
                [user.email],
                fail_silently=True,
            )

            # Alert family head if user is minor
            if user.family_head:
                send_mail(
                    f'Mental Health Alert - {user.first_name}',
                    message,
                    'noreply@lifeline.health',
                    [user.family_head.email],
                    fail_silently=True,
                )

            # Alert doctor if critical
            if alert.level == 'critical':
                doctors = Doctor.objects.filter(user=user, is_primary=True)
                for doctor in doctors:
                    send_mail(
                        f'Patient Mental Health Alert - {user.first_name}',
                        message,
                        'noreply@lifeline.health',
                        [doctor.email],
                        fail_silently=True,
                    )

        except Exception as e:
            print(f"Error sending mental health alert: {e}")

    @action(detail=False, methods=['get'])
    def today_checkin(self, request):
        """Get today's check-in"""
        today = timezone.now().date()
        checkin = MentalHealthCheckin.objects.filter(
            user=request.user,
            date=today
        ).first()
        if checkin:
            serializer = self.get_serializer(checkin)
            return Response(serializer.data)
        return Response({'message': 'No check-in for today'}, status=status.HTTP_404_NOT_FOUND)


class EmergencyContactViewSet(viewsets.ModelViewSet):
    """Emergency contact management"""
    serializer_class = EmergencyContactSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return EmergencyContact.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class DoctorViewSet(viewsets.ModelViewSet):
    """Doctor information management"""
    serializer_class = DoctorSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Doctor.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    """Notifications management"""
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=False, methods=['post'])
    def mark_read(self, request):
        """Mark notification as read"""
        notification_id = request.data.get('notification_id')
        try:
            notification = Notification.objects.get(id=notification_id, user=request.user)
            notification.read = True
            notification.save()
            return Response({'status': 'Notification marked as read'})
        except Notification.DoesNotExist:
            return Response({'error': 'Notification not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        """Mark all notifications as read"""
        Notification.objects.filter(user=request.user, read=False).update(read=True)
        return Response({'status': 'All notifications marked as read'})
