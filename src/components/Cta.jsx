import React from 'react';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';
import { useContent } from '../data/ContentContext';

// Story sections on a tinted band. They alternate: photo right, then left, and
// the photo hugs the edge of the content column so everything lines up.
const CTA = () => {
  const {
    home: { ctaBlocks },
  } = useContent();
  if (!ctaBlocks.length) return null;
  return (
    <div className='bg-muted/60'>
      <div className='mx-auto flex max-w-6xl flex-col gap-12 px-4 py-12 md:gap-16 md:py-16'>
        {ctaBlocks.map((item, index) => {
          const flip = index % 2 === 1;
          return (
            <section
              key={item.heading}
              className='grid items-center gap-8 md:grid-cols-2 md:gap-14'>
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
                    'aspect-square w-full max-w-sm rounded-[2.5rem] bg-card object-cover shadow-lg',
                    flip
                      ? 'md:order-1 md:justify-self-start'
                      : 'md:justify-self-end'
                  )}
                />
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default CTA;
