
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),msg=s=>$('msg').textContent=s;
const make=(p,t,s,c)=>{let e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;p.append(e);return e};
function btn(p,name,fn){let b=make(p,'button',name);b.onclick=fn;return b}
function opts(e,values){for(let [k,v] of Object.entries(values))e.add(new Option(v,k))}

opts($('kind'),Object.fromEntries(Object.entries(kinds).slice(1)));$('kind').value='pb';
let doc=template7('classic'),id=null,L,scale=1,drag=null,past=[],future=[],imageURL='',fold=new Set();
const current=()=>find(doc,id)||doc.root;
let savedLocal7='',localStatus7;
function localUpdate7(){
 if(localStatus7)localStatus7.textContent='単体試用 · OBS反映なし · '+(doc.label||'名称なし')+(savedLocal7===JSON.stringify(doc)?'':' · 未保存')
}
function replaceOK7(){
 return !window.dirty7?.()||confirm8('未保存の変更があります。現在の配置を切り替えますか？')
}
function accept(d,key){if(JSON.stringify(d)===JSON.stringify(doc)){id=key;draw();return}past.push([doc,id]);if(past.length>80)past.shift();future=[];doc=d;id=key;draw()}
function edit(fn,allow=false){
 if(drag)return;
 try{let d=clone(doc),n=find(d,id)||d.root;
 if(!allow)check(!locked(d,n),'先にロックを解除してください');
 let k=fn(d,n);guard(doc,d);accept(d,k===undefined?id:k)
 }catch(e){msg(e.message);inspect();let note=make($("props"),"p",e.message,"error");$("props").prepend(note);$("props").scrollTop=0}
}
function historyStep(a,b){if(!a.length||drag)return;b.push([doc,id]);[doc,id]=a.pop();draw()}
$('undo').onclick=()=>historyStep(past,future);$('redo').onclick=()=>historyStep(future,past);
$('blank').onclick=()=>{if(replaceOK7()){handle7=null;accept(template7('blank'),null)}};
$('theme').onclick=()=>edit(d=>{d.theme=d.theme==='gold'?'blue':'gold'},true);
async function saveAs6(bundle=false,overwrite=false){
 try{
  validate(doc);check(!layout(doc).warnings.length,'領域不足');
  const saved=JSON.stringify(doc);const body=JSON.stringify(bundle===true?await bundle7(doc):doc,null,2),blob=new Blob([body],{type:'application/json'});
  check(blob.size<(bundle===true?64000000:1500000),'ファイルが大きすぎます');
  const name='SplitBezel.json';
  if(typeof window.showSaveFilePicker==='function'){
   const file=overwrite&&handle7?handle7:await window.showSaveFilePicker({id:'splitbezel-layout',suggestedName:name,types:[{description:'SplitBezel 配置',accept:{'application/json':['.json']}}]});
   const stream=await file.createWritable();
   try{await stream.write(blob);await stream.close()}catch(e){try{await stream.abort()}catch{}throw e}
   if(bundle!==true)handle7=file;msg('保存しました　'+file.name+'　（OBSへの反映は別操作）')
  }else{
   let a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500);
   msg('ブラウザーのダウンロード設定で保存します')
  }
  if(!hosted){savedLocal7=saved;localUpdate7()}
 }catch(e){msg(e.name==='AbortError'?'保存をキャンセルしました':'保存失敗　'+e.message)}
}
$('save').textContent='名前を付けて保存';$('save').onclick=saveAs6;
function pick(type,fn){let a=document.createElement('input');a.type='file';a.accept=type;a.onchange=()=>{if(a.files[0])fn(a.files[0])};a.click()}
$('load').onclick=()=>pick('.json',async f=>{try{check(f.size<64000000);let d=JSON.parse(await f.text());validate(d);if(!replaceOK7())return;if(hosted)await importAssets7(d);handle7=null;check(!layout(d).warnings.length,'領域が不足しています');accept(d,null)}catch(e){msg('読込失敗　'+e.message)}});
function fresh(type){return item(type,({game:700,group:100,splits:330,pad:120,timer:72,log:120})[type]||36)}
function add(type,side){
 edit((d,n)=>{
 const c=fresh(type);if(type==='line'){c.size=3;c.fx={rule4:true,edge:gold7()}}if(type==="group"){let i=1;while(all(d.root).some(x=>x.name==="グループ "+i))i++;c.name="グループ "+i}let p=n.children?n:parent(d,n);
 if(side&&n!==d.root){
 p=parent(d,n);let a=p.children,i=a.indexOf(n),dir=['左','右'].includes(side)?'h':'v',first=['左','上'].includes(side);
 check(n.place==='flow','自動配置で使えます');
 if(p.dir===dir){freshFlow3(p,c);a.splice(i+Number(!first),0,c)}
 else{
 const g=group(dir==='h'?'横並び':'縦並び',dir,n.size,first?[c,n]:[n,c],{mode:n.mode,weight:n.weight,min:n.min,max:n.max});
 n.mode='fill';if(c.type!=='line')c.mode='fill';n.weight=1;n.min=0;n.max=7680;a[i]=g
 }
 }else{insert3(d,p,c,true)}
 fold.delete(p.id);return c.id
 })
}
$('group').onclick=()=>add('group');$('add').onclick=()=>choose7();
function remove(){edit((d,n)=>{check(n!==d.root&&!all(n).some(x=>x.lock),'ロックを確認してください');let p=parent(d,n);p.children.splice(p.children.indexOf(n),1);return p.id})}
function duplicate(){edit((d,n)=>{let p=parent(d,n);check(p);let c=clone(n);for(let t of all(c)){t.id=newId();t.lock=false}if(c.place!=='flow'){c.x+=20;c.y+=20}p.children.splice(p.children.indexOf(n)+1,0,c);return c.id})}
function menu(e,n){
 e.preventDefault();e.stopPropagation();select(n.id);let m=$('context');m.replaceChildren();m.hidden=false;
 function action(t,f){btn(m,t,()=>{m.hidden=true;f()})}
 action(n.children?'この中に追加':'同じ階層に追加',()=>choose7());
 if(n!==doc.root){if(n.place==='flow')for(let s of ['上','下','左','右'])action(s+'に追加',()=>choose7(s));action('複製',duplicate);action('削除',remove)}
 m.style.left=Math.min(e.clientX,innerWidth-m.offsetWidth-5)+'px';m.style.top=Math.min(e.clientY,innerHeight-m.offsetHeight-5)+'px'
}
function basic7(){
 const p=$('props'),n=current(),par=parent(doc,n),r=L.boxes.get(n.id),lock=locked(doc,n);p.replaceChildren();
 make(p,'small',lineage(doc,n).reverse().map(c=>c.name).join('  /  '));make(p,'h2',(n.children?'▣ グループ':'◇ 要素')+'　'+n.name);
 const target=n.children?n:par;
 $('dest').textContent='追加先　'+target.name;
 if(n.children&&!lock){
 let row=make(p,'div',null,'line');
 btn(row,'＋ この中に追加',()=>choose7()).className='active';
 btn(row,'＋ 子グループを追加',()=>add('group'))
 }
 if(r)make(p,'small',[r.w+' × '+r.h+' px','X '+r.x,'Y '+r.y].join('　'));
 function input(title,k,values,fn){
 let e=make(make(p,'label',title),values?'select':'input');
 if(values)opts(e,values);else e.type=typeof n[k]==='number'?'number':'text';
 e.value=String(n[k]);e.disabled=!!lock;if(k==='id')e.title='移動先のグループを選択。自由配置は画面上の位置を維持します。';
 e.onchange=()=>edit((d,t)=>{
 if(e.type==='number'){
  const lo=({x:-8192,y:-8192,w:1,h:1,weight:1,rows:2,max:n.min})[k]??0;
  const hi=({cross:7680,rows:24,iconGap:160,iconSize:160,min:n.max,size:n.max})[k]??8192;
  check(Number.isInteger(e.valueAsNumber)&&e.valueAsNumber>=lo&&e.valueAsNumber<=hi,title+' は '+lo+' ～ '+hi+' の整数で入力してください')
 }
 let v=e.type==='number'?Number(e.value):e.value;if(fn)fn(d,t,v);else t[k]=v});return e
 }
 if(par){
 let row=make(p,'p',null,'line');
 btn(row,n.hide?'再表示':'非表示',()=>edit((d,t)=>{t.hide=!t.hide})).disabled=!!lock;
 btn(row,n.lock?'ロック解除':'ロック',()=>edit((d,t)=>{if(!t.lock&&t.mode==='fill'&&r)t.size=par.dir==='v'?r.h:r.w;t.lock=!t.lock},true)).disabled=!!lock&&lock!==n;
 if(lock){make(p,'p','固定中　'+lock.name+' の位置とサイズを保護しています。');return}
 if(n.hide)input('非表示時','collapse',{false:'領域を保持',true:'詰める'},(d,t,v)=>{t.collapse=v==='true'});
 input('名前','name');
 if(!n.children)input('表示内容','type',Object.fromEntries(Object.entries(kinds).slice(1)),(d,t,v)=>{t.type=v;t.name=kinds[v]});
 if(n.type==='text'){const box=input('文字','text');box.id='literal5';box.maxLength=500}
 if(n.type==='splits'){
 make(p,'h3','区間表');
 input('表示行数','rows');
 for(const [k,title] of [['icons','アイコン'],['follow','現在区間を追従'],['pin','最終区間を固定']]){
 let e=input(title,k,{true:'表示する',false:'しない'},(d,t,v)=>{t[k]=v==='true'});e.value=String(n[k]!==false);e.options[0].text='オン';e.options[1].text='オフ'
 }
 for(const [k,title,def] of [['iconSize','アイコン px',38],['iconGap','文字との間隔',9]]){
 let e=input(title,k,null,(d,t,v)=>{t[k]=Number(v)});e.type='number';e.value=n[k]??def
 }
 }
 if(n.type==='game'){
 input('比率','ratio',{'16:9':'16:9','4:3':'4:3',custom:'任意比率',free:'自由'});
 if(n.place==='flow')input('連動','link',{false:'領域内に収める',true:'幅から上段高へ'},(d,t,v)=>{t.link=v==='true'});
 btn(p,imageURL?'見本を戻す':'見本画像を選択',()=>{if(imageURL){URL.revokeObjectURL(imageURL);imageURL='';draw()}else pick('image/*',f=>{imageURL=URL.createObjectURL(f);draw()})});
 if(L.game)make(p,'p','映像窓　'+Object.values(L.game).join(' / '))
 }
 make(p,'h3','配置');
 let parents=all(doc.root).filter(a=>a.children&&!all(n).includes(a)&&!locked(doc,a));
 input('親','id',Object.fromEntries(parents.map(a=>[a.id,lineage(doc,a).reverse().map(x=>x.name).join(' / ')])),(d,t,v)=>{
 relocate(d,t.id,v,'')
 }).value=par.id;
 const pos=input('配置','place',{flow:'自動配置',front:'自由配置'},(d,t,v)=>{
 t.plane=plane3(t);delete t.fromFlow3;delete t.newFree3;convert(d,t,v)
 });
 pos.value=n.place==='flow'?'flow':'front';if(par.freeInside)pos.disabled=true;
 if(n.type!=='game'){
 const owner=owner3(doc,n),inherited=owner&&owner!==n;
 const plane=input('描画位置','plane',{inherit:'指定なし',front:'前面',back:'背面'},(d,t,v)=>t.plane=v);
 plane.value=plane3(inherited?owner:n);
 if(inherited){plane.disabled=true;make(p,'small','継承中 · '+owner.name+' の'+(front3(doc,n)?'前面':'背面'))}
 else make(p,'small','ゲーム映像の'+(front3(doc,n)?'前面':'背面')+'に表示');
 }
 if(par===doc.root&&n.place!=='flow'&&!all(n).some(c=>c.type==='game')){
 if(L.game)btn(p,n.track?'映像追従を解除':'映像位置に追従',()=>edit((d,t)=>{
 t.track=!t.track;let [x,y]=anchor(t.track?L.game:L.boxes.get(d.root.id),t.corner);t.x=r.x-x;t.y=r.y-y
 }))
 }
 if(n.place==='flow'){
 input('サイズ','mode',{fixed:'固定',fill:'残りを配分',...(n.children?{auto:'内容に合わせる'}:{})});
 if(n.mode==='fixed')input(par.dir==='v'?'高さ':'幅','size');
 if(n.mode==='fill')input('配分比','weight');
 let cross=input(par.dir==='v'?'幅 (0=自動)':'高さ (0=自動)','cross',null,(d,t,v)=>{t.cross=Number(v)});cross.type='number';cross.value=n.cross||0;
 input('最小 px','min');input('最大 px','max')
 }else{
 input('基準','corner',{tl:'左上',tr:'右上',bl:'左下',br:'右下'},(d,t,v)=>convert(d,t,t.place,v));
 for(let k of ['x','y','w','h'])input(({x:'X',y:'Y',w:'幅',h:'高さ'})[k],k)
 }
 let a=make(p,'div',null,'line');
 if(n.place!=='flow'){
 if(n.type!=='game'){
  a.style.flexWrap='wrap';
  for(const [label,k] of [['最背面へ',-256],['一つ後ろへ',-1],['一つ前へ',1],['最前面へ',256]])btn(a,label,()=>edit((d,t)=>reorder3(d,t,k)));
  make(p,'small','同じ親・同じ描画位置の自由配置同士で変更')
 }
 }else for(let dir of [-1,1])btn(a,dir<0?'前へ':'後へ',()=>edit((d,t)=>{let arr=parent(d,t).children,i=arr.indexOf(t);if(arr[i+dir])[arr[i],arr[i+dir]]=[arr[i+dir],arr[i]]}))
 }
 if(n.children){
 make(p,'h3','グループ内の配置');input('方向','dir',{v:'縦並び',h:'横並び',free:'自由配置'},direction3).value=n.freeInside?'free':n.dir;
 if(!n.freeInside){input('余白','pad');input('間隔','gap')}

 }else if(!['game','space','splits'].includes(n.type)){
 make(p,'h3','文字');input('サイズ 0=自動','font');input('色 HEX','color')
 }
 if(par){make(p,'h3','操作');let row=make(p,'div',null,'line');btn(row,'複製',duplicate);btn(row,'削除',remove)}
}
function tree(n,depth=0){
 let row=make($('tree'),'div',null,'branch'+(n.id===id?' sel':'')+(!visible(doc,n)?' off':''));row.dataset.depth=Math.min(depth,4);row.style.paddingLeft=(depth*11+4)+'px';row.title=n.name;if(!defaultName8(n))row.dataset.raw8='';if(multi.has(n.id))row.classList.add('sel');if(n.children)row.classList.add('container');
 let i=make(row,'i',n.children?(fold.has(n.id)?'▸':'▾'):'◇');
 if(n.children)i.onclick=e=>{e.stopPropagation();if(fold.has(n.id))fold.delete(n.id);else fold.add(n.id);draw()};
 make(row,'span',n.name);let r=L.boxes.get(n.id);
 make(row,'small',(n.lock?'🔒':'')+(n.hide?(n.collapse?'詰':'保持'):n.type!=='game'&&owner3(doc,n)?front3(doc,n)?'前面':'背面':r?r.w+'×'+r.h:''));
 sourceDrag(row,n);dropTarget(row,n,true);row.onclick=ev=>mark7(n.id,ev);row.oncontextmenu=e=>menu(e,n);
 if(!fold.has(n.id))n.children?.forEach(c=>tree(c,depth+1))
}
function select(k){multi.clear();if(mode7!==k)mode7=null;id=k;draw()}
function locate(e,r){for(let [k,v] of Object.entries({left:r.x,top:r.y,width:r.w,height:r.h}))e.style[k]=v+'px'}
function resize(){const w=$('workspace'),W=doc.root.width||1920,H=doc.root.height||1080;scale=(!preview&&+$('zoom').value)||Math.max(.04,Math.min((w.clientWidth-32)/W,(w.clientHeight-32)/H));stage.style.transform='scale('+scale+')';stage.style.width=W+'px';stage.style.height=H+'px';$('sheet').style.width=W*scale+'px';$('sheet').style.height=H*scale+'px';document.body.style.setProperty('--width7',W+'px');document.body.style.setProperty('--height7',H+'px');for(const hit of stage.querySelectorAll('.lineHit4'))hit.fit4();
 const bar=$('sheet').querySelector('.parentBar3');if(bar&&L)positionBar3(bar,L.boxes.get(bar.dataset.ref))}

