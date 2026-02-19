"""
Serializers for servers app REST API
"""

from rest_framework import serializers
from servers.models import Server, AlertThreshold


class AlertThresholdSerializer(serializers.ModelSerializer):
    """Serializer for AlertThreshold model"""
    
    sensor_type_display = serializers.CharField(
        source='get_sensor_type_display',
        read_only=True
    )
    
    class Meta:
        model = AlertThreshold
        fields = [
            'id', 'server', 'sensor_type', 'sensor_type_display',
            'warning_threshold', 'critical_threshold', 'is_enabled',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ServerSerializer(serializers.ModelSerializer):
    """Serializer for Server model"""
    
    status_display = serializers.CharField(
        source='get_status_display',
        read_only=True
    )
    alert_thresholds = AlertThresholdSerializer(
        many=True,
        read_only=True
    )
    
    class Meta:
        model = Server
        fields = [
            'id', 'name', 'hostname', 'ip_address', 'location',
            'description', 'cpu_cores', 'cpu_model', 'ram_gb', 'disk_gb',
            'status', 'status_display', 'is_active', 'last_heartbeat',
            'created_at', 'updated_at', 'alert_thresholds'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'last_heartbeat']


class ServerDetailSerializer(ServerSerializer):
    """Extended serializer for server detail views with relationships"""
    
    sensor_count = serializers.SerializerMethodField()
    active_alerts_count = serializers.SerializerMethodField()
    
    class Meta(ServerSerializer.Meta):
        fields = ServerSerializer.Meta.fields + [
            'sensor_count', 'active_alerts_count'
        ]
    
    def get_sensor_count(self, obj):
        """Count active sensors for this server"""
        return obj.sensors.filter(is_active=True).count()
    
    def get_active_alerts_count(self, obj):
        """Count active alerts for this server"""
        return obj.alerts.filter(status='active').count()


class ServerListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views"""
    
    status_display = serializers.CharField(
        source='get_status_display',
        read_only=True
    )
    
    class Meta:
        model = Server
        fields = [
            'id', 'name', 'hostname', 'ip_address', 'location',
            'status', 'status_display', 'is_active', 'cpu_cores',
            'ram_gb', 'disk_gb'
        ]
