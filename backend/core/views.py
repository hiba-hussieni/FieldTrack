
from rest_framework import viewsets, filters
from rest_framework.exceptions import ValidationError
from django.db.models.deletion import ProtectedError

from .models import Client, Project, Task
from .serializers import (
    ClientSerializer,
    ProjectSerializer,
    TaskSerializer
)


class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all().order_by('-created_at')
    serializer_class = ClientSerializer

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter
    ]

    search_fields = ['name', 'email', 'company']
    ordering_fields = ['name', 'created_at']

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError:
            raise ValidationError({
                'detail': 'Cannot delete a client with existing projects.'
            })


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.select_related(
        'client'
    ).order_by('-created_at')

    serializer_class = ProjectSerializer

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter
    ]

    search_fields = [
        'name',
        'location',
        'client__name'
    ]

    ordering_fields = [
        'name',
        'deadline',
        'created_at'
    ]

    def get_queryset(self):
        queryset = super().get_queryset()

        status = self.request.query_params.get('status')

        if status:
            queryset = queryset.filter(status=status)

        return queryset


class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.select_related(
        'project'
    ).order_by('-created_at')

    serializer_class = TaskSerializer

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter
    ]

    search_fields = ['title', 'project__name']
    ordering_fields = ['title', 'due_date', 'created_at']

    def get_queryset(self):
        queryset = super().get_queryset()

        status = self.request.query_params.get('status')
        priority = self.request.query_params.get('priority')
        project = self.request.query_params.get('project')

        if status:
            queryset = queryset.filter(status=status)

        if priority:
            queryset = queryset.filter(priority=priority)

        if project:
            if not project.isdecimal():
                raise ValidationError({
                    'project': 'Invalid project ID.'
                })

            queryset = queryset.filter(project_id=project)

        return queryset
