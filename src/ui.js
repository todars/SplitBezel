let tab7=0,multi=new Set(),copied7=null,clipboard7=null,mode7=null,snap7=false,magnet3=true;
function selected7(){return all(doc.root).filter(n=>multi.has(n.id)||n.id===id)}
function mark7(k,event){
 if(!event.ctrlKey&&!event.shiftKey){select(k);return}
 if(event.shiftKey&&id){
 const list=all(doc.root).map(n=>n.id),a=list.indexOf(id),b=list.indexOf(k);
 multi=new Set(list.slice(Math.min(a,b),Math.max(a,b)+1))
 }else{if(id)multi.add(id);if(multi.has(k))multi.delete(k);else multi.add(k)}
 id=[...multi].at(-1)||null;draw()
}
function picked7(d){
 const ids=new Set(selected7().map(t=>t.id));
 return all(d.root).filter(n=>ids.has(n.id)&&!lineage(d,n).slice(1).some(a=>ids.has(a.id)))
}
function batch7(fn){
 edit(d=>{const a=picked7(d);check(a.length&&!a.some(n=>locked(d,n)),'ロックを解除してください');return fn(a,d)})
}
function organize7(action){
 batch7((a,d)=>{
  check(!a.includes(d.root),'ルートは選べません');
  if(action==='delete'||action==='duplicate'){
   for(const t of a){
    const p=parent(d,t),i=p.children.indexOf(t);
    if(action==='delete')p.children.splice(i,1);
    else p.children.splice(i+1,0,renew7(clone(t)))
   }if(action==='delete'){multi.clear();return null}return
  }
  const p=parent(d,a[0]);check(a.every(n=>parent(d,n)===p),'同じ親の中で選択してください');
  if(['h','v'].includes(action)){
   if(a.every(t=>t.place!=='flow')){
    const boxes=a.map(t=>L.boxes.get(t.id)),x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y));
    const w=Math.max(...boxes.map(b=>b.x+b.w))-x,h=Math.max(...boxes.map(b=>b.y+b.h))-y;
    const g=group('自由配置','v',h,a,{freeInside:true}),i=p.children.indexOf(a[0]);
    freeze3(g,{x,y,w,h},L.boxes.get(p.id));
    a.forEach((t,j)=>freeze3(t,boxes[j],{x,y}));
    p.children=p.children.filter(t=>!a.includes(t));p.children.splice(i,0,g);multi.clear();return g.id
   }
   check(a.every(n=>n.place==='flow'),'自動配置の要素を選択してください');
   const i=p.children.indexOf(a[0]),size=a.reduce((s,n)=>s+L.boxes.get(n.id)[p.dir==='v'?'h':'w'],0);
   p.children=p.children.filter(n=>!a.includes(n));
   const g=group(action==='h'?'横並び':'縦並び',action,size,a);
   for(const n of a){n.mode='fill';n.weight=1;n.min=0;n.cross=0}
   p.children.splice(i,0,g);multi.clear();return g.id
  }
  check(a.every(n=>n.place!=='flow'&&L.boxes.has(n.id)),'自由配置の要素で使えます');
  const axis=action[0],size=axis==='x'?'w':'h',b=L.boxes.get(a[0].id);
  if(action.endsWith('gap')){
   a.sort((x,y)=>L.boxes.get(x.id)[axis]-L.boxes.get(y.id)[axis]);
   let pos=L.boxes.get(a[0].id)[axis],last=L.boxes.get(a.at(-1).id);
   const step=(last[axis]+last[size]-pos-a.reduce((s,n)=>s+n[size],0))/(a.length-1);
   for(const n of a){n[axis]+=Math.round(pos)-L.boxes.get(n.id)[axis];pos+=n[size]+step}
  }else for(const n of a){
   if(action.endsWith('size'))n[size]=b[size];
   else n[axis]+=Math.round(b[axis]-L.boxes.get(n.id)[axis]+(b[size]-n[size])*Number(action.slice(1)))
  }
 })
}
const edgeOptions7={'':'なし',trbl:'全周',lb:'左・下',t:'上',b:'下',l:'左',r:'右',lr:'左右',tb:'上下',tl:'上・左',tr:'上・右',rb:'右・下',trl:'上・右・左',trb:'上・右・下',tbl:'上・下・左',rbl:'右・下・左'};
function normalizeEdges7(value=''){
 const a=new Set(value);
 return Object.keys(edgeOptions7).find(s=>s.length===a.size&&[...s].every(k=>a.has(k)))||''
}
function numericReset8(input){
 if(input.type!=='number')return;
 const row=input.parentNode,reset=row.querySelector('button');
 row.classList.add('numeric8');if(reset)row.insertBefore(reset,input)
}
function field7(p,label,key,value,options,onchange){
 const row=make(p,'label',label),input=make(row,options&&typeof options==='object'?'select':'input');
 if(input.tagName==='SELECT')opts(input,options);
 else input.type=options||'text';
 input.value=value??'';input.dataset.field=key;
 if(input.type==='checkbox')input.checked=!!value;
 input.onchange=()=>{
  if(input.type!=='number')return onchange(input.type==='checkbox'?input.checked:input.value);
  const v=input.valueAsNumber;
  if(!input.value||!input.validity.valid||!Number.isFinite(v)){
   input.value=value;msg(label+' は '+input.min+' ～ '+input.max+'（刻み '+input.step+'）');return
  }
  if(v!==Number(value)||input.dataset.mixed==='1')onchange(v)
 };
 if(input.type==='number')Object.assign(input,{min:0,max:key==='delay'?1000:7680,step:1});
 if(['width','height'].includes(key))input.min=240;
 return input
}
function section7(parent,title,open=false){
 const panel=make(parent,'details');panel.open=open;make(panel,'summary',title);return panel
}
function inspect(){
 stage.classList.toggle('design8',tab7===2&&!preview&&!output);
 const p=$('props'),n=current(),old=p.dataset.key===n.id?p.scrollTop:0;
 const opened=p.dataset.key===n.id?[...p.querySelectorAll('details[open] > summary')].map(e=>sourceText8(e.firstChild)):[];
 p.dataset.key=n.id;
 basic7();
 const items=[...p.children],tabs=make(p,'div',null,'tabs'),body=make(p,'div');
 const many=selected7().length>1;
 if(many)make(tabs,'small',selected7().length+' 件を選択中');
 ['内容','配置','デザイン','詳細'].forEach((name,i)=>btn(tabs,name,()=>{tab7=i;inspect();p.scrollTop=0}).classList.toggle('active',i===tab7));
 let groupIndex=0;
 for(const e of items.slice(2)){
  const t=e.firstChild?.textContent||'';
  if(e.tagName==='H3')groupIndex=t==='区間表'?0:t==='文字'?9:t==='操作'?3:1;
  if(t==='比率'||t==='親')groupIndex=1;
  if(e.classList.contains('line')&&e.querySelector('button')&&e.textContent.includes('ロック')||t==='非表示時'||t==='名前'){p.insertBefore(e,tabs);continue}
  if(groupIndex!==tab7||many)e.remove();else body.append(e)
 }
 if(!many&&locked(doc,n))return; if(['pad','log'].includes(n.type)&&document.body.classList.contains('noInputs')){make(body,'p','入力設定を非表示にしています。上部の「設定」→「入力設定を表示」で再表示できます。');return}
 const f=fx(n);
 let area=body;
 function control(label,k,def,opt,transform=v=>v){
  const val=k==='edges'?normalizeEdges7(f[k]):f[k]??def;
  const input=field7(area,label,k,val,opt,v=>batch7(a=>{for(const t of a){t.fx??={};t.fx[k]=transform(v);if(['gradient','angle','pattern','fit','repeat'].includes(k))t.fx.layers4=true;if(opt==='color')t.fx[k+'Ref']=null;else delete t.fx[k+'Ref']}}));
  if(many&&selected7().some(t=>(fx(t)[k]??def)!==val)){input.dataset.mixed='1';input.title='混在';input.placeholder='混在';if(input.type==='checkbox')input.indeterminate=true;else if(input.type!=='color')input.value=''}
  input.dataset.caption=label;
  const own=Object.hasOwn(n.fx||{},k);
  const origin=own?'個別指定':Object.hasOwn(doc.root.styles?.[n.styleId]||{},k)?'共有 · '+n.styleId:n!==doc.root&&Object.hasOwn(doc.root.theme4||{},k)?'全体テーマ':'標準';
  input.parentNode.title=origin+(f[k+'Ref']?' · '+f[k+'Ref']:'');
  if(own||many&&selected7().some(t=>Object.hasOwn(t.fx||{},k)))btn(input.parentNode,'◆↺',()=>batch7(a=>a.forEach(t=>{delete t.fx?.[k];delete t.fx?.[k+'Ref']}))).title='個別指定を解除';
  numericReset8(input);
  return input
 }
 const num=(l,k,v,max=512,min=0)=>Object.assign(control(l,k,v,'number'),{min,max,step:['leading','tracking'].includes(k)?0.1:1});
 const color=(l,k,v)=>{
 const input=control(l,k,v,'color');
 const label=input.parentNode,row=make(area,'div',null,'colorRow8');
 row.append(label);
 const more=btn(row,'…',null);
 for(const reset of label.querySelectorAll('button'))row.append(reset);
 more.setAttribute('aria-haspopup','dialog');
 more.onmousedown=e=>{if(e.button===0)e.preventDefault()};
 more.title='HEX・RGB・HSL・履歴';more.type='button';more.setAttribute('aria-label',l+'の詳細');more.onclick=e=>{e.preventDefault();e.stopPropagation();colorPanel7(l,input.value,value=>{input.value=value;input.onchange()})};
 if(Object.keys(doc.root.palette||{}).length){
  const pick=make(area,'select',null,'ref4');pick.title=l+' の共有色';pick.add(new Option(l+' · 直接指定',''));
  for(const name of Object.keys(doc.root.palette))pick.add(new Option('↗ '+name,name));
  pick.value=f[k+'Ref']||'';
  pick.onchange=()=>batch7(a=>a.forEach(t=>{t.fx??={};t.fx[k]=doc.root.palette?.[pick.value]||input.value;t.fx[k+'Ref']=pick.value||null}))
 }
 input.parentNode.style.gridTemplateColumns='84px minmax(0,1fr) auto auto'
 };
 const yes=(l,k,v=false)=>control(l,k,v,'checkbox');
 if(many&&tab7!==2){
  for(const [k,l] of [['hide','非表示'],['collapse','非表示時に詰める'],['lock','ロック']])field7(body,l,k,n[k],'checkbox',v=>edit(d=>{for(const t of picked7(d)){check(t!==d.root);if(k!=='lock')check(!locked(d,t));t[k]=v}},true));
  const box=make(body,'div',null,'line');
  for(const [k,l] of Object.entries({...(selected7().every(t=>t.place!=='flow')?{h:'グループ化'}:{h:'横に並べる',v:'縦に並べる'}),x0:'左', 'x0.5':'中央',x1:'右',y0:'上','y0.5':'中段',y1:'下',xgap:'横等間隔',ygap:'縦等間隔',xsize:'同じ幅',ysize:'同じ高さ',duplicate:'複製',delete:'削除'}))btn(box,l,()=>organize7(k));
  return
 }
 if(tab7===0){
  if(n===doc.root){
   btn(body,'初期配置と保存部品',library7);
   btn(body,'カテゴリー連動・手動WR',rulesUI7);
  }
  if(n.type==='text')variablePanel5(body,n);
  if(['wr','holder'].includes(n.type))make(body,'p','初期状態では自動取得せず、「カテゴリーと記録」で手入力した記録を表示します。');
  if(n.children)btn(body,'グループを保存',()=>storePreset('グループ',n));
  if(n.type==='splits'){
   control('行の調整','rowMode','count',{count:'行数固定',height:'高さ固定',auto:'自動'});
   if(f.rowMode==='height')num('行高','rowHeight',52,500,16);
   if(f.rowMode==='auto'){num('最小行','minRows',3,24,2);num('最大行','maxRows',12,24,2)}
   btn(body,'1行のレイアウトを編集',()=>enter7(n));
   const cols=control('比較列（,区切り）','columns','PB');
   const names=new Set(['PB',...(snapshot?.rows||run?.rows||demoRows).flatMap(row=>Object.keys(row.comparisons||{}))]);
   const dl=make(body,'datalist');dl.id='comparisonNames7';cols.setAttribute('list',dl.id);
   for(const name of names)dl.append(new Option(name,name));
   const unknown=cols.value.split(',').map(s=>s.trim()).filter(c=>c&&!names.has(c));
   if(unknown.length)make(body,'small','現在のデータにない比較列 · '+unknown.join(', '),'error');
   field7(body,'Subsplits の記号を省略（配置全体）','hideSubsplitMarkers',doc.root.hideSubsplitMarkers===true,'checkbox',on=>edit(d=>{if(on)d.root.hideSubsplitMarkers=true;else delete d.root.hideSubsplitMarkers}));
   area=section7(body,'列幅・余白');
   num('左余白 px','padL5',6);num('右余白 px','padR5',6);yes('映像枠を加算','avoid5');
   num('列間隔 px','gap5',7);num('差分列 px','diff5',0);num('タイム列 px','time5',0);
   const aligns={right:'右揃え',center:'中央揃え',left:'左揃え'};
   control('差分の揃え','diffAlign5','right',aligns);
   control('タイムの揃え','timeAlign5','right',aligns);
   make(area,'small','揃えの違いを出すには文字より広い列幅を指定します。');
   make(area,'small','列幅 0 は自動。映像枠は左右に接する外線の幅を加算します。');area=body;
   if(mode7===n.id){num('区間名 px','size',20);yes('時刻非表示','noTime');yes('区間名非表示','noName')}
  }else if(['pad','log'].includes(n.type)){
   if(!inputEnabled8)make(body,'small','外部入力はOFFです。「設定」から受信を開始できます。');btn(body,demo7?'デモ停止':'入力デモ（編集のみ）',()=>{demo7=!demo7;if(demo7)lastMode7='demo';draw()});
   btn(body,'プリセットとして保存',()=>storePreset(n.type,n));btn(body,'読み込み',library7);
   if(n.type==='log'){
    control('形式','view','icons',{icons:'アイコン',timeline:'時間軸',text:'文字列'});
    control('向き','dir','right',{right:'右へ',left:'左へ',up:'上へ',down:'下へ'});
    num('保持 ms','duration',1500,4000,100);num('最大件数','limit',14,64,1);
    num('同時押し ms','window',0,150);yes('連打集約','merge');yes('保持中強調','held');
    control('表示順','keys','A B X Y L R ZL ZR + − LS RS');control('同時記号','symbol','+');num('間隔','spacing',24);num('減光下限 %','fade',18,100)
   }
  }else if(!n.children&&!['line','image','space'].includes(n.type)&&!(n.type==='text'&&n.expand5)){
   control('表示','form','both',{both:'項目と値',spread:'両端揃え',value:'値のみ',label:'項目のみ'});
   control('項目名','label','');
   if(['pb','segmentPB'].includes(n.type))control('比較名','compare','PB');
   if(n.type==='variables')control('変数名','varKey','');
   if(keys7[n.type]){num('小数桁','digits',['timer','seg'].includes(n.type)?1:0,3);num('完走時','finish',2,3);yes('分を表示','minutes');yes('時を表示','hours');yes('正符号','plus');control('欠損','empty','—')}
  }
 }
 if(tab7===1){
  const actual=L.boxes.get(n.id);
  if(actual&&n.dir==='h'&&n.children&&parts(n).some(t=>t.type==='game'&&t.link&&ratio(t)&&t.mode==='fill'))make(body,'small','映像比率連動中 · 実効高さ '+actual.h+' px');
  if(n.place!=='flow')alignPanel7(body,n);
  if(n===doc.root)field7(body,'吸着先の外枠','snapOuter5',snapOuter5,'checkbox',v=>{snapOuter5=v}).title='辺の代わりに枠線の外端へ吸着。菱形は除外。この画面のみ';
  if(n===doc.root)for(const [k,l,v] of [['width','幅',1920],['height','高さ',1080]])field7(body,l,k,n[k]||v,'number',x=>edit((d,t)=>{t[k]=clamp(x,240,7680)}));
  if(n.type==='game'){num('任意比 幅','rw',16,1000,1);num('任意比 高','rh',9,1000,1)}
 }
 if(tab7===2){
  const row=make(body,'div',null,'line');
  btn(row,'外観コピー',()=>{copied7=clone(n.fx||{});msg('外観をコピーしました')});
  btn(row,'貼付',()=>{if(copied7)batch7(a=>a.forEach(t=>t.fx=clone(copied7)))});
  num('全体の不透明度 %','opacity',100,100);
  area=section7(body,'部位別の不透明度');
  const opacity8=num('背景 %','bgAlpha',100,100);
  if(!many&&n!==doc.root&&!f.bg&&!f.gradient&&!f.image&&!f.pattern&&n.type!=='splits'){
   opacity8.disabled=true;make(area,'small','背景・画像で色や画像を設定すると背景の不透明度を変更できます。')
  }num('文字 %','textAlpha',100,100);num('線・装飾 %','edgeAlpha',100,100);
  make(area,'small','親・全体・部位の順で掛け合わせます。◆↺ で個別指定を解除');area=body;
  if(['pad','log'].includes(n.type)){
   color('通常','normal',gold7());color('押下','press','#52d9fa');color('文字','letters','#e7edf0');color('スティック','stick','#687883');num('線幅','lineWidth',2,10,1);num('文字倍率 %','textScale',100,200,40)
  }else if(!n.children&&!['game','line','image'].includes(n.type)||many){
   area=section7(body,'文字',true);
   const font=control('フォント','family','Segoe UI');font.setAttribute('list','fonts7');
   savePart4(area,'文字',f);
   if(window.queryLocalFonts)btn(area,'PCフォント読込',async()=>{try{for(const name of new Set((await queryLocalFonts()).map(x=>x.family)))$('fonts7').append(new Option(name,name))}catch{msg('フォント名を直接入力できます')}});
   num('サイズ 0=自動','size',0);control('太さ','weight','600',{400:'標準',600:'中太',700:'太字',900:'極太'});
   if(n.type==='timer')make(area,'small',f.color?'固定色を使用中。↺で状態色に戻せます':'状態色に従います。文字色の指定で固定色になります');
   color('文字色','color',baseInk8(n));control('揃え','align',['timer','seg'].includes(n.type)?'end':'center',{start:'左',center:'中央',end:'右'});
   const typography=area;area=section7(typography,'文字の詳細調整');
   control('はみ出し','overflow','shrink',{shrink:'縮小',wrap:'折返し',ellipsis:'省略',clip:'隠す'});
   num('縮小下限','lower',10);num('縁取り','outline',0,12);color('縁の色','outlineColor','#141414');yes('影','shadow');num('文字間隔','tracking',0,64,-64);num('行間倍率','leading',1,6,0.1);
   num('小数倍率 %','decimal',100,150,25);color('小数色','fraction','#edf1f2');area=typography;
   if(n.type!=='splits'){
    num('左余白 px','padL5',f.form==='spread'?7:0);num('右余白 px','padR5',f.form==='spread'?7:['timer','seg'].includes(n.type)?6:0);
    area=section7(body,'文字装飾');
    control('飾り','adorn','',ornaments4);
    control('対象','adornTarget','both',{both:'項目と値',label:'項目名',value:'値'});
    control('位置','adornSide','both',{both:'両側',left:'左',right:'右'});
    num('大きさ','adornSize',9,96,2);num('間隔','adornGap',6,100);color('飾りの色','adornInk',gold7());
    savePart4(area,'文字装飾',f)
   }
  }
  if(['splits','timer'].includes(n.type)){
   area=section7(body,'状態色');
   if(n.type==='timer')for(const [k,l,c] of [['idle','開始前','#afb6bb'],['paused','一時停止','#b5abbf'],['pb','PB更新','#66ddbf'],['finished','完走','#edf1f2'],['unknown','比較なし','#61cbe9'],['recover','遅れを挽回','#ffbe79'],['losing','先行幅減少','#9dd4e5']])color(l,k,c);
   for(const [k,l,c] of [['ahead','先行','#61cbe9'],['behind','遅れ','#ffa55c'],['best','区間ベスト','#f9d762'],['current','現在行','#395965'],['passed','通過済','#181818'],['future','未通過','#181818'],['skipped','スキップ','#302c28'],['final','最終','#181818'],['pinLine','最終罫線','#899296']])if(n.type==='splits'||['ahead','behind'].includes(k))color(l,k,c)
  }
  const rows8=n.type==='splits'&&section7(body,'行ごとの見た目');
  if(rows8)for(const [k,l] of [['current','現在'],['passed','通過済'],['skipped','スキップ'],['future','未通過']]){
   area=section7(rows8,l+'の行');color('文字',k+'Ink','#edf1f2');color('罫線',k+'Line','#363537');control('太さ',k+'Weight','700',{400:'標準',600:'中太',700:'太字'})
  }
  if(n.type!=='line'||!f.rule4){
  area=section7(body,'背景・画像',true);
  body.querySelector('details').before(area);
  field7(area,'背景色を使用','useBg8',!!f.bg,'checkbox',on=>batch7(a=>a.forEach(t=>{
   t.fx??={};t.fx.bg=on?(fx(t).bg||'#181818'):'';t.fx.bgRef=null
  })));
  if(!f.bg)make(area,'small','単色は未設定です。背景色を使用するか、色を選んでください。');
  color(f.bg?'背景':'背景（候補）','bg','#181818');color('グラデーション','gradient','#254451');num('角度','angle',90,360);yes('地紋','pattern');
  if(n.type!=='game'){
   control('グラデーション方式','gradMode','linear',{linear:'線形',radial:'円形',off:'無効'});
   num('グラデーション不透明度 %','gradAlpha',100,100);
   if(f.pattern){
    control('地紋の種類','texture','lattice',textures4);color('地紋の色','patternInk',gold7());
    num('間隔 px','tile',44,512,4);num('線幅 px','patternWidth',1,16,1);num('地紋不透明度 %','patternAlpha',8,100);
    control('重ね方','blend4','normal',{normal:'通常',multiply:'乗算',screen:'スクリーン',overlay:'オーバーレイ'})
   }
   savePart4(area,'背景',f)
  }
  btn(area,'画像を取り込む',()=>pick('image/png,image/jpeg,image/gif,image/webp',async file=>{const key=n.id;try{const asset=await asset7(file);if(current().id===key)edit((d,t)=>{t.fx??={};t.fx.image=asset;t.fx.layers4=true})}catch(e){msg(e.message)}}));
  if(f.image){btn(area,'画像解除',()=>edit((d,t)=>{delete t.fx?.image}));control('表示','fit','contain',{contain:'収める',cover:'埋める',auto:'原寸',stretch:'引き伸ばす'});
  if(n.type!=='game'){
   num('画像不透明度 %','imageAlpha',100,100);num('画像倍率 %','imageScale',100,500,1);
   num('水平位置 %','posX',50,100);num('垂直位置 %','posY',50,100);
   for(const [k,l] of Object.entries({T:'上',R:'右',B:'下',L:'左'}))num('切抜き '+l+' %','crop'+k,0,99);
   if((f.cropT||0)+(f.cropB||0)>=100||(f.cropL||0)+(f.cropR||0)>=100)make(area,'small','切抜きが100%以上のため画像が見えません','error')
  };yes('繰り返す','repeat');if(n.type==='image'){num('回転','rotation',0,360);yes('左右反転','flipX');yes('上下反転','flipY')}}
   }
  const line=n.type==='line',rect=L.boxes.get(n.id);
  area=section7(body,line?'独立線':'枠線・装飾',line||n.type==='game');
  if(line&&!f.rule4)btn(area,'独立線の装飾を有効にする',()=>edit((d,t)=>{t.fx??={};t.fx.rule4=true;t.fx.edge??=f.bg||gold7()}));
  if(line&&f.rule4){
   control('向き','axis4','',{'':'長辺に合わせる',h:'横',v:'縦'});
   num('両端の余白','lineInset',0);
   if(rect&&warning7().some(([t,m])=>t===n&&m.includes('装飾')))make(area,'small','装飾が切れます。線を画面端から離してください。','error');
   if(n.place!=='flow')btn(area,'縦横を入れ替え',()=>edit((d,t)=>{[t.w,t.h]=[t.h,t.w];if(f.axis4)t.fx.axis4=f.axis4==='h'?'v':'h'}))
  }else{
  
  control('辺','edges','',edgeOptions7);
  const sides=make(area,'div',null,'sides8');
  for(const [k,l] of Object.entries({t:'上',r:'右',b:'下',l:'左'}))field7(sides,l,k,f.edges?.includes(k),'checkbox',v=>batch7(a=>a.forEach(t=>{t.fx??={};t.fx.edges=normalizeEdges7((fx(t).edges||'').replace(k,'')+(v?k:''));t.fx.stroke??=2})));
  const edgeArea=make(area,'div');edgeArea.hidden=!many&&!f.edges;area=edgeArea;
  control('位置','edgeMode','out',{out:'外側',mid:'中央',in:'内側'});num('角丸','radius',0);
  if(f.edges&&rect&&warning7().some(([t,m])=>t===n&&m.includes('装飾'))){
   make(area,'small','画面端で装飾が切れます','error');
   btn(area,'枠を内側に収める',()=>edit((d,t)=>{t.fx??={};t.fx.edgeMode='in'}))
  }
  }
  const preset=make(area,'select');preset.title='線のプリセット';
  opts(preset,{'':'線のプリセット',plain:'シンプル',dash:'破線',double:'二重線',gem:'中央菱形',pair:'両端ペア'});
  preset.onchange=()=>{const k=preset.value;if(k)batch7(a=>a.forEach(t=>{
   t.fx??={};Object.assign(t.fx,{dash:k==='dash'?'dashed':'solid',double:k==='double',spots:k==='gem'?'center':k==='pair'?'both':'',markKind:k==='pair'?'pair':'solid'});
   if(t.type==='line'){t.fx.rule4=true;t.fx.edge??=fx(t).bg||gold7()}
   else if(!fx(t).edges)t.fx.edges='trbl'
  }))};
  num('線幅','stroke',line&&rect?Math.min(rect.w,rect.h):2,40);color('線色','edge',gold7());
  control('線種','dash','solid',patterns4);yes('二重線','double');const ruleArea=area;area=make(area,'div');area.hidden=!many&&!f.double;
  num('二重線の間隔','lineGap',f.spacing??3,50);color('内側の線色','inner',f.edge||gold7());area=ruleArea;
  if(!line){
   area=section7(body,'辺ごとの線色');area.hidden=!many&&!f.edges;
   for(const [k,l] of Object.entries({t:'上',r:'右',b:'下',l:'左'}))color(l,'edge'+k,f.edge||gold7())
  }
  area=section7(body,'菱形装飾');area.hidden=!many&&!line&&!f.edges;
  if(!line){
   yes('角に表示','diamond');
   if(f.diamond){
    for(const [k,l] of Object.entries({tl:'左上',tr:'右上',bl:'左下',br:'右下'}))yes(l,'corner'+k,true);
    num('角から内側','cornerInset',0);make(area,'small','隣り合う2辺を表示した角に付きます。')
   }
  }
  control('線上の位置','spots','',spots4);control('形','markKind','solid',marks4);
  color('菱形の色','markColor',f.edge||gold7());num('一辺 px','markSize',12,96,1);num('輪郭 px','markStroke',1,12,1);num('端からの間隔','markOffset',0);
  if(n.type==='splits'){
   for(const [k,l] of Object.entries({first:'表示先頭',normal:'通常',now:'現在区間',last:'最終区間',group:'区間グループ',bottom:'末尾の区切り線'})){
    area=section7(body,k==='bottom'?l:'区切り線 · '+l);
    if(k==='first'){
     control('上の線','firstMode','inherit',{inherit:'行の設定に従う',hide:'非表示',custom:'個別設定'});
     if(f.firstMode!=='custom')continue
    }else{yes('装飾を使用',k+'Rule');if(!f[k+'Rule'])continue}
    color('色',k+'Color',gold7());num('太さ',k+'Width',1,20);
    control('線種',k+'Dash','solid',patterns4);yes('二重線',k+'Double');
    num('左右の余白',k+'Inset',0);control('菱形位置',k+'Spots','',spots4);control('形',k+'Mark','solid',marks4);num('一辺 px',k+'Size',7,48,1);savePart4(area,'区切り線',f)
   }
  }
  savePart4(area,'線・菱形',f);
  area=section7(body,'共有スタイル・色');shared7(area,n)
 }
 if(tab7===3){
  if(n===doc.root)btn(body,'テーマを保存',()=>storePreset('テーマ',{theme4:n.theme4||{},defaults:n.defaults||{},palette:n.palette||{},styles:n.styles||{},themeName:doc.theme}));
  if(n.type==='splits'){control('現在行の差','live','threshold',{threshold:'指定秒前',always:'常時',off:'非表示'});num('何秒前','before',0,3600)}
  if(['pad','log'].includes(n.type))field7(body,'共通遅延 ms','delay',doc.root.delay||0,'number',v=>edit(d=>{d.root.delay=Math.min(1000,v)}));
  btn(body,'外観を初期化',()=>batch7(a=>a.forEach(t=>{delete t.fx;delete t.styleId})))
 }
 for(const det of p.querySelectorAll('details'))if(opened.includes(det.firstChild.textContent))det.open=true;p.scrollTop=old
}

