"""
URL configuration for facility_monitoring project.

REST API endpoints for the smart facility monitoring system
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter

# Import viewsets from all apps
from servers.views import ServerViewSet, AlertThresholdViewSet
from sensors.views import SensorViewSet, SensorReadingViewSet
from accounts.views import UserViewSet, LoginView, LogoutView, NotificationPreferenceViewSet
from notifications.views import AlertViewSet, NotificationViewSet, NotificationLogViewSet
from dashboards.views import (
    DashboardWidgetViewSet, DashboardDataView, CPUChartView, MemoryChartView,
    ServerStatusChartView, AlertSeverityChartView
)

# Create router and register viewsets
router = DefaultRouter()

# Register servers app viewsets
router.register(r'servers', ServerViewSet, basename='server')
router.register(r'alert-thresholds', AlertThresholdViewSet, basename='alert-threshold')

# Register sensors app viewsets
router.register(r'sensors', SensorViewSet, basename='sensor')
router.register(r'sensor-readings', SensorReadingViewSet, basename='sensor-reading')

# Register accounts app viewsets (except login/logout)
router.register(r'users', UserViewSet, basename='user')
router.register(r'notification-preferences', NotificationPreferenceViewSet, basename='notification-preference')

# Register notifications app viewsets
router.register(r'alerts', AlertViewSet, basename='alert')
router.register(r'notifications', NotificationViewSet, basename='notification')
router.register(r'notification-logs', NotificationLogViewSet, basename='notification-log')

# Register dashboards app viewsets
router.register(r'dashboard-widgets', DashboardWidgetViewSet, basename='dashboard-widget')

urlpatterns = [
    # Admin
    path('admin/', admin.site.urls),
    
    # API
    path('api/', include(router.urls)),
    
    # API Authentication
    path('api/auth/login/', LoginView.as_view(), name='login'),
    path('api/auth/logout/', LogoutView.as_view(), name='logout'),
    path('api-auth/', include('rest_framework.urls')),
    
    # Dashboard endpoints
    path('api/dashboard/data/', DashboardDataView.as_view(), name='dashboard-data'),
    path('api/charts/cpu/', CPUChartView.as_view(), name='cpu-chart'),
    path('api/charts/memory/', MemoryChartView.as_view(), name='memory-chart'),
    path('api/charts/server-status/', ServerStatusChartView.as_view(), name='server-status-chart'),
    path('api/charts/alert-severity/', AlertSeverityChartView.as_view(), name='alert-severity-chart'),
    
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
