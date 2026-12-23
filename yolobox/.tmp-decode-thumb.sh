#!/bin/bash
set -euo pipefail
base64 -d yolobox/.tmp-thumb.b64 > yolobox/thumbnail.jpg
python3 - <<'PY'
import hashlib
from pathlib import Path
data = Path("yolobox/thumbnail.jpg").read_bytes()
assert data[:3] == b"\xff\xd8\xff", data[:3]
h = hashlib.sha256(data).hexdigest()
assert h == "9873eda1efb195a2d66d2d38e46d6bc8ffaff9b5b290157a64edccf66c88ed3f", h
assert len(data) == 444128, len(data)
print("decoded", len(data), h)
PY
mv yolobox/.tmp-slots.json yolobox/slots.json
python3 - <<'PY'
import json
from pathlib import Path
s = json.loads(Path("yolobox/slots.json").read_text())
assert s["thumbnail"] == {"file": "thumbnail.jpg", "v": "9873eda1efb1"}, s["thumbnail"]
assert set(s) == {"thumbnail","bugzap","support","gear","news","demo","lower-third"}
print("slots ok", s["thumbnail"])
PY
