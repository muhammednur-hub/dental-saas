from django.urls import path
from . import views

urlpatterns = [
    path('hasta/<int:hasta_pk>/', views.HastaDosyasiListView.as_view(), name='dosya_list'),
    path('<int:pk>/', views.HastaDosyasiDetailView.as_view(), name='dosya_detail'),
]
