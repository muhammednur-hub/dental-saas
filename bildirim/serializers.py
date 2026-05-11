from rest_framework import serializers
from .models import Bildirim


class BildirimSerializer(serializers.ModelSerializer):
    tip_display = serializers.ReadOnlyField(source='get_tip_display')

    class Meta:
        model = Bildirim
        fields = '__all__'
        read_only_fields = ['kullanici', 'olusturulma']
