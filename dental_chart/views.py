from rest_framework import generics
from hastalar.models import Hasta
from .models import DishKayit
from .serializers import DishKayitSerializer


class HastaDishKayitListView(generics.ListCreateAPIView):
    serializer_class = DishKayitSerializer

    def get_queryset(self):
        hasta = Hasta.objects.get(pk=self.kwargs['hasta_pk'], klinik=self.request.user.klinik)
        return DishKayit.objects.filter(hasta=hasta).prefetch_related('gecmis')

    def perform_create(self, serializer):
        hasta = Hasta.objects.get(pk=self.kwargs['hasta_pk'], klinik=self.request.user.klinik)
        serializer.save(hasta=hasta, doktor=self.request.user)


class DishKayitDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DishKayitSerializer

    def get_queryset(self):
        return DishKayit.objects.filter(hasta__klinik=self.request.user.klinik)
