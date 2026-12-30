function template7(key){
 if(key==='blank')return {version:'7.0',theme:'gold',label:'白紙',root:group('キャンバス','v',1080,[],{freeInside:true,hideSubsplitMarkers:true})};
 return clone(layouts8[key])
}
function renew7(t){for(const n of all(t)){n.id=newId();n.lock=false}return t}
let order5='saved';
const libKey='splitbezel8.presets';
function catalog(){return JSON.parse(localStorage.getItem(libKey)||'[]')}
function storePreset(type,data){
 const name=prompt8('プリセット名',data.name||type);if(!name?.trim())return;
 try{const a=catalog();a.push(pack4(name,type,data));localStorage.setItem(libKey,JSON.stringify(a));msg('保存しました　'+name)}catch{msg('保存容量を確認してください')}
}
function library7(){
 const modal=make(document.body,'dialog',null,'library');
 modal.onclose=()=>modal.remove();modal.showModal();
 const top=make(modal,'div',null,'line');make(top,'h2','ライブラリ');btn(top,'閉じる',()=>modal.close());
 make(modal,'p','初期配置・部品は適用後に元に戻せます（保存済み配置の読込は元に戻せません）。');
 themes4(modal);
 const list=make(modal,'div',null,'cards');
 function card(title,d,action){
  const b=btn(list,'',action);
  if(d){
   const prev=make(b,'div',null,'mini'),l=layout(d);
   for(const n of l.order.slice(1)){
    if(n.children)continue;
    const r=n.type==='game'?l.game:l.boxes.get(n.id);
    const box=make(prev,'div');locate(box,{...r,x:r.x*.11,y:r.y*.11});box.style.background=n.type==='game'?'linear-gradient(140deg,#457b8a,#e2d7ad 49%,#254551 50%)':n.type==='splits'?'repeating-linear-gradient(#273136 0 40px,#4c646a 41px 46px)':d.theme==='gold'?'#ad9566':'#6f9aae';
   }
  }make(b,'strong',title)
 }
 Object.keys(layouts8).forEach(key=>{let d=template7(key);card(d.label,d,()=>{if(!replaceOK7())return;modal.close();handle7=null;select(null);if(doc.root.settings)d.root.settings=clone(doc.root.settings);accept(d,null)})});
 if(window.saved7)for(const saved of window.saved7())card('保存 · '+saved.name,saved,()=>{modal.close();window.open7(saved.id)});
 const a=catalog();
 const old=JSON.stringify(a);
 const own=make(modal,'div');make(own,'h3','保存した部品・テーマ');
 field7(own,'★優先・並び順','order5',order5,{saved:'登録順',recent:'新しい順',name:'名前順',type:'種類順'},v=>{order5=v;modal.close();library7()});
 const list5=[...a];if(order5==='recent')list5.reverse();
 for(const entry of list5.sort((x,y)=>Number(!!y.star)-Number(!!x.star)||(['name','type'].includes(order5)?String(x[order5]).localeCompare(y[order5],'ja'):0))){
  const row=make(own,'div',null,'line');
  btn(row,entry.star?'★':'☆',()=>{entry.star=!entry.star;saveList5(modal,a,old)});
  btn(row,entry.name+' · '+entry.type,()=>{
   modal.close();edit((d,n)=>apply4(entry,d,n))
  });
  row.style.flexWrap='wrap';
  btn(row,'JSON書出',()=>export4(entry));
  btn(row,'名前変更',()=>{const name=prompt8('新しい名前',entry.name)?.trim();if(name){entry.name=name;saveList5(modal,a,old)}});
  btn(row,'削除',()=>{if(confirm8(entry.name+' をライブラリから削除しますか？ 現在の配置は変わりません。削除は取り消せません。')){a.splice(a.indexOf(entry),1);saveList5(modal,a,old)}})
 }
}
