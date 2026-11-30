-- Objectifs VS : jours exclus du calcul des objectifs pour la semaine (ex. « d2,d3 » ; vide = aucun)
ALTER TABLE week_meta ADD COLUMN vs_excl VARCHAR(20) NOT NULL DEFAULT '';
