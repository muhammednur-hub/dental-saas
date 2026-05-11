from django.urls import path
from . import views

urlpatterns = [
    path('', views.RandevuListCreateView.as_view(), name='randevu_list'),
    path('<int:pk>/', views.RandevuDetailView.as_view(), name='randevu_detail'),
    path('bugun/', views.BugunkuRandevularView.as_view(), name='randevu_bugun'),
    path('toplu-gelmedi/', views.TopluGelmediBisaretleView.as_view(), name='toplu_gelmedi'),
]
