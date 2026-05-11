from rest_framework import serializers
from .models import Randevu
from hastalar.serializers import HastaListSerializer
from accounts.serializers import UserSerializer


class RandevuSerializer(serializers.ModelSerializer):
    hasta_detay = HastaListSerializer(source='hasta', read_only=True)
    doktor_detay = UserSerializer(source='doktor', read_only=True)

    class Meta:
        model = Randevu
        fields = '__all__'
        read_only_fields = ['klinik', 'olusturulma', 'guncelleme',
                            'wp_24saat_gonderildi', 'wp_2saat_gonderildi', 'wp_sonrasi_gonderildi']

    def validate(self, attrs):
        instance = self.instance
        # Çakışma kontrolü serializer seviyesinde
        from datetime import timedelta
        tarih_saat = attrs.get('tarih_saat', getattr(instance, 'tarih_saat', None))
        sure = attrs.get('sure', getattr(instance, 'sure', 30))
        doktor = attrs.get('doktor', getattr(instance, 'doktor', None))
        bitis = tarih_saat + timedelta(minutes=sure)
        cakisan = Randevu.objects.filter(
            doktor=doktor,
            tarih_saat__lt=bitis,
            durum__in=['bekliyor', 'tamamlandi'],
        ).exclude(pk=getattr(instance, 'pk', None))
        for r in cakisan:
            from datetime import timedelta as td
            r_bitis = r.tarih_saat + td(minutes=r.sure)
            if tarih_saat < r_bitis:
                raise serializers.ValidationError(
                    f'Bu doktorun seçilen saatte çakışan randevusu var.'
                )
        return attrs


class RandevuListSerializer(serializers.ModelSerializer):
    hasta_adi = serializers.CharField(source='hasta.tam_ad', read_only=True)
    doktor_adi = serializers.CharField(source='doktor.tam_ad', read_only=True)

    class Meta:
        model = Randevu
        fields = ['id', 'hasta', 'hasta_adi', 'doktor', 'doktor_adi',
                  'tarih_saat', 'sure', 'durum', 'not_alani']
