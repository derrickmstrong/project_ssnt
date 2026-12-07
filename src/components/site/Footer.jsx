import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Mail, Phone } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useContent } from '../../data/ContentContext';
import { useNavLinks } from './Header';
import { SocialLinks, telHref } from './social';

const footLink =
  'text-sm text-creamy/80 no-underline transition-colors hover:text-creamy hover:underline';

const Footer = () => {
  const { settings } = useContent();
  const navLinks = useNavLinks();
  return (
    <footer className='bg-brownie text-creamy'>
      <div className='mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-3'>
        <div>
          <Link to='/' className='flex w-fit items-center gap-2.5 text-creamy no-underline hover:text-creamy hover:no-underline hover:opacity-90'>
            <img
              src={`${process.env.PUBLIC_URL}/assets/logo.png`}
              alt=''
              width='44'
              height='44'
            />
            <span className='font-script text-3xl leading-none'>
              {settings.businessName}
            </span>
          </Link>
          <p className='mb-4 mt-3 max-w-xs text-sm text-creamy/70'>
            {settings.footerTagline}
          </p>
          <SocialLinks />
        </div>

        <nav aria-label='Footer'>
          <h2 className='mb-3 mt-0 font-heading text-base font-semibold'>
            {settings.footerExploreHeading}
          </h2>
          <ul className='m-0 flex list-none flex-col gap-2 p-0'>
            {navLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={footLink}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to='/order' className={footLink}>
                {settings.orderButtonLabel}
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className='mb-3 mt-0 font-heading text-base font-semibold'>
            {settings.footerContactHeading}
          </h2>
          <ul className='m-0 flex list-none flex-col gap-2 p-0'>
            {settings.phone ? (
              <li className='flex items-center gap-2'>
                <Phone className='size-4 text-creamy/70' aria-hidden />
                <a href={telHref(settings.phone)} className={footLink}>
                  {settings.phone}
                </a>
              </li>
            ) : null}
            {settings.email ? (
              <li className='flex items-center gap-2'>
                <Mail className='size-4 text-creamy/70' aria-hidden />
                <a href={`mailto:${settings.email}`} className={footLink}>
                  {settings.email}
                </a>
              </li>
            ) : null}
          </ul>
            <Button
              type='button'
              variant='ghost'
              size='sm'
              className='-ml-2.5 mt-4 text-creamy hover:bg-creamy/10 hover:text-creamy'
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <ArrowUp aria-hidden /> Back to top
            </Button>
        </div>
      </div>

      <div className='border-t border-creamy/15'>
        <div className='mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-sm text-creamy/70'>
          <p className='m-0'>
            &copy; {settings.copyrightStartYear}-{new Date().getFullYear()}{' '}
            {settings.businessName}
          </p>
          {settings.creditName ? (
            <p className='m-0'>
              {settings.creditLead}{' '}
              {settings.creditUrl ? (
                <a
                  href={settings.creditUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-creamy no-underline hover:text-primary hover:no-underline'>
                  {settings.creditName}
                </a>
              ) : (
                settings.creditName
              )}
            </p>
          ) : null}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
