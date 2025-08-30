import { useMutation, useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { ENDPOINTS } from '../config/endpoints';
import { useErrorHandler } from './errorHandler';
import {
  type ConsentRequest,
  type ConsentResponse,
  type TermsResponse,
} from '../types';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});

export const useGetTerms = () => {
  return useQuery<TermsResponse>({
    queryKey: ['terms'],
    queryFn: () => API.get(ENDPOINTS.LEGAL.TERMS).then((res) => res.data),
  });
};

export const usePostConsent = () => {
  const { showError } = useErrorHandler();

  return useMutation<ConsentResponse, unknown, ConsentRequest>({
    mutationFn: async (data) => {
      // Get IP address from a service
      let ip = 'unknown';
      try {
        const ipResponse = await fetch('https://api.ipify.org?format=json');
        const ipData = await ipResponse.json();
        ip = ipData.ip;
      } catch (error) {
        console.warn('Failed to get IP address:', error);
      }

      return API.post(ENDPOINTS.LEGAL.CONSENTS, { ...data, ip }).then(
        (res) => res.data
      );
    },
    onError: (error: unknown) => {
      showError(error, 'خطا در ثبت رضایت');
    },
  });
};
