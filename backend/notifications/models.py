"""
Alert and notification models for the monitoring system
"""

from django.db import models
from django.utils import timezone
from servers.models import Server
from accounts.models import CustomUser


class Alert(models.Model):
    """
    Represents an alert triggered by sensor threshold violations
    """
    SEVERITY_CHOICES = [
        ('info', 'Information'),
        ('warning', 'Warning'),
        ('critical', 'Critical'),
    ]
    
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('acknowledged', 'Acknowledged'),
        ('resolved', 'Resolved'),
    ]
    
    server = models.ForeignKey(
        Server,
        on_delete=models.CASCADE,
        related_name='alerts'
    )
    
    alert_type = models.CharField(
        max_length=100,
        help_text='Type of alert (e.g., HIGH_CPU, LOW_MEMORY)'
    )
    
    severity = models.CharField(
        max_length=20,
        choices=SEVERITY_CHOICES,
        default='warning',
        help_text='Alert severity level'
    )
    
    message = models.TextField(
        help_text='Detailed alert message'
    )
    
    metric_name = models.CharField(
        max_length=100,
        help_text='Which metric triggered this alert'
    )
    
    metric_value = models.FloatField(
        help_text='The value that triggered the alert'
    )
    
    threshold_value = models.FloatField(
        help_text='The threshold that was exceeded'
    )
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='active',
        help_text='Current alert status'
    )
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    acknowledged_at = models.DateTimeField(null=True, blank=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    
    acknowledged_by = models.ForeignKey(
        CustomUser,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='acknowledged_alerts'
    )
    
    resolution_notes = models.TextField(
        blank=True,
        null=True,
        help_text='Notes on resolution'
    )
    
    class Meta:
        db_table = 'alert'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['server', '-created_at']),
            models.Index(fields=['status', '-created_at']),
            models.Index(fields=['severity', '-created_at']),
        ]
    
    def __str__(self):
        return f"{self.server.name} - {self.alert_type} ({self.get_severity_display()})"
    
    def acknowledge(self, user):
        """Mark alert as acknowledged"""
        self.status = 'acknowledged'
        self.acknowledged_at = timezone.now()
        self.acknowledged_by = user
        self.save()
    
    def resolve(self, user, notes=''):
        """Mark alert as resolved"""
        self.status = 'resolved'
        self.resolved_at = timezone.now()
        self.resolution_notes = notes
        self.save()
    
    def is_active(self):
        return self.status == 'active'
    
    def is_critical(self):
        return self.severity == 'critical'
    
    @classmethod
    def get_active_alerts(cls):
        return cls.objects.filter(status='active').order_by('-created_at')
    
    @classmethod
    def get_critical_alerts(cls):
        return cls.objects.filter(severity='critical', status='active')


class Notification(models.Model):
    """
    Track notifications sent to users about alerts
    """
    NOTIFICATION_TYPES = [
        ('email', 'Email'),
        ('sms', 'SMS'),
        ('in_app', 'In-App'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('sent', 'Sent'),
        ('failed', 'Failed'),
        ('read', 'Read'),
    ]
    
    alert = models.ForeignKey(
        Alert,
        on_delete=models.CASCADE,
        related_name='notifications',
        null=True,
        blank=True
    )
    
    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    
    notification_type = models.CharField(
        max_length=20,
        choices=NOTIFICATION_TYPES,
        help_text='Type of notification'
    )
    
    subject = models.CharField(
        max_length=255,
        help_text='Notification subject/title'
    )
    
    message = models.TextField(
        help_text='Notification message'
    )
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )
    
    is_read = models.BooleanField(
        default=False,
        help_text='Has the user read this notification?'
    )
    
    error_message = models.TextField(
        blank=True,
        null=True,
        help_text='Error message if notification failed to send'
    )
    
    sent_at = models.DateTimeField(null=True, blank=True)
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'notification'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['is_read', '-created_at']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.notification_type} to {self.user.username} - {self.subject}"
    
    def mark_as_read(self):
        """Mark notification as read"""
        self.is_read = True
        self.read_at = timezone.now()
        self.status = 'read'
        self.save()
    
    def mark_as_sent(self):
        """Mark notification as successfully sent"""
        self.status = 'sent'
        self.sent_at = timezone.now()
        self.save()
    
    def mark_as_failed(self, error_msg=''):
        """Mark notification as failed"""
        self.status = 'failed'
        self.error_message = error_msg
        self.save()
    
    @classmethod
    def get_unread_for_user(cls, user):
        return cls.objects.filter(user=user, is_read=False).order_by('-created_at')


class NotificationLog(models.Model):
    """
    Log all notification attempts for audit trail
    """
    NOTIFICATION_METHODS = [
        ('email', 'Email'),
        ('sms', 'SMS'),
        ('in_app', 'In-App'),
    ]
    
    STATUS_CHOICES = [
        ('success', 'Success'),
        ('failed', 'Failed'),
        ('skipped', 'Skipped'),
    ]
    
    notification = models.ForeignKey(
        Notification,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='logs'
    )
    
    notification_type = models.CharField(
        max_length=20,
        choices=NOTIFICATION_METHODS
    )
    
    recipient = models.CharField(
        max_length=255,
        help_text='Email address or phone number'
    )
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='success'
    )
    
    message = models.TextField(
        help_text='Notification message sent'
    )
    
    error_message = models.TextField(
        blank=True,
        null=True,
        help_text='Error details if failed'
    )
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'notification_log'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', '-created_at']),
            models.Index(fields=['notification_type', '-created_at']),
        ]
        verbose_name_plural = 'Notification Logs'
    
    def __str__(self):
        return f"{self.get_notification_type_display()} to {self.recipient} - {self.get_status_display()}"
