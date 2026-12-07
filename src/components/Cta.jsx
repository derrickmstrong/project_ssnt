import React, { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../data/ContentContext';

const CTA = () => {
  const {
    home: { ctaBlocks },
  } = useContent();
  return (
    <Fragment>
      {ctaBlocks.map((item, index) => {
        // Sections alternate: image on the right, then left, and so on.
        const textOrder = index % 2 === 0 ? 'order-md-1' : 'order-md-2';
        const imageOrder = index % 2 === 0 ? 'order-md-2' : 'order-md-1';
        return (
          <div key={index} className='my-5'>
            <div className='row featurette '>
              <div className={`col-md-7 ${textOrder}`}>
                <h2 className='featurette-heading'>
                  {item.heading} <br />
                  {item.linkText ? (
                    <Link
                      to={`/${item.linkTarget || 'order'}`}
                      className='cta-links'>
                      <h3>{item.linkText}</h3>
                    </Link>
                  ) : null}
                </h2>
                <p
                  className='lead mb-3 d-flex justify-content-start'
                  style={{ whiteSpace: 'pre-line' }}>
                  {item.message}
                </p>
              </div>
              <div className={`col-md-5 ${imageOrder}`}>
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    width='350'
                    alt={item.imageAlt || ''}
                    className='rounded-circle'
                  />
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
    </Fragment>
  );
};

export default CTA;
