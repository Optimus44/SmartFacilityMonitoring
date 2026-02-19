"""
Sensor and sensor reading models for continuous monitoring
"""

from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from servers.models import Server


class Sensor(models.Model):
    """
    Represents a sensor attached to a server that collects data
    """
    SENSOR_TYPES = [
        ('cpu', 'CPU Usage %'),
        ('memory', 'Memory Usage %'),
        ('disk', 'Disk Usage %'),
        ('network_in', 'Network Input (Mbps)'),
        ('network_out', 'Network Output (Mbps)'),
        ('temperature', 'Temperature (°C)'),
        ('power', 'Power Consumption (Watts)'),
    ]
    
    UNIT_CHOICES = [
        ('%', 'Percentage'),
        ('Mbps', 'Megabits per Second'),
        ('°C', 'Celsius'),
        ('W', 'Watts'),
        ('GB', 'Gigabytes'),
    ]
    
    server = models.ForeignKey(
        Server,
        on_delete=models.CASCADE,
        related_name='sensors'
    )
    
    sensor_type = models.CharField(
        max_length=50,
        choices=SENSOR_TYPES,
        help_text='Type of sensor'
    )
    
    unit = models.CharField(
        max_length=20,
        choices=UNIT_CHOICES,
        help_text='Measurement unit'
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text='Is this sensor actively collecting data?'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'sensor'
        unique_together = ('server', 'sensor_type')
        ordering = ['server', 'sensor_type']
        indexes = [
            models.Index(fields=['server', 'created_at']),
            models.Index(fields=['is_active']),
        ]
    
    def __str__(self):
        return f"{self.server.name} - {self.get_sensor_type_display()}"
    
    @classmethod
    def get_active_sensors(cls):
        return cls.objects.filter(is_active=True)
    
    def get_latest_reading(self):
        """Get the most recent sensor reading"""
        return self.readings.order_by('-recorded_at').first()
    
    def get_average_value(self, minutes=60):
        """Get average sensor value for the last N minutes"""
        from django.utils import timezone
        from datetime import timedelta
        
        time_threshold = timezone.now() - timedelta(minutes=minutes)
        readings = self.readings.filter(recorded_at__gte=time_threshold)
        
        if not readings.exists():
            return None
        
        total = sum(r.value for r in readings)
        return total / readings.count()


class SensorReading(models.Model):
    """
    Represents a single reading from a sensor at a point in time
    """
    sensor = models.ForeignKey(
        Sensor,
        on_delete=models.CASCADE,
        related_name='readings'
    )
    
    value = models.FloatField(
        validators=[MinValueValidator(-273.15)],  # Absolute zero for temperature
        help_text='Sensor reading value'
    )
    
    is_anomaly = models.BooleanField(
        default=False,
        help_text='Is this reading considered anomalous?'
    )
    
    recorded_at = models.DateTimeField(
        db_index=True,
        help_text='When this reading was recorded'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'sensor_reading'
        ordering = ['-recorded_at']
        indexes = [
            models.Index(fields=['sensor', '-recorded_at']),
            models.Index(fields=['recorded_at']),
            models.Index(fields=['is_anomaly']),
        ]
        verbose_name = 'Sensor Reading'
        verbose_name_plural = 'Sensor Readings'
    
    def __str__(self):
        return f"{self.sensor} - {self.value} {self.sensor.unit} at {self.recorded_at}"
    
    @classmethod
    def get_readings_for_server(cls, server_id, sensor_type=None, hours=24):
        """Get sensor readings for a server"""
        from django.utils import timezone
        from datetime import timedelta
        
        time_threshold = timezone.now() - timedelta(hours=hours)
        
        query = cls.objects.filter(
            sensor__server_id=server_id,
            recorded_at__gte=time_threshold
        )
        
        if sensor_type:
            query = query.filter(sensor__sensor_type=sensor_type)
        
        return query.order_by('recorded_at')
    
    @classmethod
    def get_latest_readings_for_server(cls, server_id):
        """Get the latest reading for each sensor of a server"""
        from django.db.models import Max
        
        sensors = Sensor.objects.filter(server_id=server_id, is_active=True)
        readings = {}
        
        for sensor in sensors:
            latest = sensor.readings.order_by('-recorded_at').first()
            if latest:
                readings[sensor.sensor_type] = latest.value
        
        return readings
