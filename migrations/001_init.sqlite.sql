-- Schéma initial (SQLite)
CREATE TABLE IF NOT EXISTS settings (
  k VARCHAR(64) PRIMARY KEY,
  v TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS members (
  id VARCHAR(16) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  rank_code VARCHAR(2) NOT NULL DEFAULT 'R1',
  power BIGINT NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id VARCHAR(16) NULL UNIQUE,
  login VARCHAR(64) NOT NULL UNIQUE,
  pass_hash VARCHAR(255) NOT NULL DEFAULT '',
  role VARCHAR(10) NOT NULL DEFAULT 'member',
  lang VARCHAR(5) NOT NULL DEFAULT 'fr',
  created_at VARCHAR(25) NOT NULL,
  last_login VARCHAR(25) NULL
);
CREATE TABLE IF NOT EXISTS invites (
  token_hash CHAR(64) PRIMARY KEY,
  member_id VARCHAR(16) NULL,
  user_id INTEGER NULL,
  role VARCHAR(10) NOT NULL DEFAULT 'member',
  expires_at VARCHAR(25) NOT NULL,
  used_at VARCHAR(25) NULL,
  created_by INTEGER NULL
);
CREATE TABLE IF NOT EXISTS login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ip VARCHAR(45) NOT NULL,
  login VARCHAR(64) NOT NULL,
  at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS vs_scores (
  week CHAR(8) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  day INTEGER NOT NULL,
  points BIGINT NULL,
  PRIMARY KEY (week, member_id, day)
);
CREATE TABLE IF NOT EXISTS donations (
  week CHAR(8) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  amount BIGINT NOT NULL DEFAULT 0,
  measured_on CHAR(10) NULL,
  PRIMARY KEY (week, member_id)
);
CREATE TABLE IF NOT EXISTS trains (
  week CHAR(8) NOT NULL,
  day INTEGER NOT NULL,
  conductor_id VARCHAR(16) NULL,
  vip_id VARCHAR(16) NULL,
  note VARCHAR(200) NOT NULL DEFAULT '',
  PRIMARY KEY (week, day)
);
CREATE TABLE IF NOT EXISTS book (
  week CHAR(8) NOT NULL,
  day INTEGER NOT NULL,
  category VARCHAR(8) NOT NULL,
  position INTEGER NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  PRIMARY KEY (week, day, category, position)
);
CREATE TABLE IF NOT EXISTS week_meta (
  week CHAR(8) PRIMARY KEY,
  mvp_member_id VARCHAR(16) NULL,
  trains_pub_at TEXT NULL,
  trains_pub_by INTEGER NULL
);
CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  week CHAR(8) NOT NULL,
  day INTEGER NULL,
  text VARCHAR(400) NOT NULL,
  important INTEGER NOT NULL DEFAULT 0,
  created_by INTEGER NULL,
  created_at VARCHAR(25) NOT NULL,
  audience VARCHAR(10) NOT NULL DEFAULT 'all',
  targets TEXT NULL
);
CREATE TABLE IF NOT EXISTS ds_events (
  id VARCHAR(20) PRIMARY KEY,
  ev_date CHAR(10) NOT NULL,
  time_a VARCHAR(20) NOT NULL DEFAULT '',
  time_b VARCHAR(20) NOT NULL DEFAULT '',
  opp_a VARCHAR(80) NOT NULL DEFAULT '',
  opp_b VARCHAR(80) NOT NULL DEFAULT '',
  result_a VARCHAR(200) NOT NULL DEFAULT '',
  result_b VARCHAR(200) NOT NULL DEFAULT '',
  plan TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS ds_signups (
  event_id VARCHAR(20) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  pref VARCHAR(2) NOT NULL,
  note VARCHAR(200) NOT NULL DEFAULT '',
  source VARCHAR(8) NOT NULL DEFAULT 'officer',
  status VARCHAR(8) NOT NULL DEFAULT 'ok',
  role_pref VARCHAR(4) NOT NULL DEFAULT '',
  PRIMARY KEY (event_id, member_id)
);
CREATE TABLE IF NOT EXISTS ds_assign (
  event_id VARCHAR(20) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  team CHAR(1) NOT NULL,
  role VARCHAR(4) NOT NULL DEFAULT 'main',
  zone VARCHAR(80) NOT NULL DEFAULT '',
  PRIMARY KEY (event_id, member_id)
);
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NULL,
  action VARCHAR(40) NOT NULL,
  payload TEXT NOT NULL,
  at VARCHAR(25) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_login_attempts ON login_attempts (ip, at);
CREATE INDEX IF NOT EXISTS idx_ann_week ON announcements (week);

-- Groupes libres de membres (annonces ciblées)
CREATE TABLE IF NOT EXISTS alliance_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(60) NOT NULL
);
CREATE TABLE IF NOT EXISTS alliance_group_members (
  group_id INTEGER NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  PRIMARY KEY (group_id, member_id)
);
-- Notes internes des R4/R5 sur les membres (jamais envoyées aux membres)
CREATE TABLE IF NOT EXISTS member_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id VARCHAR(16) NOT NULL,
  text VARCHAR(1000) NOT NULL,
  author_id INTEGER NULL,
  created_at VARCHAR(25) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_notes_member ON member_notes (member_id);
-- Rampage Boss (un dimanche sur deux) : 3 boss × 3 attaques, dégâts saisis par chaque membre
CREATE TABLE IF NOT EXISTS rampage_scores (
  week CHAR(8) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  boss INTEGER NOT NULL,
  attempt INTEGER NOT NULL,
  damage BIGINT NOT NULL,
  updated_at VARCHAR(25) NOT NULL,
  PRIMARY KEY (week, member_id, boss, attempt)
);
-- Rampage Boss : total de l'alliance relevé dans le jeu par un R4/R5
CREATE TABLE IF NOT EXISTS rampage_alliance (
  week CHAR(8) PRIMARY KEY,
  total BIGINT NOT NULL,
  updated_by INTEGER NULL,
  updated_at VARCHAR(25) NOT NULL
);
-- Préférences d'affichage de chaque compte : fuseau horaire local, heure affichée (st = heure du serveur, local)
CREATE TABLE IF NOT EXISTS user_prefs (
  user_id INTEGER PRIMARY KEY,
  tz VARCHAR(64) NOT NULL DEFAULT '',
  time_mode VARCHAR(5) NOT NULL DEFAULT 'st'
);
-- Résultats verrouillés (un jour VS d1..d5 ou les dons « don » d'une semaine) : plus aucune modification possible
CREATE TABLE IF NOT EXISTS results_lock (
  week CHAR(8) NOT NULL,
  slot VARCHAR(4) NOT NULL,
  locked_by INTEGER NULL,
  locked_at VARCHAR(25) NOT NULL,
  PRIMARY KEY (week, slot)
);
-- Livre d'alliance : résultat obtenu à chaque place (statistiques d'une semaine sur l'autre)
ALTER TABLE book ADD COLUMN score INTEGER NULL;
-- Rampage Boss : rang de chaque joueur au classement serveur « Total Damage Ranking »
CREATE TABLE IF NOT EXISTS rampage_player_rank (
  week CHAR(8) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  server_rank INTEGER NOT NULL,
  updated_at VARCHAR(25) NOT NULL,
  PRIMARY KEY (week, member_id)
);
