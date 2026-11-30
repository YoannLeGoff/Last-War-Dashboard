-- Desert Storm : issue du match par équipe (W = victoire, L = défaite, vide = non renseignée)
ALTER TABLE ds_events ADD COLUMN outcome_a VARCHAR(1) NOT NULL DEFAULT '';
ALTER TABLE ds_events ADD COLUMN outcome_b VARCHAR(1) NOT NULL DEFAULT '';
