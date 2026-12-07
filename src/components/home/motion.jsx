import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Fades and slides its children in the first time they scroll into view.
export const Reveal = ({ as: Tag = 'div', from = 'up', delay = 0, className, children, ...rest }) => {
  const ref = useRef(null);
  const [shown, setShown] = useState(
    () => typeof IntersectionObserver === 'undefined' || prefersReducedMotion()
  );
  useEffect(() => {
    if (shown || !ref.current) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [shown]);
  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn('reveal', from === 'left' && 'reveal-left', from === 'right' && 'reveal-right', shown && 'in', className)}
      {...rest}>
      {children}
    </Tag>
  );
};

// Endless sideways scroll. Pauses on hover; people who prefer less motion get
// a normal swipeable row instead.
export const Marquee = ({ children, reverse = false, duration = 40, className }) => (
  <div className={cn('marquee overflow-hidden', className)}>
    <div
      className='marquee-track flex w-max'
      style={{ '--dur': `${duration}s`, animationDirection: reverse ? 'reverse' : 'normal' }}>
      <div className='flex shrink-0 items-center'>{children}</div>
      <div className='flex shrink-0 items-center' aria-hidden='true'>
        {children}
      </div>
    </div>
  </div>
);

const target = (link) => `/${(link || '').replace(/^\//, '')}`;

// Photo carousel for the hero: slow zoom, cross-fade, arrows, dots, caption.
export const SlideCarousel = ({ slides, className }) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  useEffect(() => {
    if (count < 2 || paused || prefersReducedMotion()) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 5500);
    return () => clearInterval(id);
  }, [count, paused]);
  if (!count) return null;
  const go = (n) => setIndex((n + count) % count);
  const slide = slides[index % count];
  return (
    <div
      className={cn('relative isolate overflow-hidden rounded-[2.5rem] bg-brownie shadow-2xl ring-1 ring-creamy/20', className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}>
      {slides.map((s, i) => (
        <img
          key={s.imageUrl}
          data-hero-slide
          src={s.imageUrl}
          alt=''
          loading={i === 0 ? 'eager' : 'lazy'}
          className={cn(
            'kenburns absolute inset-0 size-full object-cover transition-opacity duration-1000',
            i === index ? 'opacity-100' : 'opacity-0'
          )}
        />
      ))}
      <div className='absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-brownie/90 to-transparent' />
      <div className='absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-creamy'>
        <div className='min-w-0'>
          <p className='m-0 truncate font-heading text-xl font-semibold'>{slide.heading}</p>
          {slide.buttonText ? (
            <Link to={target(slide.buttonLink)} className='text-sm font-medium text-creamy underline underline-offset-4'>
              {slide.buttonText}
            </Link>
          ) : null}
        </div>
        {count > 1 ? (
          <div className='flex shrink-0 items-center gap-1'>
            <button type='button' aria-label='Previous slide' onClick={() => go(index - 1)} className='flex size-9 items-center justify-center rounded-full bg-creamy/20 text-creamy backdrop-blur hover:bg-creamy/35'>
              <ChevronLeft className='size-5' />
            </button>
            {slides.map((s, i) => (
              <button key={s.imageUrl} type='button' aria-label={`Show slide ${i + 1}: ${s.heading}`} aria-current={i === index} onClick={() => setIndex(i)} className='flex size-5 items-center justify-center'>
                <span className={cn('block h-1.5 rounded-full transition-all', i === index ? 'w-6 bg-creamy' : 'w-2 bg-creamy/50')} />
              </button>
            ))}
            <button type='button' aria-label='Next slide' onClick={() => go(index + 1)} className='flex size-9 items-center justify-center rounded-full bg-creamy/20 text-creamy backdrop-blur hover:bg-creamy/35'>
              <ChevronRight className='size-5' />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};
