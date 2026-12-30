const variables5={game:'gameName',category:'title',pb:'pb',wr:'wr',holder:'holder',timer:'timer',segment:'seg',split:'currentName',progress:'progress',attempts:'attempts',platform:'platform',region:'region',timing:'timing',comparison:'comparison',variables:'variables',bpt:'bpt',sob:'sob',gameFull:'gameFull',categoryFull:'categoryFull'};
function expand5(n,vals){
 if(!n.expand5)return n.text;
 return n.text.replace(/\{(\w+)\}/g,(token,key)=>{
  if(!Object.hasOwn(variables5,key))return token;
  let v=String(vals[variables5[key]]??'').trim();
  if(key==='bpt'||key==='sob')v=v.replace(/^(Best Possible Time|Sum of Best)\s+/,'');
  if(['pb','wr','attempts'].includes(key))v=v.replace(/^(PB|WR\*?|REF|Attempts)\s+/,'');
  return !v||v==='—'?'\u0000':v
 }).replace(/[ \t]*\0[ \t\0]*/g,(s,i,str)=>i&&i+s.length<str.length&&/[ \t]/.test(s)?' ':'')
}
function variablePanel5(p,n){
 field7(p,'変数を展開','expand5',!!n.expand5,'checkbox',v=>edit((d,t)=>{t.expand5=v}));
 const input=$('literal5');input.setSelectionRange(input.value.length,input.value.length);
 const select=make(p,'select');select.title='＋ 変数を挿入（展開をオン）';
 select.add(new Option('＋ 変数を挿入',''));
 for(const [k,type] of Object.entries(variables5))select.add(new Option(({gameFull:'ゲーム正式名',categoryFull:'カテゴリー正式名'}[type]||kinds[type])+'  {'+k+'}',k));
 select.onchange=()=>{
  if(!select.value)return;
  const el=$('literal5'),token='{'+select.value+'}';
  const a=el.selectionStart,b=el.selectionEnd;
  const text=el.value.slice(0,a)+token+el.value.slice(b);
  edit((d,t)=>{check(text.length<=500,'文字は500文字までです');t.text=text;t.expand5=true});
  const next=$('literal5');if(next){next.focus();next.setSelectionRange(a+token.length,a+token.length)}
 };
 if(n.expand5)make(p,'small','略称優先 · 値がない変数は空欄 · 入力例 {game} {category}')
}

// Work only on this layout. Stored scenes and library items have their own definitions.
function definition5(root,kind,key,next){
 const map=root[kind],nodes=all(root);
 check(Object.hasOwn(map,key),'定義が見つかりません');
 if(next!=null){
  check(next&&next!=='undefined'&&!Object.hasOwn(Object.prototype,next)&&!Object.hasOwn(map,next),'別の名前を指定してください');
  map[next]=map[key]
 }
 if(kind==='styles'){
  for(const t of nodes)if(t.styleId===key){
   if(next)t.styleId=next;
   else{
    const style={...map[key]};delete style.shared4;
    const before=fx(t,root);
    t.fx={...style,...t.fx};delete t.styleId;
    for(const p of Object.keys(style)){
     if(p.endsWith('Ref')&&!before[p])t.fx[p]=null;
     if(p==='color'&&t.type==='timer'&&!before.color){delete t.fx.color;t.fx.colorRef=null}
    }
   }
  }
 }else{
  const sources=[root.defaults,root.theme4,...Object.values(root.styles||{}),...nodes.map(t=>t.fx)];
  for(const source of sources)for(const p of Object.keys(source||{})){
   if(!p.endsWith('Ref')||source[p]!==key)continue;
   if(!next)source[p.slice(0,-3)]=map[key];
   source[p]=next
  }
 }
 delete map[key]
}
function manage5(p,root){
 const area=section7(p,'共有定義の整理');
 make(area,'small','変更は現在の配置だけに反映されます。保存済み部品や別の配置には連動しません。');
 for(const [kind,label] of [['palette','色'],['styles','スタイル']]){
  for(const key of Object.keys(root[kind]||{})){
   const count=all(root).filter(t=>kind==='styles'?t.styleId===key:Object.entries(fx(t)).some(([k,v])=>k.endsWith('Ref')&&v===key)).length;
   make(area,'p',label+' · '+key+' （使用 '+count+'件）');
   const row=make(area,'div',null,'line');
   btn(row,'名前変更',()=>{
    const next=prompt8('新しい名前',key)?.trim();
    if(next&&next!==key)edit(d=>{definition5(d.root,kind,key,next)})
   });
   btn(row,'削除',()=>{
    if(confirm8(key+' を削除しますか？ 使用 '+count+'件。参照は現在の値に置き換えます。Ctrl+Z で戻せます。'))edit(d=>{definition5(d.root,kind,key,null)})
   })
  }
 }
}
function saveList5(modal,a,old){
 try{
  check(JSON.stringify(catalog())===old,'ライブラリが更新されました。開き直してください');
  localStorage.setItem(libKey,JSON.stringify(a));modal.close();library7()
 }catch(e){msg(e.message);modal.close()}
}
