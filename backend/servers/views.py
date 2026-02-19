"""
REST API views for servers app
"""

from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Count, Avg
from django.utils import timezone
from datetime import timedelta

from servers.models import Server, AlertThreshold
from servers.serializers import (
    ServerSerializer, ServerDetailSerializer, ServerListSerializer,
    AlertThresholdSerializer
)


class ServerViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Server CRUD operations
    
    List: GET /api/servers/
    Create: POST /api/servers/
    Retrieve: GET /api/servers/{id}/
    Update: PUT /api/servers/{id}/
    Partial Update: PATCH /api/servers/{id}/
    Delete: DELETE /api/servers/{id}/
    """
    
    queryset = Server.objects.all()
    serializer_class = ServerSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'is_active', 'location']
    search_fields = ['name', 'hostname', 'ip_address', 'location']
    ordering_fields = ['name', 'status', 'created_at']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'retrieve':
            return ServerDetailSerializer
        elif self.action == 'list':
            return ServerListSerializer
        return ServerSerializer
    
    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get summary statistics about all servers"""
        total_servers = Server.objects.filter(is_active=True).count()
        online_servers = Server.objects.filter(status='online', is_active=True).count()
        offline_servers = Server.objects.filter(status='offline', is_active=True).count()
        
        # Get average resource usage
        avg_cpu_cores = Server.objects.filter(is_active=True).aggregate(
            avg=Avg('cpu_cores')
        )['avg'] or 0
        avg_ram = Server.objects.filter(is_active=True).aggregate(
            avg=Avg('ram_gb')
        )['avg'] or 0
        
        return Response({
            'total_servers': total_servers,
            'online_servers': online_servers,
            'offline_servers': offline_servers,
            'percentage_online': round(
                (online_servers / total_servers * 100) if total_servers > 0 else 0,
                2
            ),
            'average_cpu_cores': round(avg_cpu_cores, 2),
            'average_ram_gb': round(avg_ram, 2),
        })
    
    @action(detail=True, methods=['get'])
    def latest_metrics(self, request, pk=None):
        """Get latest sensor readings for a specific server"""
        server = self.get_object()
        
        # Get latest readings for each sensor type
        from sensors.models import SensorReading, Sensor
        
        sensor_data = {}
        for sensor in server.sensors.filter(is_active=True):
            latest_reading = sensor.readings.order_by('-recorded_at').first()
            if latest_reading:
                sensor_data[sensor.get_sensor_type_display()] = {
                    'value': latest_reading.value,
                    'unit': sensor.unit,
                    'recorded_at': latest_reading.recorded_at
                }
        
        return Response({
            'server': ServerSerializer(server).data,
            'metrics': sensor_data
        })
    
    @action(detail=True, methods=['get'])
    def alerts(self, request, pk=None):
        """Get all alerts for a specific server"""
        server = self.get_object()
        alerts = server.alerts.all()
        
        # Filter by status if provided
        status_filter = request.query_params.get('status')
        if status_filter:
            alerts = alerts.filter(status=status_filter)
        
        from notifications.serializers import AlertSerializer
        serializer = AlertSerializer(alerts, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def mark_online(self, request, pk=None):
        """Mark server as online"""
        server = self.get_object()
        server.status = 'online'
        server.last_heartbeat = timezone.now()
        server.save()
        return Response(
            {'status': 'Server marked as online'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=True, methods=['post'])
    def mark_offline(self, request, pk=None):
        """Mark server as offline"""
        server = self.get_object()
        server.status = 'offline'
        server.save()
        return Response(
            {'status': 'Server marked as offline'},
            status=status.HTTP_200_OK
        )


class AlertThresholdViewSet(viewsets.ModelViewSet):
    """
    ViewSet for AlertThreshold CRUD operations
    """
    
    queryset = AlertThreshold.objects.all()
    serializer_class = AlertThresholdSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['server', 'sensor_type', 'is_enabled']
    ordering_fields = ['server', 'sensor_type']
    ordering = ['server', 'sensor_type']
    
    @action(detail=False, methods=['get'])
    def for_server(self, request):
        """Get all alert thresholds for a specific server"""
        server_id = request.query_params.get('server_id')
        if not server_id:
            return Response(
                {'error': 'server_id query parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        thresholds = AlertThreshold.objects.filter(server_id=server_id)
        serializer = self.get_serializer(thresholds, many=True)
        return Response(serializer.data)
