import React from 'react';

const NotFound: React.FC = () => {
  return (
    <div className='page-container'>
      <div className='not-found-content'>
        <div className='error-code'>۴۰۴</div>
        <h1>صفحه مورد نظر یافت نشد</h1>
        <p>متأسفانه صفحه‌ای که به دنبال آن هستید وجود ندارد.</p>
        <div className='error-actions'>
          <button 
            onClick={() => window.history.back()}
            className='back-button'
          >
            بازگشت به صفحه قبل
          </button>
          <button 
            onClick={() => window.location.href = '/'}
            className='home-button'
          >
            صفحه اصلی
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
