-- VS de la semaine : tier (en complément de la ligue) et serveur de l'adversaire
ALTER TABLE week_meta ADD COLUMN vs_tier VARCHAR(20) NOT NULL DEFAULT '';
ALTER TABLE week_meta ADD COLUMN vs_opp_server VARCHAR(20) NOT NULL DEFAULT '';
