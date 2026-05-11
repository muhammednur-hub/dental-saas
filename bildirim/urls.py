from django.urls import path
from . import views

urlpatterns = [
    path('', views.BildirimListView.as_view(), name='bildirim_list'),
    path('okunmamis/', views.OkunmamisSayisiView.as_view(), name='okunmamis_sayi'),
    path('tumu-oku/', views.BildirimOkunduView.as_view(), name='tumu_oku'),
    path('<int:pk>/oku/', views.BildirimOkunduView.as_view(), name='bildirim_oku'),
]
