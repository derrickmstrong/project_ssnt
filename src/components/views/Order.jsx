import React from 'react';

import { useScrollTop } from '@/lib/useScrollTop';
import Page from '../site/Page';
import PageHeader from '../site/PageHeader';
import { useContent } from '../../data/ContentContext';
import OrderForm from './OrderForm';

const Order = () => {
  const { settings, orderPage } = useContent();
  useScrollTop();
  // The order service address is set at build time (VITE_ORDER_ENDPOINT, see api/README.md).
  // Until it is connected the form still shows, and sending reports a friendly error.
  const endpoint = import.meta.env.VITE_ORDER_ENDPOINT;

  return (
    <Page>
      <title>{`${orderPage.heading} - ${settings.businessName}`}</title>
      <PageHeader title={orderPage.heading} dripBehind>
        {orderPage.intro ? (
          <p className='mb-0 mt-3 max-w-xl whitespace-pre-line text-lg text-muted-foreground'>
            {orderPage.intro}
          </p>
        ) : null}
      </PageHeader>
      <div className='mx-auto max-w-6xl px-4 pt-4'>
        <OrderForm endpoint={endpoint} />

        {/*
          JOTFORM (kept on purpose, in case the owner wants it back).
          To go back to the Jotform: delete the <OrderForm /> line above and uncomment
          this iframe. The Jotform address is in Sanity, Site Settings > "Order form link"
          (settings.orderFormUrl, bundled default https://form.jotform.com/201154754968160).

          <iframe
            title='Order form'
            src={settings.orderFormUrl}
            className='min-h-[1100px] w-full rounded-2xl border border-border bg-card'
          />
        */}
      </div>
    </Page>
  );
};

export default Order;
