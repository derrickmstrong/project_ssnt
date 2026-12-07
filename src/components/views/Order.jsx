import React from 'react';

import { useScrollTop } from '@/lib/useScrollTop';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';

const Order = () => {
  const { settings, orderPage } = useContent();
  useScrollTop();
  return (
    <Page>
      <title>{`${orderPage.heading} - ${settings.businessName}`}</title>
      <PageHeader title={orderPage.heading}>
        {orderPage.intro ? (
          <p className='mb-0 mt-3 max-w-xl whitespace-pre-line text-lg text-muted-foreground'>
            {orderPage.intro}
          </p>
        ) : null}
      </PageHeader>
      <div className='mx-auto max-w-3xl px-4 pt-4'>
        <iframe
          title='Order form'
          src={settings.orderFormUrl}
          className='min-h-[1100px] w-full rounded-2xl border border-border bg-card'
        />
      </div>
    </Page>
  );
};

export default Order;
