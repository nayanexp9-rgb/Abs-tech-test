-- Cloudflare D1 Schema
-- Run this in your Cloudflare Dashboard or via Wrangler
-- npx wrangler d1 execute your-db-name --file=./schema.sql

CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  collection_name TEXT,
  data TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_collection ON items(collection_name);
