-- Schéma initial (MySQL / MariaDB, utf8mb4)
CREATE TABLE IF NOT EXISTS settings (
  k VARCHAR(64) PRIMARY KEY,
  v MEDIUMTEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS members (
  id VARCHAR(16) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  rank_code ENUM('R1','R2','R3','R4','R5','EX') NOT NULL DEFAULT 'R1',
  power BIGINT NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  note TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id VARCHAR(16) NULL UNIQUE,
  login VARCHAR(64) NOT NULL UNIQUE,
  pass_hash VARCHAR(255) NOT NULL DEFAULT '',
  role ENUM('owner','officer','member') NOT NULL DEFAULT 'member',
  lang VARCHAR(5) NOT NULL DEFAULT 'fr',
  created_at VARCHAR(25) NOT NULL,
  last_login VARCHAR(25) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS invites (
  token_hash CHAR(64) PRIMARY KEY,
  member_id VARCHAR(16) NULL,
  user_id INT NULL,
  role ENUM('owner','officer','member') NOT NULL DEFAULT 'member',
  expires_at VARCHAR(25) NOT NULL,
  used_at VARCHAR(25) NULL,
  created_by INT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS login_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ip VARCHAR(45) NOT NULL,
  login VARCHAR(64) NOT NULL,
  at INT NOT NULL,
  INDEX idx_login_attempts (ip, at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS vs_scores (
  week CHAR(8) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  day TINYINT NOT NULL,
  points BIGINT NULL,
  PRIMARY KEY (week, member_id, day)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS donations (
  week CHAR(8) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  amount BIGINT NOT NULL DEFAULT 0,
  measured_on CHAR(10) NULL,
  PRIMARY KEY (week, member_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS trains (
  week CHAR(8) NOT NULL,
  day TINYINT NOT NULL,
  conductor_id VARCHAR(16) NULL,
  vip_id VARCHAR(16) NULL,
  note VARCHAR(200) NOT NULL DEFAULT '',
  PRIMARY KEY (week, day)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS book (
  week CHAR(8) NOT NULL,
  day TINYINT NOT NULL,
  category VARCHAR(8) NOT NULL,
  position TINYINT NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  PRIMARY KEY (week, day, category, position)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS week_meta (
  week CHAR(8) PRIMARY KEY,
  mvp_member_id VARCHAR(16) NULL,
  trains_pub_at VARCHAR(32) NULL,
  trains_pub_by INT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  week CHAR(8) NOT NULL,
  day TINYINT NULL,
  text VARCHAR(400) NOT NULL,
  important TINYINT(1) NOT NULL DEFAULT 0,
  created_by INT NULL,
  created_at VARCHAR(25) NOT NULL,
  audience VARCHAR(10) NOT NULL DEFAULT 'all',
  targets TEXT NULL,
  INDEX idx_ann_week (week)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS ds_events (
  id VARCHAR(20) PRIMARY KEY,
  ev_date CHAR(10) NOT NULL,
  time_a VARCHAR(20) NOT NULL DEFAULT '',
  time_b VARCHAR(20) NOT NULL DEFAULT '',
  opp_a VARCHAR(80) NOT NULL DEFAULT '',
  opp_b VARCHAR(80) NOT NULL DEFAULT '',
  result_a VARCHAR(200) NOT NULL DEFAULT '',
  result_b VARCHAR(200) NOT NULL DEFAULT '',
  plan MEDIUMTEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS ds_signups (
  event_id VARCHAR(20) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  pref ENUM('A','B','AB','X') NOT NULL,
  note VARCHAR(200) NOT NULL DEFAULT '',
  source ENUM('self','officer') NOT NULL DEFAULT 'officer',
  status ENUM('pending','ok','no') NOT NULL DEFAULT 'ok',
  role_pref VARCHAR(4) NOT NULL DEFAULT '',
  PRIMARY KEY (event_id, member_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS ds_assign (
  event_id VARCHAR(20) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  team ENUM('A','B') NOT NULL,
  role ENUM('main','sub') NOT NULL DEFAULT 'main',
  zone VARCHAR(80) NOT NULL DEFAULT '',
  PRIMARY KEY (event_id, member_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS audit_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  action VARCHAR(40) NOT NULL,
  payload MEDIUMTEXT NOT NULL,
  at VARCHAR(25) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Groupes libres de membres (annonces ciblées)
CREATE TABLE IF NOT EXISTS alliance_groups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS alliance_group_members (
  group_id INTEGER NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  PRIMARY KEY (group_id, member_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Notes internes des R4/R5 sur les membres (jamais envoyées aux membres)
CREATE TABLE IF NOT EXISTS member_notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id VARCHAR(16) NOT NULL,
  text VARCHAR(1000) NOT NULL,
  author_id INTEGER NULL,
  created_at VARCHAR(25) NOT NULL,
  INDEX idx_notes_member (member_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Rampage Boss (un dimanche sur deux) : 3 boss × 3 attaques, dégâts saisis par chaque membre
CREATE TABLE IF NOT EXISTS rampage_scores (
  week CHAR(8) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  boss TINYINT NOT NULL,
  attempt TINYINT NOT NULL,
  damage BIGINT NOT NULL,
  updated_at VARCHAR(25) NOT NULL,
  PRIMARY KEY (week, member_id, boss, attempt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Rampage Boss : total de l'alliance relevé dans le jeu par un R4/R5
CREATE TABLE IF NOT EXISTS rampage_alliance (
  week CHAR(8) PRIMARY KEY,
  total BIGINT NOT NULL,
  updated_by INT NULL,
  updated_at VARCHAR(25) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Préférences d'affichage de chaque compte : fuseau horaire local, heure affichée (st = heure du serveur, local)
CREATE TABLE IF NOT EXISTS user_prefs (
  user_id INT PRIMARY KEY,
  tz VARCHAR(64) NOT NULL DEFAULT '',
  time_mode VARCHAR(5) NOT NULL DEFAULT 'st'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Résultats verrouillés (un jour VS d1..d5 ou les dons « don » d'une semaine) : plus aucune modification possible
CREATE TABLE IF NOT EXISTS results_lock (
  week CHAR(8) NOT NULL,
  slot VARCHAR(4) NOT NULL,
  locked_by INT NULL,
  locked_at VARCHAR(25) NOT NULL,
  PRIMARY KEY (week, slot)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Livre d'alliance : catégories libres (classements Desert Storm A/B ajoutés)
ALTER TABLE book MODIFY category VARCHAR(8) NOT NULL;
-- Livre d'alliance : résultat obtenu à chaque place (statistiques d'une semaine sur l'autre)
ALTER TABLE book ADD COLUMN score BIGINT NULL;
-- Rampage Boss : rang de chaque joueur au classement serveur « Total Damage Ranking »
CREATE TABLE IF NOT EXISTS rampage_player_rank (
  week CHAR(8) NOT NULL,
  member_id VARCHAR(16) NOT NULL,
  server_rank INT NOT NULL,
  updated_at VARCHAR(25) NOT NULL,
  PRIMARY KEY (week, member_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
