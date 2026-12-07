import { describe, test, expect } from 'vitest';
import { buildSummary, unitPrice, quantityNumber, money, timeSlots, orderTiming, deliveryQuote, couponDiscount } from './orderPricing';

const menu = [
  { title: 'Cupcakes', price: '$$', classicPrice: '$30/dozen', specialtyPrice: '$36/dozen', sizes: [], specialtyFlavors: ['Key Lime Surprise'] },
  {
    title: 'Cakes',
    classicPrice: 'Starting at $45-$125/each',
    sizes: [
      { label: '8" Round', price: 'Starting at $65 Classic / $85 Specialty' },
      { label: '6" Round', price: 'Starting at $45 Classic / $65 Specialty' },
    ],
    specialtyFlavors: ['Key Lime Surprise'],
  },
  { title: 'Cookies', price: '$20/dozen' },
  { title: 'Drip Cakes', price: 'Starting at $85/each' },
  { title: 'Custom Cakes', price: 'Ask for a quote' },
];
const line = (o) => ({ id: Math.random(), item: '', quantity: '', size: '', flavor: '', extras: {}, ...o });

describe('time slots', () => {
  test('run every half hour from 8 AM to 8 PM and nothing outside', () => {
    const t = timeSlots(8, 20);
    expect(t[0]).toBe('8:00 AM');
    expect(t[t.length - 1]).toBe('8:00 PM');
    expect(t).toContain('12:00 PM');
    expect(t).toContain('12:30 PM');
    expect(t).not.toContain('7:30 AM');
    expect(t).not.toContain('8:30 PM');
    expect(t.length).toBe(25);
  });
});

describe('order pricing', () => {
  test('reads quantities', () => {
    expect(quantityNumber('3')).toBe(3);
    expect(quantityNumber('More than 10 (tell us in the notes)')).toBeNull();
    expect(quantityNumber('')).toBeNull();
  });
  test('money formats whole dollars without cents', () => {
    expect(money(60)).toBe('$60');
    expect(money(12.5)).toBe('$12.50');
    expect(money(1200)).toBe('$1,200');
  });
  test('classic vs specialty cupcakes', () => {
    expect(unitPrice(line({ item: 'Cupcakes', flavor: 'Vanilla' }), menu[0]).unit).toBe(30);
    expect(unitPrice(line({ item: 'Cupcakes', flavor: 'Key Lime Surprise' }), menu[0]).unit).toBe(36);
  });
  test('cakes need a size, then use the classic or specialty price for it', () => {
    expect(unitPrice(line({ item: 'Cakes' }), menu[1])).toEqual({ reason: 'size' });
    expect(unitPrice(line({ item: 'Cakes', size: '8" Round', flavor: 'Lemon' }), menu[1])).toEqual({ unit: 65, startingAt: true });
    expect(unitPrice(line({ item: 'Cakes', size: '8" Round', flavor: 'Key Lime Surprise' }), menu[1]).unit).toBe(85);
  });
  test('totals lines, add-ons and flags estimates', () => {
    const s = buildSummary(
      [line({ item: 'Cookies', quantity: '2' }), line({ item: 'Cupcakes', quantity: '1', flavor: 'Vanilla' }), line({ item: 'Custom Cakes', quantity: '1' })],
      menu,
      { delivery: true, deliveryZone: { label: 'Outside', fee: 25, startingAt: true }, tableSetup: true, tableSetupFee: 35 }
    );
    expect(s.rows.map((r) => r.amount)).toEqual([40, 30, null]);
    expect(s.total).toBe(40 + 30 + 25 + 35);
    expect(s.startingAt).toBe(true);
    expect(s.unpriced).toBe(1);
    expect(s.addOns.length).toBe(2);
  });
  test('waits for a quantity before pricing', () => {
    const s = buildSummary([line({ item: 'Cookies' })], menu);
    expect(s.rows[0].status).toBe('quantity');
    expect(s.total).toBe(0);
  });
  test('"more than 10" is flagged for a quote, not priced', () => {
    const s = buildSummary([line({ item: 'Cookies', quantity: 'More than 10 (tell us in the notes)' })], menu);
    expect(s.rows[0].status).toBe('quote');
  });
});

