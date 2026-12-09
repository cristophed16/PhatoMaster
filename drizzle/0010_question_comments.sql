CREATE TABLE IF NOT EXISTS question_comments (
 id TEXT PRIMARY KEY,
 qid TEXT NOT NULL,
 uid TEXT NOT NULL,
 parent_id TEXT,
 kind TEXT,
 body TEXT NOT NULL,
 created INTEGER NOT NULL,
 edited INTEGER,
 deleted INTEGER NOT NULL DEFAULT 0,
 hidden INTEGER NOT NULL DEFAULT 0,
 helpful INTEGER NOT NULL DEFAULT 0,
 replies INTEGER NOT NULL DEFAULT 0,
 reports INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS question_comments_thread ON question_comments(qid, parent_id, created);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS question_comments_author ON question_comments(uid, created);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS comment_votes (
 comment_id TEXT NOT NULL,
 uid TEXT NOT NULL,
 created INTEGER NOT NULL,
 PRIMARY KEY(comment_id, uid)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS comment_saves (
 uid TEXT NOT NULL,
 comment_id TEXT NOT NULL,
 created INTEGER NOT NULL,
 PRIMARY KEY(uid, comment_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS comment_saves_recent ON comment_saves(uid, created);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS comment_reports (
 comment_id TEXT NOT NULL,
 uid TEXT NOT NULL,
 reason TEXT NOT NULL,
 created INTEGER NOT NULL,
 PRIMARY KEY(comment_id, uid)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS question_follows (
 uid TEXT NOT NULL,
 qid TEXT NOT NULL,
 created INTEGER NOT NULL,
 PRIMARY KEY(uid, qid)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS question_follows_recent ON question_follows(uid, created);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS comment_notifications (
 id TEXT PRIMARY KEY,
 uid TEXT NOT NULL,
 qid TEXT NOT NULL,
 comment_id TEXT NOT NULL,
 reply_id TEXT NOT NULL,
 created INTEGER NOT NULL,
 read INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS comment_notifications_inbox ON comment_notifications(uid, read, created);
