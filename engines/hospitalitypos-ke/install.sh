#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[hospitalitypos-ke] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[hospitalitypos-ke] Verification passed."
