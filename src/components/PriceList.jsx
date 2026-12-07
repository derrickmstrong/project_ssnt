import React, { Fragment, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../data/ContentContext';

const PriceList = () => {
  const { menu, settings } = useContent();
  useEffect(() => {
    window.scrollTo(0, 0);
    return () => {};
  }, []);
  return (
    <Fragment>
      {menu
        .filter((item) => item.category !== 'specialty')
        .map((item, index) => (
          <div key={index} className='row card col-11 ml-3 mb-3'>
            <div className='row no-gutters'>
              <div className='col-md-12'>
                <div className='card-body'>
                  <h5 className='card-title'>{item.title}</h5>
                  <p className='card-text'>
                    {item.sizes.length ? (
                      item.sizes.map((size, i) => (
                        <Fragment key={i}>
                          {size.label}
                          <br />
                          {size.price}
                          <br />
                          <br />
                        </Fragment>
                      ))
                    ) : item.classicPrice ? (
                      <>
                        Classic: {item.classicPrice} <br />
                        Specialty: {item.specialtyPrice}
                      </>
                    ) : (
                      item.price
                    )}
                  </p>
                  <p className='card-text'>
                    {item.priceAction === 'quote' ? (
                      <a
                        href={`mailto:${settings.email}`}
                        target='_blank'
                        rel='noopener noreferrer'
                        style={{ textDecoration: 'none' }}>
                        <small className='text-muted'>Request Quote Now</small>
                      </a>
                    ) : item.priceAction === 'schedule' ? (
                      <a
                        href={`mailto:${settings.email}`}
                        target='_blank'
                        rel='noopener noreferrer'
                        style={{ textDecoration: 'none' }}>
                        <small className='text-muted'>Schedule Now</small>
                      </a>
                    ) : (
                      <Link to={`order`} style={{ textDecoration: 'none' }}>
                        <small className='text-muted'>Order Now</small>
                      </Link>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
    </Fragment>
  );
};

export default PriceList;
