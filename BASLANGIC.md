# 🦷 Dental SaaS — Başlangıç Kılavuzu

## Geliştirme Ortamı (Lokal)

### 1. PostgreSQL veritabanı oluştur
```sql
CREATE DATABASE dental_saas;
```

### 2. .env dosyasını hazırla
```bash
cp .env.example .env
# .env dosyasını düzenle: DB şifresi, email ayarları vb.
```

### 3. Django migration ve superuser
```bash
python manage.py migrate
python manage.py createsuperuser
```

### 4. Klinik kaydı oluştur (Django shell)
```python
python manage.py shell
from klinik.models import Klinik, CalismaGunu
k = Klinik.objects.create(ad="Benim Kliniğim", telefon="05001234567")
for gun in range(7):
    CalismaGunu.objects.create(klinik=k, gun=gun, acik=(gun < 5))
```

### 5. Superuser'ı kliniğe bağla
```python
from accounts.models import User
u = User.objects.get(email='admin@example.com')
u.klinik = k
u.rol = 'admin'
u.save()
```

### 6. Backend başlat
```bash
python manage.py runserver
```

### 7. Frontend başlat (ayrı terminalde)
```bash
cd frontend
npm run dev
```

→ Uygulama: http://localhost:5173  
→ API: http://localhost:8000/api/  
→ Admin: http://localhost:8000/admin/

---

## Docker Compose ile Başlat (Geliştirme)
```bash
docker compose up --build
```

---

## Production Deploy

### 1. Sunucu gereksinimleri
- Ubuntu 22.04 / Debian 12
- Docker + Docker Compose
- Alan adı yönlendirilmiş (DNS A kaydı)

### 2. nginx.prod.conf içinde domain değiştir
```
YOUR_DOMAIN.com → gerçek_domain.com
```

### 3. İlk SSL sertifikası al
```bash
docker compose -f docker-compose.prod.yml run --rm certbot certonly \
  --webroot --webroot-path=/var/www/certbot \
  --email admin@domain.com --agree-tos --no-eff-email \
  -d alan-adi.com
```

### 4. Production başlat
```bash
docker compose -f docker-compose.prod.yml up -d --build
```

### 5. Migration çalıştır
```bash
docker compose -f docker-compose.prod.yml exec backend python manage.py migrate
docker compose -f docker-compose.prod.yml exec backend python manage.py createsuperuser
```

---

## WhatsApp Entegrasyonu

1. [Meta Developer](https://developers.facebook.com) hesabı aç
2. Uygulama oluştur → WhatsApp Business API ekle
3. WABA_ID, phone_number_id, access_token al
4. `.env` dosyasına ekle
5. Webhook URL: `https://alan-adi.com/api/whatsapp/webhook/`
6. Verify token: `.env` içindeki `WHATSAPP_VERIFY_TOKEN` değeri

> ⚠️ Test için kendi numarana mesaj atabilirsin. Production'a geçmek için Meta onayı (~1 hafta) gerekli.

---

## API Endpoint'leri (özet)

| Endpoint | Açıklama |
|----------|----------|
| `POST /api/auth/login/` | JWT giriş |
| `GET /api/hastalar/` | Hasta listesi |
| `GET /api/randevular/` | Randevu listesi |
| `GET /api/dashboard/` | Dashboard istatistikleri |
| `GET /api/fatura/{id}/pdf/` | PDF fatura indir |
| `GET /api/health/` | Sağlık kontrolü |
