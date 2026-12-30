async function initEditor7(){
 const save=$('save'),bar=save.parentElement;
 const status=make(document.querySelector('footer'),'small','読込中');
 save.disabled=true;
 document.body.inert=true;
 try{
  const remote=await getJSON('/layout');
  if(remote)validate(remote);
  const model=d=>P7.layout(d.label||'Untitled',d.root);
  const unpack=w=>({version:'7.0',root:clone(w.root),theme:w.theme.palette||'gold',label:w.name});
  const initial=model(remote||doc);
  initial.theme.palette=(remote||doc).theme;
  let raw=localStorage.getItem('splitbezel8');
  const store={getItem:()=>raw,setItem(k,v){
   if(localStorage.getItem(k)!==raw)throw Error('別の編集画面で変更されました。再読込してください');
   localStorage.setItem(k,v);raw=v;
  }};
  const w=new P7.Workspace(store,initial);
  if(w.needsRecovery){
   if(confirm8('前回の下書きを復元しますか？ キャンセルで下書きを破棄します。OBSは変わりません。'))w.restore();
   else w.discardRecovery();
  }
  let applied=remote,previous='',busy=false;
  function sync(){
   validate(doc);
   w.edit.root=clone(doc.root);w.edit.theme.palette=doc.theme;
   w.edit.name=doc.label||'名称なし';
  }
  function show(){
   const matches=JSON.stringify(unpack(w.edit))===JSON.stringify(applied);
   status.textContent=w.edit.name+' · '+(w.dirty?'未保存': '保存済')+' / '+(matches?'反映済':'未反映');
   status.textContent+=' · 反映済み配置 '+(applied?.label||'未指定');status.title='反映済み配置 '+(applied?.label||'未指定');
  }
  function install(){
   const next=unpack(w.edit);validate(next);
   multi.clear();mode7=null;demo7=false;doc=next;id=null;past=[];future=[];draw();previous=JSON.stringify(doc);show();
  }
  install();
  window.dirty7=()=>{sync();return w.dirty};
  window.updateStatus7=()=>{if(!busy&&!drag){sync();show()}};
  function backup(){
   if(busy||drag)return;
   try{
    const now=JSON.stringify(doc);
    if(now===previous)return;
    sync();w.autosave();previous=now;show();
   }catch(e){msg('復元用保存失敗 '+e.message)}
  }
  setInterval(backup,800);addEventListener('pagehide',backup);
  async function persist(publish=false,name){
   if(busy||drag)return;
   busy=true;document.body.inert=true;
   try{
    sync();
    if(publish)check(!layout(doc).warnings.length,'領域不足');
    w.save({name});if(name)handle7=null;doc={...doc,label:w.edit.name};previous=JSON.stringify(doc);
    if(publish){
     const body=JSON.stringify(unpack(w.edit));
     check(new Blob([body]).size<=1500000,'容量超過');
     revision=await getJSON('/layout',{method:'POST',headers:{'Content-Type':'application/json','X-SplitBezel':'8'},body});
     applied=JSON.parse(body);
     msg('反映先 '+location.origin+'/ （OBSでの表示は未確認）');
    }else msg('このブラウザーに保存しました。OBSは変わりません');
   }catch(e){msg('処理失敗 '+e.message)}
   finally{busy=false;document.body.inert=false;show()}
  }
  save.textContent='OBSに反映';save.title='配置を保存してOBSを更新';save.disabled=false;save.onclick=()=>persist(true);
  const local=btn(bar,'配置を保存',()=>persist());local.title='このブラウザーに保存。OBSは更新しません';save.before(local);local.className='divide8';
  const other=btn(bar,'別名保存',()=>{const n=prompt8('新しい名前',w.edit.name+' コピー');if(n?.trim())persist(false,n.trim())});
  window.saved7=()=>Object.values(w.data.saved);window.open7=key=>{
   const items=Object.values(w.data.saved);
   if(!items.length)return msg('保存済み配置なし');
   const index=items.findIndex(v=>v.id===key);
   if(!items[index])return;
   sync();if(w.dirty&&!confirm8('未保存分を破棄して開きますか？'))return;
   try{const next=items[index];validate(unpack(next));w.commit(d=>{d.last=next.id;d.draft=null});w.edit=clone(next);handle7=null;install()}catch(e){msg(e.message)}
  };
  const revert=btn(bar,'前回の保存に戻す',()=>{try{sync();if(!w.data.previous[w.edit.id])return msg('直前版なし');if(confirm8('直前に保存した版に戻しますか？ OBSは変更しません')){w.revert();w.autosave();install()}}catch(e){msg(e.message)}});
  revert.title='直前の保存版を編集画面に復元。OBSは変更しません';other.title='現在の配置を別の名前で保存';bar.append($('obsGuide8'),save);$('load').hidden=true;
 }catch(e){msg('編集データ読込失敗 '+e.message)}
 finally{document.body.inert=false}
}
