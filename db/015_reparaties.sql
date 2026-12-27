-- Hackwijzer: bewijs met een week uitstel, mislukte checks opnieuw en per bestelling de periode. Draai dit na 014.
-- Alleen toevoegingen; het bestand mag zonder gevaar twee keer draaien.
-- Draai dit vóór de nieuwe versie van site en worker live gaat.

-- Is het bewijs weg terwijl er een abonnement loopt, dan bewaken we nog zeven dagen door (worker/src/klantwerk.js).
-- bewijs_weg_op is alleen gevuld in die zeven dagen, bewijs_gestopt_op alleen daarna.
alter table hackwijzer.websites add column if not exists bewijs_weg_op timestamptz;
alter table hackwijzer.websites add column if not exists bewijs_gestopt_op timestamptz;
alter table hackwijzer.websites add column if not exists bewijs_gemaild_op timestamptz;

-- Een automatische check die mislukt, proberen we na een uur en na een dag opnieuw.
alter table hackwijzer.abonnementen add column if not exists check_scan_id uuid references hackwijzer.scans(id) on delete set null;
alter table hackwijzer.abonnementen add column if not exists check_pogingen int not null default 0;

-- Welke periode kocht de klant met deze bestelling? Zo haalt ongedaan maken alleen die periode weg.
alter table hackwijzer.bestellingen add column if not exists periode_van timestamptz;
alter table hackwijzer.bestellingen add column if not exists periode_tot timestamptz;
