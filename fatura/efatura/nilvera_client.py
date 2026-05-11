"""
Nilvera (GİB Onaylı Entegratör) e-Fatura / e-Arşiv API İstemcisi
Dokümantasyon: https://nilvera.com/api-docs
"""
import requests
import base64
from datetime import datetime
from decimal import Decimal
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


class NilveraClient:
    """
    Nilvera API üzerinden e-Fatura ve e-Arşiv gönderimi.

    settings.py'ye eklenecekler:
        NILVERA_API_URL    = "https://efaturaapi.nilvera.com"  # prod
        NILVERA_USERNAME   = "kullanici@firma.com"
        NILVERA_PASSWORD   = "sifre"
        NILVERA_VKN        = "1234567890"           # 10 haneli VKN
        EFATURA_TIPI       = "TICARIFATURA"         # veya "TEMELFATURA"
    """

    BASE_URL = getattr(settings, 'NILVERA_API_URL', 'https://efaturaapi.nilvera.com')

    def __init__(self):
        self.session = requests.Session()
        self.token = None
        self._login()

    def _login(self):
        """Bearer token al."""
        resp = self.session.post(
            f"{self.BASE_URL}/kullanici/token",
            json={
                "kullanici": settings.NILVERA_USERNAME,
                "sifre": settings.NILVERA_PASSWORD,
            },
            timeout=15,
        )
        resp.raise_for_status()
        self.token = resp.json()['token']
        self.session.headers.update({'Authorization': f'Bearer {self.token}'})

    def _headers(self):
        return {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.token}',
        }

    # ─── e-Fatura (B2B — Kayıtlı Mükellef) ──────────────────────────────

    def efatura_gonder(self, fatura_data: dict) -> dict:
        """
        Kayıtlı mükellefe (firmalara) e-Fatura gönder.
        fatura_data: _fatura_dict_hazirla() çıktısı
        """
        resp = self.session.post(
            f"{self.BASE_URL}/efatura/gonder",
            json=fatura_data,
            timeout=30,
        )
        resp.raise_for_status()
        return resp.json()

    # ─── e-Arşiv (B2C — Bireysel veya kayıtsız) ──────────────────────────

    def earsiv_gonder(self, fatura_data: dict) -> dict:
        """
        Bireysel müşteriye e-Arşiv fatura gönder.
        Otomatik 24 saat içinde GİB'e raporlanır.
        """
        resp = self.session.post(
            f"{self.BASE_URL}/earsiv/gonder",
            json=fatura_data,
            timeout=30,
        )
        resp.raise_for_status()
        return resp.json()

    def durum_sorgula(self, ettn: str) -> dict:
        """ETTN (UUID) ile fatura durumunu sorgula."""
        resp = self.session.get(
            f"{self.BASE_URL}/efatura/durum/{ettn}",
            timeout=15,
        )
        resp.raise_for_status()
        return resp.json()

    def pdf_al(self, ettn: str) -> bytes:
        """Fatura PDF'ini byte olarak döndür."""
        resp = self.session.get(
            f"{self.BASE_URL}/efatura/pdf/{ettn}",
            timeout=30,
        )
        resp.raise_for_status()
        return resp.content

    # ─── VKN/TCKN kayıt kontrolü ─────────────────────────────────────────

    def mukellef_sorgula(self, vkn_tckn: str) -> bool:
        """VKN veya TCKN'nin e-Fatura sistemine kayıtlı olup olmadığını kontrol et."""
        resp = self.session.get(
            f"{self.BASE_URL}/efatura/mukellef/{vkn_tckn}",
            timeout=10,
        )
        if resp.status_code == 404:
            return False
        resp.raise_for_status()
        return resp.json().get('kayitli', False)

    # ─── Fatura verisi hazırlama ──────────────────────────────────────────

    @staticmethod
    def fatura_dict_hazirla(fatura, hasta) -> dict:
        """
        Django Fatura modelinden UBL-TR uyumlu dict oluştur.

        fatura: fatura.models.Fatura instance
        hasta:  hastalar.models.Hasta instance
        """
        now = datetime.now()
        kalemler_ubl = []

        for i, kalem in enumerate(fatura.kalemler, start=1):
            miktar = Decimal(str(kalem.get('miktar', 1)))
            birim_fiyat = Decimal(str(kalem.get('birim_fiyat', 0)))
            kdv_orani = Decimal(str(kalem.get('kdv_orani', 10)))  # Sağlık = %10
            kdv_tutari = (miktar * birim_fiyat * kdv_orani / 100).quantize(Decimal('0.01'))

            kalemler_ubl.append({
                "siraNo": i,
                "aciklama": kalem.get('aciklama', ''),
                "miktar": float(miktar),
                "birim": "C62",                      # UBL birimi: C62 = adet
                "birimFiyat": float(birim_fiyat),
                "kdvOrani": float(kdv_orani),
                "kdvTutari": float(kdv_tutari),
                "satirTutari": float(miktar * birim_fiyat),
            })

        ara_toplam = sum(
            Decimal(str(k['satirTutari'])) for k in kalemler_ubl
        )
        toplam_kdv = sum(
            Decimal(str(k['kdvTutari'])) for k in kalemler_ubl
        )
        genel_toplam = ara_toplam + toplam_kdv

        return {
            "faturaUUID": str(fatura.pk).zfill(16),   # UUID üretilecek
            "faturaTarihi": now.strftime("%Y-%m-%d"),
            "faturaSaati": now.strftime("%H:%M:%S"),
            "faturaTipi": "SATIS",
            "paraBirimi": "TRY",

            # Gönderen (Klinik)
            "gonderen": {
                "vkn": settings.NILVERA_VKN,
                "unvan": fatura.klinik.ad,
                "adres": fatura.klinik.adres,
                "telefon": fatura.klinik.telefon,
                "email": getattr(fatura.klinik, 'email', ''),
            },

            # Alıcı (Hasta)
            "alici": {
                "tcVkn": hasta.tc_kimlik or "",
                "ad": hasta.ad,
                "soyad": hasta.soyad,
                "adres": hasta.adres or "",
                "telefon": hasta.telefon,
                "email": hasta.email or "",
            },

            # Kalemler
            "satirlar": kalemler_ubl,

            # Toplamlar
            "araToplam": float(ara_toplam),
            "hesaplananKdv": float(toplam_kdv),
            "genelToplam": float(genel_toplam),

            # Notlar
            "notlar": [fatura.notlar] if fatura.notlar else [],
        }
