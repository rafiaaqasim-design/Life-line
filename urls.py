from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

# Import views from apps
from users.views import (
    UserRegistrationView, UserLoginView, GoogleOAuthView,
    UserViewSet, MedicalConditionViewSet
)
from health.views import (
    HealthMetricViewSet, DailyGoalViewSet,
    MentalHealthCheckinViewSet, EmergencyContactViewSet,
    DoctorViewSet, NotificationViewSet
)

# Setup routers
router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'health/conditions', MedicalConditionViewSet, basename='medical-condition')
router.register(r'health/metrics', HealthMetricViewSet, basename='health-metric')
router.register(r'health/goals', DailyGoalViewSet, basename='daily-goal')
router.register(r'health/mental-checkins', MentalHealthCheckinViewSet, basename='mental-health-checkin')
router.register(r'health/emergency-contacts', EmergencyContactViewSet, basename='emergency-contact')
router.register(r'health/doctors', DoctorViewSet, basename='doctor')
router.register(r'health/notifications', NotificationViewSet, basename='notification')

urlpatterns = [
    # Admin
    path('admin/', admin.site.urls),

    # API URLs
    path('api/', include(router.urls)),

    # Authentication
    path('api/auth/register/', UserRegistrationView.as_view(), name='register'),
    path('api/auth/login/', UserLoginView.as_view(), name='login'),
    path('api/auth/google/', GoogleOAuthView.as_view(), name='google-oauth'),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Frontend (serve static files)
    path('', include('django.contrib.staticfiles.urls')),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
