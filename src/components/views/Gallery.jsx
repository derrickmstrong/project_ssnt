import React, { useEffect, useState } from 'react';

import { useContent } from '../../data/ContentContext';

// Thumbnail grid with a simple full-size viewer.
// (Placeholder for the Phase 2 redesign of the gallery.)
const Gallery = () => {
  const { gallery } = useContent();
  const [open, setOpen] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (open === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') setOpen((i) => (i + 1) % gallery.length);
      if (e.key === 'ArrowLeft')
        setOpen((i) => (i - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, gallery.length]);

  return (
    <div className='container my-2'>
      <title>Gallery - Sam's Sweet and Treats</title>
      <div className='drip'>
        <img src={`${process.env.PUBLIC_URL}/assets/drip.svg`} alt='Chocolate Drip' />
      </div>
      <div className='row gallery-body'>
        <div className='col-md-12'>
          <h1>Gallery</h1>
          <div className='gallery-grid'>
            {gallery.map((img, i) => (
              <button
                type='button'
                key={img.src}
                className='gallery-tile'
                onClick={() => setOpen(i)}>
                <img src={img.thumbnail} alt={img.caption || ''} loading='lazy' />
              </button>
            ))}
          </div>
        </div>
      </div>
      {open !== null && gallery[open] ? (
        <div
          className='gallery-lightbox'
          role='dialog'
          aria-modal='true'
          aria-label='Photo viewer'
          onClick={() => setOpen(null)}>
          <img src={gallery[open].src} alt={gallery[open].caption || ''} />
        </div>
      ) : null}
    </div>
  );
};

export default Gallery;
