from django.db import models
from django.core.exceptions import ValidationError


class Randevu(models.Model):
    DURUM_CHOICES = [
        ('bekliyor', 'Bekliyor'),
        ('tamamlandi', 'Tamamlandı'),
        ('iptal', 'İptal'),
        ('gelmedi', 'Gelmedi'),
    ]

    klinik = models.ForeignKey('klinik.Klinik', on_delete=models.CASCADE, related_name='randevular')
    hasta = models.ForeignKey('hastalar.Hasta', on_delete=models.CASCADE, related_name='randevular')
    doktor = models.ForeignKey('accounts.User', on_delete=models.CASCADE, related_name='randevular')
    tarih_saat = models.DateTimeField()
    sure = models.PositiveIntegerField(default=30, help_text='Dakika')
    durum = models.CharField(max_length=15, choices=DURUM_CHOICES, default='bekliyor')
    not_alani = models.TextField(blank=True)
    olusturulma = models.DateTimeField(auto_now_add=True)
    guncelleme = models.DateTimeField(auto_now=True)

    # WhatsApp hatırlatma gönderildi mi
    wp_24saat_gonderildi = models.BooleanField(default=False)
    wp_2saat_gonderildi = models.BooleanField(default=False)
    wp_sonrasi_gonderildi = models.BooleanField(default=False)

    class Meta:
        verbose_name = 'Randevu'
        verbose_name_plural = 'Randevular'
        ordering = ['tarih_saat']

    def __str__(self):
        return f'{self.hasta} - {self.doktor} - {self.tarih_saat}'

    def clean(self):
        from datetime import timedelta
        if not self.tarih_saat:
            return
        bitis = self.tarih_saat + timedelta(minutes=self.sure)
        cakisan = Randevu.objects.filter(
            doktor=self.doktor,
            tarih_saat__lt=bitis,
            durum__in=['bekliyor', 'tamamlandi'],
        ).exclude(pk=self.pk)
        for r in cakisan:
            r_bitis = r.tarih_saat + timedelta(minutes=r.sure)
            if self.tarih_saat < r_bitis:
                raise ValidationError(
                    f'Bu doktorun {self.tarih_saat} - {bitis} saatleri arasında çakışan randevusu var.'
                )
