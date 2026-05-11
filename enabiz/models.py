from django.db import models


class EnabizGonderimLog(models.Model):
    """
    USS / e-Nabız'a gönderilen her XML paketinin kaydı.
    KVKK gereği log tutulması zorunludur.
    """
    DURUM_CHOICES = [
        ('bekliyor', 'Bekliyor'),
        ('gonderildi', 'Gönderildi'),
        ('onaylandi', 'Onaylandı'),
        ('hata', 'Hata'),
        ('reddedildi', 'Reddedildi'),
    ]
    PAKET_TIP_CHOICES = [
        ('muayene', 'Muayene Kaydı'),
        ('teshis', 'Teşhis'),
        ('tedavi', 'Tedavi'),
        ('recete', 'Reçete'),
        ('laboratur', 'Laboratuvar'),
    ]

    klinik = models.ForeignKey('klinik.Klinik', on_delete=models.CASCADE)
    hasta = models.ForeignKey('hastalar.Hasta', on_delete=models.CASCADE)
    paket_tipi = models.CharField(max_length=20, choices=PAKET_TIP_CHOICES)
    gonderim_zamani = models.DateTimeField(auto_now_add=True)
    durum = models.CharField(max_length=15, choices=DURUM_CHOICES, default='bekliyor')
    uss_referans_no = models.CharField(max_length=100, blank=True)
    hata_mesaji = models.TextField(blank=True)
    xml_ozeti = models.TextField(blank=True, help_text='KVKK: Tam XML saklanmaz, sadece özet')

    class Meta:
        verbose_name = 'e-Nabız Gönderim Logu'
        verbose_name_plural = 'e-Nabız Gönderim Logları'
        ordering = ['-gonderim_zamani']

    def __str__(self):
        return f'{self.hasta} — {self.get_paket_tipi_display()} — {self.durum}'


class EnabizOnay(models.Model):
    """
    Hastanın e-Nabız veri paylaşımı için verdiği KVKK onayı.
    """
    hasta = models.OneToOneField('hastalar.Hasta', on_delete=models.CASCADE, related_name='enabiz_onay')
    onay_verildi = models.BooleanField(default=False)
    onay_tarihi = models.DateTimeField(null=True, blank=True)
    onay_metni = models.TextField(blank=True)
    imza = models.CharField(max_length=200, blank=True, help_text='Dijital imza / ıslak imza referansı')

    class Meta:
        verbose_name = 'e-Nabız KVKK Onayı'

    def __str__(self):
        return f'{self.hasta} — {"Onaylı" if self.onay_verildi else "Onaysız"}'
