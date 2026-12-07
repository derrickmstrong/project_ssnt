import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet';

import Paragraphs from '../Paragraphs';
import { useContent } from '../../data/ContentContext';

const About = () => {
  const { meetSam } = useContent();
  useEffect(() => {
    window.scrollTo(0, 0);
    return () => {};
  }, []);
  return (
    <div className='container my-2'>
      <Helmet>
        <meta charSet='utf-8' />
        <title>Meet Sam - Sam's Sweet and Treats</title>
      </Helmet>
      <div className='drip'>
        <img
          src={`${process.env.PUBLIC_URL}/assets/drip.svg`}
          alt='Chocolate
        Drip'
        />
      </div>
      <div className='row meet-sam-body'>
        <div className='col-md-4 text-center'>
          {meetSam.photoUrl ? (
            <img
              src={meetSam.photoUrl}
              width='350'
              height='350'
              alt=''
              className='img-fluid rounded-circle'
            />
          ) : null}
        </div>
        <div className='col-md-8'>
          <h1>{meetSam.heading}</h1>
          <Paragraphs text={meetSam.bio} className='bio' />
        </div>
      </div>
    </div>
  );
};

export default About;
