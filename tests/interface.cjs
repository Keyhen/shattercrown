// Exercise the actual dialog actions with a stub view, not image or markup snapshots.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname,'..');
const context = vm.createContext({
  assert, popup:{close(){}}, paint(){}, selected:null,
  modal(title,body){context.dialog = body;},
  dialog:''
});
const page = fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,file] of page.matchAll(/<script src="([^"]+)"/g)){
  if(!file.startsWith('engine/') && !file.startsWith('locales/') &&
     !['config/rules.js','ui/language.js','ui/messages.js','ui/dialogs.js'].includes(file)) continue;
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
}
vm.runInContext(`
  modal = (title,body)=>{dialog=body};
  rules.experiments.violentRecovery = true;
  for (const command of ['skip','r0']) {
    globalThis.g = createGame(true,1);
    g.field[0].n = 10;
    g.frenzy = {4:2,6:2};
    attack(g,4,'f0');
    attack(g,6,'f0');
    endBattle(g);
    phaseDialog();
    assert.ok(dialog.includes(htmlText('recovery.option',{race:raceName(g.field[0].race),die:6,max:10,target:6})));
    assert.ok(dialog.includes('data-menu="'+command+'"'));
    menu(command);
    assert.equal(g.turn,2);
    assert.equal(g.phase,'attack');
  }
  g = createGame(true,1);
  g.phase='dying';
  g.court[0].dead=g.court[1].dead=true;
  phaseDialog();
  assert.ok(dialog.includes(htmlText('fatal.blocked')) && !dialog.includes('data-menu="t'));
  assert.ok(dialog.includes('data-menu="fall"'));
  g.guards[0].dead=true;
  phaseDialog();
  assert.ok(dialog.includes('data-menu="t2"'));
`,context);
console.log('Recovery labels, both actions and Fatal Strike availability passed.');
