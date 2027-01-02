#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[guardpatrol-ke] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[guardpatrol-ke] Verification passed."
