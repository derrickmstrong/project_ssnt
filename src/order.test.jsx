import React from 'react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, fireEvent, waitFor, screen } from '@testing-library/react';
import App from './App';
import handler, { validate } from '../api/order.js';
import couponHandler from '../api/coupon.js';
import RAW from './testFixtures/sanityResponse.json';
import { QUERY } from './data/sanity';

window.scrollTo = () => {};

// The real distance table is covered at the end; the other tests use delivery areas only.
vi.mock('./data/deliveryZips', () => ({ ZIP_MILES: {} }));

const sanityWith = (orderPage) => ({ ...RAW, orderPage });

const mockFetch = (raw, orderResponse) =>
  vi.fn((url, init) => {
    if (String(url).includes('/api/order')) {
      return Promise.resolve({ ok: orderResponse.ok, status: orderResponse.status || 200, json: () => Promise.resolve(orderResponse.body) });
    }
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ result: raw }) });
  });

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

const fillRequired = (container) => {
  const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  type('First name', 'Ada');
  type('Last name', 'Lovelace');
  type('Phone number', '2055551234');
  type('Email', 'ada@example.com');
  type('Date needed', '2027-01-15');
  fireEvent.change(container.querySelector('select[name="time"]'), { target: { value: '6:00 PM' } });
  const select = container.querySelector('[data-order-line] select');
  const first = select.options[1].value;
  fireEvent.change(select, { target: { value: first } });
  fillLine(container);
  return first;
};

// Picks the first choice in every list of the first item (quantity, size, flavor,
// icing...) and types design ideas when the item asks for them.
const fillLine = (container) => {
  const line = container.querySelector('[data-order-line]');
  [...line.querySelectorAll('select')].slice(1).forEach((sel) => {
    if (!sel.value && sel.options.length > 1) fireEvent.change(sel, { target: { value: sel.options[1].value } });
  });
  const design = line.querySelector('input[id^="of-design-"]');
  if (design) fireEvent.change(design, { target: { value: 'Blue sprinkles' } });
};

