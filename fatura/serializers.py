from rest_framework import serializers
from .models import Fatura, TaksitPlani


class TaksitPlaniSerializer(serializers.ModelSerializer):
    class Meta:
        model = TaksitPlani
        fields = '__all__'
        read_only_fields = ['fatura']


class FaturaSerializer(serializers.ModelSerializer):
    kalan = serializers.ReadOnlyField()
    hasta_adi = serializers.CharField(source='hasta.tam_ad', read_only=True)
    taksit_plani = TaksitPlaniSerializer(read_only=True)

    class Meta:
        model = Fatura
        fields = '__all__'
        read_only_fields = ['klinik', 'durum', 'olusturulma', 'guncelleme']
