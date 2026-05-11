# 🦷 Dental Clinic SaaS

A full-featured, production-ready dental clinic management system built from scratch with Django and React. Manage patients, appointments, treatments, invoices, stock, and automate WhatsApp reminders — all in one platform.

![Dashboard](https://raw.githubusercontent.com/muhammednur-hub/dental-saas/main/screenshots/dashboard.png)

---

## ✨ Features

- **Patient Management** — Register patients with TC ID, contact info, and medical history
- **Appointment Scheduling** — Daily/weekly calendar view with conflict detection
- **Dental Chart** — Per-tooth tracking with visual mouth map
- **Treatment Records** — Track procedures, materials, and doctor notes
- **Stock Management** — Monitor supplies and get low-stock alerts
- **Invoice & Billing** — One-click PDF invoice generation with payment tracking
- **WhatsApp Automation** — Automated appointment reminders via Meta Business Cloud API
- **Analytics Dashboard** — Monthly revenue charts, appointment statistics
- **e-Nabız Integration** — Turkish national health system compatibility
- **Multi-role Auth** — Admin, doctor, and reception roles with JWT

---

## 🛠 Tech Stack

| Layer | Technologies |
|-------|-------------|
| Backend | Django 5, Django REST Framework, PostgreSQL |
| Frontend | React 19, Vite, Tailwind CSS, Recharts |
| Auth | JWT (SimpleJWT) |
| Messaging | Meta WhatsApp Business Cloud API |
| Reports | ReportLab (PDF), python-docx |
| DevOps | Docker, Docker Compose, Nginx, Let's Encrypt SSL |

---

## 🚀 Quick Start

### Requirements
- Docker & Docker Compose
- (Optional) Meta WhatsApp Business API credentials

### Development

```bash
git clone https://github.com/muhammednur-hub/dental-saas.git
cd dental-saas

# Create environment file
cp .env.example .env
# Edit .env with your database and WhatsApp credentials

# Start with Docker
docker compose up --build
```

App runs at → `http://localhost:5173`
API at → `http://localhost:8000/api/`
Admin at → `http://localhost:8000/admin/`

### First Setup

```bash
# Run migrations
docker compose exec backend python manage.py migrate

# Create superuser
docker compose exec backend python manage.py createsuperuser

# Create a clinic in Django shell
docker compose exec backend python manage.py shell
>>> from klinik.models import Klinik, CalismaGunu
>>> k = Klinik.objects.create(ad="My Clinic", telefon="05001234567")
>>> for g in range(7): CalismaGunu.objects.create(klinik=k, gun=g, acik=(g<5))
```

---

## 🌐 Production Deploy

```bash
# Configure your domain in nginx.prod.conf
# Then:
docker compose -f docker-compose.prod.yml up -d --build
```

SSL certificates are auto-managed via Let's Encrypt (Certbot).

---

## 📱 WhatsApp Setup

1. Create a [Meta Developer](https://developers.facebook.com) account
2. Create an app → Add WhatsApp Business API
3. Get your `WABA_ID`, `phone_number_id`, and `access_token`
4. Add them to `.env`
5. Set webhook URL: `https://yourdomain.com/api/whatsapp/webhook/`

---

## 📸 Screenshots

| Dashboard | Patients | Appointments |
|-----------|----------|--------------|
| ![](screenshots/dashboard.png) | ![](screenshots/patients.png) | ![](screenshots/appointments.png) |

| Invoice | WhatsApp Log | Login |
|---------|-------------|-------|
| ![](screenshots/invoice.png) | ![](screenshots/whatsapp.png) | ![](screenshots/login.png) |

---

## 📄 License

MIT License — feel free to use, modify, and distribute.

---

Built by [Muhammed Nur](https://github.com/muhammednur-hub)
