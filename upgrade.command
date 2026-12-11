#!/bin/sh
set -eu
PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
export PATH
exec node "$(dirname "$0")/skin/upgrade.mjs" "$@"
