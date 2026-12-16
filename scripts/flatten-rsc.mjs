// The static export writes segment prefetch files as folders (__next.!KGVuKQ/__PAGE__.txt), but the
// client requests a dotted name (__next.!KGVuKQ.__PAGE__.txt). Add the dotted copies so static hosts serve them.
// shortcut: works around next 16.4 export output, remove once `next build` writes the dotted names itself.
import {copyFileSync, existsSync, readdirSync} from 'node:fs';
import {join, relative, sep} from 'node:path';

const root = process.argv[2] ?? 'out';
if (!existsSync(root)) process.exit(0); // Netlify builds without static export.

const files = dir => readdirSync(dir, {withFileTypes:true}).flatMap(e => e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]);
let added = 0;
(function walk(dir) {
  for (const entry of readdirSync(dir, {withFileTypes:true})) {
    if (!entry.isDirectory()) continue;
    const path = join(dir, entry.name);
    if (!entry.name.startsWith('__next.')) { walk(path); continue; }
    for (const file of files(path)) {
      const target = join(dir, entry.name + '.' + relative(path, file).split(sep).join('.'));
      if (!existsSync(target)) { copyFileSync(file, target); added++; }
    }
  }
})(root);
console.log('flatten-rsc: added ' + added + ' prefetch files');
