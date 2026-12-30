// Editor labels only. Preserve original strings for rebuilding the inspector and switching back.
const localeKey8='splitbezel8.uiLanguage', originals8=new WeakMap();
let language8='auto',observer8;
try{const v=localStorage.getItem(localeKey8);if(['ja','en'].includes(v))language8=v}catch{}
function locale8(pref=language8,browser=navigator.language){
 return pref==='auto'?(/^ja(?:-|$)/i.test(browser)?'ja':'en'):pref
}
function displayName8(s){return /^グループ (\d+)$/.test(s)?s.replace('グループ','Group'):en8[s]??s}
function english8(s){
 if(Object.hasOwn(en8,s))return en8[s];
 // Translate dynamic UI sentences around user-provided names.
 if(s.endsWith('の詳細'))return english8(s.slice(0,-3))+' details';
 if(s.endsWith(' の共有色'))return 'Shared color for '+english8(s.slice(0,-5));
 if(s.startsWith('LiveSplit · '))return s.replace(/(\d+)区間$/,'$1 segments');
 if(s.endsWith('区間（静止）'))return s.replace(/(\d+)区間（静止）$/,'$1 segments (static)');
 const status=s.match(/^(.*?) · (未保存|保存済) \/ (反映済|未反映) · 反映済み配置 (.*)$/);
 if(status)return status[1]+' · '+en8[status[2]]+' / '+en8[status[3]]+' · Applied layout: '+(status[4]==='未指定'?'None':status[4]);
 if(s.startsWith('反映済み配置 '))return 'Applied layout: '+s.slice('反映済み配置 '.length);
 if(s.startsWith('定義を編集 · '))return 'Edit definition · '+s.slice('定義を編集 · '.length);
 if(s.startsWith('追加先　'))return 'Add to: '+displayName8(s.slice(4));
 for(const [prefix,label] of [['▣ グループ　','▣ Group · '],['◇ 要素　','◇ Element · ']])if(s.startsWith(prefix))return label+displayName8(s.slice(prefix.length));
 const boundary=s.match(/^(.*?) にあと (\d+)px 必要です。(.*)$/);
 if(boundary){
  const reason=boundary[3].replace(/(.+?) は(縦|横)並びのため(幅|高さ)を拡張できません。/,(_,p,axis,dim)=>displayName8(p)+' is '+(axis==='縦'?'vertical':'horizontal')+' and cannot expand in '+en8[dim].toLowerCase()+'. ')
   .replace(/([^。]+?) の(幅|高さ)を(\d+)px以下にするか「残りを配分」に変更してください。/,(_,p,dim,v)=>'Set '+p+' '+en8[dim].toLowerCase()+' to '+v+' px or less, or choose “'+en8['残りを配分']+'”.')
   .replace(/固定した(幅|高さ)を縮めてください。?/,(_,dim)=>'Reduce the fixed '+en8[dim].toLowerCase()+'.');
  return displayName8(boundary[1])+' needs '+boundary[2]+' more px. '+(en8[reason]||reason)
 }
 const place=s.match(/^(.+) の(上|下|左|右)に(縦並び|横並び)?(を作成|並べる)$/);
 if(place)return (place[3]?'Create '+en8[place[3]].toLowerCase()+' group':'Insert')+' '+({上:'above',下:'below',左:'left of',右:'right of'})[place[2]]+' '+displayName8(place[1]);
 const direction=s.match(/^(.+) を(縦並び|横並び)に変更して挿入(.*)$/);
 if(direction)return 'Switch '+displayName8(direction[1])+' to '+en8[direction[2]].toLowerCase()+' and insert'+direction[3];
 if(s.endsWith(' を移動'))return 'Move '+displayName8(s.replace(/^✥ /,'').slice(0,-4));
 if(s.startsWith('保存 · '))return 'Saved · '+s.slice('保存 · '.length);
 
 if(s.startsWith('ズーム: '))return 'Zoom: '+s.slice('ズーム: '.length);
 const group=s.match(/^グループ (\d+)$/);if(group)return 'Group '+group[1];
 const del=s.match(/^(.+) を削除しますか？ 使用 (\d+)件。/);
 if(del)return 'Delete '+del[1]+'? '+del[2]+' references will be replaced with their current values. Undo with Ctrl+Z.';
 if(s.includes(' をライブラリから削除しますか？'))return 'Delete '+s.split(' をライブラリ')[0]+' from the library? The current layout will not change. This cannot be undone.';
 if(s.startsWith('配置と個別指定を維持し、全体テーマを '))return 'Switch theme to '+s.split(' ')[1]+'? Layout and overrides will be preserved.';
 if(s.includes('  /  '))return s.split('  /  ').map(displayName8).join(' / ');
 return s.replace(/^追加先　/,'Add to: ').replace(/^▣ グループ　/,'▣ Group · ').replace(/^◇ 要素　/,'◇ Element · ')
 .replace(/(\d+)区間（静止）/g,'$1 segments (static)').replace(/(\d+)区間/g,'$1 segments')
 .replace(/自動配置（配置タブで自由に変更）/g,'Auto layout (change in Layout)').replace(/映像比率連動中 · 実効高さ/g,'Linked to game aspect ratio · Effective height').replace(/(\d+)件/g,'$1 items').replace(/(.+) にあと (\d+)px 必要です。/,'$1 needs $2 more px. ')
 .replace(/(.+) は (.+) ～ (.+)（刻み (.+)）/,'$1 must be between $2 and $3 (step $4)')
 .replace(/[一-龯々ぁ-んァ-ヶー]+/g,k=>['に','を','は','の'].includes(k)?k:en8[k]??k)
}
function tr8(s){
 if(typeof s!=='string'||locale8()==='ja'||!/[一-龯ぁ-んァ-ヶ]/.test(s))return s;
 return s.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,a,t,b)=>a+english8(t)+b)
}
function confirm8(s){return window.confirm(tr8(s))}
function prompt8(s,...args){return window.prompt(tr8(s),...args)}
function sourceText8(n){
 const pair=originals8.get(n)?.text;
 return pair&&pair.shown===n.data?pair.raw:n.data
}
function localize8(n){
 if(!n.isConnected)return;
 const text=n.nodeType===3,e=text?n.parentElement:n;
 if(!e?.closest||e.closest('script,style,textarea,datalist,#position,[data-raw8],.mini')||
    (e.closest('.box')&&!e.closest('.capture8')&&!e.querySelector('.capture8')))return;
 function translate(key,value,set){
  let state=originals8.get(n);
  if(!value||(!state&&!/[一-龯ぁ-んァ-ヶ]/.test(value)))return;
  if(!state)originals8.set(n,state={});
  const raw=state[key]?.shown===value?state[key].raw:value,shown=tr8(raw);
  state[key]={raw,shown};
  if(value!==shown)set(shown)
 }
 if(text){
  if(e.tagName==='OPTION'){if(!e.hasAttribute('value'))e.value=e.value; if(e.value===n.data||n.data.startsWith('↗ '))return}
  translate('text',n.data,v=>n.data=v);return
 }
 for(const key of ['title','placeholder','aria-label'])translate(key,e.getAttribute(key),v=>e.setAttribute(key,v));
 for(const child of n.childNodes)localize8(child)
}
function updateLanguage8(){
 document.documentElement.lang=locale8();localize8(document.body);
 requestAnimationFrame(()=>resize())
}
function startI18n8(){
 if(output)return;
 updateLanguage8();
 observer8=new MutationObserver(records=>{
  for(const r of records){
   if(r.target.parentElement?.closest('.box')&&!r.target.parentElement?.closest('.capture8')&&!r.target.closest?.('.capture8'))continue;
   if(r.type==='childList'){for(const n of r.addedNodes)localize8(n)}
   else localize8(r.target)
  }
 });
 observer8.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','placeholder','aria-label']});
 window.addEventListener('languagechange',()=>{if(language8==='auto')updateLanguage8()})
}
function languageControl8(m){
 const el=field7(m,'言語','language8',language8,{auto:'自動',ja:'日本語',en:'English'},v=>{
  language8=v;updateLanguage8();
  try{localStorage.setItem(localeKey8,v)}catch{msg(tr8('言語設定を保存できません'))}
 });
 el.id='language8'
}
function defaultName8(n){
 return n.name===kinds[n.type]||n===doc.root&&n.name==='キャンバス'||n.children&&(/^(グループ \d+|横並び|縦並び|上段|下段|左列|自由配置|総合タイマー|現在区間|区間比較|予測とベスト)$/.test(n.name))
}
