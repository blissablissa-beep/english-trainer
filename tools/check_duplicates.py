#!/usr/bin/env python3
"""Check English Trainer headwords for duplicates without reading every card.

Usage:
    python3 tools/check_duplicates.py "climate change" algorithm
    python3 tools/check_duplicates.py            # duplicates within the deck

Normalization ignores underscores, hyphens, spaces, case and trailing
punctuation, so bring_up / bring-up / "bring up" are the same headword.
Homographs split by part of speech (close adjective vs verb) are allowed.
Exit code 1 when a candidate already exists or a duplicate is found.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def normalize(value):
    text = str(value or "").lower().replace("\u2019", "'")
    text = re.sub(r"[_-]+", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return re.sub(r"[.!?]+$", "", text)


def card_files():
    app = (ROOT / "app.js").read_text(encoding="utf-8")
    match = re.search(r"CARD_FILES = \[(.*?)\]", app, re.S)
    return re.findall(r'"\./([^"]+)"', match.group(1))


def load_cards():
    cards = []
    for name in card_files():
        cards.extend(json.loads((ROOT / name).read_text(encoding="utf-8")))
    return cards


def main(argv):
    cards = load_cards()
    by_headword = {}
    for card in cards:
        by_headword.setdefault(normalize(card.get("word")), []).append(card)

    problems = 0
    candidates = argv[1:]
    if candidates:
        for candidate in candidates:
            hits = by_headword.get(normalize(candidate), [])
            if hits:
                problems += 1
                for card in hits:
                    print(f"EXISTS  {candidate!r} -> {card['word']} "
                          f"(id={card['id']}, sid={card['sid']})")
            else:
                print(f"new     {candidate!r}")
    else:
        for key, group in sorted(by_headword.items()):
            if len(group) < 2:
                continue
            poses = {normalize(c.get("grammar", {}).get("pos", ""))
                     for c in group}
            if len(poses) == len(group) and "" not in poses:
                continue  # homographs split by part of speech
            problems += 1
            print(f"DUPLICATE {key!r}: " + ", ".join(
                f"{c['id']} ({c['sid']})" for c in group))
        if not problems:
            print(f"OK: {len(cards)} cards, no duplicate headwords.")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
