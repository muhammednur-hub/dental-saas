from rest_framework.views import APIView
from rest_framework.response import Response
from django.utils import timezone
from datetime import timedelta
from django.db.models import Sum, Count


class DashboardView(APIView):
    def get(self, request):
        klinik = request.user.klinik
        simdi = timezone.now()
        bugun = simdi.date()
        bu_hafta_baslangic = bugun - timedelta(days=bugun.weekday())
        bu_ay_baslangic = bugun.replace(day=1)

        from randevular.models import Randevu
        from fatura.models import Fatura

        bugunun_randevulari = Randevu.objects.filter(klinik=klinik, tarih_saat__date=bugun)
        bu_hafta_randevulari = Randevu.objects.filter(klinik=klinik, tarih_saat__date__gte=bu_hafta_baslangic)

        bu_ay_gelir = Fatura.objects.filter(
            klinik=klinik,
            olusturulma__date__gte=bu_ay_baslangic,
        ).aggregate(toplam=Sum('odenen'))['toplam'] or 0

        bekleyen_fatura = Fatura.objects.filter(
            klinik=klinik,
            durum__in=['bekliyor', 'kismi'],
        ).aggregate(toplam=Sum('toplam') - Sum('odenen'))['toplam'] or 0

        son_randevular = Randevu.objects.filter(
            klinik=klinik
        ).select_related('hasta', 'doktor').order_by('-tarih_saat')[:5]

        # Son 6 ay verileri
        aylik_veriler = []
        for i in range(5, -1, -1):
            ay_baslangic = (simdi - timedelta(days=30*i)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            ay_bitis = (ay_baslangic + timedelta(days=32)).replace(day=1)
            randevu_sayisi = Randevu.objects.filter(
                klinik=klinik,
                tarih_saat__gte=ay_baslangic,
                tarih_saat__lt=ay_bitis,
            ).count()
            gelir = Fatura.objects.filter(
                klinik=klinik,
                olusturulma__gte=ay_baslangic,
                olusturulma__lt=ay_bitis,
            ).aggregate(toplam=Sum('odenen'))['toplam'] or 0

            aylik_veriler.append({
                'ay': ay_baslangic.strftime('%b %Y'),
                'randevu_sayisi': randevu_sayisi,
                'gelir': float(gelir),
            })

        # Randevu durum dağılımı
        durum_dagilimi = list(Randevu.objects.filter(klinik=klinik).values('durum').annotate(sayi=Count('id')))

        from randevular.serializers import RandevuListSerializer
        return Response({
            'bugun_randevu_sayisi': bugunun_randevulari.count(),
            'bu_hafta_randevu_sayisi': bu_hafta_randevulari.count(),
            'bugun_gelmedi_sayisi': bugunun_randevulari.filter(durum='gelmedi').count(),
            'bu_ay_gelir': float(bu_ay_gelir),
            'bekleyen_fatura_tutari': float(bekleyen_fatura),
            'son_randevular': RandevuListSerializer(son_randevular, many=True).data,
            'aylik_veriler': aylik_veriler,
            'durum_dagilimi': durum_dagilimi,
        })
