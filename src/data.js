
'use strict';
let run=null,preview=false;
function png(raw){
 try{
 let bytes=atob(raw),start=bytes.indexOf('\x89PNG\r\n\x1a\n'),end=bytes.indexOf('IEND\xaeB\x60\x82',start);
 if(start<0||end<start||end-start>512000)return '';
 let dim=i=>[0,1,2,3].reduce((a,j)=>a*256+bytes.charCodeAt(start+i+j),0);
 if(dim(16)>1024||dim(20)>1024)return '';
 return 'data:image/png;base64,'+btoa(bytes.slice(start,end+8))
 }catch{return ''}
}
function seconds(s){
 let m=/^(?:(\d+)\.)?(\d+):(\d+):(\d+)(?:\.(\d+))?$/.exec(s);
 return m?Number(m[1]||0)*86400+Number(m[2])*3600+Number(m[3])*60+Number(m[4])+Number('0.'+(m[5]||0)):null
}
function clock(t){
 if(t==null||!Number.isFinite(t))return '—';
 const pad=n=>String(Math.floor(n)).padStart(2,'0');
 return (t>=3600?Math.floor(t/3600)+':'+pad(t/60%60):Math.floor(t/60))+':'+pad(t%60)
}
function readRun(xml,method='RealTime'){
 if(/<!DOCTYPE/i.test(xml))throw Error('DTD非対応');
 let root=new DOMParser().parseFromString(xml,'application/xml').documentElement;
 if(root.tagName!=='Run')throw Error('LiveSplit の .lss を選んでください');
 const get=(el,key)=>el.querySelector(':scope > '+key)?.textContent.trim()||'';
 let nodes=[...root.querySelectorAll(':scope > Segments > Segment')];
 if(!nodes.length||nodes.length>5000)throw Error('区間数が範囲外です');
 let rows=nodes.map((el,i)=>({i,name:get(el,'Name'),icon:png(get(el,'Icon')),pb:seconds(get(el,'SplitTimes > SplitTime[name="Personal Best"] > '+method)),best:seconds(get(el,'BestSegmentTime > '+method))}));
 return {rows,method,title:get(root,'CategoryName'),gameName:get(root,'GameName'),attempts:get(root,'AttemptCount'),platform:get(root,'Metadata > Platform'),region:get(root,'Metadata > Region')}
}
function values(d){
 if(!d)return {...sample,gameFull:sample.gameName,categoryFull:sample.title};
 let a=d.rows,i=Number($('position').value)-1;
 i=clamp(i,0,a.length-1);
 let c=a[i],before=i?a[i-1].pb:0;
 const data=aliases7({gameName:d.gameName,category:d.title,timing:d.method||'RealTime'});
 return {gameFull:d.gameName,categoryFull:d.title,title:data.category,gameName:data.gameName,pb:'PB   '+clock(a.at(-1).pb),wr:'WR   '+(data.manual?.time||'—'),holder:data.manual?.holder||data.localHolder||'—',timer:'0.0',seg:'0.0',segmentPB:'PB: '+clock(c.pb!=null&&before!=null?c.pb-before:null),segmentBest:'Best: '+clock(c.best),bpt:'Best Possible Time     —',sob:'Sum of Best     —',prev:'Previous Segment     —',attempts:d.attempts,progress:(i+1)+' / '+a.length,currentName:segmentName8(c.name),platform:d.platform,region:d.region,timing:d.method,comparison:'Personal Best',variables:'—',pad:sample.pad,log:sample.log}
}
// Only presentation uses this function. Keep raw row keys and section markers intact.
function segmentName8(name,alias){
 if(alias?.trim())return alias;
 if(!name||doc.root.hideSubsplitMarkers!==true)return name;
 const s=name.replace(/^\{(?=[^{}]*[^{}\s])[^{}]+\}\s*/,'').replace(/^-(?!-)\s*/,'');
 return s.trim()?s:name
}
let lastSegments8,hiddenSegments8;
function refreshSegments8(){
 const hide=doc.root.hideSubsplitMarkers===true;
 if(lastSegments8===run&&hiddenSegments8===hide)return;
 lastSegments8=run;hiddenSegments8=hide;
 if(run)for(const c of run.rows){
  const option=$('position').options[c.i];
  if(option)option.textContent=(c.i+1)+' / '+run.rows.length+'　'+segmentName8(c.name)
 }
}
function setRun(d){
 lastSegments8=null;
 run=d;$('position').hidden=$('clearRun').hidden=!d;
 $('position').replaceChildren();
 if(d)for(let c of d.rows)$('position').add(new Option((c.i+1)+' / '+d.rows.length+'　'+c.name,c.i+1));
 $('source').textContent=d?d.title+' · '+d.rows.length+'区間（静止）':'見本データ';
 draw()
}
const demoRows=['Harbor','Embers','Mill','Cascade','Sun Gate','Star Hall','Citadel','Eclipse','Summit'].map((name,i)=>({name,i,time:['4:08','7:12','9:48','12:02','13:59','17:40','20:04','22:57','24:36'][i],delta:['−4.1','+2.3','−0.3','−5.1'][i],symbol:['●','∪','◆','❄','◇','⚔','◈','✦','◎'][i]}));
function sliceRows(a,n,index){
 let count=Math.min(n.rows,a.length),pin=n.pin!==false&&a.length>count;
 let len=count-Number(pin),start=n.follow===false?0:clamp(index-Math.floor(len/2),0,a.length-len-Number(pin));
 let out=a.slice(start,start+len);if(pin)out.push(a.at(-1));return out
}
