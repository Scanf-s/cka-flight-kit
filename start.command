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
    echo 'AI 튜터 없이 시작합니다. 설치 상태는 ./try-9b.command 로 확인하세요.'
  fi
elif [[ "${1:-}" != "--no-ai" ]]; then
  echo 'AI 튜터 준비가 필요합니다. 온라인에서 ./try-9b.command --setup 을 실행하세요.'
fi
if [[ -n "$marker" ]]; then rm -f "$marker"; marker=""; fi
open "$ROOT/index.html" || echo "브라우저에서 $ROOT/index.html 을 열어 주세요."
if [[ -s "$ROOT/runtime/kubeconfig.yaml" ]]; then
  echo '이 실습 셸에서 exit를 입력하면 이번에 시작한 튜터도 종료됩니다.'
  "$ROOT/flight-shell.command"
elif [[ -n "$pid" ]]; then
  echo '실습 클러스터에 연결하려면 다른 탭에서 ./connect.command 를 실행하세요. 튜터 종료는 Ctrl+C입니다.'
  wait "$pid" || true
else
  echo '기존 클러스터에 연결하려면 ./connect.command 를 실행하세요.'
fi
