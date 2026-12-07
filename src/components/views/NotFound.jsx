import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { useScrollTop } from '@/lib/useScrollTop';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';

const NotFound = () => {
  const { settings } = useContent();
  useScrollTop();
  return (
    <Page>
      <title>{`Page not found - ${settings.businessName}`}</title>
      <meta name='robots' content='noindex' />
      <PageHeader title='404' />
      <div className='mx-auto max-w-6xl px-4 pb-10 pt-2'>
        <h2 className='m-0 font-heading text-3xl font-semibold md:text-4xl'>{settings.notFoundHeading}</h2>
        <p className='mb-0 mt-3 max-w-xl text-lg text-muted-foreground'>{settings.notFoundText}</p>
        <div className='mt-6 flex flex-wrap gap-3'>
          <Button asChild className='h-11 px-6 text-base'>
            <Link to='/'>{settings.notFoundButton}</Link>
          </Button>
          <Button asChild variant='outline' className='h-11 px-6 text-base'>
            <Link to='/full-menu'>{settings.navMenuLabel}</Link>
          </Button>
        </div>
      </div>
    </Page>
  );
};

export default NotFound;
