#!/bin/sh
# sh dev/release.sh "what changed"   merge, format, build, test, commit, push, then list what the Claude copy needs
# sh dev/release.sh done             after the Claude copy is updated: remember this version as its latest
set -e
cd "$(dirname "$0")/.."
if [ "$1" = done ]; then
  git tag -f claude-copy >/dev/null; git push -qf origin refs/tags/claude-copy; echo "Claude copy is at $(git log -1 --format=%h)"; exit
fi
[ -n "$1" ] || { echo 'Say what changed: sh dev/release.sh "..."'; exit 1; }
[ "$(git branch --show-current)" = main ] || { echo "Not on main"; exit 1; }
git add -A; git diff --cached --quiet || git commit -qm "$1"
git fetch -q origin main:refs/remotes/origin/main; git fetch -qf origin 'refs/tags/claude-copy:refs/tags/claude-copy' 2>/dev/null || true
if ! git merge -q --no-edit origin/main >/dev/null 2>&1; then
  # built files are made again below, so only a clash in anything else needs a person
  left=$(git diff --name-only --diff-filter=U | grep -vE '^(js/|index\.html$|sw\.js$)' || true)
  [ -z "$left" ] || { echo "Fix these by hand, then run this again:"; echo "$left"; exit 1; }
  git diff --name-only --diff-filter=U | xargs -r git checkout --ours --
fi
(cd dev && npm run -s format >/dev/null && npm run -s check)
if git diff origin/main -- . ':!dev/release.sh' | grep '^+' | grep -nE '/home/[a-z]+/|u_[A-Za-z0-9]{8}'; then echo "Private paths or ids above: take them out"; exit 1; fi
git add -A; git diff --cached --quiet && [ ! -f .git/MERGE_HEAD ] || git commit -qm "$1"
git push -q origin main
echo "Pushed $(git log -1 --format=%h)"
git diff --quiet claude-copy HEAD -- js index.html img 2>/dev/null && { echo "The Claude copy needs nothing"; exit; }
echo "For the Claude copy, publish these, then run: sh dev/release.sh done"
R=$(pwd)
{ for f in index.html art.js audio.js data.js engine.js fx.js ui.js; do echo "{\"as\":\"$f\",\"path\":\"$R/dev/out/claude/$f\"}"; done
  git diff --name-only --diff-filter=AM claude-copy HEAD -- img | while read -r f; do echo "{\"as\":\"$f\",\"path\":\"$R/$f\"}"; done; } | paste -sd, | sed 's/.*/[&]/'
