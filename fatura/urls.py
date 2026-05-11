from django.urls import path
from . import views
from .efatura import views as efatura_views

urlpatterns = [
    path('', views.FaturaListCreateView.as_view(), name='fatura_list'),
    path('<int:pk>/', views.FaturaDetailView.as_view(), name='fatura_detail'),
    path('<int:pk>/pdf/', views.FaturaPDFView.as_view(), name='fatura_pdf'),
    path('<int:fatura_pk>/taksit/', views.TaksitPlaniCreateView.as_view(), name='taksit_create'),
    path('taksit/<int:pk>/', views.TaksitPlaniView.as_view(), name='taksit_detail'),

    # e-Fatura / e-Arşiv (GİB)
    path('<int:fatura_id>/efatura/gonder/', efatura_views.EFaturaGonderView.as_view(), name='efatura_gonder'),
    path('efatura/durum/<str:ettn>/', efatura_views.EFaturaDurumView.as_view(), name='efatura_durum'),
    path('efatura/pdf/<str:ettn>/', efatura_views.EFaturaPDFView.as_view(), name='efatura_pdf'),
    path('efatura/mukellef/', efatura_views.MukellefSorguView.as_view(), name='mukellef_sorgu'),
]
