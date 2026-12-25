
from django.contrib import admin
from .models import Client, Project, Task


@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = (
        'name', 'email', 'phone',
        'company', 'created_at'
    )
    search_fields = ('name', 'email', 'company')
    ordering = ('-created_at',)


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = (
        'name', 'client', 'location',
        'status', 'start_date', 'deadline'
    )
    list_filter = ('status', 'start_date', 'deadline')
    search_fields = ('name', 'client__name', 'location')
    ordering = ('-created_at',)


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = (
        'title', 'project', 'status',
        'priority', 'due_date'
    )
    list_filter = ('status', 'priority', 'due_date')
    search_fields = ('title', 'project__name')
    ordering = ('-created_at',)


admin.site.site_header = "FieldTrack Administration"
admin.site.site_title = "FieldTrack Admin"
admin.site.index_title = "Contractor Management System"
