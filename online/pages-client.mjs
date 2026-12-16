import { readFileSync, writeFileSync } from 'node:fs';
const check = process.argv.includes('--check');
function replace(path, changes) {
  let text = readFileSync(path, 'utf8');
  for (const [source, target] of changes) {
    if (text.indexOf(source) < 0 || text.indexOf(source) !== text.lastIndexOf(source)) {
      throw new Error('Expected exactly one match in '+path+': '+source);
    }
    text = text.replace(source,target);
  }
  if (!check) writeFileSync(path,text);
}
replace('src/client/main.ts', [
  ['let inviteBase = `${location.origin}/?party=`;', 
   'let inviteBase = new URL(`${import.meta.env.BASE_URL}?party=`, location.origin).href;'],
  ['if (m.invite) inviteBase = m.invite;', 
   'if (m.invite && m.invite !== "/?party=") inviteBase = m.invite;'],
]);
replace('src/client/net.ts', [[
  'initData: tg?.initData || undefined,',
  'initData: import.meta.env.VITE_GAME_GUEST_ONLY === "1" ? undefined : (tg?.initData || undefined),'
]]);
console.log(check ? 'Patch inputs verified' : 'Pages invitation fix and guest-only relay protection applied');
