from rest_framework import generics
from hastalar.models import Hasta
from .models import TedaviPlani, TedaviAdimi, MuayeneNotu
from .serializers import TedaviPlaniSerializer, TedaviAdimiSerializer, MuayeneNotuSerializer


class TedaviPlaniListView(generics.ListCreateAPIView):
    serializer_class = TedaviPlaniSerializer

    def get_queryset(self):
        qs = TedaviPlani.objects.filter(hasta__klinik=self.request.user.klinik)
        hasta_pk = self.request.query_params.get('hasta')
        if hasta_pk:
            qs = qs.filter(hasta_id=hasta_pk)
        return qs

    def perform_create(self, serializer):
        serializer.save(doktor=self.request.user)


class TedaviPlaniDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TedaviPlaniSerializer

    def get_queryset(self):
        return TedaviPlani.objects.filter(hasta__klinik=self.request.user.klinik)


class TedaviAdimiDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TedaviAdimiSerializer

    def get_queryset(self):
        return TedaviAdimi.objects.filter(plan__hasta__klinik=self.request.user.klinik)


class TedaviAdimiListCreateView(generics.ListCreateAPIView):
    serializer_class = TedaviAdimiSerializer

    def get_queryset(self):
        return TedaviAdimi.objects.filter(
            plan_id=self.kwargs['plan_pk'],
            plan__hasta__klinik=self.request.user.klinik
        )

    def perform_create(self, serializer):
        plan = TedaviPlani.objects.get(pk=self.kwargs['plan_pk'], hasta__klinik=self.request.user.klinik)
        serializer.save(plan=plan)


class MuayeneNotuListView(generics.ListCreateAPIView):
    serializer_class = MuayeneNotuSerializer

    def get_queryset(self):
        qs = MuayeneNotu.objects.filter(hasta__klinik=self.request.user.klinik)
        hasta_pk = self.request.query_params.get('hasta')
        if hasta_pk:
            qs = qs.filter(hasta_id=hasta_pk)
        return qs

    def perform_create(self, serializer):
        serializer.save(doktor=self.request.user)


class MuayeneNotuDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = MuayeneNotuSerializer

    def get_queryset(self):
        return MuayeneNotu.objects.filter(hasta__klinik=self.request.user.klinik)
