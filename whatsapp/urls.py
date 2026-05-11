from django.urls import path
from . import views

urlpatterns = [
    path('webhook/', views.webhook, name='whatsapp_webhook'),
    path('mesajlar/', views.WhatsAppMesajListView.as_view(), name='wp_mesaj_list'),
    path('toplu-mesaj/', views.TopluMesajView.as_view(), name='toplu_mesaj'),
    path('bakim-talimatlari/', views.BakimTalimatiListView.as_view(), name='bakim_talimati_list'),
    path('bakim-talimatlari/<int:pk>/', views.BakimTalimatiDetailView.as_view(), name='bakim_talimati_detail'),
    path('sablonlar/', views.WpSablonListView.as_view(), name='wp_sablon_list'),
    path('sablonlar/<int:pk>/', views.WpSablonDetailView.as_view(), name='wp_sablon_detail'),
]