describe('order page', () => {
  test('shows the built-in form, not the Jotform', async () => {
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now' }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    expect(container.querySelector('iframe')).toBeNull();
  });

  test('missing required fields show the required message and nothing is sent', async () => {
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now' }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    await new Promise((r) => setTimeout(r, 2100));
    fireEvent.submit(container.querySelector('form'));
    await screen.findByText(/Please fill in the highlighted fields/);
    expect(container.querySelector('#of-first').getAttribute('aria-invalid')).toBe('true');
    // address is only needed for delivery
    expect(container.querySelector('#of-street').getAttribute('aria-invalid')).toBeNull();
  }, 15000);

  const pickItem = (container, name) => {
    const select = container.querySelector('[data-order-line] select');
    fireEvent.change(select, { target: { value: name } });
    return container.querySelector('[data-order-line]');
  };

  test('each chosen item needs its quantity, size, flavor and icing', async () => {
    const raw = sanityWith({ heading: 'Order Now', quantityOptions: ['1', '2'] });
    raw.menu = raw.menu.map((m) => (m.title === 'Cakes' ? { ...m, orderExtras: [{ label: 'Icing', options: ['Vanilla', 'Lemon'] }] } : m));
    global.fetch = mockFetch(raw, {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    const line = pickItem(container, 'Cakes');
    await new Promise((r) => setTimeout(r, 2100));
    fireEvent.submit(container.querySelector('form'));
    await screen.findByText(/Please fill in the highlighted fields/);
    ['of-qty-', 'of-size-', 'of-flv-', 'of-x-'].forEach((prefix) =>
      expect(line.querySelector(`[id^="${prefix}"][aria-invalid="true"]`), prefix).not.toBeNull()
    );
    // Plain Cakes ask for design ideas, but don't require them.
    expect(line.querySelector('input[id^="of-design-"]').getAttribute('aria-invalid')).toBeNull();
  }, 15000);

  test('design ideas: required for custom and tier cakes; not asked for lemon squares, tastings or specialty items', async () => {
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now' }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    for (const name of ['Custom Cakes', 'Tier Cakes']) {
      const line = pickItem(container, name);
      expect(line.querySelector('label[for^="of-design-"]').className).toContain("content-['*']");
    }
    // Specialty items are listed as cakes on the order form.
    for (const name of ['Lemon Squares', 'Cake Tastings', 'Cookies', 'Cookies w/Candy', 'Key Lime Supreme Cake', "Sam's Banana Pudding Cake"]) {
      const line = pickItem(container, name);
      expect(line.querySelector('input[id^="of-design-"]')).toBeNull();
    }
    // Edible-image cookies still ask (optional).
    expect(pickItem(container, 'Cookies w/Edible Image').querySelector('input[id^="of-design-"]')).not.toBeNull();
    pickItem(container, 'Custom Cakes');
    await new Promise((r) => setTimeout(r, 2100));
    fireEvent.submit(container.querySelector('form'));
    await screen.findByText(/Please fill in the highlighted fields/);
    expect(container.querySelector('input[id^="of-design-"]').getAttribute('aria-invalid')).toBe('true');
  }, 15000);

  test('menu items switched to hidden in Sanity are not fetched', () => {
    expect(QUERY).toContain('"menu": *[_id == "menu"][0].items[hidden != true]{');
  });

  test('an extra choice marked optional in Sanity can be left empty', async () => {
    const raw = sanityWith({ heading: 'Order Now', quantityOptions: ['1', '2'] });
    raw.menu = raw.menu.map((m) => (m.title === 'Pretzel Rods' ? { ...m, orderExtras: [{ label: 'Drizzle color', optional: true, options: ['None', 'Red'] }] } : m));
    global.fetch = mockFetch(raw, {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    // Quantity is marked required on the first item before anything is picked.
    expect(container.querySelector('label[for^="of-qty-"]').className).toContain("content-['*']");
    const line = pickItem(container, 'Pretzel Rods');
    expect(line.querySelector('label[for^="of-x-"]').className).not.toContain("content-['*']");
    await new Promise((r) => setTimeout(r, 2100));
    fireEvent.submit(container.querySelector('form'));
    await screen.findByText(/Please fill in the highlighted fields/);
    expect(line.querySelector('[id^="of-x-"]').getAttribute('aria-invalid')).toBeNull();
  }, 15000);

  test('cake tastings: pick cake flavors with checkboxes, up to the quantity', async () => {
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now', quantityOptions: ['1', '2', 'More than 10 (tell us in the notes)'] }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    const line = pickItem(container, 'Cake Tastings');
    const boxes = () => [...line.querySelectorAll('fieldset button[role="checkbox"]')];
    // The Cakes flavors, as checkboxes; nothing can be checked before a quantity.
    expect(line.querySelector('legend').textContent).toBe('Cake flavors');
    const cakes = RAW.menu.find((m) => m.title === 'Cakes');
    expect(boxes().length).toBe(cakes.flavors.length + cakes.specialtyFlavors.length);
    expect(boxes().every((b) => b.disabled)).toBe(true);

    const qty = line.querySelectorAll('select')[1];
    fireEvent.change(qty, { target: { value: '2' } });
    fireEvent.click(boxes()[0]);
    fireEvent.click(boxes()[1]);
    expect(boxes().filter((b) => b.getAttribute('aria-checked') === 'true').length).toBe(2);
    expect(boxes()[2].disabled).toBe(true);
    expect(line.textContent).toContain('Pick up to 2 (2/2)');

    // Lowering the quantity unchecks the extra flavor.
    fireEvent.change(qty, { target: { value: '1' } });
    expect(boxes().filter((b) => b.getAttribute('aria-checked') === 'true').length).toBe(1);
    // "More than 10" has no cap.
    fireEvent.change(qty, { target: { value: 'More than 10 (tell us in the notes)' } });
    expect(boxes().some((b) => b.disabled)).toBe(false);
  }, 15000);

  test('cake tastings need at least one flavor checked', async () => {
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now', quantityOptions: ['1', '2'] }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    const line = pickItem(container, 'Cake Tastings');
    fireEvent.change(line.querySelectorAll('select')[1], { target: { value: '2' } });
    await new Promise((r) => setTimeout(r, 2100));
    fireEvent.submit(container.querySelector('form'));
    await screen.findByText(/Please fill in the highlighted fields/);
    expect(line.querySelector('fieldset').getAttribute('aria-invalid')).toBe('true');
  }, 15000);

  test('delivery needs a state', async () => {
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now' }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    fireEvent.click(screen.getByLabelText('Delivery'));
    expect(container.querySelector('label[for="of-state"]').className).toContain("content-['*']");
    await new Promise((r) => setTimeout(r, 2100));
    fireEvent.submit(container.querySelector('form'));
    await screen.findByText(/Please fill in the highlighted fields/);
    expect(container.querySelector('#of-state').getAttribute('aria-invalid')).toBe('true');
  }, 15000);

  test('sending without a connected order service shows a friendly error', async () => {
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now' }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    fillRequired(container);
    await new Promise((r) => setTimeout(r, 2100));
    fireEvent.submit(container.querySelector('form'));
    await screen.findByText(/Something went wrong sending your request/);
  }, 15000);

  test('built-in form posts the request and goes to the thank-you page', async () => {
    vi.stubEnv('VITE_ORDER_ENDPOINT', 'https://example.test/api/order');
    const fetchMock = mockFetch(sanityWith({ heading: 'Order Now', }), { ok: true, body: { ok: true, id: 'order.x' } });
    global.fetch = fetchMock;
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    expect(container.querySelector('iframe')).toBeNull();

    // shadcn's Select keeps a hidden native <select> for forms; the helper drives that.
    const firstItem = fillRequired(container);

    await new Promise((r) => setTimeout(r, 2100)); // the bot-speed guard
    fireEvent.submit(container.querySelector('form'));
    await waitFor(() => expect(window.location.pathname).toBe('/thankyou'));
    await waitFor(() => expect(document.querySelector('[data-order-recap]')).not.toBeNull());
    expect(document.querySelector('[data-order-recap]').textContent).toContain('ada@example.com');
    const call = fetchMock.mock.calls.find(([u]) => String(u).includes('/api/order'));
    const sent = JSON.parse(call[1].body);
    expect(sent.firstName).toBe('Ada');
    expect(sent.items.length).toBe(1);
    expect(sent.items[0].item).toBe(firstItem);
    expect(sent.items[0]).toHaveProperty('flavor');
    expect(sent.items[0]).toHaveProperty('design');
  }, 15000);

  test('flavor, size and extra lists follow the chosen item, using the data from Sanity', async () => {
    const withFlavors = RAW.menu.find((m) => (m.flavors || []).length);
    const raw = {
      ...RAW,
      menu: RAW.menu.map((m) =>
        m.title === withFlavors.title
          ? { ...m, orderQuantityLabel: 'Dozen', sizes: [{ label: '8" Round', price: '$65' }], orderExtras: [{ label: 'Icing', options: ['Vanilla', 'Cream Cheese'] }] }
          : m
      ),
    };
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now' }), {});
    global.fetch = vi.fn((url) =>
      Promise.resolve({ ok: true, json: () => Promise.resolve({ result: { ...raw, orderPage: { heading: 'Order Now' } } }) })
    );
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    const line = () => container.querySelector('[data-order-line]');
    const selects = () => Array.from(line().querySelectorAll('select'));
    const optionsOf = (sel) => Array.from(sel.options).map((o) => o.value).filter(Boolean);
    // Before an item is chosen there is only the item list and the quantity list.
    expect(selects().length).toBe(2);
    expect(optionsOf(selects()[1])).toContain('10');
    fireEvent.change(selects()[0], { target: { value: withFlavors.title } });
    await waitFor(() => expect(selects().length).toBeGreaterThan(2));
    const lists = selects().map(optionsOf);
    expect(lists.some((l) => l.includes('8" Round'))).toBe(true); // size
    expect(lists.some((l) => withFlavors.flavors.filter(Boolean).every((f) => l.includes(f)))).toBe(true); // flavor
    expect(lists.some((l) => l.includes('Cream Cheese'))).toBe(true); // extra (Icing)
    expect(screen.getByText('Dozen')).toBeTruthy(); // quantity label
    // Design ideas is its own field.
    expect(screen.getAllByLabelText('Design ideas').length).toBe(1);
  });

  test('summary prices the order, adds the add-ons from Sanity, and Clear starts the first item over', async () => {
    const raw = {
      ...RAW,
      menu: [{ title: 'Cookies', category: 'treat', price: '$20/dozen', sizes: [], flavors: [], specialtyFlavors: [] }],
      orderPage: {
        heading: 'Order Now',
        tableSetupFee: 40,
        deliveryZones: [{ label: 'Nearby', fee: 10, startingAt: false }, { label: 'Far away', fee: 30, startingAt: true }],
      },
    };
    global.fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ result: raw }) }));
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    const summary = () => container.querySelector('[data-order-summary]');
    expect(summary().textContent).toContain('Choose an item to see your estimate.');

    const line = () => container.querySelector('[data-order-line]');
    fireEvent.change(line().querySelectorAll('select')[0], { target: { value: 'Cookies' } });
    await waitFor(() => expect(summary().textContent).toContain('Choose how many to see the price'));
    fireEvent.change(line().querySelectorAll('select')[1], { target: { value: '2' } });
    await waitFor(() => expect(summary().querySelector('[data-summary-total]').textContent).toBe('$40'));

    // Add-ons use the fees set in Sanity.
    fireEvent.click(screen.getByLabelText('Add table setup'));
    await waitFor(() => expect(summary().querySelector('[data-summary-total]').textContent).toBe('$80'));
    fireEvent.click(screen.getByLabelText('Delivery'));
    const zone = await waitFor(() => {
      const el = Array.from(container.querySelectorAll('select')).find((x) => Array.from(x.options).some((o) => o.value.startsWith('Far away')));
      expect(el).toBeTruthy();
      return el;
    });
    fireEvent.change(zone, { target: { value: Array.from(zone.options).find((o) => o.value.startsWith('Far away')).value } });
    await waitFor(() => expect(summary().querySelector('[data-summary-total]').textContent).toBe('starting at $110'));

    // Clear empties the first item but leaves the add-ons.
    fireEvent.click(screen.getByRole('button', { name: /Clear/ }));
    await waitFor(() => expect(summary().querySelectorAll('[data-summary-row]').length).toBe(0));
    expect(summary().querySelector('[data-summary-total]').textContent).toBe('starting at $70');
    expect(screen.getByRole('button', { name: 'Send Order Request' })).toBeTruthy();
  }, 15000);

  test('built-in form highlights fields the server rejects', async () => {
    vi.stubEnv('VITE_ORDER_ENDPOINT', 'https://example.test/api/order');
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now', }), { ok: false, status: 400, body: { ok: false, fields: ['email'] } });
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    await new Promise((r) => setTimeout(r, 2100));
    fireEvent.submit(container.querySelector('form'));
    await screen.findByText('Please fill in the highlighted fields.');
  }, 15000);
});

