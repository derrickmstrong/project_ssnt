import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useScrollTop } from '@/lib/useScrollTop';
import { cn } from '@/lib/utils';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';

const PAGE_SIZE = 24;
// Every ninth photo is shown double size, so the grid has some rhythm.
const isFeature = (i) => i % 9 === 0;

const Gallery = () => {
  const { gallery, settings } = useContent();
  const [shown, setShown] = useState(PAGE_SIZE);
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
  const visible = gallery.slice(0, shown);

  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  };

  return (
    <Page>
      <title>Gallery - Sam's Sweets & Treats</title>
      <PageHeader title='Gallery'>
        <p className='mb-0 mt-3 max-w-md text-lg text-muted-foreground'>
          Cakes, cookies and treats made for celebrations big and small.
        </p>
      </PageHeader>

      <div className='mx-auto max-w-6xl px-4 pt-6'>
        <div className='grid grid-flow-dense grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4'>
          {visible.map((img, i) => (
            <button
              type='button'
              key={img.src}
              data-gallery-tile
              aria-label={img.caption || `Open photo ${i + 1} of ${gallery.length}`}
              onClick={() => setOpen(i)}
              className={cn(
                'group relative block aspect-square overflow-hidden rounded-2xl bg-muted',
                isFeature(i) && 'col-span-2 row-span-2'
              )}>
              <img
                src={isFeature(i) ? img.medium || img.src : img.thumbnail}
                alt={img.caption || ''}
                loading={i < 8 ? 'eager' : 'lazy'}
                className='size-full object-cover transition-transform duration-500 group-hover:scale-105'
              />
              <span
                aria-hidden='true'
                className='absolute bottom-2 right-2 flex size-9 items-center justify-center rounded-full bg-background text-foreground opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'>
                <Maximize2 className='size-4' />
              </span>
            </button>
          ))}
        </div>

        <div className='mt-8 flex flex-col items-center gap-2'>
          <p className='m-0 text-sm text-muted-foreground' aria-live='polite'>
            Showing {visible.length} of {gallery.length}
          </p>
          {shown < gallery.length ? (
            <Button
              type='button'
              variant='outline'
              className='h-11 border-input px-6 text-base'
              onClick={() => setShown((n) => n + PAGE_SIZE)}>
              Show more photos
            </Button>
          ) : null}
        </div>

        <aside className='mt-12 flex flex-col items-start justify-between gap-5 rounded-3xl bg-secondary p-7 text-secondary-foreground md:flex-row md:items-center md:p-9'>
          <div>
            <h2 className='m-0 font-heading text-2xl font-semibold md:text-3xl'>
              See something you love?
            </h2>
            <p className='mb-0 mt-2 text-lg'>
              Tell us about your celebration and we'll bake something just as special.
            </p>
          </div>
          <div className='flex flex-wrap gap-3'>
            <Button
              asChild
              className='h-12 bg-foreground px-7 text-base text-background hover:bg-foreground/90'>
              <Link to='/order'>Start an order</Link>
            </Button>
            {settings.instagramUrl ? (
              <Button
                asChild
                variant='outline'
                className='h-12 border-foreground bg-transparent px-7 text-base text-foreground hover:bg-foreground/10'>
                <a href={settings.instagramUrl} target='_blank' rel='noopener noreferrer'>
                  More on Instagram
                </a>
              </Button>
            ) : null}
          </div>
        </aside>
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
