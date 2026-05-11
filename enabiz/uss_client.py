"""
Sağlık Bakanlığı USS (Ulusal Sağlık Sistemi) / e-Nabız XML Paket İstemcisi

Başvuru: https://enabiz.gov.tr → Kurumsal → Yazılım Firması Başvurusu
Teknik dok: https://enabiz.gov.tr/api-docs (kurumsal kullanıcı girişi gerektirir)

Paket formatı: XML (93 farklı paket tipi, kategori bazlı)
Auth: Bearer token (username + password ile alınır)
"""
import requests
import xml.etree.ElementTree as ET
from xml.dom import minidom
from datetime import datetime
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


# USS XML namespace'leri
NS = {
    'uss': 'http://uss.saglik.gov.tr/schema',
    'xsi': 'http://www.w3.org/2001/XMLSchema-instance',
}


class USSClient:
    """
    USS API istemcisi.

    settings.py'ye eklenecekler:
        USS_API_URL      = "https://uss.saglik.gov.tr/api"   # prod
        USS_API_URL      = "https://usstest.saglik.gov.tr/api"  # test
        USS_USERNAME     = "klinik_kullanici_adi"
        USS_PASSWORD     = "klinik_sifresi"
        USS_TESIS_KODU   = "123456"  # SGK tesis kodu
        USS_HKKS_KODU    = "HKKS-XXXXX"  # Hizmet Kalite Kodu
    """

    BASE_URL = getattr(settings, 'USS_API_URL', 'https://usstest.saglik.gov.tr/api')

    def __init__(self):
        self.session = requests.Session()
        self.token = None
        self._login()

    def _login(self):
        """USS API token al."""
        resp = self.session.post(
            f"{self.BASE_URL}/token",
            json={
                "kullaniciAdi": settings.USS_USERNAME,
                "sifre": settings.USS_PASSWORD,
                "tesisKodu": settings.USS_TESIS_KODU,
            },
            timeout=15,
        )
        resp.raise_for_status()
        self.token = resp.json().get('token') or resp.json().get('access_token')
        self.session.headers.update({
            'Authorization': f'Bearer {self.token}',
            'Content-Type': 'application/xml',
        })

    def paket_gonder(self, xml_string: str, paket_tipi: str) -> dict:
        """XML paket gönder, referans no döndür."""
        resp = self.session.post(
            f"{self.BASE_URL}/paket/gonder",
            data=xml_string.encode('utf-8'),
            params={'paketTipi': paket_tipi},
            timeout=30,
        )
        resp.raise_for_status()
        return resp.json()

    def paket_durum(self, referans_no: str) -> dict:
        """Gönderilen paketin durumunu sorgula."""
        resp = self.session.get(
            f"{self.BASE_URL}/paket/durum/{referans_no}",
            timeout=15,
        )
        resp.raise_for_status()
        return resp.json()

    def hasta_bilgi_sorgula(self, tc_kimlik: str) -> dict:
        """
        TC kimlik ile hastanın e-Nabız'daki temel bilgilerini sorgula.
        KVKK: Yalnızca klinik kaydı olan ve onay vermiş hastalar için kullanılabilir.
        """
        resp = self.session.get(
            f"{self.BASE_URL}/hasta/sorgula",
            params={'tcKimlik': tc_kimlik},
            timeout=15,
        )
        resp.raise_for_status()
        return resp.json()

    # ─── XML Paket Oluşturucular ──────────────────────────────────────────

    @staticmethod
    def muayene_paketi_olustur(hasta, muayene_notu, doktor) -> str:
        """
        Muayene kaydı için USS XML paketi oluştur.
        Paket Tipi: MUAYENE_BILGI (Tip 1)
        """
        root = ET.Element('USSPaket', {
            'xmlns': 'http://uss.saglik.gov.tr/schema',
            'paketTipi': 'MUAYENE_BILGI',
            'paketVersiyon': '1.0',
        })

        # Gönderici bilgisi
        gonderen = ET.SubElement(root, 'Gonderen')
        ET.SubElement(gonderen, 'TesisKodu').text = settings.USS_TESIS_KODU
        ET.SubElement(gonderen, 'TesisAdi').text = hasta.klinik.ad
        ET.SubElement(gonderen, 'GonderimTarihi').text = datetime.now().isoformat()

        # Hasta bilgisi
        hasta_el = ET.SubElement(root, 'Hasta')
        ET.SubElement(hasta_el, 'TCKimlik').text = hasta.tc_kimlik or ''
        ET.SubElement(hasta_el, 'Ad').text = hasta.ad
        ET.SubElement(hasta_el, 'Soyad').text = hasta.soyad
        ET.SubElement(hasta_el, 'DogumTarihi').text = (
            hasta.dogum_tarihi.isoformat() if hasta.dogum_tarihi else ''
        )

        # Muayene bilgisi
        muayene = ET.SubElement(root, 'Muayene')
        ET.SubElement(muayene, 'Tarih').text = muayene_notu.tarih.date().isoformat()
        ET.SubElement(muayene, 'Sikayet').text = muayene_notu.sikayet or ''
        ET.SubElement(muayene, 'Bulgular').text = muayene_notu.bulgular or ''
        ET.SubElement(muayene, 'YapilanIslemler').text = muayene_notu.yapilan_islemler or ''

        # Doktor
        doktor_el = ET.SubElement(root, 'Doktor')
        ET.SubElement(doktor_el, 'Ad').text = doktor.ad
        ET.SubElement(doktor_el, 'Soyad').text = doktor.soyad

        # ICD-10 teşhis kodları (opsiyonel — diş için Z29.x)
        teshisler = ET.SubElement(root, 'Teshisler')

        return _xml_to_string(root)

    @staticmethod
    def dis_tedavi_paketi_olustur(hasta, dis_kayitlari, doktor) -> str:
        """
        Diş tedavi bilgileri için USS XML paketi.
        Paket Tipi: DIS_TEDAVI (Diş Hekimliği özel paketi)
        """
        root = ET.Element('USSPaket', {
            'xmlns': 'http://uss.saglik.gov.tr/schema',
            'paketTipi': 'DIS_TEDAVI',
            'paketVersiyon': '1.0',
        })

        gonderen = ET.SubElement(root, 'Gonderen')
        ET.SubElement(gonderen, 'TesisKodu').text = settings.USS_TESIS_KODU
        ET.SubElement(gonderen, 'GonderimTarihi').text = datetime.now().isoformat()

        hasta_el = ET.SubElement(root, 'Hasta')
        ET.SubElement(hasta_el, 'TCKimlik').text = hasta.tc_kimlik or ''
        ET.SubElement(hasta_el, 'Ad').text = hasta.ad
        ET.SubElement(hasta_el, 'Soyad').text = hasta.soyad

        dis_bilgileri = ET.SubElement(root, 'DisBilgileri')
        for kayit in dis_kayitlari:
            dis_el = ET.SubElement(dis_bilgileri, 'Dis')
            ET.SubElement(dis_el, 'DisNo').text = str(kayit.dis_no)
            ET.SubElement(dis_el, 'Durum').text = kayit.durum
            ET.SubElement(dis_el, 'Tarih').text = str(kayit.tarih)
            ET.SubElement(dis_el, 'Not').text = kayit.not_alani or ''

        return _xml_to_string(root)


def _xml_to_string(element: ET.Element) -> str:
    """XML element'i güzel formatlı string'e çevir."""
    rough = ET.tostring(element, encoding='unicode')
    reparsed = minidom.parseString(rough)
    return reparsed.toprettyxml(indent='  ', encoding=None)
