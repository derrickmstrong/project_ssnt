import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { useScrollTop } from '@/lib/useScrollTop';
import { toParagraphs } from '@/lib/paragraphs';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import Badge from '../site/Badge';
import { useContent } from '../../data/ContentContext';

const MeetSam = () => {
  const { meetSam } = useContent();
  useScrollTop();
  const [lead, ...rest] = toParagraphs(meetSam.bio);
  return (
    <Page>
      <title>Meet Sam - Sam's Sweets & Treats</title>
      <PageHeader title={meetSam.heading} />

      <div className='mx-auto grid max-w-6xl gap-12 px-4 pt-6 md:grid-cols-[1fr_20rem] md:gap-16 lg:grid-cols-[1fr_24rem]'>
        {meetSam.photoUrl ? (
          <div className='md:order-2 md:sticky md:top-24 md:self-start'>
            <Badge
              src={meetSam.photoUrl}
              position='42% 44%'
              zoom={1.3}
              className='mx-auto w-72 max-w-full md:w-full'
            />
          </div>
        ) : null}

        <div className='max-w-2xl md:order-1'>
          {lead ? (
            <p className='m-0 font-heading text-xl font-medium leading-relaxed md:text-2xl'>
              {lead}
            </p>
          ) : null}
          <div className='mt-6 flex flex-col gap-5 text-lg leading-8 text-foreground/85'>
            {rest.map((p) => (
              <p key={p} className='m-0'>
                {p}
              </p>
            ))}
          </div>
          <div className='mt-8 flex flex-wrap gap-3 border-t border-border pt-8'>
            <Button asChild className='h-11 px-6 text-base'>
              <Link to='/order'>Order something sweet</Link>
            </Button>
            <Button asChild variant='outline' className='h-11 border-input px-6 text-base'>
              <Link to='/full-menu'>See the menu</Link>
            </Button>
          </div>
        </div>
      </div>
    </Page>
  );
};

export default MeetSam;
