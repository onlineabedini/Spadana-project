export const ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    VERIFY: '/auth/verify',
    RESEND: '/auth/resend',
    SEND_OTP: '/auth/send-otp',
  },
  LEGAL: {
    TERMS: '/legal/terms',
    CONSENTS: '/legal/consents',
  },
} as const;
