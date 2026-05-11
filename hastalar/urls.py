from django.urls import path
from . import views

urlpatterns = [
    path('', views.HastaListCreateView.as_view(), name='hasta_list'),
    path('<int:pk>/', views.HastaDetailView.as_view(), name='hasta_detail'),
    path('<int:hasta_pk>/anamnez/', views.AnamnezView.as_view(), name='hasta_anamnez'),
]
