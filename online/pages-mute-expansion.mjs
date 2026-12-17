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
  [/^import \{ CaptureCadence \} from "\.\/capture-cadence";\n/gm, ''],
  [/^    this\.expansionSound\(now\);\n/gm, ''],
  [/^  private readonly captureCadence = new CaptureCadence\(\);\n\n  private expansionSound\(now: number\): void \{\n[\s\S]*?^  \}\n\n/gm, ''],
  [/^          if \(m\.key === "land_order_expand"\) sfx\("expand"\);\n/gm, ''],
  [/^      if \(owner === 0\) sfx\("expand"\);\n/gm, ''],
], text => !text.includes('expansionSound') && !text.includes('sfx("expand")') && !text.includes('sfx("capture-04b")'));
edit('sound.ts', [
  [/^  \| "expand"\n/gm, ''],
  [/^  \| "capture-04b"\n/gm, ''],
  [/^  expand: \[[^\n]*\n/gm, ''],
  [/^  "capture-04b": \[[^\n]*\n/gm, ''],
  [/expand: "capture", /g, ''],
  [/, "capture-04b": "capture"/g, ''],
  [/"capture-04b", "capture-seal"/g, '"capture-seal"'],
], text => !text.includes('"capture-04b"') && !text.includes('expand: "capture"'));
const game = readFileSync(join(root, 'src/client/game.ts'), 'utf8');
if (!game.includes('sfx("capture-seal")') || game.includes('sfx("expand")') || game.includes('sfx("capture-04b")'))
  throw new Error('Territory sound smoke check failed');
console.log('Muted land expansion and progress; full country capture chime preserved.');
