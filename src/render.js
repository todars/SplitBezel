
function accent8(){return doc.theme==='gold'?'#d6bf89':'#90bdca'}
function baseInk8(n){
 if(n.color)return n.color;
 if(n.type==='timer')return '#4ec7f1';
 return ['pad','log','pb','wr','holder'].includes(n.type)?accent8():'#eeeeee'
}
function content(e,n,r){
 const type=n.type;
 if(type==='game'){
  locate(e,L.game);
  if(imageURL){let img=make(e,'img');img.src=imageURL;img.style.cssText='width:100%;height:100%;object-fit:contain'}else{e.append($('scene').content.cloneNode(true));e.querySelector('text:last-child').textContent=(preview||output?'':'X '+L.game.x+', Y '+L.game.y+' / ')+L.game.w+' × '+L.game.h}
  captureHint8(e);
 }else if(type==='splits'){
  table7(e,n,r,null,run?Number($('position').value)-1:4);
 }else{
  let t=n.children?(!n.children.length&&id&&!preview?n.name:''):type==='text'?expand5(n,values(run)):values(run)[type]||'';
  e.textContent=t;e.style.fontSize=(n.font||Math.max(1,Math.min(({timer:54,seg:33,title:24,pad:35,log:42})[type]||19,r.h*.78,r.w/(.56*t.length+1))))+'px';
  e.style.color=baseInk8(n);
  if(['timer','seg'].includes(type)){e.style.justifyContent='end';e.style.paddingRight='6px'}
 }
}
