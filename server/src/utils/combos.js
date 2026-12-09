// Food & beverage catalogue available for pre-order at checkout.
// Prices are fixed here — the server is the single source of truth, never the client.
export const COMBOS = [
  // Popcorn & Snacks
  {
    code: 'POPCORN-S',
    name: 'Classic Salted Popcorn',
    description: 'Salted popcorn, 250 ml tub',
    price: 120,
    category: 'Popcorn & Snacks',
  },
  {
    code: 'POPCORN-B',
    name: 'Butter Popcorn',
    description: 'Buttery popcorn, 350 ml tub',
    price: 150,
    category: 'Popcorn & Snacks',
  },
  {
    code: 'POPCORN-C',
    name: 'Cheese Popcorn',
    description: 'Cheese-loaded popcorn, 350 ml tub',
    price: 190,
    category: 'Popcorn & Snacks',
  },
  {
    code: 'SAMOSA',
    name: 'Veg Samosa (2 pcs)',
    description: 'Crispy samosas with mint & tamarind chutney',
    price: 60,
    category: 'Popcorn & Snacks',
  },
  {
    code: 'FRIES',
    name: 'French Fries',
    description: 'Crispy salted fries with ketchup',
    price: 140,
    category: 'Popcorn & Snacks',
  },
  {
    code: 'NACHOS',
    name: 'Nachos & Cheese',
    description: 'Nachos with warm cheese dip',
    price: 160,
    category: 'Popcorn & Snacks',
  },
  {
    code: 'BURGER',
    name: 'Veg Burger',
    description: 'Grilled veg burger with a cheese slice',
    price: 170,
    category: 'Popcorn & Snacks',
  },
  {
    code: 'SANDWICH',
    name: 'Grilled Sandwich',
    description: 'Veg grilled sandwich with mint mayo',
    price: 150,
    category: 'Popcorn & Snacks',
  },
  {
    code: 'CANDY',
    name: 'Chocolate Box',
    description: 'Assorted chocolate box (6 pcs)',
    price: 100,
    category: 'Popcorn & Snacks',
  },

  // Beverages
  {
    code: 'COKE',
    name: 'Cold Drink',
    description: 'Pepsi / Coke / Sprite, 500 ml',
    price: 90,
    category: 'Beverages',
  },
  {
    code: 'COLD-COFFEE',
    name: 'Cold Coffee',
    description: 'Thick chocolate cold coffee, 300 ml',
    price: 150,
    category: 'Beverages',
  },
  {
    code: 'TEA',
    name: 'Masala Tea',
    description: 'Hot masala chai, 150 ml',
    price: 50,
    category: 'Beverages',
  },
  {
    code: 'LIME',
    name: 'Fresh Lime Soda',
    description: 'Sweet / salted lime soda, 300 ml',
    price: 80,
    category: 'Beverages',
  },
  {
    code: 'WATER',
    name: 'Mineral Water',
    description: 'Sealed 1 L bottle',
    price: 30,
    category: 'Beverages',
  },

  // Combos
  {
    code: 'COUPLE',
    name: 'Couple Combo',
    description: '2 large popcorn + 2 cold drinks + nachos',
    price: 520,
    category: 'Combos',
  },
  {
    code: 'FAMILY',
    name: 'Family Combo',
    description: '2 popcorn + 4 cold drinks + fries + samosa',
    price: 750,
    category: 'Combos',
  },
  {
    code: 'KIDS',
    name: 'Kids Combo',
    description: 'Small popcorn + juice + candy',
    price: 250,
    category: 'Combos',
  },
];

export const COMBO_CATEGORIES = ['Popcorn & Snacks', 'Beverages', 'Combos'];

export const getCombo = (code) =>
  COMBOS.find((c) => c.code === String(code || '').toUpperCase().trim()) || null;
