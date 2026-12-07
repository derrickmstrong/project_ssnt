import React, { Fragment } from 'react';

import BackToTop from './BackToTop';
import { useContent } from '../data/ContentContext';

const Footer = () => {
  const { settings } = useContent();
  return (
    <Fragment>
      <footer className='container'>
        <p className='float-right'>
          <BackToTop showAt={100}>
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
