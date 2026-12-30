CREATE TABLE IF NOT EXISTS pilots (
  ip_hash TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS scores (
  ip_hash TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  score INTEGER NOT NULL CHECK(score >= 0),
  level INTEGER NOT NULL CHECK(level >= 1),
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (ip_hash) REFERENCES pilots(ip_hash)
);
CREATE INDEX IF NOT EXISTS scores_rank ON scores(score DESC, updated_at ASC);
