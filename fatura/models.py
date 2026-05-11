from django.db import models


class Fatura(models.Model):
    ODEME_YONTEMI_CHOICES = [
        ('nakit', 'Nakit'),
        ('kart', 'Kredi/Banka Kartı'),
        ('havale', 'Havale/EFT'),
        ('karma', 'Karma'),
    ]
    DURUM_CHOICES = [
        ('odendi', 'Ödendi'),
        ('bekliyor', 'Bekliyor'),
        ('kismi', 'Kısmi Ödeme'),
    ]

    klinik = models.ForeignKey('klinik.Klinik', on_delete=models.CASCADE, related_name='faturalar')
    hasta = models.ForeignKey('hastalar.Hasta', on_delete=models.CASCADE, related_name='faturalar')
    randevu = models.ForeignKey(
        'randevular.Randevu', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='faturalar'
    )
    kalemler = models.JSONField(default=list)
    toplam = models.DecimalField(max_digits=10, decimal_places=2)
    odenen = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    odeme_yontemi = models.CharField(max_length=10, choices=ODEME_YONTEMI_CHOICES, default='nakit')
    durum = models.CharField(max_length=10, choices=DURUM_CHOICES, default='bekliyor')
    notlar = models.TextField(blank=True)
    olusturulma = models.DateTimeField(auto_now_add=True)
    guncelleme = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Fatura'
        verbose_name_plural = 'Faturalar'
        ordering = ['-olusturulma']

    def __str__(self):
        return f'Fatura #{self.pk} - {self.hasta}'

    @property
    def kalan(self):
        return self.toplam - self.odenen

    def save(self, *args, **kwargs):
        if self.odenen >= self.toplam:
            self.durum = 'odendi'
        elif self.odenen > 0:
            self.durum = 'kismi'
        else:
            self.durum = 'bekliyor'
        super().save(*args, **kwargs)


class TaksitPlani(models.Model):
    fatura = models.OneToOneField(Fatura, on_delete=models.CASCADE, related_name='taksit_plani')
    taksit_sayisi = models.PositiveIntegerField()
    taksit_tutari = models.DecimalField(max_digits=10, decimal_places=2)
    taksitler = models.JSONField(default=list)

    class Meta:
        verbose_name = 'Taksit Planı'

    def __str__(self):
        return f'{self.fatura} - {self.taksit_sayisi} taksit'
