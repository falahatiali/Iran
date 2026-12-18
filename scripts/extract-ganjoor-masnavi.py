#!/usr/bin/env python3
"""Build src/data/library/masnavi/text/* from cached Ganjoor Masnavi raw JSON (all 6 Daftars).

Usage:
  python3 scripts/extract-ganjoor-masnavi.py [--cache /tmp/rumi-masnavi-raw.json]
"""
import argparse
import json
import os
import re
from collections import OrderedDict

OUT_DIR = "src/data/library/masnavi/text"
CHUNKS_DIR = os.path.join(OUT_DIR, "chunks")
CHUNK_SIZE = 20

DIACRITICS = re.compile(r"[\u064b-\u065f\u0670\u0640]")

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
    s = re.sub(r"\s+([،؛.!؟:])", r"\1", s)
    s = re.sub(r"([،؛])([^\s])", r"\1 \2", s)
    s = re.sub(r"\b(ن?می) ([^\s])", "\\1\u200c\\2", s)
    return s, ai

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", default="/tmp/rumi-masnavi-raw.json")
    args = ap.parse_args()

    with open(args.cache, "r", encoding="utf-8") as f:
        raw = json.load(f)

    os.makedirs(CHUNKS_DIR, exist_ok=True)
    # Remove any stale chunks
    for fn in os.listdir(CHUNKS_DIR):
        if fn.endswith(".json"):
            os.remove(os.path.join(CHUNKS_DIR, fn))

    index_entries = []
    daftars_meta = []
    total_sections = 0
    total_bayts = 0
    human_bayts = 0
    ai_bayts = 0
    human_ps = 0
    ai_ps = 0

    for d in raw["daftars"]:
        dnum = d["num"]
        dtitle = clean_text(d["title"])
        poems = d["poems"]
        d_bayts = 0
        chunk_buckets = OrderedDict()

        for sidx, p in enumerate(poems, start=1):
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
                if m_text:
                    if m_ai:
                        ai_bayts += 1
                    else:
                        human_bayts += 1
                bayts.append({"l": [a, b], "m": {"text": m_text, "ai": m_ai}})
                total_bayts += 1
                d_bayts += 1

            secs = p.get("sections") or []
            metre = clean_text((secs[0].get("ganjoorMetre") or {}).get("rhythm", "")) if secs else ""
            if not metre:
                metre = "فاعلاتن فاعلاتن فاعلن (رمل مسدس محذوف)"
            ps_text, ps_ai = clean_summary(p.get("poemSummary", ""))
            if ps_text:
                if ps_ai:
                    ai_ps += 1
                else:
                    human_ps += 1

            title = clean_text(p.get("title", f"بخش {sidx}"))
            full_url = p.get("fullUrl") or f"/moulavi/masnavi/daftar{dnum}/sh{sidx}"
            url = f"https://ganjoor.net{full_url}" if full_url.startswith("/") else full_url

            sec_obj = {
                "d": dnum,
                "n": sidx,
                "title": title,
                "ganjoorId": p["id"],
                "url": url,
                "metre": metre,
                "summary": {"text": ps_text, "ai": ps_ai},
                "bayts": bayts,
            }

            c_idx = (sidx - 1) // CHUNK_SIZE
            chunk_buckets.setdefault(c_idx, {})[str(sidx)] = sec_obj

            index_entries.append({
                "d": dnum,
                "n": sidx,
                "title": title,
                "first": bayts[0]["l"][0] if bayts else "",
                "second": bayts[0]["l"][1] if bayts else "",
                "bayts": len(bayts),
            })
            total_sections += 1

        for c_idx, bucket in chunk_buckets.items():
            cpath = os.path.join(CHUNKS_DIR, f"d{dnum}-c{c_idx}.json")
            with open(cpath, "w", encoding="utf-8") as cf:
                json.dump(bucket, cf, ensure_ascii=False, separators=(",", ":"))

        daftars_meta.append({
            "num": dnum,
            "title": dtitle,
            "sections": len(poems),
            "bayts": d_bayts,
            "chunks": len(chunk_buckets),
        })

    with open(os.path.join(OUT_DIR, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index_entries, f, ensure_ascii=False, separators=(",", ":"))

    with open(os.path.join(OUT_DIR, "daftars.json"), "w", encoding="utf-8") as f:
        json.dump(daftars_meta, f, ensure_ascii=False, indent=2)

    meta = {
        "source": "Ganjoor API (api.ganjoor.net/api/ganjoor/cat/104..109)",
        "fetchedAt": raw.get("fetchedAt", ""),
        "chunkSize": CHUNK_SIZE,
        "stats": {
            "daftars": len(daftars_meta),
            "sections": total_sections,
            "bayts": total_bayts,
            "human": human_bayts,
            "ai": ai_bayts,
            "ps_human": human_ps,
            "ps_ai": ai_ps,
        },
    }
    with open(os.path.join(OUT_DIR, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print("MASNAVI META:", json.dumps(meta, ensure_ascii=False))
    print("DAFTARS:", [(x["num"], x["sections"], x["bayts"], x["chunks"]) for x in daftars_meta])

    def norm(s):
        return DIACRITICS.sub("", s).replace("\u200c", " ").replace("آ", "ا")

    probes = [
        "بشنو از نی", "پادشاه و کنیزک", "بقال و طوطی", "شیر و نخجیران",
        "طوطی و بازرگان", "پیر چنگی", "موسی و شبان", "فیل", "نحوی و کشتیبان",
        "چینیان", "انگور", "دقوقی", "ایاز", "قلعه ذات الصور", "مرگ",
    ]
    for q in probes:
        nq = norm(q)
        hits = [(e["d"], e["n"], e["title"][:60]) for e in index_entries if nq in norm(e["title"] + " " + e["first"])]
        if hits:
            print(f"FAMOUS [{q}]:", hits[:3])

if __name__ == "__main__":
    main()
