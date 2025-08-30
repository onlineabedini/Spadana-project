import { useEffect, useRef, useState } from 'react';

interface Props {
  length?: number;
  onChange: (value: string) => void;
  isError: boolean;
  isSuccess: boolean;
  type?: 'sms' | 'email';
  validationError?: string;
}

export const OtpInput: React.FC<Props> = ({
  length = 6,
  onChange,
  isError,
  isSuccess,
  type = 'sms',
  validationError,
}) => {
  const [values, setValues] = useState<string[]>(Array(length).fill(''));
  const inputs = useRef<HTMLInputElement[]>([]);

  // Update parent component when values change
  useEffect(() => {
    onChange(values.join(''));
  }, [values, onChange]);

  const handleChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    if (/^[0-9]$/.test(value) || value === '') {
      const newValues = [...values];
      newValues[index] = value;
      setValues(newValues);
      // Auto-focus next input when digit is entered
      if (value !== '' && index < length - 1) {
        inputs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    // Move to previous input on backspace if current is empty
    if (e.key === 'Backspace' && values[index] === '' && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').slice(0, length);
    const newValues = pasted
      .split('')
      .concat(Array(length - pasted.length).fill(''));
    setValues(newValues);
    inputs.current[Math.min(pasted.length - 1, length - 1)]?.focus();
  };

  // Dynamic styling based on input state
  let borderClass = 'border-gray-300 focus:border-blue-500 focus:ring-blue-200';
  let animationClass = '';
  let bgClass = 'bg-white/50 backdrop-blur-sm';

  if (isSuccess) {
    borderClass = 'border-green-500 ring-2 ring-green-200';
    animationClass = 'animate-pulse';
    bgClass = 'bg-green-50';
  } else if (isError) {
    borderClass = 'border-red-500 ring-2 ring-red-200';
    animationClass = 'animate-shake';
    bgClass = 'bg-red-50';
  }

  const getTypeText = () => {
    return type === 'sms' ? 'کد ۶ رقمی پیامک' : 'کد ۶ رقمی ایمیل';
  };

  const getTypeIcon = () => {
    return type === 'sms' ? (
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
          d='M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z'
        />
      </svg>
    ) : (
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
          d='M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
        />
      </svg>
    );
  };

  return (
    <div className='space-y-4'>
      <div className='text-center mb-2'>
        <div className='flex items-center justify-center gap-2 mb-2'>
          {getTypeIcon()}
          <p className='text-sm text-gray-600'>{getTypeText()} را وارد کنید</p>
        </div>
      </div>

      <div
        className='flex justify-center space-x-3 rtl:space-x-reverse'
        dir='ltr'
      >
        {values.map((val, index) => (
          <input
            key={index}
            ref={(el) => {
              if (el) inputs.current[index] = el;
            }}
            type='text'
            maxLength={1}
            value={val}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={index === 0 ? handlePaste : undefined}
            className={`w-12 h-12 text-center text-xl font-bold rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${borderClass} ${animationClass} ${bgClass} hover:shadow-md`}
            placeholder='•'
          />
        ))}
      </div>

      {validationError && (
        <div className='text-center'>
          <div className='inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm'>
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
          </div>
        </div>
      )}

      {isSuccess && (
        <div className='text-center'>
          <div className='inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm'>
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
                d='M5 13l4 4L19 7'
              />
            </svg>
            کد تأیید شد
          </div>
        </div>
      )}

      {isError && (
        <div className='text-center'>
          <div className='inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm'>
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
                d='M6 18L18 6M6 6l12 12'
              />
            </svg>
            کد نامعتبر است
          </div>
        </div>
      )}
    </div>
  );
};
