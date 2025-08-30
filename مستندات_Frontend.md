# مستندات Frontend اپلیکیشن احراز هویت و OTP

**نویسنده:** علیرضا عابدینی  
**تاریخ آخرین به‌روزرسانی:** ۱۴۰۴/۰۶/۰۸  
**وضعیت:** در حال توسعه  
**نسخه:** ۱.۰.۰  

---

## 🚀 راه‌اندازی سریع Frontend

```bash
# ۱. Clone و راه‌اندازی
git clone <repository-url>
cd spadana-test-proj/frontend

# ۲. تنظیم متغیرهای محیط
cp .env.example .env
# ویرایش فایل .env

# ۳. نصب Dependencies
npm install

# ۴. اجرای Frontend
npm run dev

# ۵. دسترسی به اپلیکیشن
# Frontend: http://localhost:5173
# Backend API: http://localhost:3000
```

---

## فهرست مطالب
- [معرفی Frontend](#معرفی-frontend)
- [معماری Frontend](#معماری-frontend)
- [تکنولوژی‌های استفاده شده](#تکنولوژی‌های-استفاده-شده)
- [ساختار پروژه](#ساختار-پروژه)
- [راهنمای نصب و راه‌اندازی](#راهنمای-نصب-و-راه‌اندازی)
- [کامپوننت‌ها](#کامپوننت‌ها)
- [راهنمای Environment Variables](#راهنمای-environment-variables)
- [راهنمای Docker](#راهنمای-docker)
- [فرآیندهای توسعه](#فرآیندهای-توسعه)

---

## معرفی Frontend

Frontend این اپلیکیشن یک رابط کاربری مدرن و کاربرپسند با قابلیت‌های زیر است:

- **احراز هویت کاربران** با فرم‌های بهینه‌سازی شده
- **سیستم OTP** با رابط کاربری تعاملی
- **مدیریت رضایت‌نامه‌ها** با UI جذاب
- **احراز هویت چندمرحله‌ای** با کپچا
- **Responsive Design** برای همه دستگاه‌ها
- **PWA Ready** برای نصب روی موبایل
- **Accessibility** برای کاربران با نیازهای خاص

### اهداف Frontend
- ارائه تجربه کاربری عالی
- رابط کاربری مدرن و زیبا
- Performance بالا و سریع
- قابلیت استفاده آسان

---

## معماری Frontend

### معماری کلی
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   UI Layer      │    │  State          │    │   API Layer     │
│   (Components)  │◄──►│  Management     │◄──►│   (HTTP Client) │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   Local Storage │
                       │   (Cache)       │
                       └─────────────────┘
```

### لایه‌های Frontend

#### ۱. لایه UI (UI Layer)
- **React Components:** کامپوننت‌های قابل استفاده مجدد
- **Pages:** صفحات اصلی اپلیکیشن
- **Layout:** ساختار کلی صفحات
- **Styling:** Tailwind CSS

#### ۲. لایه مدیریت State (State Management Layer)
- **React Query:** مدیریت state سرور
- **React Hook Form:** مدیریت فرم‌ها
- **Local State:** state محلی کامپوننت‌ها
- **Context:** state سراسری

#### ۳. لایه API (API Layer)
- **Axios:** HTTP Client
- **API Services:** سرویس‌های ارتباط با Backend
- **Error Handling:** مدیریت خطاها
- **Interceptors:** میدلورهای HTTP

---

## تکنولوژی‌های استفاده شده

### Core Technologies
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| React | ۱۹.۱.۱ | کتابخانه UI |
| TypeScript | ۵.۸.۳ | زبان برنامه‌نویسی |
| Vite | ۷.۱.۲ | Build Tool |

### UI & Styling
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| Tailwind CSS | ۴.۱.۱۲ | CSS Framework |
| CSS Modules | - | Scoped Styling |
| Responsive Design | - | Mobile First |

### State Management
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| React Query | ۵.۸۵.۵ | Server State Management |
| React Hook Form | ۷.۶۲.۰ | Form Management |
| Context API | - | Global State |

### Routing & Navigation
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| React Router | ۷.۸.۲ | Client-side Routing |
| Navigation Guards | - | Route Protection |

### HTTP & API
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| Axios | ۱.۱۱.۰ | HTTP Client |
| API Interceptors | - | Request/Response Handling |

### Development Tools
| تکنولوژی | نسخه | توضیحات |
|-----------|-------|----------|
| ESLint | - | Code Quality |
| Prettier | - | Code Formatting |
| TypeScript | ۵.۸.۳ | Type Safety |

---

## ساختار پروژه

### Directory Structure
```
frontend/
├── src/
│   ├── components/     # کامپوننت‌ها
│   │   ├── Captcha.tsx
│   │   ├── NotFound.tsx
│   │   ├── OtpInput.tsx
│   │   ├── RegisterForm.tsx
│   │   └── VerificationModal.tsx
│   ├── pages/         # صفحات
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   └── Terms.tsx
│   ├── hooks/         # Hook های سفارشی
│   │   ├── auth.ts
│   │   ├── errorHandler.ts
│   │   ├── index.ts
│   │   └── legal.ts
│   ├── config/        # تنظیمات
│   │   └── endpoints.ts
│   ├── types/         # تعاریف نوع
│   │   └── index.ts
│   ├── utils/         # ابزارها
│   │   └── validation.ts
│   ├── App.tsx        # کامپوننت اصلی
│   ├── main.tsx       # نقطه شروع
│   ├── global.css     # استایل‌های سراسری
│   └── vite-env.d.ts  # تعاریف Vite
├── public/            # فایل‌های استاتیک
│   └── vite.svg
├── index.html         # فایل HTML اصلی
├── package.json       # وابستگی‌ها
├── tsconfig.json      # تنظیمات TypeScript
├── vite.config.ts     # تنظیمات Vite
└── eslint.config.js   # تنظیمات ESLint
```

### Key Files Description

#### ۱. App.tsx
- کامپوننت اصلی اپلیکیشن
- مدیریت routing
- مدیریت state سراسری

#### ۲. main.tsx
- نقطه شروع اپلیکیشن
- تنظیم React Query
- تنظیم Router

#### ۳. global.css
- استایل‌های سراسری
- تنظیمات Tailwind CSS
- متغیرهای CSS

---

## راهنمای نصب و راه‌اندازی

### پیش‌نیازها
- Node.js ۱۸+
- npm یا yarn
- Git

### نصب Development Environment

#### ۱. Clone پروژه
```bash
git clone <repository-url>
cd spadana-test-proj/frontend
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

#### ۴. نصب Dependencies
```bash
npm install
```

#### ۵. اجرای Frontend
```bash
# Development mode
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

---

## کامپوننت‌ها

### Core Components

#### ۱. Captcha.tsx
```tsx
import React from 'react';

interface CaptchaProps {
  onVerify: (token: string) => void;
  siteKey: string;
}

const Captcha: React.FC<CaptchaProps> = ({ onVerify, siteKey }) => {
  // Captcha implementation
  return (
    <div className="captcha-container">
      {/* Captcha content */}
    </div>
  );
};

export default Captcha;
```

**ویژگی‌ها:**
- تایید کپچا
- پشتیبانی از Google reCAPTCHA
- Callback برای تایید

#### ۲. OtpInput.tsx
```tsx
import React, { useState } from 'react';

interface OtpInputProps {
  length: number;
  onComplete: (otp: string) => void;
  resendLimit: number;
  resendWindow: number;
}

const OtpInput: React.FC<OtpInputProps> = ({
  length,
  onComplete,
  resendLimit,
  resendWindow
}) => {
  // OTP input implementation
  return (
    <div className="otp-container">
      {/* OTP input fields */}
    </div>
  );
};

export default OtpInput;
```

**ویژگی‌ها:**
- ورودی OTP با تعداد قابل تنظیم
- محدودیت ارسال مجدد
- تایمر ارسال مجدد

#### ۳. RegisterForm.tsx
```tsx
import React from 'react';
import { useForm } from 'react-hook-form';

interface RegisterFormData {
  name: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
}

const RegisterForm: React.FC = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>();

  const onSubmit = (data: RegisterFormData) => {
    // Form submission logic
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* Form fields */}
    </form>
  );
};

export default RegisterForm;
```

**ویژگی‌ها:**
- فرم ثبت‌نام کامل
- Validation با React Hook Form
- مدیریت خطاها

### Page Components

#### ۱. Home.tsx
- صفحه اصلی اپلیکیشن
- نمایش اطلاعات کلی
- Navigation به صفحات مختلف

#### ۲. Login.tsx
- صفحه ورود کاربر
- فرم ورود با validation
- لینک به ثبت‌نام

#### ۳. Register.tsx
- صفحه ثبت‌نام کاربر
- فرم کامل ثبت‌نام
- تایید شرایط استفاده

#### ۴. Terms.tsx
- نمایش شرایط استفاده
- نمایش حریم خصوصی
- تایید شرایط

---

## راهنمای Environment Variables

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

### متغیرهای مهم
| متغیر | توضیحات | مثال |
|--------|----------|-------|
| `VITE_API_URL` | آدرس API Backend | `http://localhost:3000` |
| `VITE_OTP_RESEND_LIMIT` | محدودیت ارسال مجدد OTP | `3` |
| `VITE_OTP_RESEND_WINDOW_MIN` | فاصله زمانی ارسال مجدد (دقیقه) | `10` |
| `VITE_CAPTCHA_SITE_KEY` | کلید سایت کپچا | `your_captcha_site_key` |

---

## راهنمای Docker

### Development Environment
```yaml
# docker-compose.yml (Frontend Service)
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
# docker-compose.prod.yml (Frontend Service)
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

# مشاهده لاگ‌ها
docker-compose logs -f frontend

# راه‌اندازی مجدد سرویس
docker-compose restart frontend
```

#### Production Mode
```bash
# ساخت و اجرای نسخه پروداکشن
docker compose --env-file .env.prod -f docker-compose.prod.yml up --build -d

# مشاهده لاگ‌های پروداکشن
docker-compose -f docker-compose.prod.yml logs -f frontend
```

---

## فرآیندهای توسعه

### Workflow توسعه
۱. **Feature Branch Creation**
   ```bash
   git checkout -b feature/frontend-feature
   ```

۲. **Development**
   - کدنویسی با TypeScript و React
   - تست‌نویسی
   - Code Review

۳. **Testing**
   ```bash
   # Unit Tests
   npm run test

   # Component Tests
   npm run test:components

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
- **Unit Tests:** Jest + React Testing Library
- **Component Tests:** Component testing
- **E2E Tests:** Playwright (آینده)
- **Coverage:** حداقل ۸۰%

### Available Scripts

#### Development Scripts
```bash
npm run dev          # Development server
npm run build        # Production build
npm run preview      # Preview production build
npm run type-check   # TypeScript type checking
```

#### Testing Scripts
```bash
npm run test         # Run all tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage
npm run test:components # Run component tests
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

### Build & Performance
- **Build Size:** Monitoring bundle size
- **Performance:** Lighthouse scores
- **Loading Time:** Page load optimization
- **Bundle Analysis:** Webpack bundle analyzer

### Error Tracking
- **Frontend Errors:** Error boundary implementation
- **API Errors:** API error handling
- **User Analytics:** User behavior tracking
- **Performance Monitoring:** Core Web Vitals

### Accessibility
- **WCAG Compliance:** Accessibility standards
- **Screen Reader:** Screen reader compatibility
- **Keyboard Navigation:** Keyboard-only navigation
- **Color Contrast:** Color contrast compliance

---

## امنیت

### Frontend Security
- **Input Validation:** Client-side validation
- **XSS Protection:** Content Security Policy
- **CSRF Protection:** CSRF token implementation
- **Secure Headers:** Security headers configuration

### API Security
- **HTTPS Only:** Secure communication
- **Token Management:** Secure token storage
- **Request Validation:** Request data validation
- **Error Handling:** Secure error messages

---

## پشتیبانی و تماس
 
**ایمیل:** onlineabedini@gmail.com  
**مستندات Frontend:** [https://onlineabedini.atlassian.net/wiki/x/JIEB](https://onlineabedini.atlassian.net/wiki/x/JIEB)  
**گیت‌هاب:** [https://github.com/onlineabedini](https://github.com/onlineabedini)  
**لینکدین:** [https://www.linkedin.com/in/adrian-software-developer/](https://www.linkedin.com/in/adrian-software-developer/) 

---

## برچسب‌ها
`frontend`, `react`, `typescript`, `vite`, `tailwind`, `authentication`, `otp`, `docker`, `ui`, `components`
