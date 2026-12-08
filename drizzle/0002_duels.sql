CREATE TABLE IF NOT EXISTS duels (
 id TEXT PRIMARY KEY,
 host TEXT NOT NULL,
 guest TEXT NOT NULL,
 created INTEGER NOT NULL,
 starts INTEGER,
 ends INTEGER,
 duration INTEGER NOT NULL,
 cancelled INTEGER NOT NULL DEFAULT 0,
 round TEXT NOT NULL,
 host_answers TEXT NOT NULL DEFAULT '[]',
 guest_answers TEXT NOT NULL DEFAULT '[]',
 version INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS duels_host_recent ON duels (host, created DESC);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS duels_guest_recent ON duels (guest, created DESC);
