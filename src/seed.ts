/**
 * Savoria Restaurant — Seed Script
 *
 * Usage:
 *   npx tsx src/seed.ts          # run seed (idempotent — safe to repeat)
 *   npx tsx src/seed.ts --verify # verify only, no writes
 *
 * Idempotency strategy:
 *   - Categories: upsert by slug
 *   - Dishes:     upsert by slug
 *   - Orders:     inserted once, identified by a stable notes tag [SEED_ORDER_x]
 *                 Re-runs skip creation if the tag already exists.
 */

import dotenv from 'dotenv';
dotenv.config();

import { supabaseAdmin } from './config/supabase';

// ─────────────────────────────────────────────────────────────
// CATEGORIES
// ─────────────────────────────────────────────────────────────
const CATEGORIES = [
  { name: 'Starters',      slug: 'starters' },
  { name: 'Mains',         slug: 'mains' },
  { name: 'Burgers',       slug: 'burgers' },
  { name: 'Pizza',         slug: 'pizza' },
  { name: 'Pasta',         slug: 'pasta' },
  { name: 'Grilled',       slug: 'grilled' },
  { name: 'Chicken',       slug: 'chicken' },
  { name: 'Seafood',       slug: 'seafood' },
  { name: 'Salads',        slug: 'salads' },
  { name: 'Desserts',      slug: 'desserts' },
  { name: 'Beverages',     slug: 'beverages' },
];

// ─────────────────────────────────────────────────────────────
// DISHES  (38 dishes across 11 categories)
// ─────────────────────────────────────────────────────────────
// image_url uses Unsplash Source — permanently accessible, no key needed.
// Format: https://images.unsplash.com/photo-{ID}?w=800&q=80

type DishSeed = {
  name: string;
  slug: string;
  description: string;
  price: number;
  category_slug: string;
  ingredients: string;
  is_featured: boolean;
  is_available: boolean;
  image_url: string;
};

