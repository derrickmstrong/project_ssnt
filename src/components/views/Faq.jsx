import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useScrollTop } from '@/lib/useScrollTop';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';

const Faq = () => {
  const { faq, settings } = useContent();
  useScrollTop();
  return (
    <Page>
      <title>{`${faq.heading} - ${settings.businessName}`}</title>
      <PageHeader title={faq.heading}>
        {faq.intro ? <p className='mb-0 mt-3 max-w-md text-lg text-muted-foreground'>{faq.intro}</p> : null}
      </PageHeader>

      <div className='mx-auto max-w-6xl px-4 pt-6'>
        <div className='flex flex-col gap-3'>
          {(faq.items || []).map((item) => (
            <details key={item.question} className='group rounded-2xl border border-border bg-card open:shadow-md'>
              <summary className='flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-heading text-lg font-semibold md:p-6 md:text-xl [&::-webkit-details-marker]:hidden'>
                {item.question}
                <ChevronDown className='size-5 shrink-0 transition-transform group-open:rotate-180' aria-hidden />
              </summary>
              <p className='m-0 whitespace-pre-line px-5 pb-5 text-foreground/85 md:px-6 md:pb-6'>{item.answer}</p>
            </details>
          ))}
        </div>

        <div className='mt-10 rounded-3xl bg-brownie p-6 text-creamy md:p-8'>
          <h2 className='m-0 font-script text-4xl font-normal md:text-5xl'>{faq.ctaHeading}</h2>
          {faq.ctaBody ? <p className='mb-0 mt-2 text-creamy/80'>{faq.ctaBody}</p> : null}
          <Button asChild className='mt-5 h-11 px-6 text-base'>
            <Link to='/contact'>{faq.ctaButton}</Link>
          </Button>
        </div>
      </div>
    </Page>
  );
};

export default Faq;
