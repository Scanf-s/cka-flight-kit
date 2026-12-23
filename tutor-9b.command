#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:/Applications/Ollama.app/Contents/Resources:$PATH"
if ! command -v ollama >/dev/null; then
  echo '온라인에서 ./try-9b.command --setup 을 먼저 실행하세요.'; exit 1
fi
exec python3 -B bin/tutor9.py
