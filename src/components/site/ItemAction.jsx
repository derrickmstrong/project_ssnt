import React from 'react';
import { Link } from 'react-router-dom';

const linkClass =
  'text-sm font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4';

// The call to action for a menu item: order, ask for a quote, or schedule.
const ItemAction = ({ item, email, onNavigate }) => {
  if (item.priceAction === 'quote' || item.priceAction === 'schedule') {
    return (
      <a href={`mailto:${email}`} className={linkClass}>
        {item.priceAction === 'quote' ? 'Request a quote' : 'Schedule now'}
      </a>
    );
  }
  return (
    <Link to='/order' onClick={onNavigate} className={linkClass}>
      Order now
    </Link>
  );
};

export default ItemAction;
