// Shared changes are previewed on a draft. Only Apply enters history.
function shared7(p,n){
 const root=doc.root,styles=root.styles||{},palette=root.palette||{};
 const fields=[...$('props').querySelectorAll('[data-caption]')].filter(e=>!['idle','paused','pb','finished','unknown','recover','losing','ahead','behind','best','rw','rh'].includes(e.dataset.field));
 make(p,'p','通常の編集は選択対象だけに反映。◆↺ で上位設定に戻します。');
 btn(p,'全体テーマを編集',()=>source4('theme4',null,fields));
 const select=make(p,'select');select.add(new Option('共有スタイルなし',''));for(const k of Object.keys(styles))select.add(new Option(k,k));select.value=n.styleId||'';
 select.onchange=()=>batch7(a=>a.forEach(t=>{t.styleId=select.value;t.binding4=true}));
 function register(map,label,fn){
  const k=prompt8(label)?.trim();if(!k)return;
  if(Object.hasOwn(Object.prototype,k)||Object.hasOwn(map,k)||k==='undefined')return msg('別の名前を指定してください');
  edit((d,t)=>fn(d,t,k))
 }
 if(selected7().length<=1)btn(p,'現在の外観を登録',()=>register(styles,'スタイル名',(d,t,k)=>{
  d.root.styles??={};const a=d.root.styles[k]={shared4:true};
  for(const input of fields){
   const prop=input.dataset.field;
   for(const key of [prop,prop+'Ref'])if(Object.hasOwn(t.fx||{},key)){a[key]=t.fx[key];delete t.fx[key]}
  }
  if(t.styleId)Object.assign(a,{...styles[t.styleId],...a});
  if(t.type==='timer'&&a.color){t.fx??={};t.fx.color=a.color;t.fx.colorRef=a.colorRef||null}
  t.styleId=k
 }));
 if(n.styleId&&styles[n.styleId])btn(p,'共有元を編集 · '+all(root).filter(t=>t.styleId===n.styleId).length+'件',()=>source4('styles',n.styleId,fields));
 make(p,'p','共有色の定義 · 割り当ては各色の下のプルダウンから行います。');
 for(const k of Object.keys(palette)){
  const b=btn(p,'定義を編集 · '+k,()=>source4('palette',k,fields));b.style.borderLeft='12px solid '+palette[k]
 }
 btn(p,'共有色を登録',()=>register(palette,'共有色名',(d,t,k)=>{d.root.palette??={};d.root.palette[k]=fx(n).color||fx(n).edge||gold7()}));
 manage5(p,root);
 btn(p,'ライブラリへ保存',()=>storePreset('外観',fx(n)))
}
function source4(kind,name,fields){
 const modal=make(document.body,'dialog',null,'library source4'),draft=clone(doc),root=draft.root;
 const palette=kind==='palette',theme=kind==='theme4';
 const target=theme?(root.theme4??={}):palette?root.palette:root.styles[name];
 const scope=all(doc.root).filter(t=>palette?Object.entries(fx(t)).some(([k,v])=>k.endsWith('Ref')&&v===name):(theme?t!==doc.root:t.styleId===name));
 make(modal,'h3',theme?'全体テーマ':(palette?'共有色 · ':'共有元 · ')+name);
 const info=make(modal,'p'),actions=make(modal,'div',null,'line');
 const before=scope.map(t=>fx(t));
 const versions=scope.map(t=>find(draft,t.id));
 const panel=make(modal,'div');
 function update(){
  const changed=versions.filter((t,i)=>{const next=fx(t,root);return Object.keys({...before[i],...next}).some(k=>k!=='shared4'&&next[k]!==before[i][k])}).length;
  info.textContent='対象 '+scope.length+' 件 · 設定変更 '+changed+' 件 · 変更なし '+(scope.length-changed)+' 件';
  const original=doc;
  try{doc=draft;draw(true)}finally{doc=original}
 }
 btn(actions,'適用',()=>{guard(doc,draft);modal.remove();accept(draft,id)});
 btn(actions,'取消',()=>modal.close());
 btn(actions,'左右切替',()=>modal.classList.toggle('left4')).title='編集画面が隠れるときに移動';
 modal.onclose=()=>{modal.remove();draw()};
 if(palette)field7(panel,'色',name,target[name],'color',v=>{target[name]=v;update()});
 else{
  make(panel,'p','変更した項目のみ共有。状態色は個別に設定します。');
  let last,group;
  for(const src of fields){
   const k=src.dataset.field,ref=k+'Ref',color=src.type==='color';
   if(theme&&k==='opacity')continue;
   const title=src.closest('details')?.querySelector('summary')?.textContent||'共通';
   if(last!==title){group=section7(panel,title,!last);last=title}
   const row=make(group,'label',src.dataset.caption),input=src.cloneNode(true);
   row.append(input);input.removeAttribute('data-field');
   const reset=btn(row,'↺',()=>{delete target[k];delete target[ref];sync();update()});numericReset8(input);
   let pick;
   if(color&&root.palette){
    pick=make(group,'select',null,'ref4');pick.add(new Option('直接指定',''));
    for(const c of Object.keys(root.palette))pick.add(new Option(c,c));
    pick.onchange=()=>{if(!theme&&k==='color')target.shared4=true;target[ref]=pick.value||null;target[k]=root.palette[pick.value]||input.value;sync();update()}
   }
   function sync(){
    reset.disabled=!Object.hasOwn(target,k);
    row.classList.toggle('defined4',!reset.disabled);
    input.value=root.palette?.[target[ref]]||target[k]|| (target[k]===0?0:src.value);
    input.checked=target[k]??src.checked;
    if(pick)pick.value=target[ref]||''
   }
   sync();
   input.onchange=()=>{
    if(input.type==='number'&&(!input.value||!input.validity.valid)){sync();return}
    if(!theme&&k==='color')target.shared4=true;
    target[k]=input.type==='checkbox'?input.checked:input.type==='number'?input.valueAsNumber:input.value;
    if(color)target[ref]=null;
    sync();update()
   }
   btn(row,'採用',()=>input.onchange()).title='この値を共有する'
  }
 }
 modal.showModal();update()
}

