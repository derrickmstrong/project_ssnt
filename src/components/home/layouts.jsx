import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useContent } from '../../data/ContentContext';
import { useInstagramFeed } from '../../data/useInstagramFeed';
import Testimonial from '../Testimonial';
import { PolaroidCarousel, Reveal, Tape } from './motion';

// The pink band under the hero; the hero fades into the same color.
const STEPS_BG = 'var(--primary)';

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

const StoryLink = ({ item }) =>
  item.linkText ? (
    <Link to={link(item.linkTarget || 'order')} className='font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4'>
      {item.linkText}
    </Link>
  ) : null;

// Story cards as taped paper notes.
// Story cards sit in their own spots on the page: `at` is the card's position in
// the Home Page's story list (0 = first card, 1 = second).
const ScrapStory = ({ at }) => {
  const { stories } = useHome();
  const item = stories[at];
  if (!item) return null;
  return (
    <section className='mx-auto max-w-5xl px-4 py-12 md:py-16'>
      <Reveal from={at % 2 ? 'right' : 'left'}>
        <article className={cn('relative grid items-center gap-8 rounded-sm bg-white p-8 text-brownie shadow-xl md:grid-cols-[1fr_auto] md:p-12', at % 2 ? 'md:rotate-1' : 'md:-rotate-1')}>
          <div>
            <h2 className='m-0 font-heading text-3xl font-semibold md:text-4xl'>{item.heading}</h2>
            <p className='mb-5 mt-4 whitespace-pre-line text-lg leading-relaxed text-brownie/80'>{item.message}</p>
            <StoryLink item={item} />
          </div>
          {item.imageUrl ? <img src={item.imageUrl} alt={item.imageAlt || ''} loading='lazy' className='size-48 rounded-sm object-cover md:size-56' /> : null}
        </article>
      </Reveal>
    </section>
  );
};

// Instagram: just the pictures, each linking to its post. Photos come from the
// connected account when the owner has turned that on in Sanity, otherwise from the
// post links pasted on the Home Page, otherwise a grid of gallery photos.
const igImage = (post) => `${post.split('?')[0].replace(/\/?$/, '/')}media/?size=l`;

const IgTile = ({ href, src, fallbackSrc, label, delay }) => {
  const [failed, setFailed] = React.useState(false);
  return (
    <Reveal delay={delay}>
      <a href={href} target='_blank' rel='noopener noreferrer' aria-label={label}
        className='group relative block aspect-square overflow-hidden rounded-2xl bg-muted'>
        <img src={failed ? fallbackSrc : src} alt='' loading='lazy' onError={() => setFailed(true)}
          className='size-full object-cover transition-transform duration-500 group-hover:scale-110' />
        <span className='absolute inset-0 flex items-center justify-center bg-primary/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100'>
          <img src={`${process.env.PUBLIC_URL}/assets/ig.png`} alt='' className='size-8' />
        </span>
      </a>
    </Reveal>
  );
};

