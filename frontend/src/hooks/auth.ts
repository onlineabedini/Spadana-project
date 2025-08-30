import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { ENDPOINTS } from '../config/endpoints';
import { useErrorHandler } from './errorHandler';
import {
  type RegisterRequest,
  type RegisterResponse,
  type VerifyOtpRequest,
  type VerifyOtpResponse,
  type ResendOtpRequest,
  type ResendOtpResponse,
  type SendOtpRequest,
  type SendOtpResponse,
} from '../types';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});

export const useRegister = () => {
  const { showError } = useErrorHandler();
  
  return useMutation<RegisterResponse, unknown, RegisterRequest>({
    mutationFn: (data) =>
      API.post(ENDPOINTS.AUTH.REGISTER, data).then((res) => res.data),
    onError: (error: unknown) => {
      showError(error, 'خطا در ثبت‌نام');
    },
  });
};

export const useVerifyOtp = () => {
  const { showError } = useErrorHandler();
  
  return useMutation<VerifyOtpResponse, unknown, VerifyOtpRequest>({
    mutationFn: (data) =>
      API.post(ENDPOINTS.AUTH.VERIFY, data).then((res) => res.data),
    onError: (error: unknown) => {
      showError(error, 'خطا در تأیید OTP');
    },
  });
};

export const useResendOtp = () => {
  const { showError } = useErrorHandler();
  
  return useMutation<ResendOtpResponse, unknown, ResendOtpRequest>({
    mutationFn: (data) =>
      API.post(ENDPOINTS.AUTH.RESEND, data).then((res) => res.data),
    onError: (error: unknown) => {
      showError(error, 'خطا در ارسال مجدد OTP');
    },
  });
};

export const useSendOtp = () => {
  const { showError } = useErrorHandler();
  
  return useMutation<SendOtpResponse, unknown, SendOtpRequest>({
    mutationFn: (data) =>
      API.post(ENDPOINTS.AUTH.SEND_OTP, data).then((res) => res.data),
    onError: (error: unknown) => {
      showError(error, 'خطا در ارسال OTP');
    },
  });
};
