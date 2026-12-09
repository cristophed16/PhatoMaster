-- Additive: never copies, rewrites or deletes match records.
CREATE INDEX IF NOT EXISTS duels_host_history_seek ON duels(host,created DESC,id DESC) WHERE starts IS NOT NULL AND cancelled=0;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS duels_guest_history_seek ON duels(guest,created DESC,id DESC) WHERE starts IS NOT NULL AND cancelled=0;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS duels_host_pending_seek ON duels(host,created DESC,id DESC) WHERE cancelled=0 AND starts IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS duels_guest_pending_seek ON duels(guest,created DESC,id DESC) WHERE cancelled=0 AND starts IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS duels_host_active_end ON duels(host,ends) WHERE cancelled=0 AND starts IS NOT NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS duels_guest_active_end ON duels(guest,ends) WHERE cancelled=0 AND starts IS NOT NULL;
--> statement-breakpoint
-- This table previously initialized lazily in the Worker. Match that schema for fresh databases.
CREATE TABLE IF NOT EXISTS group_duels (
 id TEXT PRIMARY KEY, host TEXT NOT NULL, created INTEGER NOT NULL, duration INTEGER NOT NULL,
 lives INTEGER NOT NULL, bank TEXT NOT NULL, topic_label TEXT NOT NULL, players TEXT NOT NULL,
 deck TEXT NOT NULL, starts INTEGER, ends INTEGER, cancelled INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS group_duel_members (
 uid TEXT NOT NULL, duel_id TEXT NOT NULL, created INTEGER NOT NULL, starts INTEGER, ends INTEGER,
 cancelled INTEGER NOT NULL, status TEXT NOT NULL, PRIMARY KEY(uid,duel_id)
) WITHOUT ROWID;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_member_history ON group_duel_members(uid,created DESC,duel_id DESC) WHERE starts IS NOT NULL AND cancelled=0 AND status='ready';
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_member_pending ON group_duel_members(uid,created DESC,duel_id DESC) WHERE cancelled=0 AND starts IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_member_active_end ON group_duel_members(uid,ends) WHERE cancelled=0 AND starts IS NOT NULL AND status='ready';
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_member_room ON group_duel_members(duel_id);
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS group_member_insert AFTER INSERT ON group_duels BEGIN
 INSERT INTO group_duel_members (uid,duel_id,created,starts,ends,cancelled,status)
 SELECT json_extract(p.value,'$.uid'),NEW.id,NEW.created,NEW.starts,NEW.ends,NEW.cancelled,json_extract(p.value,'$.status')
 FROM json_each(NEW.players) p;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS group_member_change AFTER UPDATE OF players,starts,ends,cancelled ON group_duels
WHEN OLD.starts IS NOT NEW.starts OR OLD.ends IS NOT NEW.ends OR OLD.cancelled IS NOT NEW.cancelled
 OR EXISTS(SELECT 1 FROM json_each(NEW.players) q WHERE
       json_extract(q.value,'$.uid') IS NOT json_extract(OLD.players,'$['||q.key||'].uid')
       OR json_extract(q.value,'$.status') IS NOT json_extract(OLD.players,'$['||q.key||'].status'))
 OR json_array_length(NEW.players)<>json_array_length(OLD.players)
BEGIN
 DELETE FROM group_duel_members WHERE duel_id=NEW.id;
 INSERT INTO group_duel_members (uid,duel_id,created,starts,ends,cancelled,status)
 SELECT json_extract(p.value,'$.uid'),NEW.id,NEW.created,NEW.starts,NEW.ends,NEW.cancelled,json_extract(p.value,'$.status')
 FROM json_each(NEW.players) p;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS group_member_delete AFTER DELETE ON group_duels BEGIN
 DELETE FROM group_duel_members WHERE duel_id=OLD.id;
END;
--> statement-breakpoint
INSERT OR IGNORE INTO group_duel_members (uid,duel_id,created,starts,ends,cancelled,status)
 SELECT json_extract(p.value,'$.uid'),d.id,d.created,d.starts,d.ends,d.cancelled,json_extract(p.value,'$.status')
 FROM group_duels d JOIN json_each(CASE WHEN json_valid(d.players) THEN d.players ELSE '[]' END) p
 WHERE json_extract(p.value,'$.uid') IS NOT NULL AND json_extract(p.value,'$.status') IS NOT NULL;
