import React from 'react';
import { render, wait, cleanup } from '@testing-library/react';
import App from './App';

// A snapshot of the real Sanity response, so tests don't need the network.
const RAW = require('./testFixtures/sanityResponse.json');

window.scrollTo = () => {};
// jsdom has no layout; the gallery lays out rows from its container width.
Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 1000 });

const mountAt = (route) => {
  window.location.hash = route;
  return render(<App />);
};

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('with Sanity content', () => {
  beforeEach(() => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve({ result: RAW }) })
    );
  });

  test('home', async () => {
    const { findByText, container } = mountAt('#/');
    await findByText('Welcome to SS&T');
    expect(container.textContent).toContain('Serving middle Georgia');
    expect(container.textContent).toContain('Super Talented');
    expect(container.querySelectorAll('#myCarousel .carousel-item').length).toBe(3);
  });

  test('full menu', async () => {
    const { findByText, container } = mountAt('#/full-menu');
    await findByText('Key Lime Supreme', { selector: '.full-menu-title' });
    expect(container.textContent).toContain('Classic Cake Flavors:');
    expect(container.textContent).toContain('Classic: $30/dozen');
    expect(container.textContent).toContain('Lemon Squares');
  });

  test('meet sam, thank you, order, gallery', async () => {
    let r = mountAt('#/meet-sam');
    await r.findByText('Meet Sam', { selector: 'h1' });
    expect(r.container.textContent).toContain('Always intrigued');
    cleanup();
    r = mountAt('#/thankyou');
    await r.findByText('Thank You', { selector: 'h1' });
    expect(r.container.querySelectorAll('.thank-you p').length).toBeGreaterThan(3);
    cleanup();
    r = mountAt('#/order');
    await wait(() => expect(r.container.querySelector('iframe')).not.toBeNull());
    expect(r.container.querySelector('iframe').src).toContain('jotform.com/201154754968160');
    cleanup();
    r = mountAt('#/gallery');
    await r.findByText('Gallery', { selector: 'h1' });
    await wait(() => expect(r.container.querySelectorAll('.ReactGridGallery_tile').length).toBe(70));
    const first = r.container.querySelector('.ReactGridGallery_tile img');
    expect(first.src).toContain('cdn.sanity.io/images/ivv3dymp');
  });

  test('nav + footer use settings, price list renders sizes', async () => {
    const { findByText, container } = mountAt('#/');
    await findByText('Welcome to SS&T');
    expect(container.textContent).toContain('205-719-6670');
    expect(container.textContent).toContain('8" Round');
    expect(container.textContent).toContain('Additional fees apply for decor');
    expect(container.querySelector('a[href="tel:2057196670"]')).not.toBeNull();
    expect(container.querySelector('footer').textContent).toContain('2015-');
  });
});

describe('when Sanity is unreachable', () => {
  test('falls back to bundled content', async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
    const { findByText, container } = mountAt('#/full-menu');
    await findByText('Key Lime Supreme', { selector: '.full-menu-title' });
    expect(container.textContent).toContain('Classic Cake Flavors:');
  });
});
