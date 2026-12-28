CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL, phone TEXT, role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer','sales','inventory','admin')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER UNIQUE, full_name TEXT NOT NULL, phone TEXT NOT NULL,
  email TEXT, address TEXT, city TEXT, state TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT, sku TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  profile TEXT NOT NULL CHECK(profile IN ('long-span','corrugated','stepped-tile','ibr','trapezoidal','ridge-cap','flashing')),
  gauge REAL NOT NULL, width_mm INTEGER NOT NULL, colour_name TEXT NOT NULL, colour_hex TEXT NOT NULL,
  finish TEXT NOT NULL DEFAULT 'Gloss', coating TEXT NOT NULL DEFAULT 'Aluzinc',
  price_per_metre_kobo INTEGER NOT NULL, stock_quantity REAL NOT NULL DEFAULT 0, reorder_level REAL NOT NULL DEFAULT 10,
  image_url TEXT, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_products_catalogue ON products(profile,active);
CREATE INDEX IF NOT EXISTS idx_products_low_stock ON products(stock_quantity,reorder_level);
CREATE TABLE IF NOT EXISTS suppliers (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT, email TEXT, address TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT, order_number TEXT NOT NULL UNIQUE, customer_id INTEGER,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('quote','pending','confirmed','processing','ready','delivered','cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK(payment_status IN ('unpaid','part-paid','paid','refunded')),
  subtotal_kobo INTEGER NOT NULL DEFAULT 0, shipping_kobo INTEGER NOT NULL DEFAULT 0, total_kobo INTEGER NOT NULL DEFAULT 0,
  amount_paid_kobo INTEGER NOT NULL DEFAULT 0, delivery_address TEXT, notes TEXT, quote_expires_at TEXT,
  reservation_expires_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(customer_id) REFERENCES customers(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status,created_at);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL, product_id INTEGER, sku_snapshot TEXT NOT NULL,
  name_snapshot TEXT NOT NULL, length_mm INTEGER NOT NULL, quantity INTEGER NOT NULL, unit_price_kobo INTEGER NOT NULL,
  line_total_kobo INTEGER NOT NULL, FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL,
  provider TEXT NOT NULL CHECK(provider IN ('paystack','flutterwave','bank-transfer','cash')),
  reference TEXT UNIQUE, amount_kobo INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','failed','refunded')),
  confirmed_by INTEGER, provider_payload TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, confirmed_at TEXT,
  FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY(confirmed_by) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS stock_movements (
  id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER NOT NULL,
  movement_type TEXT NOT NULL CHECK(movement_type IN ('opening','purchase','sale','reservation','release','adjustment','return')),
  quantity REAL NOT NULL, reference_type TEXT, reference_id INTEGER, note TEXT, created_by INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(product_id) REFERENCES products(id),
  FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_stock_product_date ON stock_movements(product_id,created_at);
CREATE TABLE IF NOT EXISTS price_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, profile TEXT, gauge REAL,
  multiplier REAL NOT NULL DEFAULT 1, fixed_adjustment_kobo INTEGER NOT NULL DEFAULT 0,
  starts_at TEXT, ends_at TEXT, active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, action TEXT NOT NULL, entity_type TEXT NOT NULL,
  entity_id INTEGER, details TEXT, ip_address TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log(created_at);
CREATE TABLE IF NOT EXISTS delivery_zones (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, state TEXT NOT NULL UNIQUE,
  shipping_kobo INTEGER NOT NULL, active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS gallery_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0
);
