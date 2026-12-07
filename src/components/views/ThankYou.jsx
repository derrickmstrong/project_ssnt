import React from 'react';
import { Link, useLocation } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useScrollTop } from '@/lib/useScrollTop';
import Paragraphs from '../Paragraphs';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';

const ThankYou = () => {
  const { thankYou, settings } = useContent();
  useScrollTop();
  const { state } = useLocation();
  const recap = state && state.recap;
  return (
    <Page>
      <title>{`${thankYou.heading} - ${settings.businessName}`}</title>
      <PageHeader title={thankYou.heading} />
      <div className='mx-auto max-w-6xl px-4 pt-6'>
        <Paragraphs
          text={thankYou.body}
          className='mb-5 mt-0 max-w-3xl text-lg leading-8 text-foreground/85'
        />
        {recap ? (
          <Card className='mt-8 gap-4 py-6 text-base' data-order-recap>
            <CardHeader className='px-5'>
              <CardTitle className='font-heading text-xl font-semibold md:text-2xl'>{thankYou.recapHeading}</CardTitle>
            </CardHeader>
            <CardContent className='grid gap-3 px-5'>
              {recap.when ? <p className='m-0'>{recap.how}: {recap.when}</p> : null}
              {recap.lines.length ? (
                <ul className='m-0 grid list-none gap-1 p-0'>
                  {recap.lines.map((l) => <li key={l}>{l}</li>)}
                </ul>
              ) : null}
              {recap.total ? <p className='m-0 border-t border-border pt-3 font-semibold'>{recap.total}</p> : null}
              <p className='m-0 text-sm text-muted-foreground'>{thankYou.contactLine} {recap.email || recap.phone}.</p>
            </CardContent>
          </Card>
        ) : null}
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
