from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Bildirim
from .serializers import BildirimSerializer


class BildirimListView(generics.ListAPIView):
    serializer_class = BildirimSerializer

    def get_queryset(self):
        qs = Bildirim.objects.filter(kullanici=self.request.user)
        okunmadi = self.request.query_params.get('okunmadi')
        if okunmadi == 'true':
            qs = qs.filter(okundu=False)
        return qs


class BildirimOkunduView(APIView):
    def post(self, request, pk=None):
        if pk:
            Bildirim.objects.filter(pk=pk, kullanici=request.user).update(okundu=True)
        else:
            Bildirim.objects.filter(kullanici=request.user, okundu=False).update(okundu=True)
        return Response({'detail': 'Okundu olarak işaretlendi.'})


class OkunmamisSayisiView(APIView):
    def get(self, request):
        sayi = Bildirim.objects.filter(kullanici=request.user, okundu=False).count()
        return Response({'okunmamis': sayi})
