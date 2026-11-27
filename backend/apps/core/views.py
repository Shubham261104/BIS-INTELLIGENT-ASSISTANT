"""Core app views – health-check endpoint."""

import platform
import django
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """
    GET /api/health/

    Returns a JSON payload confirming the backend is operational.
    """
    return Response(
        {
            'status': 'ok',
            'message': 'BIS Intelligent Assistant backend is running.',
            'python_version': platform.python_version(),
            'django_version': django.get_version(),
        },
        status=status.HTTP_200_OK,
    )
