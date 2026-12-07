import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useScrollTop } from '@/lib/useScrollTop';
import { cn } from '@/lib/utils';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';

// A bento pattern that tiles a 4-column grid perfectly in 8 slots:
//   [ big  big | s | s ]
//   [ big  big | wide  ]
//   [ tall | big  big | s ]
//   [ tall | big  big | s ]
// (On phones it is 2 columns and "dense" packing fills the gaps.)
const SPANS = ['big', 'small', 'small', 'wide', 'tall', 'big', 'small', 'small'];
const SPAN_CLASS = {
  big: 'col-span-2 row-span-2',
  wide: 'col-span-2',
  tall: 'row-span-2',
  small: '',
};
// The Order and Instagram tiles take two slots in the first cycle.
const ORDER_SLOT = 3;
const INSTAGRAM_SLOT = 7;
// 22 photos + 2 tiles = 3 full cycles per page; later pages add 24 photos.
const FIRST_PAGE = 22;
const NEXT_PAGE = 24;

const tileBase = 'group relative block overflow-hidden rounded-3xl';

const Gallery = () => {
  const { gallery, galleryText, settings } = useContent();
  const [shown, setShown] = useState(FIRST_PAGE);
  const [open, setOpen] = useState(null);
  const touchX = useRef(null);
  useScrollTop();

  const step = useCallback(
    (by) =>
      setOpen((i) => (i === null ? i : (i + by + gallery.length) % gallery.length)),
    [gallery.length]
  );

  useEffect(() => {
    if (open === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, step]);

  const current = open === null ? null : gallery[open];

  // Lay the photos out in slots, leaving room for the two feature tiles.
  const tiles = [];
  let photo = 0;
  const limit = Math.min(shown, gallery.length);
  for (let slot = 0; photo < limit; slot += 1) {
    if (slot === ORDER_SLOT) tiles.push({ type: 'order', slot });
    else if (slot === INSTAGRAM_SLOT && settings.instagramUrl)
      tiles.push({ type: 'instagram', slot });
    else {
      tiles.push({ type: 'photo', slot, index: photo });
      photo += 1;
    }
  }

  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  };

  return (
    <Page>
      <title>{`${galleryText.heading} - ${settings.businessName}`}</title>
      <PageHeader title={galleryText.heading} dripBehind>
        {galleryText.intro ? (
          <p className='mb-0 mt-3 max-w-md text-lg text-muted-foreground'>
            {galleryText.intro}
          </p>
        ) : null}
      </PageHeader>

      <div className='mx-auto max-w-6xl px-4 pt-6'>
        <div className='grid grid-flow-dense auto-rows-[9.5rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] md:grid-cols-4 lg:auto-rows-[13rem]'>
          {tiles.map((t) => {
            const span = SPANS[t.slot % SPANS.length];
            if (t.type === 'order') {
              return (
                <Link
                  key='order'
                  to='/order'
                  className={cn(
                    tileBase,
                    SPAN_CLASS.wide,
                    'flex flex-col justify-between bg-primary p-5 text-primary-foreground no-underline md:p-6'
                  )}>
                  <span className='font-heading text-2xl font-semibold leading-tight md:text-3xl'>
                    {galleryText.orderTileHeading}
                  </span>
                  <span className='inline-flex items-center gap-1.5 text-base font-semibold'>
                    {galleryText.orderTileButton}
                    <ArrowUpRight
                      className='size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5'
                      aria-hidden
                    />
                  </span>
                </Link>
              );
            }
            if (t.type === 'instagram') {
              return (
                <a
                  key='instagram'
                  href={settings.instagramUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className={cn(
                    tileBase,
                    'flex flex-col justify-between bg-secondary p-4 text-secondary-foreground no-underline'
                  )}>
                  <img
                    src={`${process.env.PUBLIC_URL}/assets/ig.png`}
                    alt=''
                    width='40'
                    height='40'
                  />
                  <span className='flex items-center gap-1 font-semibold'>
                    {galleryText.instagramTileText}
                    <ArrowUpRight className='size-4 shrink-0' aria-hidden />
                  </span>
                </a>
              );
            }
            const img = gallery[t.index];
            const large = span === 'big' || span === 'wide' || span === 'tall';
            return (
              <button
                type='button'
                key={img.src}
                data-gallery-tile
                aria-label={img.caption || `Open photo ${t.index + 1} of ${gallery.length}`}
                onClick={() => setOpen(t.index)}
                className={cn(tileBase, SPAN_CLASS[span], 'bg-muted')}>
                <img
                  src={large ? img.medium || img.src : img.thumbnail}
                  alt={img.caption || ''}
                  loading={t.index < 8 ? 'eager' : 'lazy'}
                  className='size-full object-cover transition-transform duration-500 group-hover:scale-105'
                />
                <span
                  aria-hidden='true'
                  className='absolute bottom-3 right-3 flex size-9 items-center justify-center rounded-full bg-background text-foreground opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'>
                  <Maximize2 className='size-4' />
                </span>
              </button>
            );
          })}
        </div>

        <div className='mt-8 flex flex-col items-center gap-2'>
          <p className='m-0 text-sm text-muted-foreground' aria-live='polite'>
            Showing {Math.min(shown, gallery.length)} of {gallery.length}
          </p>
          {shown < gallery.length ? (
            <Button
              type='button'
              variant='outline'
              className='h-11 border-input px-6 text-base'
              onClick={() => setShown((n) => n + NEXT_PAGE)}>
              Show more photos
            </Button>
          ) : null}
        </div>
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent
          className='w-fit max-w-[calc(100%-1rem)] gap-0 border-0 bg-transparent p-0 shadow-none ring-0 sm:max-w-5xl'
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={onTouchEnd}>
          <DialogTitle className='sr-only'>Photo viewer</DialogTitle>
          {current ? (
            <>
              <img
                src={current.src}
                alt={current.caption || ''}
                className='max-h-[80vh] max-w-full rounded-xl object-contain'
              />
              <p className='m-0 mt-2 text-center text-sm text-white' aria-live='polite'>
                {open + 1} / {gallery.length}
                {current.caption ? ` · ${current.caption}` : ''}
              </p>
            </>
          ) : null}
          {gallery.length > 1 ? (
            <>
              <Button
                type='button'
                variant='secondary'
                size='icon'
                aria-label='Previous photo'
                className='absolute left-2 top-[45%] size-11 -translate-y-1/2 rounded-full'
                onClick={() => step(-1)}>
                <ChevronLeft className='size-6' aria-hidden />
              </Button>
              <Button
                type='button'
                variant='secondary'
                size='icon'
                aria-label='Next photo'
                className='absolute right-2 top-[45%] size-11 -translate-y-1/2 rounded-full'
                onClick={() => step(1)}>
                <ChevronRight className='size-6' aria-hidden />
              </Button>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Page>
  );
};

export default Gallery;
