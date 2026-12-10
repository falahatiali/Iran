#!/usr/bin/env python3
"""Build the static «زادگاه من» dataset of Iranian cities from Wikidata (CC0).

  python3 scripts/cities-dataset.py            # download from Wikidata, then write the dataset
  python3 scripts/cities-dataset.py --raw DIR  # reuse CSV files downloaded earlier into DIR

Writes (committed to the repo, never fetched at runtime):
  src/data/cities/generated/index.json          slim search index: one row per city
  src/data/cities/generated/sites/<prov>.json   national-heritage sites per province, keyed by city

Sources: Wikidata items that are a «city of Iran» (Q56557504) for the index; items designated
«Iranian National Heritage» (Q5958900, P1435) for the sites. A site is placed in a city when Wikidata
locates it in that city (P131/P276, followed one step up through a district), or, when the site has
coordinates, when the nearest city is within 10 km. Sites that fit neither are left out.
"""
import csv, io, json, math, os, re, sys, urllib.parse, urllib.request
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'data', 'cities', 'generated')
UA = 'iiraan-city-dataset/1.0 (https://iiraan.com)'
ENDPOINT = 'https://query.wikidata.org/sparql'

QUERIES = {
  'provinces': '''SELECT ?prov ?fa WHERE { ?prov wdt:P31 wd:Q1344695. OPTIONAL { ?prov rdfs:label ?fa FILTER(lang(?fa)="fa") } }''',
  'cities': '''SELECT ?c (SAMPLE(?fal) AS ?fa) (SAMPLE(?enl) AS ?en) (GROUP_CONCAT(DISTINCT ?a; separator="|") AS ?alts)
      (GROUP_CONCAT(DISTINCT ?co; separator="|") AS ?coords) (MAX(?pop) AS ?p)
      (GROUP_CONCAT(DISTINCT ?prov; separator="|") AS ?provs) WHERE {
    ?c wdt:P31 wd:Q56557504.
    OPTIONAL { ?c rdfs:label ?fal FILTER(lang(?fal)="fa") }
    OPTIONAL { ?c rdfs:label ?enl FILTER(lang(?enl)="en") }
    OPTIONAL { ?c skos:altLabel ?a FILTER(lang(?a) IN ("fa", "en")) }
    OPTIONAL { ?c p:P625/psv:P625 ?n. ?n wikibase:geoLatitude ?lat; wikibase:geoLongitude ?lon. BIND(CONCAT(STR(?lat), ",", STR(?lon)) AS ?co) }
    OPTIONAL { ?c wdt:P1082 ?pop }
    OPTIONAL { ?c wdt:P131* ?prov. ?prov wdt:P31 wd:Q1344695 }
  } GROUP BY ?c''',
  'sites-coord': '''SELECT ?s ?fa ?lat ?lon ?loc ?st WHERE {
    ?s wdt:P1435 wd:Q5958900; wdt:P625 ?pt.
    OPTIONAL { ?s rdfs:label ?fa FILTER(lang(?fa)="fa") }
    OPTIONAL { ?s p:P625/psv:P625 ?n. ?n wikibase:geoLatitude ?lat; wikibase:geoLongitude ?lon }
    OPTIONAL { ?s wdt:P131 ?loc }
    OPTIONAL { ?s wdt:P149 ?st } }''',
  'sites-noloc-names': '''SELECT ?s ?fa ?st WHERE {
    ?s wdt:P1435 wd:Q5958900. FILTER NOT EXISTS { ?s wdt:P625 ?pt }
    OPTIONAL { ?s rdfs:label ?fa FILTER(lang(?fa)="fa") }
    OPTIONAL { ?s wdt:P149 ?st } }''',
  'sites-noloc-locs': '''SELECT ?s ?loc ?loc2 WHERE {
    ?s wdt:P1435 wd:Q5958900. FILTER NOT EXISTS { ?s wdt:P625 ?pt }
    { ?s wdt:P131 ?loc } UNION { ?s wdt:P276 ?loc }
    OPTIONAL { ?loc wdt:P131 ?loc2 } }''',
}

# Wikidata province (fa label without «استان ») -> slug of /province/<slug> on this site
PROVINCE_SLUGS = {
  'تهران': 'tehran', 'اصفهان': 'isfahan', 'خراسان رضوی': 'razavi-khorasan', 'البرز': 'alborz', 'گیلان': 'gilan',
  'فارس': 'fars', 'مازندران': 'mazandaran', 'کرمانشاه': 'kermanshah', 'مرکزی': 'markazi', 'خوزستان': 'khuzestan',
  'قزوین': 'qazvin', 'گلستان': 'golestan', 'لرستان': 'lorestan', 'هرمزگان': 'hormozgan', 'کرمان': 'kerman',
  'خراسان شمالی': 'north-khorasan', 'چهارمحال و بختیاری': 'chaharmahal-bakhtiari', 'همدان': 'hamadan', 'ایلام': 'ilam',
  'بوشهر': 'bushehr', 'زنجان': 'zanjan', 'سمنان': 'semnan', 'اردبیل': 'ardabil', 'یزد': 'yazd',
  'سیستان و بلوچستان': 'sistan-baluchestan', 'آذربایجان شرقی': 'east-azerbaijan', 'قم': 'qom', 'کردستان': 'kurdistan',
  'کهگیلویه و بویراحمد': 'kohgiluyeh-boyerahmad', 'آذربایجان غربی': 'west-azerbaijan', 'خراسان جنوبی': 'south-khorasan',
}

