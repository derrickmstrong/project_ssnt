import React from 'react';

// Title band for inner pages. The big chocolate drip hangs from the top right
// and runs behind the content below it (the page wrapper in Page.jsx gives it
// somewhere to sit).
const PageHeader = ({ title, children, dripBehind = false, noDrip = false }) => (
  <div className='relative'>
    {noDrip ? null : <img
      src={`${process.env.PUBLIC_URL}/assets/drip.svg`}
      alt=''
      aria-hidden='true'
      className={`pointer-events-none absolute right-0 top-0 ${dripBehind ? '-z-10' : 'z-20'} w-[560px] max-w-none select-none sm:w-[820px] lg:w-[1150px] xl:w-[1350px]`}
    />}
    <div className='mx-auto max-w-6xl px-4 pb-6 pt-10 md:pb-8 md:pt-14'>
      <h1 className='m-0 font-script text-6xl font-normal leading-tight text-foreground md:text-8xl'>
        {title}
      </h1>
      {children}
    </div>
  </div>
);

export default PageHeader;
