#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[vetagrovet-ke] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[vetagrovet-ke] Verification passed."
