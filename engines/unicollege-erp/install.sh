#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[unicollege-erp] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[unicollege-erp] Verification passed."
