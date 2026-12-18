// The still composition and the browser share a 960 by 540 coordinate system.
const pi=Math.PI,tau=pi*2
export function studio(g,seed=59){
 const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 function fade(x,y,u,v,...colors){const grd=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>grd.addColorStop(i/(colors.length-1),c));return grd}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function path(c,list,stroke=0){g.beginPath();for(let [i,p] of list.entries())if(!i)g.moveTo(...p);else if(p.length===2)g.lineTo(...p);else if(p.length===4)g.quadraticCurveTo(...p);else g.bezierCurveTo(...p)
 if(stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}}
 function dot(x,y,r,c,v=r,rot=0){g.beginPath();g.ellipse(x,y,r,v,rot,0,tau);g.fillStyle=c;g.fill()}
 function glow(x,y,r,c){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,a)}
 function box(x,y,w,h,r,c){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
 function lamp(x,y,r,hue=false){
  g.save();g.translate(x,y);g.scale(r/50,r/50);glow(0,0,156,hue?'#ff6b4296':'#ff9c478a')
  dot(0,0,48,fade(-46,-15,46,14,...(hue?['#a42934','#ff733a','#ffbd77','#ed5528','#a52923']:['#bf4a18','#ffad40','#ffecad','#ffa52f','#e36817'])),57)
  for(let j=-3;j<=3;j++)path('#8833166e',[[j*5.5,-55],[j*18,-28,j*18,28,j*5.5,55]],1)
  for(let j=-49;j<50;j+=5){let a=Math.sqrt(1-j*j/3300)*48;path('#95361259',[[-a,j],[0,j+6,a,j]],.85)}
  box(-21,-58,42,8,3,'#361f24');box(-19,50,38,8,3,'#401d21');rect(-1.2,58,2.4,10,'#e6af67');dot(0,68,3,'#e65c28');path('#c93c11',[[-1,71],[1,71],[4,91],[-4,91]]);glow(-6,-8,37,'#fff1aa95');g.restore()
 }
 const bloom=(x,y,r,c)=>{for(let i=0;i<5;i++){const a=i*tau/5+.5;dot(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.56,c,r*.43,a)}dot(x,y,r*.25,'#ffb943')}
 function plum(x,y,m=1){
  g.save();g.translate(x,y);g.scale(m,m)
  for(let j=0;j<18;j++){
   const b=12+rnd()*140,t=b*.52,l=54+rnd()*134,dx=b+l,dy=t+l*(rnd()-.3)
   path('#432634',[[b,t],[b+l*.6,t+16,dx,dy]],rnd()*2+1.3)
   for(let i=0;i<7;i++){let k=rnd();let u=b+l*(k+(1-k)*k*.2),v=t+(dy-t)*k*k+32*k*(1-k)
    if(rnd()>.35)bloom(u,v,4+rnd()*7,rnd()>.45?'#ffd3bd':'#ff988f');else dot(u,v,3,'#db5c64',6,k)}
  }
  path('#2c1e2b',[[-50,-20],[90,22,140,95,220,108],[128,89,85,41,-50,2]]);g.restore()
 }
 function night(){
  rect(0,0,960,540,fade(0,0,0,540,'#061630','#164866','#4d7a94','#112c4a'))
  glow(580,155,238,'#f6ad7180');glow(580,132,157,'#ffda8b4b')
  dot(578,140,79,fade(578,60,578,221,'#fff5c5','#ffce73','#ff8541'))
  for(let i=0;i<165;i++)dot(rnd()*960,rnd()*194,.28+rnd()*.95,'#fff4d994')
  for(let i=0;i<38;i++){const x=rnd()*960,y=80+rnd()*135;rect(x,y,rnd()*150,.7+rnd()*1.6,'#dcbba330')}
  for(let j=0;j<3;j++){let pts=[[0,300]];for(let x=0;x<=970;x+=9)pts.push([x,178+j*28+Math.sin(x/52+j*.7)*16+Math.sin(x/31)*8+rnd()*8]);path(['#475065','#243856','#162e47'][j],[...pts,[970,300]])}
  for(let i=0;i<94;i++){let x=rnd()*960,y=254-(14+rnd()*59)*(1+Math.abs(x-490)/320),w=16+rnd()*38
   rect(x,y,w,280-y,rnd()>.45?'#142b43':'#14233b');for(let j=y+6;j<250;j+=8)for(let k=x+4;k<x+w-2;k+=6)if(rnd()>.59)rect(k,j,3,3,rnd()>.5?'#ffd8929c':'#8eafbf55')
  }
  rect(0,276,960,264,fade(0,274,0,540,'#407b94','#0c4862','#082643','#07182a'))
  for(let i=0;i<2250;i++){
   const v=rnd(),x=rnd()*960,y=278+v*263,k=Math.abs(x-567+v*38)<(12+rnd()*120)*(.5+v)
   rect(x,y,rnd()*(6+24*v),.4+rnd()*1.3,k?'#ffbf6680':'#77cff139')
  }
  for(const mirror of [false,true]){g.save();if(mirror){g.translate(960,0);g.scale(-1,1)}
   path('#071b32',[[0,132],[215,200],[360,261],[361,288],[0,479]])
   for(let j=0;j<78;j++){let x=rnd()*323,y=110+x*.41+rnd()*61,r=(1-x/355)*42+10;dot(x,y,r,['#0a1a31','#092135','#113349','#172938'][j%4],r*1.27)}
   for(let i=0;i<40;i++){let x=i*8.6,y=283-x*.11;rect(x,y,5,13,'#66332b');glow(x,y,14,'#ff9e389e');dot(x,y,2.2,'#ffdd84',3)}
   g.restore()
  }
  for(const x of [333,431,529,627]){
   rect(x,270,24,45,'#132437');rect(x-6,307,37,7,'#3b4647');rect(x+1,270,4,37,'#916b54')
   for(let i=0;i<3;i++)rect(x,282+i*10,22,1,'#0d1425')
  }
  rect(280,251,438,26,fade(0,251,0,278,'#edae68','#794e44','#112337'))
  rect(274,249,448,4,'#ffcc83')
  for(let i=0;i<23;i++){const x=282+i*19.5;rect(x,234,4,16,'#35282e');dot(x+2,234,3,'#ffd897')}
  rect(281,239,431,2,'#ffb559')
  for(let j=0;j<3;j++){let y=j*24+254;path('#fea94488',[[0,y],[141,y+62,308,263+j*10]],2);path('#fea94488',[[660,261+j*10],[796,y+60,960,y]],2)}
  for(const [x,y,r] of [[25,114,35],[141,100,22],[234,165,17],[304,152,12],[389,187,9],[694,120,15],[750,183,11],[852,79,25],[926,146,31],[100,243,10],[829,214,11]]){
   rect(x,0,1,y,'#201726ba');lamp(x,y,r,x%2===0)
  }
  for(let i=0;i<39;i++){let v=rnd(),x=300+rnd()*415+(rnd()-.5)*v*300,y=319+v*v*214,r=3+v*v*11
   dot(x,y+r*1.5,r*2,'#fed68070',1.8);glow(x,y,r*4,'#ff892994');box(x-r,y-r,r*2,r*1.8,2,'#ffbd66');rect(x-r*.6,y-r*.8,r*.9,r*1.4,'#ffedaa')}
  g.save();g.translate(978,-26);g.scale(-1,1);plum(0,0,1.15);g.restore()
  plum(-56,-51,1.13)
 }
 function sweet(focus,waiting){
  rect(0,0,960,540,fade(0,0,140,540,'#08152b','#18334b','#4a3540','#141625'))
  for(let i=0;i<70;i++){const x=rnd()*960,y=rnd()*233;glow(x,y,rnd()*30+6,i%3?'#ffb96b26':'#ff6e3831')}
  rect(0,232,960,310,fade(55,232,677,547,'#372530','#65382d','#261e2b','#171a26'))
  for(let i=0;i<500;i++){let y=233+rnd()*307;rect(rnd()*960,y,rnd()*243,.3+rnd(),i%2?'#ffc78310':'#27121723')}
  for(let i=0;i<6;i++)rect(4+i*57,0,8,232,'#200f1c75')
  if(focus){g.save();g.translate(-126,12);g.scale(1.12,1.12)}
  plum(-14,9,1.47);g.save();g.translate(972,0);g.scale(-1,1);plum(0,-26,1.1);g.restore()
  glow(765,111,204,'#ffa440a5');rect(764,0,3,54,'#291b27');lamp(765,130,76)
  dot(515,446,399,'#0c101b90',66)
  dot(491,384,357,'#0b111d',126);dot(491,371,358,'#d49249',127);dot(491,368,356,fade(491,240,490,499,'#0a1622','#355673','#152541','#182036'),125)
  dot(491,367,329,fade(491,248,491,490,'#16233e','#0c2538','#17506c','#122c43'),106)
  for(let i=0;i<360;i++){let x=rnd()*600+176,y=rnd()*143+302;if(((x-492)/308)**2+((y-367)/94)**2<1)rect(x,y,rnd()*28+3,rnd()+.4,i%4?'#7adde44f':'#ffcf633d')}
  for(let i=0;i<8;i++){let x=314+41*i;path('#ffce75a4',[[x,400+Math.sin(i)*10],[x+54,382,x+67,421,x+119,399]],1.3)}
  for(const x of [370,614]){dot(x,369,84,'#090e1b99',23);box(x-51,280,102,78,13,fade(x-50,0,x+50,0,'#17101e','#524053','#201c2f','#100f1c'));dot(x,352,51,'#221c28',14)
   for(let j=0;j<530;j++){let u=rnd()*94-47;dot(x+u,287+rnd()*66+7*Math.cos(u/36),1+rnd()*1.8,['#827066','#bc9c829e','#110e1b','#463344','#171628'][j%5],1.12,rnd()*3)}}
  box(252,230,478,62,12,fade(0,235,0,292,'#fff3c6','#edb557','#a95a24'));path('#ffe4a3',[[254,239],[298,210],[698,210],[728,239]])
  for(let i=0;i<1515;i++){const y=215+71*rnd(),mx=Math.max(0,(237-y)*1.82),x=258+mx+rnd()*(466-2*mx)
   dot(x,y,rnd()*4.2+2,(y<241?['#ffefc2','#fff7dc','#fac057','#f8d69a']:['#ebb552','#fff0bb','#c4843c','#f7cc77','#fae2ac'])[i%(y<241?4:5)],1.9+rnd()*1.4,rnd()*pi)}
  for(let i=0;i<(waiting?2:3);i++){
   let x=371+i*123,y=155,w=67
   glow(x+30,y+38,85,'#ff9a2981')
   box(x,y,w,69,6,fade(x,0,x+w,0,'#cd521a','#ff9820','#ffe271','#f98b16'))
   path('#a84418',[[x+w,y],[x+w+13,y-11],[x+w+13,y+54],[x+w,y+67]])
   path('#ffe094',[[x,y],[x+13,y-12],[x+w+13,y-12],[x+w,y]])
   rect(x+4,y+4,2,56,'#fff5b49a');rect(x+4,y+3,60,2,'#fffcd2a0')
   for(let j=0;j<58;j++)dot(x+rnd()*61+3,y+rnd()*58+4,rnd()*1.5,'#ffed91c0')
   for(let j=0;j<4;j++)path('#ffcf764d',[[x+4+j*15,y+4],[x+4+j*15,y+65]],1)
   bloom(x+w*.5+4,y-6,7,'#fff7dd')
  }
  for(const [x,y,r] of [[281,361,17],[252,394,9],[737,352,13],[574,441,10],[115,483,12]])bloom(x,y,r,'#ffc1ad')
  if(focus)g.restore()
 }
 return {night,sweet,lamp,dot,glow,rect,fade,plum,path}
}
export function paint(g,k){const p=studio(g);if(k==='twin'||k==='pear'){tasting(g,k);return}if(['dish','room','placing'].includes(k)){p.sweet(k==='dish',k==='placing')}else if(k==='aurora'){
  p.rect(0,0,960,540,p.fade(0,0,0,540,'#091638','#194477','#643d91','#122134'))
  for(let i=0;i<160;i++){g.beginPath();g.moveTo(-15,180+i*1.4);g.bezierCurveTo(302,420+i*.83,532,42+i*1.71,980,224+i*1.3);g.strokeStyle=i%3?'#73ecff59':'#9294ffbb';g.lineWidth=1;g.stroke()}
  p.glow(607,297,172,'#ffebc5ac');p.dot(610,284,57,'#fff2bf')
 }else{p.night()}}
