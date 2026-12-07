// Price estimate for the order form. Prices are free text typed in Sanity
// ("$30/dozen", "Starting at $65 Classic / $85 Specialty"), so this reads the dollar
// amounts out of them. Anything it cannot read becomes "quote needed", never a guess.

export const money = (n) =>
  `$${Number.isInteger(n) ? n.toLocaleString('en-US') : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const toNumber = (s) => Number(String(s).replace(/,/g, ''));

const firstAmount = (text) => {
  const m = /\$\s?(\d[\d,]*(?:\.\d+)?)/.exec(text || '');
  const n = m ? toNumber(m[1]) : NaN;
  return n > 0 ? n : null;
};
const isStartingAt = (text) => /starting at|from\s*\$/i.test(text || '');

// "Starting at $65 Classic / $85 Specialty"
const classicSpecialty = (text) => {
  const m = /\$\s?(\d[\d,]*(?:\.\d+)?)[^$]*?classic[^$]*?\$\s?(\d[\d,]*(?:\.\d+)?)/i.exec(text || '');
  return m ? { classic: toNumber(m[1]), specialty: toNumber(m[2]) } : null;
};

// Half-hour time slots, e.g. 8:00 AM ... 8:00 PM, from whole start and end hours.
export const timeSlots = (startHour = 8, endHour = 20) => {
  const out = [];
  for (let m = startHour * 60; m <= endHour * 60; m += 30) {
    const h = Math.floor(m / 60);
    const label = `${h % 12 === 0 ? 12 : h % 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    out.push(label);
  }
  return out;
};

// Preferred-time hours for a date: weekdays (Mon-Fri) and weekends (Sat-Sun) can differ.
// `page` holds weekdayStartHour/EndHour and weekendStartHour/EndHour (from Sanity).
// With no date yet, the weekday hours are used.
export const hoursForDate = (iso, page = {}) => {
  const d = parseISO(iso);
  const weekend = d && (d.getDay() === 0 || d.getDay() === 6);
  return weekend
    ? { start: page.weekendStartHour ?? 12, end: page.weekendEndHour ?? 18 }
    : { start: page.weekdayStartHour ?? 18, end: page.weekdayEndHour ?? 20 };
};

const parseISO = (iso) => {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};
export const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// 'none' (no date yet) | 'tooSoon' | 'rush' | 'standard'
export const orderTiming = (iso, today = new Date(), { standardDays = 5, rushMinDays = 3 } = {}) => {
  const date = parseISO(iso);
  if (!date) return 'none';
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const calendarDays = Math.round((date - t0) / 86400000);
  if (calendarDays < rushMinDays) return 'tooSoon';
  return calendarDays >= standardDays ? 'standard' : 'rush';
};

export const quantityNumber = (q) => {
  const m = /^\s*(\d+)\s*$/.exec(q || '');
  return m ? Number(m[1]) : null;
};

// Returns { unit, startingAt } or { reason } where reason is 'size' | 'quote'.
export const unitPrice = (line, item) => {
  if (!item) return { reason: 'quote' };
  const isSpecialty = Boolean(line.flavor) && (item.specialtyFlavors || []).includes(line.flavor);

  const sized = (item.sizes || []).map((s) => ({
    label: s.label,
    tiers: classicSpecialty(s.price),
    amount: firstAmount(s.price),
    starting: isStartingAt(s.price),
  }));
  if (sized.length && sized.some((s) => s.tiers || s.amount)) {
    const pick = sized.find((s) => s.label === line.size);
    if (!pick) return { reason: 'size' };
    if (pick.tiers) return { unit: isSpecialty ? pick.tiers.specialty : pick.tiers.classic, startingAt: true };
    if (pick.amount) return { unit: pick.amount, startingAt: pick.starting };
  }

  if (item.classicPrice || item.specialtyPrice) {
    const text = isSpecialty ? item.specialtyPrice || item.classicPrice : item.classicPrice || item.specialtyPrice;
    const unit = firstAmount(text);
    if (unit) return { unit, startingAt: isStartingAt(text) };
  }

  const unit = firstAmount(item.price);
  return unit ? { unit, startingAt: isStartingAt(item.price) } : { reason: 'quote' };
};

