-- Objectifs VS : mode de la semaine (vide/normal = objectif seul ; eco = limite haute par jour vs_max)
ALTER TABLE week_meta ADD COLUMN vs_mode VARCHAR(8) NOT NULL DEFAULT '';
ALTER TABLE week_meta ADD COLUMN vs_max INTEGER NOT NULL DEFAULT 0;
