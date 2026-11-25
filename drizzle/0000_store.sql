CREATE TABLE sessions (
  token TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  data TEXT NOT NULL,
  UNIQUE (account_id, request_id)
);
--> statement-breakpoint
CREATE INDEX orders_by_account ON orders(account_id, created_at);
--> statement-breakpoint
CREATE TABLE shop_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  data TEXT NOT NULL
);
