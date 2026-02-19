
from django.contrib import admin
from .models import Server

@admin.register(Server)
class ServerAdmin(admin.ModelAdmin):
	list_display = ("id", "name", "hostname", "ip_address", "location", "status")
	list_filter = ("status", "location")
	search_fields = ("name", "hostname", "ip_address")
