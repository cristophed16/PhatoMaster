CREATE TABLE IF NOT EXISTS question_notes (
 uid TEXT NOT NULL,
 qid TEXT NOT NULL,
 body TEXT NOT NULL,
 updated INTEGER NOT NULL,
 PRIMARY KEY(uid, qid)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS question_notes_recent ON question_notes(uid, updated);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS question_marks (
 uid TEXT NOT NULL,
 qid TEXT NOT NULL,
 created INTEGER NOT NULL,
 PRIMARY KEY(uid, qid)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS question_marks_recent ON question_marks(uid, created);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS study_collections (
 id TEXT PRIMARY KEY,
 uid TEXT NOT NULL,
 name TEXT NOT NULL,
 created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS study_collections_owner ON study_collections(uid, created);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS study_collection_items (
 collection_id TEXT NOT NULL,
 qid TEXT NOT NULL,
 added INTEGER NOT NULL,
 PRIMARY KEY(collection_id, qid)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS study_collection_items_question ON study_collection_items(qid);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS note_images (
 id TEXT PRIMARY KEY,
 uid TEXT NOT NULL,
 qid TEXT NOT NULL,
 bytes INTEGER NOT NULL,
 mime TEXT NOT NULL,
 created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS note_images_owner ON note_images(uid, qid);