const DISHES: DishSeed[] = [
  // ── STARTERS (4) ─────────────────────────────────────────
  {
    name: 'Burrata & Heirloom Tomato',
    slug: 'burrata-heirloom-tomato',
    description: 'Hand-stretched burrata served with vine-ripened heirloom tomatoes, aged balsamic glaze, cold-pressed Sicilian olive oil, and freshly torn basil. Light, vibrant, and deeply satisfying.',
    price: 17.00,
    category_slug: 'starters',
    ingredients: 'Burrata, heirloom tomatoes, fresh basil, aged balsamic, Sicilian olive oil, fleur de sel',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=800&q=80',
  },
  {
    name: 'Seared Foie Gras',
    slug: 'seared-foie-gras',
    description: 'Pan-seared duck liver on brioche toast with Sauternes reduction, micro-herbs, and fleur de sel. Rich, buttery, and elegantly presented.',
    price: 29.00,
    category_slug: 'starters',
    ingredients: 'Duck liver, Sauternes, brioche, micro-herbs, fleur de sel',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
  },
  {
    name: 'Truffle Arancini',
    slug: 'truffle-arancini',
    description: 'Crispy risotto balls infused with black truffle and Parmigiano Reggiano, served with a warm truffle aioli. Four pieces per portion.',
    price: 14.00,
    category_slug: 'starters',
    ingredients: 'Arborio rice, black truffle, Parmigiano Reggiano, breadcrumbs, egg, truffle aioli',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80',
  },
  {
    name: 'Tuna Tartare',
    slug: 'tuna-tartare',
    description: 'Sashimi-grade yellowfin tuna hand-cut and dressed with sesame oil, soy, ginger, and lime. Served with wonton crisps and avocado mousse.',
    price: 22.00,
    category_slug: 'starters',
    ingredients: 'Yellowfin tuna, sesame oil, soy sauce, ginger, lime, avocado, wonton crisps',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1534482421-64566f976cfa?w=800&q=80',
  },

  // ── MAINS (4) ────────────────────────────────────────────
  {
    name: 'Wagyu Beef Tenderloin',
    slug: 'wagyu-beef-tenderloin',
    description: 'A5 Wagyu tenderloin rested over truffle pomme purée, roasted bone marrow, and a Cabernet Sauvignon jus. The centrepiece of our kitchen.',
    price: 95.00,
    category_slug: 'mains',
    ingredients: 'A5 Wagyu, truffle, potato, bone marrow, Cabernet Sauvignon, thyme, butter',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=800&q=80',
  },
  {
    name: 'Roasted Duck Breast',
    slug: 'roasted-duck-breast',
    description: 'Slow-roasted Gressingham duck with cherry gastrique, celeriac remoulade, and wilted watercress. Rich, balanced, deeply satisfying.',
    price: 54.00,
    category_slug: 'mains',
    ingredients: 'Duck breast, cherries, celeriac, watercress, red wine, star anise',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1432139509613-5c4255815697?w=800&q=80',
  },
  {
    name: 'Braised Lamb Shank',
    slug: 'braised-lamb-shank',
    description: 'Slow-braised lamb shank in a rosemary and red wine reduction, served with creamy white bean cassoulet and gremolata.',
    price: 46.00,
    category_slug: 'mains',
    ingredients: 'Lamb shank, rosemary, red wine, white beans, garlic, gremolata',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80',
  },
  {
    name: 'Mushroom Wellington',
    slug: 'mushroom-wellington',
    description: 'A stunning vegetarian centrepiece — mixed wild mushrooms, spinach, and herbed ricotta wrapped in golden puff pastry. Served with red wine jus.',
    price: 36.00,
    category_slug: 'mains',
    ingredients: 'Mixed mushrooms, spinach, ricotta, puff pastry, shallots, thyme, red wine',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80',
  },

  // ── BURGERS (4) ──────────────────────────────────────────
  {
    name: 'The Savoria Classic Burger',
    slug: 'savoria-classic-burger',
    description: '200g dry-aged beef patty, aged cheddar, house pickles, caramelised onion, and special sauce in a toasted brioche bun. Served with hand-cut fries.',
    price: 22.00,
    category_slug: 'burgers',
    ingredients: 'Dry-aged beef, aged cheddar, brioche bun, pickles, caramelised onion, special sauce, lettuce',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
  },
  {
    name: 'Black Truffle Burger',
    slug: 'black-truffle-burger',
    description: 'Wagyu beef patty topped with black truffle paste, Gruyère, wild mushrooms, and truffle mayo. A burger that earns its price.',
    price: 36.00,
    category_slug: 'burgers',
    ingredients: 'Wagyu beef, black truffle paste, Gruyère, wild mushrooms, truffle mayo, brioche',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1550317138-10000687a72b?w=800&q=80',
  },
  {
    name: 'Crispy Chicken Burger',
    slug: 'crispy-chicken-burger',
    description: 'Buttermilk-fried chicken thigh with sriracha honey glaze, crunchy slaw, dill pickles, and chipotle mayo on a sesame bun.',
    price: 19.00,
    category_slug: 'burgers',
    ingredients: 'Chicken thigh, buttermilk, sriracha, honey, cabbage, dill pickles, chipotle mayo, sesame bun',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=800&q=80',
  },
  {
    name: 'Smash Burger Double Stack',
    slug: 'smash-burger-double-stack',
    description: 'Two thin smashed beef patties with double American cheese, shredded iceberg, yellow mustard, and house relish. Classic diner soul with a fine-dining edge.',
    price: 24.00,
    category_slug: 'burgers',
    ingredients: 'Beef patties, American cheese, iceberg, mustard, house relish, potato bun',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=800&q=80',
  },

  // ── PIZZA (3) ────────────────────────────────────────────
  {
    name: 'Margherita Classica',
    slug: 'margherita-classica',
    description: 'San Marzano tomato, fior di latte mozzarella, fresh basil, and extra-virgin olive oil on a 72-hour cold-fermented Neapolitan base. Simple. Perfect.',
    price: 18.00,
    category_slug: 'pizza',
    ingredients: 'San Marzano tomatoes, fior di latte, fresh basil, olive oil, Neapolitan dough',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80',
  },
  {
    name: 'Black Truffle & Mushroom Pizza',
    slug: 'black-truffle-mushroom-pizza',
    description: 'Crème fraîche base, wild mushrooms, black truffle shavings, Fontina, and fresh thyme. Finished with truffle oil.',
    price: 28.00,
    category_slug: 'pizza',
    ingredients: 'Crème fraîche, wild mushrooms, black truffle, Fontina, thyme, truffle oil',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
  },
  {
    name: 'Prosciutto e Rucola',
    slug: 'prosciutto-e-rucola',
    description: 'Tomato base, fior di latte, San Daniele prosciutto crudo, wild rocket, shaved Parmigiano Reggiano, and lemon-dressed capers.',
    price: 24.00,
    category_slug: 'pizza',
    ingredients: 'Tomato, fior di latte, prosciutto crudo, rocket, Parmigiano Reggiano, capers, lemon',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
  },

  // ── PASTA (3) ────────────────────────────────────────────
  {
    name: 'Tagliatelle al Ragù',
    slug: 'tagliatelle-al-ragu',
    description: 'Hand-rolled egg tagliatelle with a 6-hour slow-cooked Bolognese ragù of veal, pork, and beef. Finished with aged Parmigiano and a knob of butter.',
    price: 26.00,
    category_slug: 'pasta',
    ingredients: 'Egg tagliatelle, veal, pork, beef, tomato, carrot, celery, Parmigiano Reggiano, butter',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=800&q=80',
  },
  {
    name: 'Truffle Cacio e Pepe',
    slug: 'truffle-cacio-e-pepe',
    description: 'Tonnarelli pasta in the classic Roman tradition — Pecorino Romano, Parmigiano, cracked black pepper — elevated with freshly shaved black truffle.',
    price: 32.00,
    category_slug: 'pasta',
    ingredients: 'Tonnarelli, Pecorino Romano, Parmigiano Reggiano, black pepper, black truffle',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?w=800&q=80',
  },
  {
    name: 'Lobster Linguine',
    slug: 'lobster-linguine',
    description: 'Fresh linguine tossed with Cornish lobster, cherry tomatoes, white wine, garlic, chilli, and freshly chopped parsley. The sea in a bowl.',
    price: 44.00,
    category_slug: 'pasta',
    ingredients: 'Linguine, Cornish lobster, cherry tomatoes, white wine, garlic, chilli, parsley',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=800&q=80',
  },

  // ── GRILLED (3) ──────────────────────────────────────────
  {
    name: 'Grilled T-Bone Steak',
    slug: 'grilled-t-bone-steak',
    description: 'A 500g dry-aged T-bone over live coals, served with grilled bone marrow, chimichurri, and hand-cut triple-cooked chips.',
    price: 68.00,
    category_slug: 'grilled',
    ingredients: 'T-bone steak, bone marrow, chimichurri, rosemary, garlic, potato',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=800&q=80',
  },
  {
    name: 'Grilled Lamb Chops',
    slug: 'grilled-lamb-chops',
    description: 'Four French-trimmed lamb chops marinated in harissa, grilled over charcoal, and served with whipped feta, roasted peppers, and flatbread.',
    price: 42.00,
    category_slug: 'grilled',
    ingredients: 'Lamb chops, harissa, feta, roasted peppers, flatbread, mint',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80',
  },
  {
    name: 'Grilled Corn Fed Chicken',
    slug: 'grilled-corn-fed-chicken',
    description: 'Spatchcocked corn-fed chicken grilled over charcoal with lemon, thyme, and garlic butter. Served with roasted root vegetables.',
    price: 32.00,
    category_slug: 'grilled',
    ingredients: 'Corn-fed chicken, lemon, thyme, garlic butter, root vegetables',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c3?w=800&q=80',
  },

  // ── CHICKEN (3) ──────────────────────────────────────────
  {
    name: 'Chicken Parmigiana',
    slug: 'chicken-parmigiana',
    description: 'Crispy breaded chicken breast topped with San Marzano tomato sauce, melted mozzarella, and fresh basil. Served with puttanesca spaghetti.',
    price: 26.00,
    category_slug: 'chicken',
    ingredients: 'Chicken breast, breadcrumbs, San Marzano tomatoes, mozzarella, basil, spaghetti',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1612966476575-8c9a2a2e6edb?w=800&q=80',
  },
  {
    name: 'Chicken Tikka Masala',
    slug: 'chicken-tikka-masala',
    description: 'Tender chicken marinated in spiced yoghurt, charred in the tandoor, and finished in a velvety tomato and cream masala. Served with saffron basmati and garlic naan.',
    price: 24.00,
    category_slug: 'chicken',
    ingredients: 'Chicken, yoghurt, spices, tomatoes, cream, basmati, garlic naan',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&q=80',
  },
  {
    name: 'Lemon Herb Chicken Supreme',
    slug: 'lemon-herb-chicken-supreme',
    description: 'Pan-roasted chicken supreme with crispy skin, lemon butter jus, fine green beans, and fondant potato. Refined, comforting, and consistent.',
    price: 30.00,
    category_slug: 'chicken',
    ingredients: 'Chicken supreme, lemon, thyme, butter, green beans, potato',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80',
  },

  // ── SEAFOOD (4) ──────────────────────────────────────────
  {
    name: 'Pan-Roasted Sea Bass',
    slug: 'pan-roasted-sea-bass',
    description: 'Cornish sea bass over saffron risotto with charred fennel, capers, and lemon beurre blanc. The sea on a plate.',
    price: 58.00,
    category_slug: 'seafood',
    ingredients: 'Sea bass, saffron, Arborio rice, fennel, capers, lemon, butter',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1559742811-822873691df8?w=800&q=80',
  },
  {
    name: 'Lobster Thermidor',
    slug: 'lobster-thermidor',
    description: 'Half Atlantic lobster baked with a Dijon-cream sauce and a Gruyère crust. Classic in every sense.',
    price: 78.00,
    category_slug: 'seafood',
    ingredients: 'Atlantic lobster, Dijon mustard, cream, Gruyère, chives, tarragon',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1565559538629-b03f03640a76?w=800&q=80',
  },
  {
    name: 'Grilled King Prawns',
    slug: 'grilled-king-prawns',
    description: 'Six tiger prawns grilled with garlic, chilli, and herb butter, served on a bed of charred sourdough and baby spinach salad.',
    price: 34.00,
    category_slug: 'seafood',
    ingredients: 'Tiger prawns, garlic, chilli, herb butter, sourdough, baby spinach',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1565757539856-9ef28a6358a1?w=800&q=80',
  },
  {
    name: 'Salmon en Croûte',
    slug: 'salmon-en-croute',
    description: 'Atlantic salmon fillet wrapped in puff pastry with spinach, cream cheese, and dill. Served with a Noilly Prat cream sauce.',
    price: 38.00,
    category_slug: 'seafood',
    ingredients: 'Atlantic salmon, puff pastry, spinach, cream cheese, dill, Noilly Prat',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&q=80',
  },

  // ── SALADS (3) ───────────────────────────────────────────
  {
    name: 'Niçoise Salad',
    slug: 'nicoise-salad',
    description: 'Seared tuna loin, Niçoise olives, fine beans, soft-boiled quail eggs, and anchovy dressing on a bed of baby gem lettuce.',
    price: 21.00,
    category_slug: 'salads',
    ingredients: 'Tuna loin, Niçoise olives, fine beans, quail eggs, anchovy, baby gem, tomatoes',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
  },
  {
    name: 'Caesar Salad with Crispy Pancetta',
    slug: 'caesar-salad-pancetta',
    description: 'Romaine hearts, house-made Caesar dressing, aged Parmigiano shavings, hand-torn croutons, and crispy pancetta. A timeless classic done properly.',
    price: 16.00,
    category_slug: 'salads',
    ingredients: 'Romaine, Parmigiano, pancetta, anchovy, egg yolk, Worcestershire, croutons',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=800&q=80',
  },
  {
    name: 'Roasted Beetroot & Goat Cheese',
    slug: 'roasted-beetroot-goat-cheese',
    description: 'Candy-striped and golden beets with whipped goat cheese, candied walnuts, watercress, and aged sherry vinegar dressing.',
    price: 15.00,
    category_slug: 'salads',
    ingredients: 'Heirloom beets, goat cheese, walnuts, watercress, sherry vinegar, honey',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&q=80',
  },

  // ── DESSERTS (4) ─────────────────────────────────────────
  {
    name: 'Valrhona Chocolate Fondant',
    slug: 'valrhona-chocolate-fondant',
    description: 'Warm 70% Valrhona chocolate fondant with a liquid molten centre, Tahitian vanilla ice cream, and a cocoa tuile. Best ordered in advance.',
    price: 16.00,
    category_slug: 'desserts',
    ingredients: 'Valrhona 70% chocolate, eggs, butter, flour, Tahitian vanilla, cocoa',
    is_featured: true,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&q=80',
  },
  {
    name: 'Crème Brûlée',
    slug: 'creme-brulee',
    description: 'Classic crème brûlée infused with Madagascar vanilla, caramelised to order, and served with a langue de chat biscuit.',
    price: 13.00,
    category_slug: 'desserts',
    ingredients: 'Cream, egg yolks, Madagascar vanilla, caster sugar',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?w=800&q=80',
  },
  {
    name: 'Lemon Tart',
    slug: 'lemon-tart',
    description: 'Crisp pâte sablée filled with sharp lemon curd, finished with Italian meringue torched at the table. Bright, clean, and effortlessly elegant.',
    price: 12.00,
    category_slug: 'desserts',
    ingredients: 'Lemon, eggs, butter, sugar, pâte sablée, Italian meringue',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1568051243858-533a607809a5?w=800&q=80',
  },
  {
    name: 'Cheese & Charcuterie Board',
    slug: 'cheese-charcuterie-board',
    description: 'A generous selection of aged cheeses, cured meats, house-made pickles, honeycomb, fig jam, and artisan crackers. Perfect for sharing.',
    price: 28.00,
    category_slug: 'desserts',
    ingredients: 'Aged cheeses, cured meats, pickles, honeycomb, fig jam, crackers, grapes',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1536353284924-9220c464e262?w=800&q=80',
  },

  // ── BEVERAGES (5) ────────────────────────────────────────
  {
    name: 'Château Margaux 2018',
    slug: 'chateau-margaux-2018',
    description: 'Full-bodied Bordeaux blend with notes of blackcurrant, cedar, and tobacco. Perfectly paired with our Wagyu or lamb. 750ml bottle.',
    price: 145.00,
    category_slug: 'beverages',
    ingredients: 'Cabernet Sauvignon, Merlot, Cabernet Franc, Petit Verdot',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&q=80',
  },
  {
    name: 'House Negroni',
    slug: 'house-negroni',
    description: 'Our take on the Italian classic — Tanqueray Ten gin, Campari, and Martini Rosso, stirred over ice, expressed with orange peel. Perfectly balanced.',
    price: 14.00,
    category_slug: 'beverages',
    ingredients: 'Tanqueray Ten gin, Campari, Martini Rosso, orange peel',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80',
  },
  {
    name: 'Sparkling Elderflower Lemonade',
    slug: 'sparkling-elderflower-lemonade',
    description: 'House-pressed lemon juice with elderflower cordial, topped with sparkling water and garnished with fresh mint and cucumber. Refreshing and alcohol-free.',
    price: 7.00,
    category_slug: 'beverages',
    ingredients: 'Lemon juice, elderflower cordial, sparkling water, mint, cucumber',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=80',
  },
  {
    name: 'Single Origin Cold Brew Coffee',
    slug: 'single-origin-cold-brew',
    description: 'Ethiopian Yirgacheffe beans steeped cold for 18 hours. Smooth, complex, naturally sweet. Served over ice with a splash of oat cream.',
    price: 6.50,
    category_slug: 'beverages',
    ingredients: 'Ethiopian Yirgacheffe coffee, cold-filtered water, oat cream',
    is_featured: false,
    is_available: true,
    image_url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&q=80',
  },
  {
    name: 'Artisan Hot Chocolate',
    slug: 'artisan-hot-chocolate',
    description: 'Valrhona 70% dark chocolate melted into steamed whole milk, finished with a hand-whipped cream and cocoa powder. Indulgent and warming.',
    price: 6.00,
    category_slug: 'beverages',
    ingredients: 'Valrhona 70% chocolate, whole milk, whipped cream, cocoa powder',
    is_featured: false,
    is_available: false, // seasonal — demonstrates availability filter
    image_url: 'https://images.unsplash.com/photo-1517578239113-b03992dcdd25?w=800&q=80',
  },
];

