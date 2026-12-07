import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useContent, activeSpecials } from '../../data/ContentContext';
import MobileMenu from './MobileMenu';
import SiteDialogs from './SiteDialogs';

export const NAV_LINKS = [
  { label: 'Menu', to: '/full-menu' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Meet Sam', to: '/meet-sam' },
];

const linkClass =
  'rounded-md px-3 py-2 text-sm font-medium text-foreground/75 no-underline transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground';

const Header = () => {
  const { settings, specials } = useContent();
  const [dialog, setDialog] = useState(null);
  const hasSpecials = activeSpecials(specials).length > 0;

  return (
    <header>
      {hasSpecials ? (
        <button
          type='button'
          onClick={() => setDialog('specials')}
          className='flex w-full items-center justify-center gap-2 bg-secondary px-4 py-2 text-center text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80'>
          <Sparkles className='size-4 shrink-0' aria-hidden />
          This month's specials are here. See what's new
        </button>
      ) : null}

      <div className='sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur'>
        <nav
          aria-label='Main'
          className='mx-auto flex h-16 max-w-6xl items-center gap-2 px-4'>
          <Link
            to='/'
            className='mr-2 flex items-center gap-2.5 text-foreground no-underline'>
            <img
              src={`${process.env.PUBLIC_URL}/assets/logo.png`}
              alt=''
              width='36'
              height='36'
            />
            <span className='font-script text-2xl leading-none'>
              {settings.businessName}
            </span>
          </Link>

          <ul className='m-0 ml-auto hidden list-none items-center gap-1 p-0 md:flex'>
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} className={linkClass}>
                  {l.label}
                </NavLink>
              </li>
            ))}
            <li>
              <button
                type='button'
                className={linkClass}
                onClick={() => setDialog('prices')}>
                Price List
              </button>
            </li>
            <li>
              <button
                type='button'
                className={linkClass}
                onClick={() => setDialog('contact')}>
                Contact
              </button>
            </li>
          </ul>

          <Button asChild className='ml-3 hidden h-10 px-5 text-sm md:inline-flex'>
            <Link to='/order'>Order Now</Link>
          </Button>

          <MobileMenu links={NAV_LINKS} onOpenDialog={setDialog} />
        </nav>
      </div>

      <SiteDialogs open={dialog} onClose={() => setDialog(null)} />
    </header>
  );
};

export default Header;