const InstagramSection = () => {
  const { home, settings, photos } = useHome();
  const feed = useInstagramFeed();
  const url = settings.instagramUrl;
  const handle = (url || '').replace(/\/$/, '').split('/').pop();
  const pasted = (home.instagramPosts || []).filter((p) => /^https:\/\/(www\.)?instagram\.com\//.test(p));
  const tiles = (
    feed.length
      ? feed.map((p) => ({ href: p.permalink, src: p.imageUrl }))
      : pasted.length
        ? pasted.map((p) => ({ href: p, src: igImage(p) }))
        : photos.map((src) => ({ href: url, src }))
  ).slice(0, 6);
  if (!url && !tiles.length) return null;
  return (
    <section className='mx-auto max-w-6xl px-4 py-14 md:py-20'>
      <Reveal className='mb-8 flex flex-wrap items-end justify-between gap-4'>
        <div>
          <h2 className='m-0 font-script text-5xl font-normal md:text-6xl'>{home.instagramHeading}</h2>
          <p className='mb-0 mt-2 text-lg text-muted-foreground'>
            {home.instagramText}
            {handle ? <span className='ml-2 font-semibold text-foreground'>@{handle}</span> : null}
          </p>
        </div>
        {url ? (
          <Button asChild className='h-11 px-6'>
            <a href={url} target='_blank' rel='noopener noreferrer'>
              <img src={`${process.env.PUBLIC_URL}/assets/ig.png`} alt='' className='size-5' />
              {home.instagramButtonText}
            </a>
          </Button>
        ) : null}
      </Reveal>
      <div className='grid grid-cols-3 gap-3 md:grid-cols-6'>
        {tiles.map((t, i) => (
          <IgTile key={t.src} href={t.href || url} src={t.src} fallbackSrc={photos[i] || photos[0]}
            label={home.instagramButtonText} delay={i * 70} />
        ))}
      </div>
    </section>
  );
};

/* ---- Options for the section that replaces "Fan favorites" ---- */
const SectionHeading = ({ children }) =>
  children ? (
    <Reveal>
      <h2 className='mb-12 mt-0 text-center font-script text-5xl font-normal md:text-7xl'>{children}</h2>
    </Reveal>
  ) : null;

const StepsSection = () => {
  const { home } = useHome();
  const steps = home.howItWorksSteps || [];
  if (!steps.length) return null;
  return (
    <section className='py-16 md:py-24' style={{ background: STEPS_BG }}>
      <div className='mx-auto max-w-6xl px-4'>
        <SectionHeading>{home.howItWorksHeading}</SectionHeading>
        <ol className='m-0 grid list-none gap-10 p-0 md:grid-cols-3'>
          {steps.map((st, i) => (
            <Reveal as='li' key={st.title} delay={i * 130}>
              <div className='relative h-full rounded-sm bg-white p-7 pt-9 text-brownie shadow-xl' style={{ transform: `rotate(${[-2, 1.5, -1][i % 3]}deg)` }}>
                <Tape className='-top-3 left-1/2 -translate-x-1/2 -rotate-2' />
                <h3 className='m-0 font-heading text-2xl font-semibold'>{st.title}</h3>
                <p className='mb-0 mt-3 text-lg leading-relaxed text-brownie/80'>{st.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
};

// The Home page. Order: hero, how ordering works, story cards, Instagram, kind words, order band.
export const Cinematic = () => {
  const { slides, first, heading, tagline, settings } = useHome();
  return (
    <>
      <section className='relative isolate overflow-hidden bg-gradient-to-br from-secondary/40 via-background to-primary/15 text-foreground'>
        <div className='floaty absolute -left-24 top-1/3 -z-10 size-96 rounded-full bg-primary/20 blur-3xl' aria-hidden='true' />
        <div className='floaty absolute -bottom-24 right-1/4 -z-10 size-80 rounded-full bg-secondary/40 blur-3xl' style={{ '--d': '-3s' }} aria-hidden='true' />
        <Drip className='right-0 top-0 z-20 w-[700px] max-w-none sm:w-[900px] lg:w-[1100px]' />
        <div className='mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:min-h-[min(82svh,46rem)] md:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] md:gap-14 md:py-20'>
          <div>
            <img src={`${process.env.PUBLIC_URL}/assets/logo.png`} alt={settings.businessName} className='rise mb-6 size-40 rounded-full shadow-lg md:size-48' />
            <h1 className='rise m-0 font-script text-5xl font-normal leading-[1.02] md:text-5xl lg:text-6xl'>{heading}</h1>
            {tagline ? <p className='rise mb-0 mt-5 max-w-md text-lg text-muted-foreground' style={{ '--d': '150ms' }}>{tagline}</p> : null}
            <div className='rise mt-8 flex flex-wrap gap-3' style={{ '--d': '300ms' }}>
              <SlideLink slide={first} />
            </div>
          </div>
          <PolaroidCarousel slides={slides} className='rise' />
        </div>
      </section>

      <ScrapStory at={0} />
      <StepsSection />
      <ScrapStory at={1} />
      <InstagramSection />
      <div className='bg-muted/60'><Testimonial /></div>
    </>
  );
};
