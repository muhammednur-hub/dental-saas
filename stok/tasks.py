from celery import shared_task
from django.db.models import F
from bildirim.utils import bildirim_olustur
from accounts.models import User


@shared_task
def dusuk_stok_bildirimleri():
    from .models import Malzeme

    kritik_malzemeler = Malzeme.objects.filter(
        aktif=True,
        mevcut_miktar__lte=F('minimum_stok'),
    ).select_related('klinik')

    for malzeme in kritik_malzemeler:
        kullanicilar = User.objects.filter(
            klinik=malzeme.klinik,
            rol='admin',
            is_active=True,
        )
        for kullanici in kullanicilar:
            bildirim_olustur(
                kullanici=kullanici,
                tip='dusuk_stok',
                mesaj=f'{malzeme.ad} stoğu kritik seviyede ({malzeme.mevcut_miktar} {malzeme.birim})',
                link='/stok/',
            )

    return f'{kritik_malzemeler.count()} kritik stok bildirimi gönderildi.'
