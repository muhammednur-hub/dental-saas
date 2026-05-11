from rest_framework import generics, permissions
from .models import Klinik, CalismaGunu, TatilGunu
from .serializers import KlinikSerializer, CalismaGunuSerializer, TatilGunuSerializer


class KlinikDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = KlinikSerializer

    def get_object(self):
        return self.request.user.klinik


class CalismaGunuListView(generics.ListCreateAPIView):
    serializer_class = CalismaGunuSerializer

    def get_queryset(self):
        return CalismaGunu.objects.filter(klinik=self.request.user.klinik)

    def perform_create(self, serializer):
        serializer.save(klinik=self.request.user.klinik)


class CalismaGunuDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = CalismaGunuSerializer

    def get_queryset(self):
        return CalismaGunu.objects.filter(klinik=self.request.user.klinik)


class TatilGunuListView(generics.ListCreateAPIView):
    serializer_class = TatilGunuSerializer

    def get_queryset(self):
        return TatilGunu.objects.filter(klinik=self.request.user.klinik).order_by('tarih')

    def perform_create(self, serializer):
        serializer.save(klinik=self.request.user.klinik)


class TatilGunuDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TatilGunuSerializer

    def get_queryset(self):
        return TatilGunu.objects.filter(klinik=self.request.user.klinik)
