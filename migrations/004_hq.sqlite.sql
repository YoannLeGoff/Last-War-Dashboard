-- Niveau de QG du commandant : relevé dans les photos et reporté sur la fiche membre (0 = inconnu)
ALTER TABLE photo_rows ADD COLUMN hq INTEGER NOT NULL DEFAULT 0;
ALTER TABLE members ADD COLUMN hq INTEGER NOT NULL DEFAULT 0;
