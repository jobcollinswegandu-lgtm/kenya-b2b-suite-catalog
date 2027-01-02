#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[bakerymill-ke] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[bakerymill-ke] Verification passed."
