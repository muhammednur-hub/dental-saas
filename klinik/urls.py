from django.urls import path
from . import views

urlpatterns = [
    path('', views.KlinikDetailView.as_view(), name='klinik_detail'),
    path('calisma-gunleri/', views.CalismaGunuListView.as_view(), name='calisma_gunu_list'),
    path('calisma-gunleri/<int:pk>/', views.CalismaGunuDetailView.as_view(), name='calisma_gunu_detail'),
    path('tatil-gunleri/', views.TatilGunuListView.as_view(), name='tatil_gunu_list'),
    path('tatil-gunleri/<int:pk>/', views.TatilGunuDetailView.as_view(), name='tatil_gunu_detail'),
]