export function animate(g,k,time,still=false){
 const {dot,lamp,glow,rect,fade,path}=studio(g)
 if(k==='pear'||k==='twin'){
 for(let j=0;j<5;j++){
 const f=(time*.23+j*.2)%1,x=k==='pear'?405+j*22:j%2?334:653,y=(k==='pear'?162:j%2?255:166)-133*f,u=Math.sin(f*6+j)*24
 path('rgba(255,240,214,'+(Math.sin(f*Math.PI)*.48)+')',[[x,y],[x+u,y-36,x-u,y-34,x-u*.4,y-81]],2.3)
 }return}
 const scene=!['dish','room','placing','aurora'].includes(k)
 if(k==='placing'){
  const f=Math.max(0,Math.min(1,time/1.42)),y=155-Math.pow(1-f,3)*246
  g.save();g.translate(0,y-155);g.globalAlpha=Math.min(f*3,1)
  glow(650,181,90,'#ff993599');rect(617,155,67,69,fade(617,0,684,0,'#ce4811','#ffa632','#ffe071','#fb7c15'))
  g.beginPath();g.moveTo(617,155);g.lineTo(630,144);g.lineTo(697,144);g.lineTo(684,155);g.fillStyle='#ffe7a2';g.fill()
  g.beginPath();g.moveTo(684,155);g.lineTo(697,144);g.lineTo(697,209);g.lineTo(684,224);g.fillStyle='#aa491b';g.fill()
  for(let i=0;i<5;i++)dot(653+3*Math.cos(i*1.256),150+3*Math.sin(i*1.256),3.8,'#fff4d7')
  for(let i=0;i<26;i++)dot(622+(i*5.23)%55,158+(i*19.2)%57,.85,'#ffdeb4')
  g.restore();if(f>=1&&time<2.4)glow(650,181,95,'#ffea9890')
 }
 if(k==='aurora')for(let j=0;j<95;j++){const x=(10.8*j+time*48)%960;dot(x,270+Math.sin((x+j)/120)*68+Math.cos(j*.65)*48,3,'#a7defc')}

 if(scene){
 for(let j=0;j<78;j++){let phase=j*7.03+time*.7,v=(j*.618033)%1
  let x=490+Math.sin(phase*.21+j)*316,y=321+v*220;rect(x,y,Math.sin(phase*1.5)*8+14,1.35,'rgba(255,200,100,'+(.35+Math.sin(phase)*.34)+')')}
 if(k==='pass'||k==='lit'){
  rect(0,0,960,540,fade(0,30,0,537,'#10192c28','#07183359','#0b172e4d'))
  const y=236+Math.sin(time*1.45)*10;glow(480,y,218,k==='lit'?'#fcdd77c4':'#ff7620aa');lamp(480,y,86,k==='lit')
  for(let j=0;j<4;j++){const f=(time/4+j/4)%1;g.beginPath();g.ellipse(480,398,33+200*f,9+39*f,0,0,tau);g.strokeStyle='rgba(255,204,118,'+(.8-f*.79)+')';g.lineWidth=2;g.stroke()}
 }else for(let j=0;j<8;j++)lamp(110+j*107+Math.sin(time*.42+j)*15,323-(j*67+time*10)%387,j%3*3+4,!!(j%2))
 }else{
 for(let j=0;j<3;j++){glow(401+123*j,180,64,'#ffcd483c');let d=(time/4+j*.32)%1;glow(737,121,40+d*15,'#ffedaa39')}
 }
 for(let i=0;i<96;i++){
  const x=(i*153.91+17*Math.sin(time*.38+i*1.7)+959)%960,y=540-((i*89.75+time*(4+i%8))%541)
  const v=.51+Math.sin(time*1.4+i*5)*.42
  if(!scene&&x>222&&x<781&&y>130)continue
  dot(x,y,(i%5===1?2.65:1.26)*v,'rgba(255,221,159,'+v+')')
 }
}
function touchWave(el,signal){
 let pulse=null
 el.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  const b=el.getBoundingClientRect();if(!b.width||!b.height)return
  const scale=Math.max(b.width/960,b.height/540)
  pulse={x:480+(e.clientX-b.left-b.width/2)/scale,y:270+(e.clientY-b.top-b.height/2)/scale,t:performance.now()}
 },{signal,passive:true})
 el.addEventListener('pointercancel',e=>{if(e.isPrimary)pulse=null},{signal,passive:true})
 return (ctx,t)=>{
  if(!pulse)return
  const p=Math.max(0,(t-pulse.t)/800)
  if(p>=1){pulse=null;return}
  ctx.save()
  for(let j=0;j<2;j++){
   const a=p-j*.16
   if(a<0)continue
   ctx.beginPath();ctx.ellipse(pulse.x,pulse.y,9+126*a,5+47*a,0,0,tau)
   ctx.strokeStyle='rgba(255,235,173,'+(.94*(1-p))+')';ctx.lineWidth=3.2-a;ctx.stroke()
  }
  ctx.restore()
 }
}
let lastStop
import {productPhoto} from './product-inline.mjs'
export function mountArt(root=document){
 if(lastStop)lastStop()
 const ctl=new AbortController(),mq=matchMedia('(prefers-reduced-motion: reduce)'),reduced=mq.matches
 const items=[...root.querySelectorAll('canvas[data-scene]')].map(el=>{
  if(productPhoto(el,ctl.signal))return null
  const base=document.createElement('canvas');el.width=base.width=1200;el.height=base.height=675
  const ctx=base.getContext('2d'),c=el.getContext('2d'),k=el.dataset.scene
  ctx.scale(1.25,1.25);paint(ctx,k)
  const wave=!reduced&&el.closest('.stub')&&['pass','lit'].includes(k)?touchWave(el,ctl.signal):null;return {el,base,c,k,wave}
 }).filter(Boolean)
 if(!items.length){lastStop=()=>ctl.abort();return}
 let raf,prev=-100,started=performance.now()
 function frame(now){
  if(now-prev>=40){for(let {el,base,c,k,wave} of items){
   let r=el.getBoundingClientRect();if(prev>=0&&(r.bottom<0||r.top>innerHeight||document.hidden))continue
   c.setTransform(1,0,0,1,0,0);c.drawImage(base,0,0);c.setTransform(1.25,0,0,1.25,0,0)
   animate(c,k,reduced?3.1:(now-started)/1000);wave?.(c,now);el.dataset.ready='1'
  }prev=now}
  if(!reduced)raf=requestAnimationFrame(frame)
 }
 mq.addEventListener('change',()=>mountArt(root),{signal:ctl.signal});frame(started);lastStop=()=>{cancelAnimationFrame(raf);ctl.abort()}
}

