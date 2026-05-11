from rest_framework import serializers
from .models import DishKayit, DishKayitGecmisi


class DishKayitGecmisiSerializer(serializers.ModelSerializer):
    degistiren_adi = serializers.CharField(source='degistiren.tam_ad', read_only=True)

    class Meta:
        model = DishKayitGecmisi
        fields = '__all__'


class DishKayitSerializer(serializers.ModelSerializer):
    gecmis = DishKayitGecmisiSerializer(many=True, read_only=True)
    durum_display = serializers.ReadOnlyField(source='get_durum_display')

    class Meta:
        model = DishKayit
        fields = '__all__'
        read_only_fields = ['doktor']

    def update(self, instance, validated_data):
        # Durum değişirse geçmişe kaydet
        if 'durum' in validated_data and validated_data['durum'] != instance.durum:
            DishKayitGecmisi.objects.create(
                kayit=instance,
                eski_durum=instance.durum,
                yeni_durum=validated_data['durum'],
                degistiren=self.context['request'].user,
            )
        return super().update(instance, validated_data)
