
from rest_framework import serializers
from .models import Client, Project, Task


class ClientSerializer(serializers.ModelSerializer):

    class Meta:
        model = Client
        fields = [
            'id',
            'name',
            'email',
            'phone',
            'company',
            'created_at',
        ]


class ProjectSerializer(serializers.ModelSerializer):

    client_name = serializers.CharField(
        source='client.name',
        read_only=True
    )

    progress = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id',
            'client',
            'client_name',
            'name',
            'description',
            'location',
            'status',
            'start_date',
            'deadline',
            'progress',
            'created_at',
            'updated_at',
        ]

    def get_progress(self, obj):
        total = obj.tasks.count()

        if total == 0:
            return 0

        completed = obj.tasks.filter(
            status=Task.Status.COMPLETED
        ).count()

        return round((completed / total) * 100)

    def validate(self, attrs):
        start_date = attrs.get(
            'start_date',
            getattr(self.instance, 'start_date', None)
        )

        deadline = attrs.get(
            'deadline',
            getattr(self.instance, 'deadline', None)
        )

        if start_date and deadline and deadline < start_date:
            raise serializers.ValidationError({
                'deadline': 'Deadline cannot be before the start date.'
            })

        return attrs


class TaskSerializer(serializers.ModelSerializer):

    project_name = serializers.CharField(
        source='project.name',
        read_only=True
    )

    class Meta:
        model = Task
        fields = [
            'id',
            'project',
            'project_name',
            'title',
            'description',
            'status',
            'priority',
            'due_date',
            'created_at',
            'updated_at',
        ]
