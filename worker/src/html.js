// Leest tags uit de html van een vreemde website. Eén keer van voor naar achter, dus de tijd groeit gewoon mee met
// de pagina. Gebruik hier geen patronen als /<meta[^>]*name=.../ op een hele pagina: daarmee kan iemand met een
// expres gemaakte pagina de scanner minutenlang laten rekenen.

// Hier staat geen html in, alleen tekst.
const TEKST = new Set(['script', 'style', 'title', 'textarea', 'iframe', 'xmp', 'noembed', 'noframes']);
const letter = (c) => (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
const wit = (c) => c === 32 || (c >= 9 && c <= 13);

/**
 * Alle tags op volgorde: { naam, a, tekst }. naam is in kleine letters, een sluittag begint met "/".
 * a = attributen (eerste telt, zoals in een browser), tekst = de inhoud van script, style en dergelijke.
 * Commentaar en html in scripts slaan we over. Met plat = true lezen we ook door scripts heen.
 */
export function* tags(html, { plat = false } = {}) {
  const n = html.length;
  // De eerstvolgende plek van een aanhalingsteken, onthouden zodat we nooit twee keer hetzelfde stuk doorzoeken.
  const volgende = { '"': -1, "'": -1 };
  const sluit = (q, vanaf) => {
    if (volgende[q] < vanaf) { const p = html.indexOf(q, vanaf); volgende[q] = p < 0 ? n : p; }
    return volgende[q];
  };
  let i = 0;
  while ((i = html.indexOf('<', i)) >= 0) {
    if (html.startsWith('<!--', i)) {
      const e = html.indexOf('-->', i + 2);
      if (e < 0) return;
      i = e + 3;
      continue;
    }
    const eindtag = html[i + 1] === '/';
    let p = i + (eindtag ? 2 : 1);
    if (!letter(html.charCodeAt(p))) { i++; continue; }
    const start = p;
    while (p < n && !wit(html.charCodeAt(p)) && html[p] !== '/' && html[p] !== '>') p++;
    const naam = html.slice(start, p).toLowerCase();
    const a = Object.create(null);
    while (p < n && html[p] !== '>') {
      if (wit(html.charCodeAt(p)) || html[p] === '/') { p++; continue; }
      const s = p++;
      while (p < n && !wit(html.charCodeAt(p)) && html[p] !== '=' && html[p] !== '/' && html[p] !== '>') p++;
      const sleutel = html.slice(s, p).toLowerCase();
      let q = p;
      while (q < n && wit(html.charCodeAt(q))) q++;
      let waarde = '';
      if (html[q] === '=') {
        q++;
        while (q < n && wit(html.charCodeAt(q))) q++;
        if (html[q] === '"' || html[q] === "'") {
          const e = sluit(html[q], q + 1);
          waarde = html.slice(q + 1, e);
          p = e + 1;
        } else {
          p = q;
          while (p < n && !wit(html.charCodeAt(p)) && html[p] !== '>') p++;
          waarde = html.slice(q, p);
        }
      } else p = q;
      if (!(sleutel in a)) a[sleutel] = waarde.replaceAll('\0', '');
    }
    if (p >= n) return; // afgekapte tag aan het eind
    i = p + 1;
    if (eindtag) { yield { naam: `/${naam}`, a, tekst: '' }; continue; }
    if (!TEKST.has(naam) || plat) { yield { naam, a, tekst: '' }; continue; }
    const re = new RegExp(`</${naam}(?=[\\s/>])`, 'gi');
    re.lastIndex = i;
    const e = re.exec(html)?.index ?? n;
    yield { naam, a, tekst: html.slice(i, e) };
    i = e;
  }
}

/** De pagina zonder scripts en opmaak. Verborgen tekst en commentaar blijven staan. */
export function zonderScripts(html) {
  const uit = [];
  const begin = /<(script|style)(?=[\s/>])/gi;
  let i = 0, m;
  while ((m = begin.exec(html))) {
    uit.push(html.slice(i, m.index));
    const eind = m[1].toLowerCase() === 'script' ? /<\/script[^<>]{0,50}>/gi : /<\/style[^<>]{0,50}>/gi;
    eind.lastIndex = begin.lastIndex;
    const e = eind.exec(html);
    if (!e) return uit.join(' ');
    i = begin.lastIndex = e.index + e[0].length;
  }
  uit.push(html.slice(i));
  return uit.join(' ');
}

/** Staat er een veld om een wachtwoord in te vullen? */
export function heeftWachtwoordveld(html) {
  for (const t of tags(html)) if (t.naam === 'input' && t.a.type?.trim().toLowerCase() === 'password') return true;
  return false;
}
