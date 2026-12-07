import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { useContent } from '../data/ContentContext';

// The three (or so) featured treats under the hero.
const Featured = () => {
  const { menu } = useContent();
  const featured = menu.filter((item) => item.isFeatured);
  if (!featured.length) return null;
  return (
    <section className='grid gap-10 py-14 sm:grid-cols-2 md:py-20 lg:grid-cols-3'>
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
          <h2 className='mb-4 mt-5 font-heading text-xl font-semibold tracking-wide'>
            {item.title.toUpperCase()}
          </h2>
          <Button asChild className='h-10 px-6'>
            <Link to='/order'>Order Now</Link>
          </Button>
        </div>
      ))}
    </section>
  );
};

export default Featured;
