#!/usr/bin/env python3
"""Build src/data/library/khamseh/text/* from cached Ganjoor Khamseh raw JSON (all 5 Ganj / 6 parts).

Usage:
  python3 scripts/extract-ganjoor-khamseh.py [--cache /tmp/nezami-khamseh-raw.json]
"""
import argparse
import json
import os
import re
from collections import OrderedDict

OUT_DIR = "src/data/library/khamseh/text"
CHUNKS_DIR = os.path.join(OUT_DIR, "chunks")
CHUNK_SIZE = 20

DEFAULT_METRES = {
    1: "مفتعلن مفتعلن فاعلن (سریع مطوی مکشوف)",
    2: "مفاعیلن مفاعیلن فعولن (هزج مسدس محذوف)",
    3: "مفعول مفاعلن فعولن (هزج مسدس اخرب مقبوض محذوف)",
    4: "فاعلاتن مفاعلن فعلن (خفیف مسدس مخبون محذوف)",
    5: "فعولن فعولن فعولن فعل (متقارب مثمن محذوف)",
    6: "فعولن فعولن فعولن فعل (متقارب مثمن محذوف)",
}

BOOK_SUBTITLES = {
    1: "گنج نخست · اندرز و حکمت و عرفان",
    2: "گنج دوم · عشق و شکوه دربار ساسانی",
    3: "گنج سوم · سوگنامهٔ عشق پاک",
    4: "گنج چهارم · بهرام گور و هفت گنبد",
    5: "گنج پنجم (بخش نخست) · جهانگشایی و دادگری",
    6: "گنج پنجم (بخش دوم) · حکمت و آرمان‌شهر",
}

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
    ap.add_argument("--cache", default="/tmp/nezami-khamseh-raw.json")
    args = ap.parse_args()

    with open(args.cache, "r", encoding="utf-8") as f:
        raw = json.load(f)

    os.makedirs(CHUNKS_DIR, exist_ok=True)
    for fn in os.listdir(CHUNKS_DIR):
        if fn.endswith(".json"):
            os.remove(os.path.join(CHUNKS_DIR, fn))

    index_entries = []
    books_meta = []
    total_sections = 0
    total_bayts = 0
    human_bayts = 0
    ai_bayts = 0
    human_ps = 0
    ai_ps = 0
    empty_b = 0
    total_headings = 0

    for b in raw["books"]:
        gnum = b["num"]
        gtitle = clean_text(b["title"])
        gslug = b["slug"]
        poems = b["poems"]
        g_bayts = 0
        chunk_buckets = OrderedDict()

        for sidx, p in enumerate(poems, start=1):
            verses = sorted(p.get("verses") or [], key=lambda v: v.get("vOrder", 0))
            # Ganjoor's coupletIndex is not reliable: in "si lahn"-style sections a heading (versePosition 2)
            # or an intertitle (versePosition 5) shares its index with a neighbouring hemistich, and two
            # hemistichs of one couplet can carry different indexes. Pair by verse position instead:
            # 0 = first hemistich, 1 = second hemistich, 2/5 = a heading line kept on its own (l[1] empty).
            units = []  # (kind, [verses])
            pending = None
            for v in verses:
                pos = v.get("versePosition")
                if pos in (2, 5):
                    if pending is not None:
                        raise RuntimeError(f"unpaired hemistich before a heading in book {gnum} section {sidx}")
                    units.append(("heading", [v]))
                elif pos == 0:
                    if pending is not None:
                        # two first hemistichs in a row: Ganjoor split one couplet across two indexes
                        units.append(("couplet", [pending, v]))
                        pending = None
                    else:
                        pending = v
                elif pos == 1:
                    if pending is None:
                        raise RuntimeError(f"second hemistich without a first in book {gnum} section {sidx}")
                    units.append(("couplet", [pending, v]))
                    pending = None
                else:
                    raise RuntimeError(f"unknown versePosition {pos} in book {gnum} section {sidx}")
            if pending is not None:
                raise RuntimeError(f"unpaired hemistich at end of book {gnum} section {sidx}")

            bayts = []
            section_couplets = 0
            for kind, vs in units:
                a = clean_text(vs[0].get("text", ""))
                b_txt = clean_text(vs[1].get("text", "")) if len(vs) > 1 else ""
                if not a and not b_txt:
                    continue
                if kind == "heading":
                    empty_b += 1
                    total_headings += 1
                parts = []
                flags = []
                for v in vs:
                    if (v.get("coupletSummary") or "").strip():
                        t, is_ai = clean_summary(v["coupletSummary"])
                        if t:
                            parts.append(t)
                            flags.append(is_ai)
                m_text = " ".join(parts)
                m_ai = any(flags)
                if m_text:
                    if m_ai:
                        ai_bayts += 1
                    else:
                        human_bayts += 1
                bayts.append({"l": [a, b_txt], "m": {"text": m_text, "ai": m_ai}})
                if kind == "couplet":
                    section_couplets += 1
                    total_bayts += 1
                    g_bayts += 1

            secs = p.get("sections") or []
            metre = clean_text((secs[0].get("ganjoorMetre") or {}).get("rhythm", "")) if secs else ""
            if not metre:
                metre = DEFAULT_METRES[gnum]
            ps_text, ps_ai = clean_summary(p.get("poemSummary", ""))
            if ps_text:
                if ps_ai:
                    ai_ps += 1
                else:
                    human_ps += 1

            title = clean_text(p.get("title", f"بخش {sidx}"))
            full_url = p.get("fullUrl") or f"/nezami/5ganj/{gslug}/sh{sidx}"
            url = f"https://ganjoor.net{full_url}" if full_url.startswith("/") else full_url

            sec_obj = {
                "g": gnum,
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

            first_a = bayts[0]["l"][0] if bayts else ""
            first_b = bayts[0]["l"][1] if bayts else ""
            index_entries.append({
                "g": gnum,
                "n": sidx,
                "title": title,
                "first": first_a,
                "second": first_b,
                "bayts": section_couplets,
            })
            total_sections += 1

        for c_idx, bucket in chunk_buckets.items():
            c_path = os.path.join(CHUNKS_DIR, f"g{gnum}-c{c_idx}.json")
            with open(c_path, "w", encoding="utf-8") as cf:
                json.dump(bucket, cf, ensure_ascii=False, separators=(",", ":"))

        books_meta.append({
            "num": gnum,
            "slug": gslug,
            "title": gtitle,
            "subtitle": BOOK_SUBTITLES[gnum],
            "metre": DEFAULT_METRES[gnum],
            "sections": len(poems),
            "bayts": g_bayts,
            "chunks": len(chunk_buckets),
        })

    with open(os.path.join(OUT_DIR, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index_entries, f, ensure_ascii=False, separators=(",", ":"))

    with open(os.path.join(OUT_DIR, "books.json"), "w", encoding="utf-8") as f:
        json.dump(books_meta, f, ensure_ascii=False, indent=2)

    meta = {
        "source": "ganjoor.net API (nezami/5ganj)",
        "books": len(books_meta),
        "sections": total_sections,
        "bayts": total_bayts,
        "headings": total_headings,
        "coupletMeanings": human_bayts + ai_bayts,
        "humanCoupletMeanings": human_bayts,
        "aiCoupletMeanings": ai_bayts,
        "poemSummaries": human_ps + ai_ps,
        "humanPoemSummaries": human_ps,
        "aiPoemSummaries": ai_ps,
    }
    with open(os.path.join(OUT_DIR, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print("EXTRACTED KHAMSEH:", json.dumps(meta, ensure_ascii=False))
    print("EMPTY_B:", empty_b)
    for bm in books_meta:
        print(f"  Ganj {bm['num']} ({bm['title']}): {bm['sections']} sections, {bm['bayts']} bayts, {bm['chunks']} chunks")

if __name__ == "__main__":
    main()
