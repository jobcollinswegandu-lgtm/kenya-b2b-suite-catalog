#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[solarpaygo-ke] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[solarpaygo-ke] Verification passed."
