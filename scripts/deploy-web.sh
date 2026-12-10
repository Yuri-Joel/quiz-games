#!/usr/bin/env bash
# Build the web app and publish it to the cPanel Node app (labs.suezacademy.ao).
# Usage: scripts/deploy-web.sh   (needs the "suez" host in ~/.ssh/config)
set -euo pipefail

API_URL="${NEXT_PUBLIC_API_URL:-https://apilabs.suezacademy.ao}"
REMOTE="${DEPLOY_HOST:-suez}"
APP_DIR="${DEPLOY_DIR:-apps/kamba-web}"

cd "$(dirname "$0")/../apps/web"
rm -rf .next
NEXT_PUBLIC_API_URL="$API_URL" npx next build

out=.next/standalone
cp -R .next/static "$out/apps/web/.next/static"
[ -d public ] && cp -R public "$out/apps/web/public"

# CloudLinux's node wrapper does not resolve pnpm's hidden store, so expose
# every package in the root node_modules as well.
store="$out/node_modules/.pnpm/node_modules"
for pkg in "$store"/* "$store"/@*/*; do
  [[ "$(basename "$pkg")" == @* && "$pkg" != "$store"/@*/* ]] && continue
  name="${pkg#"$store"/}"
  target="$out/node_modules/$name"
  [ -e "$target" ] && continue
  mkdir -p "$(dirname "$target")"
  rel=$([[ "$name" == @*/* ]] && echo "../.pnpm/node_modules/$name" || echo ".pnpm/node_modules/$name")
  ln -s "$rel" "$target"
done

cat > "$out/app.cjs" <<'JS'
process.env.HOSTNAME = "127.0.0.1";
process.env.NODE_ENV = "production";
require("./apps/web/server.js");
JS

rsync -az --delete --exclude tmp/ --exclude public/ --exclude stderr.log "$out/" "$REMOTE:$APP_DIR/"
ssh "$REMOTE" "mkdir -p $APP_DIR/tmp && touch $APP_DIR/tmp/restart.txt"
echo "Published to $REMOTE:$APP_DIR"
