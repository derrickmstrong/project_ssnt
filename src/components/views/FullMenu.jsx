import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet';

import { useContent } from '../../data/ContentContext';

const FullMenu = () => {
  const { menu } = useContent();
  useEffect(() => {
    window.scrollTo(0, 0);
    return () => {};
  }, []);
  return (
    <div className='container mt-2'>
      <Helmet>
        <meta charSet='utf-8' />
        <title>Full Menu - Sam's Sweet and Treats</title>
      </Helmet>
      <div className='drip'>
        <img
          src={`${process.env.PUBLIC_URL}/assets/drip.svg`}
          alt='Chocolate
        Drip'
        />
      </div>
      <div className='full-menu-body'>
        <h1>Full Menu</h1>
        <h2 id='sweet'>Sweets</h2>
        <div className='mb-2'>
          {menu
            .filter((item) => item.category === 'sweet')
            .map((item, index) => (
              <div key={index} className='row mb-5'>
                <div className='col-md-8 '>
                  <p className='full-menu-title'>{item.title}</p>
                  {item.snippet ? (
                    <p>
                      <em>{item.snippet}</em>
                    </p>
                  ) : null}
                </div>
                <div className='col-md-4 full-menu-price'>
                  {item.classicPrice ? (
                    <div className='mb-3'>
                      <strong>Classic: {item.classicPrice}</strong> <br />
                      <strong>Specialty: {item.specialtyPrice}</strong>
                    </div>
                  ) : (
                    <strong>{item.price}</strong>
                  )}
                </div>
                <div className='col-md-8 full-menu-description'>
                  {item.specialtyFlavors.length ? (
                    <>
                      <p className='mb-3'>
                        <strong>Classic Cake Flavors:</strong>{' '}
                        {item.flavors.join(', ')}
                      </p>
                      <p>
                        <strong>Specialty Cake Flavors:</strong>{' '}
                        {item.specialtyFlavors.join(', ')}
                      </p>
                    </>
                  ) : item.flavors.length ? (
                    <>
                      <strong>Flavors:</strong> {item.flavors.join(', ')}
                    </>
                  ) : null}
                </div>
              </div>
            ))}
        </div>
        <h2 id='treat'>Treats</h2>
        <div className='mb-2'>
          {menu
            .filter((item) => item.category === 'treat')
            .map((item, index) => (
              <div key={index} className='row mb-5'>
                <div className='col-md-8 full-menu-title'>{item.title}</div>
                <div className='col-md-4 full-menu-price'>
                  <strong>{item.price}</strong>
                </div>
                <div className='col-md-8 full-menu-description'>
                  {item.snippet ? (
                    <p>
                      <em>{item.snippet}</em>
                    </p>
                  ) : null}
                  {item.flavors.length ? (
                    <>
                      <strong>Flavors:</strong> {item.flavors.join(', ')}
                    </>
                  ) : (
                    item.description
                  )}
                </div>
              </div>
            ))}
        </div>
        <h2 id='specialty'>Specialty</h2>
        <div>
          {menu
            .filter((item) => item.category === 'specialty')
            .map((item, index) => (
              <div key={index} className='row mb-5'>
                <div className='col-md-4 full-menu-title'>{item.title}</div>
                <div className='col-md-8 full-menu-description'>
                  {item.description}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default FullMenu;
