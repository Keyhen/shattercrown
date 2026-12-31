// Wounds from this battle still count here. Regeneration happens at spawn.
function recoveryOptions(g) {
  if (!g.wip || !rules.experiments.violentRecovery) return [];
  const choices = [];
  for (const thrall of g.field) {
    if (thrall.dead || !thrall.angry || !thrall.hits) continue;
    const target = thrall.n - thrall.hits;
    for (const d of thrall.dice) {
      if (weapons.includes(d) && d >= target) {
        choices.push({ id: thrall.id, d, target });
      }
    }
  }
  return choices;
}

function recover(g, index, roller = roll) {
  if (g.phase !== 'recover') return;
  const option = g.options[index];
  if (index !== -1 && !option) return;
  if (option) {
    const thrall = g.field.find(x => x.id === option.id);
    const result = roller(g, option.d);
    if (result >= option.target) {
      thrall.dead = true;
      discard(g, thrall);
    } else {
      const cost = Math.min(g.hp, rules.recoveryPenalty);
      g.hp -= cost;
      g.loss += cost;
    }
    note(g,thrall.dead?'recovered':'failed',{
      die:option.d,roll:result,target:option.target,cost:rules.recoveryPenalty
    });
  }
  g.options = [];
  if (!g.hp) g.phase = 'dying';
  else nextBattle(g);
}
