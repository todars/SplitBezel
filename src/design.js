const gold7=()=>doc.theme==='gold'?'#d6bf89':'#94c4d2';
function fx(n,root=doc.root){
 const a={...root.defaults,...(n!==root?root.theme4:null),...root.styles?.[n.styleId],...n.fx};
 const shared=root.styles?.[n.styleId];
 // Never fill the transparent capture window from a theme.
 if(n.type==='game')for(const k of ['bg','bgRef','gradient','gradientRef','pattern']){
  if(root.theme4&&Object.hasOwn(root.theme4,k)&&![shared,n.fx,root.defaults].some(t=>Object.hasOwn(t||{},k)))delete a[k]
 }
 // Preserve merged references until a new source or binding is explicitly edited.
 for(const k of Object.keys(a)){
  if(!k.endsWith('Ref')||!a[k])continue;
  const prop=k.slice(0,-3);
  if((n.binding4||shared?.shared4||root.theme4?.[k])&&
     (Object.hasOwn(n.fx||{},prop)&&!Object.hasOwn(n.fx,k)||
      !shared?.[k]&&Object.hasOwn(shared||{},prop))){delete a[k];continue}
  if(Object.hasOwn(root.palette||{},a[k]))a[prop]=root.palette[a[k]]
 }
 if(n.type==='timer'&&!n.fx?.color&&!n.fx?.colorRef&&!root.defaults?.color&&
    (shared?.shared4||n.binding4||(!shared?.color&&root.theme4?.color))){
  delete a.color;delete a.colorRef
 }
 return a
}
function wall7(e,n){
 const f=fx(n),style=e.style;
 const alpha=lineage(doc,n).filter(t=>t!==doc.root||t===n).reduce((v,t)=>v*(fx(t).opacity??100)/100,1);
 style.opacity=alpha;
 if(n.type==='line'&&f.rule4){line4(e,n,f);return}
 let bg=e;
 const layered=f.layers4||f.texture||f.gradMode||f.fit==='stretch'||['tile','patternInk','patternWidth','patternAlpha','blend4','gradAlpha','imageScale','imageAlpha','posX','posY','cropT','cropR','cropB','cropL'].some(k=>f[k]!=null);
 if(f.bgAlpha!=null||f.textAlpha!=null||layered){
  bg=make(e.parentElement,'div',null,'back4');e.before(bg);
  bg.style.cssText='position:absolute;pointer-events:none;overflow:hidden';
  if(n===doc.root){bg.style.inset='0';bg.style.clipPath=e.style.clipPath;bg.style.background='#17191a';style.background='transparent'}
  else locate(bg,n.type==='game'?L.game:L.boxes.get(n.id));
  bg.style.opacity=alpha*(f.bgAlpha??100)/100;
  if(!n.children&&!['game','image','pad','log','splits','space','line'].includes(n.type))style.opacity=alpha*(f.textAlpha??100)/100;
  if(f.radius)style.borderRadius=f.radius+'px';
  if(n.type==='image')style.transform='rotate('+(f.rotation||0)+'deg) scale('+(f.flipX?-1:1)+','+(f.flipY?-1:1)+')'
 }
 const s=bg.style;
 if(f.bg)s.backgroundColor=f.bg;
 if(layered&&n.type!=='game'){bg.style.isolation='isolate';layers4(bg,f)}else{
 if(f.pattern)s.backgroundImage='repeating-linear-gradient(45deg,#ffffff09 0 1px,transparent 1px 44px),repeating-linear-gradient(-45deg,#ffffff09 0 1px,transparent 1px 44px)';
 if(f.gradient)s.backgroundImage='linear-gradient('+(f.angle??90)+'deg,'+(f.bg||'#181818')+','+f.gradient+')';
 if(f.image?.startsWith('asset:'))resolveImage7(bg,f.image,f);
 if(f.image&&/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(f.image)){
  s.backgroundImage='url("'+f.image+'")';s.backgroundSize=f.fit||'contain';s.backgroundPosition='center';s.backgroundRepeat=f.repeat?'repeat':'no-repeat'
 }
 }
 if(f.radius)s.borderRadius=f.radius+'px';
 if(n.type==='image'){s.transform='rotate('+(f.rotation||0)+'deg) scale('+(f.flipX?-1:1)+','+(f.flipY?-1:1)+')'}
 if(n.type==='game')s.boxShadow='none';
 if(!f.edges||n===doc.root||f.stroke===0)return;
 const color=f.edge||gold7(),w=f.stroke??2;
 const box=make(e.parentElement,'div',null,'decoration');box.style.opacity=alpha*(f.edgeAlpha??100)/100;box.dataset.owner=n.id;
 const r=n.type==='game'?L.game:L.boxes.get(n.id);
 const gap=f.lineGap??f.spacing??3,thick=f.double?2*w+gap:w;
 const shift=({in:0,mid:thick/2,out:thick})[f.edgeMode||'out'];
 const inset=((f.diamond&&/[lr]/.test(f.edges)&&/[tb]/.test(f.edges))||f.spots)&&f.edgeMode==='in'?Math.ceil((f.markSize??12)*Math.SQRT2/2):0;
 for(let j=0;j<(f.double?2:1);j++){
  const line=make(box,'div'),z=shift-inset-j*(w+gap);
  line.style.position='absolute';line.style.borderRadius=(f.radius||0)+'px';
  const offset=side=>f.edges.includes(side)?z:0;
  locate(line,{x:r.x-offset('l'),y:r.y-offset('t'),w:r.w+offset('l')+offset('r'),h:r.h+offset('t')+offset('b')});
  for(const [k,side] of Object.entries({t:'Top',r:'Right',b:'Bottom',l:'Left'}))if(f.edges.includes(k))line.style['border'+side]=w+'px '+(patterns4[f.dash]?f.dash:'solid')+' '+(j?f.inner||color:f['edge'+k]||color);
 }
 if(f.spots)for(const k of f.edges){
  const v='lr'.includes(k),z=shift-inset-w/2;
  spotsOn4(box,f,r.x+(v?k==='l'?-z:r.w+z:inset),r.y+(v?inset:k==='t'?-z:r.h+z),(v?r.h:r.w)-2*inset,v,f['edge'+k]||color)
 }
 if(f.diamond)for(const h of ['l','r'])for(const v of ['t','b']){
  if(!f.edges.includes(h)||!f.edges.includes(v))continue;
  const x=h==='l'?r.x+inset:r.x+r.w-inset,y=v==='t'?r.y+inset:r.y+r.h-inset;
  if(f['corner'+v+h]===false)continue;
  const dx=h==='l'?1:-1,dy=v==='t'?1:-1,off=f.cornerInset||0;
  diamond4(box,x+dx*off,y+dy*off,f,f.markColor||color);
  if(f.markKind==='pair'){
   const size=f.markSize??12;
   diamond4(box,x+dx*(off+size),y+dy*(off+size),f,f.markColor||color,size*.55)
  }
 }
}
function time7(ms,f={},ended=false){
 if(!Number.isFinite(ms))return f.empty??'—';
 const t=Math.abs(ms),s=Math.floor(t/1000),h=Math.floor(s/3600),m=Math.floor(s/60)%60;
 const pad=v=>String(v).padStart(2,'0'),digits=ended?f.finish??f.digits??1:f.digits??1;
 return (ms<0?'−':f.plus&&ms>0?'+':'')+(h||f.hours?h+':':'')+(h||f.hours?pad(m)+':':m||f.minutes?m+':':'')+(h||m||f.minutes||f.hours?pad(s%60):s%60)+(digits?'.'+String(Math.floor(t%1000)).padStart(3,'0').slice(0,digits):'')
}
const keys7={timer:'ms',seg:'segment',pb:'pb',wr:'wr',segmentPB:'segmentPB',segmentBest:'segmentBest',sob:'sob',bpt:'bpt',prev:'previous'};
function format7(n,t,d,f){
 if(n.type==='text'&&n.expand5)return t;
 const k=keys7[n.type],pair=(['segmentPB','segmentBest'].includes(n.type)&&t.match(/^(PB:|Best:)\s*(.+)$/))||t.match(/^(.*?)\s{2,}(.+)$/);
 let label=f.label??pair?.[1]??'',value=pair?.[2]??t;
 if(d&&k&&(!f.compare||f.compare==='PB')&&Number.isFinite(d[k])&&!(n.type==='wr'&&(d.manual||d.hidden))&&(f.digits!==undefined||f.finish!==undefined||f.minutes||f.hours||f.plus))value=time7(d[k],{digits:['timer','seg'].includes(n.type)?1:0,...f},d.phase==='Ended');
 if(n.type==='variables'&&f.varKey&&d)value=d.variables?.[f.varKey]??'';
 if(value==='—')value=f.empty??value;
 if(n.type==='wr'&&d?.hidden)return '';
 if(f.form==='label')return label;
 if(f.form==='value'||!label)return String(value);
 return label+(f.form==='spread'?'\t':'  ')+value;
}
function text7(e,n,r,t,d){
 const f=fx(n),s=e.style,v=format7(n,String(t??''),d,f);
 if(e.dataset.last===v)return;e.dataset.last=v;
 e.replaceChildren();let target=e;
 if(f.adorn)target=adorn4(e,f,v);
 else if(v.includes('\t')){const [a,b]=v.split('\t');make(e,'span',a);target=make(e,'span');target.textContent=b;s.justifyContent='space-between';s.paddingInline='7px'}
 else e.textContent=v;
 if(f.padL5!=null)s.paddingLeft=f.padL5+'px';
 if(f.padR5!=null)s.paddingRight=f.padR5+'px';
 if(f.decimal&&/\.\d+$/.test(target.textContent)){
  const m=target.textContent.match(/(\.\d+)$/)[0];target.textContent=target.textContent.slice(0,-m.length);
  const small=make(target,'span',m);small.style.fontSize=f.decimal+'%';small.style.alignSelf='baseline';small.style.color=f.fraction||'inherit'
 }
 const def=({timer:54,seg:33,title:24})[n.type]||19;
 if(!f.leading&&['timer','seg'].includes(n.type))s.lineHeight='1';
 s.fontSize=(f.size||n.font||Math.max(1,Math.min(def,r.h*.78,r.w/(.56*v.length+1))))+'px';
 if(f.overflow==='shrink'&&e.scrollWidth>r.w)s.fontSize=Math.max(f.lower||10,Math.floor(parseFloat(s.fontSize)*r.w/e.scrollWidth))+'px';
}
function decorate7(e,n,r){
 const f=fx(n),s=e.style;
 wall7(e,n);
 if(n.children||['game','pad','log','space','image','line'].includes(n.type))return;
 if(f.family)s.fontFamily=f.family;if(f.weight)s.fontWeight=f.weight;
 if(f.color)s.color=f.color;
 if(f.align)s.justifyContent=f.align;
 if(f.shadow)s.textShadow='1px 2px 4px #000';
 if(f.outline)s.webkitTextStroke=f.outline+'px '+(f.outlineColor||'#141414');
 if(f.tracking)s.letterSpacing=f.tracking+'px';if(f.leading)s.lineHeight=f.leading;
 if(f.overflow==='wrap')s.whiteSpace='normal';
 if(f.overflow==='ellipsis'){s.display='block';s.textAlign=({start:'left',end:'right',center:'center'})[s.justifyContent]||'center';s.textOverflow='ellipsis';s.lineHeight=r.h+'px'}
 if(n.type!=='splits')text7(e,n,r,e.textContent,!run?{ms:791200,segment:45300,pb:1551000,wr:1363000,segmentPB:261000,segmentBest:237000,bpt:1535000,sob:1468000,previous:-4800}:undefined)
}
function pads5(r,f,l){
 let left=f.padL5??6,right=f.padR5??6;
 const g=l.game;
 if(f.avoid5&&g&&r.y<g.y+g.h&&g.y<r.y+r.h){
  const n=l.order.find(t=>t.type==='game');
  if(n){
   const edge=outside5(n,doc.root);
   if(r.x+r.w===g.x)right+=edge.l;
   if(g.x+g.w===r.x)left+=edge.r
  }
 }
 return [left,right]
}
function table7(e,n,r,d,index){
 const f=fx(n),rows=d?.rows||run?.rows||demoRows;
 const count=f.rowMode==='auto'?clamp(rows.length,f.minRows||3,f.maxRows||12):f.rowMode==='height'?Math.max(2,Math.floor(r.h/(f.rowHeight||52))):n.rows;
 const visibleRows=sliceRows(rows,{...n,rows:count},index);
 const height=f.rowMode==='height'?f.rowHeight||52:r.h/count;
 const [left,right]=pads5(r,f,L);e.classList.add('split');e.replaceChildren();
 for(const c of visibleRows){
  const row=make(e,'div'),now=index===c.i&&d?.phase!=='Ended',last=c.i===rows.length-1,done=c.i<index||d?.phase==='Ended';
  const skipped=done&&d&&c.actual==null;
  const state=now?'current':skipped?'skipped':done?'passed':'future';
  row.style.cssText='height:'+height+'px;gap:'+(n.iconGap??9)+'px;font-size:'+Math.min(f.size||20,height*.44)+'px';
  row.style.paddingLeft=left+'px';row.style.paddingRight=right+'px';
  row.style.background=(last&&!now&&f.final)||f[state]||(now?'#395965':'transparent');
  if(f[state+'Ink'])row.style.color=f[state+'Ink'];if(f[state+'Line'])row.style.borderTop='1px solid '+f[state+'Line'];
  if(last)row.style.borderTop='1px solid '+(f.pinLine||'#899296');
  divider4(row,c,f,r,now,last);
  if(f.bottomRule&&c===visibleRows.at(-1))divider4(row,c,f,r,now,last,true);
  if(n.icons!==false){
   const w=Math.min(n.iconSize??38,height*.86,r.w*.22);
   const b=make(row,'b',c.symbol||'');b.style.cssText='width:'+w+'px;flex:none;text-align:center;color:'+gold7();
   if(c.icon){const img=make(b,'img');img.src=d?'/icon/'+d.generation+'/'+c.icon:c.icon;img.style.cssText='display:block;width:100%;height:'+w+'px;object-fit:contain'}
  }
  const inner=make(row,'strong');inner.style.cssText='min-width:0;flex:1;overflow:hidden';
  if(f[state+'Weight'])inner.style.fontWeight=f[state+'Weight'];const name=make(inner,'div',f.noName?'':segmentName8(c.name));name.style.cssText='display:block;border:0;padding:0;overflow:hidden;text-overflow:ellipsis';
  const line=make(inner,'div');line.style.cssText='justify-content:end;gap:'+(f.gap5??7)+'px;border:0;padding:0;font-weight:400';
  for(const cmp of (f.columns||'PB').split(',').map(s=>s.trim()).filter(Boolean).slice(0,4)){
   const ref=cmp==='PB'?c.pb:c.comparisons?.[cmp];
   const live=now&&d&&['Running','Paused'].includes(d.phase)&&Number.isFinite(d.ms)&&f.live!=='off'&&(f.live==='always'||d.ms>=ref-(f.before||0)*1000);
   const actual=c.actual??(live?d.ms:null);
   const diff=Number.isFinite(actual)&&Number.isFinite(ref)?actual-ref:null;
   const cell=make(line,'span',d?(diff===null?'':delta6(diff)):cmp==='PB'?c.delta||'':'');
   cell.style.cssText='margin:0;min-width:3.2em;text-align:right;color:'+(c.best===true?f.best||'#f9d762':diff>0||cell.textContent.startsWith('+')?f.behind||'#ffa55c':f.ahead||'#61cbe9')
   if(f.diff5)cell.style.cssText+=';min-width:0;flex:0 0 '+f.diff5+'px;overflow:hidden;text-overflow:ellipsis';
   if(f.diffAlign5)cell.style.textAlign=f.diffAlign5
  }
  const t=make(line,'b',f.noTime?'':d?time6(c.actual??(done?null:c.pb)):c.time||clock(c.pb));t.style.fontWeight='400';if(f.time5&&!f.noTime)t.style.cssText+=';flex:0 0 '+f.time5+'px;text-align:right;overflow:hidden;text-overflow:ellipsis';if(f.timeAlign5)t.style.textAlign=f.timeAlign5;rowAlpha4(row,f)
 }
}