// ─────────────────────────────────────────────────────────────
// SAMPLE ORDERS  (3 scenarios, identified by [SEED_ORDER_x] tag)
// ─────────────────────────────────────────────────────────────
interface SampleOrder {
  tag: string; // unique idempotency tag stored in notes
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  items: { dish_slug: string; quantity: number }[];
  created_offset_hours: number; // hours ago — for realistic timestamps
}

const SAMPLE_ORDERS: SampleOrder[] = [
  {
    tag: '[SEED_ORDER_1]',
    customer_name:    'James Mitchell',
    customer_phone:   '+1 (555) 234-5678',
    delivery_address: '14 Westbourne Grove, Notting Hill, London W2 5RH',
    notes:            'Please ring the bell twice. No nuts. [SEED_ORDER_1]',
    status:           'pending',
    items: [
      { dish_slug: 'wagyu-beef-tenderloin', quantity: 1 },
      { dish_slug: 'truffle-arancini',       quantity: 2 },
    ],
    created_offset_hours: 1,
  },
  {
    tag: '[SEED_ORDER_2]',
    customer_name:    'Sophie Laurent',
    customer_phone:   '+44 7700 900142',
    delivery_address: '8 Montpelier Square, Knightsbridge, London SW7 1JU',
    notes:            'Extra bread please. [SEED_ORDER_2]',
    status:           'preparing',
    items: [
      { dish_slug: 'lobster-thermidor',          quantity: 1 },
      { dish_slug: 'valrhona-chocolate-fondant', quantity: 2 },
      { dish_slug: 'house-negroni',              quantity: 2 },
    ],
    created_offset_hours: 3,
  },
  {
    tag: '[SEED_ORDER_3]',
    customer_name:    'Ahmed Al-Rashid',
    customer_phone:   '+971 50 123 4567',
    delivery_address: '22 Cadogan Place, Chelsea, London SW1X 9SA',
    notes:            'Delivered — thank you for a wonderful evening. [SEED_ORDER_3]',
    status:           'delivered',
    items: [
      { dish_slug: 'tuna-tartare',          quantity: 1 },
      { dish_slug: 'pan-roasted-sea-bass',  quantity: 2 },
      { dish_slug: 'lemon-tart',            quantity: 2 },
      { dish_slug: 'chateau-margaux-2018',  quantity: 1 },
    ],
    created_offset_hours: 48,
  },
];

