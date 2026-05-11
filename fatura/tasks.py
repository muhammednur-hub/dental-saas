from celery import shared_task
from django.utils import timezone
from bildirim.utils import bildirim_olustur


@shared_task
def gecikmi_taksit_bildirimleri():
    from .models import TaksitPlani
    from accounts.models import User

    bugun = timezone.now().date()
    gecikme_sayisi = 0

    for plan in TaksitPlani.objects.select_related('fatura__hasta', 'fatura__klinik'):
        for taksit in plan.taksitler:
            from datetime import date
            tarih = date.fromisoformat(taksit.get('tarih', ''))
            odendi = taksit.get('odendi', False)
            if tarih < bugun and not odendi:
                # Klinikteki admin ve resepsiyonistlere bildirim gönder
                kullanicilar = User.objects.filter(
                    klinik=plan.fatura.klinik,
                    rol__in=['admin', 'resepsiyonist'],
                    is_active=True,
                )
                for kullanici in kullanicilar:
                    bildirim_olustur(
                        kullanici=kullanici,
                        tip='gecikmi_taksit',
                        mesaj=f'{plan.fatura.hasta.tam_ad} için gecikmiş taksit: {taksit["tarih"]}',
                        link=f'/fatura/{plan.fatura.pk}/',
                    )
                gecikme_sayisi += 1

    return f'{gecikme_sayisi} gecikmiş taksit bildirimi gönderildi.'
