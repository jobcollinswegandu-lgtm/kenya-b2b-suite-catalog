#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[hospitalerp-afyamax] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[hospitalerp-afyamax] Verification passed."