// ─────────────────────────────────────────────────────────────
// SEED RUNNER
// ─────────────────────────────────────────────────────────────
async function seed() {
  const verifyOnly = process.argv.includes('--verify');

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(' Savoria Restaurant — Seed Script');
  console.log(verifyOnly ? ' Mode: VERIFY ONLY' : ' Mode: SEED + VERIFY');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  if (!verifyOnly) {
    await seedCategories();
    await seedDishes();
    await seedOrders();
  }

  await verify();
}

// ─────────────────────────────────────────────────────────────
// 1. CATEGORIES
// ─────────────────────────────────────────────────────────────
async function seedCategories() {
  console.log('▶ Seeding categories…');
  let created = 0;
  let skipped = 0;

  for (const cat of CATEGORIES) {
    const { error } = await supabaseAdmin
      .from('categories')
      .upsert({ name: cat.name, slug: cat.slug }, { onConflict: 'slug' });

    if (error) {
      console.error(`  ✗ Category "${cat.name}": ${error.message}`);
    } else {
      // Check if it was an insert or update
      const { data } = await supabaseAdmin.from('categories').select('id').eq('slug', cat.slug).single();
      if (data) {
        console.log(`  ✓ ${cat.name}`);
        created++;
      }
    }
  }

  console.log(`  → ${created} categories upserted, ${skipped} skipped\n`);
}

