#!/bin/bash
set -euo pipefail
cat _b64tmp/part* | base64 -d > /tmp/hawaii-retro-store-images.tar
tar xf /tmp/hawaii-retro-store-images.tar
rm -f /tmp/hawaii-retro-store-images.tar