describe('api/order validate', () => {
  const good = { firstName: 'Ada', lastName: 'L', phone: '205-555-1234', email: 'a@b.co', date: '2027-01-15', time: '10:00 AM', fulfillment: 'pickup', items: [{ item: 'Cupcakes', quantity: '12', flavor: 'Vanilla', design: 'Blue sprinkles' }] };
  test('accepts a good order and trims it', () => {
    const r = validate({ ...good, firstName: '  Ada  ' });
    expect(r.order.firstName).toBe('Ada');
    expect(r.order.items[0]).toMatchObject({ flavor: 'Vanilla', design: 'Blue sprinkles' });
  });
  test('delivery without a state is turned away', () => {
    const r = validate({ ...good, fulfillment: 'delivery', street: '1 Main', city: 'Macon', zip: '31076', deliveryArea: 'x' });
    expect(r.errors).toContain('state');
  });
  test('keeps size, extra choices, delivery area and table setup', () => {
    const r = validate({
      ...good,
      time: '10:00 AM', fulfillment: 'delivery', street: '1 Main', city: 'Macon', state: 'GA', zip: '31076', deliveryArea: 'Within zip code 31076 ($0)', tableSetup: true,
      items: [{ item: 'Cakes', quantity: '2', size: '8" Round', flavor: 'Lemon', extras: [{ label: 'Icing', value: 'Cream Cheese' }, { label: '', value: 'x' }] }],
    });
    expect(r.order.tableSetup).toBe(true);
    expect(r.order.deliveryArea).toContain('31076');
    expect(r.order.items[0].size).toBe('8" Round');
    expect(r.order.items[0].extras).toEqual([{ label: 'Icing', value: 'Cream Cheese' }]);
  });
  test('lists every missing field', () => {
    const r = validate({ fulfillment: 'delivery', items: [] });
    expect(r.errors).toEqual(expect.arrayContaining(['firstName', 'lastName', 'phone', 'email', 'date', 'items', 'street', 'city', 'zip']));
  });
  test('delivery needs an address, pickup does not', () => {
    expect(validate(good).order).toBeTruthy();
    expect(validate({ ...good, fulfillment: 'delivery' }).errors).toContain('street');
  });
});

