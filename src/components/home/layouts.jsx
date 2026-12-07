import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useContent } from '../../data/ContentContext';
import Testimonial from '../Testimonial';
import CTA from '../Cta';
import Hero from '../site/Hero';
import Featured from '../Featured';

const target = (link) => `/${(link || '').replace(/^\//, '')}`;

const useHome = () => {
  const { home, menu, settings } = useContent();
  const slides = home.heroSlides || [];
  const first = slides[0] || {};
  return {
    home,
    settings,
    slides,
    first,
    featured: menu.filter((m) => m.isFeatured),
    stories: home.ctaBlocks || [],
    heading: home.heroHeading || first.heading || settings.businessName,
    tagline: home.heroTagline || '',
    featuredHeading: home.featuredHeading || '',
  };
};

const OrderButton = ({ className }) => {
  const { settings } = useContent();
  return (
    <Button asChild className={cn('h-12 px-7 text-base', className)}>
      <Link to='/order'>{settings.orderButtonLabel}</Link>
    </Button>
  );
};

const SlideLink = ({ slide, className }) =>
  slide && slide.buttonText ? (
    <Button asChild variant='outline' className={cn('h-12 border-input px-7 text-base', className)}>
      <Link to={target(slide.buttonLink)}>{slide.buttonText}</Link>
    </Button>
  ) : null;

const Drip = ({ className }) => (
  <img
    src={`${process.env.PUBLIC_URL}/assets/drip.svg`}
    alt=''
    aria-hidden='true'
    className={cn('pointer-events-none absolute select-none', className)}
  />
);

