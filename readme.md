Frontend Docs:
https://onlineabedini.atlassian.net/wiki/x/JIEB

Backend Docs:
https://onlineabedini.atlassian.net/wiki/x/LYIB

----
# مستندات اپلیکیشن احراز هویت و OTP

**نویسنده:** علیرضا عابدینی  
**تاریخ آخرین به‌روزرسانی:** ۱۴۰۴/۰۶/۰۸  
**وضعیت:** در حال توسعه  
**نسخه:** ۱.۰.۰  

---

## 🚀 Quick Start

```bash
# 1. Clone and setup
git clone <repository-url>
cd spadana-test-proj

# 2. Setup environment variables (see Environment Variables section below)

# 3. Start with Docker
docker-compose up -d

# 4. Access the application
# Frontend: http://localhost:5173
# Backend: http://localhost:3000
# PgAdmin: http://localhost:5050
```

---

## فهرست مطالب
- [معرفی پروژه](#معرفی-پروژه)
- [معماری سیستم](#معماری-سیستم)
- [تکنولوژی‌های استفاده شده](#تکنولوژی‌های-استفاده-شده)
- [مستندات فنی](#مستندات-فنی)
- [راهنمای نصب و راه‌اندازی](#راهنمای-نصب-و-راه‌اندازی)
- [مستندات API](#مستندات-api)
- [راهنمای Environment Variables](#راهنمای-environment-variables)
- [راهنمای Docker](#راهنمای-docker)
- [فرآیندهای توسعه](#فرآیندهای-توسعه)

---

## معرفی پروژه

این اپلیکیشن یک سیستم احراز هویت کامل با قابلیت‌های زیر است:

- **احراز هویت کاربران** با ایمیل و شماره موبایل
- **سیستم OTP** برای تایید ایمیل و موبایل
- **مدیریت رضایت‌نامه‌ها** (Consent Management)
- **احراز هویت چندمرحله‌ای** با کپچا
- **مدیریت کاربران** با نقش‌های مختلف

### اهداف پروژه
- ارائه سیستم احراز هویت امن و قابل اعتماد
- پشتیبانی از استانداردهای امنیتی روز
- قابلیت مقیاس‌پذیری بالا
- رابط کاربری مدرن و کاربرپسند

---

## معماری سیستم

### معماری کلی
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Database      │
│   (React)       │◄──►│   (Express)     │◄──►│   (PostgreSQL)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │     Redis       │
                       │   (Cache/Queue) │
                       └─────────────────┘
```

### لایه‌های سیستم

#### ۱. لایه ارائه (Presentation Layer)
- **Frontend:** React + TypeScript + Vite
- **UI Framework:** Tailwind CSS
- **State Management:** React Query + React Hook Form

#### ۲. لایه منطق کسب‌وکار (Business Logic Layer)
- **Backend:** Node.js + Express + TypeScript
- **Services:** OTP, Authentication, Consent, Mailer
- **Validation:** Zod Schema Validation

#### ۳. لایه داده (Data Layer)
- **Database:** PostgreSQL با Prisma ORM
- **Cache/Queue:** Redis با BullMQ
- **File Storage:** Local Storage

---

## تکنولوژی‌های استفاده شده

### Frontend Stack
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| React | ۱۹.۱.۱ | کتابخانه UI |
| TypeScript | ۵.۸.۳ | زبان برنامه‌نویسی |
| Vite | ۷.۱.۲ | Build Tool |
| Tailwind CSS | ۴.۱.۱۲ | CSS Framework |
| React Query | ۵.۸۵.۵ | State Management |
| React Hook Form | ۷.۶۲.۰ | فرم‌ها |
| Axios | ۱.۱۱.۰ | HTTP Client |
| React Router | ۷.۸.۲ | Routing |
| Sonner | ۲.۰.۷ | Toast Notifications |

### Backend Stack
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| Node.js | ۱۸+ | Runtime Environment |
| Express | ۵.۱.۰ | Web Framework |
| TypeScript | ۵.۹.۲ | زبان برنامه‌نویسی |
| Prisma | ۵.۱۴.۰ | ORM |
| PostgreSQL | ۱۵ | Database |
| Redis | ۷ | Cache & Queue |
| BullMQ | ۵.۵۸.۲ | Job Queue |
| Argon2 | ۰.۴۴.۰ | Password Hashing |
| Winston | ۳.۱۷.۰ | Logging |
| Helmet | ۸.۰.۰ | Security Headers |

---

## مستندات فنی

### ساختار پروژه

#### Backend Structure
```
backend/
├── src/
│   ├── config/          # تنظیمات
│   ├── controllers/     # کنترلرها
│   ├── core/           # هسته اصلی
│   ├── middleware/     # میدلورها
│   ├── routes/         # مسیرها
│   ├── services/       # سرویس‌ها
│   ├── types/          # تعاریف نوع
│   └── utils/          # ابزارها
├── prisma/             # Schema و Migration
└── package.json
```

#### Frontend Structure
```
frontend/
├── src/
│   ├── components/     # کامپوننت‌ها
│   ├── pages/         # صفحات
│   ├── hooks/         # Hook های سفارشی
│   ├── config/        # تنظیمات
│   ├── types/         # تعاریف نوع
│   └── utils/         # ابزارها
└── package.json
```

### تصمیمات کلیدی معماری

#### ۱. استفاده از Prisma ORM
- **دلیل:** Type Safety بالا، Auto-completion، Migration Management
- **مزایا:** کاهش خطاهای Runtime، توسعه سریع‌تر

#### ۲. Redis برای Queue Management
- **دلیل:** Performance بالا، قابلیت Persistence
- **استفاده:** مدیریت OTP، Rate Limiting

#### ۳. Microservices Architecture
- **دلیل:** قابلیت مقیاس‌پذیری، نگهداری آسان
- **پیاده‌سازی:** Service Container Pattern

---

## راهنمای نصب و راه‌اندازی

### پیش‌نیازها
- Node.js ۱۸+
- Docker & Docker Compose
- PostgreSQL ۱۵+
- Redis ۷+

### نصب Development Environment

#### ۱. Clone پروژه
```bash
git clone <repository-url>
cd spadana-test-proj
```

#### ۲. تنظیم Environment Variables
```bash
# Development Environment Variables
NODE_ENV=development
POSTGRES_DB=app_db
POSTGRES_USER=app_user
POSTGRES_PASSWORD=your_secure_password_here
POSTGRES_PUBLIC_PORT=5432

# Redis Configuration
REDIS_URL=redis://redis:6379
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PUBLIC_PORT=6379
REDIS_PASSWORD=change_me_to_a_strong_random_value

# Backend Configuration
BACKEND_INTERNAL_PORT=3000
BACKEND_PUBLIC_PORT=3000
OTP_PROVIDER=console
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
GMAIL_USER=MAIL
GMAIL_PASS=PASS

# Frontend Configuration
FRONTEND_INTERNAL_PORT=5173
FRONTEND_PUBLIC_PORT=5173
API_URL=http://localhost:3000
VITE_OTP_RESEND_LIMIT=3
VITE_OTP_RESEND_WINDOW_MIN=10

# PgAdmin Configuration
PGADMIN_EMAIL=admin@admin.com
PGADMIN_PASSWORD=admin_password
PGADMIN_PUBLIC_PORT=5050
```

#### ۳. راه‌اندازی با Docker
```bash
# Development
docker-compose up -d

# Production
docker compose --env-file .env.prod -f docker-compose.prod.yml up --build -d
```

#### ۴. نصب Dependencies
```bash
# Backend
cd backend
npm install
npm run generate  # Prisma Client
npm run migrate:dev

# Frontend
cd frontend
npm install
```

#### ۵. اجرای پروژه
```bash
# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm run dev
```

---

## مستندات API

### Base URL
- **Development:** `http://localhost:3000`
- **Production:** `${API_URL}`

### Authentication Endpoints

#### ۱. ثبت‌نام کاربر
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "نام کاربر",
  "email": "user@example.com",
  "mobile": "09123456789",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "کاربر با موفقیت ثبت شد",
  "data": {
    "userId": 1,
    "email": "user@example.com"
  }
}
```

#### ۲. ورود کاربر
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### ۳. ارسال OTP
```http
POST /api/auth/send-otp
Content-Type: application/json

{
  "identifier": "user@example.com",
  "type": "EMAIL"
}
```

### Status Codes
| کد | توضیحات |
|----|----------|
| ۲۰۰ | موفقیت |
| ۲۰۱ | ایجاد شده |
| ۴۰۰ | درخواست نامعتبر |
| ۴۰۱ | غیرمجاز |
| ۴۰۴ | یافت نشد |
| ۴۲۹ | Rate Limit |
| ۵۰۰ | خطای سرور |

---

## راهنمای Environment Variables

### Development Environment Variables (.env)
```bash
# ---------- App Mode ----------
NODE_ENV=development

# ---------- Database ----------
POSTGRES_DB=app_db
POSTGRES_USER=app_user
POSTGRES_PASSWORD=your_secure_password_here
POSTGRES_PUBLIC_PORT=5432

# ---------- Redis ----------
REDIS_URL=redis://redis:6379
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PUBLIC_PORT=6379
REDIS_PASSWORD=change_me_to_a_strong_random_value

# ---------- Backend ----------
BACKEND_INTERNAL_PORT=3000
BACKEND_PUBLIC_PORT=3000
OTP_PROVIDER=console
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
GMAIL_USER=MAIL
GMAIL_PASS=PASS

# ---------- Frontend ----------
FRONTEND_INTERNAL_PORT=5173
FRONTEND_PUBLIC_PORT=5173
API_URL=http://localhost:3000
VITE_OTP_RESEND_LIMIT=3
VITE_OTP_RESEND_WINDOW_MIN=10

# ---------- pgAdmin ----------
PGADMIN_EMAIL=admin@admin.com
PGADMIN_PASSWORD=admin_password
PGADMIN_PUBLIC_PORT=5050
```

### Backend Environment Variables (backend/.env)
```bash
# Node Environment
NODE_ENV=development

# Database Configuration
DATABASE_URL=postgresql://postgres:46560@localhost:5432/app_db

# Redis Configuration
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=12345678

# Server Configuration
PORT=3000
HOST=localhost

# OTP Configuration
OTP_PROVIDER=console
OTP_EXPIRY_MINUTES=5
OTP_LENGTH=6

# Email Configuration
GMAIL_USER=MAIL
GMAIL_PASS=PASS

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=debug
LOG_FILE_PATH=./logs/

# Security
BCRYPT_ROUNDS=12
```

### Frontend Environment Variables (frontend/.env)
```bash
# Node Environment
NODE_ENV=development

# API Configuration
VITE_API_URL=http://localhost:3000
VITE_API_TIMEOUT=10000

# OTP Configuration
VITE_OTP_RESEND_LIMIT=3
VITE_OTP_RESEND_WINDOW_MIN=10
VITE_OTP_LENGTH=6

# App Configuration
VITE_APP_NAME=Authentication App
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_DEBUG=true
VITE_ENABLE_ANALYTICS=false

# External Services
VITE_CAPTCHA_SITE_KEY=your_captcha_site_key
VITE_GOOGLE_ANALYTICS_ID=

# Development Tools
VITE_ENABLE_HOT_RELOAD=true
VITE_ENABLE_DEV_TOOLS=true
```

### Production Environment Variables (.env.prod)
```bash
# ---------- App Mode ----------
NODE_ENV=production

# ---------- Database ----------
POSTGRES_DB=app_db
POSTGRES_USER=app_user
POSTGRES_PASSWORD=change_me_to_a_strong_random_value

# ---------- Redis ----------
REDIS_URL=redis://redis:6379
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PUBLIC_PORT=6379
REDIS_PASSWORD=change_me_to_a_strong_random_value

# ---------- Backend ----------
BACKEND_INTERNAL_PORT=3000
BACKEND_PUBLIC_PORT=3000
OTP_PROVIDER=twilio
ALLOWED_ORIGINS=https://your-frontend-domain.com,https://another-allowed-origin.com
GMAIL_USER=MAIL
GMAIL_PASS=PASS

# ---------- Frontend ----------
FRONTEND_INTERNAL_PORT=3000
FRONTEND_PUBLIC_PORT=80
API_URL=https://api.your-domain.com
VITE_OTP_RESEND_LIMIT=3
VITE_OTP_RESEND_WINDOW_MIN=10

# ---------- pgAdmin ----------
PGADMIN_EMAIL=ops@example.com
PGADMIN_PASSWORD=use_a_strong_password
PGADMIN_PUBLIC_PORT=5050
```

### متغیرهای مهم
| متغیر | توضیحات | مثال |
|--------|----------|-------|
| `NODE_ENV` | محیط اجرا | `development` یا `production` |
| `POSTGRES_DB` | نام دیتابیس | `app_db` |
| `POSTGRES_USER` | نام کاربر دیتابیس | `app_user` |
| `REDIS_PASSWORD` | رمز Redis (فقط production) | `secure_password` |
| `OTP_PROVIDER` | ارائه‌دهنده OTP | `console` (dev) یا `twilio` (prod) |
| `ALLOWED_ORIGINS` | دامنه‌های مجاز CORS | `http://localhost:5173,http://localhost:3000` |
| `BACKEND_INTERNAL_PORT` | پورت داخلی Backend | `3000` |
| `FRONTEND_INTERNAL_PORT` | پورت داخلی Frontend | `5173` |

### راهنمای استفاده از فایل‌های Environment

#### ۱. فایل اصلی (.env)
- **استفاده:** برای راه‌اندازی با Docker در development mode
- **محل:** در root directory پروژه
- **محتوا:** متغیرهای کلی برای Docker Compose

#### ۲. فایل Backend (backend/.env)
- **استفاده:** برای اجرای Backend بدون Docker در development
- **محل:** در پوشه `backend/`
- **محتوا:** متغیرهای مخصوص Backend (DATABASE_URL, PORT, REDIS_PASSWORD)

#### ۳. فایل Frontend (frontend/.env)
- **استفاده:** برای اجرای Frontend بدون Docker در development
- **محل:** در پوشه `frontend/`
- **محتوا:** متغیرهای مخصوص Frontend (VITE_API_URL, OTP settings)

#### ۴. فایل Production (.env.prod)
- **استفاده:** برای راه‌اندازی در production با Docker
- **محل:** در root directory پروژه
- **محتوا:** متغیرهای production با مقادیر امن

### نحوه استفاده

#### Development بدون Docker
```bash
# Backend
cd backend
cp .env.example .env  # یا ایجاد فایل .env
npm install
npm run dev

# Frontend
cd frontend
cp .env.example .env  # یا ایجاد فایل .env
npm install
npm run dev
```

#### Development با Docker
```bash
# در root directory
cp .env.example .env  # یا ایجاد فایل .env
docker-compose up -d
```

#### Production
```bash
# در root directory
cp .env.prod.example .env.prod  # یا ایجاد فایل .env.prod
docker compose --env-file .env.prod -f docker-compose.prod.yml up --build -d
```

---

## راهنمای Docker

### Development Environment
```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:15-alpine
    container_name: app_postgres
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "${POSTGRES_PUBLIC_PORT}:5432"
    networks: [app_network]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: app_redis
    ports:
      - "${REDIS_PUBLIC_PORT}:6379"
    networks: [app_network]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: app_pgadmin
    environment:
      PGADMIN_DEFAULT_EMAIL: ${PGADMIN_EMAIL}
      PGADMIN_DEFAULT_PASSWORD: ${PGADMIN_PASSWORD}
      PGADMIN_CONFIG_SERVER_MODE: "False"
    volumes:
      - pgadmin_data:/var/lib/pgadmin
    ports:
      - "${PGADMIN_PUBLIC_PORT}:80"
    networks: [app_network]
    depends_on:
      postgres:
        condition: service_healthy

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    container_name: app_backend
    environment:
      NODE_ENV: ${NODE_ENV}
      PORT: ${BACKEND_INTERNAL_PORT}
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}
      REDIS_URL: ${REDIS_URL}
      REDIS_HOST: ${REDIS_HOST}
      REDIS_PORT: ${REDIS_PORT}
      OTP_PROVIDER: ${OTP_PROVIDER}
      ALLOWED_ORIGINS: ${ALLOWED_ORIGINS}
      GMAIL_USER: ${GMAIL_USER}
      GMAIL_PASS: ${GMAIL_PASS}
    ports:
      - "${BACKEND_PUBLIC_PORT}:${BACKEND_INTERNAL_PORT}"
    networks: [app_network]
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./backend:/app
      - /app/node_modules
    command: npm run dev
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    container_name: app_frontend
    environment:
      NODE_ENV: ${NODE_ENV}
      VITE_API_URL: ${API_URL}
      VITE_OTP_RESEND_LIMIT: ${VITE_OTP_RESEND_LIMIT}
      VITE_OTP_RESEND_WINDOW_MIN: ${VITE_OTP_RESEND_WINDOW_MIN}
    ports:
      - "${FRONTEND_PUBLIC_PORT}:${FRONTEND_INTERNAL_PORT}"
    networks: [app_network]
    volumes:
      - ./frontend:/app
      - /app/node_modules
    command: npm run dev -- --host 0.0.0.0
    depends_on:
      - backend
```

### Production Environment
```yaml
# docker-compose.prod.yml
services:
  postgres:
    image: postgres:15-alpine
    container_name: app_postgres_prod
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks: [app_network]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 30s
      timeout: 10s
      retries: 3
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    container_name: app_redis_prod
    command: ["redis-server", "--requirepass", "${REDIS_PASSWORD}"]
    networks: [app_network]
    healthcheck:
      test: ["CMD", "redis-cli", "-a", "${REDIS_PASSWORD}", "ping"]
      interval: 30s
      timeout: 10s
      retries: 3
    restart: unless-stopped

  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: app_pgadmin_prod
    environment:
      PGADMIN_DEFAULT_EMAIL: ${PGADMIN_EMAIL}
      PGADMIN_DEFAULT_PASSWORD: ${PGADMIN_PASSWORD}
      PGADMIN_CONFIG_SERVER_MODE: "True"
    volumes:
      - pgadmin_data:/var/lib/pgadmin
    ports:
      - "${PGADMIN_PUBLIC_PORT}:80"
    networks: [app_network]
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: app_backend_prod
    environment:
      NODE_ENV: ${NODE_ENV}
      PORT: ${BACKEND_INTERNAL_PORT}
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}
      REDIS_URL: ${REDIS_URL}
      REDIS_HOST: ${REDIS_HOST}
      REDIS_PORT: ${REDIS_PORT}
      OTP_PROVIDER: ${OTP_PROVIDER}
      ALLOWED_ORIGINS: ${ALLOWED_ORIGINS}
      GMAIL_USER: ${GMAIL_USER}
      GMAIL_PASS: ${GMAIL_PASS}
    ports:
      - "${BACKEND_PUBLIC_PORT}:${BACKEND_INTERNAL_PORT}"
    networks: [app_network]
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: app_frontend_prod
    environment:
      NODE_ENV: ${NODE_ENV}
      VITE_API_URL: ${API_URL}
      VITE_OTP_RESEND_LIMIT: ${VITE_OTP_RESEND_LIMIT}
      VITE_OTP_RESEND_WINDOW_MIN: ${VITE_OTP_RESEND_WINDOW_MIN}
    ports:
      - "${FRONTEND_PUBLIC_PORT}:${FRONTEND_INTERNAL_PORT}"
    networks: [app_network]
    depends_on:
      - backend
    restart: unless-stopped
```

### Docker Commands

#### Development Mode
```bash
# Development build و اجرا
docker compose up --build

# اجرا در پس‌زمینه
docker-compose up -d

# اجرای مهاجرت دیتابیس
docker exec app_backend npx prisma migrate dev --name init

# مشاهده لاگ‌ها
docker-compose logs -f backend

# مشاهده لاگ‌های همه سرویس‌ها
docker-compose logs -f

# توقف سرویس‌ها
docker-compose down

# حذف Volume ها
docker-compose down -v

# مشاهده وضعیت سرویس‌ها
docker-compose ps

# راه‌اندازی مجدد سرویس خاص
docker-compose restart backend
```

#### Production Mode
```bash
# ساخت و اجرای نسخه پروداکشن
docker compose --env-file .env.prod -f docker-compose.prod.yml up --build -d

# اجرای مهاجرت دیتابیس در پروداکشن
docker exec app_backend_prod npx prisma migrate deploy

# مشاهده لاگ‌های پروداکشن
docker-compose -f docker-compose.prod.yml logs -f

# مشاهده لاگ‌های سرویس خاص
docker-compose -f docker-compose.prod.yml logs -f backend

# توقف سرویس‌های پروداکشن
docker-compose -f docker-compose.prod.yml down

# راه‌اندازی مجدد سرویس خاص در پروداکشن
docker-compose -f docker-compose.prod.yml restart backend

# مشاهده وضعیت سرویس‌های پروداکشن
docker-compose -f docker-compose.prod.yml ps

# Scale سرویس‌ها در پروداکشن
docker-compose -f docker-compose.prod.yml up -d --scale backend=3
```

---

## راه‌اندازی اپلیکیشن در Production

### پیش‌نیازهای Production
- سرور Linux با Docker و Docker Compose
- دامنه و SSL Certificate
- تنظیم DNS برای دامنه
- فایروال و Security Groups

### مراحل راه‌اندازی Production

#### ۱. آماده‌سازی سرور
```bash
# نصب Docker و Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# نصب Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

#### ۲. تنظیم Environment Variables
```bash
# کپی فایل .env.prod
cp .env.prod .env.prod.local

# ویرایش متغیرهای محیط
nano .env.prod.local

# تنظیم متغیرهای مهم
NODE_ENV=production
POSTGRES_PASSWORD=your_secure_password
REDIS_PASSWORD=your_redis_password
API_URL=https://yourdomain.com
ALLOWED_ORIGINS=https://yourdomain.com
```

#### ۳. راه‌اندازی اپلیکیشن
```bash
# ساخت و اجرای سرویس‌ها
docker compose --env-file .env.prod.local -f docker-compose.prod.yml up --build -d

# اجرای مهاجرت دیتابیس
docker exec app_backend_prod npx prisma migrate deploy

# بررسی وضعیت سرویس‌ها
docker-compose -f docker-compose.prod.yml ps
```

#### ۴. تنظیم SSL و Reverse Proxy (اختیاری)
```bash
# نصب Nginx
sudo apt update
sudo apt install nginx

# تنظیم Nginx برای Reverse Proxy
sudo nano /etc/nginx/sites-available/yourdomain

# فعال‌سازی سایت
sudo ln -s /etc/nginx/sites-available/yourdomain /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### ۵. مانیتورینگ و نگهداری
```bash
# مشاهده لاگ‌ها
docker-compose -f docker-compose.prod.yml logs -f

# بررسی وضعیت سرویس‌ها
docker-compose -f docker-compose.prod.yml ps

# راه‌اندازی مجدد سرویس‌ها
docker-compose -f docker-compose.prod.yml restart

# به‌روزرسانی اپلیکیشن
git pull origin main
docker compose --env-file .env.prod.local -f docker-compose.prod.yml up --build -d
```

### نکات مهم Production
- **Security:** استفاده از رمزهای قوی و منحصر به فرد
- **Backup:** تنظیم Backup خودکار برای دیتابیس
- **Monitoring:** استفاده از ابزارهای مانیتورینگ
- **Updates:** به‌روزرسانی منظم سیستم‌عامل و Docker
- **SSL:** استفاده از SSL Certificate معتبر
- **Firewall:** تنظیم فایروال و Security Groups

---

## فرآیندهای توسعه

### Workflow توسعه
۱. **Feature Branch Creation**
   ```bash
   git checkout -b feature/authentication-flow
   ```

۲. **Development**
   - کدنویسی با TypeScript
   - تست‌نویسی
   - Code Review

۳. **Testing**
   ```bash
   # Backend
   npm run test
   npm run lint

   # Frontend
   npm run test
   npm run lint
   ```

۴. **Deployment**
   - Merge به main branch
   - Auto-deploy به staging
   - Manual deploy به production

### استانداردهای کدنویسی
- **TypeScript:** Strict mode enabled
- **ESLint:** Airbnb config
- **Prettier:** Code formatting
- **Git Hooks:** Pre-commit validation

### Testing Strategy
- **Unit Tests:** Jest + Supertest
- **Integration Tests:** API endpoints
- **E2E Tests:** Playwright (آینده)
- **Coverage:** حداقل ۸۰%

### Available Scripts

#### Backend Scripts
```bash
npm run dev          # Development mode with hot reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Production mode
npm run generate     # Generate Prisma client
npm run migrate:dev  # Run database migrations (dev)
npm run migrate:deploy # Deploy migrations (production)
npm run lint         # ESLint code checking
```

#### Frontend Scripts
```bash
npm run dev          # Development server
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # ESLint code checking
```

---

## نگهداری و مانیتورینگ

### Health Checks
- **Database:** `pg_isready`
- **Redis:** `redis-cli ping`
- **Backend:** `/health` endpoint
- **Frontend:** Build status

### Logging
- **Backend:** Winston logger
- **Frontend:** Console + Error tracking
- **Docker:** Container logs

### Monitoring
- **Performance:** Response time, Throughput
- **Errors:** Error rate, Stack traces
- **Infrastructure:** CPU, Memory, Disk usage

---

## امنیت

### Security Headers
- **Helmet.js:** Security middleware
- **CORS:** Cross-origin protection
- **Rate Limiting:** Redis-based
- **XSS Protection:** Input sanitization

### Authentication Security
- **Password Hashing:** Argon2
- **JWT Tokens:** Secure token management
- **OTP Expiration:** Time-based validation
- **Session Management:** Secure session handling

---

## پشتیبانی و تماس
 
**ایمیل:** onlineabedini@gmail.com  
**مستندات API:** `/api-docs` (Swagger UI)  
**مستندات Frontend:** [https://onlineabedini.atlassian.net/wiki/x/JIEB](https://onlineabedini.atlassian.net/wiki/x/JIEB)  
**مستندات Backend:** [https://onlineabedini.atlassian.net/wiki/x/LYIB](https://onlineabedini.atlassian.net/wiki/x/LYIB)  
**گیت‌هاب:** [https://github.com/onlineabedini](https://github.com/onlineabedini)  
**لینکدین:** [https://www.linkedin.com/in/adrian-software-developer/](https://www.linkedin.com/in/adrian-software-developer/) 

---

## برچسب‌ها
`backend`, `frontend`, `authentication`, `otp`, `docker`, `api`, `typescript`, `react`, `postgresql`, `redis`
