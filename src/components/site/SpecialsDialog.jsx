import React from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import Specials from './Specials';

// Popup for this month's specials, opened from the announcement bar.
const SpecialsDialog = ({ open, onClose }) => (
  <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
    <DialogContent className='max-h-[85vh] overflow-y-auto sm:max-w-md'>
      <DialogHeader>
        <DialogTitle className='font-heading text-xl'>This Month's Specials</DialogTitle>
        <DialogDescription>Available for a limited time.</DialogDescription>
      </DialogHeader>
      <Specials />
    </DialogContent>
  </Dialog>
);

export default SpecialsDialog;
