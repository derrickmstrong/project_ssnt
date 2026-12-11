import React, { useEffect, useMemo, useRef, useState } from 'react';

import { cn } from '@/lib/utils';
import { useScrollTop } from '@/lib/useScrollTop';
import Paragraphs from '../Paragraphs';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import ItemAction from '../site/ItemAction';
import { useContent } from '../../data/ContentContext';

const SECTIONS = [
  { id: 'sweet', labelKey: 'sweetHeading', imageKey: 'sweetImageUrl', category: 'sweet' },
  { id: 'treat', labelKey: 'treatHeading', imageKey: 'treatImageUrl', category: 'treat' },
  { id: 'specialty', labelKey: 'specialtyHeading', imageKey: 'specialtyImageUrl', category: 'specialty' },
];

const flavorKey = (item) =>
  `${item.flavors.join('|')}||${item.specialtyFlavors.join('|')}`;

// When several items offer exactly the same flavors (cupcakes and cakes do),
// show that list once in a Flavors panel instead of repeating it on each card.
const findSharedFlavors = (items) => {
  const groups = new Map();
  items.forEach((item) => {
    if (!item.flavors.length) return;
    const key = flavorKey(item);
    groups.set(key, [...(groups.get(key) || []), item]);
  });
  const best = [...groups.entries()]
    .filter(([, group]) => group.length > 1)
    .sort((a, b) => b[1].length - a[1].length)[0];
  if (!best) return null;
  const [key, group] = best;
  return {
    key,
    titles: group.map((i) => i.title),
    flavors: group[0].flavors,
    specialtyFlavors: group[0].specialtyFlavors,
  };
};

// Highlights the jump-bar button for the section being read.
const useActiveSection = (ids) => {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const seen = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) =>
          e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)
        );
        const first = ids.find((id) => seen.has(id));
        if (first) setActive(first);
      },
      { rootMargin: '-25% 0px -55% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
};

// True at Tailwind's md breakpoint and up.
const useWide = () => {
  const query = '(min-width: 768px)';
  const get = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(query).matches;
  const [wide, setWide] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide;
};

