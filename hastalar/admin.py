from django.contrib import admin
from .models import Hasta, Anamnez


@admin.register(Hasta)
class HastaAdmin(admin.ModelAdmin):
    list_display = ['tam_ad', 'telefon', 'tc_kimlik', 'klinik', 'aktif']
    list_filter = ['klinik', 'aktif', 'cinsiyet']
    search_fields = ['ad', 'soyad', 'telefon', 'tc_kimlik']


@admin.register(Anamnez)
class AnamnezAdmin(admin.ModelAdmin):
    list_display = ['hasta']
    search_fields = ['hasta__ad', 'hasta__soyad']
