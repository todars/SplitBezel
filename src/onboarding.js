// Editor-only helpers. Nothing here is serialized into a layout.
function helpCanvas8(){
 const empty=!doc.root.children.length;
 $('hint8').innerText=empty?'「＋ 要素を追加」で始めるか、ライブラリから初期配置を選べます。':'画面の端へドラッグして整列\n右クリックで隣に追加\n枠の端でサイズ変更\n余白クリック・Escで選択解除';
 if(preview)return;
 if(empty){
  const tip=make(stage,'div',null,'start8');
  make(tip,'strong','最初の要素を追加しましょう');
  const row=make(tip,'div',null,'line');
  btn(row,'＋ 要素を追加',()=>choose7());btn(row,'ライブラリから選ぶ',library7);
  make(tip,'small','グループを使うと複数の要素をまとめて配置できます。');
  tip.onpointerdown=e=>e.stopPropagation()
 }
}
function dialog8(title){
 const modal=make(document.body,'dialog',null,'library help8');
 modal.onclose=()=>modal.remove();
 const top=make(modal,'div',null,'line');
 make(top,'h2',title,'grow');btn(top,'閉じる',()=>modal.close());
 modal.showModal();return modal
}
function setup8(){
 const header=document.querySelector('header');
 const guide=btn(header,'OBS接続方法',()=>{
  const m=dialog8('OBS接続方法');
  if(!hosted){make(m,'p','開発用の単体画面です。LiveSplitから連携版を開いてください。');return}
  make(m,'p','OBSでブラウザソースを追加し、下のURLと幅・高さを設定してください。');
  const row=make(m,'div',null,'line'),url=make(row,'input');
  url.value=location.origin+'/';url.readOnly=true;url.setAttribute('aria-label','OBS用URL');
  url.onfocus=()=>url.select();
  const copy=btn(row,'URLをコピー',async()=>{
   try{await navigator.clipboard.writeText(url.value);copy.textContent='コピー済み'}
   catch{url.focus();url.select();copy.textContent='Ctrl+C でコピー'}
  });
  make(m,'p','幅 '+(doc.root.width||1920)+' px　高さ '+(doc.root.height||1080)+' px');
  make(m,'small','ゲーム映像はブラウザソースの下に配置します。「OBSに反映」で保存して表示を更新します。')
 });
 guide.id='obsGuide8';guide.className='divide8';
 const settings=btn(header,'設定',()=>{
  const m=dialog8('設定');languageControl8(m);
  field7(m,'入力設定を表示','showInputs8',!document.body.classList.contains('noInputs'),'checkbox',on=>{
   document.body.classList.toggle('noInputs',!on);inspect()
  });
  make(m,'small','入力設定の表示を切り替えます。受信は下の項目で変更します。');
  if(!hosted)return;
  const status=make(m,'p','受信設定を確認中');
  const toggle=field7(m,'外部入力を受信','receive8',false,'checkbox',async on=>{
   toggle.disabled=true;
   try{
    const enabled=await getJSON('/input',{method:'POST',headers:{'Content-Type':'application/json','X-SplitBezel':'8'},body:JSON.stringify(on)});
    if(enabled!==on)throw Error();
    feedId++;setInput8(enabled);draw();report(enabled)
   }catch{toggle.checked=inputEnabled8;status.textContent='変更を確認できません。設定を開き直してください。'}
   finally{toggle.disabled=false}
  });
  function report(on){toggle.checked=on;status.textContent=on?'受信 ON · 送信元がない間は中立表示':'受信 OFF · 配置を保ったまま入力表示を隠します'}
  toggle.disabled=true;
  getJSON('/input').then(on=>{report(on);toggle.disabled=false}).catch(()=>status.textContent='受信設定を取得できません');
  make(m,'small','このPCに保存されます。OBS出力にも即時反映します。入力デモは編集画面限定です。')
 });
 settings.id='settings8';settings.title='言語・外部入力設定';$('save').before(guide,settings);
 $('undo').classList.add('divide8');$('blank').classList.add('divide8');
 for(const option of $('zoom').options)if(option.value!=='0')option.text='ズーム: '+option.text;
 helpCanvas8()
}
function captureHint8(e){
 if(output)return;
 const hint=make(e,'div',null,'capture8');
 make(hint,'div','OBSではこの下にゲーム映像を配置してください');
 make(hint,'div','この見本画像はOBSには表示されません');
 hint.style.fontSize=Math.max(1,Math.min(24,L.game.w/38,L.game.h/12))+'px'
}
function recentColors8(key){
 try{
  const items=JSON.parse(localStorage.getItem(key)||'[]');
  return Array.isArray(items)?items.filter(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)):[]
 }catch{return []}
}
function remember8(key,colors){
 try{localStorage.setItem(key,JSON.stringify(colors))}catch{msg('色履歴を保存できませんでした')}
}
