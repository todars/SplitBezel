// Decorative layers never participate in the layout tree.
const textures4={lattice:'菱格子',stripe:'斜線',grid:'方眼',dots:'ドット',chevron:'山形',rings:'輪'};
const ornaments4={'':'なし',gem:'菱形',hollow:'中抜き菱形',pair:'二連菱形',bar:'横線',point:'丸',wing:'線と菱形'};
function layers4(bg,f){
 const layer=alpha=>{
  const el=make(bg,'div');
  el.style.cssText='position:absolute;inset:0;pointer-events:none';
  el.style.opacity=(alpha??100)/100;
  return el
 };
 if(f.image){
  const clip=layer(f.imageAlpha),img=make(clip,'div');
  const crop=['T','R','B','L'].map(k=>clamp(f['crop'+k]||0,0,99)+'%');
  clip.style.clipPath='inset('+crop.join(' ')+')';
  const pos=(f.posX??50)+'% '+(f.posY??50)+'%';
  img.style.cssText='position:absolute;inset:0';
  img.style.transformOrigin=pos;img.style.transform='scale('+(f.imageScale??100)/100+')';
  const paint=url=>{
   if(!/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(url))return;
   img.style.backgroundImage='url("'+url+'")';
   img.style.backgroundSize=f.fit==='stretch'?'100% 100%':f.fit||'contain';
   img.style.backgroundPosition=pos;img.style.backgroundRepeat=f.repeat?'repeat':'no-repeat'
  };
  if(f.image.startsWith('asset:'))fetchImage7(f.image).then(paint).catch(()=>{bg.dataset.imageMissing='1';if(!output)msg('素材が見つかりません')});
  else paint(f.image)
 }
 if(f.gradient&&f.gradMode!=='off'){
  const g=layer(f.gradAlpha);
  g.style.backgroundImage=(f.gradMode==='radial'?'radial-gradient(circle,':'linear-gradient('+(f.angle??90)+'deg,')+(f.bg||'#181818')+','+f.gradient+')'
 }
 if(f.pattern){
  const tile=layer(f.patternAlpha??8),size=clamp(f.tile||44,4,512);
  const ink=f.patternInk||gold7(),w=f.patternWidth||1;
  const stripe=deg=>'repeating-linear-gradient('+deg+'deg,'+ink+' 0 '+w+'px,transparent '+w+'px '+size+'px)';
  const v=make(tile,'div');v.style.cssText='position:absolute;inset:0';
  tile.style.overflow='hidden';
  const route={lattice:'M0 0L40 40M40 0L0 40',chevron:'M0 30L20 10L40 30',grid:'M0 0H40V40H0Z'};
  if(f.texture==='dots'||f.texture==='rings'){
   const radius=f.texture==='dots'?w:size*.32;
   v.style.backgroundImage='radial-gradient(circle,'+(f.texture==='rings'?'transparent '+Math.max(0,radius-w)+'px,':'')+ink+' '+radius+'px,transparent '+(radius+.8)+'px)'
  }else if(f.texture==='stripe')v.style.backgroundImage=stripe(45);
  else{
   const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path fill="none" stroke="'+(/^#[0-9a-f]{6}$/i.test(ink)?ink:gold7())+'" stroke-width="'+w*40/size+'" d="'+(route[f.texture]||route.lattice)+'"/></svg>';
   v.style.backgroundImage='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'
  }
  v.style.backgroundSize=size+'px '+size+'px';tile.style.mixBlendMode=f.blend4||'normal'
 }
}
function adorn4(e,f,value){
 const target=f.adornTarget||'both',sep=value.includes('\t')?'\t':'  ',at=value.indexOf(sep);
 const parts=at<0?[value]:[value.slice(0,at),value.slice(at+sep.length)];
 const gap=f.adornGap??6,w=f.adornSize??9;
 function icon(parent,right){
  const m=make(parent,'i'),kind=f.adorn;
  m.style.cssText='display:inline-block;vertical-align:middle;position:relative;pointer-events:none';
  const len=w*({wing:3,bar:2,pair:2}[kind]||1);
  m.style.width=len+'px';m.style.height=w+'px';m.style[right?'marginLeft':'marginRight']=gap+'px';
  if(right)m.style.transform='scaleX(-1)';
  const ink=f.adornInk||gold7();
  if(kind==='point'){m.style.backgroundColor=ink;m.style.borderRadius='50%'}
  else{
   if(kind==='wing'||kind==='bar')rule4(m,{stroke:1},0,w/2,kind==='wing'?len-w:len,false,ink);
   if(kind!=='bar')diamond4(m,len-w/2,w/2,{markKind:kind==='hollow'?'open':'solid'},ink,w*.7);
   if(kind==='pair')diamond4(m,w*.45,w/2,{},ink,w*.4)
  }
 }
 let last;
 parts.forEach((s,i)=>{
  
  const wrap=make(e,'span'),label=parts.length===2?i===0:f.form==='label';
  if(i&&sep!=='\t')wrap.style.marginLeft='.45em';
  const show=s&&(target==='both'||target===(label?'label':'value'));
  if(show&&f.adornSide!=='right')icon(wrap,false);
  last=make(wrap,'span',s);
  if(show&&f.adornSide!=='left')icon(wrap,true)
 });
 if(sep==='\t'){e.style.justifyContent='space-between';e.style.paddingInline='7px'}
 return last
}

