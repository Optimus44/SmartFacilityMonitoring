"""
Custom User Model for facility monitoring system with role-based access
"""

from django.contrib.auth.models import AbstractUser
from django.db import models

class CustomUser(AbstractUser):
    """
    Custom user model with role-based access control
    """
    ROLE_CHOICES = [
        ('admin', 'Administrator'),
        ('operator', 'Operator'),
        ('viewer', 'Viewer'),
    ]
    
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='viewer',
        help_text='User role for permission management'
    )
    phone_number = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        help_text='Contact phone number for notifications'
    )
    department = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text='Department or team name'
    )
    is_notification_enabled = models.BooleanField(
        default=True,
        help_text='Enable email and in-app notifications'
    )
    sms_notification_enabled = models.BooleanField(
        default=False,
        help_text='Enable SMS notifications (if configured)'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'custom_user'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.get_role_display()})"
    
    def is_admin(self):
        return self.role == 'admin'
    
    def is_operator(self):
        return self.role == 'operator'
    
    def is_viewer(self):
        return self.role == 'viewer'


class NotificationPreference(models.Model):
    """
    Store user notification preferences
    """
    NOTIFICATION_TYPES = [
        ('email', 'Email'),
        ('sms', 'SMS'),
        ('in_app', 'In-App'),
    ]
    
    user = models.OneToOneField(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='notification_preference'
    )
    email_enabled = models.BooleanField(default=True)
    sms_enabled = models.BooleanField(default=False)
    in_app_enabled = models.BooleanField(default=True)
    
    # Alert severity preferences
    notify_critical = models.BooleanField(default=True)
    notify_warning = models.BooleanField(default=True)
    notify_info = models.BooleanField(default=False)
    
    # Quiet hours
    quiet_hours_start = models.TimeField(
        null=True,
        blank=True,
        help_text='Start time for quiet hours (no notifications)'
    )
    quiet_hours_end = models.TimeField(
        null=True,
        blank=True,
        help_text='End time for quiet hours'
    )
    
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'notification_preference'
        verbose_name_plural = 'Notification Preferences'
    
    def __str__(self):
        return f"Notification Preferences for {self.user.username}"
