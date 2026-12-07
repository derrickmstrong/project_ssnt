import React, { useEffect, useState } from 'react';

// Shows a button once the page has scrolled past `showAt` pixels, and scrolls
// smoothly back to the top when clicked.
const BackToTop = ({ showAt = 100, children }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > showAt);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [showAt]);

  if (!visible) return null;
  return (
    <span
      role='presentation'
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      style={{ fontSize: '1.5em', marginRight: '40px' }}>
      {children}
    </span>
  );
};

export default BackToTop;
