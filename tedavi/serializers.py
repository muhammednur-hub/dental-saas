from rest_framework import serializers
from .models import TedaviPlani, TedaviAdimi, MuayeneNotu


class TedaviAdimiSerializer(serializers.ModelSerializer):
    class Meta:
        model = TedaviAdimi
        fields = '__all__'
        read_only_fields = ['plan']


class TedaviPlaniSerializer(serializers.ModelSerializer):
    adimlar = TedaviAdimiSerializer(many=True, read_only=True)
    doktor_adi = serializers.CharField(source='doktor.tam_ad', read_only=True)

    class Meta:
        model = TedaviPlani
        fields = '__all__'
        read_only_fields = ['doktor']


class MuayeneNotuSerializer(serializers.ModelSerializer):
    doktor_adi = serializers.CharField(source='doktor.tam_ad', read_only=True)

    class Meta:
        model = MuayeneNotu
        fields = '__all__'
        read_only_fields = ['doktor', 'tarih']
