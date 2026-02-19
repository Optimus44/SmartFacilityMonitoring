"""
Serializers for sensors app REST API
"""

from rest_framework import serializers
from sensors.models import Sensor, SensorReading


class SensorReadingSerializer(serializers.ModelSerializer):
    """Serializer for SensorReading model"""
    
    sensor_type = serializers.CharField(
        source='sensor.get_sensor_type_display',
        read_only=True
    )
    sensor_name = serializers.CharField(
        source='sensor.sensor_type',
        read_only=True
    )
    
    class Meta:
        model = SensorReading
        fields = [
            'id', 'sensor', 'sensor_type', 'sensor_name',
            'value', 'is_anomaly', 'recorded_at', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class SensorSerializer(serializers.ModelSerializer):
    """Serializer for Sensor model"""
    
    sensor_type_display = serializers.CharField(
        source='get_sensor_type_display',
        read_only=True
    )
    
    latest_reading = serializers.SerializerMethodField()
    
    class Meta:
        model = Sensor
        fields = [
            'id', 'server', 'sensor_type', 'sensor_type_display',
            'unit', 'is_active', 'created_at', 'updated_at',
            'latest_reading'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_latest_reading(self, obj):
        """Get the latest reading for this sensor"""
        latest = obj.get_latest_reading()
        if latest:
            return SensorReadingSerializer(latest).data
        return None


class SensorDetailSerializer(SensorSerializer):
    """Extended serializer for sensor detail views"""
    
    readings_count = serializers.SerializerMethodField()
    average_value = serializers.SerializerMethodField()
    
    class Meta(SensorSerializer.Meta):
        fields = SensorSerializer.Meta.fields + [
            'readings_count', 'average_value'
        ]
    
    def get_readings_count(self, obj):
        """Count total readings for this sensor"""
        return obj.readings.count()
    
    def get_average_value(self, obj):
        """Get average value for the last 24 hours"""
        return obj.get_average_value(minutes=1440)


class BulkSensorReadingSerializer(serializers.Serializer):
    """Serializer for bulk creating sensor readings"""
    
    sensor_id = serializers.IntegerField()
    value = serializers.FloatField()
    recorded_at = serializers.DateTimeField()
    is_anomaly = serializers.BooleanField(default=False)
    
    def validate_sensor_id(self, value):
        """Validate that sensor exists"""
        try:
            Sensor.objects.get(id=value)
        except Sensor.DoesNotExist:
            raise serializers.ValidationError(f"Sensor with id {value} does not exist")
        return value
