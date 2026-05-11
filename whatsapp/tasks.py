from celery import shared_task
from django.utils import timezone
from datetime import timedelta, date


@shared_task
def sabah_hatirlatmalari_gonder():
    """Her sabah 09:00'da çalışır: 24 saat ve 2 saat sonraki randevular için hatırlatma."""
    from randevular.models import Randevu
    from klinik.models import Klinik
    from .utils import send_whatsapp_message

    simdi = timezone.now()
    yarin_baslangic = simdi + timedelta(hours=23)
    yarin_bitis = simdi + timedelta(hours=25)
    iki_saat_baslangic = simdi + timedelta(hours=1, minutes=45)
    iki_saat_bitis = simdi + timedelta(hours=2, minutes=15)

    # 24 saat öncesi
    randevular_24 = Randevu.objects.filter(
        tarih_saat__range=(yarin_baslangic, yarin_bitis),
        durum='bekliyor',
        wp_24saat_gonderildi=False,
        klinik__wp_hatirlatma_aktif=True,
        klinik__wp_24saat_aktif=True,
    ).select_related('hasta', 'klinik')

    for r in randevular_24:
        if r.hasta.telefon:
            saat = timezone.localtime(r.tarih_saat).strftime('%H:%M')
            mesaj = f'Merhaba {r.hasta.ad}, yarın saat {saat}\'de {r.klinik.ad} kliniğinde randevunuz bulunmaktadır. 🦷 İyi günler!'
            send_whatsapp_message(r.hasta.telefon, mesaj, klinik=r.klinik, hasta=r.hasta, tip='24saat_hatirlatma')
            r.wp_24saat_gonderildi = True
            r.save(update_fields=['wp_24saat_gonderildi'])

    # 2 saat öncesi
    randevular_2 = Randevu.objects.filter(
        tarih_saat__range=(iki_saat_baslangic, iki_saat_bitis),
        durum='bekliyor',
        wp_2saat_gonderildi=False,
        klinik__wp_hatirlatma_aktif=True,
        klinik__wp_2saat_aktif=True,
    ).select_related('hasta', 'klinik')

    for r in randevular_2:
        if r.hasta.telefon:
            saat = timezone.localtime(r.tarih_saat).strftime('%H:%M')
            mesaj = f'Merhaba {r.hasta.ad}, bugün saat {saat}\'de randevunuz var. İyi günler! 😊'
            send_whatsapp_message(r.hasta.telefon, mesaj, klinik=r.klinik, hasta=r.hasta, tip='2saat_hatirlatma')
            r.wp_2saat_gonderildi = True
            r.save(update_fields=['wp_2saat_gonderildi'])

    return f'{randevular_24.count()} adet 24h, {randevular_2.count()} adet 2h hatırlatma gönderildi.'


@shared_task
def dogum_gunu_mesajlari():
    """Her sabah doğum günü olan hastalara mesaj gönder."""
    from hastalar.models import Hasta
    from .utils import send_whatsapp_message

    bugun = date.today()
    hastalar = Hasta.objects.filter(
        dogum_tarihi__month=bugun.month,
        dogum_tarihi__day=bugun.day,
        aktif=True,
        klinik__wp_hatirlatma_aktif=True,
        klinik__wp_dogumgunu_aktif=True,
    ).select_related('klinik')

    for hasta in hastalar:
        if hasta.telefon:
            mesaj = f'İyi ki doğdunuz {hasta.ad}! 🎂 {hasta.klinik.ad} ailesi olarak doğum gününüzü kutluyoruz.'
            send_whatsapp_message(hasta.telefon, mesaj, klinik=hasta.klinik, hasta=hasta, tip='dogum_gunu')

    return f'{hastalar.count()} doğum günü mesajı gönderildi.'


@shared_task
def alti_ay_kontrol_mesajlari():
    """6 aydan uzun randevusu olmayan hastalara kontrol mesajı gönder."""
    from hastalar.models import Hasta
    from randevular.models import Randevu
    from django.db.models import Max
    from .utils import send_whatsapp_message

    alti_ay_once = timezone.now() - timedelta(days=180)

    # Son randevusu 6 aydan önce olan aktif hastalar
    hastalar = Hasta.objects.filter(
        aktif=True,
        klinik__wp_hatirlatma_aktif=True,
        klinik__wp_6ay_kontrol_aktif=True,
    ).annotate(
        son_randevu=Max('randevular__tarih_saat')
    ).filter(
        son_randevu__lt=alti_ay_once,
    ).select_related('klinik')

    for hasta in hastalar:
        if hasta.telefon:
            mesaj = f'Merhaba {hasta.ad}, 6 ayı aşkın süredir kliniğimizi ziyaret etmediniz. 🦷 Kontrol randevusu almak ister misiniz? Bizi arayabilirsiniz: {hasta.klinik.telefon}'
            send_whatsapp_message(hasta.telefon, mesaj, klinik=hasta.klinik, hasta=hasta, tip='6ay_kontrol')

    return f'{hastalar.count()} 6 aylık kontrol mesajı gönderildi.'


@shared_task
def randevu_sonrasi_mesaj_gonder(randevu_id):
    """Randevu tamamlandıktan 1 gün sonra 'Nasılsınız?' mesajı gönder."""
    from randevular.models import Randevu
    from .utils import send_whatsapp_message

    try:
        randevu = Randevu.objects.select_related('hasta', 'klinik').get(pk=randevu_id)
        if randevu.hasta.telefon and not randevu.wp_sonrasi_gonderildi:
            mesaj = f'Merhaba {randevu.hasta.ad}, dünkü tedavinizin ardından nasılsınız? Herhangi bir sorununuz olursa bizi arayabilirsiniz. 😊'
            send_whatsapp_message(randevu.hasta.telefon, mesaj, klinik=randevu.klinik, hasta=randevu.hasta, tip='randevu_sonrasi')
            randevu.wp_sonrasi_gonderildi = True
            randevu.save(update_fields=['wp_sonrasi_gonderildi'])
    except Randevu.DoesNotExist:
        pass
