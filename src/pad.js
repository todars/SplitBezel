
'use strict';
let cfg={theme:'C',colors:{press:'#52d9fa',bg:'#181818'}};
const surfaces={};
function moveCanvas(key){
 const c=surfaces[key]??=document.createElement('canvas');
 if(!c.dataset.init){c.width=key==='pad'?600:1290;c.height=162;c.dataset.init='1'}
 g=c.getContext('2d');g.resetTransform();g.clearRect(0,0,c.width,c.height);if(key==='history')g.translate(-636,0);
 g.lineCap='round';g.textAlign='center';g.textBaseline='middle';
}
let g,labels=['A','B','X','Y','LS','RS','L','R','ZL','ZR','+','−','←','↑','→','↓'];

function padDraw(frame,f={}){
 const cyan=cfg.colors.press,steel=f.normal||gold7(),dark=cfg.colors.bg,white=f.letters||'#e7edf0';
 const {down,axes:[x,y,u,v]}=frame;
 const history=frame.history.filter(item=>item.age<(f.duration||1500));
 const on=k=>down.has(labels[k]);
 function text(s,x,y,col,size=18){g.font='600 '+(size*(f.textScale||100)/100)+'px Segoe UI';g.fillStyle=col;g.fillText(s,x,y)}
 function disk(x,y,r,fill,edge){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=fill;g.fill();g.strokeStyle=edge;g.lineWidth=f.lineWidth||2;g.stroke()}
 function stick(cx,cy,dx,dy,k){
 disk(cx,cy,39,dark,on(k)?cyan:steel);
 disk(cx+dx/1500,cy-dy/1500,16,on(k)?white:Math.abs(dx)+Math.abs(dy)>2200?cyan:f.stick||'#687883',on(k)?cyan:steel);
 if(on(k))text(labels[k],cx+dx/1500,cy-dy/1500,dark,14)
 }
 moveCanvas('pad');
 g.globalAlpha=1;
 stick(87,81,x,y,4);stick(393,81,u,v,5);
 for(let side=0;side<2;side++)for(let top=0;top<2;top++){
 let k=6+side+top*2,cx=side?506:87,angle=(side?0:Math.PI)+(top?-1:1)*(side?1:-1)*.76;
 g.beginPath();g.arc(cx,81,60,angle-.61,angle+.61);g.strokeStyle=on(k)?cyan:(cfg.theme==='C'?'#998862':'#647c87');g.lineWidth=9;g.stroke();
 text(labels[k],cx+(side?64:-64),top?33:130,on(k)?cyan:steel,16)
 }
 function button(k,X,Y,r=17){disk(X,Y,r,on(k)?cyan:dark,on(k)?cyan:steel);text(labels[k],X,Y,on(k)?dark:white)}
 for(let k=0;k<4;k++){
 let a=k*Math.PI/2;button([0,1,3,2][k],506+33*Math.cos(a),81+33*Math.sin(a));
 let dx=Math.round(Math.cos(a)),dy=Math.round(Math.sin(a));
 g.fillStyle=on([14,15,12,13][k])?cyan:steel;g.fillRect(185+dx*22,70+dy*22,22,22)
 }
 g.fillStyle=steel;g.fillRect(185,70,22,22);button(11,295,59,15);button(10,295,103,15);
 g.globalAlpha=1;
 moveCanvas('history');if(g.canvas.width!==1290){g.canvas.width=1290;g.canvas.height=162}log7(history,down,f)
}
