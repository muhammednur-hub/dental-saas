from django.db import models


class WhatsAppMesaj(models.Model):
    TIP_CHOICES = [
        ('24saat_hatirlatma', '24 Saat Hatırlatma'),
        ('2saat_hatirlatma', '2 Saat Hatırlatma'),
        ('randevu_sonrasi', 'Randevu Sonrası'),
        ('6ay_kontrol', '6 Aylık Kontrol'),
        ('dogum_gunu', 'Doğum Günü'),
        ('anket', 'Memnuniyet Anketi'),
        ('bakim_talimati', 'Bakım Talimatı'),
        ('toplu', 'Toplu Mesaj'),
        ('gelen', 'Gelen Mesaj'),
        ('giden', 'Giden Mesaj'),
    ]
    DURUM_CHOICES = [
        ('gonderildi', 'Gönderildi'),
        ('hata', 'Hata'),
        ('bekliyor', 'Bekliyor'),
    ]

    klinik = models.ForeignKey('klinik.Klinik', on_delete=models.CASCADE, related_name='wp_mesajlar')
    hasta = models.ForeignKey('hastalar.Hasta', on_delete=models.SET_NULL, null=True, blank=True)
    telefon = models.CharField(max_length=20)
    tip = models.CharField(max_length=30, choices=TIP_CHOICES)
    mesaj = models.TextField()
    durum = models.CharField(max_length=15, choices=DURUM_CHOICES, default='bekliyor')
    hata_mesaji = models.TextField(blank=True)
    gonderim_zamani = models.DateTimeField(auto_now_add=True)
    meta_message_id = models.CharField(max_length=200, blank=True)

    class Meta:
        verbose_name = 'WhatsApp Mesajı'
        verbose_name_plural = 'WhatsApp Mesajları'
        ordering = ['-gonderim_zamani']

    def __str__(self):
        return f'{self.telefon} - {self.get_tip_display()} - {self.durum}'


class ChatbotKonusma(models.Model):
    DURUM_CHOICES = [
        ('BEKLIYOR', 'Bekliyor'),
        ('MENU', 'Menü'),
        ('RANDEVU_SORGULA', 'Randevu Sorgula'),
        ('IPTAL', 'İptal'),
        ('YENI_RANDEVU', 'Yeni Randevu Talebi'),
    ]

    telefon = models.CharField(max_length=20)
    hasta = models.ForeignKey('hastalar.Hasta', on_delete=models.SET_NULL, null=True, blank=True)
    klinik = models.ForeignKey('klinik.Klinik', on_delete=models.CASCADE)
    durum = models.CharField(max_length=20, choices=DURUM_CHOICES, default='BEKLIYOR')
    son_mesaj = models.TextField(blank=True)
    guncelleme = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('telefon', 'klinik')


class BakimTalimati(models.Model):
    klinik = models.ForeignKey('klinik.Klinik', on_delete=models.CASCADE, related_name='bakim_talimatlari')
    tedavi_tipi = models.CharField(max_length=100)
    mesaj_icerigi = models.TextField()
    aktif = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Bakım Talimatı'

    def __str__(self):
        return self.tedavi_tipi


class WpMesajSablonu(models.Model):
    SABLON_TIP_CHOICES = [
        ('24saat', '24 Saat Hatırlatma'),
        ('2saat', '2 Saat Hatırlatma'),
        ('sonrasi', 'Randevu Sonrası'),
        ('6ay', '6 Aylık Kontrol'),
        ('dogumgunu', 'Doğum Günü'),
    ]

    klinik = models.ForeignKey('klinik.Klinik', on_delete=models.CASCADE, related_name='wp_sablonlar')
    tip = models.CharField(max_length=20, choices=SABLON_TIP_CHOICES)
    icerik = models.TextField()

    class Meta:
        unique_together = ('klinik', 'tip')
