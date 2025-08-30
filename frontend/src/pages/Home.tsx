const Home: React.FC = () => {
  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'>
      {/* Hero Section */}
      <div className='container mx-auto px-4 py-20'>
        <div className='text-center mb-20'>
          <div className='mb-8'>
            <div className='inline-block p-4 bg-blue-100 rounded-full mb-6'>
              <svg
                className='w-12 h-12 text-blue-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M13 10V3L4 14h7v7l9-11h-7z'
                />
              </svg>
            </div>
            <h1 className='text-6xl font-bold text-gray-900 mb-6 leading-tight'>
              به اپلیکیشن ما
              <span className='block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600'>
                خوش آمدید
              </span>
            </h1>
            <p className='text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed'>
              تجربه‌ای متفاوت و کاربردی با امکانات پیشرفته و رابط کاربری مدرن
            </p>
          </div>

          {/* Navigation Buttons */}
          <div className='flex flex-col sm:flex-row gap-6 justify-center mb-16'>
            <a
              href='/register'
              className='group bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-10 rounded-xl transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:scale-105 hover:-translate-y-1'
            >
              <span className='flex items-center justify-center gap-2'>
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
                ثبت‌نام کنید
              </span>
            </a>
            <a
              href='/login'
              className='group bg-white hover:bg-gray-50 text-gray-800 font-semibold py-4 px-10 rounded-xl border-2 border-gray-200 hover:border-blue-300 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 hover:-translate-y-1'
            >
              <span className='flex items-center justify-center gap-2'>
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
                    d='M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1'
                  />
                </svg>
                ورود به حساب
              </span>
            </a>
          </div>
        </div>

        {/* Features Section */}
        <div className='grid md:grid-cols-3 gap-8 mb-20'>
          <div className='text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2'>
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
                  d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
            </div>
            <h3 className='text-xl font-semibold text-gray-900 mb-2'>
              امنیت بالا
            </h3>
            <p className='text-gray-600'>
              محافظت کامل از اطلاعات شما با آخرین تکنولوژی‌های امنیتی
            </p>
          </div>

          <div className='text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2'>
            <div className='inline-block p-3 bg-purple-100 rounded-full mb-4'>
              <svg
                className='w-8 h-8 text-purple-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M13 10V3L4 14h7v7l9-11h-7z'
                />
              </svg>
            </div>
            <h3 className='text-xl font-semibold text-gray-900 mb-2'>
              عملکرد سریع
            </h3>
            <p className='text-gray-600'>
              تجربه‌ای روان و سریع با بهینه‌سازی‌های پیشرفته
            </p>
          </div>

          <div className='text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2'>
            <div className='inline-block p-3 bg-indigo-100 rounded-full mb-4'>
              <svg
                className='w-8 h-8 text-indigo-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z'
                />
              </svg>
            </div>
            <h3 className='text-xl font-semibold text-gray-900 mb-2'>
              طراحی زیبا
            </h3>
            <p className='text-gray-600'>
              رابط کاربری مدرن و جذاب برای تجربه‌ای لذت‌بخش
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className='text-center bg-gradient-to-r from-white to-blue-50 p-12 rounded-3xl shadow-2xl border border-white/20'>
          <h2 className='text-4xl font-bold text-gray-900 mb-6'>
            آماده شروع هستید؟
          </h2>
          <p className='text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed'>
            همین حالا ثبت‌نام کنید و از امکانات پیشرفته اپلیکیشن استفاده کنید
          </p>
          <a
            href='/register'
            className='group inline-block bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-12 rounded-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 shadow-xl hover:shadow-2xl'
          >
            <span className='flex items-center justify-center gap-3'>
              <svg
                className='w-6 h-6 group-hover:animate-bounce'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M13 7l5 5m0 0l-5 5m5-5H6'
                />
              </svg>
              شروع کنید
            </span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Home;
