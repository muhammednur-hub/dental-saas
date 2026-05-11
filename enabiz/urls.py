from django.urls import path
from . import views

urlpatterns = [
    # KVKK Onay
    path('hasta/<int:hasta_id>/kvkk/', views.EnabizKVKKOnayView.as_view(), name='enabiz_kvkk'),

    # Veri Gönderimi
    path('muayene/<int:muayene_id>/gonder/', views.EnabizMuayeneGonderView.as_view(), name='enabiz_muayene_gonder'),
    path('hasta/<int:hasta_id>/dis-tedavi/gonder/', views.EnabizDisTedaviGonderView.as_view(), name='enabiz_dis_gonder'),

    # Sorgulama
    path('durum/<str:referans_no>/', views.EnabizDurumSorguView.as_view(), name='enabiz_durum'),
    path('loglar/', views.EnabizLogListView.as_view(), name='enabiz_loglar'),
]
