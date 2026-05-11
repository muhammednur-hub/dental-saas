from django.db import models


class DishKayit(models.Model):
    DURUM_CHOICES = [
        ('saglikli', 'Sağlıklı'),
        ('dolgulu', 'Dolgulu'),
        ('cekilmis', 'Çekilmiş'),
        ('kopru', 'Köprü'),
        ('kanal', 'Kanal Tedavisi'),
        ('implant', 'İmplant'),
        ('kirik', 'Kırık'),
        ('curus', 'Çürük'),
        ('eksik', 'Eksik (Doğuştan)'),
    ]

    YUZEY_CHOICES = [
        ('okluzal', 'Oklüzal'),
        ('meziyal', 'Meziyal'),
        ('distal', 'Distal'),
        ('bukkal', 'Bukkal'),
        ('lingual', 'Lingual'),
        ('palatal', 'Palatal'),
    ]

    hasta = models.ForeignKey('hastalar.Hasta', on_delete=models.CASCADE, related_name='dis_kayitlari')
    doktor = models.ForeignKey('accounts.User', on_delete=models.SET_NULL, null=True)
    dis_no = models.PositiveIntegerField(help_text='FDI notasyonu: 11-48')
    durum = models.CharField(max_length=20, choices=DURUM_CHOICES)
    etkilenen_yuzeyler = models.JSONField(default=list, blank=True)
    not_alani = models.TextField(blank=True)
    tarih = models.DateField(auto_now_add=True)
    guncelleme = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Diş Kaydı'
        verbose_name_plural = 'Diş Kayıtları'
        ordering = ['dis_no', '-guncelleme']

    def __str__(self):
        return f'Diş {self.dis_no} - {self.get_durum_display()} ({self.hasta})'


class DishKayitGecmisi(models.Model):
    kayit = models.ForeignKey(DishKayit, on_delete=models.CASCADE, related_name='gecmis')
    eski_durum = models.CharField(max_length=20)
    yeni_durum = models.CharField(max_length=20)
    degistiren = models.ForeignKey('accounts.User', on_delete=models.SET_NULL, null=True)
    tarih = models.DateTimeField(auto_now_add=True)
    not_alani = models.TextField(blank=True)

    class Meta:
        ordering = ['-tarih']
