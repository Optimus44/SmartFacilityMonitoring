"""
REST API views for notifications app
"""

from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.db.models import Q, Count

from notifications.models import Alert, Notification, NotificationLog
from notifications.serializers import (
    AlertSerializer, AlertDetailSerializer, AlertCreateSerializer,
    NotificationSerializer, NotificationUpdateSerializer,
    NotificationLogSerializer
)


class AlertViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Alert CRUD operations
    
    List: GET /api/alerts/
    Create: POST /api/alerts/
    Retrieve: GET /api/alerts/{id}/
    Update: PUT /api/alerts/{id}/
    Partial Update: PATCH /api/alerts/{id}/
    """
    
    queryset = Alert.objects.all()
    serializer_class = AlertSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['server', 'severity', 'status']
    search_fields = ['alert_type', 'message', 'metric_name']
    ordering_fields = ['created_at', 'severity', 'status']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'create':
            return AlertCreateSerializer
        elif self.action == 'retrieve':
            return AlertDetailSerializer
        return AlertSerializer
    
    @action(detail=False, methods=['get'])
    def active(self, request):
        """Get all active alerts"""
        alerts = Alert.get_active_alerts()
        serializer = AlertSerializer(alerts, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def critical(self, request):
        """Get all critical alerts"""
        alerts = Alert.get_critical_alerts()
        serializer = AlertSerializer(alerts, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get alert statistics"""
        total_alerts = Alert.objects.count()
        active_alerts = Alert.objects.filter(status='active').count()
        critical_alerts = Alert.objects.filter(severity='critical', status='active').count()
        warning_alerts = Alert.objects.filter(severity='warning', status='active').count()
        
        # Alerts by server
        alerts_by_severity = Alert.objects.filter(
            status='active'
        ).values('severity').annotate(count=Count('id'))
        
        return Response({
            'total_alerts': total_alerts,
            'active_alerts': active_alerts,
            'critical_alerts': critical_alerts,
            'warning_alerts': warning_alerts,
            'by_severity': list(alerts_by_severity),
        })
    
    @action(detail=True, methods=['post'])
    def acknowledge(self, request, pk=None):
        """Acknowledge an alert"""
        alert = self.get_object()
        alert.acknowledge(request.user)
        return Response(
            {'status': 'Alert acknowledged'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=True, methods=['post'])
    def resolve(self, request, pk=None):
        """Resolve an alert"""
        alert = self.get_object()
        notes = request.data.get('notes', '')
        alert.resolve(request.user, notes)
        return Response(
            {'status': 'Alert resolved'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['post'])
    def bulk_acknowledge(self, request):
        """Acknowledge multiple alerts"""
        alert_ids = request.data.get('alert_ids', [])
        alerts = Alert.objects.filter(id__in=alert_ids, status='active')
        
        count = 0
        for alert in alerts:
            alert.acknowledge(request.user)
            count += 1
        
        return Response(
            {'status': f'{count} alerts acknowledged'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['get'])
    def for_server(self, request):
        """Get alerts for a specific server"""
        server_id = request.query_params.get('server_id')
        if not server_id:
            return Response(
                {'error': 'server_id query parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        status_filter = request.query_params.get('status')
        alerts = Alert.objects.filter(server_id=server_id)
        
        if status_filter:
            alerts = alerts.filter(status=status_filter)
        
        serializer = AlertSerializer(alerts.order_by('-created_at'), many=True)
        return Response(serializer.data)


class NotificationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Notification operations
    """
    
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['notification_type', 'status', 'is_read']
    ordering_fields = ['created_at']
    ordering = ['-created_at']
    
    def get_queryset(self):
        """Users only see their own notifications"""
        return Notification.objects.filter(user=self.request.user)
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'partial_update' or self.action == 'update':
            return NotificationUpdateSerializer
        return NotificationSerializer
    
    @action(detail=False, methods=['get'])
    def unread(self, request):
        """Get unread notifications for current user"""
        notifications = Notification.get_unread_for_user(request.user)
        serializer = self.get_serializer(notifications, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get notification summary for current user"""
        user_notifications = Notification.objects.filter(user=request.user)
        
        return Response({
            'total': user_notifications.count(),
            'unread': user_notifications.filter(is_read=False).count(),
            'pending': user_notifications.filter(status='pending').count(),
            'by_type': dict(
                user_notifications.values('notification_type').annotate(
                    count=Count('id')
                ).values_list('notification_type', 'count')
            ),
        })
    
    @action(detail=True, methods=['post'])
    def mark_as_read(self, request, pk=None):
        """Mark a notification as read"""
        notification = self.get_object()
        notification.mark_as_read()
        return Response(
            {'status': 'Notification marked as read'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['post'])
    def mark_all_as_read(self, request):
        """Mark all unread notifications as read"""
        notifications = Notification.objects.filter(
            user=request.user,
            is_read=False
        )
        count = notifications.update(is_read=True, read_at=timezone.now())
        
        return Response(
            {'status': f'{count} notifications marked as read'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['delete'])
    def clear_read(self, request):
        """Delete all read notifications"""
        notifications = Notification.objects.filter(
            user=request.user,
            is_read=True
        )
        count, _ = notifications.delete()
        
        return Response(
            {'status': f'{count} notifications deleted'},
            status=status.HTTP_200_OK
        )


class NotificationLogViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for viewing NotificationLog (read-only audit trail)
    """
    
    queryset = NotificationLog.objects.all()
    serializer_class = NotificationLogSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['notification_type', 'status']
    ordering_fields = ['created_at']
    ordering = ['-created_at']
