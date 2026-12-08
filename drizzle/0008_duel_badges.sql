CREATE TABLE duel_badge_awards (
 uid TEXT NOT NULL,
 badge TEXT NOT NULL,
 awarded_at TEXT NOT NULL,
 PRIMARY KEY(uid,badge)
);
