#!/usr/bin/env bash
set -euo pipefail
if ! command -v cloudflared >/dev/null 2>&1; then
  curl -fsSL "https://github.com" -o /tmp/cloudflared
  chmod +x /tmp/cloudflared && sudo mv /tmp/cloudflared /usr/local/bin/cloudflared
fi
cloudflared tunnel --url http://127.0.0.1:4000
