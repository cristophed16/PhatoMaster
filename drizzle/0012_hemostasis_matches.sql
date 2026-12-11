CREATE TABLE IF NOT EXISTS hemostasis_matches (
  uid TEXT NOT NULL,
  game_id TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 1000000),
  won INTEGER NOT NULL CHECK (won IN (0,1)),
  level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 2),
  rank TEXT NOT NULL CHECK (rank IN ('aprendiz','interno','residente','especialista')),
  patient TEXT NOT NULL CHECK (patient IN ('sano','warf','hep','hemoA','hemoB')),
  seconds INTEGER NOT NULL CHECK (seconds BETWEEN 0 AND 3600),
  volemia INTEGER NOT NULL CHECK (volemia BETWEEN 0 AND 100),
  max_thrombosis INTEGER NOT NULL CHECK (max_thrombosis BETWEEN 0 AND 100),
  errors INTEGER NOT NULL CHECK (errors BETWEEN 0 AND 1000),
  created TEXT NOT NULL,
  PRIMARY KEY (uid, game_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS hemostasis_matches_user_created ON hemostasis_matches(uid, created DESC);
