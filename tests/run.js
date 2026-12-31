const results = [];
let failures = 0;
for (const spec of cases) {
  try {
    // Test the behavior, not the currently selected playtest defaults.
    rules.experiments = {embeddedWeapons:true, violentRecovery:true};
    spec.run(createGame(true,42));
    results.push('PASS  '+spec.name);
  } catch (error) {
    failures++;
    results.push('FAIL  '+spec.name+'\n      '+error.message);
  }
}
const summary = (cases.length-failures)+' / '+cases.length+' passed';
if (typeof document !== 'undefined') {
  document.getElementById('report').textContent=summary+'\n\n'+results.join('\n');
} else {
  console.log(results.join('\n')+'\n'+summary);
  if (failures) process.exitCode=1;
}
