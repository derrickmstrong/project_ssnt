import React from 'react';

import { Button } from '@/components/ui/button';
import { useScrollTop } from '@/lib/useScrollTop';
import PageHeader from '../site/PageHeader';
import ItemAction from '../site/ItemAction';
import { useContent } from '../../data/ContentContext';

const SECTIONS = [
  { id: 'sweet', label: 'Sweets', category: 'sweet' },
  { id: 'treat', label: 'Treats', category: 'treat' },
  { id: 'specialty', label: 'Specialty', category: 'specialty' },
];

const Price = ({ item }) => {
  if (item.classicPrice) {
    return (
      <div className='text-sm font-semibold sm:text-right'>
        <div>Classic: {item.classicPrice}</div>
        <div>Specialty: {item.specialtyPrice}</div>
      </div>
    );
  }
  if (!item.price) return null;
  return <div className='text-sm font-semibold sm:text-right'>{item.price}</div>;
};

const Details = ({ item }) => {
  const line = 'm-0 text-muted-foreground';
  const label = 'font-semibold text-foreground';
  if (item.specialtyFlavors.length) {
    return (
      <div className='mt-3 flex flex-col gap-2'>
        <p className={line}>
          <span className={label}>Classic Cake Flavors:</span>{' '}
          {item.flavors.join(', ')}
        </p>
        <p className={line}>
          <span className={label}>Specialty Cake Flavors:</span>{' '}
          {item.specialtyFlavors.join(', ')}
        </p>
      </div>
    );
  }
  if (item.flavors.length) {
    return (
      <p className={`${line} mt-3`}>
        <span className={label}>Flavors:</span> {item.flavors.join(', ')}
      </p>
    );
  }
  if (item.category !== 'sweet' && item.description) {
    return <p className={`${line} mt-3`}>{item.description}</p>;
  }
  return null;
};

const MenuCard = ({ item, email }) => (
  <article className='flex flex-col rounded-2xl border border-border bg-card p-5 md:p-6'>
    <div className='flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-6'>
      <h3 className='m-0 font-heading text-2xl font-semibold leading-tight'>
        {item.title}
      </h3>
      <Price item={item} />
    </div>
    {item.snippet ? (
      <p className='mb-0 mt-2 italic text-muted-foreground'>{item.snippet}</p>
    ) : null}
    <Details item={item} />
    <div className='mt-auto pt-5'>
      <ItemAction item={item} email={email} />
    </div>
  </article>
);

const FullMenu = () => {
  const { menu, settings } = useContent();
  useScrollTop();

  const jump = (id) =>
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className='pb-8'>
      <title>Full Menu - Sam's Sweets & Treats</title>
      <PageHeader title='Full Menu'>
        <div className='mt-5 flex flex-wrap gap-2' role='group' aria-label='Jump to'>
          {SECTIONS.map((s) => (
            <Button
              key={s.id}
              type='button'
              variant='outline'
              className='h-10 rounded-full px-5 text-sm'
              onClick={() => jump(s.id)}>
              {s.label}
            </Button>
          ))}
        </div>
      </PageHeader>

      <div className='mx-auto flex max-w-6xl flex-col gap-14 px-4 pt-10'>
        {SECTIONS.map((s) => {
          const items = menu.filter((item) => item.category === s.category);
          if (!items.length) return null;
          return (
            <section key={s.id} id={s.id} className='scroll-mt-24'>
              <h2 className='m-0 font-heading text-4xl font-semibold'>{s.label}</h2>
              <span className='mb-6 mt-3 block h-1 w-14 rounded-full bg-primary' />
              <div className='grid gap-5 md:grid-cols-2'>
                {items.map((item) => (
                  <MenuCard key={item.title} item={item} email={settings.email} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default FullMenu;