# Wikidata architectural style (P149) -> layer of the dig. Styles that do not name one of the dig's layers
# (Parthian, Seleucid, Elamite, Median, modern…) map to None: the site goes to «دورهٔ نامعلوم».
STYLE_LAYER = {
  'Q17993891': 'pahlavi', 'Q5718239': 'qajar', 'Q5679012': 'zand', 'Q5957125': 'safavid',
  'Q12052700': 'early-islamic', 'Q7448523': 'early-islamic', 'Q16047695': 'early-islamic', 'Q98399895': 'early-islamic',
  'Q98407785': 'early-islamic', 'Q98406757': 'early-islamic', 'Q98417627': 'early-islamic', 'Q98412520': 'early-islamic',
  'Q111390205': 'early-islamic', 'Q98400141': 'early-islamic', 'Q98400041': 'early-islamic', 'Q98406896': 'early-islamic',
  'Q2147720': 'early-islamic', 'Q98408462': 'early-islamic',
  'Q3844828': 'sasanian', 'Q4673399': 'achaemenid',
}
NEAREST_KM = 10

HEADER = {
  'provinces': ['prov', 'en', 'fa'],
  'cities': ['c', 'fa', 'en', 'alts', 'coords', 'p', 'provs'],
  'sites-coord': ['s', 'fa', 'lat', 'lon', 'loc', 'st', 'reg'],
  'sites-noloc-names': ['s', 'fa', 'st'],
  'sites-noloc-locs': ['s', 'loc', 'loc2'],
}

def persian(s):
  """Arabic yeh/kaf and alef variants as written in Persian (search normalizes anyway; the page should show Persian letters)."""
  return (s or '').replace('\u064a', '\u06cc').replace('\u0649', '\u06cc').replace('\u0643', '\u06a9')

def qid(u):
  return u.rsplit('/', 1)[-1] if u else ''

