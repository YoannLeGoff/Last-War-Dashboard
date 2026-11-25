-- Desert Storm : joueur affecté mais pas venu (noté par les R4/R5 après l'événement)
ALTER TABLE ds_assign ADD COLUMN absent INTEGER NOT NULL DEFAULT 0;
