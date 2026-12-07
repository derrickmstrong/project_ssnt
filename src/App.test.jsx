import React from 'react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, waitFor, cleanup, fireEvent, screen } from '@testing-library/react';
import App from './App';

// A snapshot of the real Sanity response, so tests don't need the network.
import RAW from './testFixtures/sanityResponse.json';

window.scrollTo = () => {};
const mountAt = (route) => {
  window.history.pushState({}, '', route.replace(/^#/, ''));
  return render(<App />);
};

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('with Sanity content', () => {
  beforeEach(() => {
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve({ result: RAW }) })
    );
  });

  test('home', async () => {
    const { findByText, container } = mountAt('/');
    await findByText('Sam’s Sweets & Treats', { selector: 'h1' });
    expect(container.textContent).toContain('Serving middle Georgia');
    expect(container.textContent).toContain('Super Talented');
    // Page order: hero, Serving, how it works, Ask About Our, Instagram, kind words.
    const text = container.textContent;
    expect(text.indexOf('Serving middle Georgia')).toBeLessThan(text.indexOf('How ordering works'));
    expect(text.indexOf('How ordering works')).toBeLessThan(text.indexOf('Ask About Our'));
    expect(text.indexOf('Ask About Our')).toBeLessThan(text.indexOf('Follow along'));
    expect(text.indexOf('Follow along')).toBeLessThan(text.indexOf('Kind words'));
    expect(container.querySelectorAll('[data-hero-slide]').length).toBe(3);
    // Every page has the Order Now call to action in the header, hero and mobile bar.
    expect(container.querySelectorAll('a[href="/order"]').length).toBeGreaterThanOrEqual(3);
  });

  test('full menu', async () => {
    const { findByText, container } = mountAt('/full-menu');
    await findByText('Key Lime Supreme', { selector: 'h3' });
    expect(container.textContent).toContain('Choose any for our cupcakes and cakes');
    expect(container.textContent).toContain('Classic $30/dozen');
    expect(container.textContent).toContain('Lemon Squares');
    // The note lives in its own section at the bottom of the page.
    const note = container.querySelector('#menu-note');
    expect(note.textContent).toContain('Good to know');
    expect(container.querySelector('main').lastElementChild.contains(note)).toBe(true);
  });

  test('meet sam, thank you, order, gallery', async () => {
    let r = mountAt('/meet-sam');
    await r.findByText('Meet Sam', { selector: 'h1' });
    expect(r.container.textContent).toContain('Always intrigued');
    // Photo size and edge fade come from content (defaults 45% / 25%).
    const grid = r.container.querySelector('.meet-grid');
    expect(grid.style.getPropertyValue('--fade')).toBe('10%');
    expect(grid.style.getPropertyValue('--photo-w')).toBe('45%');
    // The whole photo is also washed back, not just its edges.
    expect(grid.querySelector('.photo-fade-side').style.opacity).toBe('0.65');
    cleanup();
    r = mountAt('/thankyou');
    await r.findByText('Thank You', { selector: 'h1' });
    expect(r.container.querySelectorAll('main p').length).toBeGreaterThan(3);
    cleanup();
    r = mountAt('/order');
    await waitFor(() => expect(r.container.querySelector('form')).not.toBeNull());
    expect(r.container.querySelector('iframe')).toBeNull();
    cleanup();
    r = mountAt('/gallery');
    await r.findByText('Gallery', { selector: 'h1' });
    await waitFor(() => expect(r.container.querySelectorAll('[data-gallery-tile]').length).toBe(22));
    fireEvent.click(r.getByRole('button', { name: 'Show more photos' }));
    await waitFor(() => expect(r.container.querySelectorAll('[data-gallery-tile]').length).toBe(46));
    fireEvent.click(r.getByRole('button', { name: 'Show more photos' }));
    await waitFor(() => expect(r.container.querySelectorAll('[data-gallery-tile]').length).toBe(70));
    expect(r.queryByRole('button', { name: 'Show more photos' })).toBeNull();
    // The Order and Instagram tiles sit in the grid with the photos.
    expect(r.container.querySelector('main a[href="/order"]')).not.toBeNull();
    const first = r.container.querySelector('[data-gallery-tile] img');
    expect(first.src).toContain('cdn.sanity.io/images/ivv3dymp');
  });

  test('header, footer and contact details use settings', async () => {
    const { findByText, container } = mountAt('/');
    await findByText('Sam’s Sweets & Treats', { selector: 'h1' });
    expect(container.querySelector('a[href="tel:2057196670"]')).not.toBeNull();
    expect(container.querySelector('footer').textContent).toContain('2015-');
    expect(container.querySelector('footer').textContent).toContain('205-719-6670');
    expect(container.querySelector('footer a[href="/"] img')).not.toBeNull();
    expect(container.querySelector('footer a[href="https://www.strategically-speaking.com"]').textContent).toBe('Strategically Speaking');
  });

  test('menu page shows sizes and pricing inline, with the decor note', async () => {
    const { findByText, container } = mountAt('/full-menu');
    await findByText('Key Lime Supreme', { selector: 'h3' });
    expect(container.querySelector('h1').textContent).toBe('Menu');
    expect(container.textContent).toContain('Sizes & pricing');
    expect(container.textContent).toContain('8" Round');
    expect(container.textContent).toContain('$65');
    expect(container.textContent).toContain('$85');
    // Identical flavor lists are shown once, in a Flavors panel.
    expect(container.textContent).toContain('Choose any for our cupcakes and cakes');
    expect(container.textContent.match(/Key Lime Surprise/g).length).toBe(1);
    expect(container.textContent).toContain('Additional fees apply for decor');
    // There is no separate Price List any more.
    expect(screen.queryByRole('button', { name: 'Price List' })).toBeNull();
  });

  test('contact page shows phone, email and an order link', async () => {
    const { findByText, container } = mountAt('/contact');
    await findByText('Contact', { selector: 'h1' });
    expect(container.querySelector('main a[href="tel:2057196670"]')).not.toBeNull();
    expect(container.querySelector('main a[href="mailto:orders@samsweetsandtreats.com"]')).not.toBeNull();
    expect(container.querySelector('main a[href="/order"]')).not.toBeNull();
  });

  test('faq page lists questions and links to contact', async () => {
    const { findByText, container } = mountAt('/faq');
    await findByText('FAQ', { selector: 'h1' });
    expect(container.querySelectorAll('details').length).toBeGreaterThanOrEqual(4);
    expect(container.textContent).toContain('How do I place an order?');
    expect(container.querySelector('main a[href="/contact"]')).not.toBeNull();
  });

  test('unknown addresses show the 404 page with a way home', async () => {
    const { findByText, container } = mountAt('/no-such-page');
    await findByText('Oops, that page got eaten', { selector: 'h2' });
    expect(container.querySelector('main a[href="/"]')).not.toBeNull();
    expect(container.querySelector('meta[name="robots"]')?.content ?? 'noindex').toBe('noindex');
  });

  test('nav has Menu and Contact pages, and no Price List', async () => {
    const { findByText, getByRole, queryByRole } = mountAt('/');
    await findByText('Sam’s Sweets & Treats', { selector: 'h1' });
    const nav = getByRole('navigation', { name: 'Main' });
    expect(nav.textContent).toContain('Menu');
    expect(nav.textContent).not.toContain('Menu & Prices');
    expect(nav.querySelector('a[href="/contact"]')).not.toBeNull();
    expect(queryByRole('button', { name: 'Price List' })).toBeNull();
  });

  test('mobile menu drawer lists pages and keeps Order Now in reach', async () => {
    const { findByText, getByRole } = mountAt('/');
    await findByText('Sam’s Sweets & Treats', { selector: 'h1' });
    fireEvent.click(getByRole('button', { name: 'Open menu' }));
    const drawer = await screen.findByRole('dialog');
    expect(drawer.textContent).toContain('Meet Sam');
    expect(drawer.textContent).toContain('Contact');
    expect(drawer.querySelector('a[href="/order"]')).not.toBeNull();
    expect(drawer.querySelector('a[href="tel:2057196670"]')).not.toBeNull();
  });

  test('sticky Order bar is hidden on the order page', async () => {
    let r = mountAt('/gallery');
    await r.findByText('Gallery', { selector: 'h1' });
    expect(r.container.querySelectorAll('.fixed.bottom-0').length).toBe(1);
    cleanup();
    r = mountAt('/order');
    await r.findByText('Order Now', { selector: 'h1' });
    expect(r.container.querySelectorAll('.fixed.bottom-0').length).toBe(0);
  });
});

