// Food & beverage catalogue available for pre-order at checkout.
export const COMBOS = [
  {
    code: 'POPCORN-S',
    name: 'Classic Popcorn',
    description: 'Salted popcorn, 250 ml tub',
    price: 120,
  },
  {
    code: 'POPCORN-L',
    name: 'Large Popcorn Combo',
    description: 'Large popcorn + 2 soft drinks',
    price: 350,
  },
  {
    code: 'COKE',
    name: 'Soft Drink',
    description: 'Pepsi / Coke, 500 ml',
    price: 90,
  },
  {
    code: 'NACHOS',
    name: 'Nachos & Cheese',
    description: 'Nachos with warm cheese dip',
    price: 160,
  },
  {
    code: 'COUPLE',
    name: 'Couple Combo',
    description: '2 large popcorn + 2 drinks + nachos',
    price: 520,
  },
];

export const getCombo = (code) =>
  COMBOS.find((c) => c.code === String(code || '').toUpperCase().trim()) || null;
