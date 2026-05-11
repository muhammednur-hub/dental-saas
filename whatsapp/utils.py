import requests
from django.conf import settings
from .models import WhatsAppMesaj


def send_whatsapp_message(phone, message, klinik=None, hasta=None, tip='giden'):
    """Meta Cloud API üzerinden WhatsApp mesajı gönderir."""
    phone = phone.replace('+', '').replace(' ', '').replace('-', '')
    if not phone.startswith('90'):
        phone = '90' + phone.lstrip('0')

    url = f'https://graph.facebook.com/v19.0/{settings.WHATSAPP_PHONE_NUMBER_ID}/messages'
    headers = {
        'Authorization': f'Bearer {settings.WHATSAPP_ACCESS_TOKEN}',
        'Content-Type': 'application/json',
    }
    payload = {
        'messaging_product': 'whatsapp',
        'to': phone,
        'type': 'text',
        'text': {'body': message},
    }

    log = WhatsAppMesaj(
        klinik=klinik,
        hasta=hasta,
        telefon=phone,
        tip=tip,
        mesaj=message,
    )

    try:
        resp = requests.post(url, json=payload, headers=headers, timeout=10)
        resp.raise_for_status()
        data = resp.json()
        log.durum = 'gonderildi'
        log.meta_message_id = data.get('messages', [{}])[0].get('id', '')
    except Exception as e:
        log.durum = 'hata'
        log.hata_mesaji = str(e)
    finally:
        if klinik:
            log.save()

    return log
