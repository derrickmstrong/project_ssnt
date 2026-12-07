import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Phone } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useContent } from '../../data/ContentContext';
import { telHref } from './SiteDialogs';

const itemClass =
  'flex w-full items-center rounded-lg px-3 py-3.5 text-left text-lg font-medium text-foreground no-underline transition-colors hover:bg-muted';

// Slide-in drawer for small screens. Big tap targets, with Order Now pinned
// to the bottom where a thumb reaches it.
const MobileMenu = ({ links, onOpenDialog }) => {
  const { settings } = useContent();
  const [open, setOpen] = useState(false);

  const openDialog = (name) => {
    setOpen(false);
    onOpenDialog(name);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          className='ml-auto size-11 md:hidden'
          aria-label='Open menu'>
          <Menu className='size-6' aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side='right' className='w-[85vw] gap-0 p-0'>
        <SheetHeader className='border-b border-border p-4'>
          <SheetTitle className='font-script text-2xl font-normal'>
            {settings.businessName}
          </SheetTitle>
          <SheetDescription className='sr-only'>Site navigation</SheetDescription>
        </SheetHeader>

        <nav aria-label='Mobile' className='flex-1 overflow-y-auto p-2'>
          <ul className='m-0 flex list-none flex-col gap-0.5 p-0'>
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={itemClass} onClick={() => setOpen(false)}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type='button'
                className={itemClass}
                onClick={() => openDialog('prices')}>
                Price List
              </button>
            </li>
            <li>
              <button
                type='button'
                className={itemClass}
                onClick={() => openDialog('contact')}>
                Contact
              </button>
            </li>
          </ul>
        </nav>

        <div className='flex flex-col gap-3 border-t border-border p-4'>
          <Button asChild className='h-12 text-base'>
            <Link to='/order' onClick={() => setOpen(false)}>
              Order Now
            </Link>
          </Button>
          {settings.phone ? (
            <Button asChild variant='outline' className='h-11 text-base'>
              <a href={telHref(settings.phone)}>
                <Phone aria-hidden /> Call {settings.phone}
              </a>
            </Button>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;
