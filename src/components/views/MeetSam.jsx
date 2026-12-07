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
  // Intro and Body are separate fields. Older content kept it all in one "bio".
  const legacy = meetSam.intro || meetSam.body ? [] : toParagraphs(meetSam.bio);
  const lead = meetSam.intro || legacy[0];
  const rest = meetSam.intro || meetSam.body ? toParagraphs(meetSam.body) : legacy.slice(1);
  // Photo size and edge fade are set in Sanity (Meet Sam > Photo).
  const fade = clamp(meetSam.photoFadePercent, 0, 40, 10);
  const width = clamp(meetSam.photoWidthPercent, 25, 65, 45);
  const vertical = clamp(meetSam.photoVerticalPercent, 0, 100, 80);
  const focusX = (meetSam.photoFocus || '50% 40%').split(' ')[0];
  const strength = clamp(meetSam.photoOpacityPercent, 10, 100, 65);

  return (
    <Page>
      <title>{`${meetSam.heading} - ${settings.businessName}`}</title>
      {/* The photo runs the full height of the page on the right (no drip on this page). */}
      <div className='meet-grid relative -mb-10 md:-mb-14' style={{ '--fade': `${fade}%`, '--photo-w': `${width}%` }}>
        <PageHeader title={meetSam.heading} noDrip />

        {meetSam.photoUrl ? (
          <div className='relative min-h-[26rem] md:absolute md:inset-y-0 md:right-0 md:min-h-0 md:w-[var(--photo-w)]'>
            <div className='photo-fade-side absolute inset-0 overflow-hidden' style={{ opacity: strength / 100 }}>
              {/* The picture is 12% taller than its frame so it has room to slide up. */}
              <img
                src={meetSam.photoUrl}
                alt=''
                className='absolute inset-x-0 w-full object-cover'
                style={{ height: '112%', top: `-${(vertical * 12) / 100}%`, objectPosition: `${focusX} 40%` }}
              />
            </div>
          </div>
        ) : null}

        <div className='relative px-4 pb-4 pt-8 md:pb-8 md:pl-[max(1rem,calc((100vw-72rem)/2+1rem))] md:pr-[calc(var(--photo-w)+2rem)] md:pt-2'>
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
