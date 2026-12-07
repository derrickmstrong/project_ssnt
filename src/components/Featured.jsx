import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { useContent } from '../data/ContentContext';

// The three (or so) featured treats under the hero.
const Featured = () => {
  const { menu, settings } = useContent();
  const featured = menu.filter((item) => item.isFeatured);
  if (!featured.length) return null;
  return (
    <section className='mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 md:py-14 lg:grid-cols-3'>
      {featured.map((item) => (
        <div key={item.title} className='flex flex-col items-center text-center'>
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              width='200'
              height='200'
              alt=''
              loading='lazy'
              className='size-44 rounded-full object-cover shadow-md ring-4 ring-card md:size-52'
            />
          ) : null}
          <h2 className='mb-3 mt-4 font-heading text-xl font-semibold tracking-wide'>
            {item.title.toUpperCase()}
          </h2>
          <Button asChild className='h-10 px-6'>
            <Link to='/order'>{settings.orderButtonLabel}</Link>
          </Button>
        </div>
      ))}
    </section>
  );
};

export default Featured;
