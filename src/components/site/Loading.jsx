import React from 'react';

// Shown only on a first visit, until content (or the offline fallback) arrives.
const Loading = () => (
  <div className='flex min-h-screen items-center justify-center'>
    <div
      role='status'
      className='size-10 animate-spin rounded-full border-4 border-primary border-t-transparent'>
      <span className='sr-only'>Loading...</span>
    </div>
  </div>
);

export default Loading;
