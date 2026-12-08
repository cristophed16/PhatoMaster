CREATE TABLE sync_progress_heads (uid TEXT PRIMARY KEY, version TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE sync_progress_parts (uid TEXT NOT NULL, version TEXT NOT NULL, part INTEGER NOT NULL, content TEXT NOT NULL, PRIMARY KEY(uid,version,part));
