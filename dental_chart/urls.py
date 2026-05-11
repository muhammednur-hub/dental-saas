from django.urls import path
from . import views

urlpatterns = [
    path('hasta/<int:hasta_pk>/', views.HastaDishKayitListView.as_view(), name='dis_kayit_list'),
    path('<int:pk>/', views.DishKayitDetailView.as_view(), name='dis_kayit_detail'),
]
