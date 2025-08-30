import { useGetTerms } from '../hooks/legal';

const Terms: React.FC = () => {
  const { data, isLoading } = useGetTerms();

  if (isLoading)
    return (
      <div className='min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center'>
        <div className='text-center'>
          <div className='inline-block p-4 bg-blue-100 rounded-full mb-4 animate-pulse'>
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
                d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
              />
            </svg>
          </div>
          <p className='text-lg text-gray-600'>در حال بارگذاری...</p>
        </div>
      </div>
    );

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-4xl mx-auto'>
        <div className='text-center mb-8'>
          <div className='inline-block p-4 bg-blue-100 rounded-full mb-4'>
            <svg
              className='w-10 h-10 text-blue-600'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
              />
            </svg>
          </div>
          <h1 className='text-4xl font-bold text-gray-900 mb-2'>
            شرایط و قوانین
          </h1>
          <p className='text-gray-600'>لطفاً این شرایط را با دقت مطالعه کنید</p>
        </div>

        <div className='bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8'>
          <div className='flex items-center justify-between mb-6 p-4 bg-blue-50 rounded-xl'>
            <div className='flex items-center gap-3'>
              <svg
                className='w-6 h-6 text-blue-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
              <span className='text-sm font-medium text-blue-800'>
                نسخه: {data?.data?.version || 'N/A'}
              </span>
            </div>
            <div className='text-xs text-gray-500'>آخرین بروزرسانی</div>
          </div>

          <div className='prose prose-lg mx-auto text-right leading-relaxed'>
            <div className='bg-gray-50 p-6 rounded-xl border-2 border-gray-200'>
              <p className='text-gray-700 text-lg'>
                {data?.data?.text || 'No terms available'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;
