# مستندات Backend اپلیکیشن احراز هویت و OTP

**نویسنده:** علیرضا عابدینی  
**تاریخ آخرین به‌روزرسانی:** ۱۴۰۴/۰۶/۰۸  
**وضعیت:** در حال توسعه  
**نسخه:** ۱.۰.۰  

---

## 🚀 راه‌اندازی سریع Backend

```bash
# ۱. Clone و راه‌اندازی
git clone <repository-url>
cd spadana-test-proj/backend

# ۲. تنظیم متغیرهای محیط
cp .env.example .env
# ویرایش فایل .env

# ۳. نصب Dependencies
npm install

# ۴. راه‌اندازی دیتابیس
npm run generate  # Prisma Client
npm run migrate:dev

# ۵. اجرای Backend
npm run dev

# ۶. دسترسی به API
# Backend: http://localhost:3000
# API Docs: http://localhost:3000/api-docs
```

---

## فهرست مطالب
- [معرفی Backend](#معرفی-backend)
- [معماری Backend](#معماری-backend)
- [تکنولوژی‌های استفاده شده](#تکنولوژی‌های-استفاده-شده)
- [ساختار پروژه](#ساختار-پروژه)
- [راهنمای نصب و راه‌اندازی](#راهنمای-نصب-و-راه‌اندازی)
- [مستندات API](#مستندات-api)
- [راهنمای Environment Variables](#راهنمای-environment-variables)
- [راهنمای Docker](#راهنمای-docker)
- [فرآیندهای توسعه](#فرآیندهای-توسعه)

---

## معرفی Backend

Backend این اپلیکیشن یک سیستم احراز هویت کامل با قابلیت‌های زیر است:

- **احراز هویت کاربران** با ایمیل و شماره موبایل
- **سیستم OTP** برای تایید ایمیل و موبایل
- **مدیریت رضایت‌نامه‌ها** (Consent Management)
- **احراز هویت چندمرحله‌ای** با کپچا
- **مدیریت کاربران** با نقش‌های مختلف
- **API RESTful** با استانداردهای روز
- **امنیت بالا** با JWT و Rate Limiting

### اهداف Backend
- ارائه API امن و قابل اعتماد
- پشتیبانی از استانداردهای امنیتی روز
- قابلیت مقیاس‌پذیری بالا
- Performance بالا با Redis و Database Optimization

---

## معماری Backend

### معماری کلی
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Layer     │    │  Business       │    │   Data Layer    │
│   (Express)     │◄──►│  Logic Layer    │◄──►│   (Prisma)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │     Redis       │
                       │   (Cache/Queue) │
                       └─────────────────┘
```

### لایه‌های Backend

#### ۱. لایه API (API Layer)
- **Express.js:** Web Framework
- **Routes:** مدیریت مسیرهای API
- **Controllers:** کنترلرهای درخواست
- **Middleware:** میدلورهای امنیتی و validation

#### ۲. لایه منطق کسب‌وکار (Business Logic Layer)
- **Services:** سرویس‌های اصلی (OTP, Auth, Consent)
- **Validation:** Zod Schema Validation
- **Error Handling:** مدیریت خطاها
- **Logging:** Winston Logger

#### ۳. لایه داده (Data Layer)
- **Prisma ORM:** مدیریت دیتابیس
- **PostgreSQL:** دیتابیس اصلی
- **Redis:** Cache و Queue Management
- **Migrations:** مدیریت تغییرات دیتابیس

---

## تکنولوژی‌های استفاده شده

### Core Technologies
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| Node.js | ۱۸+ | Runtime Environment |
| Express | ۵.۱.۰ | Web Framework |
| TypeScript | ۵.۹.۲ | زبان برنامه‌نویسی |

### Database & ORM
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| Prisma | ۵.۱۴.۰ | ORM |
| PostgreSQL | ۱۵ | Database |
| Redis | ۷ | Cache & Queue |

### Authentication & Security
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| Argon2 | ۰.۴۴.۰ | Password Hashing |
| JWT | - | Token Management |
| Helmet | ۸.۰.۰ | Security Headers |
| CORS | - | Cross-origin protection |

### Queue & Background Jobs
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| BullMQ | ۵.۵۸.۲ | Job Queue |
| Redis | ۷ | Queue Storage |

### Development & Testing
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| Winston | ۳.۱۷.۰ | Logging |
| Jest | - | Testing |
| ESLint | - | Code Quality |
| Prettier | - | Code Formatting |

---

## ساختار پروژه

### Directory Structure
```
backend/
├── src/
│   ├── config/          # تنظیمات
│   │   ├── index.ts     # تنظیمات اصلی
│   │   └── redis.ts     # تنظیمات Redis
│   ├── controllers/     # کنترلرها
│   │   ├── AuthController.ts
│   │   ├── BaseController.ts
│   │   └── LegalController.ts
│   ├── core/           # هسته اصلی
│   │   ├── App.ts      # کلاس اصلی اپلیکیشن
│   │   ├── DatabaseManager.ts
│   │   ├── MiddlewareManager.ts
│   │   ├── RouteManager.ts
│   │   └── ServiceContainer.ts
│   ├── middleware/     # میدلورها
│   │   ├── RateLimitMiddleware.ts
│   │   └── SecurityMiddleware.ts
│   ├── routes/         # مسیرها
│   │   ├── auth.ts     # مسیرهای احراز هویت
│   │   └── legal.ts    # مسیرهای حقوقی
│   ├── services/       # سرویس‌ها
│   │   ├── BaseService.ts
│   │   ├── CaptchaService.ts
│   │   ├── ConsentService.ts
│   │   ├── MailerService.ts
│   │   ├── OtpQueueService.ts
│   │   ├── OtpService.ts
│   │   ├── SmsService.ts
│   │   └── UserService.ts
│   ├── types/          # تعاریف نوع
│   │   └── xss-clean.d.ts
│   ├── utils/          # ابزارها
│   │   ├── ErrorHandler.ts
│   │   ├── Logger.ts
│   │   └── ValidationService.ts
│   ├── index.ts        # نقطه شروع
│   └── swagger.json    # مستندات Swagger
├── prisma/             # Schema و Migration
│   ├── migrations/     # فایل‌های مهاجرت
│   └── schema.prisma   # Schema دیتابیس
├── logs/               # فایل‌های لاگ
├── package.json        # وابستگی‌ها
└── tsconfig.json       # تنظیمات TypeScript
```

### Key Files Description

#### ۱. App.ts
- کلاس اصلی اپلیکیشن
- مدیریت middleware ها
- راه‌اندازی سرور

#### ۲. ServiceContainer.ts
- مدیریت سرویس‌ها
- Dependency Injection
- Singleton Pattern

#### ۳. DatabaseManager.ts
- مدیریت اتصال دیتابیس
- Connection Pooling
- Health Checks

---

## راهنمای نصب و راه‌اندازی

### پیش‌نیازها
- Node.js ۱۸+
- PostgreSQL ۱۵+
- Redis ۷+
- npm یا yarn

### نصب Development Environment

#### ۱. Clone پروژه
```bash
git clone <repository-url>
cd spadana-test-proj/backend
```

#### ۲. تنظیم Environment Variables
```bash
# کپی فایل .env.example
cp .env.example .env

# ویرایش فایل .env
nano .env
```

#### ۳. تنظیم Environment Variables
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

#### ۴. نصب Dependencies
```bash
npm install
```

#### ۵. راه‌اندازی دیتابیس
```bash
# تولید Prisma Client
npm run generate

# اجرای مهاجرت دیتابیس
npm run migrate:dev

# Seed دیتابیس (اختیاری)
npm run seed
```

#### ۶. راه‌اندازی Redis
```bash
# نصب Redis (Ubuntu/Debian)
sudo apt update
sudo apt install redis-server

# راه‌اندازی Redis
sudo systemctl start redis-server
sudo systemctl enable redis-server

# تست اتصال
redis-cli ping
```

#### ۷. اجرای Backend
```bash
# Development mode
npm run dev

# Production mode
npm run build
npm run start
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

**Response:**
```json
{
  "success": true,
  "message": "ورود موفقیت‌آمیز",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": 1,
      "name": "نام کاربر",
      "email": "user@example.com"
    }
  }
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

**Response:**
```json
{
  "success": true,
  "message": "OTP ارسال شد",
  "data": {
    "identifier": "user@example.com",
    "type": "EMAIL",
    "expiresAt": "2024-01-01T12:00:00Z"
  }
}
```

#### ۴. تایید OTP
```http
POST /api/auth/verify-otp
Content-Type: application/json

{
  "identifier": "user@example.com",
  "otp": "123456",
  "type": "EMAIL"
}
```

### User Management Endpoints

#### ۱. دریافت اطلاعات کاربر
```http
GET /api/users/profile
Authorization: Bearer <jwt_token>
```

#### ۲. به‌روزرسانی پروفایل
```http
PUT /api/users/profile
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "نام جدید",
  "mobile": "09123456789"
}
```

### Legal Endpoints

#### ۱. دریافت شرایط استفاده
```http
GET /api/legal/terms
```

#### ۲. دریافت حریم خصوصی
```http
GET /api/legal/privacy
```

#### ۳. تایید شرایط
```http
POST /api/legal/consent
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "termsAccepted": true,
  "privacyAccepted": true
}
```

### Status Codes
| کد | توضیحات |
|----|----------|
| ۲۰۰ | موفقیت |
| ۲۰۱ | ایجاد شده |
| ۴۰۰ | درخواست نامعتبر |
| ۴۰۱ | غیرمجاز |
| ۴۰۳ | ممنوع |
| ۴۰۴ | یافت نشد |
| ۴۲۹ | Rate Limit |
| ۵۰۰ | خطای سرور |

---

## راهنمای Environment Variables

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

### متغیرهای مهم
| متغیر | توضیحات | مثال |
|--------|----------|-------|
| `NODE_ENV` | محیط اجرا | `development` یا `production` |
| `DATABASE_URL` | اتصال دیتابیس | `postgresql://user:pass@host:port/db` |
| `REDIS_PASSWORD` | رمز Redis | `12345678` |
| `OTP_PROVIDER` | ارائه‌دهنده OTP | `console` (dev) یا `twilio` (prod) |
| `ALLOWED_ORIGINS` | دامنه‌های مجاز CORS | `http://localhost:5173,http://localhost:3000` |

---

## راهنمای Docker

### Development Environment
```yaml
# docker-compose.yml (Backend Service)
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
```

### Production Environment
```yaml
# docker-compose.prod.yml (Backend Service)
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

# راه‌اندازی مجدد سرویس
docker-compose restart backend
```

#### Production Mode
```bash
# ساخت و اجرای نسخه پروداکشن
docker compose --env-file .env.prod -f docker-compose.prod.yml up --build -d

# اجرای مهاجرت دیتابیس در پروداکشن
docker exec app_backend_prod npx prisma migrate deploy

# مشاهده لاگ‌های پروداکشن
docker-compose -f docker-compose.prod.yml logs -f backend
```

---

## فرآیندهای توسعه

### Workflow توسعه
۱. **Feature Branch Creation**
   ```bash
   git checkout -b feature/backend-feature
   ```

۲. **Development**
   - کدنویسی با TypeScript
   - تست‌نویسی
   - Code Review

۳. **Testing**
   ```bash
   # Unit Tests
   npm run test

   # Integration Tests
   npm run test:integration

   # Code Quality
   npm run lint
   npm run format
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
- **E2E Tests:** API testing
- **Coverage:** حداقل ۸۰%

### Available Scripts

#### Development Scripts
```bash
npm run dev          # Development mode with hot reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Production mode
npm run generate     # Generate Prisma client
npm run migrate:dev  # Run database migrations (dev)
npm run migrate:deploy # Deploy migrations (production)
```

#### Testing Scripts
```bash
npm run test         # Run all tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage
npm run test:integration # Run integration tests
```

#### Code Quality Scripts
```bash
npm run lint         # ESLint code checking
npm run lint:fix     # ESLint auto-fix
npm run format       # Prettier code formatting
npm run format:check # Check code formatting
```

---

## نگهداری و مانیتورینگ

### Health Checks
- **Database:** `pg_isready`
- **Redis:** `redis-cli ping`
- **Backend:** `/health` endpoint
- **API:** `/api/health`

### Logging
- **Winston Logger:** Structured logging
- **Log Levels:** error, warn, info, debug
- **Log Files:** Combined and error logs
- **Log Rotation:** Daily rotation

### Monitoring
- **Performance:** Response time, Throughput
- **Errors:** Error rate, Stack traces
- **Infrastructure:** CPU, Memory, Disk usage
- **Database:** Query performance, Connection pool

### Backup & Recovery
- **Database Backup:** Automated daily backups
- **Log Backup:** Log file archiving
- **Configuration Backup:** Environment files backup
- **Recovery Procedures:** Step-by-step recovery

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

### API Security
- **Input Validation:** Zod schema validation
- **SQL Injection:** Prisma ORM protection
- **Rate Limiting:** Per-user and global limits
- **CORS Policy:** Strict origin validation

---

## پشتیبانی و تماس
 
**ایمیل:** onlineabedini@gmail.com  
**مستندات API:** `/api-docs` (Swagger UI)  
**مستندات Backend:** [https://onlineabedini.atlassian.net/wiki/x/LYIB](https://onlineabedini.atlassian.net/wiki/x/LYIB)  
**گیت‌هاب:** [https://github.com/onlineabedini](https://github.com/onlineabedini)  
**لینکدین:** [https://www.linkedin.com/in/adrian-software-developer/](https://www.linkedin.com/in/adrian-software-developer/) 

---

## برچسب‌ها
`backend`, `api`, `authentication`, `otp`, `docker`, `typescript`, `express`, `postgresql`, `redis`, `prisma`
