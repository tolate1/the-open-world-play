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
      throw new Error('Building feedback input unexpected: ' + path + ' / ' + from.trim());
    text = text.replace(from,to);
  }
  writeFileSync(full, text.replaceAll('\n', newline));
}

change('src/client/game.ts', [
  ['        if (f.owner === this.s.me) sfx("build", 0.8);','        if (f.owner === this.s.me) sfx("build-pop");'],
  ['      entry.btn.dataset.quickItem = id;', '      entry.btn.dataset.quickItem = id;\n      if (b && b.kind !== "warship") entry.btn.dataset.buildFeedback = "";'],
  ['name?: string; f: () => void; cls?: string; reason?: string; price?: number;', 'name?: string; f: () => void; cls?: string; reason?: string; price?: number; buildFeedback?: boolean;'],
  ['          name: t("s_" + b2.kind),','          name: t("s_" + b2.kind),\n          buildFeedback: b2.kind !== "warship",'],
  ['        updateReason(it.reason);','        if (it.buildFeedback) button.dataset.buildFeedback = "";\n        updateReason(it.reason);'],
  ['      menu.append(btn);','      if (it.buildFeedback) btn.dataset.buildFeedback = "";\n      menu.append(btn);'],
]);
change('src/client/sound.ts', [
  ['  | "build"\n','  | "build"\n  | "build-pop"\n'],
  ['  build: [0.367, 0.06, 80, 2],','  build: [0.367, 0.06, 80, 2],\n  "build-pop": [0.44, 0, 100, 2],'],
]);
const cssPath = join(root, 'src/client/match-hud-zones.css');
const css = readFileSync(cssPath, 'utf8');
if (css.includes('Building card hover feedback')) throw new Error('Building card feedback already applied');
writeFileSync(cssPath, css + `
/* Building card hover feedback: icon motion, stable hit target. */
@media (hover: hover) and (pointer: fine) {
  :root .game :is(button[data-build-feedback], .scard button) {
    transition: background-color 140ms ease-out, border-color 140ms ease-out, box-shadow 140ms ease-out;
  }
  :root .game :is(button[data-build-feedback], .scard button) > :is(.icon, .ico) {
    transition: translate 140ms ease-out, scale 140ms ease-out, filter 140ms ease-out;
  }
  :root .game :is(button[data-build-feedback], .scard button):not(:disabled, [aria-disabled="true"]):hover {
    outline: 1px solid color-mix(in srgb, var(--match-glass-ink, var(--text)) 74%, transparent);
    outline-offset: -2px;
    background: color-mix(in srgb, var(--match-glass-ink, var(--text)) 19%, var(--glass-sel));
    box-shadow: inset 0 1px 0 color-mix(in srgb, var(--match-glass-ink, var(--text)) 38%, transparent);
  }
  :root .game :is(button[data-build-feedback], .scard button):not(:disabled, [aria-disabled="true"]):hover > :is(.icon, .ico) {
    translate: 0 -3px;
    scale: 1.12;
    filter: brightness(1.14);
  }
}
:root .game button[data-build-feedback]:focus-visible {
  outline: 2px solid var(--match-glass-ink, var(--text));
  outline-offset: -2px;
}
@media (prefers-reduced-motion: reduce) {
  :root .game :is(button[data-build-feedback], .scard button),
  :root .game :is(button[data-build-feedback], .scard button) > :is(.icon, .ico) {
    transition-duration: 0ms !important;
  }
  :root .game :is(button[data-build-feedback], .scard button):hover > :is(.icon, .ico) {
    translate: none !important;
    scale: none !important;
  }
}
`);
change('public/sfx/MATCH-SOUND-CREDITS.md', [
  ['| warship |', '| build | Короткий матовый поп №3 (pop2, audition trim and gain) · EZduzziteh | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Pop sounds](https://opengameart.org/content/pop-sounds-0) |\n| warship |'],
]);
const buildPop = 'SUQzBAAAAAAAbVREUkMAAAAGAAADMjAyNABUWFhYAAAAGAAAA1NvZnR3YXJlAExhdmY1OS4xNi4xMDAAVElUMgAAAA8AAANSZWNvcmRpbmcgKDIpAFRTU0UAAAAOAAADTGF2ZjYxLjcuMTAzAAAAAAAAAAAAAAD/+1AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABYaW5nAAAADwAAAAQAAAdVAI6Ojo6Ojo6Ojo6Ojo6Ojo6Ojo6Ojo6OjsDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDq6urq6urq6urq6urq6urq6urq6urq6urq/////////////////////////////////wAAAABMYXZjNjEuMTkAAAAAAAAAAAAAAAAkAsMAAAAAAAAHVe+kZ/QAAAAAAAAAAAAAAAAAAAAA//vQZAAAAPAAS20AAAgAAA/woAABJzYjP7ntAIAAAD/DAAAAIKJ2kRSwYACwfPiAo4Tny4ISgYKHJOD/Lv5f//4YABAYEQcDTcjZkEYaDYMEUF0waQUzAAAzCgOhlFBvmASFIYHoAoQBeYcYBJjEhpmKMKKZyUiZgEAAIrmD+CmYBYAxspciGrMHssdDNYISFGRZmzTJXpcStP5PVWY4Yk65lZ9yHmGNMSGaS4ubKAceT3M4GgftI1930UW9d58XdJsC/pOIgKpJ+7L8HLh+U2akFv9ajl2kj8Pyq3dht+5bD+U9DELdmglVNHWBONbjM1A1vXKlj4frQ5DM5TPtRvVGdymhhiIOLLJ2LPtOxe5Yz7+6enxp/qynWdL9LS3J6bpY3bmu1n2i2WNvPuEohzlv/p+4d53KUSLG8+2UnpLtJWpa9WrSxmDJbDN6zMXbVJS0nef///f/////////////H8t/v/7/81//////////2nmfq1Zql3cz5ToNQgAJyT1AlDAs4WiICh5GZTYoAEC0pwoFgwXBwoChcySZOCQQEWw4aADAFD8vokkbS5hs6i08s5U5D3Z42Hcaq29kqHYUOqm59c2JFIvJZsxCaQUWl0tNKf8837LZFcNfxx3Hzzc/dXErNY2Ku4i46nmpiv2Pri65ZExV1PzFfDb+uG1eyJc3jmz+vkAMbPE0BDohAMOv2taSgZ+MFVQJExk4REHC/bel+GioaJ3qqGlCatBTtbcxp0M1KOrEccrXbDxupKopLrNlGkg/E0b8BSX4EcGpdR14k8XMrwLKRg1ZpUGJe7ZzsxtUzFPqpXEfd2v675p2xLzjUaiU1fNlS91AneXhrNBL7SrLNFdXN36yjU8mTTFvyUgSkLuYNhEYYIdoRip1XfGc1Qh2IwWXm76tNsXVHRJBrEZyGZpjSDVWyUZMlAOimXOQ3Qlxq6OwpQjtIglkfjlu5Vjh1v2Vp4JRBPQmHsfSUHgRByYDsVUljlDa3nzRo5Yg2iobpcataTWC84H2ey8QJXps0kATFkVmySd+1nWRpI3/ayW7nrZGyeWU9ZDJP9zfzN+S/ptRZvOys4InLmwwdpS8soGwqVVuoRUNSP/7gGTjgPSJX09vbWAKAAAP8OAAARMpozvsGRegAAA/wAAABAIZ/rYwSDjsB4SFyCsaAoBBQMiRMGgq8wYWFlTATCFgSEVdaxZ2/rEZWkKQqgYDoqwTJSLNDJtCgbO0/FiIQmXkNv7t7N7DWnaik0SoUUSaMtgs2hUSZWcMBHxShqCHW+WvGBs1lZgzsx7NcKGFUqqo0PXJrF5fqqGFVBU41k7WsNCZ6k74dc0wWEZVAod9/oyADJNHAokBqiEQCsFnhwDGJrqTwYNIV/H+H9mpzJtxuiRmHLivNVrESJFVPOfgyTBVwTcHSNB4VATxEDT/W6DWR57DSxVaAEaFrDWrBwEMHEHVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//twZPKA9MZRznsMM+gAAA/wAAABEYU3K+0kcaAAAD/AAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7MGTqg/JgGMn7DzMYAAAP8AAAAQGkJRMAhGAgAAA/wAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==';
writeFileSync(join(root, 'public/sfx/build-pop.mp3'), Buffer.from(buildPop,'base64'));
console.log('Added approved build-pop sample and visible building hover');
