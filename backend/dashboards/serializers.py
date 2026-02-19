"""
Serializers for dashboards app REST API
"""

from rest_framework import serializers
from dashboards.models import DashboardWidget, DashboardSnapshot


class DashboardWidgetSerializer(serializers.ModelSerializer):
    """Serializer for DashboardWidget model"""
    
    widget_type_display = serializers.CharField(
        source='get_widget_type_display',
        read_only=True
    )
    
    class Meta:
        model = DashboardWidget
        fields = [
            'id', 'user', 'widget_type', 'widget_type_display', 'title',
            'position', 'is_enabled', 'refresh_interval', 'servers',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']


class DashboardSnapshotSerializer(serializers.ModelSerializer):
    """Serializer for DashboardSnapshot model"""
    
    class Meta:
        model = DashboardSnapshot
        fields = [
            'id', 'user', 'total_servers', 'online_servers',
            'offline_servers', 'active_alerts', 'critical_alerts',
            'avg_cpu_usage', 'avg_memory_usage', 'avg_disk_usage',
            'created_at'
        ]
        read_only_fields = [
            'id', 'user', 'created_at'
        ]


class DashboardDataSerializer(serializers.Serializer):
    """Serializer for aggregated dashboard data"""
    
    # Dashboard summary
    total_servers = serializers.IntegerField()
    online_servers = serializers.IntegerField()
    offline_servers = serializers.IntegerField()
    
    # Alert summary
    total_alerts = serializers.IntegerField()
    critical_alerts = serializers.IntegerField()
    warning_alerts = serializers.IntegerField()
    
    # Average metrics
    avg_cpu_usage = serializers.FloatField()
    avg_memory_usage = serializers.FloatField()
    avg_disk_usage = serializers.FloatField()
    
    # Latest readings
    latest_cpu_reading = serializers.DictField()
    latest_memory_reading = serializers.DictField()
    latest_disk_reading = serializers.DictField()
    latest_network_reading = serializers.DictField()
    
    # Top issues
    top_cpu_consumers = serializers.ListField()
    top_memory_consumers = serializers.ListField()


class ChartDataSerializer(serializers.Serializer):
    """Serializer for chart data"""
    
    chart_type = serializers.CharField()
    title = serializers.CharField()
    labels = serializers.ListField(
        child=serializers.CharField()
    )
    datasets = serializers.ListField(
        child=serializers.DictField()
    )
    options = serializers.DictField()
