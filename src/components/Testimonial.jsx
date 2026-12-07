import React from 'react';

import { useContent } from '../data/ContentContext';

// What customers say. Static cards: nothing to click or wait for.
const Testimonial = () => {
  const {
    home: { testimonials, testimonialsHeading },
  } = useContent();
  if (!testimonials.length) return null;
  return (
    <section className='mx-auto max-w-6xl px-4 py-10 md:py-14'>
      <h2 className='mb-6 mt-0 text-center font-heading text-3xl font-semibold md:text-4xl'>
        {testimonialsHeading}
      </h2>
      <div className='grid gap-5 md:grid-cols-3'>
        {testimonials.map((t) => (
          <figure
            key={`${t.headline}-${t.author}`}
            className='m-0 flex flex-col rounded-2xl border border-border bg-card p-6'>
            <p className='m-0 font-heading text-xl font-semibold'>{t.headline}</p>
            <blockquote className='m-0 mt-3 flex-1 text-muted-foreground'>
              {t.quote}
            </blockquote>
            {t.author ? (
              <figcaption className='mt-4 text-sm font-medium text-foreground'>
                {t.author}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    </section>
  );
};

export default Testimonial;