describe('api/order handler', () => {
  const res = () => {
    const r = { headers: {}, setHeader: (k, v) => (r.headers[k] = v), status: (c) => ((r.code = c), r), json: (b) => ((r.body = b), r), end: () => r };
    return r;
  };
  const body = { firstName: 'Ada', lastName: 'L', phone: '2055551234', email: 'a@b.co', date: '2027-01-15', time: '10:00 AM', fulfillment: 'pickup', items: [{ item: 'Cupcakes' }] };
  beforeEach(() => {
    process.env.SANITY_WRITE_TOKEN = 'tok';
    delete process.env.RESEND_API_KEY;
    delete process.env.ORDER_FROM_EMAIL;
  });

  test('saves a private order.<id> document and skips email without a Resend key', async () => {
    const calls = [];
    global.fetch = vi.fn((url, init) => {
      calls.push([String(url), init]);
      return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
    });
    const r = res();
    await handler({ method: 'POST', headers: { origin: 'https://samsweetsandtreats.com' }, body }, r);
    expect(r.code).toBe(200);
    expect(r.body.ok).toBe(true);
    expect(r.body.emailed).toBe(false);
    expect(calls.length).toBe(1);
    const mutation = JSON.parse(calls[0][1].body).mutations[0].create;
    expect(mutation._id).toMatch(/^order\.[0-9a-f]{24}$/);
    expect(mutation._type).toBe('order');
    expect(mutation.status).toBe('new');
    expect(calls[0][1].headers.Authorization).toBe('Bearer tok');
  });

  test('sends two emails when Resend is configured', async () => {
    process.env.RESEND_API_KEY = 're_x';
    process.env.ORDER_FROM_EMAIL = 'Sam <orders@example.com>';
    process.env.ORDER_TO_EMAIL = 'owner@example.com';
    const urls = [];
    global.fetch = vi.fn((url) => {
      urls.push(String(url));
      return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
    });
    const r = res();
    await handler({ method: 'POST', headers: {}, body }, r);
    expect(urls.filter((u) => u.includes('resend.com')).length).toBe(2);
    expect(r.body.emailed).toBe(true);
  });

  test('rejects bad input, other origins and honeypot fills', async () => {
    global.fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }));
    let r = res();
    await handler({ method: 'POST', headers: {}, body: { firstName: '' } }, r);
    expect(r.code).toBe(400);
    r = res();
    await handler({ method: 'POST', headers: { origin: 'https://evil.example' }, body }, r);
    expect(r.code).toBe(403);
    r = res();
    await handler({ method: 'POST', headers: {}, body: { ...body, website: 'spam' } }, r);
    expect(r.code).toBe(200);
    expect(global.fetch).not.toHaveBeenCalled();
  });
});

