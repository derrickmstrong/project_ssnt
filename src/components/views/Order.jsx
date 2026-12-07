import React, { useEffect } from 'react';

import { useContent } from '../../data/ContentContext';

const Order = () => {
  const { settings } = useContent();
  useEffect(() => {
    window.scrollTo(0, 0);
    return () => {};
  }, []);
  return (
    <div className='container my-2'>
      <title>Order Now - Sam's Sweet and Treats</title>
      <div className='drip'>
        <img
          src={`${process.env.PUBLIC_URL}/assets/drip.svg`}
          alt='Chocolate Drip'
        />
      </div>
      <div className='order-body'>
        <h1>Order Now</h1>
        <iframe
          title='Order form'
          src={settings.orderFormUrl}
          style={{ width: '100%', minHeight: '1100px', border: 0 }}
        />
      </div>
    </div>
  );
};

export default Order;
