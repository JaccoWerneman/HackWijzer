-- Hackwijzer: hackalarm, nepsite-alarm en de gratis eerste maand bewaking. Draai dit na 007.
-- Alleen toevoegingen; het bestand mag zonder gevaar twee keer draaien.

-- basis = zo zag de voorpagina eruit toen de bewaking begon. lijkend = welke lijkende domeinnamen toen al bestonden.
-- goedgekeurd = sleutels van meldingen waarvan de klant zei: dit klopt.
alter table hackwijzer.bewaking add column if not exists basis jsonb;
alter table hackwijzer.bewaking add column if not exists lijkend jsonb;
alter table hackwijzer.bewaking add column if not exists goedgekeurd text[] not null default '{}';
alter table hackwijzer.bewaking add column if not exists hack_op timestamptz;
alter table hackwijzer.bewaking add column if not exists google_op timestamptz;
alter table hackwijzer.bewaking add column if not exists nepsite_op timestamptz;

alter table hackwijzer.meldingen drop constraint if exists meldingen_soort_check;
alter table hackwijzer.meldingen add constraint meldingen_soort_check
  check (soort in ('lek', 'certificaat', 'domein', 'offline', 'gehackt', 'nepsite'));

-- proef = de gratis eerste maand bij een volledige check. Stopt vanzelf.
alter table hackwijzer.abonnementen add column if not exists proef boolean not null default false;
alter table hackwijzer.abonnementen add column if not exists einde_gemaild_op timestamptz;