let lastMode7='table';
function exitMode7(){
 if(demo7&&(!mode7||lastMode7==='demo'))demo7=false;
 else mode7=null;
 draw()
}
function enter7(n){
 lastMode7='table';
 mode7=n.id;id=n.id;tab7=0;draw()
}
function footer7(){
 $('mode7').hidden=!mode7&&!demo7;
 $('modeLabel').textContent=[mode7?'区間表の共通行を編集中':'',demo7?'入力デモ · OBSには送信しません':''].filter(Boolean).join(' ／ ');
 $('mode7').querySelector('button').textContent=demo7&&mode7?(lastMode7==='demo'?'デモ終了':'行編集終了'):'終了';
 window.updateStatus7?.();
 for(const e of stage.querySelectorAll('.box'))if(!preview&&multi.has(e.dataset.key))e.classList.add('chosen');
}
function boot7(){
 const nav=document.querySelector('nav'),bar=make(document.querySelector('section'),'div',null,'line');
 bar.id='mode7';nav.after(bar);make(bar,'strong').id='modeLabel';btn(bar,'終了',exitMode7);
 const fonts=make(document.body,'datalist');fonts.id='fonts7';for(const v of ['Verdana','Segoe UI','Segoe UI Variable Display','Yu Gothic UI','Meiryo','Consolas'])fonts.append(new Option(v,v));
 $('preset').textContent='ライブラリ';$('preset').onclick=library7;
 const snap=make(nav,'select');snap.id='snap3';snap.title='移動・リサイズ時の辺と中心線、8px刻み。Altで一時解除。外枠基準はキャンバスの配置タブで変更';snap.setAttribute('aria-label','吸着方式');
 opts(snap,{magnet:'吸着: 辺・中心',off:'吸着なし',grid:'8px 吸着',both:'両方'});
 snap.onchange=()=>{magnet3=['magnet','both'].includes(snap.value);snap7=['grid','both'].includes(snap.value)};
 $('theme').after(snap);
 const records8=btn(nav,'カテゴリーと記録',rulesUI7);records8.id='records8';records8.title='ゲーム・カテゴリーの略称、WR、配置の自動切替を設定';
 if(!output)setup8();
 
 window.addEventListener('keydown',ev=>{
 if(preview||drag||ev.isComposing||ev.target.matches('input,select,textarea')||document.querySelector('dialog[open]'))return;
 if(ev.key==='Escape'&&(mode7||demo7)){exitMode7();return}
 if(ev.ctrlKey&&ev.key.toLowerCase()==='c'&&id)clipboard7=clone(current());
 if(ev.ctrlKey&&ev.key.toLowerCase()==='v'&&clipboard7)edit((d,n)=>{const p=n.children?n:parent(d,n),c=renew7(clone(clipboard7));insert3(d,p,c);return c.id});
 if(ev.ctrlKey&&ev.key.toLowerCase()==='g'){ev.preventDefault();if(!ev.shiftKey)organize7('h');else edit((d,n)=>{const p=parent(d,n);check(p&&n.children);if(n.place!=='flow'||n.freeInside)for(const t of n.children){
 const box=L.boxes.get(t.id);check(box,'先に再表示してください');
 const own=owner3(d,t);freeze3(t,box,L.boxes.get(p.id));if(own===n)t.plane=plane3(n)
 }p.children.splice(p.children.indexOf(n),1,...n.children);return p.id})}
 if(ev.key.startsWith('Arrow')&&id&&current().place!=='flow'){ev.preventDefault();batch7(a=>a.filter(t=>t.place!=='flow').forEach(n=>{const by=ev.shiftKey?10:1;n.x+=by*((ev.key==='ArrowRight')-(ev.key==='ArrowLeft'));n.y+=by*((ev.key==='ArrowDown')-(ev.key==='ArrowUp'))}))}
 });
 $('workspace').addEventListener('wheel',ev=>{if(ev.ctrlKey){ev.preventDefault();const z=$('zoom');z.selectedIndex=clamp(z.selectedIndex+(ev.deltaY<0?1:-1),0,z.length-1);resize()}},{passive:false});
 resize();draw()
}
