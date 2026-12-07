import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet';

import Paragraphs from '../Paragraphs';
import { useContent } from '../../data/ContentContext';

const ThankYou = () => {
  const { thankYou } = useContent();
  useEffect(() => {
    window.scrollTo(0, 0);
    return () => {};
  }, []);
  return (
    <div className='container my-2'>
      <Helmet>
        <meta charSet='utf-8' />
        <title>Thank You for Ordering - Sam's Sweet and Treats</title>
      </Helmet>
      <div className='drip'>
        <img
          src={`${process.env.PUBLIC_URL}/assets/drip.svg`}
          alt='Chocolate
        Drip'
        />
      </div>
      <div className='row thank-you-body'>
        <div className='col-md-12 thank-you'>
          <h1>{thankYou.heading}</h1>
          <Paragraphs text={thankYou.body} />
        </div>
      </div>
    </div>
  );
};

export default ThankYou;
