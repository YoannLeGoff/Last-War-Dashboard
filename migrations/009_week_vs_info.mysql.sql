-- VS de la semaine : type de ligue et nom de l'adversaire (réglages de la semaine, Résultats > roue dentée)
ALTER TABLE week_meta ADD COLUMN vs_league VARCHAR(40) NOT NULL DEFAULT '';
ALTER TABLE week_meta ADD COLUMN vs_opp VARCHAR(80) NOT NULL DEFAULT '';
