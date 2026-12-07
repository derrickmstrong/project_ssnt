import React, { useEffect } from 'react';

import Hero from '../Hero';
import Featured from '../Featured';
import CTA from '../Cta';
import Testimonial from '../Testimonial';

const Home = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    return () => {};
  }, []);
  return (
    <div className='mb-5'>
      <title>Sam's Sweet and Treats</title>
      <Hero />
      <div className='container marketing'>
        <Featured />
        <CTA />
        <Testimonial />
      </div>
    </div>
  );
};

export default Home;
