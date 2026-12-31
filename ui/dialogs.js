function modal(title,body,force=false){
 const close=force?'':'<button class="close" data-menu="close" aria-label="'+htmlText('verb.close')+'">×</button>';
 popup.innerHTML=close+'<h2>'+htmlText(title)+'</h2>'+body;
 if(!popup.open)popup.showModal();
}
function action(id,key,args){
 return '<button class="choice" data-menu="'+id+'">'+htmlText(key,args)+'</button>';
}
function paragraph(key,args){return '<p>'+htmlText(key,args)+'</p>'}
function phaseDialog(){
 const p=g.phase;
 if(p==='recover'){
   const choices=g.options.map((option,index)=>{
     const enemy=g.field.find(x=>x.id===option.id);
     return action('r'+index,'recovery.option',{
       die:option.d,race:raceName(enemy.race),max:enemy.n,target:option.target
     });
   });
   return modal('noun.violent',paragraph('recovery.help',{cost:rules.recoveryPenalty})+
     choices.join('')+action('skip','recovery.skip'),true);
 }
 if(p==='dying'){
   const targets=living(g).filter(x=>!guarded(g,x.i));
   const accept=action('fall','fatal.accept');
   if(!targets.length)return modal('title.defeat',paragraph('fatal.blocked')+accept,true);
   const strikes=targets.map(x=>action(x.id,'fatal.strike',{enemy:cardName(identity(x))}));
   return modal('noun.fatal',paragraph('fatal.help')+strikes.join('')+accept,true);
 }
 const ending=paragraph('end.'+p,{hp:g.hp,result:logMessage(g.history[0][1])});
 modal('title.'+p,ending+action('again','end.again')+action('reset','end.options')+logHTML(),true);
}
function logHTML(){
 return '<ol>'+g.history.map(([turn,event])=>
   '<li><b>'+turn+'</b> '+escapeText(logMessage(event))+'</li>').join('')+'</ol>';
}
function menu(k){
 if(k==='rules')return modal('nav.rules',rulebook());
 if(k==='log')return modal('nav.log',logHTML());
 if(k==='deck')return modal('noun.spawn','<p>'+escapeText(counted('deck',g.deck.length))+'</p>');
 if(k==='grave'){
   const cards=g.grave.map(x=>htmlText('card.grave',{race:raceName(x.race),max:x.n}));
   return modal('noun.grave','<p>'+(cards.join(' · ')||htmlText('grave.empty'))+'</p>');
 }
 if(k==='reset')return modal('nav.reset',paragraph('new.help')+
   '<label><input type="checkbox" id="wip" '+(g.wip?'checked':'')+'> '+htmlText('new.playtest')+'</label>'+
   '<p><label><input type="checkbox" id="steel" '+(g.gear?'checked':'')+'> '+htmlText('new.gear')+'</label></p>'+
   action('new','new.start')+action('close','verb.cancel'));
 if(k==='rage'){
   const cost=frenzyCost(g);
   return modal('noun.frenzy',paragraph('rage.help',{cost})+
     action('pay','rage.pay',{cost})+action('close','verb.cancel'));
 }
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
