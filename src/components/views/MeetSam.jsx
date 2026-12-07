import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { useScrollTop } from '@/lib/useScrollTop';
import { toParagraphs } from '@/lib/paragraphs';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';

const clamp = (n, lo, hi, fallback) =>
  typeof n === 'number' && !Number.isNaN(n) ? Math.min(hi, Math.max(lo, n)) : fallback;

const MeetSam = () => {
  const { meetSam, settings } = useContent();
  useScrollTop();
  const [lead, ...rest] = toParagraphs(meetSam.bio);
  // Photo size and edge fade are set in Sanity (Meet Sam > Photo).
  const fade = clamp(meetSam.photoFadePercent, 0, 60, 25);
  const width = clamp(meetSam.photoWidthPercent, 25, 65, 45);

  return (
    <Page>
      <title>{`${meetSam.heading} - ${settings.businessName}`}</title>
      <PageHeader title={meetSam.heading} />

      <div
        className='meet-grid pt-4 md:pt-2'
        style={{ '--fade': `${fade}%`, '--photo-w': `${width}%` }}>
        {meetSam.photoUrl ? (
          <div className='relative order-first min-h-[26rem] md:order-2 md:min-h-[36rem]'>
            <div className='photo-fade absolute inset-0'>
              <img
                src={meetSam.photoUrl}
                alt=''
                className='size-full object-cover'
                style={{ objectPosition: meetSam.photoFocus || '50% 40%' }}
              />
            </div>
          </div>
        ) : null}

        <div className='px-4 pb-4 pt-8 md:order-1 md:pb-8 md:pl-[max(1rem,calc((100vw-72rem)/2+1rem))] md:pr-12 md:pt-6'>
          <div className='max-w-2xl'>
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
              {meetSam.primaryButtonText ? (
                <Button asChild className='h-11 px-6 text-base'>
                  <Link to='/order'>{meetSam.primaryButtonText}</Link>
                </Button>
              ) : null}
              {meetSam.secondaryButtonText ? (
                <Button
                  asChild
                  variant='outline'
                  className='h-11 border-input px-6 text-base'>
                  <Link to='/full-menu'>{meetSam.secondaryButtonText}</Link>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
};

export default MeetSam;
