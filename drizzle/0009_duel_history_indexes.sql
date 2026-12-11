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
-- Index the existing records directly; there is no data copy or backfill.
CREATE INDEX IF NOT EXISTS group_pending_seek ON group_duels(created DESC,id DESC) WHERE cancelled=0 AND starts IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_active_end ON group_duels(ends,created DESC,id DESC) WHERE cancelled=0 AND starts IS NOT NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_player_0_history ON group_duels(json_extract(players,'$[0].uid'), json_extract(players,'$[0].status'), created DESC,id DESC) WHERE cancelled=0 AND starts IS NOT NULL AND json_valid(players);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_player_1_history ON group_duels(json_extract(players,'$[1].uid'), json_extract(players,'$[1].status'), created DESC,id DESC) WHERE cancelled=0 AND starts IS NOT NULL AND json_valid(players);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_player_2_history ON group_duels(json_extract(players,'$[2].uid'), json_extract(players,'$[2].status'), created DESC,id DESC) WHERE cancelled=0 AND starts IS NOT NULL AND json_valid(players);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_player_3_history ON group_duels(json_extract(players,'$[3].uid'), json_extract(players,'$[3].status'), created DESC,id DESC) WHERE cancelled=0 AND starts IS NOT NULL AND json_valid(players);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_player_4_history ON group_duels(json_extract(players,'$[4].uid'), json_extract(players,'$[4].status'), created DESC,id DESC) WHERE cancelled=0 AND starts IS NOT NULL AND json_valid(players);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_player_5_history ON group_duels(json_extract(players,'$[5].uid'), json_extract(players,'$[5].status'), created DESC,id DESC) WHERE cancelled=0 AND starts IS NOT NULL AND json_valid(players);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_player_6_history ON group_duels(json_extract(players,'$[6].uid'), json_extract(players,'$[6].status'), created DESC,id DESC) WHERE cancelled=0 AND starts IS NOT NULL AND json_valid(players);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS group_player_7_history ON group_duels(json_extract(players,'$[7].uid'), json_extract(players,'$[7].status'), created DESC,id DESC) WHERE cancelled=0 AND starts IS NOT NULL AND json_valid(players);