// Variants for the two tasting ideas. No downloaded images.
function tasting(g,k){
 const {plum,glow,dot,rect,path,fade,lamp}=studio(g)
 const two=k==='twin'
 rect(0,0,960,540,fade(0,0,0,540,...(two?['#161727','#542234','#982f39','#310f25']:['#041b33','#064057','#3a6275','#101c34'])))
 for(let j=0;j<32;j++){const x=j*38%960,y=80+Math.cos(j*48)*78;glow(x,y,18+j%6*3,'#ffc65d5a')}
 for(let i=0;i<15;i++)rect(40+64*i,0,4,202,'#16182599')
 rect(0,200,960,340,fade(0,196,0,543,...(two?['#601e2a','#9a4338','#321826']:['#193440','#215262','#0d1d2f'])))
 for(let j=0;j<66;j++)rect(0,203+(j*34.2%320),960,1,'#eda65813')
 lamp(790,44,93,two);glow(806,61,141,'#fff0a566')
 plum(-65,-40,1.68)
 if(!two){
  dot(424,355,334,'#08182c',132);dot(425,344,335,'#f7d595',129);dot(425,338,334,fade(420,212,423,498,'#0c334f','#156070','#10324b'),127)
  for(let j=0;j<6;j++)path('#f0b54caf',[[152+j*6,356+j*5],[230,469,395,369,590,412+j*4],[642,426+j*5,706,381]],2.5)
 }
 function bowl(x,y,r,dark){
  g.save();g.translate(x,y);g.scale(r/200,r/200)
  dot(7,128,218,'#100f2496',52);if(two){dot(0,111,227,'#ecb454',74);dot(0,111,225,'#242137',70)}
  dot(0,123,97,'#b98962',25);dot(0,109,94,'#f7cb88',25)
  path(fade(-190,0,190,0,...(dark?['#102134','#345275','#172736','#081726']:['#9a6154','#fff0cc','#ffe2a9','#bc8761'])),[[-199,0],[ -191,171,185,178,199,0]])
  for(let i=0;i<20;i++){const u=170*Math.cos(i/19*pi);path('#70413450',[[u,28],[u,82,u*.55,118]],1.8)}
  dot(0,0,201,'#fff1ce',90);dot(0,-2,195,'#97542f',85);dot(0,2,193,fade(-180,20,166,-70,'#9c321e','#f47d1d','#ffdc7b','#e2800d'),79)
  dot(0,4,182,'#cc6c1428',69);path('#fff9cfce',[[-156,-29],[-106,-67,72,-79,148,-30]],3.2)
  for(let i=0;i<85;i++){const a=i*1.577,u=12+(134*i%165);dot(Math.cos(a)*u,Math.sin(a)*u*.37,1+i%3,'#fff2ba94',1.5,a)}
  if(!two){
   for(let j=0;j<3;j++){let x=(j-1)*98,y=j===1?-18:14;dot(x,y+4,38,'#9a4b31',21);dot(x,y,38,'#fff4bd',20)
    for(let i=-2;i<=2;i++)path('#e2ad6a',[[x+i*7,y-16],[x+i*19,y,x+i*7,y+16]],1.6)
    rect(x-11,y-19,22,4,'#bc4d31');rect(x-11,y+16,22,4,'#bc4d31');glow(x,y,36,'#fff9c0b6')}
  }else if(dark){
   for(let i=0;i<4;i++)path('#ffe270',[[ -122,-6+i*8],[-33,58+i*3,62,-51+i*4,130,-18+i*8]],4)
  }else for(let i=0;i<27;i++){let a=i*1.9,u=23+(22*i%103);dot(Math.sin(a)*u,Math.cos(a)*u*.37,13,'#ffe582',3,a)}
  g.restore()
 }
 if(two){bowl(640,234,178,true);bowl(316,332,186,false)}else bowl(435,234,233,false)
}
