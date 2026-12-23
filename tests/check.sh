#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
for f in *.command bin/local-env bin/*bashrc; do bash -n "$f"; done
for f in site/*.js; do node --check "$f"; done
node tests/test.cjs
node tests/panel.cjs
for f in tests/*.py; do python3 -B "$f"; done
