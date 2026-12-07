import React from 'react';
import { Link, useLocation } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { useContent } from '../../data/ContentContext';

// A sticky Order Now button for phones. Hidden where it would be redundant.
const OrderBar = () => {
  const { pathname } = useLocation();
  const { settings } = useContent();
  if (pathname.startsWith('/order') || pathname.startsWith('/thankyou')) {
    return null;
  }
  return (
    <div className='fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden'>
      <Button asChild className='h-12 w-full text-base'>
        <Link to='/order'>{settings.orderButtonLabel}</Link>
      </Button>
    </div>
  );
};

export default OrderBar;
