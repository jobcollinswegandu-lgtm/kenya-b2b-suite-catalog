#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[wasterecycle-ke] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[wasterecycle-ke] Verification passed."
