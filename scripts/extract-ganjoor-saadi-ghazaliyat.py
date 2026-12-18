#!/usr/bin/env python3
"""Build src/data/library/ghazaliyat/text/* from cached Ganjoor API cat/120 (637 Saadi ghazals).

Usage:
  python3 scripts/extract-ganjoor-saadi-ghazaliyat.py [--cache /tmp/saadi-ghazaliyat-raw.json]
"""
import argparse
import json
import os
import re
from collections import OrderedDict

OUT_DIR = "src/data/library/ghazaliyat/text"
GHAZALS_DIR = os.path.join(OUT_DIR, "ghazals")

LETTER_MAP = {
    "ا": ("الف", "alef"), "آ": ("الف", "alef"), "أ": ("الف", "alef"), "إ": ("الف", "alef"),
    "ب": ("ب", "be"), "پ": ("پ", "pe"), "ت": ("ت", "te"), "ث": ("ث", "se"),
    "ج": ("ج", "jim"), "چ": ("چ", "che"), "ح": ("ح", "he-jimi"), "خ": ("خ", "khe"),
    "د": ("د", "dal"), "ذ": ("ذ", "zal"), "ر": ("ر", "re"), "ز": ("ز", "ze"), "ژ": ("ژ", "zhe"),
    "س": ("س", "sin"), "ش": ("ش", "shin"), "ص": ("ص", "sad"), "ض": ("ض", "zad"),
    "ط": ("ط", "ta"), "ظ": ("ظ", "za"), "ع": ("ع", "ein"), "غ": ("غ", "ghein"),
    "ف": ("ف", "fe"), "ق": ("ق", "ghaf"), "ک": ("ک", "kaf"), "گ": ("گ", "gaf"),
    "ل": ("ل", "lam"), "م": ("م", "mim"), "ن": ("ن", "nun"), "و": ("و", "vav"),
    "ه": ("ه", "he"), "ی": ("ی", "ye"), "ئ": ("ی", "ye"), "ة": ("ت", "te"),
}

DIACRITICS = re.compile(r"[\u064b-\u065f\u0670\u0640]")
PUNCT_END = re.compile(r"[^\u0600-\u06FF]+$")

def clean_text(s: str) -> str:
    if not s:
        return ""
    s = s.replace("\u00a0", " ").replace("\u200f", "").replace("\u200e", "")
    s = s.replace("ي", "ی").replace("ك", "ک")
    s = re.sub(r"[ \t]+", " ", s).strip()
    return s

def clean_summary(raw: str):
    s = clean_text(raw or "")
    ai = False
    for prefix in ("هوش مصنوعی:", "AI:", "ai:", "معنی (هوش مصنوعی):"):
        if s.startswith(prefix):
            ai = True
            s = s[len(prefix):].strip()
            break
    # Clean common spacing issues in Ganjoor summaries
    s = re.sub(r"\s+([،؛.!؟:])", r"\1", s)
    s = re.sub(r"([،؛])([^\s])", r"\1 \2", s)
    # Normalize می / نمی half-spaces in prose meanings
    s = re.sub(r"\b(ن?می) ([^\s])", "\\1\u200c\\2", s)
    return s, ai

