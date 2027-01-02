#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[garageauto-ke] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[garageauto-ke] Verification passed."
