CREATE TABLE social_profiles (
 uid TEXT PRIMARY KEY,
 version TEXT NOT NULL,
 visible INTEGER NOT NULL,
 progress_visible INTEGER NOT NULL,
 achievements_visible INTEGER NOT NULL,
 presentation TEXT NOT NULL,
 metrics TEXT,
 updated TEXT NOT NULL
);