describe('when Sanity is unreachable', () => {
  test('falls back to bundled content', async () => {
    global.fetch = vi.fn(() => Promise.reject(new Error('offline')));
    const { findByText, container } = mountAt('/full-menu');
    await findByText('Key Lime Supreme', { selector: 'h3' });
    expect(container.textContent).toContain('Choose any for our cupcakes and cakes');
  });
});

describe('announcement banner document', () => {
  const mount = (announcement, settings = {}) => {
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve({ result: { ...RAW, settings: { ...RAW.settings, ...settings }, announcement } }) })
    );
    return mountAt('/');
  };

  test('shows the banner from its own Studio item', async () => {
    mount({ enabled: true, text: 'Closed for Thanksgiving', tone: 'closed', linkText: 'Order early', linkUrl: '/order' });
    await waitFor(() => expect(screen.getByRole('region', { name: 'Announcement' }).textContent).toContain('Closed for Thanksgiving'));
    expect(screen.getByText('Order early').getAttribute('href')).toBe('/order');
  });

  test('turning it off there hides a banner still turned on in the old Site Settings fields', async () => {
    mount({ enabled: false, text: 'Hidden message' }, { announcementEnabled: true, announcementText: 'Old message' });
    await waitFor(() => expect(document.querySelector('header, nav')).not.toBeNull());
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByRole('region', { name: 'Announcement' })).toBeNull();
  });
});
