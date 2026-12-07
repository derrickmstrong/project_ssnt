import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { useScrollTop } from '@/lib/useScrollTop';
import Paragraphs from '../Paragraphs';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';

const MeetSam = () => {
  const { meetSam } = useContent();
  useScrollTop();
  return (
    <div className='pb-8'>
      <title>Meet Sam - Sam's Sweets & Treats</title>
      <PageHeader title={meetSam.heading} />
      <div className='mx-auto grid max-w-6xl items-start gap-10 px-4 pt-8 md:grid-cols-[18rem_1fr] md:gap-14'>
        {meetSam.photoUrl ? (
          <img
            src={meetSam.photoUrl}
            width='350'
            height='350'
            alt=''
            className='mx-auto aspect-square w-64 rounded-full object-cover shadow-lg ring-4 ring-card md:w-72'
          />
        ) : null}
        <div className='max-w-prose'>
          <Paragraphs
            text={meetSam.bio}
            className='mb-5 mt-0 text-lg leading-8 text-foreground/85'
          />
          <Button asChild className='mt-2 h-11 px-6 text-base'>
            <Link to='/order'>Order something sweet</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MeetSam;
