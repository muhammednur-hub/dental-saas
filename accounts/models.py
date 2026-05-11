from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email zorunludur')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('rol', 'admin')
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    ROL_CHOICES = [
        ('admin', 'Admin'),
        ('doktor', 'Doktor'),
        ('resepsiyonist', 'Resepsiyonist'),
    ]

    email = models.EmailField(unique=True)
    ad = models.CharField(max_length=100)
    soyad = models.CharField(max_length=100)
    rol = models.CharField(max_length=20, choices=ROL_CHOICES, default='resepsiyonist')
    klinik = models.ForeignKey(
        'klinik.Klinik',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='kullanicilar'
    )
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    olusturulma = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['ad', 'soyad']

    class Meta:
        verbose_name = 'Kullanıcı'
        verbose_name_plural = 'Kullanıcılar'

    def __str__(self):
        return f'{self.ad} {self.soyad} ({self.email})'

    @property
    def tam_ad(self):
        return f'{self.ad} {self.soyad}'
