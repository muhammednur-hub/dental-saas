"""
e-Fatura & e-Arşiv API endpoint'leri
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.http import HttpResponse
from fatura.models import Fatura
from hastalar.models import Hasta
import logging

logger = logging.getLogger(__name__)


class EFaturaGonderView(APIView):
    """
    Seçilen fatura için e-Fatura veya e-Arşiv gönder.
    Hasta TC/VKN'sine göre otomatik karar verilir:
      - Kayıtlı mükellef → e-Fatura
      - Bireysel          → e-Arşiv
    """

    def post(self, request, fatura_id):
        try:
            fatura = Fatura.objects.get(pk=fatura_id, klinik=request.user.klinik)
            hasta = fatura.hasta
        except Fatura.DoesNotExist:
            return Response({'detail': 'Fatura bulunamadı.'}, status=404)

        try:
            from .nilvera_client import NilveraClient
            client = NilveraClient()
            fatura_data = NilveraClient.fatura_dict_hazirla(fatura, hasta)

            # Hasta VKN/TC kontrolü
            kayitli = False
            if hasta.tc_kimlik:
                kayitli = client.mukellef_sorgula(hasta.tc_kimlik)

            if kayitli:
                sonuc = client.efatura_gonder(fatura_data)
                tip = 'e-Fatura'
            else:
                sonuc = client.earsiv_gonder(fatura_data)
                tip = 'e-Arşiv'

            # ETTN'i fatura modeline kaydet
            ettn = sonuc.get('ettn') or sonuc.get('uuid', '')
            if ettn:
                fatura.notlar = (fatura.notlar or '') + f'\n{tip} ETTN: {ettn}'
                fatura.save(update_fields=['notlar'])

            return Response({
                'basarili': True,
                'tip': tip,
                'ettn': ettn,
                'mesaj': f'{tip} başarıyla gönderildi.',
            })

        except Exception as e:
            logger.error(f"e-Fatura gönderim hatası: {e}")
            return Response(
                {'detail': f'Gönderim hatası: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class EFaturaDurumView(APIView):
    """ETTN ile fatura durumunu sorgula."""

    def get(self, request, ettn):
        try:
            from .nilvera_client import NilveraClient
            client = NilveraClient()
            durum = client.durum_sorgula(ettn)
            return Response(durum)
        except Exception as e:
            return Response({'detail': str(e)}, status=500)


class EFaturaPDFView(APIView):
    """e-Fatura PDF'ini indir."""

    def get(self, request, ettn):
        try:
            from .nilvera_client import NilveraClient
            client = NilveraClient()
            pdf_bytes = client.pdf_al(ettn)
            response = HttpResponse(pdf_bytes, content_type='application/pdf')
            response['Content-Disposition'] = f'attachment; filename="efatura_{ettn}.pdf"'
            return response
        except Exception as e:
            return Response({'detail': str(e)}, status=500)


class MukellefSorguView(APIView):
    """VKN/TCKN'nin e-Fatura sistemine kayıtlı olup olmadığını kontrol et."""

    def get(self, request):
        vkn_tckn = request.query_params.get('vkn_tckn', '')
        if not vkn_tckn:
            return Response({'detail': 'vkn_tckn parametresi gerekli.'}, status=400)
        try:
            from .nilvera_client import NilveraClient
            client = NilveraClient()
            kayitli = client.mukellef_sorgula(vkn_tckn)
            return Response({'kayitli': kayitli, 'vkn_tckn': vkn_tckn})
        except Exception as e:
            return Response({'detail': str(e)}, status=500)
