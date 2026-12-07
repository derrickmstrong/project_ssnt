import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { useScrollTop } from '@/lib/useScrollTop';
import Paragraphs from '../Paragraphs';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';

const ThankYou = () => {
  const { thankYou, settings } = useContent();
  useScrollTop();
  return (
    <Page>
      <title>{`${thankYou.heading} - ${settings.businessName}`}</title>
      <PageHeader title={thankYou.heading} />
      <div className='mx-auto max-w-2xl px-4 pt-6'>
        <Paragraphs
          text={thankYou.body}
          className='mb-5 mt-0 text-lg leading-8 text-foreground/85'
        />
        <div className='mt-8 flex flex-wrap gap-3'>
          <Button asChild className='h-11 px-6 text-base'>
            <Link to='/'>{thankYou.homeButtonText}</Link>
          </Button>
          <Button asChild variant='outline' className='h-11 px-6 text-base'>
            <Link to='/gallery'>{thankYou.galleryButtonText}</Link>
          </Button>
        </div>
      </div>
    </Page>
  );
};

export default ThankYou;
