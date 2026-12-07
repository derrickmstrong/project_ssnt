import React, { Fragment, useEffect } from 'react';
import { useContent } from '../data/ContentContext';

const Testimonial = () => {
  const {
    home: { testimonials },
  } = useContent();

  useEffect(() => {
    if (window.jQuery) window.jQuery('#Testimonials').carousel();
  }, [testimonials]);

  if (!testimonials.length) return null;
  return (
    <Fragment>
      <hr className='featurette-divider' />
      <h2 className='testimonial-heading text-center'>Testimonials</h2>
      <div id='Testimonials' className='carousel slide' data-ride='carousel'>
        <ol className='carousel-indicators'>
          {testimonials.map((t, i) => (
            <li
              key={i}
              data-target='#Testimonials'
              data-slide-to={i}
              className={i === 0 ? 'active' : ''}></li>
          ))}
        </ol>
        <div className='carousel-inner testimonial'>
          {testimonials.map((t, i) => (
            <div key={i} className={`carousel-item${i === 0 ? ' active' : ''}`}>
              <div className='container'>
                <div className='carousel-caption text-center'>
                  <h2 className='my-2'>{t.headline}</h2>
                  <p>
                    {t.quote}
                    {t.author ? (
                      <>
                        <br /> - {t.author}
                      </>
                    ) : null}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <a
          className='carousel-control-prev'
          href='#Testimonials'
          role='button'
          data-slide='prev'>
          <span
            className='carousel-control-prev-icon'
            aria-hidden='true'></span>
          <span className='sr-only'>Previous</span>
        </a>
        <a
          className='carousel-control-next'
          href='#Testimonials'
          role='button'
          data-slide='next'>
          <span
            className='carousel-control-next-icon'
            aria-hidden='true'></span>
          <span className='sr-only'>Next</span>
        </a>
      </div>
    </Fragment>
  );
};

export default Testimonial;
