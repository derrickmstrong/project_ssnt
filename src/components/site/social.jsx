import React from 'react';
import { useContent } from '../../data/ContentContext';

const asset = (file) => `${process.env.PUBLIC_URL}/assets/${file}`;

export const telHref = (phone) => `tel:${(phone || '').replace(/\D/g, '')}`;

// Facebook and Instagram icon links.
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
