function raceName(race) {
  return tr(race === 'Thrall' ? 'noun.thrall' : 'race.'+race);
}
function dieName(sides) {
  return sides==='K' ? tr('weapon.K') : tr('die.label',{sides});
}
function cardName({kind,race,max,rank}) {
  const key = kind==='t' ? 'card.tyrant' : kind==='v' ? 'card.vanguard' : 'card.thrall';
  return tr(key,{race:raceName(race),max,rank:rank==null?'':tr('rank.'+rank)});
}
function logMessage(entry) {
  if (typeof entry === 'string') return entry; // Existing saves have literal English logs.
  const args = {...entry.data};
  for (const name of ['enemy','first','second']) {
    if (args[name]) args[name] = cardName(args[name]);
  }
  if (args.weapon) args.weapon = dieName(args.weapon);
  if (args.dice) args.dice = args.dice.map(dieName).join(', ');
  // Saved battles from before the single-d12 rule still show their original rolls.
  if (args.rolls) {
    args.rolls = args.rolls.join(' + ');
    return tr(entry.event==='fatalKill'?'log.legacyKill':'log.legacyMiss',args);
  }
  if (args.race) args.race = raceName(args.race);
  return tr('log.'+entry.event,args);
}

function rulebook() {
  const sections = [
    'intro','attackHeading','attack','cleave','king','frenzy','endHeading',
    'thralls','tyrants','ranks','guards','classic','testHeading','embedded',
    'recovery','example','fatalHeading','fatal'
  ];
  const options = Object.entries(locales).map(([code,table]) =>
    '<option value="'+escapeText(code)+'" '+(language===code?'selected':'')+'>'+
    escapeText(table.language)+'</option>').join('');
  const picker = '<label>'+htmlText('nav.language')+' <select id="language">'+options+'</select></label>';
  return picker + sections.map(id=>{
    const tag = id.endsWith('Heading') ? 'h3' : 'p';
    const body = htmlText('rules.'+id).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replaceAll('\n','<br>');
    return '<'+tag+'>'+body+'</'+tag+'>';
  }).join('');
}
