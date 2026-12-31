// Independent copy check. No artwork, browser, or fixed English sentences.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const context = vm.createContext({});
for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
  if(!file.startsWith('locales/') && !['ui/language.js','ui/messages.js'].includes(file))continue;
  const source = read(file);
  if(file.startsWith('locales/')){
    const keys = [...source.matchAll(/^\s*"([^"]+)":/gm)].map(m=>m[1]);
    assert.equal(new Set(keys).size,keys.length,'Duplicate key in '+file);
  }
  vm.runInContext(source,context,{filename:file});
}
const tables = vm.runInContext('locales',context);
const tokens = text => [...new Set(text.match(/\{\w+\}/g)||[])].sort();
for(const [code,table] of Object.entries(tables)){
  context.setLanguage(code);
  for(const [key,source] of Object.entries(tables.en)){
    const label = code+': '+key;
    assert.ok(table[key]?.trim(), 'Missing '+label);
    assert.deepEqual(tokens(table[key]),tokens(source),label);
    assert.doesNotMatch(table[key].replace(/\{\w+\}/g,''),/[{}]/,label);
  }
  assert.doesNotMatch(context.rulebook(),/\[rules\./);
  for(const count of [0,1,2,5,11])assert.ok(context.counted('deck',count).includes(String(count)));
  const event = {event:'wound',data:{weapon:4,roll:2,enemy:{kind:'f',race:'elf',max:10},left:8}};
  const log = context.logMessage(JSON.parse(JSON.stringify(event)));
  assert.doesNotMatch(log,/[{}\[\]]/);
  assert.equal(context.logMessage('Legacy'),'Legacy');
  console.log(code+': '+Object.keys(table).length+' entries checked');
}
context.setLanguage('unknown');
assert.equal(context.tr('hint.start'),tables.en['hint.start']);
tables.test = {language:'Test'};
context.setLanguage('test');
assert.equal(context.tr('hint.start'),tables.en['hint.start']);