describe('rush fee', () => {
  test('a rush date shows the rush notice with the fee and a summary line', async () => {
    const { orderTiming, isoDate } = await import('./lib/orderPricing');
    let iso = '';
    for (let n = 3; n < 12 && !iso; n += 1) {
      const d = new Date();
      d.setDate(d.getDate() + n);
      if (orderTiming(isoDate(d)) === 'rush') iso = isoDate(d);
    }
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now' }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    fireEvent.change(container.querySelector('#of-date'), { target: { value: iso } });
    await waitFor(() => expect(container.textContent).toContain('rush fee applies. $50'));
    expect(container.querySelector('[data-summary-addon]').textContent).toContain('Rush fee');
    expect(container.querySelector('[data-summary-addon]').textContent).toContain('$50');
  });
});

describe('delivery area from zip code', () => {
  test('a zip outside the served list applies the outside fee, a listed zip applies none', async () => {
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now', deliveryZones: [{ label: 'Inside', fee: 0, zip: '31076' }, { label: 'Outside', fee: 25, startingAt: true }] }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    fireEvent.click(container.querySelector('input[value="delivery"], button[value="delivery"]'));
    fireEvent.change(container.querySelector('#of-zip'), { target: { value: '30301' } });
    await waitFor(() => expect(container.querySelector('[data-summary-addon]')?.textContent).toContain('Outside'));
    fireEvent.change(container.querySelector('#of-zip'), { target: { value: '31076' } });
    await waitFor(() => expect(container.querySelector('[data-summary-addon]')?.textContent).toContain('Inside'));
  });
});

