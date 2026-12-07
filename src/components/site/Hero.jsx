import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useContent } from '../../data/ContentContext';

const ROTATE_MS = 7000;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const target = (link) => `/${(link || '').replace(/^\//, '')}`;

// Full-bleed photo hero. The slides come from Sanity; they cross-fade slowly,
// stop on hover/focus, and don't move at all for people who prefer less motion.
const Hero = () => {
  const {
    home: { heroSlides },
    settings,
  } = useContent();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = heroSlides.length;

  useEffect(() => {
    if (count < 2 || paused || prefersReducedMotion()) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), ROTATE_MS);
    return () => clearInterval(id);
  }, [count, paused]);

  const slide = heroSlides[index % count] || heroSlides[0];
  if (!slide) return null;

  return (
    <section
      aria-label='Featured'
      className='relative isolate flex min-h-[min(68svh,38rem)] items-end overflow-hidden bg-brownie text-creamy md:min-h-[min(76svh,44rem)]'
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}>
      {heroSlides.map((s, i) => (
        <img
          key={s.imageUrl}
          data-hero-slide
          src={s.imageUrl}
          alt=''
          loading={i === 0 ? 'eager' : 'lazy'}
          className={cn(
            'absolute inset-0 -z-20 size-full object-cover transition-opacity duration-1000 motion-reduce:transition-none',
            i === index ? 'opacity-100' : 'opacity-0'
          )}
        />
      ))}
      <div className='absolute inset-0 -z-10 bg-gradient-to-t from-brownie/90 via-brownie/75 via-45% to-brownie/5' />

      <div className='mx-auto w-full max-w-6xl px-4 pb-14 pt-32 md:pb-20'>
        <h1 className='m-0 max-w-2xl font-script text-5xl font-normal leading-[1.05] text-creamy drop-shadow-sm md:text-7xl'>
          {slide.heading}
        </h1>
        <div className='mt-7 flex flex-wrap items-center gap-3'>
          <Button asChild className='h-12 px-7 text-base'>
            <Link to='/order'>{settings.orderButtonLabel}</Link>
          </Button>
          {slide.buttonText ? (
            <Button
              asChild
              variant='outline'
              className='h-12 border-creamy bg-transparent px-7 text-base text-creamy hover:bg-creamy/15 hover:text-creamy'>
              <Link to={target(slide.buttonLink)}>{slide.buttonText}</Link>
            </Button>
          ) : null}
        </div>

        {count > 1 ? (
          <div className='mt-8 flex items-center' role='group' aria-label='Choose slide'>
            {heroSlides.map((s, i) => (
              <button
                key={s.imageUrl}
                type='button'
                aria-label={`Show slide ${i + 1}: ${s.heading}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className='group flex size-8 items-center justify-center'>
                <span
                  className={cn(
                    'block h-1.5 rounded-full transition-all',
                    i === index
                      ? 'w-8 bg-creamy'
                      : 'w-4 bg-creamy/50 group-hover:bg-creamy/80'
                  )}
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default Hero;
