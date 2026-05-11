from rest_framework import generics, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from .models import Randevu
from .serializers import RandevuSerializer, RandevuListSerializer


class RandevuListCreateView(generics.ListCreateAPIView):
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['hasta__ad', 'hasta__soyad', 'hasta__telefon']
    ordering_fields = ['tarih_saat', 'durum']
    ordering = ['tarih_saat']

    def get_queryset(self):
        qs = Randevu.objects.filter(klinik=self.request.user.klinik).select_related('hasta', 'doktor')
        doktor = self.request.query_params.get('doktor')
        durum = self.request.query_params.get('durum')
        tarih_baslangic = self.request.query_params.get('tarih_baslangic')
        tarih_bitis = self.request.query_params.get('tarih_bitis')
        hasta = self.request.query_params.get('hasta')

        if doktor:
            qs = qs.filter(doktor_id=doktor)
        if durum:
            qs = qs.filter(durum=durum)
        if tarih_baslangic:
            qs = qs.filter(tarih_saat__date__gte=tarih_baslangic)
        if tarih_bitis:
            qs = qs.filter(tarih_saat__date__lte=tarih_bitis)
        if hasta:
            qs = qs.filter(hasta_id=hasta)
        return qs

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return RandevuListSerializer
        return RandevuSerializer

    def perform_create(self, serializer):
        serializer.save(klinik=self.request.user.klinik)


class RandevuDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = RandevuSerializer

    def get_queryset(self):
        return Randevu.objects.filter(klinik=self.request.user.klinik)


class TopluGelmediBisaretleView(APIView):
    """Geçmiş 'bekliyor' randevuları toplu olarak 'gelmedi' yap."""
    def post(self, request):
        simdi = timezone.now()
        guncellenen = Randevu.objects.filter(
            klinik=request.user.klinik,
            durum='bekliyor',
            tarih_saat__lt=simdi,
        ).update(durum='gelmedi')
        return Response({'guncellenen': guncellenen})


class BugunkuRandevularView(generics.ListAPIView):
    serializer_class = RandevuListSerializer

    def get_queryset(self):
        bugun = timezone.now().date()
        return Randevu.objects.filter(
            klinik=self.request.user.klinik,
            tarih_saat__date=bugun,
        ).select_related('hasta', 'doktor').order_by('tarih_saat')
