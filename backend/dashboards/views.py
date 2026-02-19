"""
REST API views for dashboards app
"""

from rest_framework import viewsets, status, filters, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Avg, Count, Q
from django.utils import timezone
from datetime import timedelta

from dashboards.models import DashboardWidget, DashboardSnapshot
from dashboards.serializers import (
    DashboardWidgetSerializer, DashboardSnapshotSerializer,
    DashboardDataSerializer, ChartDataSerializer
)
from servers.models import Server
from sensors.models import SensorReading, Sensor
from notifications.models import Alert


class DashboardWidgetViewSet(viewsets.ModelViewSet):
    """
    ViewSet for dashboard widget management
    """
    
    serializer_class = DashboardWidgetSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['widget_type', 'is_enabled']
    ordering = ['position']
    
    def get_queryset(self):
        """Users only see their own widgets"""
        return DashboardWidget.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        """Set current user when creating widget"""
        serializer.save(user=self.request.user)


class DashboardDataView(generics.GenericAPIView):
    """
    View for getting aggregated dashboard data
    """
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Get dashboard data"""
        # Get active servers
        active_servers = Server.objects.filter(is_active=True)
        total_servers = active_servers.count()
        online_servers = active_servers.filter(status='online').count()
        offline_servers = active_servers.filter(status='offline').count()
        
        # Get alerts
        total_alerts = Alert.objects.count()
        critical_alerts = Alert.objects.filter(severity='critical', status='active').count()
        warning_alerts = Alert.objects.filter(severity='warning', status='active').count()
        
        # Get latest sensor readings for metrics
        latest_cpu = SensorReading.objects.filter(
            sensor__sensor_type='cpu'
        ).order_by('-recorded_at').first()
        
        latest_memory = SensorReading.objects.filter(
            sensor__sensor_type='memory'
        ).order_by('-recorded_at').first()
        
        latest_disk = SensorReading.objects.filter(
            sensor__sensor_type='disk'
        ).order_by('-recorded_at').first()
        
        latest_network = SensorReading.objects.filter(
            sensor__sensor_type__startswith='network'
        ).order_by('-recorded_at').first()
        
        # Get average metrics from last 24 hours
        time_threshold = timezone.now() - timedelta(hours=24)
        
        avg_cpu = SensorReading.objects.filter(
            sensor__sensor_type='cpu',
            recorded_at__gte=time_threshold
        ).aggregate(avg=Avg('value'))['avg'] or 0
        
        avg_memory = SensorReading.objects.filter(
            sensor__sensor_type='memory',
            recorded_at__gte=time_threshold
        ).aggregate(avg=Avg('value'))['avg'] or 0
        
        avg_disk = SensorReading.objects.filter(
            sensor__sensor_type='disk',
            recorded_at__gte=time_threshold
        ).aggregate(avg=Avg('value'))['avg'] or 0
        
        # Get top resource consumers
        cpu_sensors = Sensor.objects.filter(sensor_type='cpu', is_active=True)
        top_cpu = []
        for sensor in cpu_sensors[:5]:
            latest = sensor.readings.order_by('-recorded_at').first()
            if latest:
                top_cpu.append({
                    'server': sensor.server.name,
                    'value': latest.value,
                    'unit': sensor.unit
                })
        
        return Response({
            'total_servers': total_servers,
            'online_servers': online_servers,
            'offline_servers': offline_servers,
            'percentage_online': round(
                (online_servers / total_servers * 100) if total_servers > 0 else 0,
                2
            ),
            'total_alerts': total_alerts,
            'critical_alerts': critical_alerts,
            'warning_alerts': warning_alerts,
            'avg_cpu_usage': round(avg_cpu, 2),
            'avg_memory_usage': round(avg_memory, 2),
            'avg_disk_usage': round(avg_disk, 2),
            'latest_readings': {
                'cpu': {
                    'value': latest_cpu.value if latest_cpu else None,
                    'timestamp': latest_cpu.recorded_at if latest_cpu else None
                },
                'memory': {
                    'value': latest_memory.value if latest_memory else None,
                    'timestamp': latest_memory.recorded_at if latest_memory else None
                },
                'disk': {
                    'value': latest_disk.value if latest_disk else None,
                    'timestamp': latest_disk.recorded_at if latest_disk else None
                },
                'network': {
                    'value': latest_network.value if latest_network else None,
                    'timestamp': latest_network.recorded_at if latest_network else None
                }
            },
            'top_cpu_consumers': top_cpu,
        })


class CPUChartView(generics.GenericAPIView):
    """View for CPU usage chart data"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Get CPU usage chart data"""
        time_threshold = timezone.now() - timedelta(hours=24)
        
        readings = SensorReading.objects.filter(
            sensor__sensor_type='cpu',
            recorded_at__gte=time_threshold
        ).order_by('sensor__server__name', 'recorded_at')
        
        # Group by server
        servers_data = {}
        for reading in readings:
            server_name = reading.sensor.server.name
            if server_name not in servers_data:
                servers_data[server_name] = []
            servers_data[server_name].append({
                'time': reading.recorded_at.strftime('%H:%M'),
                'value': reading.value
            })
        
        # Format for Chart.js
        labels = set()
        for server_data in servers_data.values():
            for point in server_data:
                labels.add(point['time'])
        labels = sorted(list(labels))
        
        datasets = []
        colors = [
            'rgb(75, 192, 192)', 'rgb(255, 99, 132)', 'rgb(54, 162, 235)',
            'rgb(255, 206, 86)', 'rgb(153, 102, 255)', 'rgb(255, 159, 64)'
        ]
        
        for i, (server_name, data) in enumerate(servers_data.items()):
            values = {}
            for point in data:
                values[point['time']] = point['value']
            
            dataset_values = [values.get(label, 0) for label in labels]
            datasets.append({
                'label': server_name,
                'data': dataset_values,
                'borderColor': colors[i % len(colors)],
                'backgroundColor': colors[i % len(colors)].replace('rgb', 'rgba').replace(')', ', 0.1)'),
                'tension': 0.1,
            })
        
        return Response({
            'chart_type': 'line',
            'title': 'CPU Usage % (Last 24 Hours)',
            'labels': labels,
            'datasets': datasets,
            'options': {
                'responsive': True,
                'plugins': {
                    'legend': {'position': 'top'},
                    'title': {'display': True, 'text': 'CPU Usage Trends'}
                },
                'scales': {'y': {'beginAtZero': True, 'max': 100}}
            }
        })


