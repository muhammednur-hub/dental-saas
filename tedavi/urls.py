from django.urls import path
from . import views

urlpatterns = [
    path('planlar/', views.TedaviPlaniListView.as_view(), name='tedavi_plan_list'),
    path('planlar/<int:pk>/', views.TedaviPlaniDetailView.as_view(), name='tedavi_plan_detail'),
    path('planlar/<int:plan_pk>/adimlar/', views.TedaviAdimiListCreateView.as_view(), name='tedavi_adim_list'),
    path('adimlar/<int:pk>/', views.TedaviAdimiDetailView.as_view(), name='tedavi_adim_detail'),
    path('muayene-notlari/', views.MuayeneNotuListView.as_view(), name='muayene_notu_list'),
    path('muayene-notlari/<int:pk>/', views.MuayeneNotuDetailView.as_view(), name='muayene_notu_detail'),
]
