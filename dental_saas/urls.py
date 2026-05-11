from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from .dashboard_views import DashboardView


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    return Response({'status': 'ok'})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='health_check'),
    path('api/auth/', include('accounts.urls')),
    path('api/klinik/', include('klinik.urls')),
    path('api/hastalar/', include('hastalar.urls')),
    path('api/randevular/', include('randevular.urls')),
    path('api/dental-chart/', include('dental_chart.urls')),
    path('api/tedavi/', include('tedavi.urls')),
    path('api/dosyalar/', include('dosyalar.urls')),
    path('api/fatura/', include('fatura.urls')),
    path('api/whatsapp/', include('whatsapp.urls')),
    path('api/bildirim/', include('bildirim.urls')),
    path('api/stok/', include('stok.urls')),
    path('api/enabiz/', include('enabiz.urls')),
    path('api/dashboard/', DashboardView.as_view(), name='dashboard'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
