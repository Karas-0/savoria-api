-- ============================================================
-- Savoria Restaurant — Row Level Security Policies
-- Run AFTER 01_schema.sql
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE categories  ENABLE ROW LEVEL SECURITY;
ALTER TABLE dishes      ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders      ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- ── CATEGORIES ──────────────────────────────────────────────
-- Public: read only
CREATE POLICY "categories_public_read"
  ON categories FOR SELECT
  USING (true);

-- Authenticated admin: full access (service_role bypasses RLS)
CREATE POLICY "categories_admin_all"
  ON categories FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ── DISHES ──────────────────────────────────────────────────
-- Public: read available dishes only
CREATE POLICY "dishes_public_read"
  ON dishes FOR SELECT
  USING (is_available = true);

-- Authenticated admin: full access
CREATE POLICY "dishes_admin_all"
  ON dishes FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ── ORDERS ──────────────────────────────────────────────────
-- Public: insert only (customers submit orders, cannot read others)
CREATE POLICY "orders_public_insert"
  ON orders FOR INSERT
  WITH CHECK (true);

-- Authenticated admin: full access
CREATE POLICY "orders_admin_all"
  ON orders FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ── ORDER ITEMS ─────────────────────────────────────────────
-- Public: insert only (created alongside order)
CREATE POLICY "order_items_public_insert"
  ON order_items FOR INSERT
  WITH CHECK (true);

-- Authenticated admin: full access
CREATE POLICY "order_items_admin_all"
  ON order_items FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
