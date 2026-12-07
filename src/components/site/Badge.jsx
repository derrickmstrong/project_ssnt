import React from 'react';

// A scalloped badge, echoing the logo's edge, with a photo set inside it.
const SCALLOPS = 18;

const Badge = ({ src, alt = '', className = '', position = '50% 50%', zoom = 1 }) => {
  const scallops = Array.from({ length: SCALLOPS }, (_, i) => {
    const angle = (i / SCALLOPS) * Math.PI * 2;
    return { x: 50 + Math.cos(angle) * 41, y: 50 + Math.sin(angle) * 41, key: i };
  });
  return (
    <div className={`relative aspect-square ${className}`}>
      <svg
        viewBox='0 0 100 100'
        aria-hidden='true'
        className='absolute inset-0 size-full fill-secondary'>
        <circle cx='50' cy='50' r='41' />
        {scallops.map((s) => (
          <circle key={s.key} cx={s.x} cy={s.y} r='8.4' />
        ))}
      </svg>
      <div className='absolute inset-[9%] overflow-hidden rounded-full bg-foreground p-[2.5%]'>
        <div className='size-full overflow-hidden rounded-full'>
          <img
            src={src}
            alt={alt}
            className='size-full object-cover'
            style={{ objectPosition: position, transform: `scale(${zoom})`, transformOrigin: position }}
          />
        </div>
      </div>
    </div>
  );
};

export default Badge;
