from rest_framework import serializers
from .models import WhatsAppMesaj, BakimTalimati, WpMesajSablonu


class WhatsAppMesajSerializer(serializers.ModelSerializer):
    tip_display = serializers.ReadOnlyField(source='get_tip_display')
    durum_display = serializers.ReadOnlyField(source='get_durum_display')

    class Meta:
        model = WhatsAppMesaj
        fields = '__all__'


class BakimTalimatiSerializer(serializers.ModelSerializer):
    class Meta:
        model = BakimTalimati
        fields = '__all__'
        read_only_fields = ['klinik']


class WpMesajSablonuSerializer(serializers.ModelSerializer):
    tip_display = serializers.ReadOnlyField(source='get_tip_display')

    class Meta:
        model = WpMesajSablonu
        fields = '__all__'
        read_only_fields = ['klinik']


class TopluMesajSerializer(serializers.Serializer):
    hasta_ids = serializers.ListField(child=serializers.IntegerField())
    mesaj = serializers.CharField()