// ─────────────────────────────────────────────────────────────
// 2. DISHES
// ─────────────────────────────────────────────────────────────
async function seedDishes() {
  console.log('▶ Seeding dishes…');

  // Fetch all categories into a slug→id map
  const { data: cats, error: catErr } = await supabaseAdmin.from('categories').select('id, slug');
  if (catErr || !cats) {
    throw new Error(`Cannot fetch categories: ${catErr?.message}`);
  }
  const catMap = new Map<string, string>(cats.map((c) => [c.slug, c.id]));

  let created = 0;
  let errors  = 0;

  for (const dish of DISHES) {
    const category_id = catMap.get(dish.category_slug) ?? null;
    if (!category_id) {
      console.error(`  ✗ "${dish.name}" — unknown category slug "${dish.category_slug}"`);
      errors++;
      continue;
    }

    const { error } = await supabaseAdmin.from('dishes').upsert(
      {
        name:         dish.name,
        slug:         dish.slug,
        description:  dish.description,
        price:        dish.price,
        category_id,
        ingredients:  dish.ingredients,
        is_featured:  dish.is_featured,
        is_available: dish.is_available,
        image_url:    dish.image_url,
        updated_at:   new Date().toISOString(),
      },
      { onConflict: 'slug' }
    );

    if (error) {
      console.error(`  ✗ "${dish.name}": ${error.message}`);
      errors++;
    } else {
      const featured = dish.is_featured ? ' ★' : '';
      const avail    = dish.is_available ? '' : ' (unavailable)';
      console.log(`  ✓ ${dish.name}${featured}${avail}`);
      created++;
    }
  }

  console.log(`  → ${created} dishes upserted, ${errors} errors\n`);
}