class MemoryChartView(generics.GenericAPIView):
    """View for memory usage chart data"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Get memory usage chart data"""
        time_threshold = timezone.now() - timedelta(hours=24)
        
        readings = SensorReading.objects.filter(
            sensor__sensor_type='memory',
            recorded_at__gte=time_threshold
        ).order_by('sensor__server__name', 'recorded_at')
        
        servers_data = {}
        for reading in readings:
            server_name = reading.sensor.server.name
            if server_name not in servers_data:
                servers_data[server_name] = []
            servers_data[server_name].append({
                'time': reading.recorded_at.strftime('%H:%M'),
                'value': reading.value
            })
        
        labels = set()
        for server_data in servers_data.values():
            for point in server_data:
                labels.add(point['time'])
        labels = sorted(list(labels))
        
        datasets = []
        colors = ['rgb(75, 192, 192)', 'rgb(255, 99, 132)', 'rgb(54, 162, 235)']
        
        for i, (server_name, data) in enumerate(servers_data.items()):
            values = {p['time']: p['value'] for p in data}
            dataset_values = [values.get(label, 0) for label in labels]
            datasets.append({
                'label': server_name,
                'data': dataset_values,
                'borderColor': colors[i % len(colors)],
                'backgroundColor': colors[i % len(colors)].replace('rgb', 'rgba').replace(')', ', 0.1)'),
                'tension': 0.1,
            })
        
        return Response({
            'chart_type': 'line',
            'title': 'Memory Usage % (Last 24 Hours)',
            'labels': labels,
            'datasets': datasets,
            'options': {
                'responsive': True,
                'plugins': {
                    'legend': {'position': 'top'},
                    'title': {'display': True, 'text': 'Memory Usage Trends'}
                },
                'scales': {'y': {'beginAtZero': True, 'max': 100}}
            }
        })


class ServerStatusChartView(generics.GenericAPIView):
    """View for server status distribution"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Get server status distribution"""
        active_servers = Server.objects.filter(is_active=True)
        online = active_servers.filter(status='online').count()
        offline = active_servers.filter(status='offline').count()
        maintenance = active_servers.filter(status='maintenance').count()
        warning = active_servers.filter(status='warning').count()
        
        return Response({
            'chart_type': 'pie',
            'title': 'Server Status Distribution',
            'labels': ['Online', 'Offline', 'Maintenance', 'Warning'],
            'datasets': [{
                'label': 'Servers',
                'data': [online, offline, maintenance, warning],
                'backgroundColor': [
                    'rgba(75, 192, 75, 0.8)',
                    'rgba(255, 99, 99, 0.8)',
                    'rgba(255, 193, 7, 0.8)',
                    'rgba(255, 152, 0, 0.8)',
                ],
            }],
            'options': {
                'responsive': True,
                'plugins': {
                    'legend': {'position': 'right'},
                    'title': {'display': True, 'text': 'Server Status Overview'}
                }
            }
        })


class AlertSeverityChartView(generics.GenericAPIView):
    """View for alert severity distribution"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Get alert severity distribution"""
        critical = Alert.objects.filter(severity='critical', status='active').count()
        warning = Alert.objects.filter(severity='warning', status='active').count()
        info = Alert.objects.filter(severity='info', status='active').count()
        
        return Response({
            'chart_type': 'doughnut',
            'title': 'Alert Severity Distribution',
            'labels': ['Critical', 'Warning', 'Info'],
            'datasets': [{
                'label': 'Alerts',
                'data': [critical, warning, info],
                'backgroundColor': [
                    'rgba(255, 99, 99, 0.8)',
                    'rgba(255, 193, 7, 0.8)',
                    'rgba(33, 150, 243, 0.8)',
                ],
            }],
            'options': {
                'responsive': True,
                'plugins': {
                    'legend': {'position': 'bottom'},
                    'title': {'display': True, 'text': 'Active Alerts by Severity'}
                }
            }
        })
