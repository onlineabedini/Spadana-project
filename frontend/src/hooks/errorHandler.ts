import { toast } from 'sonner';

export interface ApiError {
  response?: {
    data?: {
      error?: string;
      message?: string;
    };
    status?: number;
  };
  message?: string;
}

export const useErrorHandler = () => {
  const errorMap: Record<string, string> = {
    // Auth errors
    'Invalid or expired OTP': 'کد نامعتبر یا منقضی شده',
    'Too many requests. Please wait 10 minutes.':
      'تعداد درخواست‌ها زیاد است. لطفاً ۱۰ دقیقه صبر کنید.',
    'Please wait before requesting another OTP':
      'لطفاً قبل از درخواست OTP جدید صبر کنید.',
    'User already exists': 'کاربر قبلاً وجود دارد',
    'Invalid credentials': 'اطلاعات ورود نامعتبر است',
    'User not found': 'کاربر یافت نشد',
    'Invalid email format': 'فرمت ایمیل نامعتبر است',
    'Invalid mobile format': 'فرمت شماره موبایل نامعتبر است',
    'Password too weak': 'رمز عبور ضعیف است',
    'Captcha verification failed': 'تأیید کپچا ناموفق بود',

    // Server errors
    'Internal server error': 'خطای سرور داخلی',
    'Service unavailable': 'سرویس در دسترس نیست',
    'Bad request': 'درخواست نامعتبر',
    Unauthorized: 'دسترسی غیرمجاز',
    Forbidden: 'دسترسی ممنوع',
    'Not found': 'یافت نشد',
    Conflict: 'تضاد در داده‌ها',
    'Too many requests': 'تعداد درخواست‌ها زیاد است',
    'Request timeout': 'زمان درخواست به پایان رسید',

    // Network errors
    'Network Error': 'خطای شبکه',
    'Request failed': 'درخواست ناموفق بود',
    'Connection refused': 'اتصال رد شد',
    'No internet connection': 'اتصال اینترنت برقرار نیست',

    // Validation errors
    'Validation failed': 'اعتبارسنجی ناموفق بود',
    'Required field missing': 'فیلد اجباری خالی است',
    'Invalid input': 'ورودی نامعتبر',

    // Default fallback
    'Unknown error': 'خطای نامشخص',

    // OTP Resend errors
    'OTP resend queued': 'کد تأیید مجدد در صف قرار گرفت',
    'Resend OTP job added to queue': 'وظیفه ارسال مجدد OTP به صف اضافه شد',
    'Failed to add resend OTP job to queue': 'خطا در اضافه کردن وظیفه ارسال مجدد OTP به صف',
    'Too many resend attempts. Please wait before requesting another OTP.': 'تعداد درخواست‌های ارسال مجدد زیاد است. لطفاً قبل از درخواست OTP جدید صبر کنید.',
  };

  const getErrorMessage = (error: unknown): string => {
    if (typeof error === 'string') {
      return errorMap[error] || error;
    }

    if (error && typeof error === 'object') {
      const apiError = error as ApiError;

      // Check for API error response
      if (apiError.response?.data?.error) {
        return (
          errorMap[apiError.response.data.error] || apiError.response.data.error
        );
      }

      if (apiError.response?.data?.message) {
        return (
          errorMap[apiError.response.data.message] ||
          apiError.response.data.message
        );
      }

      // Check for HTTP status codes
      if (apiError.response?.status) {
        const statusMessages: Record<number, string> = {
          400: 'درخواست نامعتبر',
          401: 'دسترسی غیرمجاز',
          403: 'دسترسی ممنوع',
          404: 'یافت نشد',
          409: 'تضاد در داده‌ها',
          429: 'تعداد درخواست‌ها زیاد است',
          500: 'خطای سرور داخلی',
          502: 'خطای دروازه',
          503: 'سرویس در دسترس نیست',
          504: 'زمان دروازه به پایان رسید',
        };

        if (statusMessages[apiError.response.status]) {
          return statusMessages[apiError.response.status];
        }
      }

      // Check for generic message
      if (apiError.message) {
        return errorMap[apiError.message] || apiError.message;
      }
    }

    return errorMap['Unknown error'];
  };

  const showError = (error: unknown, title?: string) => {
    const message = getErrorMessage(error);
    const displayMessage = title ? `${title}: ${message}` : message;

    toast.error(displayMessage);

    // Log error for debugging
    console.error('Error handled by global error handler:', error);
  };

  const showSuccess = (message: string) => {
    toast.success(message);
  };

  const showInfo = (message: string) => {
    toast.info(message);
  };

  const showWarning = (message: string) => {
    toast.warning(message);
  };

  return {
    showError,
    showSuccess,
    showInfo,
    showWarning,
    getErrorMessage,
  };
};