// ─────────────────────────────────────────────────────────────
// 3. ORDERS
// ─────────────────────────────────────────────────────────────
async function seedOrders() {
  console.log('▶ Seeding sample orders…');

  // Build a slug→{id, price, name} map for all dishes
  const { data: allDishes, error: dishErr } = await supabaseAdmin
    .from('dishes')
    .select('id, slug, name, price, is_available');
  if (dishErr || !allDishes) {
    throw new Error(`Cannot fetch dishes: ${dishErr?.message}`);
  }
  const dishMap = new Map(allDishes.map((d) => [d.slug, d]));

  for (const order of SAMPLE_ORDERS) {
    // Idempotency: skip if a record with this tag already exists
    const { data: existing } = await supabaseAdmin
      .from('orders')
      .select('id')
      .ilike('notes', `%${order.tag}%`)
      .limit(1);

    if (existing && existing.length > 0) {
      console.log(`  ↷ Skipped (already exists): ${order.customer_name} ${order.tag}`);
      continue;
    }

    // Resolve items and calculate totals from trusted DB prices
    let totalPrice = 0;
    const resolvedItems: {
      dish_id: string;
      dish_name: string;
      unit_price: number;
      quantity: number;
      subtotal: number;
    }[] = [];

    let valid = true;
    for (const item of order.items) {
      const dish = dishMap.get(item.dish_slug);
      if (!dish) {
        console.error(`  ✗ "${order.tag}" references unknown dish slug "${item.dish_slug}"`);
        valid = false;
        break;
      }
      if (!dish.is_available) {
        console.error(`  ✗ "${order.tag}" references unavailable dish "${dish.name}"`);
        valid = false;
        break;
      }
      const subtotal = (dish.price as number) * item.quantity;
      totalPrice += subtotal;
      resolvedItems.push({
        dish_id:    dish.id as string,
        dish_name:  dish.name as string,
        unit_price: dish.price as number,
        quantity:   item.quantity,
        subtotal,
      });
    }

    if (!valid) continue;

    const createdAt = new Date(
      Date.now() - order.created_offset_hours * 60 * 60 * 1000
    ).toISOString();

    // Insert order
    const { data: newOrder, error: orderErr } = await supabaseAdmin
      .from('orders')
      .insert({
        customer_name:    order.customer_name,
        customer_phone:   order.customer_phone,
        delivery_address: order.delivery_address,
        notes:            order.notes,
        status:           order.status,
        total_price:      Math.round(totalPrice * 100) / 100,
        created_at:       createdAt,
        updated_at:       createdAt,
      })
      .select()
      .single();

    if (orderErr || !newOrder) {
      console.error(`  ✗ Order "${order.tag}": ${orderErr?.message}`);
      continue;
    }

    // Insert order items
    const itemsToInsert = resolvedItems.map((item) => ({
      order_id:   newOrder.id,
      dish_id:    item.dish_id,
      dish_name:  item.dish_name,
      unit_price: item.unit_price,
      quantity:   item.quantity,
      subtotal:   item.subtotal,
    }));

    const { error: itemsErr } = await supabaseAdmin.from('order_items').insert(itemsToInsert);
    if (itemsErr) {
      console.error(`  ✗ Items for order "${order.tag}": ${itemsErr.message}`);
      continue;
    }

    console.log(
      `  ✓ Order ${order.tag} — ${order.customer_name} — ` +
      `$${totalPrice.toFixed(2)} — status: ${order.status} — id: ${newOrder.id}`
    );
  }
  console.log('');
}

