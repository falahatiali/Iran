#!/usr/bin/env python3
"""«ماه تو»: one verse for each of the twelve Solar Hijri months, read from the Ganjoor API (api.ganjoor.net), word for
word, into src/data/calendar/monthVerses.json. Run by hand; the build never fetches.

A couplet is taken only when its first hemistich, as listed below, is found in the poem exactly as Ganjoor prints it
(and the second hemistich follows it in the same couplet). If the poem or the couplet is not found, the run stops
without writing: a month is skipped rather than given a verse that was not checked. `why` says how the verse is about
the month or its festival."""
import html, json, re, sys, urllib.parse, urllib.request
from pathlib import Path

API = 'https://api.ganjoor.net/api/ganjoor/poem?url='
# month -> (poem path on ganjoor.net, the couplet's first hemistich, why)
PICKS = {
    1: ('/farrokhi/divanf/ghasidefk/sh91', 'ابر فروردین گویی به جهان آذین بست', 'نام ماه و بهار'),
    2: ('/daghighi/parakande/sh25', 'در افکند ای صنم ابر بهشتی', 'نام ماه: «اردیبهشتی»'),
    3: ('/ferdousi/shahname/zahak/sh8', 'برون رفت خرم به خرداد روز', 'نام ماه و روز خرداد (خردادگان)'),
    4: ('/ghaani/tarkibgh/sh9', 'یا فکند آرش', 'آرش و جشن تیرگان'),
    5: ('/farrokhi/divanf/ghasidefk/sh24', 'تا به مرداد گرم گردد آب', 'نام ماه: مرداد'),
    6: ('/farrokhi/divanf/ghasidefk/sh4', 'تا چو شهریور درآید', 'نام ماه: شهریور'),
    7: ('/ferdousi/shahname/fereydoon/sh1', 'به روز خجسته سر مهر', 'مهرماه و جشن مهرگان'),
    8: ('/ghatran/divan/ghaside/sh154', 'تا باد ماه آبان بگذشت', 'نام ماه: ماه آبان'),
    9: ('/farrokhi/divanf/ghasidefk/sh118', 'مرا بتیست که بر روی او', 'نام ماه: آذرماه'),
    10: ('/masood/towsifat/maah-farsi/sh10', 'ماه دی آمد که هوا هر زمان', 'نام ماه: ماه دی'),
    11: ('/ferdousi/shahname/kkavoos/sh1', 'دی و بهمن و آذر و فرودین', 'نام ماه: بهمن'),
    12: ('/masood/towsifat/maah-farsi/sh12', 'سپندارمذماه آخر ز سال', 'نام ماه: سپندارمذماه (اسفند)'),
}
ZW = re.compile('[\u200c\u200f\u200e]')
norm = lambda s: re.sub(r'\s+', '', ZW.sub('', s.replace('ي', 'ی').replace('ك', 'ک')))

def poem(path):
    with urllib.request.urlopen(API + urllib.parse.quote(path), timeout=60) as r:
        return json.load(r)

out = []
for m, (path, first, why) in PICKS.items():
    p = poem(path)
    pairs = [(html.unescape(a), html.unescape(b)) for a, b in re.findall(r'<div class="m1"><p>(.*?)</p></div>\s*<div class="m2"><p>(.*?)</p></div>', p['htmlText'], flags=re.S)]
    hit = [(i, a, b) for i, (a, b) in enumerate(pairs) if norm(first) in norm(a)]
    if len(hit) != 1:
        sys.exit(f'month {m}: {len(hit)} couplets start with «{first}» in {path}; nothing written')
    i, a, b = hit[0]
    parts = p['fullTitle'].split(' » ')
    out.append({'m': m, 'a': a.strip(), 'b': b.strip(), 'poet': parts[0], 'ref': '، '.join(parts[1:]) + '، بیت ' + str(i + 1).translate(str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')), 'url': 'https://ganjoor.net' + p['fullUrl'], 'why': why})
    print(m, parts[0], '|', a, '/', b)
Path(__file__).resolve().parents[1].joinpath('src/data/calendar/monthVerses.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
