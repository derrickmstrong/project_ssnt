import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useContent } from '../../data/ContentContext';
import PriceList from './PriceList';
import Specials from './Specials';

const asset = (file) => `${process.env.PUBLIC_URL}/assets/${file}`;

export const telHref = (phone) => `tel:${(phone || '').replace(/\D/g, '')}`;

export const SocialLinks = ({ className = '' }) => {
  const { settings } = useContent();
  const items = [
    { href: settings.facebookUrl, icon: 'fb.png', label: 'Facebook' },
    { href: settings.instagramUrl, icon: 'ig.png', label: 'Instagram' },
  ].filter((i) => i.href);
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {items.map((i) => (
        <a
          key={i.label}
          href={i.href}
          target='_blank'
          rel='noopener noreferrer'
          aria-label={i.label}
          className='block rounded-full outline-offset-2 transition-transform hover:scale-105'>
          <img src={asset(i.icon)} alt='' width='40' height='40' />
        </a>
      ))}
    </div>
  );
};

const rowClass =
  'flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 text-base font-medium text-foreground no-underline transition-colors hover:bg-muted';

const ContactBody = ({ onClose }) => {
  const { settings } = useContent();
  return (
    <div className='flex flex-col gap-3'>
      {settings.phone ? (
        <a href={telHref(settings.phone)} className={rowClass}>
          <Phone className='size-5 text-primary-foreground' aria-hidden />
          {settings.phone}
        </a>
      ) : null}
      {settings.email ? (
        <a href={`mailto:${settings.email}`} className={rowClass}>
          <Mail className='size-5 text-primary-foreground' aria-hidden />
          {settings.email}
        </a>
      ) : null}
      <SocialLinks className='mt-1' />
      <Button asChild className='mt-2 h-11 text-base'>
        <Link to='/order' onClick={onClose}>
          Start an order
        </Link>
      </Button>
    </div>
  );
};

// The three popups opened from the header, drawer, footer and announcement bar.
// `open` is 'contact' | 'prices' | 'specials' | null.
const SiteDialogs = ({ open, onClose }) => {
  const close = (isOpen) => {
    if (!isOpen) onClose();
  };
  const content = 'max-h-[85vh] overflow-y-auto sm:max-w-md';
  return (
    <>
      <Dialog open={open === 'contact'} onOpenChange={close}>
        <DialogContent className={content}>
          <DialogHeader>
            <DialogTitle className='font-heading text-xl'>Get in touch</DialogTitle>
            <DialogDescription>
              Questions, quotes or custom ideas? We'd love to hear from you.
            </DialogDescription>
          </DialogHeader>
          <ContactBody onClose={onClose} />
        </DialogContent>
      </Dialog>

      <Dialog open={open === 'prices'} onOpenChange={close}>
        <DialogContent className={content}>
          <DialogHeader>
            <DialogTitle className='font-heading text-xl'>Price List</DialogTitle>
            <DialogDescription>
              Starting prices for our most popular treats.
            </DialogDescription>
          </DialogHeader>
          <PriceList onNavigate={onClose} />
        </DialogContent>
      </Dialog>

      <Dialog open={open === 'specials'} onOpenChange={close}>
        <DialogContent className={content}>
          <DialogHeader>
            <DialogTitle className='font-heading text-xl'>
              This Month's Specials
            </DialogTitle>
            <DialogDescription>Available for a limited time.</DialogDescription>
          </DialogHeader>
          <Specials />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SiteDialogs;
