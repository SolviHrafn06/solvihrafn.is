CREATE TABLE IF NOT EXISTS song_overrides (day TEXT PRIMARY KEY, snapshot TEXT NOT NULL);
-- Overrides stay separate so removing one restores the original pick.
CREATE TABLE IF NOT EXISTS daily_songs (
  day TEXT PRIMARY KEY,
  song_key TEXT NOT NULL UNIQUE,
  track_id INTEGER NOT NULL UNIQUE,
  snapshot TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS game_settings (
  id TEXT PRIMARY KEY,
  hidden INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0, 1)),
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1))
);
CREATE UNIQUE INDEX IF NOT EXISTS one_featured_game ON game_settings(featured) WHERE featured = 1;
CREATE TABLE IF NOT EXISTS daily_results (
  day TEXT NOT NULL,
  game TEXT NOT NULL,
  scope TEXT NOT NULL,
  token TEXT NOT NULL,
  solved INTEGER NOT NULL CHECK (solved IN (0, 1)),
  attempts INTEGER CHECK (attempts IS NULL OR attempts BETWEEN 0 AND 99),
  PRIMARY KEY (day, game, scope, token)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS endless_scores (
  token TEXT PRIMARY KEY,
  day TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 1 AND 500)
) WITHOUT ROWID;
