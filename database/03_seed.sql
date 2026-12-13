-- ============================================================
-- Savoria Restaurant — Seed Data
-- Run AFTER 01_schema.sql and 02_rls.sql
-- ============================================================

-- ── CATEGORIES ──────────────────────────────────────────────
INSERT INTO categories (name, slug) VALUES
  ('Starters',   'starters'),
  ('Mains',      'mains'),
  ('Seafood',    'seafood'),
  ('Desserts',   'desserts'),
  ('Drinks',     'drinks')
ON CONFLICT (slug) DO NOTHING;

-- ── DISHES ──────────────────────────────────────────────────
INSERT INTO dishes (name, slug, description, price, image_url, category_id, ingredients, is_featured, is_available)
SELECT
  'Seared Foie Gras',
  'seared-foie-gras',
  'Pan-seared duck liver with Sauternes reduction, brioche toast, and micro-herbs. A timeless opener that sets the tone for the evening.',
  28.00,
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
  id, 'Duck liver, Sauternes, brioche, micro-herbs, fleur de sel',
  true, true
FROM categories WHERE slug = 'starters';

INSERT INTO dishes (name, slug, description, price, image_url, category_id, ingredients, is_featured, is_available)
SELECT
  'Burrata & Heirloom Tomato',
  'burrata-heirloom-tomato',
  'Hand-stretched burrata with heirloom tomatoes, aged balsamic, Sicilian olive oil, and fresh basil from our garden.',
  18.00,
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
  id, 'Burrata, heirloom tomatoes, basil, balsamic, olive oil',
  false, true
FROM categories WHERE slug = 'starters';

INSERT INTO dishes (name, slug, description, price, image_url, category_id, ingredients, is_featured, is_available)
SELECT
  'Wagyu Beef Tenderloin',
  'wagyu-beef-tenderloin',
  'A5 Wagyu tenderloin rested over truffle pomme purée, roasted bone marrow, and a Cabernet Sauvignon jus. The centrepiece of our kitchen.',
  95.00,
  'https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=800&q=80',
  id, 'A5 Wagyu, truffle, potato, bone marrow, Cabernet Sauvignon, thyme',
  true, true
FROM categories WHERE slug = 'mains';

INSERT INTO dishes (name, slug, description, price, image_url, category_id, ingredients, is_featured, is_available)
SELECT
  'Roasted Duck Breast',
  'roasted-duck-breast',
  'Slow-roasted Gressingham duck with cherry gastrique, celeriac remoulade, and wilted watercress. Rich, balanced, deeply satisfying.',
  52.00,
  'https://images.unsplash.com/photo-1432139509613-5c4255815697?w=800&q=80',
  id, 'Duck breast, cherries, celeriac, watercress, red wine',
  false, true
FROM categories WHERE slug = 'mains';

INSERT INTO dishes (name, slug, description, price, image_url, category_id, ingredients, is_featured, is_available)
SELECT
  'Pan-Roasted Sea Bass',
  'pan-roasted-sea-bass',
  'Cornish sea bass over saffron risotto with charred fennel, capers, and lemon beurre blanc. The sea on a plate.',
  58.00,
  'https://images.unsplash.com/photo-1559742811-822873691df8?w=800&q=80',
  id, 'Sea bass, saffron, Arborio rice, fennel, capers, lemon, butter',
  true, true
FROM categories WHERE slug = 'seafood';

INSERT INTO dishes (name, slug, description, price, image_url, category_id, ingredients, is_featured, is_available)
SELECT
  'Lobster Thermidor',
  'lobster-thermidor',
  'Half Atlantic lobster baked with a Dijon-cream sauce, Gruyère crust, and chive oil. Classic in every sense.',
  78.00,
  'https://images.unsplash.com/photo-1565559538629-b03f03640a76?w=800&q=80',
  id, 'Atlantic lobster, Dijon mustard, cream, Gruyère, chives',
  false, true
FROM categories WHERE slug = 'seafood';

INSERT INTO dishes (name, slug, description, price, image_url, category_id, ingredients, is_featured, is_available)
SELECT
  'Valrhona Chocolate Fondant',
  'valrhona-chocolate-fondant',
  'Warm 70% Valrhona chocolate fondant with a liquid centre, tahitian vanilla ice cream, and cocoa tuile.',
  16.00,
  'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&q=80',
  id, 'Valrhona 70% chocolate, eggs, butter, vanilla ice cream',
  true, true
FROM categories WHERE slug = 'desserts';

INSERT INTO dishes (name, slug, description, price, image_url, category_id, ingredients, is_featured, is_available)
SELECT
  'Crème Brûlée',
  'creme-brulee',
  'Classic crème brûlée infused with Madagascar vanilla, caramelised to order and served with a tuile biscuit.',
  14.00,
  'https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?w=800&q=80',
  id, 'Cream, egg yolks, Madagascar vanilla, caster sugar',
  false, true
FROM categories WHERE slug = 'desserts';

INSERT INTO dishes (name, slug, description, price, image_url, category_id, ingredients, is_featured, is_available)
SELECT
  'Château Margaux 2018',
  'chateau-margaux-2018',
  'Full-bodied Bordeaux blend with notes of blackcurrant, cedar, and tobacco. Perfectly paired with our Wagyu.',
  145.00,
  'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&q=80',
  id, 'Cabernet Sauvignon, Merlot, Cabernet Franc',
  false, true
FROM categories WHERE slug = 'drinks';
