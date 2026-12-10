#!/bin/sh
set -eu
cdpath=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
export PATH
if ! command -v node >/dev/null 2>&1; then
  echo '请先安装 Node.js 22.4 或更新版本。如果使用 nvm，请从已加载 Node.js 的终端启动。' >&2
  exit 1
fi
exec node "$cdpath/skin/launch.mjs" "$@"
