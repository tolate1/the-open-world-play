import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? '.';
function edit(filename, changes, alreadyUpdated) {
  const path = join(root, 'src/client', filename);
  const old = readFileSync(path, 'utf8');
  const newline = old.includes('\r\n') ? '\r\n' : '\n';
  let source = old.replaceAll('\r\n', '\n');
  if (alreadyUpdated(source)) return;
  for (const [pattern, replacement] of changes) {
    const matches = [...source.matchAll(pattern)];
    if (matches.length !== 1) throw new Error(`Expected one ${pattern} in ${filename}, got ${matches.length}`);
    source = source.replace(pattern, replacement);
  }
  writeFileSync(path, source.replaceAll('\n', newline));
}

edit('game.ts', [
  [/^          if \(m\.key === "land_order_expand"\) sfx\("expand"\);\n/gm, ''],
  [/^      if \(owner === 0\) sfx\("expand"\);\n/gm, ''],
], text => !text.includes('sfx("expand")'));
edit('sound.ts', [
  [/^  \| "expand"\n/gm, ''],
  [/^  expand: \[[^\n]*\n/gm, ''],
  [/expand: "capture", /g, ''],
], text => !text.includes('expand: "capture"'));
const game = readFileSync(join(root, 'src/client/game.ts'), 'utf8');
const sound = readFileSync(join(root, 'src/client/sound.ts'), 'utf8');
if (!game.includes('this.expansionSound(now);') || !game.includes('sfx("capture-04b"') || !sound.includes('"capture-04b"') || !game.includes('sfx("capture-seal")') || game.includes('sfx("expand")')) {
  throw new Error('Expected 04B during progress, country chime at completion, and no expansion order cue');
}
console.log('Muted land order cue only; original 04B progress and country capture chime preserved.');
