from rest_framework import generics, filters
from .models import Malzeme, StokHareketi
from .serializers import MalzemeSerializer, StokHareketiSerializer


class MalzemeListCreateView(generics.ListCreateAPIView):
    serializer_class = MalzemeSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['ad', 'kategori']
    ordering = ['ad']

    def get_queryset(self):
        qs = Malzeme.objects.filter(klinik=self.request.user.klinik)
        kritik = self.request.query_params.get('kritik')
        kategori = self.request.query_params.get('kategori')
        if kritik == 'true':
            from django.db.models import F
            qs = qs.filter(mevcut_miktar__lte=F('minimum_stok'))
        if kategori:
            qs = qs.filter(kategori=kategori)
        return qs

    def perform_create(self, serializer):
        serializer.save(klinik=self.request.user.klinik)


class MalzemeDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = MalzemeSerializer

    def get_queryset(self):
        return Malzeme.objects.filter(klinik=self.request.user.klinik)


class StokHareketiListView(generics.ListCreateAPIView):
    serializer_class = StokHareketiSerializer

    def get_queryset(self):
        qs = StokHareketi.objects.filter(malzeme__klinik=self.request.user.klinik)
        malzeme = self.request.query_params.get('malzeme')
        if malzeme:
            qs = qs.filter(malzeme_id=malzeme)
        return qs

    def perform_create(self, serializer):
        serializer.save(yapan=self.request.user)
