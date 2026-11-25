-- Photos de l'alliance : relevé daté (une ligne par commandant : rang, puissance), saisi par les R4/R5
CREATE TABLE IF NOT EXISTS photos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  taken_at VARCHAR(16) NOT NULL,
  created_at VARCHAR(32) NOT NULL,
  created_by INT NULL,
  INDEX photos_taken (taken_at)
);
CREATE TABLE IF NOT EXISTS photo_rows (
  photo_id INT NOT NULL,
  line INT NOT NULL,
  member_id VARCHAR(16) NULL,
  name VARCHAR(100) NOT NULL,
  rank_code VARCHAR(2) NOT NULL DEFAULT '',
  power BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (photo_id, line),
  INDEX photo_rows_member (member_id)
);
