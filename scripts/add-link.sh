#!/usr/bin/env bash
# Append a link to data/links.json.
# Usage: scripts/add-link.sh ID "Title" URL CATEGORY "Short note" ["Status chip"]
#   URL may be "" for a Coming soon placeholder. Status examples: Live, Preview,
#   "Awaiting owner approval", "Per due diligence", "Coming soon".
set -euo pipefail
cd "$(dirname "$0")/.."
[ $# -ge 4 ] || { sed -n '2,6p' "$0"; exit 1; }
python3 - "$1" "$2" "$3" "$4" "${5:-}" "${6:-}" <<'PY'
import json, sys, datetime
id_, title, url, cat, note, status = sys.argv[1:7]
p = "data/links.json"
d = json.load(open(p))
if any(l["id"] == id_ for l in d["links"]):
    sys.exit(f"id already exists: {id_}")
cats = {c["id"] for c in d["categories"]}
if cat not in cats:
    sys.exit(f"unknown category '{cat}'. Known: {', '.join(sorted(cats))}")
if any(k in url.lower() for k in ("token=", "access_token", "ghp_", "github_pat_")):
    sys.exit("refusing: URL looks like it contains a token")
d["links"].append({"id": id_, "title": title, "url": url, "category": cat,
                   "note": note, "status": status,
                   "added": datetime.date.today().isoformat()})
d["updated"] = datetime.date.today().isoformat()
json.dump(d, open(p, "w"), indent=2, ensure_ascii=False)
open(p, "a").write("\n")
print(f"added {id_} to {cat}")
PY
