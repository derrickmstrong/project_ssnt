import React from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../data/ContentContext';

const BestSellers = () => {
  const { menu } = useContent();
  return (
    <div>
      <hr className='featurette-divider' />
      <div className='row d-flex justify-content-center'>
        <h2 className='best_sellers-heading mb-5 col-12 text-center'>
          Fan Favorites
        </h2>
        {menu
          .filter((item) => item.isBestSeller)
          .map((item, index) => (
            <div key={index} className='col-lg-2 text-center'>
              <Link to='/order'>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt='' width='100' />
                ) : null}
              </Link>
              <p>
                {item.title} <br />
                <span className='current-price'>{item.price}</span>
              </p>
            </div>
          ))}
      </div>
    </div>
  );
};

export default BestSellers;
