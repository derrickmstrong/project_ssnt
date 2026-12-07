import React, { createContext, useContext, useEffect, useState } from 'react';
import { fallback } from './fallback';
import { fetchContent, listenForChanges, today } from './sanity';

const CACHE_KEY = 'ssnt-content-v1';
const TIMEOUT_MS = 5000;
const POLL_MS = 60000;

// Sanity content wins section-by-section; anything missing falls back to the
// bundled content, so the site never renders empty.
const merge = (live) => ({
  settings: { ...fallback.settings, ...(live.settings || {}) },
  menu: live.menu || fallback.menu,
  gallery: live.gallery || fallback.gallery,
  home: { ...fallback.home, ...(live.home || {}) },
  meetSam: { ...fallback.meetSam, ...(live.meetSam || {}) },
  thankYou: { ...fallback.thankYou, ...(live.thankYou || {}) },
  specials: live.specials || fallback.specials,
});

const readCache = () => {
  try {
    const cached = JSON.parse(window.localStorage.getItem(CACHE_KEY));
    return cached ? merge(cached) : null;
  } catch (e) {
    return null;
  }
};

const writeCache = (live) => {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(live));
  } catch (e) {
    // Storage full or blocked (private mode). Not important.
  }
};

const ContentContext = createContext(merge({}));

export const ContentProvider = ({ children }) => {
  // A cached copy shows instantly on repeat visits, then refreshes in the background.
  const [content, setContent] = useState(readCache);

  useEffect(() => {
    let controller = null;
    let debounce = null;

    const load = (fresh) => {
      if (controller) controller.abort();
      const ctrl = new AbortController();
      controller = ctrl;
      const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
      fetchContent(ctrl.signal, fresh)
        .then((live) => {
          writeCache(live);
          setContent(merge(live));
        })
        .catch(() => {
          // Offline or Sanity unreachable: keep any cached content, else use the fallback.
          setContent((current) => current || merge({}));
        })
        .then(() => clearTimeout(timer));
    };

    load(false);

    // Live updates: a publish in Sanity pushes an event, and we refetch from the
    // live API (not the CDN, which may still hold the old copy for a few seconds).
    const stopListening = listenForChanges(() => {
      clearTimeout(debounce);
      debounce = setTimeout(() => load(true), 500);
    });

    // Safety nets: if the push connection drops, catch up when the tab regains
    // focus and every minute while it is open.
    const onVisible = () => {
      if (document.visibilityState === 'visible') load(true);
    };
    document.addEventListener('visibilitychange', onVisible);
    const poll = setInterval(() => {
      if (document.visibilityState === 'visible') load(true);
    }, POLL_MS);

    return () => {
      stopListening();
      clearTimeout(debounce);
      clearInterval(poll);
      document.removeEventListener('visibilitychange', onVisible);
      if (controller) controller.abort();
    };
  }, []);

  if (!content) {
    return (
      <div
        className='d-flex justify-content-center align-items-center'
        style={{ minHeight: '100vh' }}>
        <div className='spinner-border' role='status'>
          <span className='sr-only'>Loading...</span>
        </div>
      </div>
    );
  }
  return (
    <ContentContext.Provider value={content}>{children}</ContentContext.Provider>
  );
};

export const useContent = () => useContext(ContentContext);

// Specials are filtered on the server, but a cached copy can be stale.
export const activeSpecials = (specials) => {
  const now = today();
  return specials.filter((s) => s.startDate <= now && s.endDate >= now);
};
