from django.db import models


class TedaviPlani(models.Model):
    DURUM_CHOICES = [
        ('aktif', 'Aktif'),
        ('tamamlandi', 'Tamamlandı'),
        ('iptal', 'İptal'),
    ]

    hasta = models.ForeignKey('hastalar.Hasta', on_delete=models.CASCADE, related_name='tedavi_planlari')
    doktor = models.ForeignKey('accounts.User', on_delete=models.SET_NULL, null=True)
    baslik = models.CharField(max_length=200)
    toplam_fiyat = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    durum = models.CharField(max_length=15, choices=DURUM_CHOICES, default='aktif')
    notlar = models.TextField(blank=True)
    olusturulma = models.DateTimeField(auto_now_add=True)
    guncelleme = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Tedavi Planı'
        verbose_name_plural = 'Tedavi Planları'
        ordering = ['-olusturulma']

    def __str__(self):
        return f'{self.hasta} - {self.baslik}'


class TedaviAdimi(models.Model):
    plan = models.ForeignKey(TedaviPlani, on_delete=models.CASCADE, related_name='adimlar')
    islem_adi = models.CharField(max_length=200)
    dis_no = models.PositiveIntegerField(null=True, blank=True)
    tahmini_fiyat = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    tamamlandi = models.BooleanField(default=False)
    tamamlanma_tarihi = models.DateField(null=True, blank=True)
    sira = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['sira']

    def __str__(self):
        return f'{self.islem_adi} - Diş {self.dis_no}'


class MuayeneNotu(models.Model):
    hasta = models.ForeignKey('hastalar.Hasta', on_delete=models.CASCADE, related_name='muayene_notlari')
    doktor = models.ForeignKey('accounts.User', on_delete=models.SET_NULL, null=True)
    randevu = models.OneToOneField(
        'randevular.Randevu', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='muayene_notu'
    )
    sikayet = models.TextField(blank=True)
    bulgular = models.TextField(blank=True)
    yapilan_islemler = models.TextField(blank=True)
    serbest_metin = models.TextField(blank=True)
    tarih = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Muayene Notu'
        verbose_name_plural = 'Muayene Notları'
        ordering = ['-tarih']

    def __str__(self):
        return f'{self.hasta} - {self.tarih.date()}'
