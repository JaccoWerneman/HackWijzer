import Link from 'next/link';
import { db } from '@/lib/db';
import { HERCONTROLE_DAGEN } from '@/lib/aanbod';
import { magBestellen } from '@/app/bestellen/mag';
import { bewakingVan, instellingenVan } from '@/lib/klant/bewaking';
import { BEWIJS_UITSTEL_DAGEN, toegangTot } from '@/lib/klant/winkel';
import { bewijsAction } from '../../actions';
import { CheckKnop, Kopieer, Voortgang, WeghalenForm } from '../../forms';
import { Bewaking } from './Bewaking';
import { laadWebsite } from './laad';
import { Rapport } from './Rapport';

export const dynamic = 'force-dynamic';

const datum = (d: Date | string) => new Date(d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });

function Bewijs({ w, weg }: { w: Record<string, string>; weg?: boolean }) {
  const domein = w.hostnaam.replace(/^www\./, '');
  const tag = `<meta name="hackwijzer-bewijs" content="${w.bewijs_code}">`;
  return (
    <section className="kl-bewijs">
      <h2>{weg ? 'Zet je code terug' : `Laat zien dat ${w.hostnaam} van jou is`}</h2>
      {weg && <p>{w.bewijs_weg_op ? <>We vinden je code niet meer op {w.hostnaam}. Tot {datum(new Date(+new Date(w.bewijs_weg_op) + BEWIJS_UITSTEL_DAGEN * 86400e3))} bewaken we gewoon door. Zet hem voor die tijd terug, anders stopt de bewaking.</> : <>We vinden je code niet meer op {w.hostnaam}. De bewaking staat daarom stil. Zet hem terug, dan gaat de bewaking meteen weer aan.</>}</p>}
      <p>De volledige check kijkt dieper dan een gewone bezoeker. Daarom draait hij alleen voor de eigenaar. Kies één van deze drie manieren. Laat de code daarna staan, want we kijken er voor elke check opnieuw naar.</p>
      <div className="kl-code"><code>{w.bewijs_code}</code><Kopieer tekst={w.bewijs_code} label="Kopieer code" /></div>
      <details open name="bewijs"><summary>Met een regel in je website</summary>
        <p>Handig bij WordPress, Shopify, Wix en Squarespace. Zoek in de instellingen naar &quot;code in de head&quot; of &quot;aangepaste code&quot; en plak daar deze regel. Bij WordPress kan dat met een plugin zoals WPCode.</p>
        <pre>{tag}</pre><Kopieer tekst={tag} label="Kopieer regel" /></details>
      <details name="bewijs"><summary>Met een bestand op je server</summary>
        <p>Maak een tekstbestand met alleen de code erin. Zet het met het bestandsbeheer van je hosting op dit adres:</p>
        <pre>https://{w.hostnaam}/.well-known/hackwijzer.txt</pre></details>
      <details name="bewijs"><summary>Met een DNS-record</summary>
        <p>Log in bij de partij waar je domeinnaam staat, open de DNS-instellingen en voeg dit record toe. Het kan een paar uur duren voor het zichtbaar is.</p>
        <pre>{`Type:   TXT\nNaam:   _hackwijzer\nWaarde: ${w.bewijs_code}`}</pre><p className="form-note">De volledige naam is _hackwijzer.{domein}.</p></details>
      {w.bewijs_melding && <div className="notice warn" role="status"><p>{w.bewijs_melding}</p></div>}
      <form action={bewijsAction}><input type="hidden" name="id" value={w.id} /><button className="btn btn-green">Controleer mijn bewijs</button></form>
    </section>
  );
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ check?: string }> }) {
  const { id } = await params;
  const { check } = await searchParams;
  const { klant, website: w, rapport, checkId } = await laadWebsite(id, check);
  const sql = db();
  const [toegang, checks, taken, kanBestellen, bewaking, huis] = await Promise.all([
    toegangTot(id),
    sql`select id, status, cijfer, punten, fout, klaar_op, aangemaakt_op, automatisch from hackwijzer.scans where website_id = ${id} order by aangemaakt_op desc limit 60`,
    sql`select sleutel from hackwijzer.taken where website_id = ${id}`,
    magBestellen(),
    bewakingVan(id),
    instellingenVan(klant.id),
  ]);
  const laatste = checks[0];
  const bezig = laatste && (laatste.status === 'wacht' || laatste.status === 'bezig');
  const klaar = checks.filter((c) => c.status === 'klaar');
  const oud = Boolean(checkId && klaar[0] && klaar[0].id !== checkId);
  const bestel = `/bestellen?url=${encodeURIComponent(w.hostnaam)}`;

  return (
    <div className="wrap narrow page kl">
      <p className="crumbs"><Link href="/account">Mijn websites</Link></p>
      <h1 className="kl-host">{w.hostnaam}</h1>

      {bezig ? <Voortgang id={id} tekst={laatste.status === 'wacht' ? 'De check wordt gestart. Dat kan een minuut duren.' : 'De check loopt.'} />
        : w.bewijs_status === 'controleren' ? <Voortgang id={id} tekst="We zoeken je code. Dat kan een minuut duren." />
        : !toegang.mag ? (
          <div className="notice">
            <p>{rapport ? 'Je kunt je rapporten blijven bekijken. Voor een nieuwe controle heb je een nieuwe bestelling nodig.' : 'Voor deze website is nog geen volledige check besteld.'}{' '}
              {kanBestellen ? <Link href={bestel}>{rapport ? 'Bekijk bewaking' : 'Bestel de volledige check'}</Link> : 'Bestellen kan binnenkort.'}{' '}
              {!rapport && <Link href="/#scan">Doe eerst een gratis scan</Link>}</p>
          </div>
        ) : w.bewijs_status !== 'goed' || w.bewijs_weg_op ? <Bewijs w={w as unknown as Record<string, string>} weg={Boolean(w.bewijs_weg_op || w.bewijs_gestopt_op)} />
        : (
          <div className="kl-start">
            {laatste?.status === 'mislukt' && <div className="notice warn"><p><strong>De laatste check lukte niet.</strong> {laatste.fout}</p></div>}
            <CheckKnop id={id} label={rapport ? 'Controleer opnieuw' : 'Start de volledige check'} />
            <p className="form-note">{!rapport ? 'De check duurt een paar minuten. We lezen alleen en veranderen niets aan je site.'
              : toegang.via === 'eenmalig' ? `Iets opgelost? Controleer het gratis opnieuw${toegang.tot ? `, tot ${datum(toegang.tot)}` : ` in de eerste ${HERCONTROLE_DAGEN} dagen`}.` : 'We controleren automatisch. Tussendoor kun je zelf ook een controle starten.'}</p>
          </div>
        )}

      {oud && <div className="notice"><p>Je bekijkt een ouder rapport. <Link href={`/account/website/${id}`}>Ga naar het nieuwste</Link></p></div>}
      {toegang.proef && <div className="notice"><p>Je hebt een maand gratis bewaking, tot {datum(toegang.tot!)}. Daarna stopt die vanzelf.{kanBestellen && <> <Link href={`${bestel}&product=maand`}>Ga door met bewaking</Link></>}</p></div>}
      {toegang.bijnaOm && <div className="notice"><p>Je bewaking loopt tot {datum(toegang.tot!)} en stopt daarna vanzelf.{kanBestellen && <> <Link href={`${bestel}&product=jaar`}>Bestel een nieuw jaar</Link></>}</p></div>}
      {w.bewijs_status === 'goed' && <Bewaking {...bewaking} />}
      {rapport && huis.bureau && <p className="no-print"><Link href={`/account/website/${id}/klantrapport?check=${checkId}`} className="btn btn-ghost">Rapport voor je klant</Link></p>}
      {rapport && checkId && <Rapport websiteId={id} host={w.hostnaam} r={rapport} checkId={checkId} gedaan={taken.map((t) => t.sleutel as string)} />}

      {klaar.length > 1 && <>
        <h2>Eerdere checks</h2>
        <ul className="kl-lijst">
          {klaar.map((c) => (
            <li key={c.id}><span><span className={`mini-grade g-${c.cijfer}`}>{c.cijfer}</span> {c.punten} punten, {datum(c.klaar_op)}{c.automatisch ? ' (automatisch)' : ''}</span>
              {c.id === checkId ? <span className="form-note">Dit rapport</span> : <Link href={`/account/website/${id}?check=${c.id}`}>Bekijk</Link>}</li>
          ))}
        </ul>
      </>}

      <details className="kl-weg no-print"><summary>Website uit mijn account halen</summary><WeghalenForm id={id} hostnaam={w.hostnaam} betaaldTot={toegang.via === 'abonnement' && !toegang.proef ? datum(toegang.tot!) : null} /></details>
    </div>
  );
}
