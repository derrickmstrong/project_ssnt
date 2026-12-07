import React, { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../data/ContentContext';

const Featured = () => {
  const { menu } = useContent();
  return (
    <Fragment>
      <div className='row'>
        {menu
          .filter((item) => item.isFeatured)
          .map((item, index) => (
            <div key={index} className='col-lg-4'>
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  width='200'
                  height='200'
                  alt=''
                  className='img-fluid rounded-50'
                />
              ) : null}
              <h2>{item.title.toUpperCase()}</h2>
              <p>
                <Link className='btn btn-brownie' to={`order`} role='button'>
                  Order Now
                </Link>
              </p>
            </div>
          ))}
      </div>
    </Fragment>
  );
};

export default Featured;
