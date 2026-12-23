#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:/Applications/Ollama.app/Contents/Resources:$PATH"
if ! command -v ollama >/dev/null; then
  if [[ "${1:-}" != "--setup" ]]; then
    echo '온라인에서 ./try-9b.command --setup 을 먼저 실행하세요.'; exit 1
  fi
  HOMEBREW_NO_INSTALL_CLEANUP=1 brew install ollama
fi
exec python3 -B bin/try9.py "$@"
