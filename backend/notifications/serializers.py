"""
Serializers for notifications app REST API
"""

from rest_framework import serializers
from notifications.models import Alert, Notification, NotificationLog


class AlertSerializer(serializers.ModelSerializer):
    """Serializer for Alert model"""
    
    severity_display = serializers.CharField(
        source='get_severity_display',
        read_only=True
    )
    status_display = serializers.CharField(
        source='get_status_display',
        read_only=True
    )
    server_name = serializers.CharField(
        source='server.name',
        read_only=True
    )
    acknowledged_by_name = serializers.CharField(
        source='acknowledged_by.get_full_name',
        read_only=True,
        allow_null=True
    )
    
    class Meta:
        model = Alert
        fields = [
            'id', 'server', 'server_name', 'alert_type', 'severity',
            'severity_display', 'message', 'metric_name', 'metric_value',
            'threshold_value', 'status', 'status_display',
            'created_at', 'acknowledged_at', 'resolved_at',
            'acknowledged_by', 'acknowledged_by_name', 'resolution_notes'
        ]
        read_only_fields = [
            'id', 'created_at', 'acknowledged_at', 'resolved_at'
        ]


class AlertCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating alerts"""
    
    class Meta:
        model = Alert
        fields = [
            'server', 'alert_type', 'severity', 'message',
            'metric_name', 'metric_value', 'threshold_value'
        ]


class AlertDetailSerializer(AlertSerializer):
    """Extended serializer for alert detail views"""
    
    notifications_count = serializers.SerializerMethodField()
    
    class Meta(AlertSerializer.Meta):
        fields = AlertSerializer.Meta.fields + ['notifications_count']
    
    def get_notifications_count(self, obj):
        """Count notifications sent for this alert"""
        return obj.notifications.count()


class NotificationSerializer(serializers.ModelSerializer):
    """Serializer for Notification model"""
    
    notification_type_display = serializers.CharField(
        source='get_notification_type_display',
        read_only=True
    )
    status_display = serializers.CharField(
        source='get_status_display',
        read_only=True
    )
    user_name = serializers.CharField(
        source='user.get_full_name',
        read_only=True
    )
    alert_details = AlertSerializer(
        source='alert',
        read_only=True
    )
    
    class Meta:
        model = Notification
        fields = [
            'id', 'alert', 'alert_details', 'user', 'user_name',
            'notification_type', 'notification_type_display',
            'subject', 'message', 'status', 'status_display',
            'is_read', 'sent_at', 'read_at', 'error_message',
            'created_at'
        ]
        read_only_fields = [
            'id', 'sent_at', 'read_at', 'error_message', 'created_at'
        ]


class NotificationUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating notification read status"""
    
    class Meta:
        model = Notification
        fields = ['is_read']


class NotificationLogSerializer(serializers.ModelSerializer):
    """Serializer for NotificationLog model"""
    
    notification_type_display = serializers.CharField(
        source='get_notification_type_display',
        read_only=True
    )
    status_display = serializers.CharField(
        source='get_status_display',
        read_only=True
    )
    
    class Meta:
        model = NotificationLog
        fields = [
            'id', 'notification', 'notification_type',
            'notification_type_display', 'recipient', 'status',
            'status_display', 'message', 'error_message', 'created_at'
        ]
        read_only_fields = [
            'id', 'notification', 'created_at'
        ]
