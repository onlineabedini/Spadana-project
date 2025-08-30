import { useState, useEffect } from 'react';
import Modal from 'react-modal';
import {
  useVerifyOtp,
  useResendOtp,
  useSendOtp,
  useErrorHandler,
} from '../hooks';
import { Captcha } from './Captcha';
import { OtpInput } from './OtpInput';
import { validateOtpCode, validateCaptcha } from '../utils/validation';

Modal.setAppElement('#root');

interface Props {
  isOpen: boolean;
  identifier: string;
  type: 'sms' | 'email';
  onClose: () => void;
  onVerificationComplete: () => void;
}

export const VerificationModal: React.FC<Props> = ({
  isOpen,
  identifier,
  type,
  onClose,
  onVerificationComplete,
}) => {
  const [code, setCode] = useState('');
  const [timer, setTimer] = useState(120);
  const [showResendCaptcha, setShowResendCaptcha] = useState(false);
  const [captcha, setCaptcha] = useState<{ question: string; answer: string }>({
    question: '',
    answer: '',
  });
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [resendCount, setResendCount] = useState(0);
  const [validationErrors, setValidationErrors] = useState<{
    code?: string;
    captcha?: string;
  }>({});

  const verifyMut = useVerifyOtp();
  const resendMut = useResendOtp();
  const sendOtpMut = useSendOtp();
  const { showError, showSuccess, showInfo } = useErrorHandler();

  const storageKey = `otp-timer-start-${identifier}-${type}`;
  const resendWindowKey = `otp-resend-window-${identifier}-${type}`;
  const resendCountKey = `otp-resend-count-${identifier}-${type}`;
  const RESEND_LIMIT = Number(import.meta.env.VITE_OTP_RESEND_LIMIT || 3);
  const RESEND_WINDOW_MIN = Number(
    import.meta.env.VITE_OTP_RESEND_WINDOW_MIN || 10
  );

  useEffect(() => {
    let start = localStorage.getItem(storageKey);
    if (!start) {
      start = Date.now().toString();
      localStorage.setItem(storageKey, start);
    }
    const elapsed = Math.floor((Date.now() - parseInt(start)) / 1000);
    const initialTimer = Math.max(120 - elapsed, 0);
    setTimer(initialTimer);
    if (initialTimer === 0) {
      setShowResendCaptcha(true);
    }
  }, [storageKey]);

  // Initialize resend window and count
  useEffect(() => {
    const windowStart = localStorage.getItem(resendWindowKey);
    const now = Date.now();
    if (
      !windowStart ||
      now - parseInt(windowStart) > RESEND_WINDOW_MIN * 60 * 1000
    ) {
      localStorage.setItem(resendWindowKey, now.toString());
      localStorage.setItem(resendCountKey, '0');
      setResendCount(0);
    } else {
      const cnt = parseInt(localStorage.getItem(resendCountKey) || '0');
      setResendCount(isNaN(cnt) ? 0 : cnt);
    }
  }, [resendWindowKey, resendCountKey, RESEND_WINDOW_MIN]);

  useEffect(() => {
    let interval: number | undefined;
    if (timer > 0) {
      interval = window.setInterval(() => {
        setTimer((t) => Math.max(t - 1, 0));
      }, 1000);
    } else {
      setShowResendCaptcha(true);
    }
    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [timer]);

  // Auto-send OTP when opening modal (only if not already sent)
  useEffect(() => {
    if (isOpen) {
      // Check if OTP was already sent recently to avoid duplicate sends
      const lastSentKey = `otp-last-sent-${identifier}-${type}`;
      const lastSent = localStorage.getItem(lastSentKey);
      const now = Date.now();

      // Only auto-send if no OTP was sent in the last 30 seconds
      if (!lastSent || now - parseInt(lastSent) > 30000) {
        if (type === 'sms') {
          handleSendSmsOtp(identifier);
        } else if (type === 'email') {
          handleSendEmailOtp(identifier);
        }
        // Mark as sent
        localStorage.setItem(lastSentKey, now.toString());
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, type, identifier]);

  const handleVerify = async () => {
    setIsError(false);
    setIsSuccess(false);
    setValidationErrors({});

    // Client-side validation
    const codeValidation = validateOtpCode(code);
    if (!codeValidation.isValid) {
      setValidationErrors({ code: codeValidation.error });
      return;
    }

    try {
      await verifyMut.mutateAsync({
        identifier,
        type: type.toUpperCase() as 'SMS' | 'EMAIL',
        code,
      });
      setIsSuccess(true);
      const successMessage =
        type === 'sms' ? 'تأیید موبایل موفق' : 'تأیید ایمیل موفق';
      showSuccess(successMessage);

      // Notify parent and global listeners with identifier
      onVerificationComplete();
      window.dispatchEvent(
        new CustomEvent('otp-verified', {
          detail: { type, identifier },
        })
      );

      // Clear duplicate prevention flags
      localStorage.removeItem(`otp-last-sent-${identifier}-${type}`);

      // Close modal after success
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (err: unknown) {
      setIsError(true);
      setTimeout(() => setIsError(false), 1000);
      showError(err, 'خطا در تأیید');
    }
  };

  const handleResend = async () => {
    setValidationErrors({});

    // Client-side validation for captcha
    const captchaValidation = validateCaptcha(captcha);
    if (!captchaValidation.isValid) {
      setValidationErrors({ captcha: captchaValidation.error });
      return;
    }

    try {
      // Enforce resend limits
      const now = Date.now();
      const windowStart = parseInt(
        localStorage.getItem(resendWindowKey) || '0'
      );
      if (now - windowStart > RESEND_WINDOW_MIN * 60 * 1000) {
        localStorage.setItem(resendWindowKey, now.toString());
        localStorage.setItem(resendCountKey, '0');
        setResendCount(0);
      }

      const currentCount = parseInt(
        localStorage.getItem(resendCountKey) || '0'
      );
      if (currentCount >= RESEND_LIMIT) {
        showError('تعداد ارسال مجدد به حد مجاز رسید');
        return;
      }

      await resendMut.mutateAsync({
        identifier,
        type: type.toUpperCase() as 'SMS' | 'EMAIL',
        captcha,
      });
      localStorage.setItem(storageKey, Date.now().toString());
      setTimer(120);
      setShowResendCaptcha(false);
      showInfo('کد تأیید مجدد ارسال شد');

      // Increment resend count
      const nextCount = currentCount + 1;
      localStorage.setItem(resendCountKey, nextCount.toString());
      setResendCount(nextCount);
    } catch (err: unknown) {
      showError(err, 'خطا در ارسال مجدد');
    }
  };

  const handleSendSmsOtp = async (identifier: string) => {
    try {
      const res = await sendOtpMut.mutateAsync({ identifier, type: 'SMS' });
      showInfo('کد تأیید موبایل ارسال شد');
      // Mark as sent to prevent duplicate sends
      localStorage.setItem(
        `otp-last-sent-${identifier}-sms`,
        Date.now().toString()
      );
      // Log dev code in development environment
      const devCode = (res as { data?: { code?: string } })?.data?.code;
      if (devCode) {
        console.log('📱 SMS OTP (DEV):', devCode);
      }
    } catch (err: unknown) {
      showError(err, 'خطا در ارسال SMS OTP');
    }
  };

  const handleSendEmailOtp = async (identifier: string) => {
    try {
      const res = await sendOtpMut.mutateAsync({ identifier, type: 'EMAIL' });
      showInfo('کد تأیید ایمیل ارسال شد');
      // Mark as sent to prevent duplicate sends
      localStorage.setItem(
        `otp-last-sent-${identifier}-email`,
        Date.now().toString()
      );
      // Log dev code in development environment
      const devCode = (res as { data?: { code?: string } })?.data?.code;
      if (devCode) {
        console.log('📧 EMAIL OTP (DEV):', devCode);
      }
    } catch (err: unknown) {
      showError(err, 'خطا در ارسال Email OTP');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTypeText = () => (type === 'sms' ? 'موبایل' : 'ایمیل');

  const getTypeIcon = () =>
    type === 'sms' ? (
      <svg
        className='w-8 h-8 text-blue-600'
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
    ) : (
      <svg
        className='w-8 h-8 text-blue-600'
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
    );

  return (
    <>
      <Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        className='bg-white/95 backdrop-blur-sm p-8 max-w-md mx-auto rounded-2xl shadow-2xl text-right outline-none border border-white/20'
        overlayClassName='fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4'
        ariaHideApp={false}
      >
        <div className='text-center mb-6'>
          <div className='inline-block p-3 bg-blue-100 rounded-full mb-4'>
            {getTypeIcon()}
          </div>
          <h2 className='text-2xl font-bold text-gray-900 mb-2'>
            تأیید {getTypeText()}
          </h2>
          <p className='text-gray-600'>
            کد ارسال شده به{' '}
            <span className='font-semibold text-blue-600'>{identifier}</span> را
            وارد کنید
          </p>
        </div>

        <OtpInput
          onChange={setCode}
          isError={isError}
          isSuccess={isSuccess}
          type={type}
          validationError={validationErrors.code}
        />

        {validationErrors.code && (
          <div className='mt-2 text-center'>
            <p className='text-sm text-red-600 flex items-center justify-center gap-1'>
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
              {validationErrors.code}
            </p>
          </div>
        )}

        <div className='my-6 text-center'>
          <div className='inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full'>
            <svg
              className='w-5 h-5 text-gray-600'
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
            <span className='text-sm font-medium text-gray-700'>
              زمان باقی‌مانده: {formatTime(timer)}
            </span>
          </div>
        </div>

        <button
          onClick={handleVerify}
          disabled={verifyMut.isPending || code.length < 6}
          className='w-full flex justify-center items-center gap-2 py-4 px-6 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:transform-none mb-4'
        >
          {verifyMut.isPending ? (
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
              در حال تأیید...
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
                  d='M5 13l4 4L19 7'
                />
              </svg>
              تأیید {getTypeText()}
            </>
          )}
        </button>

        {timer === 0 && (
          <div className='space-y-4'>
            {showResendCaptcha && (
              <div className='p-4 bg-blue-50 rounded-xl border border-blue-200'>
                <Captcha onChange={setCaptcha} context='resend' />
                {validationErrors.captcha && (
                  <div className='mt-2 text-center'>
                    <p className='text-sm text-red-600 flex items-center justify-center gap-1'>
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
                      {validationErrors.captcha}
                    </p>
                  </div>
                )}
              </div>
            )}
            <button
              onClick={handleResend}
              disabled={resendMut.isPending || resendCount >= RESEND_LIMIT}
              className='w-full flex justify-center items-center gap-2 py-4 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:transform-none'
            >
              {resendMut.isPending ? (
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
                  در حال ارسال...
                </>
              ) : resendCount >= RESEND_LIMIT ? (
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
                      d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                    />
                  </svg>
                  حداکثر ارسال مجدد ({RESEND_LIMIT})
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
                      d='M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
                    />
                  </svg>
                  ارسال مجدد کد
                </>
              )}
            </button>
          </div>
        )}
      </Modal>
    </>
  );
};
