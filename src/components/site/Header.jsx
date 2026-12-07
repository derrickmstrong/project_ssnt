import Announcement from './Announcement';
import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useContent, activeSpecials } from '../../data/ContentContext';
import MobileMenu from './MobileMenu';
import SpecialsDialog from './SpecialsDialog';

// Page links, with wording from Sanity (Site Settings > Site-wide wording).
export const useNavLinks = () => {
  const { settings } = useContent();
  return [
    { label: settings.navMenuLabel, to: '/full-menu' },
    { label: settings.navGalleryLabel, to: '/gallery' },
    { label: settings.navMeetLabel, to: '/meet-sam' },
    { label: settings.navContactLabel, to: '/contact' },
  ];
};

const linkClass =
  'rounded-md px-3 py-2 text-sm font-medium text-foreground/75 no-underline transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground';

const Header = () => {
  const { settings, specials } = useContent();
  const [specialsOpen, setSpecialsOpen] = useState(false);
  const navLinks = useNavLinks();
  const hasSpecials = activeSpecials(specials).length > 0;

  return (
    <header className='contents'>
      <Announcement />
      {hasSpecials ? (
        <button
          type='button'
          onClick={() => setSpecialsOpen(true)}
          className='flex w-full items-center justify-center gap-2 bg-secondary px-4 py-2 text-center text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80'>
          <Sparkles className='size-4 shrink-0' aria-hidden />
          {settings.specialsBarText}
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
            {navLinks.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} className={linkClass}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <Button asChild className='ml-3 hidden h-10 px-5 text-sm md:inline-flex'>
            <Link to='/order'>{settings.orderButtonLabel}</Link>
          </Button>

          <MobileMenu links={navLinks} />
        </nav>
      </div>

      <SpecialsDialog open={specialsOpen} onClose={() => setSpecialsOpen(false)} />
    </header>
  );
};

export default Header;
