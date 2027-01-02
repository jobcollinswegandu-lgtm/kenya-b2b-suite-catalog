#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[printstudio-ke] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[printstudio-ke] Verification passed."
