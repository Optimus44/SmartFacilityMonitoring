
from django.contrib import admin
from .models import Alert

@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
	list_display = ("id", "server", "alert_type", "severity", "status", "metric_name", "metric_value", "threshold_value", "created_at")
	list_filter = ("severity", "status", "alert_type", "server")
	search_fields = ("alert_type", "message", "metric_name", "server__name")
