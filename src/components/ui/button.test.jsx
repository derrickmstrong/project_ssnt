import React from 'react';
import { test, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Button } from '@/components/ui/button';

// Confirms the shadcn setup works: the "@" alias, the cn helper and Radix Slot.
test('shadcn Button renders with theme classes', () => {
  const { getByRole } = render(<Button>Order Now</Button>);
  const btn = getByRole('button', { name: 'Order Now' });
  expect(btn.className).toContain('bg-primary');
});
