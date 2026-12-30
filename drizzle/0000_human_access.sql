CREATE TABLE human_challenges (
  id TEXT PRIMARY KEY, target INTEGER NOT NULL, destination TEXT NOT NULL, expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX human_challenges_expires ON human_challenges(expires);
--> statement-breakpoint
CREATE TABLE human_sessions (id TEXT PRIMARY KEY, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX human_sessions_expires ON human_sessions(expires);
--> statement-breakpoint
CREATE TABLE human_limits (id TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX human_limits_expires ON human_limits(expires);
--> statement-breakpoint
CREATE TABLE human_settings (id INTEGER PRIMARY KEY, pepper TEXT NOT NULL);
--> statement-breakpoint
INSERT INTO human_settings(id, pepper) VALUES (1, lower(hex(randomblob(32))));
