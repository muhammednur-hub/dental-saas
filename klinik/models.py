from django.db import models


class Klinik(models.Model):
    ad = models.CharField(max_length=200)
    adres = models.TextField(blank=True)
    telefon = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    logo = models.ImageField(upload_to='klinik/logo/', null=True, blank=True)
    google_review_link = models.URLField(blank=True)
    randevu_suresi_varsayilan = models.PositiveIntegerField(default=30, help_text='Dakika cinsinden')
    olusturulma = models.DateTimeField(auto_now_add=True)
    guncelleme = models.DateTimeField(auto_now=True)

    # WhatsApp hatırlatma ayarları
    wp_hatirlatma_aktif = models.BooleanField(default=True)
    wp_24saat_aktif = models.BooleanField(default=True)
    wp_2saat_aktif = models.BooleanField(default=True)
    wp_dogumgunu_aktif = models.BooleanField(default=True)
    wp_6ay_kontrol_aktif = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Klinik'
        verbose_name_plural = 'Klinikler'

    def __str__(self):
        return self.ad


class CalismaGunu(models.Model):
    GUN_CHOICES = [
        (0, 'Pazartesi'), (1, 'Salı'), (2, 'Çarşamba'),
        (3, 'Perşembe'), (4, 'Cuma'), (5, 'Cumartesi'), (6, 'Pazar'),
    ]

    klinik = models.ForeignKey(Klinik, on_delete=models.CASCADE, related_name='calisma_gunleri')
    gun = models.IntegerField(choices=GUN_CHOICES)
    acik = models.BooleanField(default=True)
    acilis = models.TimeField(default='09:00')
    kapanis = models.TimeField(default='18:00')

    class Meta:
        unique_together = ('klinik', 'gun')
        ordering = ['gun']

    def __str__(self):
        return f'{self.klinik.ad} - {self.get_gun_display()}'


class TatilGunu(models.Model):
    klinik = models.ForeignKey(Klinik, on_delete=models.CASCADE, related_name='tatil_gunleri')
    tarih = models.DateField()
    aciklama = models.CharField(max_length=200, blank=True)

    class Meta:
        unique_together = ('klinik', 'tarih')
        ordering = ['tarih']

    def __str__(self):
        return f'{self.klinik.ad} - {self.tarih}'
