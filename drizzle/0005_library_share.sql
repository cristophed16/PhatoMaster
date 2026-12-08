CREATE TABLE IF NOT EXISTS library_shares (
 id TEXT PRIMARY KEY,
 owner_uid TEXT NOT NULL,
 token_hash TEXT NOT NULL UNIQUE,
 created INTEGER NOT NULL,
 expires INTEGER NOT NULL,
 count INTEGER NOT NULL,
 revoked INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS library_shares_owner ON library_shares(owner_uid, expires);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS library_share_parts (
 share_id TEXT NOT NULL,
 part INTEGER NOT NULL,
 content TEXT NOT NULL,
 PRIMARY KEY(share_id, part)
);
