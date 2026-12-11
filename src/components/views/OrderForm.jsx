import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RotateCcw, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useContent } from '../../data/ContentContext';
import { orderFormDefaults } from '../../data/orderFormText';
import { ZIP_MILES } from '../../data/deliveryZips';
import { RUSH_FEE, RUSH_FEE_LARGE, RUSH_MIN_DAYS, STANDARD_LEAD_BUSINESS_DAYS, designIdeasFor, flavorPickFor } from '../../data/orderOptions';
import { buildSummary, deliveryQuote, hoursForDate, isoDate, money, orderTiming, timeSlots } from '../../lib/orderPricing';

const blankLine = () => ({ id: Math.random().toString(36).slice(2), item: '', quantity: '', size: '', flavor: '', flavors: [], extras: {}, design: '' });

// How many flavors a "several flavors" item allows: the quantity picked. "More than 10"
// has no number cap; no quantity yet allows none.
const flavorLimit = (quantity) => {
  if (!quantity) return 0;
  return /^\d+$/.test(String(quantity).trim()) ? parseInt(quantity, 10) : Infinity;
};

// A dropdown that takes a plain list of choices.
const Pick = ({ id, value, onChange, placeholder, children, invalid, name }) => (
  <Select value={value} onValueChange={onChange} name={name}>
    <SelectTrigger id={id} className={cn(control, 'w-full px-3 data-[size=default]:h-11')} aria-invalid={invalid}>
      <SelectValue placeholder={placeholder} />
    </SelectTrigger>
    <SelectContent>{children}</SelectContent>
  </Select>
);
const Options = ({ list }) => list.map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>);

// Taller than shadcn's default so fields are comfortable to tap on a phone.
const control = 'h-11 text-base md:text-base';

const Field = ({ id, label, className, required, children }) => (
  <div className={cn('grid gap-2', className)}>
    <Label htmlFor={id} className={required ? "after:-ml-1 after:text-destructive after:content-['*']" : undefined}>{label}</Label>
    {children}
  </div>
);

const Section = ({ title, children }) => (
  <Card className='gap-5 py-6 text-base md:py-8'>
    <CardHeader className='px-5 md:px-8'>
      <CardTitle className='font-heading text-xl font-semibold md:text-2xl'>{title}</CardTitle>
    </CardHeader>
    <CardContent className='grid gap-4 px-5 md:px-8'>{children}</CardContent>
  </Card>
);

