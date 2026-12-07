import React from 'react';

import Paragraphs from '../Paragraphs';
import ItemAction from './ItemAction';
import { useContent } from '../../data/ContentContext';

// The price list, as shown in the Price List dialog.
const PriceList = ({ onNavigate }) => {
  const { menu, settings } = useContent();
  return (
    <div className='flex flex-col gap-3'>
      {menu
        .filter((item) => item.category !== 'specialty')
        .map((item) => (
          <section
            key={item.title}
            className='rounded-lg border border-border bg-card p-4'>
            <h3 className='m-0 font-heading text-lg font-semibold text-foreground'>
              {item.title}
            </h3>
            <div className='mt-2 text-sm text-muted-foreground'>
              {item.sizes.length ? (
                <dl className='m-0 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1'>
                  {item.sizes.map((size) => (
                    <React.Fragment key={size.label}>
                      <dt className='font-normal'>{size.label}</dt>
                      <dd className='m-0 text-right font-medium text-foreground'>
                        {size.price}
                      </dd>
                    </React.Fragment>
                  ))}
                </dl>
              ) : item.classicPrice ? (
                <p className='m-0'>
                  Classic: {item.classicPrice}
                  <br />
                  Specialty: {item.specialtyPrice}
                </p>
              ) : (
                <p className='m-0'>{item.price}</p>
              )}
            </div>
            <div className='mt-3'>
              <ItemAction
                item={item}
                email={settings.email}
                onNavigate={onNavigate}
              />
            </div>
          </section>
        ))}
      <Paragraphs
        text={settings.priceListNote}
        className='m-0 text-xs text-muted-foreground'
      />
    </div>
  );
};

export default PriceList;
