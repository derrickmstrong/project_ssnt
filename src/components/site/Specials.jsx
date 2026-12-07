import React from 'react';
import { useContent, activeSpecials } from '../../data/ContentContext';

// The active monthly specials, as shown in the Specials dialog.
const Specials = () => {
  const { specials } = useContent();
  return (
    <div className='flex flex-col gap-3'>
      {activeSpecials(specials).map((item) => (
        <section
          key={`${item.title}-${item.startDate}`}
          className='rounded-lg border border-border bg-card p-4'>
          <h3 className='m-0 font-heading text-lg font-semibold text-foreground'>
            {item.title}
          </h3>
          <p className='mb-0 mt-2 whitespace-pre-line text-sm text-muted-foreground'>
            {item.body}
          </p>
        </section>
      ))}
    </div>
  );
};

export default Specials;