describe('order timing', () => {
  const mon = new Date(2026, 11, 7);
  const opts = { standardDays: 5, rushMinDays: 3 };
  test('0 to 2 days away is blocked', () => {
    ['2026-12-07', '2026-12-08', '2026-12-09'].forEach((d) => expect(orderTiming(d, mon, opts)).toBe('tooSoon'));
  });
  test('3 and 4 days away are rush', () => {
    expect(orderTiming('2026-12-10', mon, opts)).toBe('rush');
    expect(orderTiming('2026-12-11', mon, opts)).toBe('rush');
  });
  test('5 or more days away has no rush fee', () => {
    expect(orderTiming('2026-12-12', mon, opts)).toBe('standard');
    expect(orderTiming('2027-01-20', mon, opts)).toBe('standard');
  });
  test('rush fee is an add-on', () => {
    const s = buildSummary([line({ item: 'Cookies', quantity: '1' })], menu, { rushFee: 50 });
    expect(s.total).toBe(70);
    expect(s.addOns[0].id).toBe('rush');
  });
});

describe('delivery by distance', () => {
  const table = { 31076: 0, 31001: 15, 31002: 16, 31003: 35, 31004: 36, 30301: 92, 35004: 199, 35005: 240 };
  test('first 15 miles free, then $25 for every additional 20 miles', () => {
    expect(deliveryQuote('31001', table)).toMatchObject({ status: 'ok', fee: 0 });
    expect(deliveryQuote('31002', table).fee).toBe(25);
    expect(deliveryQuote('31003', table).fee).toBe(25);
    expect(deliveryQuote('31004', table).fee).toBe(50);
    expect(deliveryQuote('30301', table).fee).toBe(100); // 77 miles past the free 15 = 4 steps
    expect(deliveryQuote('35004', table).fee).toBe(250);
  });
  test('farther than the limit, or unknown, is declined', () => {
    expect(deliveryQuote('35005', table).status).toBe('tooFar');
    expect(deliveryQuote('99999', table).status).toBe('unknown');
  });
  test('does nothing until a distance table exists', () => {
    expect(deliveryQuote('30301', {}).status).toBe('off');
  });
});

describe('coupons', () => {
  test('percent and dollar discounts come off the items only and never go below zero', () => {
    expect(couponDiscount({ type: 'percent', value: 10 }, 85)).toBe(8.5);
    expect(couponDiscount({ type: 'amount', value: 20 }, 85)).toBe(20);
    expect(couponDiscount({ type: 'amount', value: 200 }, 85)).toBe(85);
    expect(couponDiscount({ type: 'percent', value: 150 }, 85)).toBe(85);
    expect(couponDiscount({ type: 'percent', value: 10, minSubtotal: 100 }, 85)).toBe(0);
    expect(couponDiscount(null, 85)).toBe(0);
  });

  test('buildSummary subtracts the discount from the estimated total, not from fees', () => {
    const lines = [{ id: 'a', item: 'Cupcakes', quantity: '2', size: '', flavor: 'Vanilla', extras: {} }];
    const s = buildSummary(lines, menu, { rushFee: 25, coupon: { code: 'SAVE', type: 'percent', value: 50 } });
    expect(s.discount).toBe(30);
    expect(s.total).toBe(60 - 30 + 25);
    const short = buildSummary(lines, menu, { coupon: { code: 'BIG', type: 'amount', value: 5, minSubtotal: 100 } });
    expect(short.discount).toBe(0);
    expect(short.couponShort).toBe(true);
    expect(short.total).toBe(60);
  });
});
