#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[carwashdetailing-ke] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[carwashdetailing-ke] Verification passed."
