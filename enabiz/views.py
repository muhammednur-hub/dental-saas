"""
e-Nabız / USS entegrasyon endpoint'leri
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from hastalar.models import Hasta
from tedavi.models import MuayeneNotu
from dental_chart.models import DishKayit
from .models import EnabizGonderimLog, EnabizOnay
import logging

logger = logging.getLogger(__name__)


class EnabizMuayeneGonderView(APIView):
    """
    Tamamlanan muayene notunu USS'ye gönder.
    KVKK: Hasta onayı zorunludur.
    """

    def post(self, request, muayene_id):
        try:
            muayene = MuayeneNotu.objects.get(
                pk=muayene_id,
                hasta__klinik=request.user.klinik
            )
        except MuayeneNotu.DoesNotExist:
            return Response({'detail': 'Muayene notu bulunamadı.'}, status=404)

        hasta = muayene.hasta

        # KVKK onay kontrolü
        try:
            onay = EnabizOnay.objects.get(hasta=hasta)
            if not onay.onay_verildi:
                return Response({
                    'detail': 'Hasta e-Nabız veri paylaşımına onay vermemiş.',
                    'kvkk': True,
                }, status=403)
        except EnabizOnay.DoesNotExist:
            return Response({
                'detail': 'Hasta için KVKK onay kaydı bulunamadı.',
                'kvkk': True,
            }, status=403)

        # TC kimlik zorunluluğu
        if not hasta.tc_kimlik:
            return Response({'detail': 'Hasta TC kimlik numarası girilmemiş.'}, status=400)

        log = EnabizGonderimLog(
            klinik=request.user.klinik,
            hasta=hasta,
            paket_tipi='muayene',
            xml_ozeti=f'Muayene #{muayene_id}, Tarih: {muayene.tarih.date()}',
        )

        try:
            from .uss_client import USSClient
            client = USSClient()
            xml = USSClient.muayene_paketi_olustur(hasta, muayene, muayene.doktor)
            sonuc = client.paket_gonder(xml, 'MUAYENE_BILGI')

            log.durum = 'gonderildi'
            log.uss_referans_no = sonuc.get('referansNo', '')
            log.save()

            return Response({
                'basarili': True,
                'referans_no': log.uss_referans_no,
                'mesaj': 'e-Nabız\'a başarıyla gönderildi.',
            })

        except Exception as e:
            logger.error(f"USS gönderim hatası: {e}")
            log.durum = 'hata'
            log.hata_mesaji = str(e)
            log.save()
            return Response({'detail': f'USS gönderim hatası: {str(e)}'}, status=500)


class EnabizDisTedaviGonderView(APIView):
    """Diş tedavi bilgilerini USS'ye gönder."""

    def post(self, request, hasta_id):
        try:
            hasta = Hasta.objects.get(pk=hasta_id, klinik=request.user.klinik)
        except Hasta.DoesNotExist:
            return Response({'detail': 'Hasta bulunamadı.'}, status=404)

        # KVKK kontrolü
        try:
            onay = EnabizOnay.objects.get(hasta=hasta, onay_verildi=True)
        except EnabizOnay.DoesNotExist:
            return Response({'detail': 'Hasta KVKK onayı yok.'}, status=403)

        if not hasta.tc_kimlik:
            return Response({'detail': 'Hasta TC kimliği girilmemiş.'}, status=400)

        dis_kayitlari = DishKayit.objects.filter(hasta=hasta).order_by('dis_no')

        log = EnabizGonderimLog(
            klinik=request.user.klinik,
            hasta=hasta,
            paket_tipi='tedavi',
            xml_ozeti=f'Diş tedavi — {dis_kayitlari.count()} diş kaydı',
        )

        try:
            from .uss_client import USSClient
            client = USSClient()
            xml = USSClient.dis_tedavi_paketi_olustur(hasta, dis_kayitlari, request.user)
            sonuc = client.paket_gonder(xml, 'DIS_TEDAVI')

            log.durum = 'gonderildi'
            log.uss_referans_no = sonuc.get('referansNo', '')
            log.save()

            return Response({'basarili': True, 'referans_no': log.uss_referans_no})

        except Exception as e:
            log.durum = 'hata'
            log.hata_mesaji = str(e)
            log.save()
            return Response({'detail': str(e)}, status=500)


class EnabizKVKKOnayView(APIView):
    """Hasta KVKK onayını kaydet / güncelle."""

    def post(self, request, hasta_id):
        try:
            hasta = Hasta.objects.get(pk=hasta_id, klinik=request.user.klinik)
        except Hasta.DoesNotExist:
            return Response({'detail': 'Hasta bulunamadı.'}, status=404)

        onay, _ = EnabizOnay.objects.get_or_create(hasta=hasta)
        onay.onay_verildi = request.data.get('onay', False)
        onay.onay_tarihi = timezone.now() if onay.onay_verildi else None
        onay.onay_metni = request.data.get('onay_metni', '')
        onay.imza = request.data.get('imza', '')
        onay.save()

        return Response({
            'hasta': hasta.tam_ad,
            'onay_verildi': onay.onay_verildi,
            'onay_tarihi': onay.onay_tarihi,
        })

    def get(self, request, hasta_id):
        try:
            hasta = Hasta.objects.get(pk=hasta_id, klinik=request.user.klinik)
            onay = EnabizOnay.objects.get(hasta=hasta)
            return Response({
                'onay_verildi': onay.onay_verildi,
                'onay_tarihi': onay.onay_tarihi,
            })
        except (Hasta.DoesNotExist, EnabizOnay.DoesNotExist):
            return Response({'onay_verildi': False, 'onay_tarihi': None})


class EnabizDurumSorguView(APIView):
    """Gönderilen paketin durumunu sorgula."""

    def get(self, request, referans_no):
        try:
            from .uss_client import USSClient
            client = USSClient()
            durum = client.paket_durum(referans_no)
            return Response(durum)
        except Exception as e:
            return Response({'detail': str(e)}, status=500)


class EnabizLogListView(APIView):
    """Klinik bazlı gönderim loglarını listele."""

    def get(self, request):
        from rest_framework.pagination import PageNumberPagination
        from django.core import serializers
        import json

        loglar = EnabizGonderimLog.objects.filter(
            klinik=request.user.klinik
        ).select_related('hasta').order_by('-gonderim_zamani')[:50]

        data = [{
            'id': l.id,
            'hasta': l.hasta.tam_ad,
            'paket_tipi': l.get_paket_tipi_display(),
            'durum': l.durum,
            'gonderim_zamani': l.gonderim_zamani.isoformat(),
            'uss_referans_no': l.uss_referans_no,
            'hata_mesaji': l.hata_mesaji,
        } for l in loglar]

        return Response({'results': data, 'count': len(data)})
