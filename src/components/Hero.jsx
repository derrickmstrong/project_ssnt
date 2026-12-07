import React, { Fragment, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../data/ContentContext';

const Hero = () => {
  const {
    home: { heroSlides },
  } = useContent();

  // Bootstrap only auto-starts carousels that exist when the page loads.
  // Our slides arrive after, so start it ourselves.
  useEffect(() => {
    if (window.jQuery) window.jQuery('#myCarousel').carousel();
  }, [heroSlides]);

  return (
    <Fragment>
      <div id='myCarousel' className='carousel slide' data-ride='carousel'>
        <ol className='carousel-indicators'>
          {heroSlides.map((slide, i) => (
            <li
              key={i}
              data-target='#myCarousel'
              data-slide-to={i}
              className={i === 0 ? 'active' : ''}></li>
          ))}
        </ol>
        <div className='carousel-inner'>
          {heroSlides.map((slide, i) => (
            <div
              key={i}
              className={`carousel-item${i === 0 ? ' active' : ''}`}>
              <img src={slide.imageUrl} alt='' />
              <div className='container'>
                <div className='carousel-caption text-left'>
                  <h1>{slide.heading}</h1>
                  <p>
                    <Link
                      className='btn btn-lg btn-blueberry'
                      to={`/${(slide.buttonLink || '').replace(/^\//, '')}`}
                      role='button'>
                      {slide.buttonText}
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <a
          className='carousel-control-prev'
          href='#myCarousel'
          role='button'
          data-slide='prev'>
          <span
            className='carousel-control-prev-icon'
            aria-hidden='true'></span>
          <span className='sr-only'>Previous</span>
        </a>
        <a
          className='carousel-control-next'
          href='#myCarousel'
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

export default Hero;
