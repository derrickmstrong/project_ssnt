import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useContent } from '../../data/ContentContext';
import Testimonial from '../Testimonial';
import { Marquee, Reveal, SlideCarousel } from './motion';

const link = (to) => `/${(to || '').replace(/^\//, '')}`;

const useHome = () => {
  const { home, menu, settings, gallery, contact } = useContent();
  const slides = home.heroSlides || [];
  const first = slides[0] || {};
  const featured = menu.filter((m) => m.isFeatured);
  return {
    home, settings, contact, slides, first, featured,
    stories: home.ctaBlocks || [],
    photos: (gallery || []).map((g) => g.medium || g.thumbnail).filter(Boolean),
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
      <Link to={link(slide.buttonLink)}>{slide.buttonText}</Link>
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

// Pink call-to-action band closing the page; wording is the Contact page's order card.
const OrderBand = () => {
  const { contact } = useHome();
  return (
    <section className='bg-primary text-primary-foreground'>
      <Reveal className='mx-auto flex max-w-4xl flex-col items-center gap-5 px-4 py-14 text-center md:py-20'>
        <h2 className='m-0 font-script text-5xl font-normal leading-tight md:text-7xl'>{contact.orderCardHeading}</h2>
        <p className='m-0 max-w-xl whitespace-pre-line text-lg'>{contact.orderCardBody}</p>
        <Button asChild className='h-12 bg-brownie px-8 text-base text-creamy hover:bg-brownie/90'>
          <Link to='/order'>{contact.orderCardButton}</Link>
        </Button>
      </Reveal>
    </section>
  );
};

const TitleTicker = ({ titles, className, itemClass }) =>
  titles.length ? (
    <Marquee duration={titles.length * 8} className={className}>
      {titles.concat(titles).map((t, i) => (
        <span key={`${t}-${i}`} className={cn('mr-8 flex items-center gap-8 whitespace-nowrap', itemClass)}>
          {t}
          <span aria-hidden='true'>✦</span>
        </span>
      ))}
    </Marquee>
  ) : null;

const StoryLink = ({ item }) =>
  item.linkText ? (
    <Link to={link(item.linkTarget || 'order')} className='font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4'>
      {item.linkText}
    </Link>
  ) : null;

// Big alternating story panels that slide in from the sides.
const StoryPanels = () => {
  const { stories } = useHome();
  return (
    <>
      {stories.map((item, i) => {
        const flip = i % 2 === 1;
        return (
          <section key={item.heading} className={cn('overflow-hidden py-14 md:py-24', i % 2 === 0 ? 'bg-muted/60' : 'bg-background')}>
            <div className='mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2 md:gap-16'>
              <Reveal from={flip ? 'left' : 'right'} className={cn(flip && 'md:order-2')}>
                <p className='m-0 font-script text-6xl leading-none text-primary md:text-8xl' aria-hidden='true'>
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h2 className='mb-0 mt-2 font-heading text-3xl font-semibold leading-tight md:text-5xl'>{item.heading}</h2>
                <p className='mb-6 mt-5 whitespace-pre-line text-lg leading-relaxed text-muted-foreground'>{item.message}</p>
                <StoryLink item={item} />
              </Reveal>
              {item.imageUrl ? (
                <Reveal from={flip ? 'right' : 'left'} delay={150} className={cn(flip ? 'md:order-1' : 'md:justify-self-end')}>
                  <img src={item.imageUrl} alt={item.imageAlt || ''} loading='lazy'
                    className='aspect-square w-full max-w-md rounded-[3rem] bg-card object-cover shadow-xl transition-transform duration-500 hover:rotate-2' />
                </Reveal>
              ) : null}
            </div>
          </section>
        );
      })}
    </>
  );
};

/* ===================== 1. Cinematic (updated) ===================== */
export const Cinematic = () => {
  const { slides, first, heading, tagline, featured, featuredHeading } = useHome();
  const titles = featured.map((f) => f.title);
  return (
    <>
      <section className='relative isolate overflow-hidden bg-brownie text-creamy'>
        <div className='floaty absolute -left-24 top-1/3 -z-10 size-96 rounded-full bg-primary/25 blur-3xl' aria-hidden='true' />
        <div className='floaty absolute -bottom-24 right-1/4 -z-10 size-80 rounded-full bg-secondary/20 blur-3xl' style={{ '--d': '-3s' }} aria-hidden='true' />
        <Drip className='right-0 top-0 z-10 w-[700px] max-w-none sm:w-[900px] lg:w-[1100px]' />
        <div className='mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:min-h-[min(82svh,46rem)] md:grid-cols-[1fr_1.05fr] md:gap-14 md:py-16'>
          <div>
            <h1 className='rise m-0 font-script text-6xl font-normal leading-[1.02] md:text-8xl'>{heading}</h1>
            {tagline ? <p className='rise mb-0 mt-5 max-w-md text-xl text-creamy/90' style={{ '--d': '150ms' }}>{tagline}</p> : null}
            <div className='rise mt-9 flex flex-wrap gap-3' style={{ '--d': '300ms' }}>
              <OrderButton />
              <SlideLink slide={first} className='border-creamy bg-transparent text-creamy hover:bg-creamy/15 hover:text-creamy' />
            </div>
          </div>
          <SlideCarousel slides={slides} className='rise aspect-[4/5] w-full md:ml-auto md:max-w-xl' />
        </div>
      </section>

      <TitleTicker titles={titles} className='bg-primary py-3 font-heading text-lg uppercase tracking-widest text-primary-foreground' />

      {featured.length ? (
        <section className='mx-auto max-w-6xl px-4 py-16 md:py-24'>
          {featuredHeading ? (
            <Reveal><h2 className='mb-12 mt-0 text-center font-heading text-4xl font-semibold md:text-5xl'>{featuredHeading}</h2></Reveal>
          ) : null}
          <div className='grid gap-6 md:grid-cols-3'>
            {featured.map((item, i) => (
              <Reveal key={item.title} delay={i * 120} className={cn(i === 1 && 'md:-translate-y-8')}>
                <Link to='/order' className='group relative block aspect-[3/4] overflow-hidden rounded-[2rem] bg-card text-creamy no-underline shadow-lg'>
                  {item.imageUrl ? <img src={item.imageUrl} alt='' loading='lazy' className='size-full object-cover transition-transform duration-700 group-hover:scale-110' /> : null}
                  <span className='absolute left-4 top-4 flex size-10 items-center justify-center rounded-full bg-primary font-heading font-semibold text-primary-foreground'>{i + 1}</span>
                  <span className='absolute inset-x-0 bottom-0 bg-gradient-to-t from-brownie/95 via-brownie/60 to-transparent p-6 pt-24'>
                    <span className='block font-heading text-2xl font-semibold'>{item.title}</span>
                    {item.snippet ? <span className='mt-1 block max-h-0 overflow-hidden text-sm opacity-0 transition-all duration-500 group-hover:max-h-20 group-hover:opacity-100'>{item.snippet}</span> : null}
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      <StoryPanels />
      <div className='bg-muted/60'><Testimonial /></div>
      <OrderBand />
    </>
  );
};

/* ===================== 2. Marquee: bold pink, rolling photo rows ===================== */
export const MarqueeLayout = () => {
  const { slides, first, heading, tagline, featured, featuredHeading, photos, settings } = useHome();
  const pool = [...slides.map((s) => s.imageUrl), ...photos].filter(Boolean);
  const rowA = pool.filter((_, i) => i % 2 === 0).slice(0, 10);
  const rowB = pool.filter((_, i) => i % 2 === 1).slice(0, 10);
  const titles = featured.map((f) => f.title);
  const Row = ({ items, reverse }) => (
    <Marquee reverse={reverse} duration={items.length * 6}>
      {items.map((src, i) => (
        <img key={`${src}-${i}`} src={src} alt='' loading='lazy' className='mr-4 size-40 shrink-0 rounded-3xl object-cover shadow-md md:size-56' />
      ))}
    </Marquee>
  );
  return (
    <>
      <section className='relative isolate overflow-hidden bg-primary pb-10 pt-14 text-primary-foreground md:pt-20'>
        <span className='floaty absolute left-[8%] top-16 text-5xl' aria-hidden='true'>✦</span>
        <span className='floaty absolute right-[10%] top-28 text-4xl' style={{ '--d': '-2s' }} aria-hidden='true'>✦</span>
        <div className='mx-auto max-w-4xl px-4 text-center'>
          <h1 className='rise m-0 font-script text-7xl font-normal leading-[0.95] md:text-9xl'>{heading}</h1>
          {tagline ? <p className='rise mx-auto mb-0 mt-5 max-w-xl text-xl' style={{ '--d': '150ms' }}>{tagline}</p> : null}
          <div className='rise mt-8 flex flex-wrap justify-center gap-3' style={{ '--d': '300ms' }}>
            <Button asChild className='h-12 bg-brownie px-8 text-base text-creamy hover:bg-brownie/90'><Link to='/order'>{settings.orderButtonLabel}</Link></Button>
            <SlideLink slide={first} className='border-brownie bg-transparent text-brownie hover:bg-brownie/10' />
          </div>
        </div>
        <div className='mt-12 flex flex-col gap-4'>
          <Row items={rowA} />
          <Row items={rowB} reverse />
        </div>
      </section>

      <TitleTicker titles={titles} className='py-8 font-heading text-6xl font-semibold uppercase tracking-tight text-transparent md:text-8xl [-webkit-text-stroke:2px_var(--color-brownie)]' />

      {featured.length ? (
        <section className='mx-auto max-w-6xl px-4 pb-16'>
          {featuredHeading ? <Reveal><h2 className='mb-8 mt-0 font-heading text-4xl font-semibold'>{featuredHeading}</h2></Reveal> : null}
          <div className='grid gap-5 sm:grid-cols-3'>
            {featured.map((item, i) => (
              <Reveal key={item.title} delay={i * 100}>
                <Link to='/order' className='group block rounded-[2rem] border border-border bg-card p-3 text-foreground no-underline transition-all duration-300 hover:-rotate-2 hover:shadow-xl'>
                  {item.imageUrl ? <img src={item.imageUrl} alt='' loading='lazy' className='aspect-square w-full rounded-3xl object-cover' /> : null}
                  <span className='flex items-center justify-between px-2 pb-2 pt-4 font-heading text-xl font-semibold'>{item.title}<span aria-hidden='true' className='transition-transform group-hover:translate-x-1'>→</span></span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      <StoryPanels />
      <Testimonial />
      <OrderBand />
    </>
  );
};

/* ===================== 3. Scrapbook: taped polaroids ===================== */
const Polaroid = ({ src, caption, rotate = 0, delay = 0, className, to }) => {
  const body = (
    <figure className='m-0 rounded-sm bg-white p-3 pb-4 text-brownie shadow-xl transition-transform duration-300 hover:!rotate-0 hover:scale-105' style={{ transform: `rotate(${rotate}deg)` }}>
      <span aria-hidden='true' className='absolute -top-3 left-1/2 z-10 h-6 w-20 -translate-x-1/2 -rotate-3 bg-secondary/70' />
      {src ? <img src={src} alt='' loading='lazy' className='aspect-square w-full object-cover' /> : null}
      {caption ? <figcaption className='mt-3 text-center font-script text-3xl leading-none'>{caption}</figcaption> : null}
    </figure>
  );
  return (
    <div className={cn('floaty relative', className)} style={{ '--d': `${delay}s`, '--r': '0deg' }}>
      {to ? <Link to={to} className='block no-underline'>{body}</Link> : body}
    </div>
  );
};

export const Scrapbook = () => {
  const { slides, first, heading, tagline, featured, featuredHeading, stories } = useHome();
  const tilts = [-5, 4, -3, 5, -4];
  return (
    <>
      <section className='relative isolate overflow-hidden'>
        <div className='absolute inset-0 -z-10 opacity-40 [background-image:radial-gradient(var(--color-border)_1.5px,transparent_1.5px)] [background-size:22px_22px]' aria-hidden='true' />
        <div className='mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-[1fr_1.1fr] md:py-24'>
          <div>
            <h1 className='rise m-0 font-script text-6xl font-normal leading-[1.02] md:text-8xl'>{heading}</h1>
            {tagline ? <p className='rise mb-0 mt-5 max-w-md text-lg text-muted-foreground' style={{ '--d': '150ms' }}>{tagline}</p> : null}
            <div className='rise mt-8 flex flex-wrap gap-3' style={{ '--d': '300ms' }}><OrderButton /><SlideLink slide={first} /></div>
          </div>
          <div className='relative grid grid-cols-2 gap-6 px-2 md:gap-8'>
            {slides.slice(0, 3).map((s, i) => (
              <Polaroid key={s.imageUrl} src={s.imageUrl} caption={s.heading} rotate={tilts[i]} delay={-i * 1.5}
                className={cn(i === 2 && 'col-span-2 mx-auto w-3/5', i === 1 && 'mt-8')} to={link(s.buttonLink)} />
            ))}
          </div>
        </div>
      </section>

      {featured.length ? (
        <section className='bg-muted/60 py-16 md:py-24'>
          <div className='mx-auto max-w-6xl px-4'>
            {featuredHeading ? <Reveal><h2 className='mb-12 mt-0 text-center font-script text-5xl font-normal md:text-7xl'>{featuredHeading}</h2></Reveal> : null}
            <div className='grid gap-10 sm:grid-cols-3'>
              {featured.map((item, i) => (
                <Reveal key={item.title} delay={i * 120}><Polaroid src={item.imageUrl} caption={item.title} rotate={tilts[(i + 2) % 5]} delay={-i} to='/order' /></Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className='mx-auto flex max-w-5xl flex-col gap-16 px-4 py-16 md:py-24'>
        {stories.map((item, i) => (
          <Reveal key={item.heading} from={i % 2 ? 'right' : 'left'}>
            <article className={cn('relative grid items-center gap-8 rounded-sm bg-white p-8 text-brownie shadow-xl md:grid-cols-[1fr_auto] md:p-12', i % 2 ? 'md:rotate-1' : 'md:-rotate-1')}>
              <span aria-hidden='true' className='absolute -top-3 left-10 h-6 w-24 -rotate-2 bg-primary/70' />
              <div>
                <h2 className='m-0 font-heading text-3xl font-semibold md:text-4xl'>{item.heading}</h2>
                <p className='mb-5 mt-4 whitespace-pre-line text-lg leading-relaxed text-brownie/80'>{item.message}</p>
                <StoryLink item={item} />
              </div>
              {item.imageUrl ? <img src={item.imageUrl} alt={item.imageAlt || ''} loading='lazy' className='size-48 rounded-sm object-cover md:size-56' /> : null}
            </article>
          </Reveal>
        ))}
      </section>
      <div className='bg-muted/60'><Testimonial /></div>
      <OrderBand />
    </>
  );
};

/* ===================== 4. Scroll story: stacking cards ===================== */
export const ScrollStory = () => {
  const { first, heading, tagline, featured, featuredHeading, stories, settings } = useHome();
  const cards = [
    ...featured.map((f) => ({ id: f.title, title: f.title, text: f.snippet, img: f.imageUrl, to: '/order', cta: settings.orderButtonLabel })),
    ...stories.map((s) => ({ id: s.heading, title: s.heading, text: s.message, img: s.imageUrl, to: s.linkText ? link(s.linkTarget || 'order') : null, cta: s.linkText })),
  ];
  return (
    <>
      <section className='relative isolate flex min-h-[min(88svh,48rem)] items-end overflow-hidden bg-brownie text-creamy'>
        {first.imageUrl ? <img src={first.imageUrl} alt='' className='kenburns absolute inset-0 -z-20 size-full object-cover' /> : null}
        <div className='absolute inset-0 -z-10 bg-gradient-to-t from-brownie via-brownie/60 to-brownie/20' />
        <div className='mx-auto w-full max-w-6xl px-4 pb-20 pt-40'>
          <h1 className='rise m-0 max-w-3xl font-script text-7xl font-normal leading-[0.95] md:text-9xl'>{heading}</h1>
          {tagline ? <p className='rise mb-0 mt-5 max-w-lg text-xl' style={{ '--d': '150ms' }}>{tagline}</p> : null}
          <div className='rise mt-8 flex flex-wrap gap-3' style={{ '--d': '300ms' }}>
            <OrderButton />
            <SlideLink slide={first} className='border-creamy bg-transparent text-creamy hover:bg-creamy/15 hover:text-creamy' />
          </div>
        </div>
        <span className='bob absolute bottom-5 left-1/2 text-2xl' aria-hidden='true'>↓</span>
      </section>

      <section className='mx-auto max-w-5xl px-4 py-16 md:py-24'>
        {featuredHeading ? <h2 className='mb-10 mt-0 font-heading text-4xl font-semibold md:text-5xl'>{featuredHeading}</h2> : null}
        <div>
          {cards.map((c, i) => (
            <article key={c.id} className='sticky mb-8 grid overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl md:min-h-[26rem] md:grid-cols-2'
              style={{ top: `${5 + i * 1.1}rem` }}>
              <div className={cn('flex flex-col justify-center gap-4 p-8 md:p-12', i % 2 && 'md:order-2')}>
                <span className='font-script text-5xl leading-none text-primary' aria-hidden='true'>{String(i + 1).padStart(2, '0')}</span>
                <h3 className='m-0 font-heading text-3xl font-semibold'>{c.title}</h3>
                {c.text ? <p className='m-0 line-clamp-6 whitespace-pre-line text-muted-foreground'>{c.text}</p> : null}
                {c.to && c.cta ? <Button asChild className='h-11 w-fit px-6'><Link to={c.to}>{c.cta}</Link></Button> : null}
              </div>
              {c.img ? <img src={c.img} alt='' loading='lazy' className='h-64 w-full bg-white object-cover md:h-full' /> : <div className='bg-muted' />}
            </article>
          ))}
        </div>
      </section>
      <div className='bg-muted/60'><Testimonial /></div>
      <OrderBand />
    </>
  );
};

export const LAYOUTS = [
  { id: 'cinematic', label: 'Cinematic', Component: Cinematic },
  { id: 'marquee', label: 'Marquee', Component: MarqueeLayout },
  { id: 'scrapbook', label: 'Scrapbook', Component: Scrapbook },
  { id: 'scroll', label: 'Scroll story', Component: ScrollStory },
];
