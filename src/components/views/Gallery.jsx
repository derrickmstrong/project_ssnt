import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useScrollTop } from '@/lib/useScrollTop';
import { cn } from '@/lib/utils';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';
import Scrapbook from '../gallery/layouts';

const Gallery = () => {
  const { gallery, galleryText, settings } = useContent();
  // Photos per "page", set in Sanity (Gallery > Photos shown at a time).
  const perPage = Math.max(4, Math.round(Number(galleryText.photosPerPage)) || 48);
  const [shown, setShown] = useState(perPage);
  useEffect(() => setShown((n) => Math.max(n, perPage)), [perPage]);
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

  // Load the neighbouring photos ahead of time so Next/Previous is instant.
  useEffect(() => {
    if (open === null) return;
    [1, -1, 2].forEach((by) => {
      const photo = gallery[(open + by + gallery.length) % gallery.length];
      if (photo) new Image().src = photo.src;
    });
  }, [open, gallery]);

  const visible = gallery.slice(0, Math.min(shown, gallery.length)).map((img, index) => ({ img, index }));

  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  };

  return (
    <Page>
      <title>{`${galleryText.heading} - ${settings.businessName}`}</title>
      <PageHeader title={galleryText.heading}>
        {galleryText.intro ? (
          <p className='mb-0 mt-3 max-w-md text-lg text-muted-foreground'>
            {galleryText.intro}
          </p>
        ) : null}
      </PageHeader>

      <div className='mx-auto max-w-6xl px-4 pt-6'>
        <Scrapbook photos={visible} onOpen={setOpen} total={gallery.length} />

        <div className='mt-8 flex flex-col items-center gap-2'>
          <p className='m-0 text-sm text-muted-foreground' aria-live='polite'>
            Showing {Math.min(shown, gallery.length)} of {gallery.length}
          </p>
          {shown < gallery.length ? (
            <Button
              type='button'
              variant='outline'
              className='h-11 border-input px-6 text-base'
              onClick={() => setShown((n) => n + perPage)}>
              Show more photos
            </Button>
          ) : null}
        </div>
      </div>

      <div className='mx-auto mt-12 grid max-w-6xl gap-4 px-4 md:grid-cols-2'>
        <Link to='/order' className='group flex items-center justify-between gap-4 rounded-3xl bg-brownie p-6 text-creamy no-underline md:p-8'>
          <span className='font-heading text-2xl font-semibold leading-tight md:text-3xl'>{galleryText.orderTileHeading}</span>
          <span className='inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground'>
            {galleryText.orderTileButton}
            <ArrowUpRight className='size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5' aria-hidden />
          </span>
        </Link>
        {settings.instagramUrl ? (
          <a href={settings.instagramUrl} target='_blank' rel='noopener noreferrer' className='flex items-center justify-between gap-4 rounded-3xl bg-secondary p-6 text-secondary-foreground no-underline md:p-8'>
            <img src={`${process.env.PUBLIC_URL}/assets/ig.png`} alt='' width='44' height='44' />
            <span className='flex items-center gap-1 text-lg font-semibold'>{galleryText.instagramTileText}<ArrowUpRight className='size-5 shrink-0' aria-hidden /></span>
          </a>
        ) : null}
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent
          overlayClassName='bg-black/90'
          className='w-[calc(100%-1rem)] max-w-[calc(100%-1rem)] gap-0 border-0 bg-transparent p-0 shadow-none ring-0 sm:max-w-5xl'
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={onTouchEnd}>
          <DialogTitle className='sr-only'>Photo viewer</DialogTitle>
          {current ? (
            <>
              {/* Fixed-size stage: the arrows stay put whatever the photo's shape. */}
              <div className='flex h-[78vh] w-full items-center justify-center'>
                <img
                  key={current.src}
                  src={current.src}
                  alt={current.caption || ''}
                  className='max-h-full max-w-full rounded-xl object-contain'
                />
              </div>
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
                className='absolute left-2 top-[39vh] size-12 -translate-y-1/2 rounded-full bg-white text-brownie opacity-100 shadow-lg ring-2 ring-black/20 hover:bg-white/90'
                onClick={() => step(-1)}>
                <ChevronLeft className='size-6' aria-hidden />
              </Button>
              <Button
                type='button'
                variant='secondary'
                size='icon'
                aria-label='Next photo'
                className='absolute right-2 top-[39vh] size-12 -translate-y-1/2 rounded-full bg-white text-brownie opacity-100 shadow-lg ring-2 ring-black/20 hover:bg-white/90'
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