// A coupon is { code, type: 'percent' | 'amount', value, minSubtotal }. It comes off the
// items only (not delivery, rush or table setup) and never takes the items below $0.
export const couponDiscount = (coupon, itemsTotal) => {
  if (!coupon || !(itemsTotal > 0) || !(coupon.value > 0)) return 0;
  if (coupon.minSubtotal && itemsTotal < coupon.minSubtotal) return 0;
  const raw = coupon.type === 'percent' ? (itemsTotal * Math.min(coupon.value, 100)) / 100 : coupon.value;
  return Math.min(Math.round(raw * 100) / 100, itemsTotal);
};

// Builds the whole summary.
//   lines   : the order lines from the form
//   menu    : menu items (with prices) from Sanity
//   options : { delivery, deliveryZone: {label, fee, startingAt}|null, tableSetup, tableSetupFee, coupon }
export const buildSummary = (lines, menu, options = {}) => {
  const rows = [];
  let total = 0;
  let startingAt = false;
  let unpriced = 0;

  lines.forEach((line) => {
    if (!line.item) return;
    const item = menu.find((m) => m.title === line.item);
    const qty = quantityNumber(line.quantity);
    const detail = [line.size, line.flavor, ...Object.values(line.extras || {})].filter(Boolean).join(', ');
    const row = { id: line.id, name: line.item, detail, design: String(line.design || '').trim(), qty, amount: null, status: null, unit: null, startingAt: false };
    const price = unitPrice(line, item);
    if (price.unit && qty) {
      row.unit = price.unit;
      row.amount = price.unit * qty;
      row.startingAt = price.startingAt;
      total += row.amount;
      if (price.startingAt) startingAt = true;
    } else if (price.reason === 'size') {
      row.status = 'size';
    } else if (price.reason === 'quote') {
      row.status = 'quote';
      unpriced += 1;
    } else {
      row.status = line.quantity && !qty ? 'quote' : 'quantity';
      if (row.status === 'quote') unpriced += 1;
    }
    rows.push(row);
  });

  const itemsTotal = total;
  const addOns = [];
  if (options.delivery && options.deliveryZone) {
    const z = options.deliveryZone;
    addOns.push({ id: 'delivery', name: z.label, amount: z.fee || 0, startingAt: Boolean(z.startingAt) });
    total += z.fee || 0;
    if (z.startingAt) startingAt = true;
  }
  if (options.rushFee > 0) {
    addOns.push({ id: 'rush', name: 'rush', amount: options.rushFee, startingAt: false });
    total += options.rushFee;
  }
  if (options.tableSetup && options.tableSetupFee > 0) {
    addOns.push({ id: 'setup', name: 'table', amount: options.tableSetupFee, startingAt: false });
    total += options.tableSetupFee;
  }

  const coupon = options.coupon || null;
  const discount = couponDiscount(coupon, itemsTotal);
  const couponShort = Boolean(coupon && coupon.minSubtotal && itemsTotal < coupon.minSubtotal);
  total -= discount;

  return { rows, addOns, total, startingAt, unpriced, hasItems: rows.length > 0, discount, couponShort, couponCode: coupon ? coupon.code : '' };
};

// Delivery by distance. `miles` is a table of ZIP code -> miles from the shop.
// Returns { status: 'off' | 'unknown' | 'tooFar' | 'ok', miles, fee }.
// The first freeMiles are not charged; after that feePerStep for every stepMiles (or part
// of one). With 15 / 20 / $25: up to 15 miles is $0, 16-35 is $25, 36-55 is $50.
export const deliveryQuote = (zip, miles, { maxMiles = 200, freeMiles = 15, stepMiles = 20, feePerStep = 25 } = {}) => {
  if (!miles || !Object.keys(miles).length) return { status: 'off' };
  const z = String(zip || '').trim().slice(0, 5);
  if (!/^\d{5}$/.test(z)) return { status: 'off' };
  const m = miles[z];
  if (m === undefined || m >= maxMiles) return { status: m === undefined ? 'unknown' : 'tooFar', miles: m };
  return { status: 'ok', miles: m, fee: m <= freeMiles ? 0 : Math.ceil((m - freeMiles) / stepMiles) * feePerStep };
};
