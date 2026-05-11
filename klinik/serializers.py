from rest_framework import serializers
from .models import Klinik, CalismaGunu, TatilGunu


class CalismaGunuSerializer(serializers.ModelSerializer):
    gun_display = serializers.ReadOnlyField(source='get_gun_display')

    class Meta:
        model = CalismaGunu
        fields = ['id', 'gun', 'gun_display', 'acik', 'acilis', 'kapanis']


class TatilGunuSerializer(serializers.ModelSerializer):
    class Meta:
        model = TatilGunu
        fields = ['id', 'tarih', 'aciklama']


class KlinikSerializer(serializers.ModelSerializer):
    calisma_gunleri = CalismaGunuSerializer(many=True, read_only=True)
    tatil_gunleri = TatilGunuSerializer(many=True, read_only=True)

    class Meta:
        model = Klinik
        fields = '__all__'
