#!/bin/bash
set -euo pipefail
cat _b64tmp/part* | base64 -d > _b64tmp/images.tar
tar -xf _b64tmp/images.tar
python3 - <<'PY'
import os
expected = [
    'images/posts/2026-11-29-wokyis-g3s.jpg',
    'images/posts/2026-11-29-wokyis-g3s/box-front.jpg',
    'images/posts/2026-11-29-wokyis-g3s/manual.jpg',
    'images/posts/2026-11-29-wokyis-g3s/tools.jpg',
    'images/posts/2026-11-29-wokyis-g3s/unboxing.jpg',
    'images/posts/2026-11-29-wokyis-g3s/empty-stand.jpg',
    'images/posts/2026-11-29-wokyis-g3s/shell-detail.jpg',
    'images/posts/2026-11-29-wokyis-g3s/screw-install.jpg',
    'images/posts/2026-11-29-wokyis-g3s/side-cover.jpg',
    'images/posts/2026-11-29-wokyis-g3s/seating-mini.jpg',
    'images/posts/2026-11-29-wokyis-g3s/power-button.jpg',
    'images/posts/2026-11-29-wokyis-g3s/bottom-vents.jpg',
    'images/posts/2026-11-29-wokyis-g3s/finished-rear.jpg',
]
for p in expected:
    n = os.path.getsize(p)
    assert n > 10000, (p, n)
    print('decoded', p, n)
PY
