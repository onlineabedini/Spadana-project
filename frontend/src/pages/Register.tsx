import { useState } from 'react';
import { RegisterForm } from '../components/RegisterForm';
import { VerificationModal } from '../components/VerificationModal';
import { validateIdentifier } from '../utils/validation';

const Register: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [verificationType, setVerificationType] = useState<'sms' | 'email'>(
    'email'
  );
  const [identifierError, setIdentifierError] = useState<string>('');

  // Handle OTP sent event from RegisterForm
  const handleOtpSent = (id: string, tp: 'sms' | 'email') => {
    // Validate identifier before opening modal
    const validation = validateIdentifier(id);
    if (!validation.isValid) {
      setIdentifierError(validation.error || 'شناسه نامعتبر است');
      return;
    }
    
    setIdentifierError('');
    setIdentifier(id);
    setVerificationType(tp);
    setShowModal(true);
  };

  // Handle verification completion and close modal
  const handleVerificationComplete = () => {
    // Always close modal after any successful verification
    setShowModal(false);
  };

  return (
    <>
      <div className='min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8'>
        <div className='sm:mx-auto sm:w-full sm:max-w-6xl'>
          <div className='text-center mb-8'>
            <div className='inline-block p-3 bg-blue-100 rounded-full mb-4'>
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
                  d='M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z'
                />
              </svg>
            </div>
            <h1 className='text-4xl font-extrabold text-gray-900 mb-2'>
              ثبت‌نام
            </h1>
            <p className='text-gray-600'>حساب کاربری جدید ایجاد کنید</p>
          </div>
          
          {identifierError && (
            <div className='mb-6 text-center'>
              <div className='inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-800 rounded-full'>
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
                {identifierError}
              </div>
            </div>
          )}
          
          <RegisterForm onOtpSent={handleOtpSent} />
        </div>
        <VerificationModal
          isOpen={showModal}
          identifier={identifier}
          type={verificationType}
          onClose={() => setShowModal(false)}
          onVerificationComplete={handleVerificationComplete}
        />
      </div>
    </>
  );
};

export default Register;