describe('no undefined text', () => {
  test('delivery add-on and total never print "undefined"', async () => {
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now', deliveryZones: [{ label: 'Inside', fee: 0, zip: '31076' }, { label: 'Outside', fee: 25, startingAt: true }] }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    fireEvent.click(container.querySelector('input[value="delivery"], button[value="delivery"]'));
    fireEvent.change(container.querySelector('#of-zip'), { target: { value: '30301' } });
    await waitFor(() => expect(container.querySelector('[data-summary-addon]')).not.toBeNull());
    expect(container.textContent).not.toContain('undefined');
    expect(container.querySelector('[data-summary-addon]').textContent).toContain('Delivery: Outside');
  });
});

describe('address fields', () => {
  test('always shown; filling an address switches to delivery and applies the area fee', async () => {
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now', deliveryZones: [{ label: 'Inside', fee: 0, zip: '31076' }, { label: 'Outside', fee: 25, startingAt: true }] }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    expect(container.querySelector('#of-street')).not.toBeNull();
    fireEvent.change(container.querySelector('#of-street'), { target: { value: '1 Main St' } });
    fireEvent.change(container.querySelector('#of-zip'), { target: { value: '30301' } });
    await waitFor(() => expect(container.querySelector('[data-summary-addon]')?.textContent).toContain('Outside'));
  });
});

describe('delivery distance', () => {
  test('too far is declined nicely and pickup can be chosen', async () => {
    vi.resetModules();
    vi.doMock('./data/deliveryZips', () => ({ ZIP_MILES: { 31076: 0, 31201: 30, 35005: 240 } }));
    const { default: Fresh } = await import('./App');
    global.fetch = mockFetch(sanityWith({ heading: 'Order Now', deliveryZones: [{ label: 'Inside', fee: 0, zip: '31076' }, { label: 'Outside', fee: 25 }] }), {});
    window.history.pushState({}, '', '/order');
    const { container } = render(<Fresh />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    fireEvent.change(container.querySelector('#of-street'), { target: { value: '1 Main St' } });
    fireEvent.change(container.querySelector('#of-zip'), { target: { value: '31201' } });
    await waitFor(() => expect(container.querySelector('[data-summary-addon]')?.textContent).toContain('$25'));
    expect(container.querySelector('#of-zone')).toBeNull(); // the area is calculated, so there is no list
    expect(container.textContent).toContain('Approx. 30 miles away');
    fireEvent.change(container.querySelector('#of-zip'), { target: { value: '35005' } });
    await waitFor(() => expect(container.querySelector('[data-delivery-declined]')).not.toBeNull());
    expect(container.querySelector('button[type="submit"]').disabled).toBe(true);
    fireEvent.click([...container.querySelectorAll('button')].find((b) => b.textContent.includes('Switch to pickup')));
    await waitFor(() => expect(container.querySelector('[data-delivery-declined]')).toBeNull());
    vi.doUnmock('./data/deliveryZips');
  });
});

describe('real zip distance table', () => {
  test('covers the middle Georgia region and stops at 200 miles', async () => {
    const { ZIP_MILES } = await vi.importActual('./data/deliveryZips');
    expect(ZIP_MILES['31076']).toBe(0);
    expect(ZIP_MILES['31201']).toBeLessThan(50);
    expect(ZIP_MILES['30301']).toBeGreaterThan(80);
    expect(ZIP_MILES['30301']).toBeLessThan(110);
    expect(ZIP_MILES['10001']).toBeUndefined();
    expect(Math.max(...Object.values(ZIP_MILES))).toBeLessThanOrEqual(200);
  });
});

describe('api/order same-origin', () => {
  test('a page on the function\'s own host is allowed without being listed', async () => {
    const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, end() { return this; } };
    await handler({ method: 'POST', headers: { origin: 'https://my-app.vercel.app', host: 'my-app.vercel.app' }, body: {} }, res);
    expect(res.code).toBe(400); // got past the origin check to validation
    const other = { ...res, headers: {} };
    await handler({ method: 'POST', headers: { origin: 'https://evil.example', host: 'my-app.vercel.app' }, body: {} }, other);
    expect(other.code).toBe(403);
  });
});

