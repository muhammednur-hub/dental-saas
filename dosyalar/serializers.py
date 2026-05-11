from rest_framework import serializers
from .models import HastaDosyasi


class HastaDosyasiSerializer(serializers.ModelSerializer):
    dosya_url = serializers.SerializerMethodField()
    dosya_tipi_display = serializers.ReadOnlyField(source='get_dosya_tipi_display')
    dosya_adi = serializers.SerializerMethodField()

    class Meta:
        model = HastaDosyasi
        fields = '__all__'
        read_only_fields = ['yukleme_yapan', 'tarih']

    def get_dosya_url(self, obj):
        request = self.context.get('request')
        if obj.dosya and request:
            return request.build_absolute_uri(obj.dosya.url)
        return None

    def get_dosya_adi(self, obj):
        if obj.dosya:
            return obj.dosya.name.split('/')[-1]
        return ''

    def validate_dosya(self, value):
        max_size = 50 * 1024 * 1024  # 50 MB
        if value.size > max_size:
            raise serializers.ValidationError('Dosya boyutu 50MB\'ı geçemez.')
        allowed_extensions = ['.jpg', '.jpeg', '.png', '.pdf', '.dcm']
        import os
        ext = os.path.splitext(value.name)[1].lower()
        if ext not in allowed_extensions:
            raise serializers.ValidationError(f'Desteklenen formatlar: {", ".join(allowed_extensions)}')
        return value
