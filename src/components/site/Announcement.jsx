import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useContent } from '../../data/ContentContext';

const TONES = {
  celebrate: 'bg-primary text-primary-foreground',
  notice: 'bg-secondary text-secondary-foreground',
  closed: 'bg-brownie text-creamy',
};

const stored = (key) => {
  try {
    return sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
};

// Site-wide banner for specials, closings and the like. The owner turns it on
// and off (and writes the message) in Sanity > Site Settings > Announcement.
// Visitors can dismiss it; a new message shows again.
const Announcement = () => {
  const { settings } = useContent();
  const text = settings.announcementText;
  const key = `ssnt-announce:${text}`;
  const [closed, setClosed] = useState(() => stored(key));
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setClosed(stored(key));
  }
  if (!settings.announcementEnabled || !text || closed) return null;

  const url = settings.announcementLinkUrl || '';
  const external = /^https?:\/\//.test(url);
  const linkClass = 'font-semibold underline underline-offset-4';
  return (
    <div role='region' aria-label='Announcement' className={cn('relative px-10 py-2.5 text-center text-sm font-medium', TONES[settings.announcementTone] || TONES.celebrate)}>
      <span>{text}</span>
      {settings.announcementLinkText && url ? (
        <>
          {' '}
          {external ? (
            <a href={url} className={linkClass}>{settings.announcementLinkText}</a>
          ) : (
            <Link to={`/${url.replace(/^\/#?\/?/, '')}`} className={linkClass}>{settings.announcementLinkText}</Link>
          )}
        </>
      ) : null}
      <button
        type='button'
        aria-label='Dismiss announcement'
        onClick={() => {
          try { sessionStorage.setItem(key, '1'); } catch { /* ignore */ }
          setClosed(true);
        }}
        className='absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full hover:bg-black/10'>
        <X className='size-4' />
      </button>
    </div>
  );
};

export default Announcement;
