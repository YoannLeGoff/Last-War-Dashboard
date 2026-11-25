-- Photos de l'alliance : relevé daté (une ligne par commandant : rang, puissance), saisi par les R4/R5
CREATE TABLE IF NOT EXISTS photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  taken_at VARCHAR(16) NOT NULL,
  created_at VARCHAR(32) NOT NULL,
  created_by INTEGER NULL
);
CREATE INDEX IF NOT EXISTS photos_taken ON photos (taken_at);
CREATE TABLE IF NOT EXISTS photo_rows (
  photo_id INTEGER NOT NULL,
  line INTEGER NOT NULL,
  member_id VARCHAR(16) NULL,
  name VARCHAR(100) NOT NULL,
  rank_code VARCHAR(2) NOT NULL DEFAULT '',
  power BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (photo_id, line)
);
CREATE INDEX IF NOT EXISTS photo_rows_member ON photo_rows (member_id);
