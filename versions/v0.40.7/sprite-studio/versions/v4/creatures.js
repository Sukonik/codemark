import {colors,seeded,mix} from '../v3.1/pixel-core.js';
export function creature(s,r,a,f,count){const {P,E,R,L}=s,C=colors(r),p=r.primary,t=r.accent,d=C.shadow,hi=C.light,v=r.variant,fam=r.category,rand=seeded(r.seed),phase=2*Math.PI*f/count,walk=a==='walk'?Math.sin(phase)*3:0,hit=a==='action'?Math.sin(Math.PI*f/Math.max(1,count-1))*5:0,bob=Math.round(Math.sin(phase)),boss=r.rank==='boss',elite=r.rank==='elite'||boss,mini=r.rank==='mini',wide=r.build==='massive'?1.16:r.build==='lean'?.86:1,head=+r.preset.head_to_body_ratio.split(':')[1],view=r.preset.perspective,profile=view==='Side-Scroller'||view==='Isometric',eyes=r.eyes,element=r.element;
const Q=(x,y,w,h,col)=>E(32+(x-32)*wide,y,w*wide,h,col),B=(pts,col)=>P(pts.map(([x,y])=>[32+(x-32)*wide,y]),col);
function eye(x,y){Q(x,y,eyes==='cute'?3.6:2.5,eyes==='cute'?4.2:2.4,C.eye);if(eyes!=='glowing')Q(x-1,y-1,1.2,1.2,C.white);else Q(x,y,1.6,1.6,t);}
function spike(x,y,h,col){B([[x-3,y],[x,y-h],[x+3,y]],col);}
function wings(){if(r.wings==='feathered'){for(const side of [-1,1])for(let i=0;i<5;i++)B([[32+side*6,32],[32+side*(12+i*3),11+i*3-bob],[32+side*(16+i*2),18+i*3-bob],[32+side*9,34]],i%2?t:hi);return;}B([[25,33],[10,24-bob],[4,8-bob],[17,13],[23,8],[29,23]],d);B([[39,33],[54,24-bob],[60,8-bob],[47,13],[41,8],[35,23]],d);B([[9,15],[17,19],[23,14],[25,25]],t);B([[55,15],[47,19],[41,14],[39,25]],t);}
function armor(y){for(let i=0;i<3;i++)B([[22+i*8,y],[26+i*8,y-4],[30+i*8,y],[26+i*8,y+5]],i%2?C.metal:C.metalShadow);}
if(fam==='slimes'){const squash=walk*.9;Q(32,43,22,14+squash,p);Q(32,34-squash,16,18,p);Q(25,26-squash,9,5,hi);Q(32,50,17,5,d);eye(24,41);eye(40,41);L(28,48,36,48,d,1);if(v==='foam')for(let i=0;i<5;i++)Q(16+i*8,24+i%2*5,4,4,t);if(v==='royal')B([[18,20],[16,9],[25,14],[32,5],[39,14],[48,9],[46,20]],C.gold);}
else if(fam==='trolls'||fam==='golems'){const go=fam==='golems';B([[17,39],[29,40],[27+walk,57],[13+walk,57],[15,48]],d);B([[35,40],[47,39],[51-walk,57],[37-walk,57]],d);
B([[20,24],[10,25],[5,40-hit],[12,48-hit],[22,41],[27,28]],p);B([[44,24],[55,26],[59,39-hit],[53,48-hit],[42,42],[38,29]],p);
B([[19,24],[32,19],[45,24],[49,39],[40,48],[24,48],[15,38]],p);B([[20,25],[31,21],[44,25],[39,32],[25,33]],hi);B([[38,32],[48,33],[45,43],[40,47],[35,42]],d);
if(go){B([[20,13],[28,5],[41,9],[46,19],[39,28],[25,28],[18,20]],d);B([[23,13],[29,9],[39,12],[39,17],[24,17]],p);R(23,17,18,5,C.eye);R(25,18,4,2,t);R(35,18,4,2,t);B([[32,30],[39,36],[32,43],[25,36]],t);}
else{Q(32,18,12+(head===2?2:0),11,p);Q(32,24,9,6,hi);eye(26,17);eye(38,17);B([[23,24],[26,30],[29,24]],C.white);B([[35,24],[38,30],[41,24]],C.white);L(26,24,38,24,d,2);if(v==='cave'||v==='magma')L(52,45-hit,55,19-hit,C.wood,5);}
if(go||elite)armor(32);}
else if(fam==='monkeys'){const ape=v==='silverback',long=v==='spider';if(!ape){L(40,43,53,45,d,long?3:5);L(53,45,58,34,d,long?3:5);L(58,34,52,26,d,long?3:5);}Q(32,39,ape?16:12,15,p);Q(32,42,9,10,hi);
for(const side of [-1,1]){L(32+side*9,30,32+side*(ape?20:16),39,d,ape?9:6);L(32+side*(ape?20:16),39,32+side*(long?25:21),51+side*walk,p,ape?9:5);Q(32+side*9+side*walk,55,5,3,d);}
Q(32,21,ape?14:12,13,d);Q(19,22,4,5,p);Q(45,22,4,5,p);Q(32,22,9,10,t);if(v==='mandrill'){R(24,23,4,6,'#65a8c5');R(36,23,4,6,'#65a8c5');Q(32,26,2,4,C.red);}else Q(32,26,5,3,hi);eye(27,20);eye(37,20);}
else if(fam==='wolves'||fam==='beasts'){B([[40,38],[49,30],[58,19],[60,33],[54,45],[44,48]],d);Q(35,39,17,11,p);B([[25,31],[37,29],[47,35],[41,39],[29,37]],hi);for(let i=0;i<4;i++){const x=19+i*9+(i%2?walk:-walk);B([[x-3,43],[x+3,43],[x+2,56],[x-4,56]],i%2?d:p);}B([[12,33],[10,19],[15,9],[23,20],[31,12],[33,27],[39,36],[28,45],[13,43],[5,37]],p);B([[13,22],[15,14],[19,23]],d);B([[27,23],[31,16],[31,27]],d);B([[8,33],[17,34],[25,30],[31,35],[23,43],[12,42],[5,37]],t);Q(8,36,3,2,C.eye);eye(17,29);if(!profile)eye(27,28);if(v==='boar'){B([[12,39],[9,31],[15,37]],C.white);Q(11,36,5,3,d);}if(v==='sabre'){B([[11,39],[15,49],[18,40]],C.white);}if(v==='fox')B([[52,25],[58,19],[60,33],[55,39]],t);}
else if(fam==='dragons'||fam==='bats'){if(r.wings!=='none'||fam==='bats')wings();if(fam==='dragons'){B([[38,44],[49,48],[58,37],[59,49],[52,56],[38,55]],p);Q(32,43,13,14,p);Q(30,45,8,10,t);Q(22,53,5,4,d);Q(42,53,5,4,d);for(let i=0;i<3;i++)L(26,40+i*5,35,40+i*5,d,1);}else Q(32,40,10,13,p);
const hs=head===2?17:14;Q(32,26,hs,12,p);Q(32,33,9,5,t);spike(21,20,11,t);spike(43,20,11,t);eye(24,24);eye(40,24);if(elite)armor(40);}
else if(fam==='marine'){if(v==='kraken'||v==='leviathan'){for(let i=0;i<8;i++){const side=i<4?-1:1,j=i%4;L(32+side*8,34,32+side*(16+j*2),39+j*3,d,6);L(32+side*(16+j*2),39+j*3,32+side*(23+j),49-j*4+walk,p,5);Q(32+side*(23+j),49-j*4+walk,2,2,t);}Q(32,28,17,21,p);Q(31,22,10,10,hi);eye(24,31);eye(40,31);}else{for(let i=0;i<7;i++)Q(12+i*6,47-Math.sin(i*.84+phase*.3)*9,6.5,6,i%2?p:d);L(41,42,46,27,p,12);L(46,27,42,17,p,12);Q(42,17,12,9,p);spike(34,11,8,t);spike(49,11,8,t);eye(38,16);eye(48,16);}}
else if(fam==='insects'||fam==='spiders'){for(let i=0;i<8;i++){const side=i<4?-1:1,j=i%4;L(32+side*6,30,32+side*(14+j*2),32+j*4,d,3);L(32+side*(14+j*2),32+j*4,32+side*(23+j),46-j*4+walk,p,2.6);}Q(32,38,12,15,p);Q(32,23,10,9,d);Q(31,34,7,7,hi);eye(27,22);eye(37,22);if(v==='beetle')B([[28,19],[32,7],[36,19]],t);if(v==='moth')wings();}
else if(fam==='spirits'){B([[32,5],[41,19],[49,32],[44,43],[32,57],[20,45],[16,32],[23,19]],p);Q(32,31,12,14,t);eye(27,31);eye(37,31);}
else { // miniature seeded silhouettes with mirrored mask, original implementation
const cells=9;const unit=4.8;for(let yy=0;yy<cells;yy++)for(let xx=0;xx<=4;xx++){const prob=(xx===4?.9:.64)-Math.abs(yy-4)*.07;if(rand()<prob){const col=rand()<.35?t:p;R(10+xx*unit,10+yy*unit,unit,unit,col);R(10+(8-xx)*unit,10+yy*unit,unit,unit,col);}}R(21,29,4,5,C.eye);R(39,29,4,5,C.eye);}
if(r.horns!=='none'&&fam!=='minis'){spike(24,16,r.horns==='large'?12:7,t);spike(40,16,r.horns==='large'?12:7,t);}
if(r.armor==='plated'&& !['golems','trolls'].includes(fam))armor(42);
if(r.tail==='spiked'&&!['slimes','minis'].includes(fam))spike(52,46,9,t);
if(element==='fire'){for(let i=0;i<(boss?3:1);i++)B([[27+i*7,14],[23+i*7,6],[29+i*7,9],[32+i*7,2],[36+i*7,12]],t);}
if(element==='frost')for(let i=0;i<3;i++)B([[17+i*15,19],[20+i*15,7],[23+i*15,19]],t);
if(element==='lightning')for(let i=0;i<2;i++)B([[12+i*36,9],[20+i*36,9],[15+i*36,18],[20+i*36,18],[12+i*36,28],[14+i*36,18],[9+i*36,18]],t);
if(element==='poison')for(let i=0;i<4;i++)Q(14+i*12,35+i%2*8,2.8,2.8,t);
if(element==='water')for(let i=0;i<3;i++)Q(15+i*16,13+i%2*6,2,3,t);
if(element==='earth')for(let i=0;i<3;i++)B([[12+i*17,15],[15+i*17,8],[20+i*17,16]],C.metalShadow);
if(element==='wind')for(let i=0;i<2;i++)L(10+i*32,13,18+i*32,9,t,1.5);
if(element==='light')for(let i=0;i<3;i++)Q(15+i*16,10+i%2*5,2,2,C.white);
if(element==='void')for(let i=0;i<3;i++)Q(12+i*20,11+i%2*8,2,2,t);
if(boss){B([[22,9],[32,3],[42,9],[37,12],[27,12]],C.gold);R(30,6,4,3,t);}
if(r.detail>72&&fam!=='minis'&&s.px.n>=32){for(let i=0;i<3;i++){const x=24+i*6+Math.round(rand()*2),y=35+Math.round(rand()*4);R(x,y,1.3,1.3,hi);}}if(a==='action'&&hit>2&&r.power>35){B([[48,25],[55,16],[57,26],[61,29],[54,33],[50,42],[48,32]],t);}
}