const COUPONS = [
  { code: 'SWEET10', discountType: 'percent', value: 10, active: true },
  { code: 'OLD', discountType: 'amount', value: 5, endDate: '2000-01-01' },
];
// Stands in for Sanity's query API: finds the code in the private coupons.list document.
const sanityCouponFetch = (extra) =>
  vi.fn((url, init) => {
    const u = new URL(String(url));
    if (u.hostname.endsWith('api.sanity.io') && u.pathname.includes('/query/')) {
      expect(init.headers.Authorization).toBe('Bearer tok');
      expect(u.searchParams.get('query')).toContain('coupons.list');
      const code = JSON.parse(u.searchParams.get('$code')).toLowerCase();
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ result: COUPONS.find((c) => c.code.toLowerCase() === code) || null }) });
    }
    return extra ? extra(url, init) : Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
  });
const res2 = () => {
  const r = { headers: {}, setHeader: (k, v) => (r.headers[k] = v), status: (c) => ((r.code = c), r), json: (b) => ((r.body = b), r), end: () => r };
  return r;
};

describe('api/coupon', () => {
  beforeEach(() => { process.env.SANITY_WRITE_TOKEN = 'tok'; });

  test('accepts a real code in any letter case, rejects unknown and expired ones', async () => {
    global.fetch = sanityCouponFetch();
    const ask = async (code) => {
      const r = res2();
      await couponHandler({ method: 'POST', headers: {}, body: { code } }, r);
      return r.body;
    };
    expect(await ask(' sweet10 ')).toMatchObject({ ok: true, coupon: { code: 'SWEET10', type: 'percent', value: 10 } });
    expect(await ask('NOPE')).toEqual({ ok: false, error: 'invalid' });
    expect(await ask('')).toEqual({ ok: false, error: 'invalid' });
    expect(await ask('OLD')).toEqual({ ok: false, error: 'expired' });
  });

  test('blocks other origins and reports a Sanity outage', async () => {
    global.fetch = vi.fn(() => Promise.resolve({ ok: false }));
    const bad = res2();
    await couponHandler({ method: 'POST', headers: { origin: 'https://evil.example' }, body: { code: 'x' } }, bad);
    expect(bad.code).toBe(403);
    const down = res2();
    await couponHandler({ method: 'POST', headers: {}, body: { code: 'SWEET10' } }, down);
    expect(down.code).toBe(502);
  });
});

describe('api/order coupon', () => {
  const body = { firstName: 'Ada', lastName: 'L', phone: '2055551234', email: 'a@b.co', date: '2027-01-15', time: '10:00 AM', fulfillment: 'pickup', items: [{ item: 'Cupcakes' }] };
  beforeEach(() => {
    process.env.SANITY_WRITE_TOKEN = 'tok';
    delete process.env.RESEND_API_KEY;
  });

  test('re-checks the code and saves the official spelling with the order', async () => {
    const f = sanityCouponFetch();
    global.fetch = f;
    const r = res2();
    await handler({ method: 'POST', headers: {}, body: { ...body, coupon: 'sweet10' } }, r);
    expect(r.code).toBe(200);
    const mutate = f.mock.calls.find(([u]) => String(u).includes('/mutate/'));
    const doc = JSON.parse(mutate[1].body).mutations[0].create;
    expect(doc.couponCode).toBe('SWEET10');
    expect(doc).not.toHaveProperty('coupon');
  });

  test('a made-up code stops the order and nothing is saved', async () => {
    const f = sanityCouponFetch();
    global.fetch = f;
    const r = res2();
    await handler({ method: 'POST', headers: {}, body: { ...body, coupon: 'FAKE' } }, r);
    expect(r.code).toBe(400);
    expect(r.body.fields).toEqual(['coupon']);
    expect(f.mock.calls.some(([u]) => String(u).includes('/mutate/'))).toBe(false);
  });
});

