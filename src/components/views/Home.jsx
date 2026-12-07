import React from 'react';

import Hero from '../site/Hero';
import Featured from '../Featured';
import CTA from '../Cta';
import Testimonial from '../Testimonial';
import { useScrollTop } from '@/lib/useScrollTop';

const Home = () => {
  useScrollTop();
  return (
    <div>
      <title>Sam's Sweets & Treats</title>
      <Hero />
      <Featured />
      <CTA />
      <Testimonial />
    </div>
  );
};

export default Home;
