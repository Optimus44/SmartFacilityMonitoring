"""
REST API views for sensors app
"""

from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Count, Avg, Max, Min
from django.utils import timezone
from datetime import timedelta

from sensors.models import Sensor, SensorReading
from sensors.serializers import (
    SensorSerializer, SensorDetailSerializer,
    SensorReadingSerializer, BulkSensorReadingSerializer
)


class SensorViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Sensor CRUD operations
    
    List: GET /api/sensors/
    Create: POST /api/sensors/
    Retrieve: GET /api/sensors/{id}/
    """
    
    queryset = Sensor.objects.all()
    serializer_class = SensorSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['server', 'sensor_type', 'is_active']
    search_fields = ['sensor_type']
    ordering_fields = ['server', 'sensor_type', 'created_at']
    ordering = ['server', 'sensor_type']
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'retrieve':
            return SensorDetailSerializer
        elif self.action == 'bulk_create_readings':
            return BulkSensorReadingSerializer
        return SensorSerializer
    
    @action(detail=False, methods=['get'])
    def for_server(self, request):
        """Get all sensors for a specific server"""
        server_id = request.query_params.get('server_id')
        if not server_id:
            return Response(
                {'error': 'server_id query parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        sensors = Sensor.objects.filter(server_id=server_id, is_active=True)
        serializer = self.get_serializer(sensors, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def readings(self, request, pk=None):
        """Get readings for a specific sensor"""
        sensor = self.get_object()
        
        # Query parameters
        hours = int(request.query_params.get('hours', 24))
        limit = int(request.query_params.get('limit', 100))
        
        # Get readings from last N hours
        time_threshold = timezone.now() - timedelta(hours=hours)
        readings = sensor.readings.filter(
            recorded_at__gte=time_threshold
        ).order_by('-recorded_at')[:limit]
        
        serializer = SensorReadingSerializer(readings, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def statistics(self, request, pk=None):
        """Get statistics for a sensor"""
        sensor = self.get_object()
        hours = int(request.query_params.get('hours', 24))
        
        time_threshold = timezone.now() - timedelta(hours=hours)
        stats = sensor.readings.filter(
            recorded_at__gte=time_threshold
        ).aggregate(
            count=Count('id'),
            avg_value=Avg('value'),
            min_value=Min('value'),
            max_value=Max('value'),
            latest=Max('recorded_at')
        )
        
        return Response({
            'sensor_type': sensor.get_sensor_type_display(),
            'unit': sensor.unit,
            'period_hours': hours,
            'readings_count': stats['count'],
            'average': round(stats['avg_value'], 2) if stats['avg_value'] else 0,
            'minimum': round(stats['min_value'], 2) if stats['min_value'] else 0,
            'maximum': round(stats['max_value'], 2) if stats['max_value'] else 0,
            'latest_reading_time': stats['latest'],
        })
    
    @action(detail=False, methods=['post'])
    def bulk_create_readings(self, request):
        """Bulk create sensor readings from array of data"""
        data = request.data if isinstance(request.data, list) else [request.data]
        
        results = []
        errors = []
        
        for item in data:
            serializer = BulkSensorReadingSerializer(data=item)
            if serializer.is_valid():
                try:
                    sensor = Sensor.objects.get(id=serializer.validated_data['sensor_id'])
                    reading = SensorReading.objects.create(
                        sensor=sensor,
                        value=serializer.validated_data['value'],
                        recorded_at=serializer.validated_data['recorded_at'],
                        is_anomaly=serializer.validated_data.get('is_anomaly', False)
                    )
                    results.append(SensorReadingSerializer(reading).data)
                except Exception as e:
                    errors.append({'sensor_id': serializer.validated_data['sensor_id'], 'error': str(e)})
            else:
                errors.append(serializer.errors)
        
        return Response({
            'created': len(results),
            'failed': len(errors),
            'readings': results,
            'errors': errors if errors else None
        }, status=status.HTTP_201_CREATED if not errors else status.HTTP_207_MULTI_STATUS)


class SensorReadingViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for reading sensor data (read-only)
    """
    
    queryset = SensorReading.objects.all()
    serializer_class = SensorReadingSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['sensor', 'is_anomaly']
    ordering_fields = ['recorded_at', 'value']
    ordering = ['-recorded_at']
    pagination_class = None  # Custom pagination per request
    
    def get_queryset(self):
        """Filter readings based on query parameters"""
        queryset = super().get_queryset()
        
        # Filter by date range
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')
        
        if start_date:
            queryset = queryset.filter(recorded_at__gte=start_date)
        if end_date:
            queryset = queryset.filter(recorded_at__lte=end_date)
        
        # Filter by sensor type
        sensor_type = self.request.query_params.get('sensor_type')
        if sensor_type:
            queryset = queryset.filter(sensor__sensor_type=sensor_type)
        
        # Filter by server
        server_id = self.request.query_params.get('server_id')
        if server_id:
            queryset = queryset.filter(sensor__server_id=server_id)
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def for_server(self, request):
        """Get readings for a specific server"""
        server_id = request.query_params.get('server_id')
        if not server_id:
            return Response(
                {'error': 'server_id query parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        hours = int(request.query_params.get('hours', 24))
        sensor_type = request.query_params.get('sensor_type')
        
        time_threshold = timezone.now() - timedelta(hours=hours)
        
        readings_query = SensorReading.objects.filter(
            sensor__server_id=server_id,
            recorded_at__gte=time_threshold
        )
        
        if sensor_type:
            readings_query = readings_query.filter(sensor__sensor_type=sensor_type)
        
        readings = readings_query.order_by('recorded_at')
        paginator = self.paginator
        if paginator:
            page = paginator.paginate_queryset(readings, request)
            if page is not None:
                serializer = self.get_serializer(page, many=True)
                return paginator.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(readings, many=True)
        return Response(serializer.data)
