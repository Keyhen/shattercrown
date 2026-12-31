// Optional diagnostics, deliberately outside the rules test runner.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname,'..');
const catalog = vm.runInNewContext(fs.readFileSync(path.join(root,'config/artwork.js'),'utf8')+'\n;art');
const paths = [...catalog.backgrounds, ...catalog.court.flat(), ...catalog.pool.flat().map(x=>x.src)];
const unique = new Set(paths);
const missing = [...unique].filter(src=>!fs.existsSync(path.join(root,decodeURIComponent(src))));
console.log(unique.size+' distinct portraits and environments. '+missing.length+' missing paths.');
for (const src of missing) console.warn('Missing: '+src);
for (let value=2;value<=10;value++) {
  const count = new Set((catalog.pool[value]||[]).map(x=>x.src)).size;
  if (count<4) console.warn('Value '+value+': only '+count+' distinct pictures. Some may repeat.');
}
if (unique.size < paths.length) console.warn('Some paths are reused. This is fine if intentional.');