// ─────────────────────────────────────────────────────────────
// 4. VERIFY
// ─────────────────────────────────────────────────────────────
async function verify() {
  console.log('▶ Verifying database…\n');

  const results: { check: string; passed: boolean; detail: string }[] = [];

  // Categories
  const { data: cats, count: catCount } = await supabaseAdmin
    .from('categories').select('*', { count: 'exact' });
  results.push({
    check: 'Categories exist',
    passed: (catCount ?? 0) >= CATEGORIES.length,
    detail: `${catCount ?? 0} categories in DB (expected ≥ ${CATEGORIES.length})`,
  });

  // Every expected category slug present
  const catSlugs = new Set((cats ?? []).map((c) => c.slug));
  const missingSlugs = CATEGORIES.map((c) => c.slug).filter((s) => !catSlugs.has(s));
  results.push({
    check: 'All category slugs present',
    passed: missingSlugs.length === 0,
    detail: missingSlugs.length === 0 ? 'All present' : `Missing: ${missingSlugs.join(', ')}`,
  });

  // Dishes
  const { count: dishCount } = await supabaseAdmin
    .from('dishes').select('*', { count: 'exact' });
  results.push({
    check: '≥ 30 dishes',
    passed: (dishCount ?? 0) >= 30,
    detail: `${dishCount ?? 0} dishes`,
  });

  // Every dish has category_id
  const { count: noCatCount } = await supabaseAdmin
    .from('dishes').select('*', { count: 'exact' }).is('category_id', null);
  results.push({
    check: 'All dishes have a category',
    passed: (noCatCount ?? 0) === 0,
    detail: `${noCatCount ?? 0} dishes without category`,
  });

  // Every dish has image_url
  const { count: noImgCount } = await supabaseAdmin
    .from('dishes').select('*', { count: 'exact' }).is('image_url', null);
  results.push({
    check: 'All dishes have an image URL',
    passed: (noImgCount ?? 0) === 0,
    detail: `${noImgCount ?? 0} dishes without image`,
  });

  // Featured dishes
  const { count: featuredCount } = await supabaseAdmin
    .from('dishes').select('*', { count: 'exact' }).eq('is_featured', true);
  results.push({
    check: 'Featured dishes exist',
    passed: (featuredCount ?? 0) >= 6,
    detail: `${featuredCount ?? 0} featured dishes`,
  });

  // Available dishes
  const { count: availCount } = await supabaseAdmin
    .from('dishes').select('*', { count: 'exact' }).eq('is_available', true);
  results.push({
    check: 'Available dishes exist',
    passed: (availCount ?? 0) >= 30,
    detail: `${availCount ?? 0} available dishes`,
  });

  // Sample orders
  let seedOrderIds: string[] = [];
  for (const o of SAMPLE_ORDERS) {
    const { data } = await supabaseAdmin
      .from('orders').select('id, status, total_price')
      .ilike('notes', `%${o.tag}%`).limit(1);
    if (data && data.length > 0) {
      const rec = data[0];
      seedOrderIds.push(rec.id);
      results.push({
        check: `Order ${o.tag}`,
        passed: rec.status === o.status,
        detail: `id: ${rec.id} | status: ${rec.status} | total: $${rec.total_price}`,
      });
    } else {
      results.push({ check: `Order ${o.tag}`, passed: false, detail: 'NOT FOUND' });
    }
  }

  // Order items integrity
  if (seedOrderIds.length > 0) {
    const { data: items } = await supabaseAdmin
      .from('order_items').select('order_id, unit_price, quantity, subtotal')
      .in('order_id', seedOrderIds);

    const badMath = (items ?? []).filter(
      (i) => Math.abs(i.unit_price * i.quantity - i.subtotal) > 0.01
    );
    results.push({
      check: 'Order item subtotals are correct',
      passed: badMath.length === 0,
      detail: badMath.length === 0 ? 'All correct' : `${badMath.length} incorrect subtotals`,
    });
  }

  // Print results
  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;

  console.log('┌─ Verification Results ───────────────────────────────────────');
  for (const r of results) {
    const icon = r.passed ? '✓' : '✗';
    const col  = r.passed ? '' : ''; // terminal colour codes removed for Windows compat
    console.log(`│ ${icon} ${r.check.padEnd(40)} ${r.detail}`);
  }
  console.log('├──────────────────────────────────────────────────────────────');
  console.log(`│  Passed: ${passed}  |  Failed: ${failed}`);
  console.log('└──────────────────────────────────────────────────────────────\n');

  if (failed > 0) process.exit(1);
}

// ─────────────────────────────────────────────────────────────
seed().catch((err) => {
  console.error('\n✗ Seed failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
