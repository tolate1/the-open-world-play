#!/usr/bin/env bash
# Extract the exact same AGPL source as the public browser edition.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
target="${1:-$root/.online-source}"
mkdir -p "$target"
target="$(cd "$target" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
(
  cd "$root/release"
  cat part-* > "$work/browser-release.tar.gz"
  cat ui-part-* > "$work/ui-update.tar.gz"
  cd "$work"
  sha256sum --check "$root/release/SHA256SUMS"
  sha256sum --check "$root/release/UI-SHA256SUMS"
)
tar -xOf "$work/browser-release.tar.gz" ./source.tar.gz > "$work/source.tar.gz" ||
  tar -xOf "$work/browser-release.tar.gz" source.tar.gz > "$work/source.tar.gz"
mkdir "$work/update"
tar -xzf "$work/source.tar.gz" -C "$target"
tar -xzf "$work/ui-update.tar.gz" -C "$work/update"
cp -a "$work/update/source/." "$target/"
