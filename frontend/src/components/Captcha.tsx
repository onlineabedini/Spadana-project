import { useState, useEffect } from 'react';
import { validateCaptcha } from '../utils/validation';

interface Props {
  onChange: (data: { question: string; answer: string }) => void;
  context?: 'register' | 'resend' | 'sms_verification';
}

export const Captcha: React.FC<Props> = ({
  onChange,
  context = 'register',
}) => {
  // Generate random numbers for captcha question
  const [a] = useState(Math.floor(Math.random() * 10) + 1);
  const [b] = useState(Math.floor(Math.random() * 10) + 1);
  const [userAnswer, setUserAnswer] = useState('');
  const [validationError, setValidationError] = useState<string>('');

  const question = `${a} + ${b} = ?`;

  // Initialize the captcha question when component mounts
  useEffect(() => {
    onChange({ question, answer: '' });
  }, [question, onChange]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUserAnswer(value);
    
    // Clear validation error when user types
    if (validationError) {
      setValidationError('');
    }
    
    onChange({ question, answer: value });
  };

  const handleBlur = () => {
    // Validate on blur
    if (userAnswer.trim()) {
      const validation = validateCaptcha({ question, answer: userAnswer });
      if (!validation.isValid) {
        setValidationError(validation.error || 'پاسخ کپچا نامعتبر است');
      } else {
        setValidationError('');
      }
    }
  };

  // Get context-specific text for captcha
  const getContextText = () => {
    switch (context) {
      case 'resend':
        return 'برای ارسال مجدد کد تأیید';
      case 'sms_verification':
        return 'برای ارسال کد تأیید موبایل';
      default:
        return 'برای اطمینان از اینکه شما انسان هستید';
    }
  };

  return (
    <div className='text-right space-y-3'>
      <div className='flex items-center gap-2'>
        <div className='inline-block p-2 bg-blue-100 rounded-lg'>
          <svg
            className='w-5 h-5 text-blue-600'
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
        </div>
        <label
          htmlFor='captcha'
          className='block text-sm font-semibold text-gray-700'
          dir='rtl'
        >
          {question}
        </label>
      </div>
      <input
        id='captcha'
        type='text'
        value={userAnswer}
        onChange={handleChange}
        onBlur={handleBlur}
        className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 bg-white/50 backdrop-blur-sm text-center font-mono text-lg ${
          validationError 
            ? 'border-red-500 focus:border-red-500 focus:ring-red-200' 
            : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
        } focus:ring-2`}
        placeholder='پاسخ خود را وارد کنید'
        aria-label='پاسخ کپچا'
        maxLength={3}
        aria-invalid={validationError ? 'true' : 'false'}
      />
      
      {validationError && (
        <p className='text-sm text-red-600 flex items-center gap-1 justify-center'>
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
          {validationError}
        </p>
      )}
      
      <p className='text-xs text-gray-500 text-center'>{getContextText()}</p>
    </div>
  );
};
