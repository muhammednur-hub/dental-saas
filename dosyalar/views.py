from rest_framework import generics, filters
from hastalar.models import Hasta
from .models import HastaDosyasi
from .serializers import HastaDosyasiSerializer


class HastaDosyasiListView(generics.ListCreateAPIView):
    serializer_class = HastaDosyasiSerializer
    filter_backends = [filters.OrderingFilter]
    ordering = ['-tarih']

    def get_queryset(self):
        hasta = Hasta.objects.get(pk=self.kwargs['hasta_pk'], klinik=self.request.user.klinik)
        qs = HastaDosyasi.objects.filter(hasta=hasta)
        dosya_tipi = self.request.query_params.get('dosya_tipi')
        if dosya_tipi:
            qs = qs.filter(dosya_tipi=dosya_tipi)
        return qs

    def perform_create(self, serializer):
        hasta = Hasta.objects.get(pk=self.kwargs['hasta_pk'], klinik=self.request.user.klinik)
        serializer.save(hasta=hasta, yukleme_yapan=self.request.user)


class HastaDosyasiDetailView(generics.RetrieveDestroyAPIView):
    serializer_class = HastaDosyasiSerializer

    def get_queryset(self):
        return HastaDosyasi.objects.filter(hasta__klinik=self.request.user.klinik)
