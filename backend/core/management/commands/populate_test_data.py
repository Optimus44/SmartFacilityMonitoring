"""
Management command to populate the database with test data.
Usage: python manage.py populate_test_data
"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta
import random

from accounts.models import CustomUser, NotificationPreference
from servers.models import Server, AlertThreshold
from sensors.models import Sensor, SensorReading
from notifications.models import Alert, Notification

User = get_user_model()


class Command(BaseCommand):
    help = 'Populate database with test data for facility monitoring system'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Starting test data population...'))
        
        # Create users
        self.create_users()
        
        # Create servers
        self.create_servers()
        
        # Create sensors and readings
        self.create_sensors_and_readings()
        
        # Create alert thresholds
        self.create_alert_thresholds()
        
        # Create sample alerts
        self.create_sample_alerts()
        
        self.stdout.write(self.style.SUCCESS('Test data population completed successfully!'))

    def create_users(self):
        """Create test users with different roles"""
        self.stdout.write('Creating users...')
        
        users_data = [
            {
                'username': 'admin',
                'email': 'admin@example.com',
                'password': 'AdminPass123!',
                'role': 'admin',
                'first_name': 'Admin',
                'last_name': 'User'
            },
            {
                'username': 'operator1',
                'email': 'operator1@example.com',
                'password': 'OperatorPass123!',
                'role': 'operator',
                'first_name': 'John',
                'last_name': 'Operator'
            },
            {
                'username': 'operator2',
                'email': 'operator2@example.com',
                'password': 'OperatorPass123!',
                'role': 'operator',
                'first_name': 'Jane',
                'last_name': 'Operator'
            },
            {
                'username': 'viewer',
                'email': 'viewer@example.com',
                'password': 'ViewerPass123!',
                'role': 'viewer',
                'first_name': 'View',
                'last_name': 'Only'
            }
        ]
        
        created_count = 0
        for user_data in users_data:
            password = user_data.pop('password')
            if not User.objects.filter(username=user_data['username']).exists():
                user = User.objects.create_user(**user_data, password=password)
                NotificationPreference.objects.create(user=user)
                created_count += 1
                self.stdout.write(f"  Created user: {user_data['username']}")
        
        self.stdout.write(self.style.SUCCESS(f'  {created_count} users created'))

    def create_servers(self):
        """Create test servers"""
        self.stdout.write('Creating servers...')
        
        servers_data = [
            {
                'name': 'prod-web-01',
                'hostname': 'web01.datacenter.local',
                'ip_address': '192.168.1.101',
                'location': 'Rack A1',
                'cpu_cores': 16,
                'ram_gb': 64,
                'disk_gb': 500,
                'status': 'online'
            },
            {
                'name': 'prod-web-02',
                'hostname': 'web02.datacenter.local',
                'ip_address': '192.168.1.102',
                'location': 'Rack A2',
                'cpu_cores': 16,
                'ram_gb': 64,
                'disk_gb': 500,
                'status': 'online'
            },
            {
                'name': 'prod-db-01',
                'hostname': 'db01.datacenter.local',
                'ip_address': '192.168.1.201',
                'location': 'Rack B1',
                'cpu_cores': 32,
                'ram_gb': 128,
                'disk_gb': 2000,
                'status': 'online'
            },
            {
                'name': 'prod-cache-01',
                'hostname': 'cache01.datacenter.local',
                'ip_address': '192.168.1.301',
                'location': 'Rack C1',
                'cpu_cores': 8,
                'ram_gb': 32,
                'disk_gb': 200,
                'status': 'online'
            },
            {
                'name': 'prod-api-01',
                'hostname': 'api01.datacenter.local',
                'ip_address': '192.168.1.401',
                'location': 'Rack D1',
                'cpu_cores': 12,
                'ram_gb': 48,
                'disk_gb': 300,
                'status': 'online'
            }
        ]
        
        created_count = 0
        for server_data in servers_data:
            if not Server.objects.filter(hostname=server_data['hostname']).exists():
                Server.objects.create(**server_data)
                created_count += 1
                self.stdout.write(f"  Created server: {server_data['name']}")
        
        self.stdout.write(self.style.SUCCESS(f'  {created_count} servers created'))

    def create_sensors_and_readings(self):
        """Create sensors and sample readings for each server"""
        self.stdout.write('Creating sensors and readings...')
        
        sensor_types = ['cpu', 'memory', 'disk', 'network', 'temperature', 'power']
        servers = Server.objects.all()
        created_sensor_count = 0
        created_readings_count = 0
        
        for server in servers:
            for sensor_type in sensor_types:
                sensor, created = Sensor.objects.get_or_create(
                    server=server,
                    sensor_type=sensor_type,
                    defaults={
                        'unit': '%' if sensor_type in ['cpu', 'memory', 'disk'] 
                               else 'Mbps' if sensor_type == 'network'
                               else '°C' if sensor_type == 'temperature'
                               else 'W',
                        'is_active': True
                    }
                )
                if created:
                    created_sensor_count += 1
                
                # Create readings for last 24 hours
                now = timezone.now()
                for hours_ago in range(24):
                    for minute_offset in [0, 15, 30, 45]:
                        reading_time = now - timedelta(hours=hours_ago, minutes=minute_offset)
                        
                        # Generate realistic values based on sensor type
                        if sensor_type == 'cpu':
                            value = random.uniform(10, 85)
                        elif sensor_type == 'memory':
                            value = random.uniform(20, 80)
                        elif sensor_type == 'disk':
                            value = random.uniform(30, 70)
                        elif sensor_type == 'network':
                            value = random.uniform(50, 800)
                        elif sensor_type == 'temperature':
                            value = random.uniform(20, 35)
                        else:  # power
                            value = random.uniform(100, 500)
                        
                        # Create reading if doesn't exist
                        if not SensorReading.objects.filter(
                            sensor=sensor,
                            recorded_at=reading_time
                        ).exists():
                            SensorReading.objects.create(
                                sensor=sensor,
                                value=value,
                                is_anomaly=value > 80 if sensor_type in ['cpu', 'memory', 'disk'] else False,
                                recorded_at=reading_time
                            )
                            created_readings_count += 1
        
        self.stdout.write(self.style.SUCCESS(f'  {created_sensor_count} sensors created'))
        self.stdout.write(self.style.SUCCESS(f'  {created_readings_count} readings created'))

    def create_alert_thresholds(self):
        """Create alert thresholds for servers"""
        self.stdout.write('Creating alert thresholds...')
        
        thresholds_config = {
            'cpu': {'warning': 70, 'critical': 85},
            'memory': {'warning': 75, 'critical': 90},
            'disk': {'warning': 80, 'critical': 95},
            'network': {'warning': 600, 'critical': 800},
            'temperature': {'warning': 30, 'critical': 35},
            'power': {'warning': 400, 'critical': 500}
        }
        
        servers = Server.objects.all()
        created_count = 0
        
        for server in servers:
            for sensor_type, thresholds in thresholds_config.items():
                threshold, created = AlertThreshold.objects.get_or_create(
                    server=server,
                    sensor_type=sensor_type,
                    defaults={
                        'warning_threshold': thresholds['warning'],
                        'critical_threshold': thresholds['critical']
                    }
                )
                if created:
                    created_count += 1
        
        self.stdout.write(self.style.SUCCESS(f'  {created_count} alert thresholds created'))

    def create_sample_alerts(self):
        """Create sample alerts"""
        self.stdout.write('Creating sample alerts...')
        
        servers = Server.objects.all()[:3]  # Create alerts for first 3 servers
        created_count = 0
        
        alert_types = [
            ('HIGH_CPU', 'critical', 'CPU usage exceeds critical threshold'),
            ('HIGH_MEMORY', 'warning', 'Memory usage is increasing'),
            ('DISK_FULL', 'critical', 'Disk space running out'),
            ('HIGH_TEMP', 'warning', 'Temperature above normal'),
        ]
        
        for server in servers:
            for alert_type, severity, message in alert_types:
                if not Alert.objects.filter(
                    server=server,
                    alert_type=alert_type,
                    status__in=['open', 'acknowledged']
                ).exists():
                    alert = Alert.objects.create(
                        server=server,
                        alert_type=alert_type,
                        severity=severity,
                        message=message,
                        metric_name=alert_type.lower(),
                        metric_value=random.uniform(80, 95),
                        threshold_value=85.0
                    )
                    created_count += 1
        
        self.stdout.write(self.style.SUCCESS(f'  {created_count} sample alerts created'))
