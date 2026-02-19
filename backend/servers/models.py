"""
Server and infrastructure models for data center monitoring
"""

from django.db import models
from django.utils import timezone


class Server(models.Model):
    """
    Represents a physical or virtual server in the data center
    """
    STATUS_CHOICES = [
        ('online', 'Online'),
        ('offline', 'Offline'),
        ('maintenance', 'Maintenance'),
        ('warning', 'Warning'),
    ]
    
    name = models.CharField(
        max_length=100,
        unique=True,
        help_text='Server name/identifier'
    )
    hostname = models.CharField(
        max_length=255,
        unique=True,
        help_text='Server hostname'
    )
    ip_address = models.GenericIPAddressField(
        help_text='IPv4 or IPv6 address'
    )
    location = models.CharField(
        max_length=200,
        help_text='Physical location in data center'
    )
    description = models.TextField(
        blank=True,
        null=True,
        help_text='Additional server details'
    )
    
    # Hardware specs
    cpu_cores = models.IntegerField(
        default=1,
        help_text='Number of CPU cores'
    )
    cpu_model = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text='CPU model name'
    )
    ram_gb = models.IntegerField(
        default=0,
        help_text='RAM in gigabytes'
    )
    disk_gb = models.IntegerField(
        default=0,
        help_text='Total disk storage in gigabytes'
    )
    
    # Status
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='online',
        help_text='Server operational status'
    )
    is_active = models.BooleanField(
        default=True,
        help_text='Is server actively monitored?'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_heartbeat = models.DateTimeField(
        null=True,
        blank=True,
        help_text='Last time server was responsive'
    )
    
    class Meta:
        db_table = 'server'
        ordering = ['name']
        indexes = [
            models.Index(fields=['status', 'is_active']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.name} ({self.ip_address}) - {self.get_status_display()}"
    
    def is_online(self):
        return self.status == 'online'
    
    @classmethod
    def get_online_servers(cls):
        return cls.objects.filter(status='online', is_active=True)
    
    @classmethod
    def get_servers_by_status(cls, status):
        return cls.objects.filter(status=status, is_active=True)


class AlertThreshold(models.Model):
    """
    Define alert thresholds for different sensor types per server
    """
    SEVERITY_LEVELS = [
        ('info', 'Information'),
        ('warning', 'Warning'),
        ('critical', 'Critical'),
    ]
    
    SENSOR_TYPES = [
        ('cpu', 'CPU Usage %'),
        ('memory', 'Memory Usage %'),
        ('disk', 'Disk Usage %'),
        ('network', 'Network Traffic (Mbps)'),
        ('temperature', 'Temperature (°C)'),
    ]
    
    server = models.ForeignKey(
        Server,
        on_delete=models.CASCADE,
        related_name='alert_thresholds'
    )
    sensor_type = models.CharField(
        max_length=50,
        choices=SENSOR_TYPES,
        help_text='Type of sensor to monitor'
    )
    
    # Threshold values
    warning_threshold = models.FloatField(
        help_text='Warning threshold value'
    )
    critical_threshold = models.FloatField(
        help_text='Critical threshold value'
    )
    
    is_enabled = models.BooleanField(
        default=True,
        help_text='Is this threshold actively monitored?'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'alert_threshold'
        unique_together = ('server', 'sensor_type')
        ordering = ['server', 'sensor_type']
    
    def __str__(self):
        return f"{self.server.name} - {self.get_sensor_type_display()} (⚠️ {self.warning_threshold}, 🔴 {self.critical_threshold})"
    
    def get_severity_for_value(self, value):
        """Determine severity level for a given value"""
        if value >= self.critical_threshold:
            return 'critical'
        elif value >= self.warning_threshold:
            return 'warning'
        return 'info'
