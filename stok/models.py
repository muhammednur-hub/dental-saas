from django.db import models


class Malzeme(models.Model):
    klinik = models.ForeignKey('klinik.Klinik', on_delete=models.CASCADE, related_name='malzemeler')
    ad = models.CharField(max_length=200)
    kategori = models.CharField(max_length=100, blank=True)
    birim = models.CharField(max_length=50, default='adet')
    mevcut_miktar = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    minimum_stok = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    birim_fiyat = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    aktif = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Malzeme'
        verbose_name_plural = 'Malzemeler'
        ordering = ['ad']

    def __str__(self):
        return self.ad

    @property
    def stok_kritik(self):
        return self.mevcut_miktar <= self.minimum_stok


class StokHareketi(models.Model):
    HAREKET_TIPI_CHOICES = [
        ('giris', 'Giriş'),
        ('cikis', 'Çıkış'),
        ('duzeltme', 'Düzeltme'),
    ]

    malzeme = models.ForeignKey(Malzeme, on_delete=models.CASCADE, related_name='hareketler')
    hareket_tipi = models.CharField(max_length=15, choices=HAREKET_TIPI_CHOICES)
    miktar = models.DecimalField(max_digits=10, decimal_places=2)
    tedarikci = models.CharField(max_length=200, blank=True)
    birim_fiyat = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    notlar = models.CharField(max_length=300, blank=True)
    yapan = models.ForeignKey('accounts.User', on_delete=models.SET_NULL, null=True)
    tarih = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Stok Hareketi'
        verbose_name_plural = 'Stok Hareketleri'
        ordering = ['-tarih']

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if self.hareket_tipi == 'giris':
            self.malzeme.mevcut_miktar += self.miktar
        elif self.hareket_tipi == 'cikis':
            self.malzeme.mevcut_miktar -= self.miktar
        elif self.hareket_tipi == 'duzeltme':
            self.malzeme.mevcut_miktar = self.miktar
        self.malzeme.save()
