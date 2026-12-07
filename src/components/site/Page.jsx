import React from 'react';

// Wrapper for inner pages. `isolate` lets the PageHeader drip hang behind the
// page's content, and overflow-x-clip stops it creating sideways scrolling.
const Page = ({ children }) => (
  <div className='relative isolate overflow-x-clip pb-10 md:pb-14'>{children}</div>
);

export default Page;
