const $=s=>document.querySelector(s);
const icons={
 rules:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 log:'M5 4H21Q23 4 22 9H18M20 4Q18 4 18 7V19Q18 22 15 22H5Q2 22 2 17H13Q13 22 16 22M5 17V4M9 9H14M9 13H14',
 reset:'M3 11A9 9 0 1 1 6 19M3 4V11H10',
 heart:'M12 21L3 12C-3 4 7 0 12 6C17 0 27 4 21 12Z',
 sword:'M3 21L8 16M4 12L12 20M7 15L18 3L22 2L21 7L9 17Z',
 cross:'M3 21L8 16M4 12L12 20M7 15L18 3L22 2L21 7L9 17ZM21 21L16 16M20 12L12 20M15 13L22 20M10 9L6 3L2 2L3 7L8 12',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
 skull:'M7 21V17C-3 12 3 2 12 2S27 12 17 17V21ZM7 11L10 12L8 14ZM17 11L14 12L16 14ZM10 19V21M14 19V21',
 crown:'M3 6L8 11L12 3L16 11L21 6L19 17H5ZM6 20H18',
 drop:'M12 2C10 7 5 11 5 15A7 7 0 1 0 19 15C19 11 14 7 12 2Z'
};
function icon(k){return '<svg viewBox="0 0 24 24" class="'+k+'" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
for(const b of document.querySelectorAll('nav button'))b.innerHTML=icon(b.dataset.menu)+'<span>'+b.title+'</span>';
let g=createGame(),selected=null,drag=null;
const key='shattercrown-v2-'+art.backgrounds.length,popup=$('dialog');
try{const save=localStorage.getItem(key);if(save)g=JSON.parse(save)}catch{}
const labels=['Dagger','Warhammer','Hand axe','Maul','Greataxe','Kingslayer'];
function gem(d,value){
 const n=d==='K'?10:d;
 const points=Array.from({length:n},(_,j)=>{
  const a=(2*j+1)*Math.PI/n;
  return [50+48*Math.sin(a),50-48*Math.cos(a)].join(',');
 }).join(' ');
 const size=d===4?59:d===6?59:63;
 return '<svg class="gem" viewBox="0 0 100 100"><polygon points="'+points+'" fill="#241810" stroke="currentColor"/><polygon transform="translate(4 4) scale(.92)" points="'+points+'" fill="#100d0b" stroke="currentColor" stroke-width=".6"/><image href="assets/gear/'+g.gear+'-'+d+'.webp" x="'+(50-size/2)+'" y="'+(50-size/2)+'" width="'+size+'" height="'+size+'"/>'+(value?'<circle cx="50" cy="50" r="21" fill="#140c09"/><text x="50" y="59">'+value+'</text>':'')+'</svg>';
}
function surface(x){
 const layer='<div class="plate"><div class="portrait"></div></div>';
 return layer+(x.race==='elf'?layer:'');
}
function vanguardHint(i){
 return i===2?'Both the Elf and the Dwarf must fall. Reveal after damage.':'Slay the Human. Reveal after damage.';
}
function guardView(v,i){
 if(!v||v.dead)return '';
 const back='<button type="button" class="card veiled '+v.race+'" data-target="'+v.id+'" aria-label="Face-down '+v.race+' Vanguard" title="'+vanguardHint(i)+'">'+surface(v)+'<span class="seal">?</span></button>';
 return '<div class="guard">'+(v.show?card(v):back)+'</div>';
}
function card(x){
 const t=!x.n,v=x.id[0]==='v',valid=g.pending?g.pending.ids.includes(x.id):ready(g,x);
 const src=t?art.court[x.i][x.rank]:x.src;
 return `<button data-target="${x.id}" aria-label="${nameOf(x)} ${x.dead?'slain':hp(x)-x.hits+' HP'}" class="card ${x.race} ${x.dead?'dead':''} ${x.angry?'angry':''} ${valid&&(selected||g.pending)?'valid':''}" style="--art:url(${src})">
 ${surface(x)}
 <div class="caption">${x.dead?'Slain':v?'Vanguard':x.angry?'Enraged':''}
 ${x.dead?'':`<div class="stats">${t?icon('sword')+' '+power[x.rank]+' <em>/</em> ':''}${icon('heart')} ${hp(x)-x.hits}</div>`}</div>
 </button>`;
}
function pile(grave){
 const n=grave?g.grave.length:g.deck.length;
 return `<button class="pile ${grave?'grave':''}" data-menu="${grave?'grave':'deck'}"><div>${icon(grave?'skull':'crown')}</div><span>${grave?'Graveyard':'Spawn'} <b>${n}</b></span></button>`;
}
function paint(message){
 try{localStorage.setItem(key,JSON.stringify(g))}catch{}
 document.body.style.setProperty('--scene',"url('"+g.environment+"')");
 $('#battle').innerHTML='Battle '+String(g.turn).padStart(2,'0');
 $('#court').innerHTML=g.court.map((x,i)=>{
  const v=g.guards[i-2];
  return '<div class="slot'+(v&&!v.dead?' protected':'')+'">'+(v?.trap.length?'<div class="trap">Held: '+v.trap.map(d=>'d'+d).join(' ')+'</div>':'')+card(x)+guardView(v,i)+'</div>';
 }).join('');
 $('#field').innerHTML=pile(false)+g.field.map((x,i)=>'<div class="slot">'+card(x)+(pair(g,i)&&!g.pending&&selected!=='K'?`<button class="cleave" data-target="c${i}" title="Cleave both Thralls" aria-label="Cleave pair ${i+1}">${icon('cross')}</button>`:'')+'</div>').join('')+pile(true);
 $('#life').innerHTML=`<div>${icon('heart')} <strong>${g.hp}</strong> / 12 HP</div><div class="meter">${Array.from({length:12},(_,i)=>'<i class="'+(i<g.hp?'full':'')+'"></i>').join('')}</div><small>${icon('crown')} ${4-living(g).length} / 4 Tyrants slain</small>`;
 $('#armory').innerHTML='<h2>Armory</h2><div>'+[...weapons,'K'].map((d,i)=>{
  const trapped=g.guards.some(v=>v.trap.includes(d)),value=g.used[d]||g.frenzy[d];
  const range=i===5?'Special':'1–'+d;
  return `<button data-die="${d}" title="${labels[i]} · ${range}" style="color:${i===5?'#ffd578':g.gear?'#a2d6e4':'#d5a56c'}" class="${selected===d?'selected':''}" ${free(g,d)&&!g.pending?'':'disabled'}>${gem(d,value)}<span>${labels[i]}</span><b>${trapped?'Held':i===5&&!g.king?'Spent':range}</b></button>`;
 }).join('')+'</div>';
 $('#actions').innerHTML=`<button data-menu="rage" ${canRage(g)?'':'disabled'}>${icon('drop')} Blood Frenzy <small>−${living(g).length} HP</small></button><button class="gold" data-menu="end" ${g.pending?'disabled':''}>End Battle ${icon('cross')}</button>`;
 const tip=selected?'Choose a highlighted target for '+(selected==='K'?'the Kingslayer.':'d'+selected+'.'):g.history.length===1?'Drag a weapon onto a Thrall, or select a die and then a target.':g.history[0][1];
 const spent=![...weapons,'K'].some(d=>free(g,d));
 $('#status').textContent=g.pending?'Cleave rolled '+g.pending.r+'. Choose a highlighted Thrall.':message||(tip+(spent?' End battle to continue.':''));
 if(g.phase!=='attack')phaseDialog();
}
function modal(title,body,force=false){
 popup.innerHTML=(force?'':'<button class="close" data-menu="close" aria-label="Close">×</button>')+(title?'<h2>'+title+'</h2>':'')+body;
 if(!popup.open)popup.showModal();
}
function action(id,label){return '<button class="choice" data-menu="'+id+'">'+label+'</button>'}
function phaseDialog(){
 const p=g.phase;
 if(p==='recover')return modal('Violent Retrieval','<p>You lost '+g.loss+' HP. Reroll one die to match the newly enraged Thrall exactly. A miss costs 1 more HP.</p>'+g.options.map((o,i)=>action('r'+i,'Roll d'+o.d+' against '+nameOf(g.field.find(x=>x.id===o.id)))).join('')+action('skip','Recover normally'),true);
 if(p==='dying')return modal('Fatal Strike','<p>Your wounds are mortal. Throw your available weapons and HP die at one exposed Tyrant as a final act of defiance.</p>'+living(g).filter(x=>!guarded(g,x.i)).map(x=>action(x.id,'Strike '+nameOf(x))).join('')+action('fall','Accept defeat'),true);
 modal({victory:'The court has fallen',defeat:'The champion falls',fallen:'The court endures',sacrifice:'No one remains'}[p],'<p>'+({victory:'All four Tyrants are slain. You survived with '+g.hp+' HP.',defeat:'The corruption survives another day.',fallen:'The champion dies. '+g.history[0][1],sacrifice:g.history[0][1]+' The last Tyrant and the champion fall together. Was it victory?'}[p])+'</p>'+action('again','Play again')+action('reset','New game options')+logHTML(),true);
}
function logHTML(){return '<ol>'+g.history.map(([t,s])=>'<li><b>'+t+'</b> '+s+'</li>').join('')+'</ol>'}
function menu(k){
 if(k==='rules')return modal('',$('#rules').innerHTML);
 if(k==='log')return modal('Battle log',logHTML());
 if(k==='deck')return modal('Spawn','<p>'+g.deck.length+' cards remain. Empty Thrall slots refill automatically at the start of battle.</p>');
 if(k==='grave')return modal('Graveyard','<p>'+(g.grave.map(x=>x.race+' '+x.n).join(' · ')||'No cards discarded yet.')+'</p>');
 if(k==='reset')return modal('New game','<p>Replace this run with a freshly shuffled deck.</p><label><input type="checkbox" id="wip" '+(g.wip?'checked':'')+'> Playtest rules: Embedded weapons and Violent Retrieval</label><p><label><input type="checkbox" id="steel" '+(g.gear?'checked':'')+'> Silver and blue weapon set</label></p>'+action('new','Start new game')+action('close','Cancel'));
 if(k==='rage')return modal('Blood Frenzy','<p>Spend '+living(g).length+' HP to roll every available weapon now. Choose where to use each result. Guarded Tyrants count toward the cost.</p>'+action('pay','Spend '+living(g).length+' HP')+action('close','Cancel'));
 popup.close();
 if(k==='close'){if(g.phase!=='attack')phaseDialog();return}
 if(k==='new'||k==='again'){
  const gear=k==='new'?Number($('#steel').checked):g.gear;
  g=createGame(k==='new'?$('#wip').checked:g.wip);g.gear=gear;
 }
 if(k==='pay')rage(g);
 if(k==='end')endBattle(g);
 if(k==='skip'||/^r[0-9]/.test(k))recover(g,Number(k.slice(1)));
 if(k==='fall'||/^t[0-3]/.test(k))fatal(g,k==='fall'?null:k);
 selected=null;paint();
}
function target(id){
 const x=all(g).find(t=>t.id===id);
 if(!g.pending){
  if(x?.dead)return paint('Already slain.');
  if(x&&!ready(g,x)){
   if(id[0]==='v')return paint(vanguardHint(Number(id[1])));
   return paint(guarded(g,x.i)?g.guards[x.i-2].show?'Slay the Vanguard first.':vanguardHint(x.i):'Damage all three Thralls this battle to reach the court.');
  }
  if(!selected)return paint(id[0]==='c'?'Cleave: select a weapon, then these swords to attack both Thralls.':'Select a weapon from the Armory first.');
 }
 const old=g.used[selected],d=selected;
 attack(g,selected,id);selected=null;paint();
 if(d&&!old&&g.used[d]&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.querySelector('[data-die="'+d+'"] .gem').animate([{transform:'rotate(-90deg) scale(1.4)'},{transform:'none'}],{duration:260});
 }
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
