import React from 'react';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';
import { useContent } from '../data/ContentContext';

// Story sections. They alternate: photo on the right, then on the left.
const CTA = () => {
  const {
    home: { ctaBlocks },
  } = useContent();
  return (
    <div className='flex flex-col gap-16 py-6 md:gap-24 md:py-10'>
      {ctaBlocks.map((item, index) => {
        const flip = index % 2 === 1;
        return (
          <section
            key={item.heading}
            className='grid items-center gap-8 md:grid-cols-2 md:gap-16'>
            <div className={cn(flip && 'md:order-2')}>
              <h2 className='m-0 font-heading text-3xl font-semibold leading-tight md:text-4xl'>
                {item.heading}
              </h2>
              <p className='mb-5 mt-4 whitespace-pre-line text-lg leading-relaxed text-muted-foreground'>
                {item.message}
              </p>
              {item.linkText ? (
                <Link
                  to={`/${item.linkTarget || 'order'}`}
                  className='font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4'>
                  {item.linkText}
                </Link>
              ) : null}
            </div>
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.imageAlt || ''}
                loading='lazy'
                className={cn(
                  'mx-auto aspect-square w-full max-w-sm rounded-[2.5rem] object-cover shadow-lg',
                  flip && 'md:order-1'
                )}
              />
            ) : null}
          </section>
        );
      })}
    </div>
  );
};

export default CTA;
