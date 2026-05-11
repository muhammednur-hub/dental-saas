from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'ad', 'soyad', 'rol', 'klinik', 'is_active']
    list_filter = ['rol', 'is_active', 'klinik']
    search_fields = ['email', 'ad', 'soyad']
    ordering = ['email']
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Kişisel Bilgiler', {'fields': ('ad', 'soyad', 'rol', 'klinik')}),
        ('İzinler', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'ad', 'soyad', 'rol', 'klinik', 'password1', 'password2'),
        }),
    )
