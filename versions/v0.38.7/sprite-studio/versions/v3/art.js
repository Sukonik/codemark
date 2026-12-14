// Original CODEMARK v2 artwork. 64 logical drawing units, 96px export.
const I='#24313e',G='#e8bf7d',W='#885b3f',S='#9daeb8',D='#536477';
export const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const H=a=>mix(a,'#fff4dc',.32),K=a=>mix(a,I,.34);
export function rng(seed){let s=seed>>>0;return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);}
function P(c,pts,fill,stroke=I,w=.9){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.stroke();}}
function E(c,x,y,rx,ry,fill,stroke=I,w=.9){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function L(c,pts,col=I,w=1){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke();}
function B(c,x,y,w,h,col,stroke=I){P(c,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col,stroke);}
function gem(c,x,y,s,col){P(c,[[x,y-s],[x+s*.75,y],[x,y+s],[x-s*.75,y]],col);P(c,[[x,y-s],[x,y],[x-s*.75,y]],H(col),null);}
function star(c,x,y,s,col){P(c,[[x,y-s],[x+s*.22,y-s*.22],[x+s,y],[x+s*.22,y+s*.22],[x,y+s],[x-s*.22,y+s*.22],[x-s,y],[x-s*.22,y-s*.22]],col,null);}
function shadow(c,w=21,y=57){E(c,32,y,w,3,'rgba(20,29,40,.19)',null);}
function eye(c,x,y,col,angle=0){c.save();c.translate(x,y);c.rotate(angle);P(c,[[-3.6,-.7],[-1.5,-2.1],[2,-1.9],[3.4,-.6],[2.5,1.8],[-2.2,1.5]],'#f7f6ee',I,.65);E(c,.5,0,1.55,1.65,col,I,.35);E(c,.7,.1,.7,1.1,I,null);E(c,0,-.8,.52,.52,'#fff',null);c.restore();}
function sword(c,x,y,ang,col=S,long=24){c.save();c.translate(x,y);c.rotate(ang);P(c,[[-2,-3],[-2,-long+5],[0,-long],[2,-long+5],[2,-3]],col);P(c,[[0,-long],[0,-4],[-2,-4],[-2,-long+5]],H(col),null);B(c,-5,-4,10,3,G);B(c,-1.4,-1,2.8,6,W);E(c,0,6,2,1.5,G);c.restore();}
function person(c,r,a,f){const p=r.primary,t=r.accent,s=r.shade,h=r.hair,skin=r.skin,v=r.variant,fe=r.category==='female',step=a==='walk'?[0,3,0,-3][f]:0,hit=a==='attack'?[0,2,8,3][f]:0,q=rng(r.seed)()*3;
shadow(c,16);c.save();c.translate(0,a==='idle'?[0,-.6,0,.6][f]:0);
if(fe||v==='mage'||v==='captain')P(c,[[20,14],[25,7],[40,10],[46,23],[47,43],[39,45],[32,37],[18,46],[17,30]],fe?h:s);
P(c,[[24,40],[31,40],[30+step,49],[27+step,56],[21+step,56],[22+step,48]],K(p));P(c,[[32,40],[40,40],[41-step,49],[43-step,56],[35-step,56]],s);
P(c,[[21+step,52],[29+step,52],[29+step,57],[18+step,57],[18+step,55]],I);P(c,[[35-step,52],[42-step,52],[45-step,56],[44-step,57],[35-step,57]],I);
L(c,[[21+step,53],[26+step,53]],H(s),1);L(c,[[36-step,53],[41-step,53]],H(s),1);
P(c,[[24,26],[18,27],[13,33],[14,40],[20,42],[23,36],[26,32]],s);P(c,[[19,29],[15,34],[16,38],[20,37],[23,31]],p);E(c,17,41,3,3,skin);
const sh=fe?4:7;P(c,[[25,24],[39,24],[39+sh,28],[41,34],[39,39],[42,46],[32,47],[22,46],[25,39],[22,32],[25-sh,28]],p);P(c,[[25,25],[31,30],[39,25],[39,31],[32,35],[25,31]],H(p),null);P(c,[[39,31],[42,34],[39,39],[42,46],[35,46],[34,35]],s,null);
if(['mage','ranger','bard'].includes(v)){P(c,[[24,27],[31,32],[39,26],[36,32],[30,36],[25,33]],t);P(c,[[29,34],[33,35],[30,46],[25,44]],H(p),null);}else{P(c,[[23,26],[27,24],[28,29],[23,32],[18,30]],S);P(c,[[38,24],[43,25],[46,29],[40,32],[36,28]],S);L(c,[[24,34],[29,35],[32,38]],H(p));}
B(c,24,39,16,3,I);B(c,30,39,4,3,G);if(r.detail>60){L(c,[[24,44],[29,44]],t);L(c,[[36,44],[40,44]],t);}
P(c,[[41,28],[46,29],[49+hit*.48,35-hit*.4],[46+hit*.5,42-hit*.4],[41,39],[43,34],[38,32]],p);E(c,46+hit*.5,41-hit*.4,3,3,skin);
B(c,28,21,8,5,mix(skin,'#80504c',.25));E(c,21,17,2.5,3.4,skin);E(c,43,17,2.5,3.4,skin);P(c,[[21,11],[24,7],[32,5],[40,9],[43,15],[42,20],[38,24],[32,26],[26,23],[22,19]],skin);P(c,[[36,11],[42,14],[42,20],[38,24],[32,26],[35,22]],mix(skin,'#af624e',.25),null);
if(fe){P(c,[[20,19],[17,11],[20,5],[29,2],[39,4],[46,10],[44,24],[40,18],[37,10],[32,16],[27,11],[24,19]],h);P(c,[[20,8],[26,4],[34,4],[29,7],[23,13]],H(h),null);if(v==='axe')for(let i=0;i<4;i++)E(c,44+i*.6,22+i*4,3,3,h);else if(v==='ranger'||v==='bard'){E(c,45,8,4,5,h);P(c,[[44,10],[50,16],[49,27],[45,31],[43,19]],h);}else P(c,[[43,14],[45,24],[41,29],[39,21]],H(h),null);}
else if(v==='smith'||v==='captain'){P(c,[[20,16],[19,8],[23,4],[37,4],[43,8],[45,16],[39,12],[35,8],[27,10],[23,16]],h);if(v==='smith')P(c,[[22,20],[27,24],[32,25],[38,23],[42,20],[40,26],[32,29],[24,25]],h);else P(c,[[18,10],[24,3],[39,3],[46,11],[38,12],[26,12]],s);}
else{P(c,[[20,17],[16,10],[10,6],[22,7],[24,1+q],[29,7],[37,1],[37,7],[47,3],[42,10],[48,12],[44,19],[39,12],[34,10],[30,16],[26,11],[23,18]],h);P(c,[[21,7],[25,4],[29,8],[37,3],[34,9],[29,10]],H(h),null);}
eye(c,26.8,17.9,t,-.12);eye(c,37,17.5,t,.1);L(c,[[23.5,15],[28.8,14.5]],h,1.1);L(c,[[34.5,14.5],[40,14.8]],h,1.1);L(c,[[32,18],[31,20],[33,20.4]],mix(skin,'#9b5750',.5),.7);L(c,[[29.5,22.2],[33,22.6],[35,21.9]],'#90554f',.8);if(fe)E(c,42,21,1,1.5,G,I,.5);
const x=46+hit*.5,y=41-hit*.4;if(v==='mage'){L(c,[[x,y+10],[52,14]],W,3);gem(c,52,11,5,t);}else if(v==='ranger'){L(c,[[x+2,y-17],[x+8,y-9],[x+9,y+1],[x+4,y+12]],W,3);L(c,[[x+2,y-17],[x+4,y+12]],'#f2e8d3',.7);}else if(v==='axe'||v==='smith'){L(c,[[x-4,y+11],[x+4,y-17]],W,3);P(c,[[x-2,y-18],[x+10,y-20],[x+14,y-12],[x+6,y-7],[x-2,y-12]],S);}else if(v==='bard'){E(c,x+3,y-2,7,8,W);E(c,x+3,y-2,4,5,t);L(c,[[x+6,y-7],[x+11,y-18]],W,3);}else sword(c,x,y,-.4+hit*.14);
if(a==='attack'&&f===2&&r.power>50)star(c,57,20,5,t);c.restore();}
function slime(c,r,a,f){const p=r.primary,t=r.accent,s=r.shade,v=r.variant,dy=a==='walk'?[0,2,-3,1][f]:[0,-1,0,1][f];shadow(c,22);c.beginPath();c.moveTo(8,47);c.bezierCurveTo(8,34,16,30-dy,20,21-dy);c.bezierCurveTo(26,11-dy,39,12-dy,45,23-dy);c.bezierCurveTo(51,31,57,38,56,48);c.bezierCurveTo(55,58,11,59,8,47);c.closePath();c.fillStyle=p;c.fill();c.strokeStyle=I;c.lineWidth=1.2;c.stroke();E(c,31,49,19,5,K(p),null);E(c,25,27-dy,10,4,H(p),null);E(c,18,33-dy,3,2,'#fff',null);for(const x of [24,40]){E(c,x,42,3.6,4.5,I);E(c,x-1,40.5,1.3,1.4,'#fff',null);}L(c,[[29,48],[32,50],[35,48]],s,1.3);
if(v==='foam')for(let i=0;i<6;i++)E(c,15+i*6,25+(i%2)*4,3.2,3.2,t,s,.6);
if(v==='electric')for(let i=0;i<3;i++)P(c,[[13+i*17,14],[20+i*16,9],[17+i*16,17],[22+i*16,17],[13+i*17,26],[16+i*16,18]],t);
if(v==='toxic')for(let i=0;i<5;i++)E(c,15+i*8,34+(i%2)*15,2.5,2.5,s,null);
if(v==='fire')P(c,[[25,20],[23,10],[30,13],[33,3],[39,14],[42,21]],t);
if(v==='frost')for(let i=0;i<3;i++)gem(c,19+i*13,21-(i%2)*5,6,t);
if(v==='royal'){P(c,[[19,22],[17,9],[25,14],[32,6],[39,14],[47,9],[45,22]],G);gem(c,32,16,3,t);}
if(v==='shadow')for(let i=0;i<3;i++)star(c,16+i*16,19+(i%2)*8,3,t);if(a==='attack'&&f===2)star(c,54,25,5,t);}
function beast(c,r,a,f){const p=r.primary,t=r.accent,s=r.shade,v=r.variant,k=a==='walk'?[0,2,0,-2][f]:0;shadow(c,21);
if(v==='dragon'||v==='bat'){const w=f-1;P(c,[[28,36],[9,26+w],[4,11+w],[18,17+w],[24,11+w],[30,28]],s);P(c,[[36,36],[55,26+w],[60,11+w],[46,17+w],[40,11+w],[34,28]],s);P(c,[[10,15+w],[18,20+w],[25,15+w],[26,29]],t,null);P(c,[[54,15+w],[46,20+w],[39,15+w],[38,29]],t,null);if(v==='dragon'){P(c,[[37,44],[49,48],[59,39],[56,53],[42,55]],p);E(c,32,43,13,12,p);E(c,32,46,7,8,t);E(c,22,52,5,4,s);E(c,42,52,5,4,s);}else E(c,32,40,11,13,p);P(c,[[20,23],[17,9],[27,17],[28,24]],t);P(c,[[44,23],[47,9],[37,17],[36,24]],t);E(c,32,27,15,12,p);E(c,32,34,9,5,t);eye(c,24,25,s,-.15);eye(c,40,25,s,.15);}
else if(v==='serpent'){for(let i=0;i<7;i++)E(c,13+i*6,48-Math.sin(i*.85)*9,7,6,i%2?p:s);L(c,[[42,44],[46,30],[42,16]],p,13);E(c,41,16,12,9,p);P(c,[[32,12],[23,5],[36,7]],t);P(c,[[43,9],[51,4],[51,13]],t);eye(c,37,16,s);eye(c,47,15,s);}
else if(v==='kraken'||v==='spider'){for(let i=0;i<8;i++){const side=i<4?-1:1,j=i%4;L(c,[[32+side*8,36],[32+side*(15+j*2),38+j*3],[32+side*(23+j),48-j*3+k],[32+side*(26+j*.4),42-j*5]],s,v==='kraken'?5:2.5);}E(c,32,29,v==='kraken'?17:12,20,p);E(c,32,22,9,8,H(p),null);eye(c,24,31,t,-.1);eye(c,40,31,t,.1);if(v==='spider')for(let i=0;i<3;i++)E(c,27+i*5,22,1.5,1.5,t);}
else if(v==='wisp'){for(let i=0;i<5;i++)star(c,12+i*10,18+i%3*11,3,t);P(c,[[32,7],[44,24],[48,35],[39,48],[32,56],[22,45],[16,35],[22,20]],p);E(c,32,31,10,13,t);eye(c,28,31,s);eye(c,36,31,s);}
else{const rock=v==='golem';P(c,[[18,39],[30,42],[27+k,56],[15+k,56]],s);P(c,[[34,42],[46,39],[49-k,56],[36-k,56]],s);P(c,[[13,24],[24,26],[20,44],[9,46],[5,35]],p);P(c,[[43,24],[55,27],[60,41],[50,46],[42,38]],p);P(c,[[21,22],[43,22],[48,36],[40,48],[24,48],[16,36]],p);P(c,[[22,10],[32,5],[41,10],[45,19],[39,28],[25,28],[19,19]],s);B(c,24,17,16,5,I);E(c,28,19,2,1.5,t,null);E(c,36,19,2,1.5,t,null);if(rock)gem(c,32,36,7,t);else{P(c,[[22,22],[25,29],[28,22]],'#fff');P(c,[[36,22],[39,29],[42,22]],'#fff');L(c,[[23,39],[42,39]],W,5);}}if(a==='attack'&&f===2&&r.power>50)star(c,54,15,4,t);}
function animal(c,r,a,f){const p=r.primary,t=r.accent,s=r.shade,v=r.variant,k=a==='walk'?[0,2,0,-2][f]:0;shadow(c,20);
if(v==='fish'){P(c,[[44,31],[58,20],[56,43],[44,37]],s);E(c,32,32,21,14,p);P(c,[[24,18],[36,7],[44,20]],t);P(c,[[27,37],[38,49],[42,36]],t);eye(c,18,30,s);L(c,[[30,21],[35,32],[30,42]],H(p),2);return;}
if(v==='bird'){E(c,32,38,12,17,p);P(c,[[26,34],[9,25-k],[13,43],[28,49]],s);P(c,[[38,34],[55,25+k],[51,43],[36,49]],s);E(c,32,22,12,11,t);eye(c,27,20,s);eye(c,37,20,s);P(c,[[28,25],[36,25],[32,31]],G);return;}
P(c,[[38,42],[49,37],[54,24],[59,21],[60,38],[51,53],[40,54]],s);E(c,34,43,17,11,p);for(const x of [21+k,29-k,40+k,46-k])E(c,x,53,4,3.5,s);
const ear=v==='rabbit'?7:v==='cat'?13:9;P(c,[[16,29],[12,ear],[25,16],[28,29]],p);P(c,[[37,28],[48,ear],[49,29]],p);P(c,[[15,ear+4],[22,20],[19,24]],t,null);P(c,[[46,ear+4],[40,22],[46,24]],t,null);E(c,31,31,18,13,p);P(c,[[14,31],[24,33],[31,41],[40,33],[48,31],[43,42],[31,46],[19,41]],t);eye(c,23,30,s);eye(c,39,30,s);E(c,31,37,2.5,1.5,I,null);if(v==='deer'){for(const side of [-1,1]){L(c,[[32+side*10,20],[32+side*15,8],[32+side*18,4]],W,2.6);L(c,[[32+side*15,12],[32+side*23,9]],W,2);}}if(v==='boar'){E(c,31,38,7,4,s);P(c,[[23,39],[20,32],[26,37]],'#fff');P(c,[[39,39],[42,32],[36,37]],'#fff');}if(v==='wolf')P(c,[[21,18],[30,12],[39,18],[32,22]],s,null);}
function weapon(c,r){const v=r.variant,p=r.primary,t=r.accent,s=r.shade;c.save();c.translate(32,32);c.rotate(-.55);
if(v==='shield'){P(c,[[-17,-22],[0,-27],[17,-22],[16,2],[9,14],[0,23],[-9,14],[-16,2]],p);P(c,[[-12,-18],[0,-22],[12,-18],[11,1],[0,16],[-11,1]],s);gem(c,0,-3,8,t);}
else if(v==='bow'){L(c,[[0,-26],[13,-16],[18,0],[13,16],[0,26]],W,5);L(c,[[0,-26],[0,26]],'#efe8d4',1);L(c,[[-6,1],[19,1]],S,2);P(c,[[19,-3],[26,1],[19,5]],S);}
else if(['staff','wand','spear','axe','hammer'].includes(v)){L(c,[[0,25],[0,-18]],W,v==='wand'?3:5);if(v==='axe')P(c,[[-4,-23],[14,-28],[21,-18],[14,-8],[-4,-13]],S);else if(v==='hammer')B(c,-14,-24,28,12,S);else if(v==='spear'){P(c,[[0,-31],[5,-17],[0,-11],[-5,-17]],S);L(c,[[-7,-23],[-7,-15],[7,-15],[7,-23]],S,2);}else gem(c,0,-22,v==='wand'?5:8,t);L(c,[[-1,11],[1,10]],G,3);}
else{sword(c,0,12,0,S,v==='dagger'?20:v==='greatsword'?41:33);}c.restore();}
function flame(c,x,y,z,p,t,f){const d=f%3;c.save();c.translate(x,y);c.scale(z,z);P(c,[[-9,7],[-11,-2],[-5,-9],[-4,-16-d],[1,-9],[6,-20+d],[9,-7],[13,0],[7,8]],p);P(c,[[-5,7],[-3,-2],[0,-7],[4,0],[6,6]],t,null);c.restore();}
function lighting(c,r,f){const v=r.variant,p=r.primary,t=r.accent,s=r.shade;shadow(c,16);for(let j=4;j>0;j--)E(c,32,25,j*6,j*5,'rgba(255,211,118,.055)',null);if(v==='lumen'){E(c,32,27,11+f*.4,11+f*.4,t,null);E(c,32,27,6,6,'#fffbed',null);for(let i=0;i<4;i++)star(c,14+i*12,14+(i%2)*21,2,t);return;}if(v==='fire'||v==='brazier'){if(v==='fire'){L(c,[[17,52],[45,44]],W,6);L(c,[[19,44],[45,52]],W,6);}else{P(c,[[14,39],[50,39],[43,48],[21,48]],s);B(c,29,48,6,8,D);}flame(c,32,37,1.2,p,t,f);return;}if(v==='torch'){L(c,[[31,55],[32,27]],W,7);L(c,[[27,31],[36,31]],G,4);flame(c,32,25,1.05,p,t,f);return;}if(v==='lantern'){B(c,29,34,6,23,D);B(c,23,55,18,3,D);}else{B(c,30,36,4,15,W);E(c,32,53,12,3,s);}B(c,21,15,22,22,t);P(c,[[18,15],[32,8],[46,15]],s);L(c,[[22,15],[22,37],[42,37],[42,15]],D,2);L(c,[[32,16],[32,36]],D,2);flame(c,32,28,.4,p,t,f);}
function masonry(c,x,y,w,h,col,damaged=false){B(c,x,y,w,h,col);for(let yy=y+6;yy<y+h;yy+=6){L(c,[[x,yy],[x+w,yy]],K(col),.65);for(let xx=x+5+(yy%12);xx<x+w;xx+=12)L(c,[[xx,yy-6],[xx,yy]],K(col),.65);}if(damaged)P(c,[[x+w*.28,y],[x+w*.43,y+9],[x+w*.58,y+4],[x+w*.75,y]],'#00000000',K(col));}
function structure(c,r){const v=r.variant,p=r.primary,t=r.accent,s=r.shade;shadow(c,26);
if(v==='bridge'||v==='stonebridge'){const col=v==='bridge'?W:p;P(c,[[5,30],[16,22],[48,22],[59,30],[59,43],[5,43]],col);for(let x=8;x<59;x+=6)L(c,[[x,30],[x,43]],K(col));for(const y of [25,44]){L(c,[[5,y],[59,y]],s,3);for(let x=7;x<60;x+=12)B(c,x,y-6,2.5,9,t);}return;}
if(v==='construction'||v==='repair'){for(let i=0;i<4;i++)B(c,9+i*12,47,9,5,p);if(v==='repair')masonry(c,17,22,30,30,S,true);for(const x of [10,29,50])B(c,x,13,3,42,W);for(const y of [18,33,48])B(c,7,y,49,3,W);L(c,[[11,20],[50,47],[11,47],[50,19]],W,2);return;}
const broken=['damaged','ruin','oldcastle'].includes(v);masonry(c,8,25,48,29,p,broken);if(v==='gate'){B(c,24,35,16,19,I);P(c,[[24,35],[32,26],[40,35]],I);L(c,[[26,38],[26,53],[38,53],[38,38]],W,2);}if(v==='keep'||v==='oldcastle'){masonry(c,6,12,17,43,p,broken);masonry(c,41,12,17,43,p,broken);B(c,29,38,7,16,I);}
for(let x=8;x<55;x+=10)if(!broken||x%3!==0)B(c,x,19,6,7,p);if(broken){for(let i=0;i<5;i++)P(c,[[10+i*10,55],[15+i*9,49+i%2*3],[18+i*9,56]],s);L(c,[[32,26],[27,35],[34,43],[30,51]],D,1.6);}}
function nature(c,r){const p=r.primary,t=r.accent,s=r.shade,v=r.variant;shadow(c,22);
if(['oak','pine','palm'].includes(v)){L(c,[[31,55],[32,22]],W,7);if(v==='pine'){for(let i=0;i<3;i++)P(c,[[32,5+i*10],[13-i*2,31+i*9],[51+i*2,31+i*9]],i%2?s:p);}else if(v==='palm'){for(let i=0;i<6;i++){const a=i*Math.PI/3;P(c,[[32,20],[32+Math.cos(a)*16,20+Math.sin(a)*12],[32+Math.cos(a)*27,23+Math.sin(a)*17],[32+Math.cos(a+.5)*16,24+Math.sin(a+.5)*10]],i%2?p:s);}}else{for(let i=0;i<6;i++)E(c,20+i%3*12,19+Math.floor(i/3)*12,12,10,i%2?p:s);E(c,26,14,11,8,H(p),null);}return;}
if(v==='rock'||v==='crystal'){for(let i=0;i<4;i++){const x=15+i*11,y=36+(i%2)*5;P(c,[[x-6,53],[x-8,y],[x,y-15],[x+7,y],[x+8,53]],i%2?p:s);P(c,[[x,y-15],[x,y+6],[x-8,y]],t,null);}return;}
for(let i=0;i<5;i++){const x=12+i*10,y=31+i%2*10;if(v==='mushroom'){B(c,x-2,y+3,4,20,t);E(c,x,y,8,5,p);E(c,x-2,y-2,2,1,t,null);}else{L(c,[[x,54],[x,y]],s,2);E(c,x-3,y+10,5,3,p);if(v==='flowers'){for(let j=0;j<5;j++)E(c,x+Math.cos(j*1.256)*4,y+Math.sin(j*1.256)*4,2.4,2.4,t);E(c,x,y,2,2,G);}else{E(c,x,y+5,9,10,p);E(c,x+2,y+2,2,2,t);}}}}
function tiles(c,r,f){const p=r.primary,t=r.accent,s=r.shade,v=r.variant,random=rng(r.seed);B(c,0,0,64,64,p,null);
if(r.category==='water'){for(let y=6;y<64;y+=11)for(let x=-8;x<65;x+=19){const q=x+(f*3+y)%12;L(c,[[q,y],[q+6,y-1],[q+12,y]],H(p),1.1);}if(v==='shore'||v==='river'){P(c,[[0,0],[17,0],[12,18],[20,34],[11,52],[18,64],[0,64]],v==='shore'?'#dfc692':'#74905a',null);L(c,[[18,0],[13,18],[21,34],[12,52],[19,64]],t,2);}if(v==='reef')for(let i=0;i<6;i++){const x=5+random()*54,y=5+random()*54;L(c,[[x,y+5],[x,y-4],[x-4,y-8]],t,2);L(c,[[x,y],[x+5,y-5]],s,2);}return;}
if(v==='stone'){for(let y=0;y<64;y+=16)for(let x=-16;x<64;x+=16)B(c,x+(y%32?8:0),y,15,15,random()>.5?p:H(p),s);return;}
if(v==='lava'){for(let i=0;i<9;i++){const x=random()*64,y=random()*64;L(c,[[x,y],[x+8,y+5],[x+16,y-3]],t,2);}return;}
for(let i=0;i<28;i++){const x=random()*64,y=random()*64;if(v==='swamp'&&i%5===0)E(c,x,y,7,3,s,null);else if(v==='snow'||v==='sand'||v==='path')L(c,[[x,y],[x+2,y+1]],i%2?t:s,.8);else L(c,[[x-2,y],[x,y-3],[x+2,y]],i%2?t:s,.9);}}
function container(c,r){const p=r.primary,t=r.accent,s=r.shade,v=r.variant;shadow(c,23);if(v==='barrel'){B(c,19,18,26,35,p);E(c,32,18,13,5,t);E(c,32,53,13,4,s);for(const y of [23,45])B(c,18,y,28,3,D);for(const x of [24,32,40])L(c,[[x,25],[x,44]],s);return;}
if(v==='crate'||v==='secret'){P(c,[[9,22],[21,13],[55,13],[55,45],[43,55],[9,55]],p);P(c,[[9,22],[43,22],[55,13],[21,13]],t);P(c,[[43,22],[55,13],[55,45],[43,55]],s);L(c,[[13,26],[39,50],[39,26],[13,50]],s,2);if(v==='secret')B(c,22,35,10,6,G);return;}
B(c,11,29,42,24,p);P(c,[[10,29],[13,19],[20,15],[44,15],[51,19],[54,29]],v==='open'?I:H(p));if(v==='open'){P(c,[[13,21],[9,8],[48,7],[51,21]],s);for(let i=0;i<5;i++)E(c,18+i*6,26-i%2*3,3,2,G);}for(const x of [17,43])B(c,x,24,4,29,v==='royal'?G:s);B(c,27,29,10,9,G);E(c,32,33,1.5,2,I,null);}
function effects(c,r,f){const p=r.primary,t=r.accent,s=r.shade,v=r.variant,scale=.88+f*.08;c.save();c.translate(32,32);c.scale(scale,scale);c.translate(-32,-32);
if(v==='fire'){for(let i=0;i<7;i++){const a=i*Math.PI*2/7+f*.13;flame(c,32+Math.cos(a)*17,32+Math.sin(a)*17,.55,p,t,f);}}
else if(v==='lightning'){P(c,[[34,3],[13,33],[29,30],[24,60],[51,25],[36,29],[44,3]],t,s,1.2);for(let i=0;i<4;i++)star(c,9+i*15,14+i%2*33,3,p);}
else if(v==='ice'){for(let i=0;i<6;i++){const a=i*Math.PI/3;gem(c,32+Math.cos(a)*15,32+Math.sin(a)*15,8,t);}}
else if(v==='poison'){for(let i=0;i<8;i++)E(c,32+Math.cos(i)*17,32+Math.sin(i)*14,9,7,i%2?p:s,null);for(let i=0;i<4;i++)E(c,19+i*8,22+i%2*8,2.3,2.3,t,null);}
else if(v==='heal'){E(c,32,32,22,22,'rgba(89,207,127,.2)',t,1);B(c,27,17,10,30,t,null);B(c,17,27,30,10,t,null);}
else if(v==='shield'){P(c,[[32,6],[52,15],[50,37],[42,49],[32,57],[22,49],[14,37],[12,15]],'rgba(89,173,219,.2)',t,2);gem(c,32,30,8,t);}
else if(v==='stun'){for(let i=0;i<5;i++)star(c,32+Math.cos(i*1.256)*20,32+Math.sin(i*1.256)*12,5,t);}
else {for(let i=0;i<3;i++)E(c,32,32,10+i*7,7+i*6,null,i%2?p:t,1.6);if(v==='void')E(c,32,32,12,10,s);else if(v==='calm')L(c,[[12,32],[22,27],[32,32],[42,37],[52,32]],t,2);else gem(c,32,32,9,t);}c.restore();}
function item(c,r){const p=r.primary,t=r.accent,s=r.shade,v=r.variant;shadow(c,16);
if(v==='gem'||v==='ore'){gem(c,32,31,21,p);if(v==='ore')gem(c,19,43,8,t);}
else if(v==='coin'){for(let i=0;i<4;i++)E(c,21+i*7,45-i*3,10,6,G,W);E(c,32,28,13,14,G,W);E(c,32,28,8,9,null,W);}
else if(v==='ring'||v==='necklace'){E(c,32,34,v==='ring'?14:21,v==='ring'?15:19,null,G,4);gem(c,32,v==='ring'?17:49,7,t);}
else if(v==='key'){E(c,32,17,11,10,null,G,5);B(c,29,26,6,27,G);B(c,35,44,11,5,G);B(c,35,52,8,4,G);}
else if(v==='fish'){P(c,[[44,32],[57,21],[56,44],[44,37]],s);E(c,30,33,19,12,p);eye(c,17,31,s);}
else if(v==='herb'){L(c,[[32,53],[32,13]],s,3);for(let i=0;i<4;i++){E(c,25,20+i*7,8,4,p);E(c,39,24+i*7,8,4,t);}}
else if(v==='ale'){B(c,18,21,27,30,W);E(c,31,20,14,5,t);L(c,[[45,27],[53,27],[53,43],[45,43]],G,4);for(let i=0;i<3;i++)B(c,22+i*8,26,2,21,G,null);}
else if(v==='potion'){B(c,27,12,10,9,S);B(c,25,7,14,7,W);E(c,32,35,17,19,p);E(c,32,40,13,11,t,null);E(c,25,27,4,6,H(p),null);}
else if(v==='scroll'){B(c,17,13,30,38,t);E(c,32,13,18,4,G);E(c,32,51,18,4,G);for(let y=22;y<44;y+=5)L(c,[[23,y],[41,y]],s,.9);}
else{B(c,16,10,32,44,p);B(c,20,14,28,36,t);B(c,16,10,5,44,s);gem(c,34,31,8,p);}}
function building(c,r){const v=r.variant,p=r.primary,t=r.accent,s=r.shade;shadow(c,27);
if(v==='spring'){E(c,32,41,27,15,S);E(c,32,39,22,11,p);E(c,32,36,16,6,t,null);for(let i=0;i<3;i++)L(c,[[23+i*10,27],[20+i*10,19],[24+i*10,12]],'#d7f4e7',1.5);return;}
const fort=['castle','fort'].includes(v),temple=v==='temple';if(fort){masonry(c,8,24,48,30,S);for(const x of [6,43]){masonry(c,x,15,15,41,p);for(let j=0;j<3;j++)B(c,x+j*5,11,3,5,p);}B(c,26,36,12,18,I);P(c,[[26,36],[32,30],[38,36]],I);if(v==='castle'){B(c,25,11,14,21,S);P(c,[[22,12],[32,2],[42,12]],p);L(c,[[32,2],[32,0]],I);P(c,[[32,1],[44,4],[32,8]],t);}return;}
P(c,[[9,28],[42,28],[54,20],[54,47],[42,55],[9,55]],t);P(c,[[42,28],[54,20],[54,47],[42,55]],K(t));if(temple){P(c,[[4,27],[32,8],[60,27]],p);for(const x of [12,22,42,51])B(c,x,28,4,24,S);B(c,27,35,10,19,s);gem(c,32,20,5,G);}else{P(c,[[4,29],[25,9],[47,29]],p);P(c,[[25,9],[42,8],[60,20],[47,29]],s);L(c,[[7,29],[25,12],[44,29]],H(p),1.6);for(let y=34;y<52;y+=6)L(c,[[10,y],[41,y]],K(t),.6);B(c,23,38,11,17,W);for(const x of [12,36]){B(c,x,34,6,8,D);B(c,x+1,35,4,6,'#f7cf85',null);}if(v==='inn'||v==='guild'||v==='bardhall'){B(c,18,25,16,7,W);gem(c,26,28,3,G);}if(v==='forge'||v==='brewery'){B(c,45,5,8,17,S);E(c,49,6,4,2,D);}if(v==='bath'){E(c,49,49,11,7,p);L(c,[[46,43],[43,36],[46,30]],'#d7f4e7',1.5);}if(v==='boathouse'){P(c,[[41,53],[62,50],[57,57],[41,58]],W);}}}

function human3(c,r,a,f){
const p=r.primary,t=r.accent,s=r.shade,h=r.hair,k=r.skin,w={slender:0,athletic:2,broad:3.5}[r.body],step=a==='walk'?[0,2.6,0,-2.6][f]:0,hit=a==='attack'?[0,3,8,3][f]:0,long=['long','braid','ponytail'].includes(r.hairstyle),female=r.gender==='female';
shadow(c,15);c.save();c.translate(0,a==='idle'?[0,-.5,0,.5][f]:0);
if(long){P(c,[[23,8],[40,8],[45,18],[44,30],[46,39],[37,35],[31,27],[20,35],[18,29],[20,17]],h);L(c,[[42,18],[42,28],[44,34]],H(h),.9);}
if(r.accessory==='cape'||r.outfit==='robe')P(c,[[24,23],[40,23],[47+w,48],[40,55],[30,51],[17-w,54],[20,32]],s);
P(c,[[24,39],[31,40],[30+step,48],[27+step,56],[21+step,56],[23+step,48]],K(p));P(c,[[33,40],[40,39],[42-step,48],[44-step,56],[35-step,56],[34-step,48]],s);
P(c,[[21+step,52],[29+step,52],[29+step,57],[18+step,57],[18+step,55]],I);P(c,[[35-step,52],[42-step,52],[46-step,56],[44-step,57],[35-step,57]],I);L(c,[[21+step,53],[27+step,53]],H(s));L(c,[[36-step,53],[41-step,53]],H(s));
P(c,[[24,25],[18-w,26],[13-w,33],[15-w,40],[21-w,42],[24,35]],s);P(c,[[19-w,28],[15-w,33],[16-w,37],[20-w,36],[23,30]],p);E(c,18-w,41,2.8,3,k);
P(c,[[25,23],[39,23],[43+w,27],[40,34],[39,39],[42,45],[32,47],[22,45],[25,39],[24,33],[21-w,27]],p);P(c,[[25,24],[32,29],[39,24],[39,31],[32,35],[25,31]],H(p),null);P(c,[[38,32],[40,35],[39,39],[42,45],[36,45],[34,35]],s,null);
if(r.outfit==='armor'){P(c,[[23,24],[28,23],[28,29],[22,32],[17-w,29]],S);P(c,[[38,23],[44+w,25],[46+w,29],[40,32],[36,28]],S);P(c,[[26,29],[32,32],[38,29],[37,36],[32,39],[27,36]],S);L(c,[[29,32],[32,34],[36,32]],'#fff5df');}
else if(r.outfit==='robe'){P(c,[[25,29],[32,32],[39,28],[36,35],[34,45],[30,45],[30,35]],t);L(c,[[25,44],[28,43]],t);L(c,[[36,43],[40,44]],t);}
else if(r.outfit==='leather'){P(c,[[24,26],[39,36],[36,39],[23,30]],W);B(c,35,37,5,6,W);}
else if(r.outfit==='coat'){L(c,[[24,27],[30,32],[27,35],[30,44]],t,1.6);L(c,[[39,27],[34,32],[37,35],[34,44]],t,1.6);for(let y=33;y<41;y+=3)E(c,32,y,.8,.8,G,null);}
else P(c,[[25,25],[32,29],[39,25],[37,28],[32,31],[27,28]],t);
B(c,24,39,16,3,I);B(c,30,39,4,3,G);
P(c,[[41,26],[46+w,28],[49+w+hit*.42,35-hit*.45],[46+w+hit*.45,42-hit*.4],[41,39],[43,33],[38,31]],p);E(c,46+w+hit*.45,41-hit*.4,2.8,3,k);
B(c,28,20,8,5,mix(k,'#80504c',.25));E(c,22,17,2,2.5,k);E(c,42,17,2,2.5,k);
const jaw=r.face==='soft'?[[23,12],[27,8],[37,8],[42,13],[41,20],[36,24],[31,25],[26,23],[23,19]]:r.face==='mature'?[[23,11],[28,8],[38,8],[42,12],[42,20],[37,25],[27,25],[22,20]]:[[23,11],[28,7],[37,8],[42,12],[41,20],[36,24],[32,26],[27,23],[23,19]];
P(c,jaw,k);P(c,[[37,10],[42,13],[41,20],[36,24],[32,25],[36,21]],mix(k,'#9c5352',.22),null);
const hairShapes={swept:[[22,15],[21,8],[26,4],[36,3],[43,8],[44,15],[39,10],[32,8],[28,12],[23,15]],spiky:[[22,15],[18,9],[13,4],[24,6],[27,1],[31,6],[39,1],[39,7],[48,5],[43,13],[40,16],[36,9],[31,14],[27,9]],bob:[[22,19],[19,11],[22,5],[32,3],[42,6],[45,12],[43,21],[40,18],[39,10],[34,9],[29,13],[25,10],[24,19]],long:[[22,17],[20,9],[25,4],[36,3],[43,7],[44,18],[39,13],[35,8],[30,13],[27,9],[24,16]],braid:[[22,16],[21,8],[26,4],[37,4],[43,8],[43,16],[37,9],[31,8],[26,13]],ponytail:[[22,16],[21,8],[26,4],[37,3],[43,8],[43,16],[37,10],[29,9],[25,14]],buzz:[[22,13],[22,8],[26,5],[37,5],[42,9],[42,13],[35,11],[28,11]]};
P(c,hairShapes[r.hairstyle],h);L(c,[[24,8],[28,6],[34,5]],H(h),.8);
if(r.hairstyle==='braid'){for(let i=0;i<5;i++)E(c,43+i*.3,19+i*3.5,2.6,2.6,h);B(c,43,35,3,2,t);}
if(r.hairstyle==='ponytail'){E(c,42,10,4,4,h);P(c,[[44,11],[51,16],[50,25],[46,31],[44,22]],h);}
eye(c,27,17.5,t,r.expression==='fierce'?-.24:-.08);eye(c,37,17.5,t,r.expression==='fierce'?.24:.08);L(c,[[24,14.5],[29,14.5+(r.expression==='fierce'?1:0)]],h,1);L(c,[[35,14.5+(r.expression==='fierce'?1:0)],[40,14.5]],h,1);L(c,[[32,18],[31,20],[33,20]],mix(k,'#9c5352',.4),.65);L(c,[[29.5,22],[32,22+(r.expression==='smile'?1:0)],[35,22]],'#90554f',.8);
if(r.face==='mature'&&r.gender==='male'){L(c,[[24,20],[25,22]],mix(k,'#9c5352',.5),.7);L(c,[[39,20],[38,22]],mix(k,'#9c5352',.5),.7);}
if(r.category==='npc'&&r.variant==='georgy')L(c,[[28,21],[31,20],[32,21],[34,20],[36,21]],h,1.8);
if(r.accessory==='circlet'){L(c,[[23,12],[32,10],[41,12]],G,1.6);gem(c,32,12,2,t);}
if(r.accessory==='headband')L(c,[[22,12],[42,12]],t,2.4);
if(r.accessory==='earrings'){E(c,22,21,1.1,2,G);E(c,42,21,1.1,2,G);}
if(r.accessory==='scarf'){P(c,[[24,25],[32,27],[40,24],[39,29],[32,32],[25,29]],t);P(c,[[38,28],[45,31],[48,39],[43,38]],t);}
const x=46+w+hit*.45,y=41-hit*.4;
if(['sword','dagger','dual blades'].includes(r.equipment)){sword(c,x,y,-.4+hit*.12,S,r.equipment==='sword'?27:17);if(r.equipment==='dual blades')sword(c,18-w,41,.45,S,17);}
else if(r.equipment==='staff'){L(c,[[x-2,y+10],[52,12]],W,3);gem(c,52,9,5,t);}
else if(r.equipment==='bow'){L(c,[[x,y-18],[x+7,y-9],[x+8,y+1],[x,y+12]],W,3);L(c,[[x,y-18],[x,y+12]],'#eee5d3',.7);}
else if(r.equipment==='axe'||r.equipment==='hammer'){L(c,[[x-4,y+11],[x+2,y-16]],W,3);P(c,r.equipment==='axe'?[[x-3,y-18],[x+8,y-20],[x+12,y-12],[x+5,y-7],[x-3,y-12]]:[[x-5,y-19],[x+11,y-19],[x+11,y-11],[x-5,y-11]],S);}
if(a==='attack'&&f===2&&r.power>50)star(c,56,17,4,t);
c.restore();}
function monkey3(c,r,a,f){const p=r.primary,t=r.accent,s=r.shade,v=r.variant,k=a==='walk'?[0,3,0,-3][f]:0,big=v==='silverback';shadow(c,19);
if(!big)L(c,[[40,45],[52,46],[57,36],[52,28],[46,31]],s,v==='spider'?3:5);
E(c,32,39,big?16:12,15,p);E(c,32,41,big?11:8,10,H(p),null);
for(const side of [-1,1]){L(c,[[32+side*10,31],[32+side*(big?20:16),39],[32+side*(big?24:19),49+side*k]],s,big?9:6);E(c,32+side*(big?24:19),51+side*k,4,3.5,p);E(c,32+side*9+side*k,54,6,4,s);}
E(c,32,23,big?15:13,14,s);E(c,19,23,4,5,p);E(c,45,23,4,5,p);E(c,32,24,10,10,t);
if(v==='mandrill'){P(c,[[24,23],[29,21],[30,30],[24,28]],'#67adc9');P(c,[[40,23],[35,21],[34,30],[40,28]],'#67adc9');E(c,32,27,2.7,4,'#df655b');}
else E(c,32,28,5,3,H(t));
eye(c,27,21,s);eye(c,37,21,s);L(c,[[29,31],[32,32],[35,31]],I,.8);if(a==='attack'&&f===2)star(c,54,30,4,t);}
function wolf3(c,r,a,f){const p=r.primary,t=r.accent,s=r.shade,k=a==='walk'?[0,3,0,-3][f]:0;shadow(c,25);
P(c,[[43,39],[52,32],[59,19],[60,34],[55,46],[44,49]],s);E(c,34,40,18,10,p);
for(let i=0;i<4;i++){const x=19+i*9+(i%2?k:-k);P(c,[[x-3,43],[x+3,43],[x+2,55],[x-4,55]],i%2?s:K(p));}
P(c,[[13,33],[9,19],[15,8],[23,20],[32,11],[32,27],[39,36],[28,45],[13,43],[5,37]],p);
P(c,[[13,22],[15,13],[19,23]],s);P(c,[[27,23],[31,15],[31,27]],s);
P(c,[[9,32],[17,34],[25,30],[31,35],[23,43],[12,42],[5,37]],t);E(c,8,36,3,2,I);eye(c,17,29,s);eye(c,27,28,s);
if(r.variant==='frost')for(let i=0;i<3;i++)gem(c,34+i*6,31-i%2*4,4,t);if(r.variant==='ember')for(let i=0;i<3;i++)P(c,[[34+i*6,32],[33+i*6,23],[38+i*6,29]],t);if(a==='attack'&&f===2)star(c,6,27,4,t);}
export function paintV3(c,r,a,f){if(['npc','male','female'].includes(r.category))return human3(c,r,a,f);if(r.category==='monkeys')return monkey3(c,r,a,f);if(r.category==='wolves')return wolf3(c,r,a,f);const variants={trolls:'troll',dragons:'dragon',golems:'golem',serpents:r.variant==='kraken'?'kraken':'serpent',spiders:'spider',bats:'bat',spirits:'wisp'};beast(c,{...r,variant:variants[r.category]},a,f);if(r.category==='dragons'&&r.variant!=='fire'){gem(c,32,19,4,r.accent);}if(r.category==='golems'&&r.variant==='crystal'){for(let i=0;i<3;i++)gem(c,24+i*8,12,5,r.accent);}if(r.category==='trolls'&&r.variant==='magma'){L(c,[[26,29],[33,35],[28,41]],r.accent,2);}}
