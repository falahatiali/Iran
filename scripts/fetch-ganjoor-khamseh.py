#!/usr/bin/env python3
"""Fetch all 6 parts (5 Ganj, 378 sections) of Nezami Ganjavi's Khamseh from Ganjoor API.

Caches raw JSON to /tmp/nezami-khamseh-raw.json for scripts/extract-ganjoor-khamseh.py.
"""
import concurrent.futures
import json
import sys
import time
import urllib.request

BOOKS = [
    (1, 117, "makhzanolasrar", "مخزن‌الاسرار"),
    (2, 112, "khosro-shirin", "خسرو و شیرین"),
    (3, 113, "leyli-majnoon", "لیلی و مجنون"),
    (4, 114, "7peykar", "هفت‌پیکر"),
    (5, 115, "sharafname", "شرف‌نامه (اسکندرنامه ۱)"),
    (6, 116, "kheradname", "خردنامه (اسکندرنامه ۲)"),
]

HEADERS = {"User-Agent": "iiraan.com-library-builder/1.0"}

def fetch_json(url, retries=4):
    last_err = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=25) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as e:
            last_err = e
            time.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"Failed {url}: {last_err}")

def fetch_poem(pid):
    url = (
        f"https://api.ganjoor.net/api/ganjoor/poem/{pid}"
        "?catInfo=false&catPoems=false&rhymes=false&recitations=false"
        "&images=false&songs=false&comments=false&verseDetails=true"
        "&navigation=false&relatedpoems=false"
    )
    return fetch_json(url)

def main():
    out = {"books": []}
    total = 0
    for num, cat_id, slug, title in BOOKS:
        cat_data = fetch_json(f"https://api.ganjoor.net/api/ganjoor/cat/{cat_id}?poems=true")
        poems_meta = cat_data["cat"]["poems"]
        pids = [p["id"] for p in poems_meta]
        print(f"Book {num} ({title}): fetching {len(pids)} poems...", flush=True)
        poems = [None] * len(pids)
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
            futs = {ex.submit(fetch_poem, pid): i for i, pid in enumerate(pids)}
            done = 0
            for fut in concurrent.futures.as_completed(futs):
                idx = futs[fut]
                poems[idx] = fut.result()
                done += 1
                if done % 30 == 0 or done == len(pids):
                    print(f"  {slug}: {done}/{len(pids)}", flush=True)
        total += len(poems)
        out["books"].append({
            "num": num,
            "catId": cat_id,
            "slug": slug,
            "title": title,
            "poems": poems,
        })
    with open("/tmp/nezami-khamseh-raw.json", "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False)
    print(f"DONE: {len(out['books'])} books, {total} poems saved to /tmp/nezami-khamseh-raw.json", flush=True)

if __name__ == "__main__":
    main()
