#!/bin/bash
set -euo pipefail
mkdir -p images/posts
base64 -d _b64tmp/wokyis-g3s-hero.b64 > images/posts/2026-11-29-wokyis-g3s.jpg
# sanity
python3 - <<'PY'
import os
p='images/posts/2026-11-29-wokyis-g3s.jpg'
assert os.path.getsize(p) > 10000, os.path.getsize(p)
print('decoded', os.path.getsize(p), 'bytes')
PY
