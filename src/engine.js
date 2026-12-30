
'use strict';
const kinds={group:'グループ',game:'ゲーム画面',title:'カテゴリー',gameName:'ゲーム名',pb:'PB',wr:'WR',holder:'WR 保持者',splits:'Splits',timer:'総合タイマー',seg:'区間タイマー',segmentPB:'区間 PB',segmentBest:'区間 Best',bpt:'Best Possible Time',sob:'Sum of Best',prev:'Previous Segment',attempts:'試行回数',progress:'進行',currentName:'区間名',platform:'機種',region:'地域',timing:'計測方式',comparison:'比較',variables:'追加情報',pad:'Controller',log:'入力履歴',text:'テキスト',space:'余白',line:'独立線',image:'画像'};
const newId=()=>crypto.randomUUID(),clone=structuredClone,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function item(type,size=40,opt={}){
 return {id:newId(),type,name:kinds[type],mode:'fixed',size,cross:0,min:0,max:7680,weight:1,dir:'v',pad:0,gap:0,place:'flow',corner:'tl',x:0,y:0,w:240,h:60,lock:false,hide:false,collapse:false,ratio:'16:9',link:false,rows:9,text:'テキスト',color:'',font:0,...(type==='group'?{children:[]}:{}),...opt}
}
const group=(name,dir,size,children,opt)=>item('group',size,{name,dir,children,...opt});
// RC2 place combines geometry and layer. Preserve it until an explicit edit.
const plane3=n=>n.plane??(n.place==='flow'?'inherit':n.place);
function owner3(d,n){
 return lineage(d,n).reverse().find(t=>t!==d.root&&t.type!=='game'&&plane3(t)!=='inherit')
}
function front3(d,n){const a=owner3(d,n);return a?plane3(a)==='front':!!d.root.freeInside&&!all(n).some(t=>t.type==='game')}
function freeze3(t,r,b){
 Object.assign(t,{plane:plane3(t),place:'front',corner:'tl',track:false,x:r.x-b.x,y:r.y-b.y,w:Math.max(1,r.w),h:Math.max(1,r.h),fromFlow3:true})
}
function direction3(d,p,v){
 const l=layout(d),b=l.boxes.get(p.id);check(b,'先に再表示してください');
 if(v==='free'){
  if(p!==d.root&&p.place==='flow'&&p.mode==='auto'){p.mode='fixed';p.size=parent(d,p).dir==='v'?b.h:b.w}
  for(const t of p.children)if(t.place==='flow')freeze3(t,l.boxes.get(t.id)||{...b,w:t.w,h:t.h},b);
  p.freeInside=true
 }else{
  if(p.freeInside)for(const t of p.children)if(t.fromFlow3){
   t.place='flow';delete t.fromFlow3;
   if(t.newFree3){t.mode='fill';delete t.newFree3}
  }
  p.dir=v;delete p.freeInside
 }
}
function freshFlow3(p,c){
 if(p.mode==='auto'||c.type==='line')return;
 const siblings=parts(p).filter(t=>t.mode==='fill'&&!t.lock);
 c.mode='fill';
 if(siblings.length)c.weight=Math.round(siblings.reduce((s,t)=>s+t.weight,0)/siblings.length)
}
function insert3(d,p,c,fresh=false){
 if(p.freeInside){
  const l=layout(d),b=l.boxes.get(p.id);check(b,'先に再表示してください');
  const sizes={group:[400,320],game:[960,540],splits:[288,540],pad:[590,162],log:[640,120],line:[320,3],image:[240,240],timer:[320,84]};
  let [w,h]=!fresh&&c.place!=='flow'?[c.w,c.h]:sizes[c.type]||[288,54];
  if(fresh){w=Math.min(w,b.w);h=Math.min(h,b.h)}
  let x=Math.round((b.w-w)/2),y=Math.round((b.h-h)/2);
  const busy=p.children.map(t=>l.boxes.get(t.id)).filter(Boolean);
  for(let i=1;busy.some(t=>t.x===b.x+x&&t.y===b.y+y)&&i<256;i++){
   x=Math.round((b.w-w)/2)+(i%8)*20+Math.floor(i/8)*4;
   y=Math.round((b.h-h)/2)+(i%8)*20-Math.floor(i/8)*4
  }
  freeze3(c,{x:b.x+x,y:b.y+y,w,h},b);c.newFree3=true
 }else if(fresh)freshFlow3(p,c);
 p.children.push(c)
}
function reorder3(d,t,delta){
 check(t.place!=='flow'&&t.type!=='game');
 const a=parent(d,t).children,slots=[];
 a.forEach((n,i)=>{if(n.place!=='flow'&&n.type!=='game'&&front3(d,n)===front3(d,t))slots.push(i)});
 const list=slots.map(i=>a[i]).sort((a,b)=>Number(a.place==='front')-Number(b.place==='front'));
 const i=list.indexOf(t);list.splice(i,1);list.splice(clamp(i+delta,0,list.length),0,t);
 slots.forEach((k,j)=>{const n=list[j];n.plane=plane3(n);n.place='front';a[k]=n})
}
function all(n){return [n,...(n.children||[]).flatMap(all)]}
const find=(d,id)=>all(d.root).find(n=>n.id===id),parent=(d,n)=>all(d.root).find(p=>p.children?.includes(n));
function lineage(d,n){let a=[];for(;n;n=parent(d,n))a.push(n);return a}
const locked=(d,n)=>lineage(d,n).find(v=>v.lock),visible=(d,n)=>!lineage(d,n).some(v=>v.hide);
const flow=n=>n.place==='flow'&&!(n.hide&&n.collapse),parts=n=>n.children.filter(flow);
function check(ok,msg='配置ファイルの形式が違います'){if(!ok)throw Error(msg)}
function validate(d){
 check(d.root?.hideSubsplitMarkers===undefined||typeof d.root.hideSubsplitMarkers==="boolean");
 check(!d.root?.width||Number.isInteger(d.root.width)&&d.root.width>=240&&d.root.width<=7680);
 check(!d.root?.height||Number.isInteger(d.root.height)&&d.root.height>=240&&d.root.height<=7680);
 if(d.root?.settings){const s=d.root.settings;check([s.rules,s.records,s.games].every(Array.isArray));for(const r of s.rules){check(!r.scene?.root?.settings);validate(r.scene)}}
 check(d.version==='7.0'&&d.root.type==='group'&&['gold','blue'].includes(d.theme));
 let ids=new Set(),game=0;
 function walk(n,depth){
 check(n.plane===undefined||['inherit','back','front'].includes(n.plane));
 for(const k of ['expand5','freeInside','fromFlow3','newFree3'])check(n[k]===undefined||typeof n[k]==='boolean');
 if(n.freeInside)check(n.children&&n.children.every(t=>t.place!=='flow'));
 if(n.fx)check(typeof n.fx==='object'&&!Array.isArray(n.fx));
  check(depth<32&&ids.size<256&&typeof n.id==='string'&&/^[a-z0-9-]{1,64}$/i.test(n.id)&&!ids.has(n.id)&&Object.hasOwn(kinds,n.type));ids.add(n.id);
 check(['fixed','auto','fill'].includes(n.mode)&&['v','h'].includes(n.dir)&&['flow','front','back'].includes(n.place)&&['tl','tr','bl','br'].includes(n.corner)&&['16:9','4:3','custom','free'].includes(n.ratio));
 for(let k of ['lock','hide','collapse','link'])check(typeof n[k]==='boolean');
 for(let k of ['name','text','color'])check(typeof n[k]==='string'&&n[k].length<=500);
 check(!n.color||/^#[0-9a-f]{6}$/i.test(n.color));
 for(let k of ['x','y','w','h','min','max','size','weight','gap','pad','font','rows'])check(Number.isInteger(n[k])&&Math.abs(n[k])<=8192&&(['x','y'].includes(k)||n[k]>=0));
 check(n.track===undefined||typeof n.track==='boolean');
 check(n.cross===undefined||Number.isInteger(n.cross)&&n.cross>=0&&n.cross<=7680);
 check(n.w*n.h*n.weight>0&&n.max>=n.min&&n.rows>=2&&n.rows<=24);
 for(let k of ['icons','follow','pin'])check(n[k]===undefined||typeof n[k]==='boolean');
 for(let k of ['iconSize','iconGap'])check(n[k]===undefined||Number.isInteger(n[k])&&n[k]>=0&&n[k]<=160);
 if(n.type==='game')check(++game===1,'ゲーム画面は1つまでです');
 if(n.type==='group'){check(Array.isArray(n.children));n.children.forEach(c=>walk(c,depth+1))}else check(n.children===undefined&&n.mode!=='auto')
 }
 walk(d.root,0);check(!d.root.hide&&!d.root.lock&&d.root.place==='flow')
}
function basis(n,axis){
 if(n.mode==='fill')return n.lock?n.size:n.min;
 if(n.mode==='fixed')return clamp(n.size,n.min,n.max);
 const a=parts(n);
 const content=n.dir===axis?a.reduce((s,c)=>s+(c.mode==='fill'?clamp(c.size,c.min,c.max):basis(c,axis)),0)+Math.max(0,a.length-1)*n.gap:Math.max(0,...a.map(c=>axis==='v'?c.h:c.w));
 return clamp(content+2*n.pad,n.min,n.max)
}
function share(a,room,axis){
 const sizes=a.map(c=>basis(c,axis)),idx=a.map((c,i)=>i).filter(i=>a[i].mode==='fill'&&!a[i].lock);
 let left=room-a.reduce((s,c,i)=>s+(c.mode==='fill'&&!c.lock?0:sizes[i]),0);
 if(idx.reduce((s,i)=>s+a[i].min,0)>left)return sizes;
 while(idx.length){
  const sum=idx.reduce((s,i)=>s+a[i].weight,0),ideal=i=>left*a[i].weight/sum;
  const excess=idx.reduce((s,i)=>s+clamp(ideal(i),a[i].min,a[i].max),0)-left;
  let i=excess>=0?idx.find(i=>ideal(i)<a[i].min):undefined;
  if(i===undefined)i=idx.find(i=>ideal(i)>a[i].max);
  if(i===undefined)i=idx.find(i=>ideal(i)<a[i].min);
  if(i!==undefined){sizes[i]=clamp(ideal(i),a[i].min,a[i].max);left-=sizes[i];idx.splice(idx.indexOf(i),1);continue}
  for(let i of idx)sizes[i]=Math.floor(ideal(i));
  let extra=left-idx.reduce((s,i)=>s+sizes[i],0);
  for(let i of idx.slice().reverse())if(extra&&sizes[i]<a[i].max){sizes[i]++;extra--}
  break
 }
 return sizes
}
const ratio=n=>n.ratio==='custom'?(n.fx?.rw||16)/(n.fx?.rh||9):n.ratio==='16:9'?16/9:n.ratio==='4:3'?4/3:0;
function windowRect(r,n){
 let q=ratio(n);if(!q)return r;
 let w=Math.min(r.w,Math.round(r.h*q)),h=Math.min(r.h,Math.round(r.w/q));
 return {x:r.x+Math.floor((r.w-w)/2),y:r.y+Math.floor((r.h-h)/2),w,h}
}
function anchor(r,c){return [r.x+(c.endsWith('r')?r.w:0),r.y+(c.startsWith('b')?r.h:0)]}
function layout(d){
 let boxes=new Map(),warnings=[],order=[],game=null;
 function put(n,r,hidden=false){
  boxes.set(n.id,r);hidden||=n.hide;
  if(n.type==='game'&&!hidden)game=windowRect(r,n);
  if(!hidden)order.push(n);
  if(!n.children)return;
  let a=parts(n),v=n.dir==='v',w=Math.max(0,r.w-2*n.pad),h=Math.max(0,r.h-2*n.pad),room=(v?h:w)-Math.max(0,a.length-1)*n.gap;
  if(v&&a.some(c=>c.mode==='fill'))a=a.map(c=>{
   if(c.dir!=='h'||!c.children||c.mode!=='fixed')return c;
   let b=parts(c),g=b.find(t=>t.type==='game'&&t.link&&ratio(t)&&t.mode==='fill');if(!g)return c;
   let width=share(b,Math.min(w,c.cross||w)-2*c.pad-(b.length-1)*c.gap,'h')[b.indexOf(g)];
   let cap=room-a.reduce((s,t)=>s+(t===c?0:basis(t,'v')),0);
   return {...c,size:clamp(Math.round(Math.min(width/ratio(g),g.cross||Infinity))+2*c.pad,c.min,Math.max(c.min,cap))}
  });
  let sizes=share(a,room,n.dir),pos=n.pad;
  if(sizes.reduce((s,x)=>s+x,0)>room&&a.length)warnings.push(n.name);
  function free(c){let [x,y]=anchor(n===d.root&&c.track&&game?game:r,c.corner);put(c,{x:x+c.x,y:y+c.y,w:c.w,h:c.h},hidden)}
  n.children.filter(c=>c.place==='back').forEach(free);
  a.forEach((c,i)=>{let s=sizes[i];put(c,{x:r.x+(v?n.pad:pos),y:r.y+(v?pos:n.pad),w:v?Math.min(w,c.cross||w):s,h:v?s:Math.min(h,c.cross||h)},hidden);pos+=s+n.gap});
  n.children.filter(c=>c.place==='front').forEach(free)
 }
 if(d.root.freeInside&&d.root.children.some(t=>t.track)){const tmp={...d,root:{...d.root,children:d.root.children.filter(n=>!n.track)}};game=layout(tmp).game}
 put(d.root,{x:0,y:0,w:d.root.width||1920,h:d.root.height||1080});return {boxes,warnings,order,game}
}
function guard(before,after){
 validate(after);
 const a=layout(before),b=layout(after);
 for(const n of all(before.root))if(n.lock){
  const m=find(after,n.id);
  if(m&&!m.lock)continue;
  const diff=(x,y)=>JSON.stringify(x)!==JSON.stringify(y);
  check(m&&visible(before,n)===visible(after,m)&&!diff(a.boxes.get(n.id),b.boxes.get(n.id))&&!(n.type==='game'&&diff(a.game,b.game)),'ロック中　'+n.name)
 }
 check(!b.warnings.length,'領域不足　'+b.warnings[0]);return b
}
function convert(d,n,place,corner=n.corner){
 let r=layout(d).boxes.get(n.id);check(r,'先に再表示してください');
 n.place=place;n.corner=corner;
 if(place==='flow')return;
 let l=layout(d),p=l.boxes.get(parent(d,n).id),[x,y]=anchor(n.track&&parent(d,n)===d.root&&l.game?l.game:p,corner);
 Object.assign(n,{x:r.x-x,y:r.y-y,w:r.w,h:r.h})
}
