import { useEffect } from 'react';

// Pages start at the top when you navigate to them.
export const useScrollTop = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
};