const sample={title:'Sky Path',gameName:'Windspire',pb:'PB   24:36',wr:'WR   21:08',holder:'Nova_7',timer:'12:42.3',seg:'0:40.2',segmentPB:'PB:    4:08',segmentBest:'Best:  3:46',bpt:'Best Possible Time     23:47',sob:'Sum of Best                 22:19',prev:'Previous Segment   −4.8',attempts:'Attempts    202',progress:'5 / 9',currentName:'Sun Gate',platform:'PC',region:'Japan',timing:'Real Time',comparison:'Personal Best',variables:'Standard',pad:'ZL　◉　✚　⊖ ⊕　◎　Ⓧ Ⓐ　ZR',log:'Ⓐ　　Ⓡ　　Ⓧ + ZL　　Ⓑ　　Ⓨ　　Ⓐ'};
function draw(draft4=false){
 refreshSegments8();
 $('sheet').style.position='relative';$('sheet').querySelector('.parentBar3')?.remove();resize();
 L=layout(doc);stage.replaceChildren();stage.classList.toggle('guides',!!id&&!preview&&!stage.classList.contains('hideGuides'));stage.style.setProperty('--accent',accent8());
 const base=make(stage,'div',null,'base'),gameLayer=make(stage,'div',null,'gameLayer'),front=make(stage,'div',null,'front');
 for(let layer of [base,gameLayer,front])layer.style.cssText='position:absolute;inset:0;pointer-events:none';
 if(doc.root.freeInside)for(const layer of [base,gameLayer,front])layer.style.isolation='isolate';
 base.style.background='#17191a';
 if(L.game){
 const {x,y,w,h}=L.game;
 base.style.clipPath='polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+x+'px '+y+'px,'+(x+w)+'px '+y+'px,'+(x+w)+'px '+(y+h)+'px,'+x+'px '+(y+h)+'px,'+x+'px '+y+'px)'
 }
 wall7(base,doc.root);
 for(let n of L.order){
  if(n===doc.root)continue;
  let layer=n.type==='game'?gameLayer:front3(doc,n)?front:base;
  let r=L.boxes.get(n.id),e=make(layer,'div',null,'box');e.dataset.key=n.id;if(n.children)e.classList.add('container');locate(e,r);content(e,n,r);decorate7(e,n,r);
  if(n.type==='pad'||n.type==='log'){
   e.classList.add('external8');
   if(e.nextElementSibling?.classList.contains('decoration'))e.nextElementSibling.classList.add('external8')
  }
  if(doc.root.freeInside&&e.nextElementSibling?.classList.contains('decoration'))e.nextElementSibling.style.zIndex='auto';
  e.onpointerdown=ev=>{ev.stopPropagation();if(ev.button===0){if(ev.ctrlKey||ev.shiftKey)return mark7(n.id,ev);multi.clear();if(n.place!=='flow'&&!locked(doc,n))begin(ev,n,'move');else {
 select(n.id);
 if(n.place==='flow'&&!locked(doc,n)){
  const hint=e=>{if(Math.hypot(e.clientX-ev.clientX,e.clientY-ev.clientY)>5){clear();notice3('自動配置中です。親の移動ボタンか、配置タブの「自由配置」を使ってください。',e)}};
  function clear(){window.removeEventListener('pointermove',hint);for(const k of ['pointerup','pointercancel','blur'])window.removeEventListener(k,clear)}
  window.addEventListener('pointermove',hint);for(const k of ['pointerup','pointercancel','blur'])window.addEventListener(k,clear)
 }
 }}};
  if(!preview&&!output&&n.type==='line'){
   const hit=make(layer,'div',null,'lineHit4');
   hit.style.cssText='position:absolute;pointer-events:auto;cursor:move;touch-action:none';
   hit.fit4=()=>{const w=Math.max(r.w,8/scale),h=Math.max(r.h,8/scale);hit.hidden=Math.min(r.w,r.h)*scale>=8;locate(hit,{x:r.x+(r.w-w)/2,y:r.y+(r.h-h)/2,w,h})};hit.fit4();
   hit.onpointerdown=ev=>{
    const real=document.elementsFromPoint(ev.clientX,ev.clientY).find(t=>t.matches('.box:not(.container)'));
    (real||e).onpointerdown?.(ev)
   }
  }
  e.oncontextmenu=ev=>menu(ev,n);dropTarget(e,n)
 }
 let n=current(),r=L.boxes.get(n.id);
 if(!preview&&id&&r&&visible(doc,n)&&n!==doc.root){
  let outline=make(stage,'div',null,'outline');if(n.children)outline.classList.add('container');else outline.style.borderColor='#9cdafa';locate(outline,r);
  if(!locked(doc,n)){
   if(!drag)parentBar3(n);
   for(let dir of ['r','b','rb']){
    let h=make(outline,'i',null,'handle');h.style.left=dir.includes('r')?(dir==='r'&&n.type==='pb'&&r.x+r.w+20<(doc.root.width||1920)?'calc(100% + 10px)':'100%'):'50%';h.style.top=dir.includes('b')?'100%':'50%';h.style.cursor=dir==='r'?'ew-resize':dir==='b'?'ns-resize':'nwse-resize';h.onpointerdown=e=>begin(e,n,dir)
   }
  }
 }
 if(!preview&&id)for(let p of L.order.filter(t=>t.children)){
  let a=parts(p),v=p.dir==='v';
  for(let i=0;i<a.length-1;i++){
   let c=a[i],q=L.boxes.get(c.id);if(!visible(doc,c)||locked(doc,c))continue;
   let h=make(stage,'div',null,'grip');locate(h,v?{x:q.x,y:q.y+q.h-6,w:q.w,h:12}:{x:q.x+q.w-6,y:q.y,w:12,h:q.h});h.style.cursor=v?'ns-resize':'ew-resize';h.onpointerdown=e=>begin(e,c,v?'b':'r')
  }
 }
 if(draft4===true){window.refresh6?.();return}
 if(!output)helpCanvas8();
 footer7(); window.refresh6?.();
 localUpdate7();if(preview){msg('配信プレビュー　Esc で編集に戻る');return}
 $('tree').replaceChildren();tree(doc.root);inspect();$('undo').disabled=!past.length;$('redo').disabled=!future.length;
 msg(L.warnings.length?'領域不足 '+L.warnings[0]:id?n.name+'　'+(r?r.w+' × '+r.h+(n.place==='flow'&&n!==doc.root?' · 自動配置（配置タブで自由に変更）':''):'非表示'):'キャンバス　·　H ガイド切替')
}
function begin(e,n,dir){
 e.stopPropagation();e.preventDefault();
 if(drag||locked(doc,n))return;
 drag={before:doc,key:id,x:e.clientX,y:e.clientY,r:L.boxes.get(n.id),dir};id=n.id;draw()
}
// Rebase unlocked weights on the actual pixel allocation, keeping other boxes still.
function boundary7(g,d,p,n,s){
 const a=parts(p),next=a[a.indexOf(n)+1];
 if(!next||n.mode==='auto'||next.mode==='auto')return false;
 check(!locked(d,next),'ロック中　'+next.name);
 const boxes=layout(g.before).boxes,k=p.dir==='v'?'h':'w';
 const size=t=>boxes.get(t.id)[k],other=size(next)+size(n)-s;
 check(other>=Math.max(1,next.min)&&other<=next.max,'隣のサイズ制限');
 if(n.mode==='fixed')n.size=s;
 if(next.mode==='fixed')next.size=other;
 if(n.mode==='fill'||next.mode==='fill'){
  const fill=a.filter(t=>t.mode==='fill'&&!t.lock);
  const weights=fill.map(t=>t===n?s:t===next?other:size(t));
  const gcd=(x,y)=>y?gcd(y,x%y):x,unit=weights.reduce(gcd);
  fill.forEach((t,i)=>{t.weight=Math.max(1,weights[i]/unit)})
 }
 return true
}
function attempt(g,dx,dy){
 let d=clone(g.before),n=find(d,id),r=g.r;
 if(n.place==='flow'){
 let p=parent(d,n),v=p.dir==='v',s=(v?r.h+dy:r.w+dx);
 const crossDelta=v?dx:dy,primary=v?dy:dx;
 if(g.dir.includes(v?'r':'b')&&crossDelta){
 let box=layout(g.before).boxes.get(p.id),limit=(v?box.w:box.h)-2*p.pad;
 let next=clamp((v?r.w:r.h)+crossDelta,1,limit);
 n.cross=next===limit?0:next
 }
 if(!g.dir.includes(v?'b':'r')||!primary){if(!crossDelta)return g.before;guard(g.before,d);return d}
 check(s>=Math.max(1,n.min)&&s<=n.max,'サイズ制限');
 if(s===(v?r.h:r.w)){guard(g.before,d);return d}
 if(!boundary7(g,d,p,n,s)){n.size=s;n.mode='fixed'}
 if(n.type==='game')n.link=false;
 if(v&&n.dir==='h')for(let c of parts(n))if(c.type==='game'&&c.link&&!c.lock)c.link=false
 }else if(g.dir==='move'){n.x+=dx;n.y+=dy}
 else {
 const right=g.dir.includes('r'),bottom=g.dir.includes('b');
 if(right)n.w=Math.max(1,r.w+dx);
 if(bottom)n.h=Math.max(1,r.h+dy);
 const q=n.type==='game'&&ratio(n);
 if(q&&(right&&dx||bottom&&dy||g.hold?.x||g.hold?.y)){
  const sx=g.hold?.x,sy=g.hold?.y;
  const width=right&&(!bottom||(sx||sy?!!sx&&(!sy||sx.distance<=sy.distance):Math.abs(dx)>=Math.abs(dy)*q));
  if(width){n.w=Math.max(n.w,Math.ceil(q/2));n.h=Math.round(n.w/q)}
  else{n.h=Math.max(n.h,Math.ceil(.5/q));n.w=Math.round(n.h*q)}
 }
 }
 guard(g.before,d);return d
}
function motion(e){
 if(!drag)return;
 let g=drag,dx=Math.round((e.clientX-g.x)/scale),dy=Math.round((e.clientY-g.y)/scale);g.lastPointer={clientX:e.clientX,clientY:e.clientY,altKey:!!e.altKey};
 g.failure=null;g.drop=null;g.insertLine=null;g.tip?.remove();g.tip=null;
 try{
  if(g.dir==='move'){guide3(g,e);delayFailure3(g,e)}
  if(g.drop||g.failure)g.hold={};
  else [dx,dy]=alignDrag3(g,dx,dy,e);
  doc=attempt(g,dx,dy);draw();
  if(g.dir==='move'){
   if(g.insertLine)stage.append(g.insertLine);
   else paintMagnets3(g)
  }else{
 paintMagnets3(g);const n=current(),b=L.boxes.get(id);g.tip=notice3((n.children?'グループ · ':'要素 · ')+n.name+'　'+b.w+' × '+b.h+' px',e)
 }}
 catch(err){
  let lo=0,hi=Math.max(Math.abs(dx),Math.abs(dy));doc=g.before;
  while(hi-lo>1){let mid=Math.floor((lo+hi)/2),span=Math.max(Math.abs(dx),Math.abs(dy));try{doc=attempt(g,Math.round(dx*mid/span),Math.round(dy*mid/span));lo=mid}catch{hi=mid}}
  draw();msg(err.message)
 }
}
function end(cancel,e){
 if(!drag)return;if(!cancel&&e?.altKey&&drag.lastPointer&&!drag.lastPointer.altKey)motion({...drag.lastPointer,altKey:true});let g=drag;drag=null;clearTimeout(g.wait);g.errorTip?.remove();g.tip?.remove();
 if(!cancel&&!e?.altKey&&g.drop){doc=g.drop;for(const x of lineage(doc,current()))fold.delete(x.id)}
 if(!cancel&&!e?.altKey&&g.failure){cancel=true;notice3(g.failure,e||{clientX:g.x,clientY:g.y})}
 if(cancel){doc=g.before;id=g.key}
 else if(JSON.stringify(doc)!==JSON.stringify(g.before)){past.push([g.before,g.key]);if(past.length>80)past.shift();future=[]}
 draw()
}
window.addEventListener('pointermove',motion);
for(const name of ['keydown','keyup'])window.addEventListener(name,e=>{
 if(e.key==='Alt'&&drag?.lastPointer&&!e.repeat){
  e.preventDefault();motion({...drag.lastPointer,altKey:name==='keydown'})
 }
});
window.addEventListener('pointerup',e=>end(false,e));window.addEventListener('pointercancel',()=>end(true));window.onblur=()=>end(true);
$('workspace').onpointerdown=e=>{if(!drag&&!preview)select(null)};
window.addEventListener('pointerdown',e=>{if(!$('context').contains(e.target))$('context').hidden=true});
window.onkeydown=e=>{
 if(document.querySelector("dialog[open]")||picker7.open||e.isComposing||e.target.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(!preview&&!drag&&!e.ctrlKey&&!e.altKey&&e.key.toLowerCase()==='h'){const off=stage.classList.toggle('hideGuides');draw();msg('ガイド '+(off?'OFF':'ON'));return}
 if(preview){if(e.key==='Escape'){e.stopImmediatePropagation();$('preview').click()}return}
 if(e.key==='Escape'){if(drag){e.stopImmediatePropagation();end(true);return}if(mode7||demo7)return;select(null);$('context').hidden=true;return}
 if(drag||/INPUT|SELECT/.test(e.target.tagName))return;
 if(e.ctrlKey&&e.key.toLowerCase()==='d'&&id){e.preventDefault();multi.size>1?organize7('duplicate'):duplicate()}
 if(e.ctrlKey&&e.key.toLowerCase()==='z'){e.preventDefault();$('undo').click()}
 if(e.ctrlKey&&e.key.toLowerCase()==='y'){e.preventDefault();$('redo').click()}
 if(id&&e.key==='Delete')multi.size>1?organize7('delete'):remove()
};

$('glass').onclick=()=>{$('glass').textContent=document.body.classList.toggle('glass')?'見本画像に戻す':'透過を確認'};
$('preview').onclick=()=>{if(drag)return;preview=!preview;$('glass').hidden=!preview;if(!preview&&document.body.classList.contains('glass'))$('glass').click();document.body.classList.toggle('preview',preview);$('preview').textContent=preview?'編集に戻る':'配信プレビュー';$('context').hidden=true;resize();draw()};
$('position').onchange=draw;let lastXML='';
$('method').onchange=()=>{let pos=$('position').value;setRun(readRun(lastXML,$('method').value));$('position').value=pos;draw()};
$('clearRun').onclick=()=>{lastXML='';$('method').hidden=true;setRun(null)};
$('lss').onclick=()=>pick('.lss',async file=>{try{check(file.size<=32*1024*1024,'32MB以下のファイルを指定してください');let xml=await file.text();let data=readRun(xml);lastXML=xml;$('method').value='RealTime';$('method').hidden=false;setRun(data)}catch(err){msg('読込失敗　'+err.message)}});
new ResizeObserver(resize).observe($('workspace'));$('zoom').onchange=resize;

if(location.protocol==='file:'&&location.search==='?verify'){
 const script=document.createElement('script');script.src='verify.js';script.onload=()=>{let x=document.createElement('script');x.src='live-check.js';document.body.append(x)};document.body.append(script)
}
