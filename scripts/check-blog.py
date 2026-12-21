#!/usr/bin/env python3
"""Controle van de Hackwijzer-artikelen in web/lib/articles.tsx.

Gebruik: python3 scripts/check-blog.py [--build]
Controleert: unieke slugs, verplichte velden, iso-datum, lengte van (seo)titel en
omschrijving, interne links naar bestaande pagina's/artikelen, en optioneel
typecheck + build van web/ (--build; vereist npm ci in web/).
Eindigt met "geen problemen" als alles klopt.
"""
import os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'web', 'lib', 'articles.tsx')
APP = os.path.join(ROOT, 'web', 'app')

def pages():
    p = {'/'}
    for d in os.listdir(APP):
        if os.path.isfile(os.path.join(APP, d, 'page.tsx')):
            p.add('/' + d)
    return p

def main():
    s = open(SRC, encoding='utf-8').read()
    blocks = re.split(r"\n  \{\n    slug: '", s)[1:]
    problemen, waarschuwingen, slugs, arts = [], [], [], []
    for b in blocks:
        slug = b.split("'")[0]
        def veld(n):
            m = re.search(r"\n    %s: '((?:[^'\\]|\\.)*)'" % n, b) or re.search(r'\n    %s: "([^"]*)"' % n, b)
            return m.group(1) if m else None
        a = {k: veld(k) for k in ('titel', 'kort', 'omschrijving', 'bijgewerkt', 'iso', 'seotitel')}
        a['slug'] = slug; a['body'] = b; arts.append(a); slugs.append(slug)
        if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', slug): problemen.append(f'{slug}: slug mag alleen kleine letters, cijfers en koppeltekens bevatten')
        for k in ('titel', 'kort', 'omschrijving', 'bijgewerkt', 'iso'):
            if not a[k]: problemen.append(f'{slug}: veld {k} ontbreekt')
        if a['iso'] and not re.fullmatch(r'\d{4}-\d{2}-\d{2}', a['iso']): problemen.append(f'{slug}: iso moet JJJJ-MM-DD zijn')
        t = a['seotitel'] or a['titel'] or ''
        if len(t) > 50: problemen.append(f'{slug}: titel voor Google is {len(t)} tekens (max 50; zet een kortere seotitel)')
        o = a['omschrijving'] or ''
        if not 110 <= len(o) <= 160: problemen.append(f'{slug}: omschrijving is {len(o)} tekens (110-160)')
    dub = {x for x in slugs if slugs.count(x) > 1}
    if dub: problemen.append(f'dubbele slugs: {sorted(dub)}')
    geldig = pages() | {f'/artikelen/{x}' for x in slugs}
    for a in arts:
        for h in re.findall(r'href=["{`]+([^"`}]+)', a['body']):
            if h.startswith('/'):
                pad = h.split('#')[0].split('?')[0].rstrip('/') or '/'
                if pad not in geldig: problemen.append(f"{a['slug']}: interne link naar onbekende pagina {h}")
            elif h.startswith('#'):
                if f'id="{h[1:]}"' not in a['body']: problemen.append(f"{a['slug']}: anker {h} bestaat niet in het artikel")
            elif not h.startswith(('https://', 'mailto:')):
                problemen.append(f"{a['slug']}: link {h} is geen https")
        n = len(re.findall(r'<Link href="/artikelen/', a['body']))
        if len(arts) > 1 and n == 0: waarschuwingen.append(f"{a['slug']}: linkt naar geen enkel ander artikel")
    if '--links' in sys.argv:
        for a in arts:
            inkomend = sum(1 for b in arts if b is not a and f"/artikelen/{a['slug']}" in b['body'])
            print(f"{a['slug']}: {inkomend} inkomende links, {len(re.sub('<[^>]+>', ' ', a['body']).split())} woorden")
    if '--build' in sys.argv:
        for cmd in (['npm', 'run', 'typecheck'], ['npm', 'run', 'build']):
            r = subprocess.run(cmd, cwd=os.path.join(ROOT, 'web'), capture_output=True, text=True)
            if r.returncode: problemen.append(f"{' '.join(cmd)} faalt:\n{(r.stdout + r.stderr)[-1500:]}")
    for w in waarschuwingen: print('let op: ' + w)
    if problemen:
        print('\n'.join('- ' + p for p in problemen)); sys.exit(1)
    print(f'{len(arts)} artikelen, geen problemen')

main()
