import React from 'react';
import { Link } from 'react-router-dom';

import { useContent } from '../../data/ContentContext';

const linkClass =
  'text-sm font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4';

// The call to action for a menu item: order, ask for a quote, or schedule.
const ItemAction = ({ item, email }) => {
  const { settings } = useContent();
  if (item.priceAction === 'quote' || item.priceAction === 'schedule') {
    return (
      <a href={`mailto:${email}`} className={linkClass}>
        {item.priceAction === 'quote' ? settings.quoteLinkText : settings.scheduleLinkText}
      </a>
    );
  }
  return (
    <Link to='/order' className={linkClass}>
      {settings.orderButtonLabel}
    </Link>
  );
};

export default ItemAction;
