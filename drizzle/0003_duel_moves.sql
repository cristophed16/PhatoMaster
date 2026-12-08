ALTER TABLE duels ADD COLUMN host_moves TEXT NOT NULL DEFAULT '[]';
--> statement-breakpoint
ALTER TABLE duels ADD COLUMN guest_moves TEXT NOT NULL DEFAULT '[]';
