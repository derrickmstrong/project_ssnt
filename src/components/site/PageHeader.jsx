import React from 'react';

// Title band for inner pages, with the chocolate-drip decoration.
const PageHeader = ({ title, children }) => (
  <div className='relative overflow-hidden'>
    <img
      src={`${process.env.PUBLIC_URL}/assets/drip.svg`}
      alt=''
      aria-hidden='true'
      className='pointer-events-none absolute right-0 top-0 w-36 select-none sm:w-52 md:w-72'
    />
    <div className='relative mx-auto max-w-6xl px-4 pb-4 pt-12 md:pt-16'>
      <h1 className='m-0 font-script text-6xl font-normal leading-tight text-foreground md:text-7xl'>
        {title}
      </h1>
      {children}
    </div>
  </div>
);

export default PageHeader;
