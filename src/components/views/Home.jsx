import React from 'react';

import Hero from '../site/Hero';
import Featured from '../Featured';
import CTA from '../Cta';
import Testimonial from '../Testimonial';
import { useScrollTop } from '@/lib/useScrollTop';
import { useContent } from '../../data/ContentContext';

const Home = () => {
  const { settings } = useContent();
  useScrollTop();
  return (
    <div>
      <title>{settings.businessName}</title>
      <Hero />
      <Featured />
      <CTA />
      <Testimonial />
    </div>
  );
};

export default Home;
