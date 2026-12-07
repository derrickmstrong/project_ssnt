import React from 'react';

import { useContent } from '../data/ContentContext';
import { Marquee, Reveal } from './home/motion';

// What customers say: a slow, endless scroll of quote cards (pauses on hover).
const Testimonial = ({ dark = false }) => {
  const {
    home: { testimonials, testimonialsHeading },
  } = useContent();
  if (!testimonials.length) return null;
  // Repeat short lists so the loop always fills a wide screen.
  const cards = testimonials.length < 6 ? [...testimonials, ...testimonials] : testimonials;
  return (
    <section className='overflow-hidden py-10 md:py-14'>
      <Reveal>
        <h2 className={`mb-8 mt-0 px-4 text-center font-heading text-3xl font-semibold md:text-4xl ${dark ? 'text-creamy' : ''}`}>
          {testimonialsHeading}
        </h2>
      </Reveal>
      <Marquee duration={cards.length * 9} className='py-2'>
        {cards.map((t, i) => (
          <figure
            key={`${t.headline}-${t.author}-${i}`}
            className='m-0 mr-5 flex w-72 shrink-0 flex-col rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm md:w-80'>
            <p className='m-0 font-heading text-xl font-semibold'>{t.headline}</p>
            <blockquote className='m-0 mt-3 flex-1 text-muted-foreground'>{t.quote}</blockquote>
            {t.author ? (
              <figcaption className='mt-4 text-sm font-medium text-foreground'>{t.author}</figcaption>
            ) : null}
          </figure>
        ))}
      </Marquee>
    </section>
  );
};

export default Testimonial;
