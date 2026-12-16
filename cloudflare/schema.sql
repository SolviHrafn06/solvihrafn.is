CREATE TABLE IF NOT EXISTS song_overrides (day TEXT PRIMARY KEY, snapshot TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS game_settings (
  id TEXT PRIMARY KEY,
  hidden INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0, 1)),
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1))
);
CREATE UNIQUE INDEX IF NOT EXISTS one_featured_game ON game_settings(featured) WHERE featured = 1;
