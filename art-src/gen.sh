#!/bin/bash
# Usage: gen.sh <name> <prompt-file> [reference images...]
# Runs one built-in Codex image generation and keeps the result as lossless raw/<name>.webp
set -eo pipefail
name="$1"; pf="$2"; shift 2
here="$(cd "$(dirname "$0")" && pwd)"
output="$here/raw/$name"
# The references go out as PNG, which every version of Codex reads.
refs=$(mktemp -d) || exit 1; trap 'rm -rf "$refs"' EXIT
args=()
for i in "$@"; do
  ref="$refs/${#args[@]}.png"
  magick "$i" "$ref"
  args+=(-i "$(cygpath -m "$ref")")
done
marker="$refs/marker"; touch "$marker"
{ echo "Use the built-in image_gen tool exactly once to create the image described below. Attached images are references or edit targets as described. Do not run shell commands, do not write or move files, do not make variants. After the tool call reply with the word done."; echo; cat "$pf"; } |
 codex exec -s read-only --skip-git-repo-check -c model_reasoning_effort=low -C "$here" "${args[@]}" - > "$output.log" 2>&1
session=$(grep -a -m1 -oE 'session id: [0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\b' "$output.log" | cut -d' ' -f3) || { echo "$name FAILED: no session ID"; exit 1; }
out=$(find ~/.codex/generated_images -name '*.png' -newer "$marker" -path "*$session*" -print -quit)
if [ -z "$out" ]; then echo "$name FAILED"; tail -15 "$output.log"; exit 1; fi
magick "$out" -define webp:lossless=true -define webp:exact=true "$output.webp"
echo "$name ok $(magick identify -format '%wx%h %[channels]' "$output.webp")"
