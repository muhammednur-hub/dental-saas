from rest_framework import generics, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Hasta, Anamnez
from .serializers import HastaSerializer, HastaListSerializer, AnamnezSerializer


class HastaListCreateView(generics.ListCreateAPIView):
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['ad', 'soyad', 'telefon', 'tc_kimlik', 'email']
    ordering_fields = ['soyad', 'ad', 'olusturulma']
    ordering = ['soyad']

    def get_queryset(self):
        qs = Hasta.objects.filter(klinik=self.request.user.klinik)
        aktif = self.request.query_params.get('aktif')
        if aktif is not None:
            qs = qs.filter(aktif=aktif.lower() == 'true')
        return qs

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return HastaListSerializer
        return HastaSerializer

    def perform_create(self, serializer):
        serializer.save(klinik=self.request.user.klinik)


class HastaDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = HastaSerializer

    def get_queryset(self):
        return Hasta.objects.filter(klinik=self.request.user.klinik)

    def perform_destroy(self, instance):
        instance.aktif = False
        instance.save()


class AnamnezView(generics.RetrieveUpdateAPIView):
    serializer_class = AnamnezSerializer

    def get_object(self):
        hasta = Hasta.objects.get(pk=self.kwargs['hasta_pk'], klinik=self.request.user.klinik)
        anamnez, _ = Anamnez.objects.get_or_create(hasta=hasta)
        return anamnez
