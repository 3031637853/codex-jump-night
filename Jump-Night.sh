#!/bin/sh
set -eu
exec sh "$(dirname -- "$0")/Jump-Night.command" "$@"
