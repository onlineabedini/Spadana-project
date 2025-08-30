import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { registerSchema, validateRegister } from '../utils/validation';
import { useRegister, useSendOtp } from '../hooks';
import { usePostConsent } from '../hooks';
import { useEffect, useMemo, useState } from 'react';
import { Captcha } from './Captcha';
import { useErrorHandler } from '../hooks';

interface Props {
  onOtpSent: (
    identifier: string,
    type: 'sms' | 'email',
    userId?: number
  ) => void;
  onVerificationComplete?: (type: 'sms' | 'email') => void;
}

type FormData = z.infer<typeof registerSchema>;

const OTP_WINDOW_SEC = 120;

export const RegisterForm: React.FC<Props> = ({
  onOtpSent,
  onVerificationComplete,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    getValues,
  } = useForm<FormData>({
    resolver: zodResolver(registerSchema),
  });

  const registerMut = useRegister();
  const consentMut = usePostConsent();
  const sendOtpMut = useSendOtp();
  const { showError, showSuccess, showInfo } = useErrorHandler();

  const [captcha, setCaptcha] = useState({ question: '', answer: '' });
  const [verificationStatus, setVerificationStatus] = useState({
    email: false,
    mobile: false,
  });
  const [isEmailVerifying, setIsEmailVerifying] = useState(false);
  const [isMobileVerifying, setIsMobileVerifying] = useState(false);
  const [isCompletingRegistration, setIsCompletingRegistration] =
    useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  // Mirror OTP countdown from VerificationModal via localStorage
  const [otpContext, setOtpContext] = useState<{
    identifier: string;
    type: 'sms' | 'email';
  } | null>(null);
  const [otpRemaining, setOtpRemaining] = useState<number | null>(null);

  const watchedEmail = watch('email');
  const watchedMobile = watch('mobile');

  const isBrowser =
    typeof window !== 'undefined' && typeof localStorage !== 'undefined';

  const storageKey = useMemo(() => {
    if (!otpContext) return null;
    return `otp-timer-start-${otpContext.identifier}-${otpContext.type}`;
  }, [otpContext]);

  const nowSec = () => Math.floor(Date.now() / 1000);

  const readRemaining = (key: string | null): number | null => {
    if (!isBrowser || !key) return null;
    const startStr = localStorage.getItem(key);
    if (!startStr) return null;
    const start = parseInt(startStr, 10);
    if (Number.isNaN(start)) return null;

    const elapsed = nowSec() - Math.floor(start / 1000);
    const remaining = Math.max(OTP_WINDOW_SEC - elapsed, 0);
    return remaining;
  };

  const startTimer = (identifier: string, type: 'sms' | 'email') => {
    if (!isBrowser) return;
    const key = `otp-timer-start-${identifier}-${type}`;
    // overwrite or (re)start the countdown locally
    localStorage.setItem(key, Date.now().toString());
    setOtpContext({ identifier, type });
    setOtpRemaining(OTP_WINDOW_SEC);
  };

  const clearTimer = (identifier: string, type: 'sms' | 'email') => {
    if (!isBrowser) return;
    const key = `otp-timer-start-${identifier}-${type}`;
    localStorage.removeItem(key);
    // only clear UI if we're looking at the same context
    setOtpRemaining((prev) =>
      otpContext &&
      otpContext.identifier === identifier &&
      otpContext.type === type
        ? null
        : prev
    );
  };

  // Listen for global verification events to update input states
  useEffect(() => {
    if (!isBrowser) return;

    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as {
        type: 'sms' | 'email';
        identifier?: string;
      };
      if (!detail) return;
      handleVerificationComplete(detail.type, detail.identifier);
    };

    window.addEventListener('otp-verified', handler as EventListener);
    return () =>
      window.removeEventListener('otp-verified', handler as EventListener);
  }, [isBrowser, otpContext]);

  // Initialize/hydrate an already-running timer on mount for current inputs
  useEffect(() => {
    if (!isBrowser) return;

    const candidates: Array<{ identifier: string; type: 'sms' | 'email' }> = [];
    if (watchedEmail)
      candidates.push({ identifier: watchedEmail, type: 'email' });
    if (watchedMobile)
      candidates.push({ identifier: watchedMobile, type: 'sms' });

    for (const c of candidates) {
      const key = `otp-timer-start-${c.identifier}-${c.type}`;
      const remaining = readRemaining(key);
      if (remaining && remaining > 0) {
        setOtpContext(c);
        setOtpRemaining(remaining);
        break;
      }
    }
  }, [isBrowser]); // run once

  // Sync local form countdown with timer storage
  useEffect(() => {
    if (!isBrowser) return;
    if (!storageKey) {
      setOtpRemaining(null);
      return;
    }

    const update = () => {
      const remaining = readRemaining(storageKey);
      if (remaining === null) {
        setOtpRemaining(null);
      } else {
        setOtpRemaining(remaining);
      }
    };

    update();
    const interval = window.setInterval(update, 1000);

    // Listen to storage changes from other tabs/components (e.g., VerificationModal)
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey) {
        update();
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('storage', onStorage);
    };
  }, [isBrowser, storageKey]);

  const startEmailVerification = async (email: string) => {
    try {
      setIsEmailVerifying(true);

      // Check if OTP was already sent recently to avoid duplicate sends
      const lastSentKey = `otp-last-sent-${email}-email`;
      const lastSent = localStorage.getItem(lastSentKey);
      const now = Date.now();

      // Only send if no OTP was sent in the last 30 seconds
      if (lastSent && now - parseInt(lastSent) <= 30000) {
        showInfo('کد تأیید قبلاً ارسال شده است');
        startTimer(email, 'email');
        onOtpSent(email, 'email');
        return;
      }

      // Send email OTP
      const res = await sendOtpMut.mutateAsync({
        identifier: email,
        type: 'EMAIL',
      });

      if (res.data?.message) {
        showSuccess('کد تأیید ایمیل ارسال شد');
        // Mark as sent to prevent duplicate sends
        localStorage.setItem(lastSentKey, now.toString());
        // Start local countdown immediately
        startTimer(email, 'email');
        onOtpSent(email, 'email');
      } else {
        showError('خطا در ارسال کد تأیید');
      }
    } catch (err: unknown) {
      console.error('Email verification error:', err);
      showError(err, 'خطا در ارسال کد تأیید');
    } finally {
      setIsEmailVerifying(false);
    }
  };

  const handleMobileVerification = async () => {
    try {
      setIsMobileVerifying(true);

      const mobile = (watchedMobile || '').trim();
      if (!mobile) {
        showError('لطفاً شماره موبایل را وارد کنید');
        return;
      }

      // Check if OTP was already sent recently to avoid duplicate sends
      const lastSentKey = `otp-last-sent-${mobile}-sms`;
      const lastSent = localStorage.getItem(lastSentKey);
      const now = Date.now();

      // Only proceed if no OTP was sent in the last 30 seconds
      if (lastSent && now - parseInt(lastSent) <= 30000) {
        showInfo('کد تأیید قبلاً ارسال شده است');
        startTimer(mobile, 'sms');
        onOtpSent(mobile, 'sms');
        return;
      }

      // Start local countdown immediately
      startTimer(mobile, 'sms');
      // Open modal; VerificationModal will auto send SMS OTP
      onOtpSent(mobile, 'sms');
    } catch (err: unknown) {
      console.error('Mobile verification error:', err);
      showError('خطا در ارسال کد تأیید موبایل');
    } finally {
      setIsMobileVerifying(false);
    }
  };

  const handleCompleteRegistration = async () => {
    try {
      setIsCompletingRegistration(true);
      const formData = getValues();

      // Now call createUser API after both verifications
      const res = await registerMut.mutateAsync({
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        password: formData.password,
        captcha: {
          question: captcha.question,
          answer: captcha.answer,
        },
      });

      if (res.data?.userId) {
        showSuccess('ثبت‌نام با موفقیت انجام شد');

        // Record consent
        try {
          await consentMut.mutateAsync({
            userId: res.data.userId,
            version: '1.0',
          });
        } catch (err: unknown) {
          console.warn('Failed to record consent:', err);
        }

        // Redirect to login page after 3 seconds
        setTimeout(() => {
          window.location.href = '/login';
        }, 3000);
      } else {
        showError('خطا در تکمیل ثبت‌نام');
      }
    } catch (err: unknown) {
      console.error('Complete registration error:', err);
      showError(err, 'خطا در تکمیل ثبت‌نام');
    } finally {
      setIsCompletingRegistration(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    // Clear previous validation errors
    setValidationErrors({});

    // Client-side validation using validateRegister function (including captcha)
    const validation = validateRegister({ ...data, captcha });
    if (!validation.isValid) {
      if (validation.errors) {
        setValidationErrors(validation.errors);
      }
      return;
    }

    // If both are verified, complete registration
    if (verificationStatus.email && verificationStatus.mobile) {
      await handleCompleteRegistration();
      return;
    }

    // If email is verified but mobile isn't, start SMS verification
    if (verificationStatus.email && !verificationStatus.mobile) {
      await handleMobileVerification();
      return;
    }

    // Require captcha before starting email verification
    if (!captcha.question || !captcha.answer) {
      showError('لطفاً کپچا را تکمیل کنید');
      return;
    }

    // Start email verification
    await startEmailVerification(data.email);
  };

  // Called by VerificationModal (parent wires the modal; we just expose this)
  const handleVerificationComplete = (
    type: 'sms' | 'email',
    identifier?: string
  ) => {
    if (type === 'email') {
      setVerificationStatus((prev) => ({ ...prev, email: true }));
      setIsEmailVerifying(false);
      showSuccess('ایمیل تأیید شد - حالا موبایل را تأیید کنید');
      // clear email timer
      const id = identifier || watchedEmail || otpContext?.identifier || '';
      if (id) clearTimer(id, 'email');
    } else if (type === 'sms') {
      setVerificationStatus((prev) => ({ ...prev, mobile: true }));
      setIsMobileVerifying(false);
      showSuccess('موبایل تأیید شد - حالا ثبت‌نام را تکمیل کنید');
      // clear sms timer
      const id = identifier || watchedMobile || otpContext?.identifier || '';
      if (id) clearTimer(id, 'sms');
    }
    // Clear countdown in UI
    setOtpRemaining(null);

    // Call the parent callback if provided
    if (onVerificationComplete) {
      onVerificationComplete(type);
    }
  };

  const getInputStatus = (field: 'email' | 'mobile') => {
    const isVerified = verificationStatus[field];
    const isVerifying =
      field === 'email' ? isEmailVerifying : isMobileVerifying;

    if (isVerified) {
      return {
        disabled: true,
        className:
          'w-full px-4 py-3 rounded-xl border-2 border-green-500 bg-green-50 text-gray-700 cursor-not-allowed',
        icon: (
          <div className='absolute left-3 top-1/2 transform -translate-y-1/2'>
            <svg
              className='w-5 h-5 text-green-600'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M5 13l4 4L19 7'
              />
            </svg>
          </div>
        ),
      };
    }

    if (isVerifying) {
      return {
        disabled: true,
        className:
          'w-full px-4 py-3 rounded-xl border-2 border-blue-500 bg-blue-50 text-gray-700 cursor-not-allowed',
        icon: (
          <div className='absolute left-3 top-1/2 transform -translate-y-1/2'>
            <svg
              className='w-5 h-5 text-blue-600 animate-spin'
              fill='none'
              viewBox='0 0 24 24'
            >
              <circle
                className='opacity-25'
                cx='12'
                cy='12'
                r='10'
                stroke='currentColor'
                strokeWidth='4'
              />
              <path
                className='opacity-75'
                fill='currentColor'
                d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
              />
            </svg>
          </div>
        ),
      };
    }

    return {
      disabled: false,
      className:
        'w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 bg-white/50 backdrop-blur-sm',
      icon: null,
    };
  };

  const getSubmitButtonText = () => {
    if (verificationStatus.email && verificationStatus.mobile) {
      return 'ثبت‌نام';
    } else if (verificationStatus.email && !verificationStatus.mobile) {
      return 'تأیید موبایل';
    } else if (!verificationStatus.email) {
      return 'تأیید ایمیل';
    }
    return 'ثبت‌نام';
  };

  const isSubmitDisabled = () => {
    return (
      isSubmitting ||
      isEmailVerifying ||
      isMobileVerifying ||
      isCompletingRegistration
    );
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className='space-y-6 text-right max-w-6xl w-full mx-auto p-8 bg-white/90 backdrop-blur-sm shadow-2xl rounded-2xl border border-white/20'
    >
      {/* Display general validation errors */}
      {validationErrors.general && (
        <div className='p-4 bg-red-50 border border-red-200 rounded-xl'>
          <div className='flex items-center gap-2 text-red-800'>
            <svg
              className='w-5 h-5 text-red-600'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
              />
            </svg>
            <span className='font-medium'>{validationErrors.general}</span>
          </div>
        </div>
      )}

      {/* First Row - Personal Information */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <div>
          <label
            htmlFor='name'
            className='block text-sm font-semibold text-gray-700 mb-2'
          >
            <div className='flex items-center gap-2'>
              <svg
                className='w-4 h-4 text-blue-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
                />
              </svg>
              نام
            </div>
          </label>
          <input
            id='name'
            {...register('name')}
            className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 bg-white/50 backdrop-blur-sm ${
              validationErrors.name || errors.name
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
            } focus:ring-2`}
            placeholder='نام خود را وارد کنید'
            aria-invalid={
              validationErrors.name || errors.name ? 'true' : 'false'
            }
          />
          {(validationErrors.name || errors.name) && (
            <p className='mt-2 text-sm text-red-600 flex items-center gap-1'>
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
              {validationErrors.name || errors.name?.message}
            </p>
          )}
        </div>

        <div className='relative'>
          <label
            htmlFor='email'
            className='block text-sm font-semibold text-gray-700 mb-2'
          >
            <div className='flex items-center gap-2'>
              <svg
                className='w-4 h-4 text-blue-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
                />
              </svg>
              ایمیل
            </div>
          </label>
          <input
            id='email'
            {...register('email')}
            className={getInputStatus('email').className}
            placeholder='example@email.com'
            aria-invalid={errors.email ? 'true' : 'false'}
            disabled={getInputStatus('email').disabled}
          />
          {getInputStatus('email').icon}
          {errors.email && (
            <p className='mt-2 text-sm text-red-600 flex items-center gap-1'>
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      {/* Second Row - Contact & Security */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <div className='relative'>
          <label
            htmlFor='mobile'
            className='block text-sm font-semibold text-gray-700 mb-2'
          >
            <div className='flex items-center gap-2'>
              <svg
                className='w-4 h-4 text-blue-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z'
                />
              </svg>
              موبایل
            </div>
          </label>
          <input
            id='mobile'
            {...register('mobile')}
            className={getInputStatus('mobile').className}
            placeholder='۰۹xxxxxxxxx'
            aria-invalid={errors.mobile ? 'true' : 'false'}
            disabled={getInputStatus('mobile').disabled}
          />
          {getInputStatus('mobile').icon}
          {errors.mobile && (
            <p className='mt-2 text-sm text-red-600 flex items-center gap-1'>
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
              {errors.mobile.message}
            </p>
          )}
        </div>
      </div>

      {/* Third Row - Passwords */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <div>
          <label
            htmlFor='password'
            className='block text.sm font-semibold text-gray-700 mb-2'
          >
            <div className='flex items-center gap-2'>
              <svg
                className='w-4 h-4 text-blue-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 002 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'
                />
              </svg>
              پسورد
            </div>
          </label>
          <input
            id='password'
            type='password'
            {...register('password')}
            className='w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 bg-white/50 backdrop-blur-sm'
            placeholder='پسورد خود را وارد کنید'
            aria-invalid={errors.password ? 'true' : 'false'}
          />
          {errors.password && (
            <p className='mt-2 text-sm text-red-600 flex items-center gap-1'>
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor='confirmPassword'
            className='block text-sm font-semibold text-gray-700 mb-2'
          >
            <div className='flex items-center gap-2'>
              <svg
                className='w-4 h-4 text-blue-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
              تأیید پسورد
            </div>
          </label>
          <input
            id='confirmPassword'
            type='password'
            {...register('confirmPassword')}
            className='w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 bg-white/50 backdrop-blur-sm'
            placeholder='پسورد خود را مجدداً وارد کنید'
            aria-invalid={errors.confirmPassword ? 'true' : 'false'}
          />
          {errors.confirmPassword && (
            <p className='mt-2 text-sm text-red-600 flex items-center gap-1'>
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
      </div>

      <Captcha onChange={setCaptcha} />

      {/* Display captcha validation errors */}
      {validationErrors.captcha && (
        <div className='p-4 bg-red-50 border border-red-200 rounded-xl'>
          <div className='flex items-center gap-2 text-red-800'>
            <svg
              className='w-5 h-5 text-red-600'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
              />
            </svg>
            <span className='font-medium'>{validationErrors.captcha}</span>
          </div>
        </div>
      )}

      <div className='flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-200'>
        <input
          id='agreeTerms'
          type='checkbox'
          {...register('agreeTerms')}
          className='mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded'
        />
        <label
          htmlFor='agreeTerms'
          className='text-sm text-gray-700 leading-relaxed'
        >
          موافقم با{' '}
          <a
            href='/terms'
            className='text-blue-600 hover:text-blue-700 font-medium underline'
          >
            قوانین و شرایط
          </a>{' '}
          استفاده از این سرویس را می‌پذیرم
        </label>
      </div>

      {errors.agreeTerms && (
        <p className='text-sm text-red-600 flex items-center gap-1'>
          <svg
            className='w-4 h-4'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
            />
          </svg>
          {errors.agreeTerms.message}
        </p>
      )}

      <button
        type='submit'
        disabled={isSubmitDisabled()}
        className='w-full flex justify-center items-center gap-2 py-4 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:transform-none'
      >
        {isSubmitting ||
        isEmailVerifying ||
        isMobileVerifying ||
        isCompletingRegistration ? (
          <>
            <svg
              className='w-5 h-5 animate-spin'
              fill='none'
              viewBox='0 0 24 24'
            >
              <circle
                className='opacity-25'
                cx='12'
                cy='12'
                r='10'
                stroke='currentColor'
                strokeWidth='4'
              />
              <path
                className='opacity-75'
                fill='currentColor'
                d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
              />
            </svg>
            {isEmailVerifying
              ? 'در حال ارسال کد ایمیل...'
              : isMobileVerifying
                ? 'در حال ارسال کد موبایل...'
                : isCompletingRegistration
                  ? 'در حال تکمیل ثبت‌نام...'
                  : 'در حال ثبت...'}
          </>
        ) : (
          <>
            <svg
              className='w-5 h-5'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z'
              />
            </svg>
            {getSubmitButtonText()}
          </>
        )}
      </button>

      {otpContext && otpRemaining !== null && otpRemaining > 0 && (
        <div className='mt-3 text-center'>
          <div className='inline-flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-700'>
            <svg
              className='w-4 h-4 text-gray-600'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
              />
            </svg>
            <span>
              ارسال مجدد برای {Math.floor(otpRemaining / 60)}:
              {(otpRemaining % 60).toString().padStart(2, '0')}
            </span>
          </div>
        </div>
      )}
    </form>
  );
};
