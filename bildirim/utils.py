from .models import Bildirim


def bildirim_olustur(kullanici, tip, mesaj, link=''):
    return Bildirim.objects.create(
        kullanici=kullanici,
        tip=tip,
        mesaj=mesaj,
        link=link,
    )
