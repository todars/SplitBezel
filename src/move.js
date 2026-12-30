
'use strict';
let moving=null,highlight=null;
function minimum3(p){
 const a=parts(p);
 return a.reduce((s,c)=>s+Math.max(c.mode==='fill'&&!c.hide?1:0,basis(c,p.dir)),2*p.pad+Math.max(0,a.length-1)*p.gap)
}
// Grow only the affected axis, stopping at the first independently placed group.
function fitDrop3(d,p,k=p.dir==='v'?'h':'w',need=minimum3(p)){
 const b=layout(d).boxes.get(p.id),extra=need-b[k];if(extra<=0)return;
 const why=p.name+' にあと '+extra+'px 必要です。';
 const boundary=lineage(d,p).find(t=>t.place!=='flow');
 check(boundary,why+'自動配置の台紙は拡張できません');
 check(!all(boundary).some(t=>t.type==='game'&&t.link),why+'映像連動を保護しています');
 check(!locked(d,p),why+'親がロック中です');
 check(need<=p.max,why+'最大寸法を超えます');
 if(p===boundary){
  check((k==='h'?b.y:b.x)+need<=(k==='h'?d.root.height||1080:d.root.width||1920),why+'キャンバス端を超えます');
  p[k]=need;return
 }
 const a=parent(d,p);
 if((a.dir==='v')===(k==='h')){
  p.size=need;p.mode='fixed';
  fitDrop3(d,a,k,minimum3(a))
 }else{
  const available=layout(d).boxes.get(a.id)[k]-2*a.pad,short=need-available;
  if(short>0){
   const fixed=parts(p).filter(c=>c.mode==='fixed'&&!c.lock&&c.size-short>=Math.max(1,c.min));
   const c=fixed.sort((x,y)=>y.size-x.size)[0],dim=k==='h'?'高さ':'幅';
   const hint=c?c.name+' の'+dim+'を'+(c.size-short)+'px以下にするか「残りを配分」に変更してください。':'固定した'+dim+'を縮めてください。';
   throw Error(p.name+' にあと '+short+'px 必要です。'+a.name+' は'+(a.dir==='v'?'縦':'横')+'並びのため'+dim+'を拡張できません。'+hint)
  }
  if(p.cross)p.cross=need
 }
 check(layout(d).boxes.get(p.id)[k]>=need,why+'上位グループの寸法を確認してください')
}
function wrapDrop3(d,p,t,n,dir,first,original,wasFree){
 const k=dir==='h'?'w':'h',a=original.get(t.id),b=original.get(n.id);
 const single=p!==d.root&&p.children.length===1;
 const room=original.get(p.id)[k]-2*p.pad-(single?p.gap:0);
 let left=a[k],right=b[k],short=left+right-room;
 const flexible=!t.cross,adjustNew=!wasFree&&!n.cross;
 if(short>0&&flexible){const cut=Math.min(short,Math.max(0,left-Math.max(1,t.min)));left-=cut;short-=cut}
 if(short>0&&adjustNew){const cut=Math.min(short,Math.max(0,right-Math.max(1,n.min)));right-=cut;short-=cut}
 check(short<=0,p.name+' にあと '+short+'px 必要です。固定した'+(dir==='h'?'幅':'高さ')+'を縮めてください');
 const children=first?[n,t]:[t,n];
 if(single){p.dir=dir;p.children=children}
 else{
  const g=group(dir==='h'?'横並び':'縦並び',dir,t.mode==='auto'?a[dir==='h'?'h':'w']:t.size,children,{mode:t.mode==='auto'?'fixed':t.mode,weight:t.weight,min:t.min,max:t.max});
  p.children[p.children.indexOf(t)]=g
 }
 for(const [c,size] of [[t,left],[n,right]]){
  check(size>=c.min&&size<=c.max,'並べた寸法が上下限を超えます');
  Object.assign(c,{mode:'fixed',size,cross:0})
 }
}
function relocate(d,source,target,side,trial=false){
 const n=find(d,source),t=find(d,target);
 check(n&&t&&n!==d.root&&!all(n).includes(t),'この階層には移動できません');
 check(!locked(d,n)&&!locked(d,t)&&visible(d,t),'ロックまたは非表示です');
 let old=parent(d,n),dest=side?parent(d,t):t;
 check(dest?.children&&(!side||t.place==='flow'),'自動配置の要素またはグループを選んでください');
 check(!locked(d,dest),'移動先がロック中です');
 const prior=layout(d),original=prior.boxes,before=original.get(n.id),wasFree=n.place!=='flow';
 check(before,'先に再表示してください');
 old.children.splice(old.children.indexOf(n),1);
 if(dest.freeInside){
  freeze3(n,before,layout(d).boxes.get(dest.id));dest.children.push(n);
  for(const x of lineage(d,n))fold.delete(x.id);return n.id
 }
 n.plane=plane3(n);delete n.fromFlow3;delete n.newFree3;
 n.place='flow';n.track=false;
 const sameAxis=!side||(['左','右'].includes(side)?'h':'v')===dest.dir;
 if(sameAxis)n.cross=0;
 if(wasFree&&sameAxis){
  n.size=dest.dir==='v'?before.h:before.w;n.mode='fixed';
  check(n.size>=n.min&&n.size<=n.max,'挿入寸法が範囲外です（'+n.min+'～'+n.max+'px）')
 }
 if(!side){
 dest.children.push(n);
 if(!wasFree&&dest.children.length===1&&dest.mode!=='auto')n.mode='fill';
 else if(dest.mode==='auto'&&n.mode==='fill')n.mode='fixed'
 }else{
 const dir=['左','右'].includes(side)?'h':'v',first=['上','左'].includes(side),i=dest.children.indexOf(t);
 if(dir===dest.dir)dest.children.splice(i+Number(!first),0,n);
 else wrapDrop3(d,dest,t,n,dir,first,original,wasFree)
 }
 fitDrop3(d,dest);
 const after=layout(d),boxes=after.boxes;
 if(wasFree&&prior.game&&all(d.root).some(t=>t.type==='game'&&t.link)){
  check(JSON.stringify(prior.game)===JSON.stringify(after.game),'映像の連動寸法が変わるため挿入できません')
 }
 for(let c of [n,t]){
 let r=boxes.get(c.id);check(r&&r.w&&r.h,'移動先の空きがありません')
 }
 if(!trial)for(let x of lineage(d,n))fold.delete(x.id);
 return n.id
}
// Editor-only controls are outside the clipped rendering surface.
function notice3(text,e){
 document.querySelector('.notice3')?.remove();
 const b=make(document.body,'div',text,'notice3');
 b.style.cssText='position:fixed;z-index:1000;pointer-events:none;max-width:330px;background:#18282b;color:white;border:1px solid #80dfc8;padding:8px;border-radius:5px;font-size:13px';
 b.style.left=Math.max(4,Math.min(innerWidth-b.offsetWidth-5,e.clientX+12))+'px';
 b.style.top=Math.max(4,Math.min(innerHeight-b.offsetHeight-5,e.clientY+18))+'px';
 setTimeout(()=>b.remove(),3200);return b
}
function parentBar3(n){
 const path=lineage(doc,n).filter(t=>t.children&&t!==doc.root);
 const direct=parent(doc,n),mover=n.type==='line'&&n.place!=='flow'?n:path.find(t=>t.place!=='flow');
 if((!direct||direct===doc.root)&&!mover)return;
 const ref=mover||direct,b=L.boxes.get(ref.id);if(!b)return;
 if(ref!==n){const frame=make(stage,'div',null,'parentFrame3');locate(frame,b);frame.style.cssText+=';position:absolute;pointer-events:none;outline:2px dashed #80dfc899;z-index:3'}
 const bar=make($('sheet'),'div',null,'parentBar3');
 bar.style.cssText='display:flex;position:absolute;gap:3px;z-index:6;white-space:nowrap;pointer-events:auto';
 bar.onpointerdown=e=>e.stopPropagation();
 if(direct&&direct!==doc.root)btn(bar,'↑ '+direct.name,()=>select(direct.id)).title='親を選択';
 if(mover&&!locked(doc,mover)){
  const grip=make(bar,'button','✥ '+mover.name+' を移動','move3');
  grip.style.cssText='cursor:move;touch-action:none';grip.title=mover.name+' を移動';
  grip.onpointerdown=e=>{if(!e.button){multi.clear();begin(e,mover,'move')}}
 }
 for(const t of bar.children)t.style.cssText+=';max-width:150px;overflow:hidden;text-overflow:ellipsis;padding:3px 6px;font-size:12px';
 bar.dataset.ref=ref.id;positionBar3(bar,b)
}
function positionBar3(bar,b){
 if(!b)return;
 const s=stage.getBoundingClientRect(),w=$('workspace').getBoundingClientRect();
 const above=b.y*scale-bar.offsetHeight-4,below=(b.y+b.h)*scale+4;
 bar.style.left=clamp(b.x*scale,w.left-s.left+2,Math.max(w.left-s.left+2,w.right-s.left-bar.offsetWidth-6))+'px';
 bar.style.top=(above+s.top>=w.top?above:below+s.top+bar.offsetHeight<w.bottom?below:Math.max(w.top-s.top,b.y*scale))+'px'
}
// Capture reference rectangles once. Thresholds are screen pixels at any zoom.
let snapOuter5=false;
function outside5(n,root){
 const f=fx(n,root),w=f.stroke??2;
 const width=(f.double?2*w+(f.lineGap??f.spacing??3):w);
 const amount=!w||f.edgeMode==='in'||f.edgeAlpha===0||f.opacity===0?0:Math.ceil(width/(f.edgeMode==='mid'?2:1));
 return Object.fromEntries([... 'lrtb'].map(k=>[k,f.edges?.includes(k)?amount:0]))
}
function ref5(b,n,root){
 return snapOuter5&&n&&n!==root?{...b,out5:outside5(n,root)}:b
}
function targets3(d,n){
 const l=layout(d),p=parent(d,n);
 const refs=new Set([d.root,p,...p.children]);
 const boxes=[];
 for(const t of refs){
  if(t===n||t.type==='game'||!visible(d,t))continue;
  const b=l.boxes.get(t.id);if(b?.w&&b.h)boxes.push(ref5(b,t,d.root))
 }
 if(l.game&&!all(n).some(t=>t.type==='game'))boxes.push(ref5(l.game,l.order.find(t=>t.type==='game'),d.root));
 return boxes
}
function magnetAxis3(g,key,raw){
 const size=key==='x'?'w':'h',a=g.r[key]+raw,w=g.r[size];
 const last=g.hold[key];let best=null,held=null;
 for(const b of g.refs){
  const resize=g.dir!=='move';
  for(const i of (resize?[1]:[0,1,.5]))for(const j of (resize?[0,.5,1]:i===.5?[.5]:[0,1])){
   const sides=b.out5,offset=!sides||j===.5?0:key==='x'?(j?sides.r:-sides.l):(j?sides.b:-sides.t);
   const line=b[key]+b[size]*j+offset;
   if(resize&&line<=g.r[key])continue;
   const shift=Math.round(line-w*i)-a;
   const distance=Math.abs(shift)*scale;
   if(last&&last.line===line&&last.i===i&&distance<=9)held={...last,shift,distance};
   if(distance<=5&&(!best||distance<best.distance))best={line,i,shift,distance}
  }
 }
 return held&&(!best||held.distance<=best.distance+1.5)?held:best
}
function alignDrag3(g,x,y,e){
 const grid=z=>snap7&&!e.altKey?Math.round(z/8)*8:z;
 const moving=g.dir==='move'?Math.hypot(e.clientX-g.x,e.clientY-g.y)>=3:!!(x||y);
 if(!moving||e.altKey||!magnet3||preview||output){g.hold={};return [grid(x),grid(y)]}
 g.refs??=targets3(g.before,find(g.before,id));g.hold??={};
 const sx=(g.dir==='move'||g.dir.includes('r'))&&magnetAxis3(g,'x',x);
 const sy=(g.dir==='move'||g.dir.includes('b'))&&magnetAxis3(g,'y',y);
 g.hold={x:sx,y:sy};
 return [sx?x+sx.shift:grid(x),sy?y+sy.shift:grid(y)]
}
function paintMagnets3(g){
 if(preview||output||g.drop||g.failure||stage.classList.contains('hideGuides'))return;
 for(const axis of ['x','y']){
  const hit=g.hold?.[axis];if(!hit)continue;
  const actual=L.boxes.get(id);
  if(Math.abs(actual[axis]+hit.i*actual[axis==='x'?'w':'h']-hit.line)>.51)continue;
  const b=L.boxes.get(doc.root.id),k=1.5/scale;
  const el=make(stage,'div',null,'magnet3');
  el.style.cssText='position:absolute;z-index:7;pointer-events:none;background:#ffd779';
  locate(el,axis==='x'?{x:clamp(hit.line-k/2,0,b.w-k),y:0,w:k,h:b.h}:{x:0,y:clamp(hit.line-k/2,0,b.h-k),w:b.w,h:k})
 }
}
function guide3(g,e){
 const last=g.zone;g.zone=null;g.drop=null;g.tip?.remove();
 if(g.dir!=='move'||e.altKey||Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)return;
 const s=stage.getBoundingClientRect(),x=(e.clientX-s.left)/scale,y=(e.clientY-s.top)/scale;
 const source=current(),excluded=new Set(all(source).map(t=>t.id));
 const hit=[...L.order].reverse().find(t=>{
  if(t===doc.root||excluded.has(t.id))return false;
  const b=L.boxes.get(t.id);return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h
 });
 if(!hit||locked(doc,hit)||(!hit.children&&hit.place!=='flow'))return;
 const p=hit.children?hit:parent(doc,hit);
 if(!p||p===doc.root||p.freeInside||all(source).some(t=>t.id===p.id)||lineage(doc,source).some(t=>t.id===p.id))return;
 const b=L.boxes.get(p.id),v=p.dir==='v',axis=v?'y':'x',size=v?'h':'w',point=v?y:x;
 const a=parts(p).filter(t=>!t.hide);
 const cross=v?'x':'y',span=v?'w':'h',across=v?x:y;
 const row=a.find(t=>{const r=L.boxes.get(t.id);return point>=r[axis]&&point<=r[axis]+r[size]});
 const next=a.find(t=>{const r=L.boxes.get(t.id);return point<r[axis]+r[size]/2});
 let target=next||a.at(-1),side=target?(v?(next?'上':'下'):(next?'左':'右')):'',wrap=false;
 const q=target&&L.boxes.get(target.id),at=q?q[axis]+(next?0:q[size]):b[axis]+p.pad;
 const distance=Math.abs(point-at);
 if(row){
  const r=L.boxes.get(row.id),first=across<r[cross]+r[span]/2;
  const edge=first?r[cross]-across:across-r[cross]-r[span];
  const margin=Math.min(12/scale,r[span]*.23);
  const same=last?.row===row.id,delta=distance-Math.max(0,-edge);
  const bias=(same?(last.wrap?-2:4):2)/scale;
  const primary=Math.min(16/scale,r[size]*.3);
  if(edge>=-margin&&(distance>primary||delta>bias)&&across>=b[cross]+p.pad&&across<=b[cross]+b[span]-p.pad){
   target=row;side=v?(first?'左':'右'):(first?'上':'下');wrap=true
  }else if(distance>primary){
   g.tip=notice3('端で上下・左右に配置　中央または Alt で重ねる',e);return
  }
 }else if(q&&distance*scale>16&&point<q[axis]+q[size])return;
 if(target&&locked(doc,target))return;
 g.zone={row:row?.id,wrap,side};
 const d=clone(g.before);
 try{
  relocate(d,id,target?.id||p.id,side,true);
  const result=guard(g.before,d),area=result.boxes.get(id);
  g.drop=d;
  const line=g.insertLine=make(document.createDocumentFragment(),'div',null,'insert3');
  line.style.cssText='position:absolute;background:#80dfc8;pointer-events:none;z-index:8';
  const k=3/scale,horizontal=side?['上','下'].includes(side):v;
  const edge=horizontal?area.y+(side==='上'?area.h:0):area.x+(side==='左'?area.w:0);
  locate(line,horizontal?{x:area.x,y:edge-k/2,w:area.w,h:k}:{x:edge-k/2,y:area.y,w:k,h:area.h});
  const shade=make(line,'div');shade.style.cssText='position:absolute;background:#80dfc833;outline:2px dashed #80dfc8';
  locate(shade,{...area,x:horizontal?0:area.x-edge+k/2,y:horizontal?area.y-edge+k/2:0});
  const direction=v?'横並び':'縦並び';
  let label=wrap?(p.children.length===1?p.name+' を'+direction+'に変更して挿入':target.name+' の'+side+'に'+direction+'を作成'):p.name+' に挿入';
  for(const group of lineage(doc,p)){
   const old=L.boxes.get(group.id),now=result.boxes.get(group.id);
   if(old&&now&&now[size]>old[size])label+=' · '+group.name+' +'+(now[size]-old[size])+'px'
  }
  g.tip=notice3(label+'　Alt で重ねる',e)
  }catch(err){g.failure=err.message}
}
function delayFailure3(g,e){
 if(g.failure===g.pending&&g.pending){g.pointer=e;return}
 g.errorTip?.remove();clearTimeout(g.wait);g.pending=g.failure;g.pointer=e;
 if(!g.pending)return;
 g.wait=setTimeout(()=>{if(drag===g&&g.failure)g.errorTip=notice3(g.failure,g.pointer)},160)
}
function clearDrop(){
 if(highlight){highlight.remove();msg('')}
 highlight=null
}
function finishDrop(){clearDrop();document.body.classList.remove('moving');moving=null}
function sourceDrag(el,n){
 if(n===doc.root||locked(doc,n)||!visible(doc,n))return;
 el.draggable=true;
 el.ondragstart=e=>{
 if(preview||drag){e.preventDefault();return}
 moving=n.id;document.body.classList.add('moving');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',n.name);
 msg('端で並べる　グループ中央で内部へ移動')
 };
 el.ondragend=finishDrop
}
function dropTarget(el,n,treeRow=false){
 function region(e){
 let r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 if(n===doc.root)return '';
 if(n.children&&n.place!=='flow')return '';
 if(treeRow)return n.children&&y>.25&&y<.75?'':parent(doc,n).dir==='h'?(y<.5?'左':'右'):(y<.5?'上':'下');
 if(n.children&&Math.min(x,y,1-x,1-y)>.24)return '';
 return Math.min(x,1-x)<Math.min(y,1-y)?(x<.5?'左':'右'):(y<.5?'上':'下')
 }
 el.ondragover=e=>{
 if(!moving||moving===n.id||preview||locked(doc,n)){clearDrop();return}
 e.preventDefault();e.stopPropagation();clearDrop();
 let side=region(e),r=el.getBoundingClientRect();if(side&&n.place!=='flow')return;
 highlight=make(document.body,'div',null,'dropHint');
 highlight.target4=el;let halfW=['左','右'].includes(side),halfH=['上','下'].includes(side);
 highlight.style.cssText='position:fixed;pointer-events:none;z-index:20;background:#80dfc833;outline:2px solid #80dfc8;left:'+(r.left+(side==='右'?r.width/2:0))+'px;top:'+(r.top+(side==='下'?r.height/2:0))+'px;width:'+r.width/(halfW?2:1)+'px;height:'+r.height/(halfH?2:1)+'px';
 msg(n.name+(side?' の'+side+'に並べる':' の内部へ'))
 };
 el.ondragleave=e=>{if(!el.contains(e.relatedTarget)&&highlight?.target4===el)clearDrop()};
 el.ondrop=e=>{
 if(!moving||preview)return;
 e.preventDefault();e.stopPropagation();
 if(highlight?.target4!==el){finishDrop();return}let key=moving,side=region(e);finishDrop();edit(d=>relocate(d,key,n.id,side),true);
 const err=$('props').querySelector('.error');if(err)notice3(err.textContent,e)
 }
}
window.addEventListener('dragend',finishDrop);
window.addEventListener('drop',finishDrop)
