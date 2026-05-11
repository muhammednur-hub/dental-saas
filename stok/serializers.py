from rest_framework import serializers
from .models import Malzeme, StokHareketi


class MalzemeSerializer(serializers.ModelSerializer):
    stok_kritik = serializers.ReadOnlyField()
    kategori_display = serializers.ReadOnlyField(source='kategori')

    class Meta:
        model = Malzeme
        fields = '__all__'
        read_only_fields = ['klinik']


class StokHareketiSerializer(serializers.ModelSerializer):
    yapan_adi = serializers.CharField(source='yapan.tam_ad', read_only=True)
    malzeme_adi = serializers.CharField(source='malzeme.ad', read_only=True)

    class Meta:
        model = StokHareketi
        fields = '__all__'
        read_only_fields = ['yapan', 'tarih']
