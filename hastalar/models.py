from django.db import models


class Hasta(models.Model):
    CINSIYET_CHOICES = [('E', 'Erkek'), ('K', 'Kadın'), ('B', 'Belirtilmemiş')]
    KAN_GRUBU_CHOICES = [
        ('A+', 'A Rh+'), ('A-', 'A Rh-'),
        ('B+', 'B Rh+'), ('B-', 'B Rh-'),
        ('AB+', 'AB Rh+'), ('AB-', 'AB Rh-'),
        ('0+', '0 Rh+'), ('0-', '0 Rh-'),
        ('', 'Bilinmiyor'),
    ]

    klinik = models.ForeignKey('klinik.Klinik', on_delete=models.CASCADE, related_name='hastalar')
    ad = models.CharField(max_length=100)
    soyad = models.CharField(max_length=100)
    tc_kimlik = models.CharField(max_length=11, blank=True)
    dogum_tarihi = models.DateField(null=True, blank=True)
    cinsiyet = models.CharField(max_length=1, choices=CINSIYET_CHOICES, default='B')
    telefon = models.CharField(max_length=20)
    email = models.EmailField(blank=True)
    adres = models.TextField(blank=True)
    kan_grubu = models.CharField(max_length=3, choices=KAN_GRUBU_CHOICES, blank=True)
    notlar = models.TextField(blank=True)
    aktif = models.BooleanField(default=True)
    olusturulma = models.DateTimeField(auto_now_add=True)
    guncelleme = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Hasta'
        verbose_name_plural = 'Hastalar'
        ordering = ['soyad', 'ad']

    def __str__(self):
        return f'{self.ad} {self.soyad}'

    @property
    def tam_ad(self):
        return f'{self.ad} {self.soyad}'


class Anamnez(models.Model):
    hasta = models.OneToOneField(Hasta, on_delete=models.CASCADE, related_name='anamnez')
    alerjiler = models.TextField(blank=True)
    kullanulan_ilaclar = models.TextField(blank=True)
    kronik_hastaliklar = models.TextField(blank=True)
    gecirmis_ameliyatlar = models.TextField(blank=True)
    diger_notlar = models.TextField(blank=True)
    guncelleme = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Anamnez'

    def __str__(self):
        return f'{self.hasta.tam_ad} - Anamnez'
