function warning7(){
 const list=[];
 for(const n of L.order.slice(1)){
  const r=L.boxes.get(n.id);
  const W=doc.root.width||1920,H=doc.root.height||1080;
  if(r.x<0||r.y<0||r.x+r.w>W||r.y+r.h>H)list.push([n,'キャンバス外']);
  if((owner3(doc,n)===n||(!owner3(doc,n)&&n.place!=='flow'))&&front3(doc,n)&&!all(n).some(t=>t.type==='game')&&!n.allowOverlap&&L.game&&r.x<L.game.x+L.game.w&&r.y<L.game.y+L.game.h&&r.x+r.w>L.game.x&&r.y+r.h>L.game.y)list.push([n,'映像と重なります']);
  const box=stage.querySelector('[data-key="'+n.id+'"]');
  const deco=stage.querySelector('[data-owner="'+n.id+'"]');
  if(deco){
   const bounds=stage.getBoundingClientRect();
   if([...deco.children].some(el=>{const b=el.getBoundingClientRect();return b.left<bounds.left-.1||b.top<bounds.top-.1||b.right>bounds.right+.1||b.bottom>bounds.bottom+.1}))list.push([n,'装飾が画面端で切れます'])
  }
  if(box?.dataset.imageMissing)list.push([n,'画像欠落']);
  if(box&&(box.scrollWidth>box.clientWidth+2||box.scrollHeight>box.clientHeight+2))list.push([n,'領域からはみ出します']);
  if(n.type==='image'&&!fx(n).image)list.push([n,'画像が未設定です'])
 }
 return list
}
function checkPanel7(){
 const modal=make(document.body,'dialog',null,'library');modal.onclose=()=>modal.remove();modal.showModal();
 const list=warning7();make(modal,'h2',list.length?'確認項目 · '+list.length:'配置に関する警告はありません');
 if(active&&L.order.some(n=>n.type==='wr')&&!snapshot?.wr&&!snapshot?.manual&&!aliases7(snapshot||{}).manual)make(modal,'p','WR未設定 — 「カテゴリーと記録」から手入力できます');
 for(const [n,h] of list)btn(modal,n.name+'　'+h,()=>{select(n.id);modal.close()});
 btn(modal,'閉じる',()=>modal.close())
}
function gestures7(){
 const work=$('workspace');
 let pan=false;
 window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.closest('button,input,select,textarea,dialog')&&!preview){e.preventDefault();pan=true;work.style.cursor='grab'}});
 function release(){pan=false;work.style.cursor=''}
 window.addEventListener('keyup',e=>{if(e.code==='Space')release()});window.addEventListener('blur',release);
 work.addEventListener('pointerdown',e=>{
  if(preview||e.button!==0||e.target.closest(".start8")||(!pan&&e.target.closest('.box,.outline,.grip,.parentBar3,.lineHit4')))return;
  e.stopImmediatePropagation();e.preventDefault();
  const x=e.clientX,y=e.clientY,left=work.scrollLeft,top=work.scrollTop;
  const moving=pan,rect=make(document.body,'div',null,'marquee');
  function move(ev){
   if(moving){work.scrollLeft=left+x-ev.clientX;work.scrollTop=top+y-ev.clientY;return}
   locate(rect,{x:Math.min(x,ev.clientX),y:Math.min(y,ev.clientY),w:Math.abs(ev.clientX-x),h:Math.abs(ev.clientY-y)})
  }
  function endSelect(){
   window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',endSelect);window.removeEventListener('pointercancel',endSelect);
   const a=rect.getBoundingClientRect();rect.remove();if(moving)return;
   const set=[];
   if(a.width>6&&a.height>6)for(const box of stage.querySelectorAll('.box')){
    const b=box.getBoundingClientRect();
    if(b.left>=a.left&&b.right<=a.right&&b.top>=a.top&&b.bottom<=a.bottom)set.push(find(doc,box.dataset.key))
   }
   const first=set[0];
   multi=new Set(set.filter(n=>parent(doc,n)===parent(doc,first)).map(n=>n.id));id=first?.id||null;draw()
  }
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',endSelect);window.addEventListener('pointercancel',endSelect)
 },true)
}
function direct7(){
 let last=null;
 stage.addEventListener('pointerdown',e=>{
  if(preview||e.button!==0||e.ctrlKey||e.shiftKey)return;
  const key=e.target.closest('.box')?.dataset.key;
  const now=performance.now(),double=key&&last?.key===key&&now-last.time<550&&Math.hypot(last.x-e.clientX,last.y-e.clientY)<6;
  last={key,time:now,x:e.clientX,y:e.clientY};if(!double)return;
  const n=find(doc,key);if(!n||!['text','splits'].includes(n.type)||locked(doc,n))return;
  e.preventDefault();e.stopImmediatePropagation();last=null;tab7=0;select(key);
  if(n.type==='splits')enter7(n);
  if(n.type==='text'){
   const box=stage.querySelector('[data-key="'+key+'"]'),r=box.getBoundingClientRect(),input=make(document.body,'input',null,'inlineEdit');
   locate(input,{x:r.left,y:r.top,w:Math.max(160,r.width),h:Math.max(34,r.height)});input.value=n.text;input.maxLength=500;
   input.style.zIndex=1000;input.focus({preventScroll:true});input.select();let cancel=false;
   input.onkeydown=ev=>{if(ev.isComposing)return;ev.stopPropagation();if(['Escape','Enter'].includes(ev.key)){cancel=ev.key==='Escape';input.blur()}};
   input.onblur=()=>{input.remove();if(!cancel&&input.value!==n.text)edit(d=>{find(d,key).text=input.value})}
  }
 },true)
}
let lastFrame7=0;
function ticking7(now){
 if(active&&snapshot?.phase==='Running'&&snapshot.timing==='RealTime'&&Number.isFinite(snapshot.ms)&&now-lastFrame7>=15){
  const dt=Date.now()-snapshot.stamp;
  if(dt>=0&&dt<=100)for(const {n,e,r} of targets)if(['timer','seg'].includes(n.type)){
   const v=snapshot[keys7[n.type]];
   if(Number.isFinite(v))text7(e,n,r,time6(v+dt,true),{...snapshot,[keys7[n.type]]:v+dt})
  }
  lastFrame7=now
 }
 requestAnimationFrame(ticking7)
}
function addExtras7(){
 if(!output){btn(document.querySelector('nav'),'ファイル',files7);gestures7();direct7();btn(document.querySelector('nav'),'重なり・はみ出し確認',checkPanel7)}
 if(hosted)requestAnimationFrame(ticking7);
 if(!hosted&&location.protocol==='file:'){doc=template7('classic');savedLocal7=JSON.stringify(doc);
 localStatus7=make(document.querySelector('footer'),'small');
 window.dirty7=()=>savedLocal7!==JSON.stringify(doc);
 window.addEventListener('beforeunload',e=>{if(window.dirty7()){e.preventDefault();e.returnValue=''}});draw()}
}
let handle7=null;
const images7=new Map();
function fetchImage7(ref){
 if(!hosted||!/^asset:[a-f0-9]{32}$/.test(ref))return Promise.reject(Error('素材サーバーが必要です'));
 if(!images7.has(ref))images7.set(ref,getJSON('/asset/'+ref.slice(6)).then(data=>{
  check(/^data:image\/(png|gif|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(data),'不正な画像');return data
 }).catch(e=>{images7.delete(ref);throw e}));
 return images7.get(ref)
}
async function upload7(data){
 const key=await getJSON('/asset',{method:'POST',headers:{'Content-Type':'application/json','X-SplitBezel':'8'},body:JSON.stringify(data)});
 images7.set('asset:'+key,Promise.resolve(data));return 'asset:'+key
}
async function resolveImage7(e,ref,f){
 try{const data=await fetchImage7(ref);if(!e.isConnected)return;
  e.style.backgroundImage='url("'+data+'")';e.style.backgroundSize=f.fit||'contain';e.style.backgroundPosition='center';e.style.backgroundRepeat=f.repeat?'repeat':'no-repeat'
 }catch{e.dataset.imageMissing='1';if(!output)msg('素材が見つかりません')}
}
async function walkAssets7(obj,fn){
 if(!obj||typeof obj!=='object')return;
 for(const [k,v] of Object.entries(obj)){
  if(k==='image'&&typeof v==='string')obj[k]=await fn(v);
  else if(typeof v==='object')await walkAssets7(v,fn)
 }
}
async function bundle7(doc){
 const data=clone(doc);await walkAssets7(data,ref=>ref.startsWith('asset:')?fetchImage7(ref):ref);return data
}
async function importAssets7(data){
 const uploaded=new Map();
 await walkAssets7(data,async ref=>{
  if(!ref.startsWith('data:'))return ref;
  if(!uploaded.has(ref))uploaded.set(ref,await upload7(ref));return uploaded.get(ref)
 })
}
function files7(){
 const dialog=make(document.body,'dialog',null,'library');dialog.onclose=()=>dialog.remove();dialog.showModal();
 make(dialog,'h2','ファイル');make(dialog,'p','JSONは素材を参照します。別のPCに移す場合は画像同梱を選んでください。');
 for(const [name,fn] of [['JSONを開く',()=>$('load').click()],['名前を付けてJSON保存',()=>saveAs6()],['JSONを上書き',()=>saveAs6(false,true)],['画像同梱で書き出す',()=>saveAs6(true)],['閉じる',()=>{}]])btn(dialog,name,()=>{dialog.close();fn()})
}
function colorPanel7(label,initial,apply){
 const modal=make(document.body,'dialog',null,'library');modal.onclose=()=>modal.remove();modal.showModal();
 make(modal,'h2',label+' · 選択中のみ変更');
 let value=initial,history=recentColors8('recent7'),stars=recentColors8('stars7');
 const sample=field7(modal,'色','color',initial,'color',update),hex=field7(modal,'HEX','hex',initial,null,v=>update(v));
 const rgb=field7(modal,'RGB','rgb','',null,v=>convert('rgb',v)),hsl=field7(modal,'HSL','hsl','',null,v=>convert('hsl',v));
 const list=make(modal,'div',null,'line');
 function convert(type,str){
  let a=str.trim().split(/[, ]+/).map(Number);
  if(a.length!==3||a.some(v=>!Number.isFinite(v)))return;
  const g=document.createElement('canvas').getContext('2d');g.fillStyle=type==='rgb'?'rgb('+a.join(',')+')':'hsl('+a[0]+','+a[1]+'%,'+a[2]+'%)';update(g.fillStyle)
 }
 function update(v){
  if(!/^#[a-f0-9]{6}$/i.test(v))return;
  sample.value=hex.value=value=v;
  const c=v.slice(1).match(/../g).map(x=>parseInt(x,16));rgb.value=c.join(', ');
  const [r,g,b]=c.map(x=>x/255),a=Math.max(r,g,b),m=Math.min(r,g,b),delta=a-m,l=(a+m)/2;
  const h=delta===0?0:60*(a===r?(g-b)/delta:a===g?(b-r)/delta+2:(r-g)/delta+4);
  hsl.value=[(h+360)%360,delta?100*delta/(1-Math.abs(2*l-1)):0,l*100].map(Math.round).join(', ')
 }
 function drawColors(){
  list.replaceChildren();
  for(const c of new Set([...stars,...history])){
   const b=btn(list,stars.includes(c)?'★':'　',()=>update(c));b.title=c;b.style.background=c;b.style.textShadow='0 0 2px black'
  }
 }
 update(initial);drawColors();
 if(window.EyeDropper)btn(modal,'スポイト',async()=>{try{update((await new EyeDropper().open()).sRGBHex)}catch{}});
 btn(modal,'★ 切替',()=>{stars=stars.includes(value)?stars.filter(c=>c!==value):[...stars,value];remember8('stars7',stars);drawColors()});
 btn(modal,'適用',()=>{remember8('recent7',[...new Set([value,...history])].slice(0,12));modal.close();apply(value)});btn(modal,'キャンセル',()=>modal.close())
}
function timerColor7(d,f){
 if(f.color)return f.color;
 if(d.phase==='NotRunning')return f.idle||'#afb6bb';
 if(d.phase==='Paused')return f.paused||'#b5abbf';
 if(d.phase==='Ended')return d.ms<d.pb?f.pb||'#66ddbf':f.finished||'#edf1f2';
 const prev=d.rows.slice(0,Math.max(0,d.index)).filter(r=>r.actual!=null&&r.pb!=null),a=prev.at(-1),b=prev.at(-2);
 if(!a)return f.unknown||'#61cbe9';
 const delta=a.actual-a.pb,prior=b?b.actual-b.pb:0;
 if(delta>0)return delta<prior?f.recover||'#ffbe79':f.behind||'#ffa55c';
 return delta>prior?f.losing||'#9dd4e5':f.ahead||'#61cbe9'
}
function metric7(n,d,t){
 const f=fx(n);if(!f.compare||f.compare==='PB')return t;
 const cmp=row=>row?.comparisons?.[f.compare];
 const i=clamp(d.index,0,d.rows.length-1),row=d.rows[i],before=i===0?0:cmp(d.rows[i-1]);
 const time=n.type==='pb'?cmp(d.rows.at(-1)):before==null||cmp(row)==null?null:cmp(row)-before;
 return (f.label||f.compare)+'   '+(time==null?f.empty||'—':time7(time,{digits:0,...f}))
}
function alignPanel7(p,n){
 const row=make(p,'div',null,'line'),basis=make(row,'select');
 opts(basis,{parent:'親を基準',canvas:'キャンバス'});
 for(const [ax,size,words] of [['x','w',['左','中央','右']],['y','h',['上','中段','下']]]){
  words.forEach((word,i)=>btn(row,word,()=>edit((d,t)=>{
   const r=L.boxes.get(t.id),b=L.boxes.get(basis.value==='canvas'?d.root.id:parent(d,t).id);
   check(r&&b,'先に再表示してください');t[ax]+=Math.round(b[ax]+(b[size]-r[size])*i/2-r[ax])
  })))
 }
}
