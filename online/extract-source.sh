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
# Match patches contain both client and authoritative simulation source.
# Verify each overlay before unpacking it, in the same order as Pages.
for layer in match followup boarding; do
  checksum="online/pages-$layer.sha256"
  if [[ "$layer" == match ]]; then checksum="online/pages-match-assets.sha256"; fi
  (
    cd "$root"
    cat online/pages-"$layer"-part-* > "$work/pages-$layer.tar.gz"
    expected="$(awk '{print $1}' "$checksum")"
    printf '%s  %s\n' "$expected" "$work/pages-$layer.tar.gz" | sha256sum --check
  )
  tar -xzf "$work/pages-$layer.tar.gz" -C "$target"
done

node "$root/online/pages-quiet-match.mjs" "$target"
node "$root/online/pages-build-feedback.mjs" "$target"

node "$root/online/pages-mute-expansion.mjs" "$target"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-match-ui.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-patrol-v4.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-capture-flag.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-cargo-target-v5.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-naval-ui-audio.diff"
cat "$root"/online/pages-audio-polish-part-* > "$work/pages-audio-polish.tar.gz"
(cd "$work"; sed "s@online/@@" "$root/online/pages-audio-polish.sha256" | sha256sum --check)
tar -xzf "$work/pages-audio-polish.tar.gz" -C "$target"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-building-dock.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-building-touch.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-building-hover-c.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-ship-readability.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-ship-veterancy.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-rank-spacing.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-match-no-tooltip.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-rmb-iris-sheen.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-map-visual-size.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-fixed-map-art.diff"
cat "$root"/online/pages-finished-audio-part-* > "$work/pages-finished-audio.tar.gz"
(cd "$work"; sed "s@online/@@" "$root/online/pages-finished-audio.sha256" | sha256sum --check)
tar -xzf "$work/pages-finished-audio.tar.gz" -C "$target"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-finished-update.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-naval-tracer.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-map-label-layout.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-captured-cargo-visual.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-front-audio-spawn.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-restore-approved-warship-icon.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-mirv-presentation.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-mute-warship-shot.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-boat-audio-lab.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-lab-impact-scene.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-studio-playback.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-studio-loading-atlas.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-mirv-reference-vfx.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-mirv-native-parity.diff"
GIT_CEILING_DIRECTORIES="$(dirname "$target")" git -C "$target" apply --ignore-space-change "$root/online/pages-mirv-stock-green.diff"
cp -a "$root/online/sound-preview-update/." "$target/public/sound-preview/"

if [[ -d "$root/online/sound-studio" ]]; then
  mkdir -p "$target/public/sound-studio"
  cp -a "$root/online/sound-studio/." "$target/public/sound-studio/"
fi
