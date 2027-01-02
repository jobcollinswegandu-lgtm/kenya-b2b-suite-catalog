#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[coffeetea-factory] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[coffeetea-factory] Verification passed."
