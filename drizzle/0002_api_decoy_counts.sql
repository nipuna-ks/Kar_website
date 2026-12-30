CREATE TABLE api_decoy_daily (
  name TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK (slot >= 0 AND slot < 14),
  day INTEGER NOT NULL,
  sightings INTEGER NOT NULL,
  PRIMARY KEY (name, slot)
);
