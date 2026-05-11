import json
from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from rest_framework import generics, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny

from .models import WhatsAppMesaj, ChatbotKonusma, BakimTalimati, WpMesajSablonu
from .serializers import (
    WhatsAppMesajSerializer, BakimTalimatiSerializer,
    WpMesajSablonuSerializer, TopluMesajSerializer
)
from .utils import send_whatsapp_message


class WhatsAppMesajListView(generics.ListAPIView):
    serializer_class = WhatsAppMesajSerializer
    filter_backends = [filters.OrderingFilter]
    ordering = ['-gonderim_zamani']

    def get_queryset(self):
        qs = WhatsAppMesaj.objects.filter(klinik=self.request.user.klinik)
        tip = self.request.query_params.get('tip')
        durum = self.request.query_params.get('durum')
        hasta = self.request.query_params.get('hasta')
        if tip:
            qs = qs.filter(tip=tip)
        if durum:
            qs = qs.filter(durum=durum)
        if hasta:
            qs = qs.filter(hasta_id=hasta)
        return qs


class TopluMesajView(APIView):
    def post(self, request):
        serializer = TopluMesajSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        hasta_ids = serializer.validated_data['hasta_ids']
        mesaj = serializer.validated_data['mesaj']

        from hastalar.models import Hasta
        hastalar = Hasta.objects.filter(
            pk__in=hasta_ids,
            klinik=request.user.klinik,
            aktif=True,
        )
        gonderilen = 0
        for hasta in hastalar:
            if hasta.telefon:
                send_whatsapp_message(hasta.telefon, mesaj, klinik=request.user.klinik, hasta=hasta, tip='toplu')
                gonderilen += 1

        return Response({'gonderilen': gonderilen})


class BakimTalimatiListView(generics.ListCreateAPIView):
    serializer_class = BakimTalimatiSerializer

    def get_queryset(self):
        return BakimTalimati.objects.filter(klinik=self.request.user.klinik)

    def perform_create(self, serializer):
        serializer.save(klinik=self.request.user.klinik)


class BakimTalimatiDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = BakimTalimatiSerializer

    def get_queryset(self):
        return BakimTalimati.objects.filter(klinik=self.request.user.klinik)


class WpSablonListView(generics.ListCreateAPIView):
    serializer_class = WpMesajSablonuSerializer

    def get_queryset(self):
        return WpMesajSablonu.objects.filter(klinik=self.request.user.klinik)

    def perform_create(self, serializer):
        serializer.save(klinik=self.request.user.klinik)


class WpSablonDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = WpMesajSablonuSerializer

    def get_queryset(self):
        return WpMesajSablonu.objects.filter(klinik=self.request.user.klinik)


@csrf_exempt
@require_http_methods(['GET', 'POST'])
def webhook(request):
    """Meta WhatsApp Cloud API webhook."""
    if request.method == 'GET':
        mode = request.GET.get('hub.mode')
        token = request.GET.get('hub.verify_token')
        challenge = request.GET.get('hub.challenge')
        if mode == 'subscribe' and token == settings.WHATSAPP_VERIFY_TOKEN:
            return HttpResponse(challenge, content_type='text/plain')
        return HttpResponse('Forbidden', status=403)

    # POST — gelen mesaj işle
    try:
        data = json.loads(request.body)
        entry = data.get('entry', [{}])[0]
        changes = entry.get('changes', [{}])[0]
        value = changes.get('value', {})
        messages = value.get('messages', [])

        for msg in messages:
            telefon = msg.get('from', '')
            metin = msg.get('text', {}).get('body', '').strip()
            _chatbot_isle(telefon, metin)

    except Exception:
        pass

    return HttpResponse('OK')


def _chatbot_isle(telefon, metin):
    """Basit chatbot state machine."""
    from hastalar.models import Hasta
    from klinik.models import Klinik
    from randevular.models import Randevu
    from bildirim.utils import bildirim_olustur
    from accounts.models import User
    from django.utils import timezone

    # Telefona ait hastayı ve kliniği bul
    hasta = Hasta.objects.filter(telefon__icontains=telefon[-10:]).first()
    if not hasta:
        return

    klinik = hasta.klinik
    konusma, _ = ChatbotKonusma.objects.get_or_create(
        telefon=telefon, klinik=klinik,
        defaults={'hasta': hasta}
    )
    konusma.son_mesaj = metin
    konusma.save()

    # Log gelen mesaj
    WhatsAppMesaj.objects.create(
        klinik=klinik, hasta=hasta, telefon=telefon,
        tip='gelen', mesaj=metin, durum='gonderildi',
    )

    durum = konusma.durum

    if durum == 'BEKLIYOR' or metin.lower() in ['merhaba', 'hi', 'menu', 'menü']:
        cevap = (
            f'Merhaba {hasta.ad} 👋\n\n'
            '1️⃣ Randevularımı göster\n'
            '2️⃣ Randevu iptal et\n'
            '3️⃣ Yeni randevu talebi\n\n'
            'Seçiminizi yazın (1/2/3)'
        )
        konusma.durum = 'MENU'

    elif durum == 'MENU':
        if metin == '1':
            randevular = Randevu.objects.filter(
                hasta=hasta, durum='bekliyor',
                tarih_saat__gte=timezone.now()
            ).order_by('tarih_saat')[:3]
            if randevular:
                satirlar = [f'📅 {timezone.localtime(r.tarih_saat).strftime("%d.%m.%Y %H:%M")} - Dr. {r.doktor.tam_ad}' for r in randevular]
                cevap = 'Yaklaşan randevularınız:\n\n' + '\n'.join(satirlar)
            else:
                cevap = 'Yaklaşan randevunuz bulunmamaktadır.'
            konusma.durum = 'BEKLIYOR'

        elif metin == '2':
            cevap = 'İptal etmek istediğiniz randevunun tarihini yazar mısınız? (gg.aa.yyyy)'
            konusma.durum = 'IPTAL'

        elif metin == '3':
            cevap = 'Yeni randevu talebiniz alındı. En kısa sürede sizi arayacağız. 📞'
            # Resepsiyonistlere bildirim
            kullanicilar = User.objects.filter(klinik=klinik, rol__in=['admin', 'resepsiyonist'], is_active=True)
            for k in kullanicilar:
                bildirim_olustur(k, 'chatbot_mesaj', f'{hasta.tam_ad} WhatsApp üzerinden yeni randevu talep etti.', '/randevular/')
            konusma.durum = 'BEKLIYOR'

        else:
            cevap = 'Lütfen 1, 2 veya 3 yazın.'

    else:
        cevap = 'Mesajınız alındı, sizi en kısa sürede arayacağız. 📞'
        konusma.durum = 'BEKLIYOR'

    konusma.save()
    send_whatsapp_message(telefon, cevap, klinik=klinik, hasta=hasta, tip='giden')
