CREATE TABLE human_checkpoint_grants (
  id TEXT PRIMARY KEY, destination TEXT NOT NULL, expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX human_checkpoint_grants_expires ON human_checkpoint_grants(expires);
