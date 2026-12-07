import React from 'react';

import { useScrollTop } from '@/lib/useScrollTop';
import { useContent } from '../../data/ContentContext';
import { Cinematic } from '../home/layouts';

const Home = () => {
  const { settings } = useContent();
  useScrollTop();
  return (
    <div>
      <title>{settings.businessName}</title>
      <Cinematic />
    </div>
  );
};

export default Home;
