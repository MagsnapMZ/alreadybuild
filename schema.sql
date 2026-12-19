-- Optional D1 schema for AlreadyBuild Gap Board / Wish Wall.
-- Apply after creating a D1 database:
--   wrangler d1 execute alreadybuild --file=./schema.sql

CREATE TABLE IF NOT EXISTS wishes (
  id TEXT PRIMARY KEY,
  payload TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS search_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  payload TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS stamp_anchors (
  day TEXT PRIMARY KEY,
  payload TEXT NOT NULL
);
