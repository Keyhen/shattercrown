function gem(d,value){
 const n=d==='K'?10:d;
 const points=Array.from({length:n},(_,j)=>{
  const a=(2*j+1)*Math.PI/n;
  return [50+48*Math.sin(a),50-48*Math.cos(a)].join(',');
 }).join(' ');
 const size=d===4?59:d===6?59:63;
 return '<svg class="gem" viewBox="0 0 100 100"><polygon points="'+points+'" fill="#241810" stroke="currentColor"/><polygon transform="translate(4 4) scale(.92)" points="'+points+'" fill="#100d0b" stroke="currentColor" stroke-width=".6"/><image href="assets/gear/'+g.gear+'-'+d+'.webp" x="'+(50-size/2)+'" y="'+(50-size/2)+'" width="'+size+'" height="'+size+'"/>'+(value?'<circle cx="50" cy="50" r="21" fill="#140c09"/><text x="50" y="59">'+value+'</text>':'')+'</svg>';
}
function renderArmory(){
$('#armory').innerHTML='<h2>'+htmlText('noun.armory')+'</h2><div>'+[...weapons,'K'].map((d,i)=>{
  const trapped=g.guards.some(v=>v.trap.includes(d)),value=g.used[d]||g.frenzy[d];
  const range=d==='K'?tr('state.special'):tr('board.range',{sides:d});
  const weapon=tr('weapon.'+d);
  return `<button data-die="${d}" title="${htmlText('board.weapon',{weapon,range})}" style="color:${d==='K'?'#ffd578':g.gear?'#a2d6e4':'#d5a56c'}" class="${selected===d?'selected':''}" ${free(g,d)&&!g.pending?'':'disabled'}>${gem(d,value)}<span>${escapeText(weapon)}</span><b>${trapped?htmlText('state.held'):d==='K'&&!g.king?htmlText('state.spent'):escapeText(range)}</b></button>`;
 }).join('')+'</div>';
}
