from django.db import models


class HastaDosyasi(models.Model):
    DOSYA_TIPI_CHOICES = [
        ('rontgen', 'Röntgen'),
        ('panoramik', 'Panoramik'),
        ('ct', 'CT / CBCT'),
        ('fotograf', 'Fotoğraf'),
        ('diger', 'Diğer'),
    ]

    hasta = models.ForeignKey('hastalar.Hasta', on_delete=models.CASCADE, related_name='dosyalar')
    yukleme_yapan = models.ForeignKey('accounts.User', on_delete=models.SET_NULL, null=True)
    dosya_tipi = models.CharField(max_length=20, choices=DOSYA_TIPI_CHOICES, default='diger')
    dosya = models.FileField(upload_to='hasta_dosyalari/%Y/%m/')
    aciklama = models.CharField(max_length=300, blank=True)
    tarih = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Hasta Dosyası'
        verbose_name_plural = 'Hasta Dosyaları'
        ordering = ['-tarih']

    def __str__(self):
        return f'{self.hasta} - {self.get_dosya_tipi_display()} ({self.tarih.date()})'