describe('coupon on the order form', () => {
  test('Apply checks the code with the server, takes it off the estimated total, and sends it with the order', async () => {
    vi.stubEnv('VITE_ORDER_ENDPOINT', 'https://example.test/api/order');
    const raw = { ...RAW, menu: [{ title: 'Cookies', category: 'treat', price: '$20/dozen', sizes: [], flavors: [], specialtyFlavors: [] }], orderPage: { heading: 'Order Now' } };
    const fetchMock = vi.fn((url, init) => {
      if (String(url) === 'https://example.test/api/coupon') {
        const code = JSON.parse(init.body).code.toUpperCase();
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(code === 'SWEET10' ? { ok: true, coupon: { code: 'SWEET10', type: 'percent', value: 10, minSubtotal: 0 } } : { ok: false, error: 'invalid' }) });
      }
      if (String(url).includes('/api/order')) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ok: true, id: 'order.x' }) });
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ result: raw }) });
    });
    global.fetch = fetchMock;
    window.history.pushState({}, '', '/order');
    const { container } = render(<App />);
    await waitFor(() => expect(container.querySelector('form')).not.toBeNull());
    const summary = () => container.querySelector('[data-order-summary]');
    expect(screen.queryByLabelText('Coupon code')).toBeNull(); // nothing to discount yet

    fillRequired(container);
    fireEvent.change(container.querySelectorAll('[data-order-line] select')[1], { target: { value: '2' } });
    await waitFor(() => expect(summary().querySelector('[data-summary-total]').textContent).toBe('$40'));

    fireEvent.change(screen.getByLabelText('Coupon code'), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(summary().querySelector('[data-coupon-message]').textContent).toBe('That coupon code is not valid.'));
    expect(summary().querySelector('[data-summary-total]').textContent).toBe('$40');

    fireEvent.change(screen.getByLabelText('Coupon code'), { target: { value: 'sweet10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(summary().querySelector('[data-summary-total]').textContent).toBe('$36'));
    expect(summary().querySelector('[data-summary-discount]').textContent).toContain('-$4');

    await new Promise((r) => setTimeout(r, 2100));
    fireEvent.submit(container.querySelector('form'));
    await waitFor(() => expect(window.location.pathname).toBe('/thankyou'));
    const sent = JSON.parse(fetchMock.mock.calls.find(([u]) => String(u).includes('/api/order'))[1].body);
    expect(sent.coupon).toBe('SWEET10');
    expect(sent.estimateTotal).toContain('$36');
    expect(sent.estimateLines.join('\n')).toContain('Coupon SWEET10: -$4');
  }, 15000);
});

describe('local dev origin', () => {
  test('localhost:3000 is allowed even when ALLOWED_ORIGINS leaves it out', async () => {
    process.env.ALLOWED_ORIGINS = 'https://samsweetsandtreats.com';
    process.env.SANITY_WRITE_TOKEN = 'tok';
    try {
      global.fetch = sanityCouponFetch();
      const ok = res2();
      await couponHandler({ method: 'POST', headers: { origin: 'http://localhost:3000' }, body: { code: 'SWEET10' } }, ok);
      expect(ok.body.ok).toBe(true);
      expect(ok.headers['Access-Control-Allow-Origin']).toBe('http://localhost:3000');
      const order = res2();
      await handler({ method: 'POST', headers: { origin: 'http://localhost:3000' }, body: {} }, order);
      expect(order.code).toBe(400); // past the origin check
      const other = res2();
      await handler({ method: 'POST', headers: { origin: 'http://localhost:5173' }, body: {} }, other);
      expect(other.code).toBe(403);
    } finally {
      delete process.env.ALLOWED_ORIGINS;
    }
  });
});
