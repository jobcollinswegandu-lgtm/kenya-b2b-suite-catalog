#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[estatehoa-ke] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[estatehoa-ke] Verification passed."
