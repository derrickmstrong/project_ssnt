// Order-form choices that come from the old Jotform. They live on each menu item in
// Sanity (Menu > item > "Order form choices"); this map is only the bundled default
// used when Sanity can't be reached, and the source for the one-time Sanity seeding.
const ICING = ['Vanilla', 'Strawberry', 'Chocolate', 'Lemon', 'Cream Cheese'];

export const ORDER_OPTIONS = {
  Cupcakes: { quantityLabel: 'Dozen', extras: [{ label: 'Icing', options: ICING }] },
  Cakes: { quantityLabel: 'Quantity', extras: [{ label: 'Icing', options: ICING }] },
  'Pound Cakes': { quantityLabel: 'Quantity', extras: [{ label: 'Icing', options: ['Yes', 'No'] }] },
  Cookies: { quantityLabel: 'Dozen' },
  'Cookies w/Candy': { quantityLabel: 'Dozen' },
  'Cookies w/Edible Image': { quantityLabel: 'Dozen' },
  'Lemon Squares': { quantityLabel: '9" x 13" Tray' },
  'Pretzel Rods': {
    quantityLabel: 'Dozen',
    extras: [
      { label: 'Type of chocolate', options: ['Chocolate-covered'] },
      { label: 'Drizzle color', optional: true, options: ['None', 'Red', 'Green', 'Blue', 'Pink', 'White', 'Orange', 'Purple', 'Black', 'Yellow'] },
    ],
  },
};

export const QUANTITY_OPTIONS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'More than 10 (tell us in the notes)'];
export const DELIVERY_ZONES = [
  { label: 'Within zip code 31076', fee: 0, startingAt: false, zip: '31076' },
  { label: 'Outside zip code 31076', fee: 25, startingAt: true },
];
export const TABLE_SETUP_FEE = 35;
export const STANDARD_LEAD_BUSINESS_DAYS = 5; // regular orders: this many days out (no rush fee)
export const RUSH_MIN_DAYS = 3; // rush orders: no earlier than this many days out
export const RUSH_FEE = 50;
export const RUSH_FEE_LARGE = 150; // tier cakes and custom items
export const RUSH_LARGE_ITEMS = ['Tier Cakes', 'Custom Cakes'];
// Preferred pickup/delivery times, in whole hours (24-hour clock).
export const WEEKDAY_START_HOUR = 18; // Mon-Fri 6 PM
export const WEEKDAY_END_HOUR = 20; // to 8 PM
export const WEEKEND_START_HOUR = 12; // Sat-Sun 12 PM
export const WEEKEND_END_HOUR = 18; // to 6 PM

// Design ideas box on the order form: 'required', 'optional' or 'none'. Set per item in
// Sanity (Menu > item > Order form choices > Design ideas box); these are the defaults.
export const DESIGN_IDEAS_REQUIRED = ['Custom Cakes', 'Tier Cakes'];
export const DESIGN_IDEAS_NONE = ['Lemon Squares', 'Cake Tastings', 'Cookies', 'Cookies w/Candy'];
export const designIdeasFor = (item) => {
  if (!item || !item.title) return 'optional';
  if (['required', 'optional', 'none'].includes(item.orderDesignIdeas)) return item.orderDesignIdeas;
  if (DESIGN_IDEAS_REQUIRED.includes(item.title)) return 'required';
  if (DESIGN_IDEAS_NONE.includes(item.title) || item.category === 'specialty') return 'none';
  return 'optional';
};

// Flavors on the order form. 'one' is a single dropdown; 'several' is a set of checkboxes,
// up to the quantity chosen (cake tastings). An item with no flavors of its own can borrow
// another item's list. Both are set per item in Sanity; these are the defaults.
export const FLAVOR_PICK_DEFAULTS = { 'Cake Tastings': { pick: 'several', from: 'Cakes' } };
export const flavorPickFor = (item) => {
  const d = (item && FLAVOR_PICK_DEFAULTS[item.title]) || {};
  return {
    pick: (item && ['one', 'several'].includes(item.orderFlavorPick) ? item.orderFlavorPick : d.pick) || 'one',
    from: ((item && item.orderFlavorsFrom) || d.from || '').trim(),
  };
};
