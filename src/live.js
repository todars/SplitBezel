const hosted=location.origin==='http://127.0.0.1:18478',output=hosted&&location.pathname==='/';
let active=hosted,revision='',snapshot=null,dirtyRows='',targets=[],lastUpdate=0,feedId=0;
function time6(ms,decimal=false){
 if(!Number.isFinite(ms))return '—';
 let t=Math.abs(ms);
 return (ms<0?'−':'')+(t<60000&&decimal?Math.floor(t/1000):clock(t/1000))+(decimal?'.'+Math.floor(t/100)%10:'')
}
function delta6(v){return !Number.isFinite(v)?'—':(v>0?'+':'')+time6(v,Math.abs(v)<60000)}
function details(d){
 const label=d.manual?.label||({manual:'REF',cached:'WR*'})[d.wrMode]||'WR';
 return {title:d.category,gameName:d.gameName,pb:'PB   '+time6(d.pb),wr:d.hidden?'':label+'   '+(d.manual?.time||time6(d.wr)),holder:d.hidden?'':d.manual?.holder||d.record?.runner||'',timer:time6(d.ms,true),seg:time6(d.segment,true),segmentPB:'PB: '+time6(d.segmentPB),segmentBest:'Best: '+time6(d.segmentBest),bpt:'Best Possible Time   '+time6(d.bpt),sob:'Sum of Best   '+time6(d.sob),prev:'Previous Segment   '+delta6(d.previous),attempts:String(d.attempts??''),progress:Math.min(d.count,Math.max(0,d.index)+1)+' / '+d.count,currentName:segmentName8(d.currentName),platform:d.platform,region:d.region,timing:d.timing,comparison:d.comparison,variables:Object.entries(d.variables||{}).map(([k,v])=>k+' '+v).join(' · ')}
}
function bindTargets(){
 targets=[];dirtyRows='';
 for(const e of stage.querySelectorAll('.box')){
  const n=find(doc,e.dataset.key);if(n.children||(n.type==='text'&&!n.expand5)||['game','space','line','image'].includes(n.type))continue;
  if(['pad','log'].includes(n.type)){
   e.replaceChildren();make(e,'canvas').style.cssText='width:100%;height:100%;object-fit:contain'
  }else if(active){e.replaceChildren();delete e.dataset.last}
  targets.push({n,e,r:L.boxes.get(n.id)})
 }
 if(active&&snapshot){const lost=document.body.classList.contains('lost');paint(lost?{...snapshot,stamp:Date.now(),pad:''}:snapshot);if(lost){document.body.classList.add('lost');if(!output)$('source').textContent=stage.dataset.reason||'通信切断'}}else inputs7(feed7(null))
}
function paint(raw){
 if(typeof raw.inputEnabled==='boolean')setInput8(raw.inputEnabled);
 inputs7(feed7(raw.pad));
 const valid=Array.isArray(raw.rows)&&raw.rows.length&&Number.isFinite(raw.stamp)&&Math.abs(Date.now()-raw.stamp)<1800;
 document.body.classList.toggle('lost',!valid);if(!valid){if(!output)$('source').textContent='LiveSplit 待機中';return}
 const d=aliases7(raw),vals=details(d);
 vals.gameFull=raw.gameName;vals.categoryFull=raw.category;
 const key=JSON.stringify([d.index,d.phase,d.generation,d.rev5||d.rows]);
 for(const {n,e,r} of targets){
  if(['pad','log'].includes(n.type))continue;
  if(n.type==='splits'){const row=d.rows[d.index],f=fx(n),show=row&&f.live!=='off'&&(f.live==='always'||[row.pb,...Object.values(row.comparisons||{})].some(t=>Number.isFinite(t)&&d.ms>=t-1000*(f.before||0)));const tick=show?Math.floor(d.ms/100):-1;if(dirtyRows!==key||e._tick!==tick){table7(e,n,r,d,d.index);e._tick=tick}continue}
  text7(e,n,r,n.type==='text'?expand5(n,vals):metric7(n,d,vals[n.type]),d);
  if(n.type==='timer'){
   e.style.color=timerColor7(d,fx(n));
  }
 }
 dirtyRows=key;
 if(!output)$('source').textContent='LiveSplit · '+d.category+' · '+d.count+'区間'
}

