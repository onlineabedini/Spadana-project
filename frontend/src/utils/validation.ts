import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z.string().min(2, { message: 'نام باید حداقل ۲ حرف باشد' }),
    email: z.string().email({ message: 'لطفاً یک ایمیل معتبر وارد کنید' }),
    mobile: z.string().regex(/^09\d{9}$/, {
      message: 'شماره موبایل باید با ۰۹ شروع شده و ۱۱ رقم باشد',
    }),
    password: z
      .string()
      .min(8, { message: 'رمز عبور باید حداقل ۸ کاراکتر باشد' }),
    confirmPassword: z.string().min(1, 'تأیید رمز عبور الزامی است'),
    agreeTerms: z.boolean().refine((v) => v === true, {
      message: 'برای ادامه باید قوانین و شرایط را بپذیرید',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'رمز عبور و تأیید آن باید یکسان باشند',
    path: ['confirmPassword'],
  });

export const otpVerificationSchema = z.object({
  code: z
    .string()
    .min(6, { message: 'کد تأیید باید ۶ رقم باشد' })
    .max(6, { message: 'کد تأیید باید ۶ رقم باشد' })
    .regex(/^\d{6}$/, { message: 'کد تأیید باید فقط شامل اعداد باشد' }),
});

export const resendOtpSchema = z.object({
  captcha: z.object({
    question: z.string().min(1, { message: 'سوال کپچا الزامی است' }),
    answer: z.string().min(1, { message: 'پاسخ کپچا الزامی است' }),
  }),
});

export const captchaSchema = z.object({
  question: z.string().min(1, { message: 'سوال کپچا الزامی است' }),
  answer: z.string().min(1, { message: 'پاسخ کپچا الزامی است' }),
});

export const identifierSchema = z.object({
  identifier: z.string().min(1, { message: 'شناسه الزامی است' }),
});

// Validation functions
export const validateRegister = (data: {
  name: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  agreeTerms: boolean;
  captcha: { question: string; answer: string };
}): { isValid: boolean; errors?: Record<string, string> } => {
  try {
    // First validate the basic form fields
    registerSchema.parse(data);

    // Then validate the captcha
    const captchaValidation = validateCaptcha(data.captcha);
    if (!captchaValidation.isValid) {
      return {
        isValid: false,
        errors: {
          captcha: captchaValidation.error || 'پاسخ کپچا الزامی است',
        },
      };
    }

    return { isValid: true };
  } catch {
    // Return a simple error structure for now
    return {
      isValid: false,
      errors: {
        general: 'لطفاً تمام فیلدها را به درستی تکمیل کنید',
      },
    };
  }
};

export const validateOtpCode = (
  code: string
): { isValid: boolean; error?: string } => {
  try {
    otpVerificationSchema.parse({ code });
    return { isValid: true };
  } catch {
    return { isValid: false, error: 'کد تأیید باید ۶ رقم باشد' };
  }
};

export const validateCaptcha = (captcha: {
  question: string;
  answer: string;
}): { isValid: boolean; error?: string } => {
  try {
    captchaSchema.parse(captcha);
    return { isValid: true };
  } catch {
    return { isValid: false, error: 'پاسخ کپچا الزامی است' };
  }
};

export const validateIdentifier = (
  identifier: string
): { isValid: boolean; error?: string } => {
  try {
    identifierSchema.parse({ identifier });
    return { isValid: true };
  } catch {
    return { isValid: false, error: 'شناسه الزامی است' };
  }
};
