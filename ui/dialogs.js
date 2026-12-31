function modal(title,body,force=false){
 popup.innerHTML=(force?'':'<button class="close" data-menu="close" aria-label="Close">×</button>')+(title?'<h2>'+title+'</h2>':'')+body;
 if(!popup.open)popup.showModal();
}
function action(id,label){return '<button class="choice" data-menu="'+id+'">'+label+'</button>'}
function phaseDialog(){
 const p=g.phase;
 if (p === 'recover') {
   const choices = g.options.map((option, index) => {
     const enemy = g.field.find(x => x.id === option.id);
     const label = 'Roll d'+option.d+' vs '+enemy.race+' ('+enemy.n+' max HP) · '+option.target+'+ needed';
     return action('r'+index, label);
   });
   return modal('Violent Recovery',
     '<p>Choose one reroll before the Thralls heal. Meet or beat the remaining HP. A miss costs '+
     rules.recoveryPenalty+' HP.</p>'+choices.join('')+action('skip','Recover normally'), true);
 }
 if(p==='dying'){
   const targets=living(g).filter(x=>!guarded(g,x.i));
   if(!targets.length)return modal('The champion falls','<p>No Tyrant is exposed. The Vanguards protect the surviving court.</p>'+action('fall','Accept defeat'),true);
   return modal('Fatal Strike','<p>Your wounds are mortal. Throw your available weapons and HP die at one exposed Tyrant as a final act of defiance.</p>'+targets.map(x=>action(x.id,'Strike '+nameOf(x))).join('')+action('fall','Accept defeat'),true);
 }
 modal({victory:'The court has fallen',defeat:'The champion falls',fallen:'The court endures',sacrifice:'No one remains'}[p],'<p>'+({victory:'All four Tyrants are slain. You survived with '+g.hp+' HP.',defeat:'The corruption survives another day.',fallen:'The champion dies. '+g.history[0][1],sacrifice:g.history[0][1]+' The last Tyrant and the champion fall together. Was it victory?'}[p])+'</p>'+action('again','Play again')+action('reset','New game options')+logHTML(),true);
}
function logHTML(){return '<ol>'+g.history.map(([t,s])=>'<li><b>'+t+'</b> '+s+'</li>').join('')+'</ol>'}
function menu(k){
 if(k==='rules')return modal('',$('#rules').innerHTML);
 if(k==='log')return modal('Battle log',logHTML());
 if(k==='deck')return modal('Spawn','<p>'+g.deck.length+' cards remain. Empty Thrall slots refill automatically at the start of battle.</p>');
 if(k==='grave')return modal('Graveyard','<p>'+(g.grave.map(x=>x.race+' '+x.n).join(' · ')||'No cards discarded yet.')+'</p>');
 if(k==='reset')return modal('New game','<p>Replace this run with a freshly shuffled deck.</p><label><input type="checkbox" id="wip" '+(g.wip?'checked':'')+'> Playtest rules: Embedded weapons and Violent Recovery</label><p><label><input type="checkbox" id="steel" '+(g.gear?'checked':'')+'> Silver and blue weapon set</label></p>'+action('new','Start new game')+action('close','Cancel'));
 if(k==='rage')return modal('Blood Frenzy','<p>Spend '+frenzyCost(g)+' HP to roll every available weapon now. Choose where to use each result. Guarded Tyrants count toward the cost.</p>'+action('pay','Spend '+frenzyCost(g)+' HP')+action('close','Cancel'));
 popup.close();
 if(k==='close'){if(g.phase!=='attack')phaseDialog();return}
 if(k==='new'||k==='again'){
  const gear=k==='new'?Number($('#steel').checked):g.gear;
  g=newRun(k==='new'?$('#wip').checked:g.wip);g.gear=gear;
 }
 if(k==='pay')rage(g);
 if(k==='end'){endBattle(g);playCue('endBattle')}
 if(k==='skip')recover(g,-1);
 if(/^r[0-9]+$/.test(k))recover(g,Number(k.slice(1)));
 if(k==='fall'||/^t[0-3]/.test(k))fatal(g,k==='fall'?null:k);
 selected=null;paint();
}