async function getJSON(path,opt={}){
 let res=await fetch(path,{cache:'no-store',signal:AbortSignal.timeout(2200),...opt});
 if(!res.ok)throw Error('HTTP '+res.status);return res.json()
}
// One cache per reader. A revision includes the Bridge instance generation.
let sync5='',failure5='',layoutError5='';
const metrics5=hosted&&location.hash==='#metrics'?{start:performance.now(),bytes:0,requests:0,full:0,errors:0,resync:0,rtt:[],build:[],interval:[],last:0}:null;
function sample5(a,v){if(Number.isFinite(v)){if(a.length>=600)a.shift();a.push(v)}}
if(metrics5)window.splitBezelMetrics=()=>{
 const m=metrics5,seconds=(performance.now()-m.start)/1000;
 const stats=a=>{const b=a.slice().sort((x,y)=>x-y);return [b[Math.floor(b.length*.50)],b[Math.floor(b.length*.95)]]};
 return {seconds,bytesPerSec:m.bytes/seconds,requestsPerSec:m.requests/seconds,full:m.full,errors:m.errors,resync:m.resync,responseMs:stats(m.rtt),buildMs:stats(m.build),updateMs:stats(m.interval)}
};
function merge5(raw,prior){
 if(!raw||!Number.isFinite(raw.stamp)||Math.abs(Date.now()-raw.stamp)>1800)throw Error('計測データ待ち');
 if(Array.isArray(raw.rows)){
  if(!raw.rows.length||raw.count!==raw.rows.length)throw Error('区間表不一致');
  return raw
 }
 if(!raw.rev5||raw.rev5!==prior?.rev5||raw.generation!==prior.generation)throw Error('再同期');
 return {...prior,...raw}
}
function fault5(label,err){
 if(metrics5)metrics5.errors++;
 if(label!==failure5)console.warn(label,err);
 failure5=label;
 if(!output)$('source').textContent=label;
 if(label!=='通信切断'&&label!=='計測データ待ち')return;
 sync5='';
 if(Date.now()-lastUpdate<1800)return;
 document.body.classList.add('lost');stage.dataset.reason=label;
 resetInput8();inputs7(neutral8());
 if(snapshot)snapshot.pad=''
}
function guardedLayout5(action){
 const prev={doc,id,routed7,broadcast7};
 try{action()}catch(err){
  const changed=prev.doc!==doc;
  ({doc,id,routed7,broadcast7}=prev);
  if(changed)draw();
  throw err
 }
}
async function tick5(){
 const current=feedId,m=metrics5,start=m?performance.now():0;
 let raw,state;
 try{
  const res=await fetch('/state?v='+sync5+(m?'&stats=1':''),{cache:'no-store',signal:AbortSignal.timeout(1800)});
  if(!res.ok)throw Error('HTTP '+res.status);
  const body=await res.text();
  if(current!==feedId||!active)return;
  if(m){m.requests++;m.bytes+=new TextEncoder().encode(body).length;sample5(m.rtt,performance.now()-start)}
  try{
   raw=JSON.parse(body);
   // The PC setting still applies while the timer has no splits loaded.
   if(typeof raw?.inputEnabled==='boolean'&&raw.inputEnabled!==inputEnabled8){
    setInput8(raw.inputEnabled);
    inputs7(feed7(raw.pad))
   }
   state=merge5(raw,snapshot)
  }
  catch(e){sync5='';return fault5('計測データ待ち',e)}
 }catch(e){if(current===feedId&&active)fault5('通信切断',e);return}
 if(m){
  if(raw.rows){m.full++;if(snapshot&&!sync5)m.resync++}
  sample5(m.build,state.buildMs)
 }
 const prior=snapshot;snapshot=state;lastUpdate=Date.now();sync5=state.rev5||'';
 let issue;
 try{guardedLayout5(()=>route7(state))}catch(e){issue=e}
 try{paint(state)}catch(e){snapshot=prior;sync5='';dirtyRows='';return fault5('描画エラー',e)}
 if(m){const now=performance.now();if(m.last)sample5(m.interval,now-m.last);m.last=now}
 if(issue)fault5('配置エラー',issue);else failure5=''
}
async function poll6(){
 try{if(active)await tick5()}catch(e){fault5('描画エラー',e)}
 finally{setTimeout(poll6,active?30:300)}
}
async function applyStored(){
 const rev=await getJSON('/revision');
 if(rev===revision)return;
 const data=await getJSON('/layout');
 if(data)guardedLayout5(()=>{
  validate(data);check(!layout(data).warnings.length);
  broadcast7=data;routed7='';doc=data;id=null;draw()
 });
 revision=rev;stage.classList.add('ready')
}
async function watch(){
 try{await applyStored();layoutError5=''}catch(e){
  const message=(e instanceof TypeError&&e.message.includes('fetch')||e.name==='TimeoutError')?'配置通信待ち':'保存配置エラー';
  if(message!==layoutError5)console.warn(message,e);
  layoutError5=message;if(!output)msg(message)
 }
 if(output)setTimeout(watch,1000)
}
window.refresh6=bindTargets;
setInterval(()=>{if(!active&&demo7)inputs7(demoFeed7())},40);
if(hosted){
 doc=template7('classic');
 if(output){
 preview=true;document.body.classList.add('obs','preview');watch()
 }else{
 $('live').hidden=false;
 $('live').onclick=()=>{active=!active;feedId++;snapshot=null;sync5='';failure5='';lastUpdate=0;document.body.classList.remove('lost');$('live').classList.toggle('active',active);$('live').textContent=active?'接続中':'実データ';$('lss').hidden=active;$('source').textContent=active?'接続中':'見本データ';setRun(null);$('method').hidden=true;draw()};
 $('live').classList.add('active');$('lss').hidden=true;
 initEditor7();

 }
 poll6()
}