const patterns4={solid:'実線',dashed:'破線',dotted:'点線'};
const marks4={solid:'塗り',open:'中抜き',double:'二重菱形',pair:'大小のペア'};
const spots4={'':'なし',start:'始点',center:'中央',end:'終点',both:'両端',all:'両端と中央'};
function diamond4(host,x,y,f,ink,size=f.markSize??12){
 const mark=make(host,'i');mark.style.cssText='position:absolute;transform:rotate(45deg)';
 locate(mark,{x:x-size/2,y:y-size/2,w:size,h:size});
 if(['open','double'].includes(f.markKind)){
  mark.style.border=Math.min(size/4,f.markStroke||1)+'px solid '+ink;
  if(f.markKind==='double')diamond4(host,x,y,{...f,markKind:'open'},ink,size*.52)
 }else mark.style.background=ink
}
function spotsOn4(host,f,x,y,len,vertical,ink){
 if(!f.spots||len<=0)return;
 const size=f.markSize??12,pair=f.markKind==='pair',pad=Math.min(len/2,Math.ceil(size*.71)+(f.markOffset||0));
 const put=(t,s)=>diamond4(host,x+(vertical?0:t),y+(vertical?t:0),f,f.markColor||ink,s);
 for(const key of ['start','center','end']){
  if(f.spots!==key&&f.spots!=='all'&&!(f.spots==='both'&&key!=='center'))continue;
  const at=key==='start'?pad:key==='end'?len-pad:len/2;
  put(at,size);if(pair)put(clamp(at+(key==='end'?-1:1)*size*1.25,pad,len-pad),size*.55)
 }
}
function rule4(host,f,x,y,len,vertical,ink){
 const w=f.stroke??1,gap=f.lineGap??3;
 if(!w||!len)return;
 for(let j=0;j<(f.double?2:1);j++){
  const el=make(host,'i'),mid=(f.double?(j-.5)*(gap+w):0)-w/2;
  el.style.position='absolute';
  locate(el,{x:x+(vertical?mid:0),y:y+(vertical?0:mid),w:vertical?w:len,h:vertical?len:w});
  el.style[vertical?'borderLeft':'borderTop']=w+'px '+(patterns4[f.dash]?f.dash:'solid')+' '+(j?f.inner||ink:ink)
 }
 spotsOn4(host,f,x,y,len,vertical,ink)
}
function divider4(row,c,f,r,now,last,bottom=false){
 const grouped=c.groupEnd||/^\{.+?\}/.test(c.name);
 const first=!row.previousElementSibling;
 if(!bottom&&first&&f.firstMode==='hide'){row.style.borderTopColor='transparent';return}
 const k=bottom?'bottom':first&&f.firstMode==='custom'?'first':[now&&'now',last&&'last',grouped&&'group','normal'].find(k=>k&&f[k+'Rule']);
 if(!k)return;
 row.style.position='relative';if(!bottom)row.style.borderTopColor='transparent';
 const host=make(row,'i');host.style.cssText='position:absolute;left:0;top:0;pointer-events:none';
 host.style.opacity=(f.edgeAlpha??100)/100;
 const s={stroke:f[k+'Width']??1,dash:f[k+'Dash'],double:f[k+'Double'],spots:f[k+'Spots'],markKind:f[k+'Mark'],markSize:f[k+'Size']??7};
 const inset=Math.min(r.w/2,f[k+'Inset']||0);
 if(bottom){
  host.className='bottom8';host.style.top='100%';
  const margin=Math.max(s.double?s.stroke+1.5:s.stroke/2,s.spots?Math.ceil(s.markSize*.71):0);
  rule4(host,s,inset,-margin,r.w-2*inset,false,f.bottomColor||gold7());return
 }
 rule4(host,s,inset,Math.max(0,s.stroke/2-1,!row.previousElementSibling?Math.max(s.spots?Math.ceil(s.markSize*.71):0,s.double?s.stroke+1.5:0):0),r.w-2*inset,false,f[k+'Color']||gold7())
}
function line4(e,n,f){
 const r=L.boxes.get(n.id),v=f.axis4==='v'||(!f.axis4&&r.h>r.w);
 const host=make(e.parentElement,'div',null,'decoration');host.dataset.owner=n.id;
 host.style.opacity=Number(e.style.opacity)*(f.edgeAlpha??100)/100;
 const pad=f.lineInset||0,len=Math.max(0,(v?r.h:r.w)-2*pad);
 rule4(host,{...f,stroke:f.stroke??Math.min(r.w,r.h)},r.x+(v?r.w/2:pad),r.y+(v?pad:r.h/2),len,v,f.edge||f.bg||gold7())
}
function rowAlpha4(row,f){
 if(f.textAlpha!=null)for(const child of row.children)if(child.tagName==='STRONG')child.style.opacity=f.textAlpha/100;
 if(f.bgAlpha!=null)row.style.backgroundColor='color-mix(in srgb,'+row.style.backgroundColor+' '+f.bgAlpha+'%,transparent)';
 if(f.edgeAlpha!=null)row.style.borderTopColor='color-mix(in srgb,'+(row.style.borderTopColor||'#363537')+' '+f.edgeAlpha+'%,transparent)'
}
