#!/bin/bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
source "$ROOT/bin/local-env"
guard
case "${1:-new}" in
  new)
    M="cka-mock-$(date +%s)-$RANDOM"
    kubectl create namespace "$M"
    echo "Created $M. No previous namespace will be reset."
    kubectl -n "$M" create -f labs/mock-start.yaml
    printf '%s\n' "$M" > runtime/mock-ns
    ;;
  resume)
    M="$(cat runtime/mock-ns)"
    [[ "$M" =~ ^cka-mock-[0-9]+-[0-9]+$ ]] || die "Invalid mock namespace."
    kubectl get namespace "$M";;
  *) die "Usage: ./mock.command [new|resume]";;
esac
export M
echo "Start the timer in the site. Resume with ./mock.command resume"
exec /bin/bash --init-file "$ROOT/bin/mock-bashrc" -i
