let g=newRun(),selected=null,drag=null;
const key='shattercrown-v3',popup=$('dialog');
try {
  const saved = localStorage.getItem(key) || localStorage.getItem('shattercrown-v2-'+art.backgrounds.length);
  if (saved) {
    g = JSON.parse(saved);
    revealVanguards(g);
    if (g.phase === 'recover') {
      g.options = recoveryOptions(g);
      if (!g.options.length) nextBattle(g);
    } else if (g.phase === 'attack') {
      for (const x of g.field) if (x.angry && !x.dead) x.hits = 0;
    }
  }
} catch { g = newRun(); }
try { setLanguage(localStorage.getItem(languageKey)); } catch {}
translateBoard();
document.addEventListener('change',e=>{
 if(e.target.id!=='language')return;
 setLanguage(e.target.value,true);
 translateBoard();
 paint();
 menu('rules');
 $('#language').focus();
});
function target(id){
 const x=all(g).find(t=>t.id===id);
 if(!g.pending){
  if(x?.dead)return paint(tr('hint.dead'));
  if(x && selected && !canSlayEnraged(g,x,selected))
    return paint(tr('hint.weak',{hp:hp(x)}));
  if(x&&!ready(g,x)){
   if(id[0]==='v')return paint(vanguardHint(Number(id[1])));
   return paint(guarded(g,x.i)?g.guards[x.i-2].show?tr('hint.guard'):vanguardHint(x.i):tr('hint.gate'));
  }
  if(!selected)return paint(id[0]==='c'?tr('hint.cleave'):tr('hint.armory'));
 }
 const old=g.used[selected],d=selected;
 attack(g,selected,id);selected=null;paint();
 if(d&&!old&&g.used[d])showRoll(d,x?.dead);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {die,target:id,menu:k}=b.dataset;
 if(k)menu(k);
 if(die){const d=Number(die)||die;selected=selected===d?null:d;paint()}
 if(id)target(id);
});
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-die]:enabled');if(!b||e.button!==0)return;
 drag={b,x:e.clientX,y:e.clientY,d:Number(b.dataset.die)||'K'};
});
document.addEventListener('pointermove',e=>{
 if(!drag)return;
 const {x,y,b,d}=drag;
 if(!drag.ghost&&Math.hypot(e.clientX-x,e.clientY-y)>6){
  drag.ghost=b.querySelector('svg').cloneNode(true);drag.ghost.classList.add('ghost');
  drag.ghost.style.color=b.style.color;document.body.append(drag.ghost);
  selected=d;paint();
 }
 if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}
});
document.addEventListener('pointerup',e=>{
 if(drag?.ghost){
  drag.ghost.remove();
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-target]');
  if(b)target(b.dataset.target);else{selected=null;paint()}
 }
 drag=null;
});
document.addEventListener('pointercancel',()=>{drag?.ghost?.remove();drag=null});
popup.oncancel=e=>{if(g.phase!=='attack'){e.preventDefault();phaseDialog()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.open){selected=null;paint()}});
window.render_game_to_text=()=>JSON.stringify({...g,deck:g.deck.length,selected});
window.advanceTime=()=>{};
paint();
