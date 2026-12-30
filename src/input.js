let demo7=false,delayBuffer=[],broadcast7=null,routed7='';
let inputEnabled8=false;
const keys8=['A','B','X','Y','LS','RS','L','R','ZL','ZR','+','−','←','↑','→','↓'];
const neutral8=()=>({down:new Set(),axes:[0,0,0,0],history:[]});
let stream8=null;
function resetInput8(){stream8=null;delayBuffer=[]}
function setInput8(on){
 if(inputEnabled8===on)return;
 inputEnabled8=on;resetInput8();
 if(snapshot){snapshot.pad='';snapshot.inputEnabled=on}
}
function demoFeed7(){
 const frame=neutral8(),tick=Math.floor(Date.now()/160);
 const cycle=[['A'],[],['ZL','X'],[],['B'],[],['Y'],[],['A'],[]];
 frame.axes[0]=Math.round(Math.sin(tick/3)*24500);
 frame.down=new Set(cycle[tick%10]);
 for(let i=15;i>=0;i--){const keys=cycle[(tick-i)%10];if(keys.length)frame.history.push({keys,age:i*160})}
 return frame
}
function decode8(encoded,now){
 if(!encoded||encoded.length!==4140)return null;
 let a;try{a=new DataView(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer)}catch{return null}
 if(a.byteLength!==3104||a.getUint32(4,true)!==0x315a4253)return null;
 const seq=a.getInt32(0,true),id=a.getBigInt64(8,true);
 if(seq<1||id<=0n)return null;
 const pos=i=>32+24*((i-1)%128),time=p=>Number(a.getBigInt64(p+4,true));
 const stamp=time(pos(seq));
 if(stamp>now+16||stamp<now-500)return null;
 if(!stream8||stream8.id!==id||seq<stream8.seq||stamp-stream8.stamp>500||stamp<stream8.stamp||seq-stream8.seq>=128){
  resetInput8();stream8={id,first:seq}
 }
 Object.assign(stream8,{seq,stamp});
 const frame=neutral8();let prior=null,previous=null;
 for(let i=Math.max(stream8.first,seq-127);i<=seq;i++){
  const p=pos(i),t=time(p);
  if(a.getInt32(p,true)!==i||a.getUint16(p+12,true)!==1||t>stamp||t<=0){
   if(i===seq)return null;
   prior=previous=null;frame.history=[];continue
  }
  if(previous!==null&&(t<previous||t-previous>500)){prior=null;frame.history=[]}
  const mask=a.getUint16(p+14,true),pressed=prior===null?0:mask&~prior;
  if(pressed)frame.history.push({at:t,keys:keys8.filter((k,j)=>pressed&(1<<j))});
  previous=t;prior=mask;
  if(i===seq){
   frame.down=new Set(keys8.filter((k,j)=>mask&(1<<j)));
   frame.axes=frame.axes.map((_,j)=>a.getInt16(p+16+2*j,true))
  }
 }
 return frame
}
function feed7(data){
 if(!output&&demo7)return demoFeed7();
 if(!inputEnabled8||!data){resetInput8();return neutral8()}
 const now=Date.now(),wait=doc.root.delay||0;
 const frame=decode8(data,now);
 if(!frame){resetInput8();return neutral8()}
 if(!wait)delayBuffer=[];
 else{
  delayBuffer.push({now,frame});
  while(delayBuffer.length>1&&delayBuffer[1].now<=now-wait)delayBuffer.shift();
  if(delayBuffer[0].now>now-wait)return neutral8()
 }
 const shown=wait?delayBuffer[0].frame:frame;
 return {...shown,history:shown.history.map(e=>({keys:e.keys,age:Math.max(0,now-wait-e.at)}))}
}
function log7(history,down,f){
 const allowed=(f.keys||'A B X Y L R ZL ZR + − LS RS').split(/\s+/).filter(x=>labels.includes(x));
 const dur=f.duration||1500,events=[];
 for(const event of history){
  const keys=event.keys.filter(x=>allowed.includes(x));if(!keys.length)continue;
  const prev=events.at(-1);
  if(prev&&f.window&&prev.age-event.age<=f.window)prev.keys=[...new Set([...prev.keys,...keys])];
  else if(prev&&f.merge&&prev.keys.join()===keys.join()&&prev.age-event.age<240){prev.count++;prev.age=event.age}
  else events.push({...event,keys,count:1})
 }
 const vertical=['down','up'].includes(f.dir),flip=['left','up'].includes(f.dir);
 const len=1290,ink=f.normal||gold7(),press=f.press||'#52d9fa';
 const list=events.slice(-(f.limit||14));
 g.save();g.resetTransform();
 if(vertical){g.canvas.width=162;g.canvas.height=1290;g.translate(81,0);g.rotate(Math.PI/2);g.translate(0,-81)}
 g.textAlign='center';g.textBaseline='middle';g.font='600 '+(f.textScale||100)*.22+'px Segoe UI';
 if(f.view==='timeline'){
  const rows=allowed.slice(0,10),h=152/rows.length;
  g.font='600 '+Math.min(17,h)+'px Segoe UI';
  rows.forEach((key,i)=>{
   let y=6+i*h;g.fillStyle=ink;g.fillText(key,20,y+h/2);g.fillStyle='#ffffff18';g.fillRect(42,y,len-50,1);
   for(const e of list)if(e.keys.includes(key)){
    const x=e.age/dur*(len-80);g.fillStyle=ink;g.fillRect(flip?45+x:len-32-x,y+1,24,h-3)
   }
   if(down.has(key)){g.fillStyle=press;g.fillRect(flip?42:len-6,y,5,h-1)}
  })
 }else{
  let pos=0;
  for(const e of list.reverse()){
   const text=e.keys.join(' '+(f.symbol??'+')+' ')+(e.count>1?' ×'+e.count:'');
   const width=f.view==='text'?g.measureText(text).width+18:e.keys.length*74-14+(e.count>1?46:0);
   if(pos+width>len)break;
   let x=flip?pos:len-pos-width;
   g.globalAlpha=Math.max((f.fade??18)/100,1-e.age/dur);
   g.fillStyle=ink;
   if(f.view==='text')g.fillText(text,x+width/2,81);
   else{
    e.keys.forEach((key,i)=>{
     const X=x+30+74*i,held=f.held&&down.has(key);
     g.fillStyle=ink;if(i)g.fillText(f.symbol??'+',X-37,81);
     const w=key.length===1?44:56;
     g.beginPath();g.roundRect(X-w/2,59,w,44,w===44?22:12);g.strokeStyle=held?press:ink;g.lineWidth=f.lineWidth||2;g.stroke();
     g.fillStyle=held?press:f.letters||'#e7edf0';g.fillText(key,X,81)
    });
    if(e.count>1)g.fillText('×'+e.count,x+width-22,81)
   }
   pos+=width+(f.spacing??24)
  }
 }
 g.restore()
}
function inputs7(feed){
 const visible=inputEnabled8||(!output&&demo7);
 stage.classList.toggle('hideInput8',!visible);
 if(!visible)return;
 for(const {n,e} of targets){
  if(!['pad','log'].includes(n.type))continue;
  const f=fx(n),c=e.firstChild;
  cfg.theme=doc.theme==='gold'?'C':'B';cfg.colors={press:f.press||'#52d9fa',bg:f.bg||'#181818'};
  padDraw(feed,f);
  const src=surfaces[n.type==='pad'?'pad':'history'];
  if(c.width!==src.width||c.height!==src.height){c.width=src.width;c.height=src.height}
  const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(src,0,0)
 }
}
function ident7(d){return {game:d.gameName,category:d.category,timing:d.timing,vars:d.variables||{}}}
function rulesUI7(){
 const data=snapshot?.gameName?snapshot:{gameName:run?.gameName||sample.gameName,category:run?.title||sample.title,timing:run?.method||'RealTime'};
 const k=ident7(data),settings=clone(doc.root.settings||{rules:[],records:[],games:[]}),record=P7.record(settings.records,k);
 const modal=make(document.body,'dialog',null,'library');modal.onclose=()=>modal.remove();modal.showModal();
 make(modal,'h2','カテゴリーと記録');make(modal,'p',k.game+' / '+k.category+' / '+k.timing);make(modal,'p','変数　'+(Object.entries(k.vars).map(([key,value])=>key+' = '+value).join(' ／ ')||'なし'));
 const input=(l,v)=>field7(modal,l,'value',v||'',null,()=>{});
 const alias=input('ゲーム略称',settings.games.find(x=>x.game===k.game)?.alias),cat=input('カテゴリー略称',record?.cat),time=input('手動WR',record?.time),holder=input('保持者',record?.holder);
 const fields=Object.keys(k.vars).map(v=>[v,field7(modal,v,v,!record?.partial||Object.hasOwn(record.vars,v),'checkbox',()=>{})]);
 const auto=field7(modal,'自動切替','auto',settings.auto,'checkbox',()=>{});
 make(modal,'p','選択した条件と現在の配置のコピーを登録します。OBSは反映済みのコピーだけを使用します。');
 const register=field7(modal,'配置も登録','register',false,'checkbox',()=>{});
 for(const rule of [...settings.rules])btn(modal,'削除　'+rule.category+' · '+rule.scene.label,ev=>{settings.rules.splice(settings.rules.indexOf(rule),1);ev.target.remove()});
 btn(modal,'適用',()=>{
  const vars=Object.fromEntries(fields.filter(([,c])=>c.checked).map(([v])=>[v,k.vars[v]]));
  const r={...k,vars,partial:fields.length!==Object.keys(vars).length,cat:cat.value,time:time.value,holder:holder.value};
  settings.games=settings.games.filter(x=>x.game!==k.game);settings.games.push({game:k.game,alias:alias.value});
  const same=x=>x.game===k.game&&x.category===k.category&&x.timing===k.timing&&JSON.stringify(x.vars)===JSON.stringify(vars);
  settings.records=settings.records.filter(x=>!same(x));settings.records.push(r);
  settings.auto=auto.checked;
  if(register.checked){
   const scene=clone(doc);delete scene.root.settings;
   scene.label=doc.label||k.category;settings.rules=settings.rules.filter(x=>!same(x));settings.rules.push({...r,id:newId(),scene})
  }
  edit(d=>{d.root.settings=settings},true);modal.close()
 });btn(modal,'キャンセル',()=>modal.close())
}
function route7(d){
 if(!output||!broadcast7||!d.gameName||d.phase!=='NotRunning')return;
 
 const s=broadcast7.root.settings;
 if(!s?.auto)return;
 const key=P7.target(s.rules.filter(r=>r.timing===d.timing),ident7(d),'');
 if(key===routed7)return;
 const next=clone(s.rules.find(x=>x.id===key)?.scene||broadcast7);
 next.root.settings=s;validate(next);check(!layout(next).warnings.length);
 routed7=key;doc=next;draw()
}
function aliases7(d){
 const s=doc.root.settings;if(!s||!d.gameName)return d;
 const r=P7.record(s.records,ident7(d));
 return {...d,gameName:s.games.find(x=>x.game===d.gameName)?.alias||d.gameName,category:r?.cat||d.category,localHolder:r?.holder,...(r?.time?{manual:{label:'WR',time:r.time,holder:r.holder},record:null,hidden:false}:{})}
}
async function asset7(file){
 check(file.size<(hosted?8000000:900000),hosted?"8MB未満の画像を指定してください":"オフラインでは900KB未満です");
 const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});return hosted?await upload7(data):data
}
