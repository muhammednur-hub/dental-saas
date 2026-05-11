from rest_framework import serializers
from .models import Hasta, Anamnez


class AnamnezSerializer(serializers.ModelSerializer):
    class Meta:
        model = Anamnez
        fields = '__all__'
        read_only_fields = ['hasta']


class HastaSerializer(serializers.ModelSerializer):
    tam_ad = serializers.ReadOnlyField()
    anamnez = AnamnezSerializer(read_only=True)

    class Meta:
        model = Hasta
        fields = '__all__'
        read_only_fields = ['klinik', 'olusturulma', 'guncelleme']


class HastaListSerializer(serializers.ModelSerializer):
    tam_ad = serializers.ReadOnlyField()

    class Meta:
        model = Hasta
        fields = ['id', 'tam_ad', 'ad', 'soyad', 'telefon', 'tc_kimlik', 'dogum_tarihi', 'aktif']
