import os
from celery import Celery
from celery.schedules import crontab

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'dental_saas.settings')

app = Celery('dental_saas')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()

app.conf.beat_schedule = {
    'sabah-hatirlatmalar': {
        'task': 'whatsapp.tasks.sabah_hatirlatmalari_gonder',
        'schedule': crontab(hour=9, minute=0),
    },
    'dogum-gunu-kontrol': {
        'task': 'whatsapp.tasks.dogum_gunu_mesajlari',
        'schedule': crontab(hour=9, minute=30),
    },
    '6ay-kontrol': {
        'task': 'whatsapp.tasks.alti_ay_kontrol_mesajlari',
        'schedule': crontab(hour=10, minute=0, day_of_week='monday'),
    },
    'stok-kontrol': {
        'task': 'stok.tasks.dusuk_stok_bildirimleri',
        'schedule': crontab(hour=8, minute=0),
    },
    'taksit-gecikme-kontrol': {
        'task': 'fatura.tasks.gecikmi_taksit_bildirimleri',
        'schedule': crontab(hour=8, minute=30),
    },
}
