import React, { Fragment } from 'react';

import BackToTop from 'react-back-to-top-button';
import { useContent } from '../data/ContentContext';

const Footer = () => {
  const { settings } = useContent();
  return (
    <Fragment>
      <footer className='container'>
        <p className='float-right'>
          <BackToTop
            showOnScrollUp
            showAt={100}
            speed={1500}
            easing='easeInOutQuint'
            style={{ fontSize: '1.5em', marginRight: '40px' }}>
            <button className='btn btn-blueberry'>Back to top</button>
          </BackToTop>
        </p>
        <p>
          &copy; {settings.copyrightStartYear}-{new Date().getFullYear()}{' '}
          {settings.businessName} &middot;{' '}
          <span className=''>
            {settings.facebookUrl ? (
              <a
                href={settings.facebookUrl}
                target='_blank'
                rel='noopener noreferrer'>
                Facebook
              </a>
            ) : null}{' '}
            &middot;{' '}
            {settings.instagramUrl ? (
              <a
                href={settings.instagramUrl}
                target='_blank'
                rel='noopener noreferrer'>
                Instagram
              </a>
            ) : null}
          </span>{' '}
        </p>
      </footer>
    </Fragment>
  );
};

export default Footer;
