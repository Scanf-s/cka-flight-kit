#!/bin/bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
source "$ROOT/bin/local-env"
guard
echo 'CKA local shell • k3d-cka-flight • alias k=kubectl • open index.html • exit to leave'
exec /bin/bash --init-file "$ROOT/bin/flight-bashrc" -i
