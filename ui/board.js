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
function surface(x){
 const layer='<div class="plate"><div class="portrait"></div></div>';
 return layer+(x.race==='elf'?layer:'');
}
function vanguardHint(i){
 return i===2?'Slay the Dwarf to reveal this Vanguard immediately.':'Slay the Human to reveal this Vanguard immediately.';
}
function guardView(v,i){
 if(!v||v.dead)return '';
 const back='<button type="button" class="card veiled '+v.race+'" data-target="'+v.id+'" aria-label="Face-down '+v.race+' Vanguard" title="'+vanguardHint(i)+'">'+surface(v)+'<span class="seal">?</span></button>';
 return '<div class="guard">'+(v.show?card(v):back)+'</div>';
}
function card(x){
 const t=!x.n,v=x.id[0]==='v',valid=g.pending?g.pending.ids.includes(x.id):ready(g,x,selected);
 const src=t?art.court[x.i]?.[x.rank]:x.src;
 return `<button data-target="${x.id}" aria-label="${nameOf(x)} ${x.dead?'slain':hp(x)-x.hits+' HP'}" class="card ${x.race} ${x.dead?'dead':''} ${x.angry?'angry':''} ${valid&&(selected||g.pending)?'valid':''}" style="--art:${artURL(src)}">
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
 document.body.style.setProperty('--scene',artURL(g.environment));
 $('#battle').innerHTML='Battle '+String(g.turn).padStart(2,'0');
 $('#court').innerHTML=g.court.map((x,i)=>{
  const v=g.guards[i-2];
  return '<div class="slot'+(v&&!v.dead?' protected':'')+'">'+(v?.trap.length?'<div class="trap">Held: '+v.trap.map(d=>'d'+d).join(' ')+'</div>':'')+card(x)+guardView(v,i)+'</div>';
 }).join('');
 $('#field').innerHTML=pile(false)+g.field.map((x,i)=>'<div class="slot">'+card(x)+(pair(g,i)&&!g.pending&&selected!=='K'?`<button class="cleave" data-target="c${i}" title="Cleave both Thralls" aria-label="Cleave pair ${i+1}">${icon('cross')}</button>`:'')+'</div>').join('')+pile(true);
 $('#life').innerHTML=`<div>${icon('heart')} <strong>${g.hp}</strong> / ${rules.startingHP} HP</div><div class="meter">${Array.from({length:rules.startingHP},(_,i)=>'<i class="'+(i<g.hp?'full':'')+'"></i>').join('')}</div><small>${icon('crown')} ${4-living(g).length} / 4 Tyrants slain</small>`;
 renderArmory();
 $('#actions').innerHTML=`<button data-menu="rage" ${canRage(g)?'':'disabled'}>${icon('drop')} Blood Frenzy <small>−${frenzyCost(g)} HP</small></button><button class="gold" data-menu="end" ${g.pending?'disabled':''}>End Battle ${icon('cross')}</button>`;
 const tip=selected?'Choose a highlighted target for '+(selected==='K'?'the Kingslayer.':'d'+selected+'.'):g.history.length===1?'Drag a weapon onto a Thrall, or select a die and then a target.':g.history[0][1];
 const spent=![...weapons,'K'].some(d=>free(g,d));
 $('#status').textContent=g.pending?'Cleave rolled '+g.pending.r+'. Choose a highlighted Thrall.':message||(tip+(spent?' End battle to continue.':''));
 if(g.phase!=='attack')phaseDialog();
}