/* ---------- 1. Collage: headline left, three arched photos right ---------- */
export const Collage = () => {
  const { slides, first, heading, tagline, featured, featuredHeading } = useHome();
  const photos = slides.slice(0, 3);
  return (
    <>
      <section className='relative isolate overflow-x-clip'>
        <Drip className='-top-2 right-0 z-10 w-[560px] max-w-none sm:w-[820px] lg:w-[1000px]' />
        <div className='mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-12 md:grid-cols-[1.1fr_1fr] md:pb-20 md:pt-16'>
          <div>
            <h1 className='m-0 font-script text-6xl font-normal leading-[1.02] md:text-8xl'>
              {heading}
            </h1>
            {tagline ? (
              <p className='mb-0 mt-5 max-w-md text-lg text-muted-foreground'>{tagline}</p>
            ) : null}
            <div className='mt-8 flex flex-wrap gap-3'>
              <OrderButton />
              <SlideLink slide={first} />
            </div>
          </div>
          <div className='grid grid-cols-3 items-end gap-3 md:gap-4' aria-hidden='true'>
            {photos.map((s, i) => (
              <img
                key={s.imageUrl}
                src={s.imageUrl}
                alt=''
                className={cn(
                  'w-full rounded-t-full object-cover shadow-lg',
                  i === 1 ? 'aspect-[3/5]' : 'aspect-[3/4]',
                  i === 2 && 'translate-y-6'
                )}
              />
            ))}
          </div>
        </div>
      </section>
      {featured.length ? (
        <section className='mx-auto max-w-6xl px-4 pb-4'>
          {featuredHeading ? (
            <h2 className='mb-6 mt-0 font-heading text-3xl font-semibold md:text-4xl'>
              {featuredHeading}
            </h2>
          ) : null}
          <div className='flex snap-x gap-4 overflow-x-auto pb-4'>
            {featured.map((item) => (
              <Link
                key={item.title}
                to='/order'
                className='group relative aspect-[4/5] w-64 shrink-0 snap-start overflow-hidden rounded-3xl bg-card text-creamy no-underline shadow-md md:w-72'>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt='' className='size-full object-cover transition-transform duration-500 group-hover:scale-105' />
                ) : null}
                <span className='absolute inset-x-0 bottom-0 bg-gradient-to-t from-brownie/90 to-transparent p-4 pt-12 font-heading text-lg font-semibold'>
                  {item.title}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      <CTA />
      <Testimonial />
    </>
  );
};

/* ---------- 2. Cinematic: full-screen photo, drip across the top ---------- */
export const Cinematic = () => {
  const { slides, first, heading, tagline, featured, featuredHeading } = useHome();
  return (
    <>
      <section className='relative isolate flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden bg-brownie text-center text-creamy'>
        {first.imageUrl ? (
          <img src={first.imageUrl} alt='' className='absolute inset-0 -z-20 size-full object-cover' />
        ) : null}
        <div className='absolute inset-0 -z-10 bg-brownie/70' />
        <Drip className='left-1/2 top-0 z-0 w-[900px] max-w-none -translate-x-1/2 sm:w-[1300px]' />
        <div className='relative z-10 mx-auto max-w-3xl px-4 py-24'>
          <h1 className='m-0 font-script text-6xl font-normal leading-[1.02] md:text-9xl'>{heading}</h1>
          {tagline ? <p className='mx-auto mb-0 mt-5 max-w-xl text-xl'>{tagline}</p> : null}
          <div className='mt-9 flex flex-wrap justify-center gap-3'>
            <OrderButton />
            <SlideLink slide={first} className='border-creamy bg-transparent text-creamy hover:bg-creamy/15 hover:text-creamy' />
          </div>
        </div>
      </section>
      {featured.length ? (
        <section className='bg-brownie py-14 text-creamy'>
          <div className='mx-auto max-w-6xl px-4 text-center'>
            {featuredHeading ? (
              <h2 className='mb-10 mt-0 font-heading text-3xl font-semibold md:text-4xl'>{featuredHeading}</h2>
            ) : null}
            <div className='flex flex-wrap justify-center gap-8'>
              {featured.map((item) => (
                <Link key={item.title} to='/order' className='group flex w-44 flex-col items-center text-creamy no-underline md:w-52'>
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt='' className='size-40 rounded-full object-cover ring-4 ring-primary transition-transform group-hover:scale-105 md:size-48' />
                  ) : null}
                  <span className='mt-4 font-heading text-lg font-semibold'>{item.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <div className='grid grid-cols-3 md:grid-cols-6' aria-hidden='true'>
        {slides.concat(slides).slice(0, 6).map((s, i) => (
          <img key={`${s.imageUrl}-${i}`} src={s.imageUrl} alt='' className='aspect-square size-full object-cover' />
        ))}
      </div>
      <CTA />
      <Testimonial />
    </>
  );
};

/* ---------- 3. Menu-first: short banner, big product cards, quick links ---------- */
export const MenuFirst = () => {
  const { settings, home } = useContent();
  const { first, heading, tagline, featured, featuredHeading } = useHome();
  const links = [
    { to: '/full-menu', label: settings.navMenuLabel },
    { to: '/gallery', label: settings.navGalleryLabel },
    { to: '/meet-sam', label: settings.navMeetLabel },
    { to: '/contact', label: settings.navContactLabel },
  ];
  return (
    <>
      <section className='bg-primary text-primary-foreground'>
        <div className='mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 md:flex-row md:items-center md:py-14'>
          <div>
            <h1 className='m-0 font-script text-5xl font-normal leading-tight md:text-7xl'>{heading}</h1>
            {tagline ? <p className='mb-0 mt-2 text-lg'>{tagline}</p> : null}
          </div>
          <Button asChild className='h-12 bg-brownie px-7 text-base text-creamy hover:bg-brownie/90'>
            <Link to='/order'>{settings.orderButtonLabel}</Link>
          </Button>
        </div>
      </section>
      <section className='mx-auto max-w-6xl px-4 py-12 md:py-16'>
        {featuredHeading ? (
          <h2 className='mb-8 mt-0 font-heading text-3xl font-semibold md:text-4xl'>{featuredHeading}</h2>
        ) : null}
        <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-3'>
          {featured.map((item) => (
            <Link key={item.title} to='/order' className='group relative block aspect-square overflow-hidden rounded-[2rem] bg-card text-creamy no-underline shadow-md'>
              {item.imageUrl ? (
                <img src={item.imageUrl} alt='' className='size-full object-cover transition-transform duration-500 group-hover:scale-105' />
              ) : null}
              <span className='absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-brownie/90 to-transparent p-5 pt-16'>
                <span className='font-heading text-xl font-semibold'>{item.title}</span>
                <span className='rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground'>{settings.orderButtonLabel}</span>
              </span>
            </Link>
          ))}
        </div>
        <ul className='m-0 mt-10 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-4'>
          {links.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className='flex h-16 items-center justify-center rounded-2xl border border-border bg-card font-heading text-lg font-semibold text-foreground no-underline transition-colors hover:bg-muted'>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {home.heroSlides?.length ? <Hero /> : null}
      <CTA />
      <Testimonial />
    </>
  );
};

/* ---------- 4. Storybook: arch photo, ticker of treats, pink testimonials ---------- */
export const Storybook = () => {
  const { first, heading, tagline, featured, stories, home } = useHome();
  const ticker = featured.map((f) => f.title);
  return (
    <>
      <section className='relative isolate overflow-x-clip bg-muted/60'>
        <div className='mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-20'>
          <div className='md:pr-6'>
            <h1 className='m-0 font-script text-6xl font-normal leading-[1.02] md:text-8xl'>{heading}</h1>
            {tagline ? <p className='mb-0 mt-5 text-lg text-muted-foreground'>{tagline}</p> : null}
            <div className='mt-8 flex flex-wrap gap-3'>
              <OrderButton />
              <SlideLink slide={first} />
            </div>
          </div>
          {first.imageUrl ? (
            <div className='relative mx-auto w-full max-w-md'>
              <div className='absolute -inset-3 rotate-3 rounded-t-full bg-primary' aria-hidden='true' />
              <img src={first.imageUrl} alt='' className='relative aspect-[4/5] w-full rounded-t-full object-cover shadow-xl' />
            </div>
          ) : null}
        </div>
      </section>
      {ticker.length ? (
        <div className='overflow-hidden bg-brownie py-3 text-creamy' aria-hidden='true'>
          <p className='m-0 flex flex-wrap justify-center gap-x-8 gap-y-1 px-4 font-heading text-lg uppercase tracking-widest'>
            {ticker.map((t) => (
              <span key={t}>{t}<span className='ml-8 text-primary'>✦</span></span>
            ))}
          </p>
        </div>
      ) : null}
      <section className='mx-auto flex max-w-6xl flex-col gap-16 px-4 py-14 md:py-20'>
        {stories.map((item, i) => (
          <div key={item.heading} className='grid items-center gap-8 md:grid-cols-2 md:gap-14'>
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.imageAlt || ''} loading='lazy'
                className={cn('aspect-[4/5] w-full max-w-sm rounded-t-full object-cover shadow-lg', i % 2 ? 'md:order-2 md:justify-self-end' : '')} />
            ) : null}
            <div>
              <h2 className='m-0 font-heading text-3xl font-semibold md:text-5xl'>{item.heading}</h2>
              <p className='mb-5 mt-4 whitespace-pre-line text-lg leading-relaxed text-muted-foreground'>{item.message}</p>
              {item.linkText ? (
                <Link to={`/${item.linkTarget || 'order'}`} className='font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4'>
                  {item.linkText}
                </Link>
              ) : null}
            </div>
          </div>
        ))}
      </section>
      <div className='bg-primary text-primary-foreground'>
        <Testimonial />
      </div>
    </>
  );
};

export const LAYOUTS = [
  { id: 'collage', label: 'Collage', Component: Collage },
  { id: 'cinematic', label: 'Cinematic', Component: Cinematic },
  { id: 'menu-first', label: 'Menu first', Component: MenuFirst },
  { id: 'storybook', label: 'Storybook', Component: Storybook },
];
