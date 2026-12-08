#!/bin/zsh
# 构建并把 dist 发布到 GitHub Pages（gh-pages 分支）
set -euo pipefail
cd "$(dirname "$0")"

echo "▸ 构建生产版本…"
npm run build

ORIGIN="$(git remote get-url origin)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

cp -R dist/. "$TMP/"
git -C "$TMP" init -b gh-pages
git -C "$TMP" config user.name "沈娇妮"
git -C "$TMP" config user.email "1546206312@qq.com"
git -C "$TMP" add -A
git -C "$TMP" commit -m "Deploy: 沈娇妮全能小岛作品集"
git -C "$TMP" remote add origin "$ORIGIN"
git -C "$TMP" push -u origin gh-pages --force

echo "▸ 已发布：https://mf9ybv975f-sketch.github.io/portfolio-island/"
