from rest_framework import generics, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from django.http import HttpResponse
from .models import Fatura, TaksitPlani
from .serializers import FaturaSerializer, TaksitPlaniSerializer
from .pdf_utils import fatura_pdf_olustur


class FaturaListCreateView(generics.ListCreateAPIView):
    serializer_class = FaturaSerializer
    filter_backends = [filters.OrderingFilter]
    ordering = ['-olusturulma']

    def get_queryset(self):
        qs = Fatura.objects.filter(klinik=self.request.user.klinik).select_related('hasta')
        durum = self.request.query_params.get('durum')
        hasta = self.request.query_params.get('hasta')
        tarih_baslangic = self.request.query_params.get('tarih_baslangic')
        tarih_bitis = self.request.query_params.get('tarih_bitis')
        if durum:
            qs = qs.filter(durum=durum)
        if hasta:
            qs = qs.filter(hasta_id=hasta)
        if tarih_baslangic:
            qs = qs.filter(olusturulma__date__gte=tarih_baslangic)
        if tarih_bitis:
            qs = qs.filter(olusturulma__date__lte=tarih_bitis)
        return qs

    def perform_create(self, serializer):
        serializer.save(klinik=self.request.user.klinik)


class FaturaDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = FaturaSerializer

    def get_queryset(self):
        return Fatura.objects.filter(klinik=self.request.user.klinik)


class FaturaPDFView(APIView):
    def get(self, request, pk):
        fatura = Fatura.objects.get(pk=pk, klinik=request.user.klinik)
        pdf = fatura_pdf_olustur(fatura)
        response = HttpResponse(pdf, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="fatura_{fatura.pk}.pdf"'
        return response


class TaksitPlaniView(generics.RetrieveUpdateAPIView):
    serializer_class = TaksitPlaniSerializer

    def get_queryset(self):
        return TaksitPlani.objects.filter(fatura__klinik=self.request.user.klinik)


class TaksitPlaniCreateView(generics.CreateAPIView):
    serializer_class = TaksitPlaniSerializer

    def perform_create(self, serializer):
        fatura = Fatura.objects.get(pk=self.kwargs['fatura_pk'], klinik=self.request.user.klinik)
        serializer.save(fatura=fatura)
