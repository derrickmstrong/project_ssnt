import React from 'react';
import { cn } from '@/lib/utils';
import { Reveal, Tape } from '../home/motion';

// Taped-polaroid photo wall. Gets { photos: [{img, index}], onOpen(index), total }.
// Tiles are buttons marked data-gallery-tile; clicking opens the lightbox.

const label = (img, i, total) => img.caption || `Open photo ${i + 1} of ${total}`;

/* 2. Scrapbook wall: taped polaroids, each at its own angle. */
const TILTS = [-3, 2, -1.5, 3, -2.5, 1.5];
const TONES = ['blue', 'pink', 'yellow'];
export const Scrapbook = ({ photos, onOpen, total }) => (
  // Always at least two per row, phones included (tighter gaps there keep photos a good size).
  <div className='grid grid-cols-2 gap-x-4 gap-y-8 px-1 pt-4 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4'>
    {photos.map(({ img, index }, n) => (
      <Reveal key={img.src} delay={(n % 4) * 70} className={cn(n % 2 ? 'md:translate-y-6' : '')}>
        <button type='button' data-gallery-tile aria-label={label(img, index, total)} onClick={() => onOpen(index)}
          className='relative block w-full rounded-sm bg-white p-2.5 pb-8 shadow-lg transition-transform duration-300 hover:z-10 hover:!rotate-0 hover:scale-105'
          style={{ transform: `rotate(${TILTS[n % TILTS.length]}deg)` }}>
          <Tape tone={TONES[n % 3]} className='-top-3 left-1/2 -translate-x-1/2 -rotate-2' style={{ width: '4.5rem', height: '1.5rem' }} />
          <img src={img.thumbnail} alt={img.caption || ''} loading={index < 8 ? 'eager' : 'lazy'} className='aspect-square w-full object-cover' />
          {img.caption ? <span className='absolute inset-x-0 bottom-1.5 truncate px-2 text-center font-script text-xl text-brownie'>{img.caption}</span> : null}
        </button>
      </Reveal>
    ))}
  </div>
);

export default Scrapbook;
