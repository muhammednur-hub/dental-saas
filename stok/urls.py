from django.urls import path
from . import views

urlpatterns = [
    path('', views.MalzemeListCreateView.as_view(), name='malzeme_list'),
    path('<int:pk>/', views.MalzemeDetailView.as_view(), name='malzeme_detail'),
    path('hareketler/', views.StokHareketiListView.as_view(), name='stok_hareket_list'),
]
