#!/bin/bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
source "$ROOT/bin/local-env"
connect
echo "Connected to k3d-cka-flight. Checking existing caches without pulling."
exec "$ROOT/verify-offline.command"
