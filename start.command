#!/bin/bash
# The shell owns the optional local tutor. Never pull a model at startup.
set -eu
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"
umask 077
export PATH="/opt/homebrew/bin:/usr/local/bin:/Applications/Ollama.app/Contents/Resources:$PATH"
mkdir -p runtime
pid=''
marker=''
cleanup(){
  trap - EXIT HUP TERM
  if [[ -n "$pid" ]]; then
    if jobs -pr | grep -qx "$pid"; then kill -TERM "$pid" 2>/dev/null || true; fi
    wait "$pid" 2>/dev/null || true
  fi
  [[ -z "$marker" ]] || rm -f "$marker"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 0' HUP TERM
if [[ "${1:-}" != "--no-ai" ]] && command -v ollama >/dev/null && command -v python3 >/dev/null; then
  marker="$(mktemp "$ROOT/runtime/boot.XXXXXXXX")"
  python3 -B bin/bridge.py "$marker" "$$" </dev/null &
  pid=$!
  for ((i=0;i<240;i++)); do
    if [[ -s "$marker" ]] || ! kill -0 "$pid" 2>/dev/null; then break; fi
    sleep 0.1
  done
  if [[ -s "$marker" && "$(cat "$marker")" == shared ]]; then
    wait "$pid" || true
    pid=''
  elif [[ ! -s "$marker" ]]; then
    if jobs -pr | grep -qx "$pid"; then kill -TERM "$pid" 2>/dev/null || true; fi
    wait "$pid" 2>/dev/null || true
    pid=''
    echo 'Starting without the AI tutor. Check setup with ./try-9b.command.'
  fi
elif [[ "${1:-}" != "--no-ai" ]]; then
  echo 'AI tutor setup is required. Run ./try-9b.command --setup while online.'
fi
if [[ -n "$marker" ]]; then rm -f "$marker"; marker=""; fi
open "$ROOT/index.html" || echo "Open $ROOT/index.html in your browser."
if [[ -s "$ROOT/runtime/kubeconfig.yaml" ]]; then
  echo 'Type exit in this lab shell to also stop the tutor started by this run.'
  "$ROOT/flight-shell.command"
elif [[ -n "$pid" ]]; then
  echo 'Run ./connect.command in another tab to connect to your lab cluster. Press Ctrl+C to stop the tutor.'
  wait "$pid" || true
else
  echo 'Run ./connect.command to connect to your existing cluster.'
fi
