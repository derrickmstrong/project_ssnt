import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useScrollTop } from '@/lib/useScrollTop';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';

const Gallery = () => {
  const { gallery } = useContent();
  const [open, setOpen] = useState(null);
  useScrollTop();

  const step = useCallback(
    (by) => setOpen((i) => (i === null ? i : (i + by + gallery.length) % gallery.length)),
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

  return (
    <div className='pb-8'>
      <title>Gallery - Sam's Sweets & Treats</title>
      <PageHeader title='Gallery' />
      <div className='mx-auto max-w-6xl px-4 pt-6'>
        <div className='columns-2 gap-3 md:columns-3 lg:columns-4'>
          {gallery.map((img, i) => (
            <button
              type='button'
              key={img.src}
              data-gallery-tile
              aria-label={img.caption || `Open photo ${i + 1}`}
              onClick={() => setOpen(i)}
              className='mb-3 block w-full overflow-hidden rounded-xl bg-muted outline-offset-2 transition-opacity hover:opacity-90'>
              <img
                src={img.thumbnail}
                alt={img.caption || ''}
                loading='lazy'
                className='w-full'
              />
            </button>
          ))}
        </div>
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent
          className='w-fit max-w-[calc(100%-1rem)] gap-0 border-0 bg-transparent p-0 shadow-none ring-0 sm:max-w-5xl'
          showCloseButton>
          <DialogTitle className='sr-only'>Photo viewer</DialogTitle>
          {current ? (
            <img
              src={current.src}
              alt={current.caption || ''}
              className='max-h-[85vh] max-w-full rounded-xl object-contain'
            />
          ) : null}
          {gallery.length > 1 ? (
            <>
              <Button
                type='button'
                variant='secondary'
                size='icon'
                aria-label='Previous photo'
                className='absolute left-2 top-1/2 size-11 -translate-y-1/2 rounded-full'
                onClick={() => step(-1)}>
                <ChevronLeft className='size-6' aria-hidden />
              </Button>
              <Button
                type='button'
                variant='secondary'
                size='icon'
                aria-label='Next photo'
                className='absolute right-2 top-1/2 size-11 -translate-y-1/2 rounded-full'
                onClick={() => step(1)}>
                <ChevronRight className='size-6' aria-hidden />
              </Button>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Gallery;
