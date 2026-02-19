"""
Dashboard models for customizable monitoring views
"""

from django.db import models
from accounts.models import CustomUser
from servers.models import Server


class DashboardWidget(models.Model):
    """
    Customizable dashboard widgets for user dashboards
    """
    WIDGET_TYPES = [
        ('system_health', 'System Health Overview'),
        ('cpu_chart', 'CPU Usage Chart'),
        ('memory_chart', 'Memory Usage Chart'),
        ('disk_chart', 'Disk Usage Chart'),
        ('network_chart', 'Network Traffic Chart'),
        ('alerts_widget', 'Active Alerts'),
        ('server_list', 'Server Status List'),
        ('temperature_chart', 'Temperature Chart'),
        ('power_consumption', 'Power Consumption'),
    ]
    
    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='dashboard_widgets'
    )
    
    widget_type = models.CharField(
        max_length=50,
        choices=WIDGET_TYPES,
        help_text='Type of widget'
    )
    
    title = models.CharField(
        max_length=200,
        help_text='Widget title'
    )
    
    position = models.IntegerField(
        default=0,
        help_text='Order on dashboard'
    )
    
    is_enabled = models.BooleanField(
        default=True,
        help_text='Is widget displayed?'
    )
    
    refresh_interval = models.IntegerField(
        default=30,
        help_text='Refresh interval in seconds'
    )
    
    # Configuration for filtered data
    servers = models.ManyToManyField(
        Server,
        blank=True,
        help_text='Specific servers to display (empty = all)'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'dashboard_widget'
        ordering = ['user', 'position']
        unique_together = ('user', 'position')
    
    def __str__(self):
        return f"{self.user.username} - {self.get_widget_type_display()}"


class DashboardSnapshot(models.Model):
    """
    Store periodic snapshots of dashboard metrics for historical analysis
    """
    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='dashboard_snapshots'
    )
    
    # Summary metrics
    total_servers = models.IntegerField(
        help_text='Total monitored servers'
    )
    
    online_servers = models.IntegerField(
        help_text='Number of online servers'
    )
    
    offline_servers = models.IntegerField(
        help_text='Number of offline servers'
    )
    
    active_alerts = models.IntegerField(
        default=0,
        help_text='Number of active alerts'
    )
    
    critical_alerts = models.IntegerField(
        default=0,
        help_text='Number of critical alerts'
    )
    
    avg_cpu_usage = models.FloatField(
        default=0,
        help_text='Average CPU usage %'
    )
    
    avg_memory_usage = models.FloatField(
        default=0,
        help_text='Average memory usage %'
    )
    
    avg_disk_usage = models.FloatField(
        default=0,
        help_text='Average disk usage %'
    )
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'dashboard_snapshot'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
        ]
        verbose_name_plural = 'Dashboard Snapshots'
    
    def __str__(self):
        return f"Snapshot for {self.user.username} at {self.created_at}"