def ending_letter(line: str):
    t = DIACRITICS.sub("", clean_text(line))
    t = PUNCT_END.sub("", t).strip()
    for ch in reversed(t):
        if ch in LETTER_MAP:
            return LETTER_MAP[ch]
    return ("ی", "ye")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", default="/tmp/saadi-ghazaliyat-raw.json")
    args = ap.parse_args()

    with open(args.cache, "r", encoding="utf-8") as f:
        raw = json.load(f)

    os.makedirs(GHAZALS_DIR, exist_ok=True)
    poems = raw["poems"]

    index_entries = []
    letters_acc = OrderedDict()
    total_bayts = 0
    ai_bayts = 0
    human_bayts = 0
    ai_ps = 0
    human_ps = 0

    for i, p in enumerate(poems, start=1):
        verses = p.get("verses") or []
        couplets = OrderedDict()
        for v in verses:
            ci = v.get("coupletIndex", v.get("vOrder", 0) // 2)
            couplets.setdefault(ci, []).append(v)

        bayts = []
        for ci, vs in couplets.items():
            a = clean_text(vs[0].get("text", ""))
            b = clean_text(vs[1].get("text", "")) if len(vs) > 1 else ""
            raw_m = ""
            for v in vs:
                if (v.get("coupletSummary") or "").strip():
                    raw_m = v["coupletSummary"]
                    break
            m_text, m_ai = clean_summary(raw_m)
            if m_ai:
                ai_bayts += 1
            else:
                human_bayts += 1
            bayts.append({"l": [a, b], "m": {"text": m_text, "ai": m_ai}})
            total_bayts += 1

        secs = p.get("sections") or []
        metre = clean_text((secs[0].get("ganjoorMetre") or {}).get("rhythm", "")) if secs else ""
        rhyme = clean_text(secs[0].get("rhymeLetters", "")) if secs else ""
        ps_text, ps_ai = clean_summary(p.get("poemSummary", ""))
        if ps_ai:
            ai_ps += 1
        else:
            human_ps += 1

        # Determine ending letter from first couplet's second hemistich (matla)
        l_label, l_slug = ending_letter(bayts[0]["l"][1] if bayts else "")
        letters_acc.setdefault(l_slug, {"slug": l_slug, "label": l_label, "ghazals": []})["ghazals"].append(i)

        full_url = p.get("fullUrl") or f"/saadi/divan/ghazals/sh{i}"
        url = f"https://ganjoor.net{full_url}" if full_url.startswith("/") else full_url

        ghazal_obj = {
            "n": i,
            "ganjoorId": p["id"],
            "url": url,
            "metre": metre,
            "rhyme": rhyme,
            "letter": l_label,
            "letterSlug": l_slug,
            "summary": {"text": ps_text, "ai": ps_ai},
            "bayts": bayts,
        }
        with open(os.path.join(GHAZALS_DIR, f"{i}.json"), "w", encoding="utf-8") as gf:
            json.dump(ghazal_obj, gf, ensure_ascii=False, separators=(",", ":"))

        index_entries.append({
            "n": i,
            "first": bayts[0]["l"][0] if bayts else "",
            "second": bayts[0]["l"][1] if bayts else "",
            "bayts": len(bayts),
            "letter": l_label,
            "letterSlug": l_slug,
            "metre": metre,
            "rhyme": rhyme,
        })

    letters_list = list(letters_acc.values())
    with open(os.path.join(OUT_DIR, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index_entries, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(OUT_DIR, "letters.json"), "w", encoding="utf-8") as f:
        json.dump(letters_list, f, ensure_ascii=False, separators=(",", ":"))

    meta = {
        "source": "ganjoor.net",
        "categoryId": 120,
        "fetchedAt": raw.get("fetchedAt", ""),
        "stats": {
            "ghazals": len(poems),
            "bayts": total_bayts,
            "human": human_bayts,
            "ai": ai_bayts,
            "ps_human": human_ps,
            "ps_ai": ai_ps,
            "letters": len(letters_list),
        },
    }
    with open(os.path.join(OUT_DIR, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print("META:", json.dumps(meta, ensure_ascii=False))
    print("LETTERS:", [(x["slug"], x["label"], len(x["ghazals"])) for x in letters_list])

    # Find famous ghazals by opening keywords
    probes = [
        "اول دفتر", "ای نفس خرم", "ای ساربان", "من از آن روز", "خبرت هست",
        "در آن نفس", "بگشای تربتم", "سرو چمان", "هر شب اندیشه", "دوش در حلقه",
        "ای پیک", "عشق در دل ماند", "چه فتنه بود", "ندانمت به حقیقت", "گفته بودم",
        "همه عمر برندارم", "مرا به هیچ بدادی", "تو هیچ عهد نبستی", "ای که گفتی",
        "ما سپر انداختیم", "بازآی", "دلم تا عشق", "به جهان خرم", "شب فراق",
        "امشب مگر", "بگذار تا مقابل", "هزار جهد بکردم", "تا تو نگاه می‌کنی",
        "آنچه در مدت هجر", "گر تیغ بارد", "درخت غنچه", "ابر می‌بارد",
        "با کاروان مصری", "دل می‌رود ز دستم", "ای صبا نکهتی", "بوی بهار",
    ]
    def norm(s):
        return DIACRITICS.sub("", s).replace("‌", " ").replace("آ", "ا")
    for q in probes:
        nq = norm(q)
        hits = [(e["n"], e["first"]) for e in index_entries if nq in norm(e["first"] + " " + e["second"])]
        if hits:
            print(f"FAMOUS [{q}]:", hits[:3])

if __name__ == "__main__":
    main()
