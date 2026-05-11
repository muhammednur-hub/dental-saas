from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('logout/', views.LogoutView.as_view(), name='logout'),
    path('me/', views.MeView.as_view(), name='me'),
    path('sifre-degistir/', views.ChangePasswordView.as_view(), name='change_password'),
    path('sifre-sifirla/', views.PasswordResetRequestView.as_view(), name='password_reset_request'),
    path('sifre-sifirla/onayla/', views.PasswordResetConfirmView.as_view(), name='password_reset_confirm'),
    path('kullanicilar/', views.UserListView.as_view(), name='user_list'),
    path('kullanicilar/<int:pk>/', views.UserDetailView.as_view(), name='user_detail'),
]