const part4={
 '背景':/^(bg|gradient|angle|gradMode|gradAlpha|pattern|texture|patternInk|tile|patternWidth|patternAlpha|blend4|bgAlpha|image|imageAlpha|imageScale|fit|repeat|pos[XY]|crop[TRBL]|layers4|flip[XY]|rotation)$/,
 '線・菱形':/^(edges|edge[trbl]?|edgeMode|edgeAlpha|stroke|lineGap|double|dash|inner|radius|diamond|corner[bt][lr]|cornerInset|spots|markKind|markColor|markSize|markStroke|markOffset|lineInset|axis4)$/,
 '文字装飾':/^adorn/,
 '区切り線':/^(first|normal|now|last|group|bottom)(Mode|Rule|Width|Dash|Double|Spots|Mark|Size|Inset|Color)$/,
 '文字':/^(family|size|weight|color|align|overflow|lower|outline|outlineColor|shadow|tracking|leading|decimal|fraction|textAlpha)$/
};
function pickPart4(type,data){
 return Object.fromEntries(Object.entries(data).filter(([k])=>part4[type].test(k.replace(/Ref$/,''))))
}
function savePart4(area,type,f){
 btn(area,type==='文字'?'文字スタイルを保存':type+'を保存',()=>storePreset(type,pickPart4(type,f)))
}
function walkRefs4(value,fn){
 if(!value||typeof value!=='object')return;
 for(const [k,v] of Object.entries(value)){
  if((k.endsWith('Ref')||k==='styleId')&&typeof v==='string')value[k]=fn(k,v);
  else walkRefs4(v,fn)
 }
}
function pack4(name,type,raw,root=doc.root){
 const data=clone(raw),entry={name,type,data,palette:{},styles:{}};
 if(type==='グループ'){delete data.settings;delete data.styles;delete data.palette;delete data.defaults;delete data.theme4}
 if(type==='テーマ'){
  entry.styles=data.styles||{};entry.palette=data.palette||{};delete data.styles;delete data.palette
 }
 const scan=(k,v)=>{
  if(k==='styleId'&&Object.hasOwn(root.styles||{},v))entry.styles[v]=clone(root.styles[v]);
  if(k!=='styleId'&&Object.hasOwn(root.palette||{},v))entry.palette[v]=root.palette[v];
  return v
 };
 walkRefs4(data,scan);walkRefs4(entry.styles,scan);return entry
}
function restore4(entry,root){
 const a=clone(entry),data=a.data;
 const merge=(key,src)=>{
  const map=new Map();
  for(const [name,value] of Object.entries(src||{})){
   const dst=root[key]??={};let alias=name,i=2;
   check(name.trim()&&!Object.hasOwn(Object.prototype,name),'名前が不正です');
   while(Object.hasOwn(dst,alias)&&JSON.stringify(dst[alias])!==JSON.stringify(value))alias=name+' ('+(i++)+')';
   dst[alias]=value;map.set(name,alias)
  }
  return map
 };
 const colors=merge('palette',a.palette||data.palette);
 const rename=(k,v)=>k==='styleId'?v:colors.get(v)||v;
 walkRefs4(a.styles||data.styles,rename);
 const styles=merge('styles',a.styles||data.styles);
 walkRefs4(data,(k,v)=>k==='styleId'?styles.get(v)||v:rename(k,v));
 return data
}
function apply4(entry,d,n){
 const type=entry.type,data=restore4(entry,d.root);
 if(type==='テーマ'){
  d.root.theme4=data.theme4||{};d.root.defaults=data.defaults||{};d.theme=data.themeName||d.theme;return
 }
 if(Object.hasOwn(part4,type)){
  if(type==='区切り線')check(n.type==='splits','Splitsを選択してください');
  n.fx??={};for(const k of Object.keys(pickPart4(type,n.fx)))delete n.fx[k];
  Object.assign(n.fx,pickPart4(type,data));if(n.type==='line'&&type==='線・菱形')n.fx.rule4=true;return
 }
 if(type==='外観'){n.fx=data;return}
 const c=renew7(data);
 if(['pad','log'].includes(c.type)&&c.type===n.type){n.fx=c.fx;return}
 insert3(d,n.children?n:parent(d,n),c);return c.id
}
async function export4(entry){
 try{
  const data=await bundle7(entry),blob=new Blob([JSON.stringify({panelPreset:1,entry:data},null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=entry.name+'.preset.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }catch(err){msg(err.message)}
}
async function import4(file){
 try{
  check(file.size<=64000000,'64MB以下のファイルを選択してください');
  const {panelPreset,entry}=JSON.parse(await file.text(),(k,v)=>{check(!Object.hasOwn(Object.prototype,k),'不正なキー');return v});
  check(panelPreset===1&&entry&&typeof entry.name==='string'&&entry.data&&typeof entry.data==='object'&&
   [...Object.keys(part4),'テーマ','グループ','外観','pad','log'].includes(entry.type),'プリセット用JSONを選択してください');
  for(const c of Object.values(entry.palette||{}))check(/^#[0-9a-f]{6}$/i.test(c),'共有色が不正です');
  check(!Array.isArray(entry.data),'プリセットの形式が違います');
  const validFx=obj=>{
   check(obj&&typeof obj==='object'&&!Array.isArray(obj),'外観情報が不正です');
   for(const [key,value] of Object.entries(obj)){
    check(value===null||['string','boolean','number'].includes(typeof value),'外観の値が不正です');
    if(['image','edges','columns','keys','family'].includes(key))check(typeof value==='string','外観の種類が不正です');
    if(key==='image')check(/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(value),'画像同梱が必要です')
   }
  };
  Object.values(entry.styles||{}).forEach(validFx);
  if(entry.type==='テーマ'){
   validFx(entry.data.theme4||{});validFx(entry.data.defaults||{});
   check(['gold','blue'].includes(entry.data.themeName),'テーマの種類が不正です')
  }else if(['グループ','pad','log'].includes(entry.type)){
   const sampleDoc=template7('blank'),part=entry.data;
   check(part.type===(entry.type==='グループ'?'group':entry.type));
   sampleDoc.root.children.push({...part,place:'front'});validate(sampleDoc);
   for(const t of all(part))if(t.fx)validFx(t.fx)
  }else validFx(entry.data);
  if(hosted)await importAssets7(entry);
  const a=catalog();a.push(entry);localStorage.setItem(libKey,JSON.stringify(a));library7()
 }catch(err){msg('読込失敗　'+err.message)}
}
function themes4(modal){
 const row=make(modal,'div',null,'line');make(row,'h3','配色・装飾のみ');
 for(const [name,gold,theme] of [
  ['Simple',false,{edge:'#84959b',family:'Segoe UI',shadow:false}],
  ['Classic',false,{edge:'#94c4d2',family:'Verdana',shadow:true,normalRule:true,normalColor:'#49575b'}],
  ['Ornament',true,{edge:'#d6bf89',double:true,diamond:true,markKind:'double',normalRule:true,normalColor:'#887756',lastRule:true,lastSpots:'center',lastColor:'#d6bf89'}]
 ])btn(row,name,()=>{if(confirm8('配置と個別指定を維持し、全体テーマを '+name+' に変更しますか？')){
  modal.close();edit(d=>{d.theme=gold?'gold':'blue';d.root.theme4=clone(theme)},true)
 }});
 btn(row,'プリセットJSON読込',()=>{modal.close();pick('.json',import4)})
}
