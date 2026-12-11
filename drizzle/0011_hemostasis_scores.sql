CREATE TABLE IF NOT EXISTS hemostasis_scores (
  uid TEXT NOT NULL,
  week TEXT NOT NULL,
  level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 3),
  rank TEXT NOT NULL CHECK (rank IN ('aprendiz','interno','residente','especialista')),
  score INTEGER NOT NULL CHECK (score >= 0),
  volemia INTEGER NOT NULL CHECK (volemia BETWEEN 0 AND 100),
  seconds INTEGER NOT NULL CHECK (seconds >= 0),
  max_thrombosis INTEGER NOT NULL CHECK (max_thrombosis BETWEEN 0 AND 100),
  errors INTEGER NOT NULL CHECK (errors >= 0),
  updated TEXT NOT NULL,
  PRIMARY KEY (uid, week, level, rank)
);
--> statement-breakpoint
CREATE INDEX hemostasis_scores_week_level_rank ON hemostasis_scores(week,level,rank,score DESC);
