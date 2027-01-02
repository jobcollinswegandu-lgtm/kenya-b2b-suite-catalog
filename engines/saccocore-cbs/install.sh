#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[saccocore-cbs] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[saccocore-cbs] Verification passed."
