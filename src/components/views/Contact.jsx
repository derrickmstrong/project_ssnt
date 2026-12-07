import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useScrollTop } from '@/lib/useScrollTop';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import { SocialLinks, telHref } from '../site/social';
import { useContent } from '../../data/ContentContext';

const ContactCard = ({ icon: Icon, label, children }) => (
  <div className='flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md md:p-6'>
    <span className='flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground'>
      <Icon className='size-5' aria-hidden />
    </span>
    <div className='min-w-0'>
      <p className='m-0 text-sm text-muted-foreground'>{label}</p>
      {children}
    </div>
  </div>
);

const valueClass =
  'block break-words font-heading text-xl font-semibold text-foreground no-underline hover:underline md:text-2xl';

const Contact = () => {
  const { settings, contact } = useContent();
  useScrollTop();
  return (
    <Page>
      <title>{`${contact.heading} - ${settings.businessName}`}</title>
      <PageHeader title={contact.heading}>
        {contact.intro ? (
          <p className='mb-0 mt-3 max-w-md text-lg text-muted-foreground'>{contact.intro}</p>
        ) : null}
      </PageHeader>

      <div className='mx-auto grid max-w-6xl gap-6 px-4 pt-6 md:grid-cols-[3fr_2fr] md:items-start'>
        <div className='flex flex-col gap-4'>
          {settings.phone ? (
            <ContactCard icon={Phone} label={contact.phoneLabel}>
              <a href={telHref(settings.phone)} className={valueClass}>
                {settings.phone}
              </a>
            </ContactCard>
          ) : null}
          {settings.email ? (
            <ContactCard icon={Mail} label={contact.emailLabel}>
              <a href={`mailto:${settings.email}`} className={valueClass}>
                {settings.email}
              </a>
            </ContactCard>
          ) : null}
          <div className='flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 md:p-6'>
            <div>
              <p className='m-0 text-sm text-muted-foreground'>{contact.socialLabel}</p>
              <p className='m-0 font-heading text-xl font-semibold md:text-2xl'>
                {contact.socialHeading}
              </p>
            </div>
            <SocialLinks />
          </div>
        </div>

        <aside className='relative overflow-hidden rounded-3xl bg-brownie p-7 text-creamy shadow-xl md:sticky md:top-28 md:p-9 md:pt-20'>
          <span className='floaty pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-secondary/25 blur-2xl' aria-hidden='true' />
          <h2 className='relative m-0 font-script text-5xl font-normal leading-tight'>
            {contact.orderCardHeading}
          </h2>
          <p className='relative mb-6 mt-3 whitespace-pre-line text-lg text-creamy/90'>{contact.orderCardBody}</p>
          <Button asChild className='relative h-12 px-7 text-base'>
            <Link to='/order'>{contact.orderCardButton}</Link>
          </Button>
          <p className='relative mb-0 mt-5 text-sm text-creamy/90'>
            {contact.menuLinkLead}{' '}
            <Link
              to='/full-menu'
              className='font-semibold text-creamy underline decoration-secondary decoration-2 underline-offset-4'>
              {contact.menuLinkText}
            </Link>
          </p>
        </aside>
      </div>
    </Page>
  );
};

export default Contact;
