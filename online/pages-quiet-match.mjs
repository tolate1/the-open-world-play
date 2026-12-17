import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? '.';
function change(path, adjustments) {
  const full = join(root, path);
  const old = readFileSync(full, 'utf8');
  const newline = old.includes('\r\n') ? '\r\n' : '\n';
  let text = old.replaceAll('\r\n', '\n');
  for (const [from,to] of adjustments) {
    if (!text.includes(from) || text.indexOf(from) !== text.lastIndexOf(from))
      throw new Error('Quiet match baseline unexpected: ' + path + ' / ' + from.trim());
    text = text.replace(from,to);
  }
  writeFileSync(full, text.replaceAll('\n', newline));
}

// Mute only the feedback for a land attack order, an accepted alliance, or an
// incoming conventional attack. Keep game rules, banners and vibrations unchanged.
change('src/client/game.ts', [
  ['          sfx(m.key === "land_order_expand" ? "expand" : "attack");','          if (m.key === "land_order_expand") sfx("expand");'],
  ['        sfx("raid");\n',''],
  ['        allied_with: "allied",\n',''],
  ['      sfx(owner === 0 ? "expand" : "attack");','      if (owner === 0) sfx("expand");'],
]);
change('src/client/sound.ts', [
  ['  | "attack"\n',''], ['  | "allied"\n',''], ['  | "grab"\n  | "raid";','  | "grab";'],
  ['  attack: [0.376, 0.08, 70, 3],\n',''],
  ['attack: "shots", ', ''],
  ['  allied: [0.468, 0, 600, 1],\n',''],
  ['  raid: [0.372, 0, 1500, 1],\n',''],
  ['"artillery-dry", "victory", "siren", "raid"]','"artillery-dry", "victory", "siren"]']
]);
console.log('Muted attack orders, accepted alliances, and conventional attack alerts');
