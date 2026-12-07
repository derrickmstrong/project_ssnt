import React, { useState } from 'react';

import { cn } from '@/lib/utils';
import { useScrollTop } from '@/lib/useScrollTop';
import { useContent } from '../../data/ContentContext';
import { LAYOUTS } from '../home/layouts';

const KEY = 'ssnt-home-layout';
const read = () => {
  try {
    return new URLSearchParams(window.location.search).get('layout') || localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

// The Home layout is chosen in Sanity (Home Page > Layout). While deciding, a
// small picker lets you flip between the four options; it can be hidden in
// Sanity with "Show layout picker".
const Home = () => {
  const { settings, home } = useContent();
  useScrollTop();
  const [choice, setChoice] = useState(() => read() || home.layout || LAYOUTS[0].id);
  const current = LAYOUTS.find((l) => l.id === choice) || LAYOUTS[0];
  const { Component } = current;
  const pick = (id) => {
    setChoice(id);
    try {
      localStorage.setItem(KEY, id);
    } catch {
      /* ignore */
    }
  };

  return (
    <div>
      <title>{settings.businessName}</title>
      <Component />
      {home.showLayoutPicker !== false ? (
        <div
          role='group'
          aria-label='Home page layout'
          className='fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-full border border-border bg-background/95 p-1 shadow-lg backdrop-blur md:bottom-5'>
          {LAYOUTS.map((l, i) => (
            <button
              key={l.id}
              type='button'
              aria-pressed={current.id === l.id}
              onClick={() => pick(l.id)}
              className={cn(
                'h-9 whitespace-nowrap rounded-full px-3 text-sm font-medium transition-colors',
                current.id === l.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground/80 hover:bg-muted'
              )}>
              <span className='md:hidden'>{i + 1}</span>
              <span className='hidden md:inline'>{`${i + 1}. ${l.label}`}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default Home;