// The built-in order form. It posts to the order function (see api/order.js), which
// saves the request to Sanity. All wording comes from Sanity (Order Page > Form wording).
const OrderForm = ({ endpoint }) => {
  const { orderPage, menu: siteMenu } = useContent();
  // Defaults underneath, so a missing label can never print as "undefined".
  const t = { ...orderFormDefaults, ...orderPage.formText };
  // Specialty items read as cakes here ("Key Lime Supreme Cake"); the word is set in
  // Sanity (Order page > Form wording). The new name carries through to the summary and email.
  const suffix = (t.specialtySuffix || '').trim();
  const menu = suffix
    ? siteMenu.map((m) => (m.category === 'specialty' && m.title && !m.title.toLowerCase().endsWith(` ${suffix.toLowerCase()}`) ? { ...m, title: `${m.title} ${suffix}` } : m))
    : siteMenu;
  const navigate = useNavigate();
  const startedAt = useRef(Date.now());
  const [values, setValues] = useState({
    firstName: '', lastName: '', phone: '', email: '', date: '', time: '',
    fulfillment: 'pickup', deliveryArea: '', tableSetup: false, street: '', street2: '', city: '', state: '', zip: '',
    allergies: '', notes: '', website: '',
  });
  const [lines, setLines] = useState([blankLine()]);
  const [bad, setBad] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | sending | error | invalid
  // Coupon: the code is checked against Sanity by the server (api/coupon.js).
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [couponBusy, setCouponBusy] = useState(false);
  const estimateRef = useRef({ lines: [], total: '' });
  const fulfillmentTouched = useRef(false);

  const itemNames = [...new Set(menu.map((m) => m.title).filter(Boolean))];
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const setLine = (id, k, val) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, [k]: val } : l)));
  // Changing the item clears the flavor, since each item has its own flavor list.
  // A list with only one choice is picked for the customer (for example Pretzel Rods
  // have a single chocolate type).
  const onlyChoice = (list) => (list.length === 1 ? list[0] : '');
  const defaultsFor = (itemName) => {
    const m = menu.find((x) => x.title === itemName) || {};
    const fl = flavorsFor(itemName);
    const extras = {};
    (m.orderExtras || []).forEach((ex) => {
      const only = onlyChoice(ex.options || []);
      if (only) extras[ex.label] = only;
    });
    return {
      quantity: onlyChoice(orderPage.quantityOptions || []),
      size: onlyChoice((m.sizes || []).map((x) => x.label).filter(Boolean)),
      flavor: flavorPickFor(m).pick === 'several' ? '' : onlyChoice([...new Set([...fl.classic, ...fl.specialty])]),
      flavors: [],
      extras,
    };
  };
  const pickItem = (id, item) =>
    setLines((ls) => ls.map((l) => (l.id === id ? {
      ...l, item, ...defaultsFor(item),
      // Items that don't ask for design ideas drop anything typed for the previous item.
      design: designIdeasFor(menu.find((x) => x.title === item)) === 'none' ? '' : l.design,
    } : l)));
  const setExtra = (id, label, value) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, extras: { ...l.extras, [label]: value } } : l)));
  const quantities = orderPage.quantityOptions || [];
  const zones = orderPage.deliveryZones || [];
  const tableSetupFee = Number(orderPage.tableSetupFee) || 0;
  const zoneText = (z) => `${z.label} (${z.startingAt ? `${t.summaryStartingAt} ` : ''}${money(z.fee || 0)})`;
  // Flavors come from the Menu in Sanity for whichever item was picked. An item with
  // none of its own can borrow another item's list (Cake Tastings use the Cakes flavors).
  const flavorsFor = (itemName) => {
    let m = menu.find((x) => x.title === itemName);
    if (m && !(m.flavors || []).length && !(m.specialtyFlavors || []).length) {
      const { from } = flavorPickFor(m);
      if (from) m = menu.find((x) => x.title === from) || m;
    }
    return { classic: (m && m.flavors) || [], specialty: (m && m.specialtyFlavors) || [] };
  };
  // Checkbox flavors: kept as a list, and as one line of text for the summary and email.
  const toggleFlavor = (line, name, on) => {
    const list = on ? [...line.flavors, name] : line.flavors.filter((f) => f !== name);
    if (list.length > flavorLimit(line.quantity)) return;
    setLines((ls) => ls.map((l) => (l.id === line.id ? { ...l, flavors: list, flavor: list.join(', ') } : l)));
  };
  // Lowering the quantity drops the extra checked flavors (the last ones checked).
  const setQuantity = (line, quantity) =>
    setLines((ls) => ls.map((l) => {
      if (l.id !== line.id || !l.flavors.length) return l.id === line.id ? { ...l, quantity } : l;
      const flavors = l.flavors.slice(0, flavorLimit(quantity));
      return { ...l, quantity, flavors, flavor: flavors.join(', ') };
    }));
  // Preferred times depend on the day: weekday and weekend hours are set in Sanity.
  const slotsFor = (iso) => { const h = hoursForDate(iso, orderPage); return timeSlots(h.start, h.end); };
  const invalid = (k) => (bad.includes(k) ? true : undefined);

  const couponEndpoint = endpoint ? endpoint.replace(/\/order\/?$/, '/coupon') : '';
  const applyCoupon = async () => {
    const code = couponInput.trim();
    if (!code || couponBusy) return;
    if (!couponEndpoint) return setCouponMsg(t.couponError);
    setCouponBusy(true);
    setCouponMsg('');
    try {
      const res = await fetch(couponEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.coupon) {
        setCoupon(data.coupon);
        setCouponInput('');
      } else if (res.ok && data.error === 'expired') setCouponMsg(t.couponExpired);
      else if (res.ok && data.error === 'invalid') setCouponMsg(t.couponInvalid);
      else setCouponMsg(t.couponError);
    } catch (err) {
      setCouponMsg(t.couponError);
    }
    setCouponBusy(false);
  };
  const removeCoupon = () => { setCoupon(null); setCouponMsg(''); };

  const submit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    // A form posted within two seconds of loading is almost certainly a bot.
    if (Date.now() - startedAt.current < 2000) return;
    if (declined) return;
    const missing = [];
    if (!values.firstName.trim()) missing.push('firstName');
    if (!values.lastName.trim()) missing.push('lastName');
    if (values.phone.replace(/\D/g, '').length < 7) missing.push('phone');
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) missing.push('email');
    if (!values.date || timing === 'tooSoon') missing.push('date');
    if (!values.time) missing.push('time');
    if (!lines.some((l) => l.item)) missing.push('items');
    // Every chosen item needs its quantity, and its size, flavor, extra choices (icing...)
    // and design ideas whenever the item offers them.
    lines.forEach((l) => {
      if (!l.item) return;
      const m = menu.find((x) => x.title === l.item) || {};
      const fl = flavorsFor(l.item);
      if (!l.quantity) missing.push(`qty-${l.id}`);
      if ((m.sizes || []).some((x) => x.label) && !l.size) missing.push(`size-${l.id}`);
      if (fl.classic.length + fl.specialty.length > 0 && !l.flavor) missing.push(`flv-${l.id}`);
      (m.orderExtras || []).forEach((ex) => !ex.optional && !l.extras[ex.label] && missing.push(`x-${l.id}-${ex.label}`));
      if (designIdeasFor(m) === 'required' && !l.design.trim()) missing.push(`design-${l.id}`);
    });
    if (delivery) {
      if (showAreaPicker && zones.length && !values.deliveryArea) missing.push('deliveryArea');
      ['street', 'city', 'state', 'zip'].forEach((f) => !values[f].trim() && missing.push(f));
    }
    if (missing.length) {
      setBad(missing);
      setStatus('invalid');
      const ids = { firstName: 'of-first', lastName: 'of-last', phone: 'of-phone', email: 'of-email', date: 'of-date', time: 'of-time', deliveryArea: 'of-zone', street: 'of-street', city: 'of-city', state: 'of-state', zip: 'of-zip' };
      const el = document.getElementById(ids[missing[0]] || `of-${missing[0]}`);
      if (el && el.focus) el.focus();
      return;
    }
    if (!endpoint) {
      setStatus('error');
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          ...(delivery ? {} : { street: '', street2: '', city: '', state: '', zip: '', deliveryArea: '' }),
          estimateLines: estimateRef.current.lines,
          estimateTotal: estimateRef.current.total,
          coupon: coupon ? coupon.code : '',
          items: lines.map(({ id, extras, ...rest }) => ({
            ...rest,
            extras: Object.entries(extras).filter(([, v]) => v).map(([label, value]) => ({ label, value })),
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        navigate('/thankyou', {
          state: {
            recap: {
              name: values.firstName.trim(),
              email: values.email.trim(),
              phone: values.phone.trim(),
              when: [prettyDate(values.date), values.time].filter(Boolean).join(' at '),
              how: delivery ? t.delivery : t.pickup,
              lines: estimateRef.current.lines,
              total: estimateRef.current.total,
            },
          },
        });
        return;
      }
      if (res.status === 400 && Array.isArray(data.fields)) {
        if (data.fields.includes('coupon')) {
          setCoupon(null);
          setCouponMsg(data.reason === 'expired' ? t.couponExpired : t.couponInvalid);
        }
        setBad(data.fields);
        setStatus('invalid');
        return;
      }
      setStatus('error');
    } catch (err) {
      setStatus('error');
    }
  };

  const delivery = values.fulfillment === 'delivery';
  // A typed or autofilled zip code picks the delivery area: a zone that lists the zip,
  // otherwise the zone with no zip codes (the outside-area fee).
  const zipZone = (() => {
    const zip = (values.zip || '').trim().slice(0, 5);
    if (!/^\d{5}$/.test(zip) || !zones.some((z) => z.zip)) return null;
    const listed = (z) => String(z.zip || '').split(/[\s,]+/).filter(Boolean);
    return zones.find((z) => listed(z).includes(zip)) || zones.find((z) => !listed(z).length) || null;
  })();
  // Filling in an address (typed or autofilled) means delivery, unless the customer has
  // already picked pickup or delivery themselves.
  const addressFilled = Boolean(values.street.trim()) && /^\d{5}/.test(values.zip.trim());
  useEffect(() => {
    if (addressFilled && !fulfillmentTouched.current) {
      setValues((s) => (s.fulfillment === 'delivery' ? s : { ...s, fulfillment: 'delivery', deliveryArea: zones.length === 1 ? zoneText(zones[0]) : s.deliveryArea }));
    }
  }, [addressFilled]); // eslint-disable-line react-hooks/exhaustive-deps
  const zipZoneText = zipZone ? zoneText(zipZone) : '';
  // Distance pricing: a zip listed on a delivery area uses that area's fee; any other zip
  // within range pays per 25 miles; anything farther (or unknown) is asked to pick up.
  const zipListed = Boolean(zipZone && String(zipZone.zip || '').trim());
  const quote = delivery && !zipListed
    ? deliveryQuote(values.zip, ZIP_MILES, {
        maxMiles: orderPage.deliveryMaxMiles ?? 200,
        freeMiles: orderPage.deliveryFreeMiles ?? 15,
        stepMiles: orderPage.deliveryStepMiles ?? 20,
        feePerStep: orderPage.deliveryFeePerStep ?? 25,
      })
    : { status: 'off' };
  const declined = quote.status === 'tooFar' || quote.status === 'unknown';
  const deliveryZone = quote.status === 'ok'
    ? { label: `${t.summaryApprox} ${quote.miles} ${t.summaryMiles}`, fee: quote.fee, startingAt: false }
    : zones.find((z) => zoneText(z) === values.deliveryArea) || null;
  // With the distance table the area and fee come from the zip code, so there is no
  // list to pick from; the area text is filled in for the summary and the order.
  const showAreaPicker = Object.keys(ZIP_MILES).length === 0;
  const areaAuto = zipListed
    ? zipZoneText
    : quote.status === 'ok'
      ? `${deliveryZone.label} (${money(deliveryZone.fee)})`
      : showAreaPicker ? zipZoneText : '';
  useEffect(() => {
    if (delivery && (areaAuto || !showAreaPicker)) setValues((s) => (s.deliveryArea === areaAuto ? s : { ...s, deliveryArea: areaAuto }));
  }, [delivery, areaAuto, showAreaPicker]);
  const timing = orderTiming(values.date, new Date(), {
    standardDays: orderPage.standardLeadDays ?? STANDARD_LEAD_BUSINESS_DAYS,
    rushMinDays: orderPage.rushMinDays ?? RUSH_MIN_DAYS,
  });
  const hasLargeItem = lines.some((l) => l.item && (menu.find((m) => m.title === l.item) || {}).rushLarge);
  const rushFee = timing === 'rush' ? Number(hasLargeItem ? (orderPage.rushFeeLarge ?? RUSH_FEE_LARGE) : (orderPage.rushFee ?? RUSH_FEE)) || 0 : 0;
  const earliest = new Date();
  earliest.setDate(earliest.getDate() + (orderPage.rushMinDays ?? RUSH_MIN_DAYS));
  const summary = buildSummary(lines, menu, {
    rushFee,
    delivery,
    deliveryZone,
    tableSetup: values.tableSetup,
    tableSetupFee,
    coupon,
  });
  const sw = t.summaryStartingAt;
  const rowAmount = (r) => `${r.startingAt ? `${sw} ` : ''}${money(r.amount)}`;
  // "dozen" for items counted in dozens; "each" when the quantity label is generic.
  const unitOf = (name) => {
    const label = ((menu.find((m) => m.title === name) || {}).orderQuantityLabel || '').trim();
    return label && !/quantity/i.test(label) && !/\d/.test(label) ? label.toLowerCase() : '';
  };
  const qtyText = (r) => (r.qty ? `${r.qty}${unitOf(r.name) ? ` ${unitOf(r.name)}` : ''} ×` : '');
  const rowText = (r) => `${r.qty ? `${qtyText(r)} ` : ''}${r.name}${r.detail ? ` (${r.detail})` : ''}`;
  const totalText = `${t.summaryTotal}: ${summary.startingAt ? `${sw} ` : ''}${money(summary.total)}${summary.unpriced ? ` (not final, ${t.summaryQuote.toLowerCase()})` : ''}`;
  const estimateLines = [
    ...summary.rows.map((r) => `${rowText(r)}: ${r.amount !== null ? rowAmount(r) : r.status === 'quote' ? t.summaryQuote : '-'}`),
    ...summary.addOns.map((a) => `${a.id === 'setup' ? t.tableSetup : a.id === 'rush' ? t.summaryRush : a.name}: ${a.startingAt ? `${sw} ` : ''}${money(a.amount)}`),
    ...(summary.discount > 0 ? [`${t.summaryDiscount} ${summary.couponCode}: -${money(summary.discount)}`] : []),
  ];
  const text = (id, key, extra = {}) => (
    <Input
      id={id}
      className={control}
      value={values[key]}
      onChange={set(key)}
      aria-invalid={invalid(key)}
      {...extra}
    />
  );

  const prettyDate = (iso) => {
    const [y, m, d] = (iso || '').split('-').map(Number);
    if (!y || !m || !d) return iso;
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };
  const address = [values.street, values.street2, [values.city, values.state].filter(Boolean).join(', '), values.zip].filter(Boolean).join(' ');
  const detailRows = [
    [t.date, [prettyDate(values.date), values.time].filter(Boolean).join(' at ')],
    [t.summaryFulfillment, !values.date || !values.time ? '' : [delivery ? t.delivery : t.pickup, delivery ? address : '', delivery ? values.deliveryArea : ''].filter(Boolean).join('\n')],
    [t.allergies, values.allergies.trim()],
    [t.notes, values.notes.trim()],
  ].filter(([, v]) => v);

  estimateRef.current = { lines: estimateLines, total: totalText };

  const clearFirst = () => setLines((ls) => ls.map((l, i) => (i === 0 ? { ...blankLine(), id: l.id } : l)));

  return (
    <form onSubmit={submit} noValidate aria-describedby='order-status' className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start'>
      <div className='relative z-20 grid gap-6'>
      <Section title={t.contactHeading}>
        <div className='grid gap-4 sm:grid-cols-2'>
          <Field id='of-first' label={t.firstName} required>{text('of-first', 'firstName', { autoComplete: 'given-name', required: true })}</Field>
          <Field id='of-last' label={t.lastName} required>{text('of-last', 'lastName', { autoComplete: 'family-name', required: true })}</Field>
          <Field id='of-phone' label={t.phone} required>{text('of-phone', 'phone', { type: 'tel', autoComplete: 'tel', required: true })}</Field>
          <Field id='of-email' label={t.email} required>{text('of-email', 'email', { type: 'email', autoComplete: 'email', required: true })}</Field>
        </div>
      </Section>

      <Section title={t.eventHeading}>
        <div className='grid gap-4 sm:grid-cols-2'>
          <Field id='of-date' label={t.date} required>
            {text('of-date', 'date', { type: 'date', required: true, min: isoDate(earliest), onChange: (e) => { const date = e.target.value; setValues((s) => ({ ...s, date, time: slotsFor(date).includes(s.time) ? s.time : '' })); } })}
          </Field>
          <Field id='of-time' label={t.time} required>
            <Pick id='of-time' value={values.time} onChange={(v) => setValues((s) => ({ ...s, time: v }))} placeholder={t.chooseTime} name='time' invalid={invalid('time')}>
              <Options list={slotsFor(values.date)} />
            </Pick>
          </Field>
        </div>
        {timing === 'tooSoon' ? <p role='alert' className='m-0 text-sm font-medium text-destructive'>{t.tooSoon}</p> : null}
        {timing === 'rush' ? <p className='m-0 text-sm text-muted-foreground'>{t.rushNotice} {money(rushFee)}</p> : null}
        <div className='grid gap-3'>
          <Label id='of-fulfillment'>{t.fulfillment}</Label>
          <RadioGroup
            aria-labelledby='of-fulfillment'
            value={values.fulfillment}
            onValueChange={(v) => { fulfillmentTouched.current = true; setValues((s) => ({ ...s, fulfillment: v, deliveryArea: v === 'delivery' && zones.length === 1 ? zoneText(zones[0]) : s.deliveryArea })); }}
            className='flex w-auto flex-wrap gap-6'>
            {[['pickup', t.pickup], ['delivery', t.delivery]].map(([value, label]) => (
              <div key={value} className='flex items-center gap-2.5'>
                <RadioGroupItem value={value} id={`of-${value}`} className='size-5' />
                <Label htmlFor={`of-${value}`} className='text-base'>{label}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>
        <div className='grid gap-4 sm:grid-cols-2'>
            {t.addressNote ? <p className='m-0 text-sm text-muted-foreground sm:col-span-2'>{t.addressNote}</p> : null}
            {delivery && zones.length && showAreaPicker ? (
              <Field id='of-zone' label={t.deliveryArea} className='sm:col-span-2' required>
                <Pick id='of-zone' value={values.deliveryArea} onChange={(v) => setValues((s) => ({ ...s, deliveryArea: v }))} placeholder={t.chooseDeliveryArea} name='deliveryArea' invalid={invalid('deliveryArea')}>
                  <Options list={zones.map(zoneText)} />
                </Pick>
                {t.deliveryNote ? <p className='m-0 text-sm text-muted-foreground'>{t.deliveryNote}</p> : null}
              </Field>
            ) : null}
            <Field id='of-street' label={t.street} required={delivery} className='sm:col-span-2'>{text('of-street', 'street', { autoComplete: 'address-line1' })}</Field>
            <Field id='of-street2' label={t.street2} className='sm:col-span-2'>{text('of-street2', 'street2', { autoComplete: 'address-line2' })}</Field>
            <Field id='of-city' label={t.city} required={delivery}>{text('of-city', 'city', { autoComplete: 'address-level2' })}</Field>
            <Field id='of-state' label={t.state} required={delivery}>{text('of-state', 'state', { autoComplete: 'address-level1' })}</Field>
            <Field id='of-zip' label={t.zip} required={delivery}>{text('of-zip', 'zip', { inputMode: 'numeric', autoComplete: 'postal-code' })}</Field>
        </div>
        {declined ? (
          <div role='alert' data-delivery-declined className='grid gap-3 rounded-xl border border-border bg-muted/50 p-4'>
            <p className='m-0'>{quote.status === 'unknown' ? t.deliveryUnknown : t.deliveryTooFar}</p>
            <div>
              <Button type='button' variant='outline' className='h-10 px-4' onClick={() => { fulfillmentTouched.current = true; setValues((s) => ({ ...s, fulfillment: 'pickup' })); }}>
                {t.switchToPickup}
              </Button>
            </div>
          </div>
        ) : null}
        {tableSetupFee > 0 ? (
        <div className='flex items-start gap-3'>
          <Checkbox id='of-setup' checked={values.tableSetup} onCheckedChange={(v) => setValues((s) => ({ ...s, tableSetup: v === true }))} className='mt-0.5 size-5' />
          <div className='grid gap-1'>
            <Label htmlFor='of-setup' className='text-base'>{t.tableSetup}</Label>
            <p className='m-0 text-sm text-muted-foreground'>{[t.tableSetupNote, money(tableSetupFee)].filter(Boolean).join(' ')}</p>
          </div>
        </div>
        ) : null}
      </Section>

      <Section title={t.itemsHeading}>
        {lines.map((line, i) => {
          const m = menu.find((x) => x.title === line.item) || {};
          const fl = flavorsFor(line.item);
          const hasFlavors = fl.classic.length + fl.specialty.length > 0;
          const both = fl.classic.length > 0 && fl.specialty.length > 0;
          const sizes = (m.sizes || []).map((x) => x.label).filter(Boolean);
          const extras = m.orderExtras || [];
          const several = flavorPickFor(m).pick === 'several';
          const limit = flavorLimit(line.quantity);
          const group = (title, list) => (
            <SelectGroup key={title}>
              {both ? <SelectLabel>{title}</SelectLabel> : null}
              <Options list={list} />
            </SelectGroup>
          );
          return (
            <div key={line.id} data-order-line className='grid gap-4 rounded-xl border bg-background p-4 sm:grid-cols-2'>
              <Field id={`of-item-${line.id}`} label={t.item} required={i === 0}>
                <Pick id={`of-item-${line.id}`} value={line.item} onChange={(v) => pickItem(line.id, v)} placeholder={t.chooseItem} invalid={i === 0 ? invalid('items') : undefined} name={`item-${line.id}`}>
                  <Options list={itemNames} />
                </Pick>
              </Field>
              <Field id={`of-qty-${line.id}`} label={m.orderQuantityLabel || t.quantity} required={i === 0 || !!line.item}>
                <Pick id={`of-qty-${line.id}`} value={line.quantity} onChange={(v) => setQuantity(line, v)} placeholder={t.chooseQuantity} name={`qty-${line.id}`} invalid={invalid(`qty-${line.id}`)}>
                  <Options list={quantities} />
                </Pick>
              </Field>
              {sizes.length ? (
                <Field id={`of-size-${line.id}`} label={t.size} required>
                  <Pick id={`of-size-${line.id}`} value={line.size} onChange={(v) => setLine(line.id, 'size', v)} placeholder={t.chooseSize} name={`size-${line.id}`} invalid={invalid(`size-${line.id}`)}>
                    <Options list={sizes} />
                  </Pick>
                </Field>
              ) : null}
              {hasFlavors && several ? (
                <fieldset
                  id={`of-flv-${line.id}`}
                  tabIndex={-1}
                  aria-invalid={invalid(`flv-${line.id}`)}
                  className={cn('m-0 grid min-w-0 gap-3 border-0 p-0 outline-none sm:col-span-2', invalid(`flv-${line.id}`) && 'rounded-lg ring-2 ring-destructive ring-offset-4 ring-offset-background')}>
                  <legend className="mb-2 p-0 text-sm font-medium after:ml-0.5 after:text-destructive after:content-['*']">{t.flavorsSeveral}</legend>
                  <p className='m-0 text-sm text-muted-foreground' aria-live='polite'>
                    {limit === 0 ? t.flavorsNeedQuantity : limit === Infinity ? null : `${t.flavorsUpTo} ${limit} (${line.flavors.length}/${limit})`}
                  </p>
                  {[[t.classicFlavors, fl.classic], [t.specialtyFlavors, fl.specialty]].filter(([, list]) => list.length).map(([title, list]) => (
                    <div key={title} className='grid gap-2'>
                      {both ? <p className='m-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>{title}</p> : null}
                      <div className='grid gap-x-4 gap-y-2 sm:grid-cols-2'>
                        {list.map((name, n) => {
                          const checked = line.flavors.includes(name);
                          const id = `of-flv-${line.id}-${title}-${n}`;
                          return (
                            <div key={name} className='flex items-center gap-2.5'>
                              <Checkbox id={id} checked={checked} disabled={!checked && line.flavors.length >= limit} onCheckedChange={(v) => toggleFlavor(line, name, v === true)} className='peer size-5' />
                              <Label htmlFor={id} className='text-base font-normal peer-disabled:opacity-50'>{name}</Label>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </fieldset>
              ) : null}
              {hasFlavors && !several ? (
                <Field id={`of-flv-${line.id}`} label={t.flavors} required>
                  <Pick id={`of-flv-${line.id}`} value={line.flavor} onChange={(v) => setLine(line.id, 'flavor', v)} placeholder={t.chooseFlavor} name={`flavor-${line.id}`} invalid={invalid(`flv-${line.id}`)}>
                    {fl.classic.length ? group(t.classicFlavors, fl.classic) : null}
                    {fl.specialty.length ? group(t.specialtyFlavors, fl.specialty) : null}
                  </Pick>
                </Field>
              ) : null}
              {extras.map((ex) => (
                <Field key={ex.label} id={`of-x-${line.id}-${ex.label}`} label={ex.label} required={!ex.optional}>
                  <Pick id={`of-x-${line.id}-${ex.label}`} value={line.extras[ex.label] || ''} onChange={(v) => setExtra(line.id, ex.label, v)} placeholder={t.chooseOption} name={`extra-${line.id}-${ex.label}`} invalid={invalid(`x-${line.id}-${ex.label}`)}>
                    <Options list={ex.options} />
                  </Pick>
                </Field>
              ))}
              {designIdeasFor(m) !== 'none' ? (
                <Field id={`of-design-${line.id}`} label={t.design} className='sm:col-span-2' required={designIdeasFor(m) === 'required'}>
                  <Input id={`of-design-${line.id}`} className={control} value={line.design} onChange={(e) => setLine(line.id, 'design', e.target.value)} aria-invalid={invalid(`design-${line.id}`)} />
                </Field>
              ) : null}
              <div className='sm:col-span-2'>
                {i === 0 ? (
                  <Button type='button' variant='ghost' className='h-10 gap-1.5 px-3 text-muted-foreground' onClick={clearFirst}>
                    <RotateCcw className='size-4' aria-hidden /> {t.clear}
                  </Button>
                ) : (
                  <Button type='button' variant='ghost' className='h-10 gap-1.5 px-3 text-muted-foreground' onClick={() => setLines((ls) => ls.filter((l) => l.id !== line.id))}>
                    <X className='size-4' aria-hidden /> {t.removeItem}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
        <div>
          <Button type='button' variant='outline' className='h-11 gap-2 px-5 text-base' onClick={() => setLines((ls) => [...ls, blankLine()])}>
            <Plus className='size-4' aria-hidden /> {t.addItem}
          </Button>
        </div>
      </Section>

      <Section title={t.extrasHeading}>
        <Field id='of-allergies' label={t.allergies}>
          <Textarea id='of-allergies' rows={2} className='min-h-20 text-base md:text-base' value={values.allergies} onChange={set('allergies')} />
        </Field>
        <Field id='of-notes' label={t.notes}>
          <Textarea id='of-notes' rows={4} className='min-h-28 text-base md:text-base' value={values.notes} onChange={set('notes')} />
        </Field>
      </Section>

      </div>

      <aside className='relative z-20 grid gap-4 lg:sticky lg:top-24'>
        <Card className='gap-4 py-6 text-base' aria-live='polite' data-order-summary>
          <CardHeader className='px-5'>
            <CardTitle className='font-heading text-xl font-semibold md:text-2xl'>{t.summaryHeading || 'Order details'}</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-3 px-5'>
            <span className='text-sm font-semibold text-muted-foreground'>{t.summaryItems}</span>
            {!summary.hasItems ? <p className='m-0 text-muted-foreground'>{t.summaryEmpty}</p> : null}
            {summary.rows.map((r, idx) => (
              <div key={r.id} data-summary-row className={cn('grid gap-0.5', idx < summary.rows.length - 1 && 'border-b border-border pb-3')}>
                <div className='flex items-baseline justify-between gap-3'>
                  <span className='font-medium'>{r.qty ? `${qtyText(r)} ` : ''}{r.name}</span>
                  {r.amount !== null ? <span className='shrink-0 font-semibold'>{rowAmount(r)}</span> : null}
                </div>
                {r.detail ? <span className='text-sm text-muted-foreground'>{r.detail}</span> : null}
                {r.design ? <span className='whitespace-pre-line break-words text-sm text-muted-foreground'>{t.design}: {r.design}</span> : null}
                {r.amount === null ? (
                  <span className='text-sm text-muted-foreground'>
                    {r.status === 'size' ? t.summaryNeedSize : r.status === 'quantity' ? t.summaryNeedQuantity : t.summaryQuote}
                  </span>
                ) : r.unit ? (
                  <span className='text-sm text-muted-foreground'>{r.startingAt ? `${sw} ` : ''}{money(r.unit)} {unitOf(r.name) ? `${t.summaryPer} ${unitOf(r.name)}` : t.summaryEach}</span>
                ) : null}
              </div>
            ))}
            {summary.addOns.length ? (
              <div className='grid gap-2 border-t border-border pt-3'>
                <span className='text-sm font-semibold text-muted-foreground'>{t.summaryAddOns}</span>
                {summary.addOns.map((a) => (
                  <div key={a.id} data-summary-addon className='flex items-baseline justify-between gap-3'>
                    <span>{a.id === 'setup' ? t.tableSetup : a.id === 'rush' ? t.summaryRush : `${t.summaryDelivery}: ${a.name}`}</span>
                    <span className='shrink-0 font-semibold'>{a.startingAt ? `${sw} ` : ''}{money(a.amount)}</span>
                  </div>
                ))}
              </div>
            ) : null}
            {summary.hasItems ? (
              <div data-coupon className='grid gap-2 border-t border-border pt-3'>
                {coupon ? (
                  <div className='flex items-baseline justify-between gap-3'>
                    <span className='font-medium'>{t.summaryDiscount} {coupon.code} {t.couponApplied}</span>
                    <Button type='button' variant='ghost' className='h-8 px-2 text-sm text-muted-foreground' onClick={removeCoupon}>{t.couponRemove}</Button>
                  </div>
                ) : (
                  <>
                    <Label htmlFor='of-coupon' className='text-sm font-semibold text-muted-foreground'>{t.couponLabel}</Label>
                    <div className='flex gap-2'>
                      <Input
                        id='of-coupon'
                        className={control}
                        value={couponInput}
                        onChange={(e) => { setCouponInput(e.target.value); setCouponMsg(''); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); } }}
                        autoComplete='off'
                        autoCapitalize='characters'
                      />
                      <Button type='button' variant='outline' className='h-11 px-4' disabled={couponBusy || !couponInput.trim()} onClick={applyCoupon}>
                        {couponBusy ? t.couponChecking : t.couponApply}
                      </Button>
                    </div>
                  </>
                )}
                {couponMsg ? <p role='alert' data-coupon-message className='m-0 text-sm font-medium text-destructive'>{couponMsg}</p> : null}
                {summary.couponShort ? <p data-coupon-minimum className='m-0 text-sm text-muted-foreground'>{t.couponMinimum} {money(coupon.minSubtotal)}.</p> : null}
              </div>
            ) : null}
            {summary.discount > 0 ? (
              <div data-summary-discount className='flex items-baseline justify-between gap-3'>
                <span>{t.summaryDiscount} {summary.couponCode}</span>
                <span className='shrink-0 font-semibold'>-{money(summary.discount)}</span>
              </div>
            ) : null}
            {summary.hasItems || summary.addOns.length ? (
              <div className='flex items-baseline justify-between gap-3 border-t-2 border-foreground/20 pt-3 text-lg'>
                <span className='font-heading font-semibold'>{t.summaryTotal}</span>
                <span data-summary-total className='font-semibold'>{summary.startingAt ? `${sw} ` : ''}{money(summary.total)}</span>
              </div>
            ) : null}
            {summary.unpriced ? (
              <p data-summary-quoted className='-mt-1 m-0 text-right text-sm text-muted-foreground'>{t.summaryPlusQuoted} {summary.rows.filter((r) => r.status === 'quote').map((r) => r.name).join(', ')}</p>
            ) : null}
            <div data-summary-details className='grid gap-3 border-t border-border pt-3'>
              <span className='text-sm font-semibold text-muted-foreground'>{t.summaryDetails}</span>
              {detailRows.map(([label, value]) => (
                <div key={label} className='grid gap-0.5'>
                  <span className='text-sm text-muted-foreground'>{label}</span>
                  <span className='whitespace-pre-line break-words'>{value}</span>
                </div>
              ))}
            </div>
            {t.summaryNote ? <p className='m-0 text-sm text-muted-foreground'>{t.summaryNote}</p> : null}
          </CardContent>
        </Card>

        <div id='order-status' role='status' aria-live='polite'>
          {status === 'invalid' ? <p className='m-0 font-medium text-destructive'>{t.required}</p> : null}
          {status === 'error' ? <p className='m-0 font-medium text-destructive'>{t.error}</p> : null}
        </div>

        <div className='flex flex-col items-start gap-3'>
          <Button type='submit' disabled={status === 'sending' || declined} className='h-12 w-full px-8 text-base'>
            {status === 'sending' ? t.sending : t.submit}
          </Button>
          {t.footnote ? <p className='m-0 text-sm text-muted-foreground'>{t.footnote}</p> : null}
        </div>
      </aside>

      {/* Honeypot: hidden from people, bots fill it in. */}
      <div aria-hidden='true' className='absolute -left-[9999px] h-0 w-0 overflow-hidden'>
        <Label htmlFor='of-website'>Website</Label>
        <Input id='of-website' tabIndex={-1} autoComplete='off' value={values.website} onChange={set('website')} />
      </div>
    </form>
  );
};

export default OrderForm;
