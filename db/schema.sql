-- LAUREY SOULIERS : schéma Neon (PostgreSQL). Peut être rejoué sans risque.
CREATE TABLE IF NOT EXISTS categories (
  id        serial PRIMARY KEY,
  name      text NOT NULL,
  slug      text NOT NULL UNIQUE,
  visible   boolean NOT NULL DEFAULT true,   -- affichée dans la vitrine si cochée
  position  int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text NOT NULL UNIQUE,
  title       text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 90),
  price_fcfa  int CHECK (price_fcfa IS NULL OR price_fcfa >= 0),
  sizes       text[] NOT NULL DEFAULT '{}',
  description text,
  category_id int REFERENCES categories(id) ON DELETE SET NULL,
  published   boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS products_published_recent ON products (published, created_at DESC);
CREATE INDEX IF NOT EXISTS products_category ON products (category_id);

-- Photos en WebP, stockées dans Neon (aucun service de stockage à configurer)
CREATE TABLE IF NOT EXISTS product_images (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  position   int NOT NULL DEFAULT 0,
  full_webp  bytea NOT NULL,
  thumb_webp bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS product_images_product ON product_images (product_id, position);

CREATE TABLE IF NOT EXISTS orders (
  id            serial PRIMARY KEY,
  reference     text NOT NULL UNIQUE,
  items         jsonb NOT NULL,
  total_fcfa    int NOT NULL DEFAULT 0,      -- somme des articles dont le prix est connu
  has_unpriced  boolean NOT NULL DEFAULT false,
  customer_name text,
  city          text,
  status        text NOT NULL DEFAULT 'whatsapp_sent'
                CHECK (status IN ('whatsapp_sent','discussing','confirmed_delivered')),
  client_hash   text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_status_recent ON orders (status, created_at DESC);
CREATE INDEX IF NOT EXISTS orders_client_recent ON orders (client_hash, created_at DESC);

CREATE TABLE IF NOT EXISTS analytics_events (
  id         bigserial PRIMARY KEY,
  type       text NOT NULL CHECK (type IN ('visit','product_view','rotation','zoom','add_to_cart','whatsapp_click','login_fail')),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  session_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS events_type_time ON analytics_events (type, created_at DESC);
CREATE INDEX IF NOT EXISTS events_product ON analytics_events (product_id, type);