// Two columns of cards that stay even: each card goes into whichever column is
// shorter so far, using the cards' real heights. Hiding an item in Sanity then
// just reflows the rest, with no big gap under one column. Phones get one column
// in menu order.
const Masonry = ({ items, render }) => {
  const wide = useWide();
  const [heights, setHeights] = useState({});
  const box = useRef(null);

  const cols = [[], []];
  const totals = [0, 0];
  items.forEach((item, i) => {
    // Before measuring, alternate; afterwards, fill the shorter column.
    const h = heights[item.title];
    const c = h === undefined ? i % 2 : totals[0] <= totals[1] ? 0 : 1;
    cols[c].push(item);
    totals[c] += h || 0;
  });
  const layoutKey = cols.map((col) => col.map((x) => x.title).join('|')).join('||');
  // Measure every card; re-run when cards move, since a moved card is a new element.
  useEffect(() => {
    if (!wide || !box.current || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver((entries) =>
      setHeights((prev) => {
        let next = prev;
        entries.forEach((e) => {
          const key = e.target.dataset.key;
          const h = e.target.offsetHeight;
          if (prev[key] !== h) next = { ...next, [key]: h };
        });
        return next;
      })
    );
    box.current.querySelectorAll('[data-key]').forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [wide, layoutKey]);
  const card = (item) => (
    <div key={item.title} data-key={item.title}>
      {render(item)}
    </div>
  );
  if (!wide) return <div className='flex flex-col gap-5'>{items.map(render)}</div>;
  return (
    <div ref={box} className='grid grid-cols-2 items-start gap-5' data-menu-columns>
      {cols.map((col, i) => (
        <div key={i} className='flex flex-col gap-5'>{col.map(card)}</div>
      ))}
    </div>
  );
};

const Pills = ({ label, items, tone }) => (
  <div>
    <p className='m-0 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
      {label}
    </p>
    <ul className='m-0 flex list-none flex-wrap gap-1.5 p-0'>
      {items.map((flavor) => (
        <li
          key={flavor}
          className={cn(
            'rounded-full border px-3 py-1 text-sm text-foreground',
            tone === 'specialty'
              ? 'border-primary bg-primary/15'
              : 'border-border bg-background'
          )}>
          {flavor}
        </li>
      ))}
    </ul>
  </div>
);

// Closing note (extra fees and the like). The first line is the headline of the
// note; any further lines follow it in smaller type.
const MenuNote = ({ heading, text }) => {
  const [first, ...rest] = text
    .replace(/^\s*note:\s*/i, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  return (
    <section
      aria-labelledby='menu-note'
      className='relative overflow-hidden rounded-[2rem] bg-brownie text-creamy'>
      <img
        src={`${process.env.PUBLIC_URL}/assets/drip.svg`}
        alt=''
        aria-hidden='true'
        className='pointer-events-none absolute -top-1 right-0 w-[520px] max-w-none select-none md:w-[640px]'
      />
      <div className='relative grid gap-4 px-6 pb-8 pt-24 md:grid-cols-[auto_1fr] md:items-end md:gap-12 md:px-12 md:pb-10 md:pt-20'>
        <h2 id='menu-note' className='m-0 font-script text-5xl font-normal leading-none md:text-6xl'>
          {heading}
        </h2>
        <div className='border-creamy/25 md:border-l md:pl-12'>
          <p className='m-0 font-heading text-xl font-medium leading-snug md:text-2xl'>{first}</p>
          {rest.length ? (
            <p className='mb-0 mt-2 text-base text-creamy/80'>{rest.join(' ')}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
};

const FlavorsPanel = ({ shared, text }) => (
  <div className='mb-6 rounded-3xl border border-border bg-card p-6 md:p-7'>
    <h3 className='m-0 font-heading text-2xl font-semibold'>{text.flavorsHeading}</h3>
    <p className='mb-5 mt-1 text-sm text-muted-foreground'>
      {text.flavorsNote ||
        `Choose any for our ${shared.titles.join(' and ').toLowerCase()}.`}
    </p>
    <div className='grid gap-6 md:grid-cols-2'>
      <Pills label='Classic' items={shared.flavors} />
      {shared.specialtyFlavors.length ? (
        <Pills label='Specialty' items={shared.specialtyFlavors} tone='specialty' />
      ) : null}
    </div>
  </div>
);

// "Starting at $45 Classic / $65 Specialty" -> { classic: '$45', specialty: '$65' }
const parseSizePrice = (text) => {
  const m = /\$\s?(\d+(?:\.\d+)?)[^$]*?classic[^$]*?\$\s?(\d+(?:\.\d+)?)/i.exec(text || '');
  return m ? { classic: `$${m[1]}`, specialty: `$${m[2]}` } : null;
};

// Per-size pricing (cakes), shown right inside the item it belongs to.
const Sizes = ({ sizes, heading }) => {
  if (!sizes.length) return null;
  const rows = sizes.map((s) => ({ ...s, parsed: parseSizePrice(s.price) }));
  const tidy = rows.every((r) => r.parsed);
  return (
    <div className='mt-4 rounded-2xl bg-muted/70 p-4'>
      <h4 className='m-0 mb-2 font-sans text-sm font-semibold'>
        {heading}
        {tidy ? (
          <span className='ml-2 font-normal text-muted-foreground'>starting at</span>
        ) : null}
      </h4>
      {tidy ? (
        <table className='w-full border-collapse text-sm'>
          <thead>
            <tr className='text-left text-muted-foreground'>
              <th scope='col' className='pb-1 font-medium'>Size</th>
              <th scope='col' className='pb-1 text-right font-medium'>Classic</th>
              <th scope='col' className='pb-1 text-right font-medium'>Specialty</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className='border-t border-border/70'>
                <th scope='row' className='py-2 text-left font-medium'>{r.label}</th>
                <td className='py-2 text-right'>{r.parsed.classic}</td>
                <td className='py-2 text-right'>{r.parsed.specialty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <dl className='m-0 grid text-sm'>
          {rows.map((r) => (
            <div
              key={r.label}
              className='flex justify-between gap-4 border-t border-border/70 py-2'>
              <dt className='shrink-0 font-medium'>{r.label}</dt>
              <dd className='m-0 text-right text-muted-foreground'>{r.price}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
};

// "Starting at $85/each" -> "from $85/each"
const tidyPrice = (text) => (text || '').replace(/^starting at\s*/i, 'from ');

const Price = ({ item }) => {
  const chip = 'rounded-xl bg-muted px-3 py-1.5 text-sm font-semibold leading-snug';
  if (item.classicPrice) {
    return (
      <div className={chip}>
        <div>Classic {tidyPrice(item.classicPrice)}</div>
        <div>Specialty {tidyPrice(item.specialtyPrice)}</div>
      </div>
    );
  }
  if (!item.price) return null;
  return <div className={chip}>{tidyPrice(item.price)}</div>;
};

const MenuCard = ({ item, email, hoistKey, sizesHeading }) => {
  const ownFlavors = !(hoistKey && item.flavors.length && flavorKey(item) === hoistKey);
  return (
    <article className='overflow-hidden rounded-3xl border border-border bg-card'>
      {item.imageUrl ? (
        <img
          src={item.imageUrl}
          alt=''
          loading='lazy'
          className='aspect-[2/1] w-full object-cover'
        />
      ) : null}
      <div className='p-5 md:p-6'>
        <div className='flex items-start justify-between gap-4'>
          <h3 className='m-0 font-heading text-2xl font-semibold leading-tight'>
            {item.title}
          </h3>
          <Price item={item} />
        </div>
        {item.snippet ? (
          <p className='mb-0 mt-2 italic text-muted-foreground'>{item.snippet}</p>
        ) : null}
        {ownFlavors && item.flavors.length ? (
          <div className='mt-4 flex flex-col gap-4'>
            <Pills
              label={item.specialtyFlavors.length ? 'Classic' : 'Flavors'}
              items={item.flavors}
            />
            {item.specialtyFlavors.length ? (
              <Pills label='Specialty' items={item.specialtyFlavors} tone='specialty' />
            ) : null}
          </div>
        ) : null}
        <Sizes sizes={item.sizes} heading={sizesHeading} />
        <div className='mt-5'>
          <ItemAction item={item} email={email} />
        </div>
      </div>
    </article>
  );
};

const SpecialtyTile = ({ item }) => (
  <article className='min-w-0 grow basis-60 overflow-hidden rounded-3xl bg-secondary/35'>
    {item.imageUrl ? <img src={item.imageUrl} alt='' loading='lazy' className='aspect-[2/1] w-full object-cover' /> : null}
    <div className='p-5 md:p-6'>
    <h3 className='m-0 font-heading text-xl font-semibold'>{item.title}</h3>
    {item.description ? (
      <p className='mb-0 mt-2 text-foreground/85'>{item.description}</p>
    ) : null}
    </div>
  </article>
);

const FullMenu = () => {
  const { menu, menuText, settings } = useContent();
  useScrollTop();

  const byCategory = useMemo(
    () =>
      Object.fromEntries(
        SECTIONS.map((s) => [s.id, menu.filter((i) => i.category === s.category)])
      ),
    [menu]
  );
  const shown = SECTIONS.filter((s) => byCategory[s.id].length);
  const ids = useMemo(() => shown.map((s) => s.id), [shown.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const active = useActiveSection(ids);
  const shared = useMemo(() => findSharedFlavors(byCategory.sweet), [byCategory]);

  const jump = (id) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <Page>
      <title>{`${menuText.pageHeading} - ${settings.businessName}`}</title>
      <PageHeader title={menuText.pageHeading} />

      {/* Sticky jump bar: a small pill, so the drip stays visible around it. */}
      <div className='pointer-events-none sticky top-[4.5rem] z-30 mx-auto max-w-6xl px-4'>
        <nav
          aria-label='Menu sections'
          className='pointer-events-auto inline-flex gap-1 rounded-full border border-border bg-background/95 p-1 shadow-sm backdrop-blur'>
          {shown.map((s) => (
            <button
              key={s.id}
              type='button'
              aria-current={active === s.id ? 'true' : undefined}
              onClick={() => jump(s.id)}
              className={cn(
                'h-9 rounded-full px-4 text-sm font-medium transition-colors',
                active === s.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground/80 hover:bg-muted hover:text-foreground'
              )}>
              {menuText[s.labelKey]}
            </button>
          ))}
        </nav>
      </div>

      <div className='mx-auto flex max-w-6xl flex-col gap-12 px-4 pt-8'>
        {shown.map((s) => {
          const items = byCategory[s.id];
          return (
            <section key={s.id} id={s.id} className='scroll-mt-32'>
              {menuText[s.imageKey] ? (
                <img
                  src={menuText[s.imageKey]}
                  alt=''
                  data-section-image={s.id}
                  loading='lazy'
                  className='mb-6 aspect-[3/1] w-full rounded-3xl object-cover'
                />
              ) : null}
              <h2 className='m-0 font-heading text-4xl font-semibold'>
                {menuText[s.labelKey]}
              </h2>
              <span className='mb-6 mt-3 block h-1 w-14 rounded-full bg-primary' />

              {s.id === 'sweet' && shared ? <FlavorsPanel shared={shared} text={menuText} /> : null}

              {s.id === 'specialty' ? (
                // Tiles grow to fill their row, so a hidden item never leaves an empty slot.
                <div className='flex flex-wrap gap-4'>
                  {items.map((item) => (
                    <SpecialtyTile key={item.title} item={item} />
                  ))}
                </div>
              ) : (
                <Masonry
                  items={items}
                  render={(item) => (
                    <MenuCard
                      key={item.title}
                      item={item}
                      email={settings.email}
                      hoistKey={s.id === 'sweet' && shared ? shared.key : null}
                      sizesHeading={menuText.sizesHeading}
                    />
                  )}
                />
              )}
            </section>
          );
        })}

        {settings.priceListNote ? <MenuNote heading={menuText.noteHeading} text={settings.priceListNote} /> : null}
      </div>
    </Page>
  );
};

export default FullMenu;
