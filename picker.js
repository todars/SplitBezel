const picker7=make(document.body,'dialog');
picker7.id='picker7';
const pickTitle=make(picker7,'strong'),query7=make(picker7,'input');
query7.type='search';query7.placeholder='要素を検索　例：区間、PB、sob';
query7.setAttribute('aria-label','追加する要素を検索');
const choices7=make(picker7,'div');
btn(picker7,'閉じる',()=>picker7.close());
let side7;
function choose7(side){
 side7=side;
 const n=current(), dest=side?n:n.children?n:parent(doc,n);
 pickTitle.textContent=dest.name+(side?' の'+side+'に追加':' に追加');
 query7.value='';showChoices7();picker7.showModal();query7.focus();
}
function showChoices7(){
 const aliases={line:'せん decoration 装飾',image:'装飾 画像',pb:'personal best 自己ベスト',wr:'world record 世界記録',sob:'sum of best segments 理論値',bpt:'best possible time 最速予想',pad:'controller inputdisplay コントローラー',log:'history 履歴',timer:'time 総合',title:'category',splits:'スプリット 区間表'};
 const norm=s=>s.normalize('NFKC').toLowerCase().replaceAll(' ','');
 choices7.replaceChildren();
 for(const [key,label] of Object.entries(kinds)){
  if(document.body.classList.contains('noInputs')&&['pad','log'].includes(key))continue; if(!norm(key+label+(en8[label]||'')+(aliases[key]||'')).includes(norm(query7.value)))continue;
  btn(choices7,label,()=>{picker7.close();if(key!=='group')$('kind').value=key;add(key,side7)});
 }
 if(!choices7.childElementCount)make(choices7,'small','一致する要素がありません');
 choices7.scrollTop=0;
}
query7.oninput=showChoices7;
query7.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();choices7.querySelector('button')?.click()}};
make(document.head,'style').textContent=`
#picker7{width:min(520px,94vw);border:1px solid #465455;background:#191e21;color:#eef2f2;border-radius:12px;padding:20px}
#picker7::backdrop{background:#05090b99}
#picker7 input{display:block;width:100%;margin:16px 0;padding:10px}
#picker7>div{display:grid;grid-template-columns:1fr 1fr;gap:6px;max-height:48vh;overflow:auto;margin-bottom:14px}
#picker7 button{text-align:left;padding:8px}
#picker7 button:hover,#picker7 button:focus-visible{background:#28554d}
#kind{display:none}
header{overflow-x:auto}header>*{flex-shrink:0}
.hideGuides .outline,.hideGuides .handle{visibility:hidden}
`;