def fetch(name, raw):
  path = os.path.join(raw, f'{name}.csv')
  if not os.path.exists(path):
    url = ENDPOINT + '?' + urllib.parse.urlencode({'query': QUERIES[name]})
    req = urllib.request.Request(url, headers={'Accept': 'text/csv', 'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=300) as r:
      data = r.read()
    if b'java.util.concurrent' in data[:400]:
      raise SystemExit(f'{name}: Wikidata timed out')
    os.makedirs(raw, exist_ok=True)
    open(path, 'wb').write(data)
  rows = list(csv.reader(io.open(path, encoding='utf-8')))
  if rows and rows[0] and rows[0][0].startswith('http'):
    header = HEADER[name]
    return [dict(zip(header, r)) for r in rows]
  return [dict(zip(rows[0], r)) for r in rows[1:]]

def slugify(en):
  s = en.lower().replace("'", '').replace('’', '')
  s = re.sub(r'\(.*?\)', '', s)
  s = re.sub(r',.*', '', s)
  return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def dist(a, b, c, d):
  p1, p2 = math.radians(a), math.radians(c)
  h = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(d - b) / 2) ** 2
  return 2 * 6371 * math.asin(math.sqrt(h))

def main():
  raw = sys.argv[sys.argv.index('--raw') + 1] if '--raw' in sys.argv else os.path.join(ROOT, '.cities-raw')
  prov_name = {qid(r['prov']): r['fa'].replace('استان ', '').strip() for r in fetch('provinces', raw)}

  cities = {}
  for r in fetch('cities', raw):
    q = qid(r['c'])
    co = next((x for x in r['coords'].split('|') if x and 'well-known' not in x), '')
    lat, lon = (round(float(x), 4) for x in co.split(',')) if co else (None, None)
    provs = [PROVINCE_SLUGS.get(prov_name.get(qid(p), ''), None) for p in r['provs'].split('|') if p]
    provs = sorted({p for p in provs if p})
    c = cities.setdefault(q, {'q': q, 'fa': persian(r['fa']), 'en': r['en'], 'alts': set(), 'lat': lat, 'lon': lon, 'pop': None, 'provs': set()})
    c['alts'].update(persian(a) for a in r['alts'].split('|') if a)
    c['provs'].update(provs)
    if r['p']:
      c['pop'] = max(c['pop'] or 0, int(float(r['p'])))
    if c['lat'] is None and lat is not None:
      c['lat'], c['lon'] = lat, lon

  # province: the one current province; the former «استان خراسان» is dropped when a current one is known
  for c in cities.values():
    c['province'] = next(iter(c['provs'])) if len(c['provs']) == 1 else None
    if len(c['provs']) > 1:
      c['province'] = None  # ambiguous in Wikidata: resolved below by hand-kept overrides
  OVERRIDES = {'Q888682': 'hormozgan'}  # Rudan (دهبارز): Wikidata lists West Azerbaijan and Hormozgan; it is in Hormozgan
  for q, p in OVERRIDES.items():
    if q in cities:
      cities[q]['province'] = p

  # slugs: romanised name; duplicates get the province; curated slugs are reserved
  base = defaultdict(list)
  for c in cities.values():
    c['base'] = slugify(c['en']) or c['q'].lower()
    base[c['base']].append(c)
  for b, group in base.items():
    for c in group:
      c['slug'] = b if len(group) == 1 else f"{b}-{c['province'] or c['q'].lower()}"
  seen = set()
  for c in sorted(cities.values(), key=lambda x: x['q']):
    s = c['slug']
    n = 2
    while s in seen:
      s = f"{c['slug']}-{n}"; n += 1
    c['slug'] = s
    seen.add(s)

  # heritage sites
  sites = defaultdict(lambda: {'name': '', 'lat': None, 'lon': None, 'locs': set(), 'styles': set()})
  for r in fetch('sites-coord', raw):
    d = sites[qid(r['s'])]
    d['name'] = d['name'] or persian(r['fa'])
    if r['lat']:
      d['lat'], d['lon'] = float(r['lat']), float(r['lon'])
    if r['loc']:
      d['locs'].add(qid(r['loc']))
    if r['st']:
      d['styles'].add(qid(r['st']))
  for r in fetch('sites-noloc-names', raw):
    d = sites[qid(r['s'])]
    d['name'] = d['name'] or persian(r['fa'])
    if r['st']:
      d['styles'].add(qid(r['st']))
  for r in fetch('sites-noloc-locs', raw):
    d = sites[qid(r['s'])]
    if d['lat'] is not None:
      continue
    for l in (r['loc'], r['loc2']):
      if l:
        d['locs'].add(qid(l))

  pts = [c for c in cities.values() if c['lat'] is not None]
  grid = defaultdict(list)
  for c in pts:
    grid[(int(c['lat'] * 2), int(c['lon'] * 2))].append(c)

  def nearest(lat, lon):
    best, bd = None, 1e9
    gi, gj = int(lat * 2), int(lon * 2)
    for i in range(gi - 2, gi + 3):
      for j in range(gj - 2, gj + 3):
        for c in grid.get((i, j), []):
          dd = dist(lat, lon, c['lat'], c['lon'])
          if dd < bd:
            best, bd = c, dd
    return best, bd

  by_city = defaultdict(list)
  for s, d in sites.items():
    if s in cities or not d['name']:
      continue
    located = sorted(l for l in d['locs'] if l in cities)
    target = None
    if d['lat'] is not None:
      near, dd = nearest(d['lat'], d['lon'])
      for l in located:
        cl = cities[l]
        if cl['lat'] is not None and dist(d['lat'], d['lon'], cl['lat'], cl['lon']) <= 15:
          target = l
          break
      if not target and near and dd <= NEAREST_KM:
        target = near['q']
    elif len(located) == 1:
      target = located[0]
    if not target:
      continue
    layers = {STYLE_LAYER.get(st) for st in d['styles']}
    layers.discard(None)
    layer = next(iter(layers)) if len(layers) == 1 else None
    by_city[target].append([int(s[1:]), d['name'], layer])

  os.makedirs(os.path.join(OUT, 'sites'), exist_ok=True)
  index = []
  for c in sorted(cities.values(), key=lambda x: x['slug']):
    alts = sorted(a for a in c['alts'] if a not in (c['fa'], c['en']))
    row = [c['slug'], c['fa'], c['en'], c['province'], int(c['q'][1:]), c['lat'], c['lon'], c['pop'], len(by_city.get(c['q'], []))]
    if alts:
      row.append(alts)
    index.append(row)
  json.dump({'v': 1, 'source': 'https://www.wikidata.org/wiki/Q56557504', 'cities': index},
            open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
  # the same slim index, served as a static file that the search on /city loads only when the reader uses it
  os.makedirs(os.path.join(ROOT, 'public', 'data'), exist_ok=True)
  with open(os.path.join(OUT, 'index.json'), encoding='utf-8') as src, open(os.path.join(ROOT, 'public', 'data', 'cities-index.json'), 'w', encoding='utf-8') as dst:
    dst.write(src.read())

  chunks = defaultdict(dict)
  for q, lst in by_city.items():
    c = cities[q]
    lst.sort(key=lambda x: (x[2] is None, x[1]))
    chunks[c['province'] or 'unknown'][c['slug']] = lst
  for f in os.listdir(os.path.join(OUT, 'sites')):
    os.remove(os.path.join(OUT, 'sites', f))
  for prov, data in chunks.items():
    json.dump(dict(sorted(data.items())), open(os.path.join(OUT, 'sites', f'{prov}.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
  print(f'cities {len(index)}, cities with sites {len(by_city)}, sites placed {sum(len(v) for v in by_city.values())}, chunks {len(chunks)}')

if __name__ == '__main__':
  main()
