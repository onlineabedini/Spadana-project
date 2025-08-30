export interface CaptchaData {
  question: string;
  answer: string;
}

export type VerificationMethod = 'sms' | 'email';

export interface RegisterRequest {
  name: string;
  email: string;
  mobile: string;
  password: string;
  captcha: CaptchaData;
}

export interface RegisterResponse {
  success: boolean;
  data: {
    message: string;
    userId: number;
  };
}

export interface VerifyOtpRequest {
  identifier: string;
  type: 'SMS' | 'EMAIL';
  code: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  data: {
    message: string;
    type?: string;
    identifier?: string;
  };
}

export interface ResendOtpRequest {
  identifier: string;
  type: 'SMS' | 'EMAIL';
  captcha: CaptchaData;
}

export interface ResendOtpResponse {
  success: boolean;
  data: {
    message: string;
  };
}

export interface SendOtpRequest {
  identifier: string;
  type: 'SMS' | 'EMAIL';
}

export interface SendOtpResponse {
  success: boolean;
  data: {
    message: string;
    code?: string;
  };
}

export interface TermsResponse {
  success: boolean;
  data: {
    version: string;
    text: string;
  };
}

export interface ConsentRequest {
  userId: number;
  version: string;
}

export interface ConsentResponse {
  success: boolean;
  data: {
    message: string;
  };
}

export interface UserVerificationStatus {
  isMobileVerified: boolean;
  isEmailVerified: boolean;
}

export interface VerificationStep {
  step: 'email' | 'sms' | 'completed';
  isVerified: boolean;
}
