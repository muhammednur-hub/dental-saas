from django.db import models


class Bildirim(models.Model):
    TIP_CHOICES = [
        ('yeni_randevu', 'Yeni Randevu'),
        ('randevu_iptal', 'Randevu İptal'),
        ('dusuk_stok', 'Düşük Stok'),
        ('gecikmi_taksit', 'Gecikmiş Taksit'),
        ('chatbot_mesaj', 'Yeni Chatbot Mesajı'),
        ('genel', 'Genel'),
    ]

    kullanici = models.ForeignKey('accounts.User', on_delete=models.CASCADE, related_name='bildirimler')
    tip = models.CharField(max_length=20, choices=TIP_CHOICES, default='genel')
    mesaj = models.TextField()
    okundu = models.BooleanField(default=False)
    link = models.CharField(max_length=200, blank=True)
    olusturulma = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Bildirim'
        verbose_name_plural = 'Bildirimler'
        ordering = ['-olusturulma']

    def __str__(self):
        return f'{self.kullanici} - {self.get_tip_display()}'
