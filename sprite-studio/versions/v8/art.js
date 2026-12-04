// Royal Anime Worldsmith: smooth original 2D illustrations on a 160-unit artboard.
const I='#283442',G='#deb875',W='#91674d',S='#a4b2be';
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
function painter(c){const p=(d,fill,edge=I,w=1.5)=>{const q=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(q);}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke(q);}};const e=(x,y,rx,ry,fill,edge=I,w=1.5)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}};const rect=(x,y,w,h,fill,edge=I)=>p('M'+x+' '+y+' h'+w+' v'+h+' h-'+w+'Z',fill,edge);return {p,e,rect};}
function rng(seed){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function material(r){let b=r.primary;const t=r.accent,d=r.shade,h=mix(b,'#fff4dd',.37);return {b,t,d,h,stone:r.material==='marble'?'#e5e0d8':r.material==='dark stone'?'#657181':r.material==='wood'?'#b28a65':r.material==='crystal'?mix(b,'#c5e4e8',.55):'#aeb9bb',wood:r.material==='dark stone'?'#66534c':'#98704f'};}
function diamond(p,x,y,w,h,b,t){p('M'+x+' '+(y-h)+' L'+(x+w)+' '+y+' '+x+' '+(y+h)+' '+(x-w)+' '+y+'Z',b);p('M'+x+' '+(y-h)+' L'+x+' '+(y+h)+' '+(x-w)+' '+y+'Z',t,null);}
function weapon(c,r){const {p,e,rect}=painter(c),{b,t,d,h}=material(r),v=r.variant;c.save();c.translate(80,82);c.rotate(-.55);
if(v==='shield'||v==='tower_shield'){const long=v==='tower_shield'?14:0;p('M-30 -38 Q0 -48 30 -38 L28 '+(12+long)+' Q16 '+(31+long)+' 0 '+(43+long)+' Q-16 '+(31+long)+' -28 '+(12+long)+'Z',G);p('M-24 -33 Q0 -41 24 -33 L22 '+(10+long)+' Q12 '+(27+long)+' 0 '+(35+long)+' Q-12 '+(27+long)+' -22 '+(10+long)+'Z',b);p('M0 -35 V'+(33+long)+' L22 '+(10+long)+' 24 -33Z',d,null);diamond(p,0,-4,12,18,t,G);for(const x of [-19,19])e(x,-27,2,2,G);}
else if(v==='bow'||v==='crossbow'){p('M-15 -56 Q30 -36 29 0 Q30 37 -15 56',null,W,7);p('M-15 -56 Q24 -36 23 0 Q24 37 -15 56',null,t,2);p('M-15 -56 V56',null,'#eee5d2',1.5);rect(22,-8,10,16,d);if(v==='crossbow')p('M-4 -8 H6 V49 H-4Z',W);else p('M-25 0 H35 L26 -4 V4 L35 0',null,S,2.2);}
else if(['staff','wand','spear','axe','hammer','scythe','halberd'].includes(v)){const wand=v==='wand',len=wand?31:53;p('M-4 '+len+' H4 V-'+(len-13)+' H-4Z',W);p('M-2 '+(len-3)+' V-'+(len-16),null,h,1.5);for(const y of [len-8,-len+20])rect(-5,y,10,5,G);if(v==='staff'||wand){p('M-9 -'+(len-12)+' Q-17 -'+(len+3)+' 0 -'+(len+8)+' Q17 -'+(len+3)+' 9 -'+(len-12)+'Z',G);diamond(p,0,-len,wand?8:12,wand?12:17,b,t);}
else if(v==='axe'||v==='halberd'){p('M-4 -46 Q15 -60 30 -49 Q35 -28 21 -15 L-4 -25Z',S);p('M0 -45 Q17 -56 26 -47 L24 -36 -1 -29Z',h,null);p('M-4 -44 L-13 -52 -19 -40 -4 -28Z',d);if(v==='halberd')p('M-4 -44 L0 -65 4 -44Z',S);}
else if(v==='hammer'){p('M-22 -49 H20 L25 -43 V-27 L20 -21 H-22 L-27 -28 V-43Z',S);rect(-18,-45,10,20,b);rect(9,-45,8,20,G);}
else if(v==='scythe')p('M-3 -45 Q24 -65 43 -53 Q20 -48 9 -25 L-3 -29Z',S);
else{p('M0 -65 L7 -43 0 -29 -7 -43Z',S);p('M-3 -30 Q-19 -36 -15 -55 L-8 -43 -4 -40 M3 -30 Q19 -36 15 -55 L8 -43 4 -40',null,S,5);}}
else{const len=v==='dagger'?29:v==='greatsword'?62:52,w=v==='greatsword'?10:6;p('M-'+w+' -7 L-'+w+' -'+(len-12)+' 0 -'+len+' '+w+' -'+(len-12)+' '+w+' -7Z',S);p('M0 -'+len+' L0 -7 '+w+' -7 '+w+' -'+(len-12)+'Z',d,null);p('M-2 -'+(len-14)+' V-10',null,'#fff8e6',1.7);p('M-15 -10 Q0 -4 15 -10 L17 -4 Q0 1 -17 -4Z',G);rect(-4,-4,8,22,W);for(let j=0;j<4;j++)p('M-3 '+(j*4)+' l6 3',null,b,1.5);e(0,21,6,5,G);diamond(p,0,-7,4,5,t,b);}
c.restore();}
function flame(p,x,y,z,f,b,t){const sw=Math.sin(f*Math.PI/4)*5*z;p('M'+(x-17*z)+' '+y+' Q'+(x-25*z)+' '+(y-17*z)+' '+(x-8*z)+' '+(y-29*z)+' Q'+(x-5*z)+' '+(y-42*z)+' '+(x+sw)+' '+(y-51*z)+' Q'+(x+3*z)+' '+(y-29*z)+' '+(x+13*z)+' '+(y-34*z)+' Q'+(x+29*z)+' '+(y-12*z)+' '+(x+17*z)+' '+y+'Z',b);p('M'+(x-9*z)+' '+y+' Q'+(x-13*z)+' '+(y-9*z)+' '+x+' '+(y-25*z)+' Q'+(x+13*z)+' '+(y-9*z)+' '+(x+9*z)+' '+y+'Z',t,null);}
function lighting(c,r,f){const {p,e,rect}=painter(c),{b,t,d}=material(r),v=r.variant;
if(v==='lumen'){e(80,80,44,44,'#f9da9040',null);e(80,80,27,27,'#ffefad85',null);e(80,80,15+Math.sin(f*Math.PI/4),15+Math.sin(f*Math.PI/4),'#fff8dc',G,2);e(75,74,5,5,'#fff',null);return;}
if(v==='fire'||v==='brazier'){if(v==='fire'){p('M31 119 L116 104 124 117 39 133Z',W);p('M43 104 L128 120 123 133 37 118Z',W);e(40,118,7,8,G);e(122,125,7,8,G);}else{p('M43 105 H117 L106 122 H54Z',d);p('M72 122 H88 V139 H72Z',S);e(80,140,25,5,d);}flame(p,80,110,1.15,f,b,t);return;}
if(v==='torch'){p('M72 72 L77 137 H85 L89 72Z',W);rect(70,67,22,11,G);flame(p,81,72,.86,f,b,t);return;}
const street=v==='lantern'||v==='street_double';p('M75 81 H85 V139 H75Z',d);e(80,139,street?22:29,5,d);
p('M51 36 H109 L103 84 H57Z',d);p('M57 40 H103 L98 78 H62Z','#f8d58b');p('M61 42 H77 V77 H65Z','#fff1b5',null);flame(p,80,76,.39,f,b,t);rect(77,39,6,42,d);p('M45 36 L62 21 H98 L115 36Z',b);p('M51 33 L65 24 H95 L105 33Z',t,null);e(80,18,6,6,G);if(v==='street_double'){p('M82 102 Q118 101 119 65',null,d,5);e(119,62,8,10,t,d);}}
function building(c,r){const {p,e,rect}=painter(c),{b,t,d,h,stone,wood}=material(r),v=r.variant,dam=r.condition==='ruined'||v==='oldcastle',aged=r.condition==='weathered';
const door=(x,y,w,hh)=>{p('M'+x+' '+(y+hh)+' V'+(y+hh*.3)+' Q'+(x+w/2)+' '+(y-hh*.1)+' '+(x+w)+' '+(y+hh*.3)+' V'+(y+hh)+'Z',wood);p('M'+(x+w*.5)+' '+(y+hh*.16)+' V'+(y+hh),null,mix(wood,I,.4),1);e(x+w*.75,y+hh*.68,1.8,1.8,G);};
const win=(x,y,w=14,hh=19)=>{p('M'+x+' '+(y+hh)+' V'+(y+5)+' Q'+(x+w/2)+' '+(y-4)+' '+(x+w)+' '+(y+5)+' V'+(y+hh)+'Z',d);rect(x+3,y+6,w-6,hh-9,r.time==='night'?'#ffdd92':'#b8d8dd',null);p('M'+(x+w/2)+' '+(y+4)+' V'+(y+hh-2),null,wood,1.5);};
const wall=(x,y,w,hh)=>{rect(x,y,w,hh,stone);if(r.detail>45)for(let yy=y+9;yy<y+hh;yy+=9){p('M'+x+' '+yy+' h'+w,null,mix(stone,I,.24),.65);for(let xx=x+10+(Math.floor(yy/9)%2)*8;xx<x+w;xx+=18)p('M'+xx+' '+(yy-9)+' v9',null,mix(stone,I,.23),.65);}};
const roof=(x,y,w,hh)=>{p('M'+(x-6)+' '+y+' L'+(x+w*.42)+' '+(y-hh)+' '+(x+w+7)+' '+y+'Z',b);p('M'+(x+w*.42)+' '+(y-hh)+' L'+(x+w+7)+' '+y+' '+(x+w+21)+' '+(y-10)+' '+(x+w*.66)+' '+(y-hh-1)+'Z',d);p('M'+(x-2)+' '+(y-2)+' L'+(x+w*.42)+' '+(y-hh+4)+' '+(x+w+2)+' '+(y-2),null,h,2);if(r.detail>45)for(let k=1;k<=3;k++){let yy=y-hh*(k/4);p('M'+(x+w*.42*k/4)+' '+yy+' L'+(x+w-w*.58*k/4)+' '+yy,null,mix(b,I,.24),.8);}};
if(v==='spring'){e(80,107,63,30,stone);e(80,103,53,23,b);e(74,100,39,15,t,null);for(let j=0;j<7;j++)e(23+j*18,117+(j%2)*7,9,6,stone);return;}
if(['castle','fort','oldcastle','keep','runestone','tigrin'].includes(v)){wall(25,70,110,64);for(const x of [16,111]){wall(x,43,32,91);if(dam){p('M'+x+' 43 l7 -12 7 10 7 -8 11 10Z',stone);}else{for(let k=0;k<3;k++)rect(x+k*11,35,8,10,stone);if(v==='castle'||v==='tigrin')roof(x,45,26,27);}win(x+9,65,13,21);}
if(v==='castle'||v==='tigrin'||v==='runestone'){wall(58,38,44,60);roof(58,39,38,29);win(72,49,15,21);}
door(65,95,30,39);p('M55 92 H105',null,G,2.5);if(v==='runestone')diamond(p,80,86,8,11,b,t);if(dam)p('M48 65 l-7 15 10 10 -6 20 M116 89 l-7 11 9 12',null,d,2);return;}
if(v==='eldertree'){p('M65 139 Q53 110 65 71 Q34 53 31 31 Q58 33 75 51 Q90 24 123 20 Q124 52 96 73 L99 139Z',wood);for(const [x,y,rx,ry] of [[40,38,31,20],[80,23,37,22],[114,42,32,20]])e(x,y,rx,ry,b);p('M40 82 L80 54 120 82 80 97Z',t);rect(51,83,58,37,wood);door(73,94,16,26);win(57,89,10,13);p('M43 121 Q80 130 117 121',null,G,3);return;}
const x=v==='inn'||v==='guild'||v==='bardhall'?24:30,w=v==='inn'||v==='guild'||v==='bardhall'?97:84,y=65,hh=70;
p('M'+x+' '+y+' H'+(x+w)+' L'+(x+w+15)+' '+(y-12)+' V'+(y+hh-12)+' L'+(x+w)+' '+(y+hh)+' H'+x+'Z',r.material==='wood'?wood:mix(stone,t,.52));
p('M'+(x+w)+' '+y+' l15 -12 v'+hh+' l-15 12Z',mix(stone,d,.4));roof(x,y,w-7,35);
for(const xx of [x+5,x+w-8])rect(xx,y+3,5,hh-4,wood);rect(x,y+31,w,4,wood);door(x+w/2-11,y+hh-31,22,31);win(x+15,y+12,17,19);win(x+w-33,y+12,17,19);
if(['inn','guild','bardhall','brewery','maskwood','houndwatch'].includes(v)){rect(x+w/2-17,y-6,34,13,wood);diamond(p,x+w/2,y,5,5,t,G);}
if(['forge','brewery'].includes(v)){rect(x+w-5,23,14,34,stone);rect(x+w-8,20,20,5,d);if(v==='forge')flame(p,x+w+3,28,.25,0,'#e69b50','#ffe8ae');}
if(v==='temple'){for(let j=0;j<4;j++)rect(x+8+j*21,y,5,hh-3,stone);diamond(p,x+w/2,47,8,11,G,t);}
if(v==='bath'){e(x+w+8,126,18,11,b);e(x+w+8,124,12,7,t,null);}
if(v==='boathouse')p('M70 137 Q108 141 145 130 L134 145 H83Z',wood);
if(v==='houndwatch')p('M28 65 V28 L53 37 28 45Z',b);
if(v==='maskwood'){e(42,79,5,8,t);e(117,79,5,8,t);}
if(aged||dam){p('M'+(x+8)+' 91 l9 10 -4 12 M'+(x+w-15)+' 110 l-7 10 8 9',null,d,1.6);}}
function structure(c,r){const {p,e,rect}=painter(c),{b,t,d,stone,wood}=material(r),v=r.variant;
if(v==='bridge'||v==='stonebridge'||v==='ropebridge'){const col=v==='stonebridge'?stone:wood;p('M12 75 Q80 41 148 75 V108 Q80 80 12 108Z',col);for(let j=0;j<9;j++){let x=17+j*15,y=73-16*Math.sin(j*Math.PI/8);p('M'+x+' '+y+' l0 32',null,mix(col,I,.35),1.1);}for(const off of [0,1]){p('M12 '+(62+off*31)+' Q80 '+(33+off*31)+' 148 '+(62+off*31),null,d,3);for(let j=0;j<7;j++){let x=15+j*22,y=61-14*Math.sin(j*Math.PI/6)+off*31;p('M'+x+' '+(y-8)+' v18',null,wood,4);}}return;}
if(v==='repair'||v==='construction'){if(v==='repair')p('M34 67 L52 53 68 66 84 42 109 53 126 67 V132 H34Z',stone);for(const x of [24,76,132])rect(x,30,5,108,wood);for(const y of [44,80,117])rect(21,y,117,5,wood);p('M26 46 L132 119 M132 46 L26 119',null,wood,3);for(let j=0;j<4;j++)rect(33+j*23,132,19,9,stone);return;}
if(v==='oldcastle'||v==='keep'){building(c,{...r,variant:v},0);return;}
const broken=['damaged','ruin'].includes(v)||r.condition==='ruined';p(broken?'M16 61 L31 50 44 66 60 54 78 69 94 42 116 61 143 51 V131 H16Z':'M16 53 H143 V131 H16Z',stone);
if(!broken)for(let x=16;x<140;x+=21)rect(x,43,13,12,stone);
for(let y=77;y<131;y+=12)p('M17 '+y+' H142',null,d,.8);
if(v==='gate'){p('M55 131 V87 Q80 51 105 87 V131Z',d);p('M62 131 V90 Q80 68 98 90 V131Z',wood);p('M80 78 V131',null,G,2);}
if(broken){p('M79 69 L69 84 82 97 71 115',null,d,2.4);for(let j=0;j<4;j++)p('M'+(23+j*29)+' 140 l9 -8 12 8Z',stone);}}
function nature(c,r){const {p,e}=painter(c),{b,t,d,h,wood}=material(r),v=r.variant;
if(['oak','pine','palm','willow','ancienttree'].includes(v)){p('M68 140 Q73 100 71 64 L65 47 79 53 91 42 85 88 91 140 104 146 H55Z',wood);p('M78 132 L77 77',null,G,2);
if(v==='pine'){for(let j=0;j<3;j++){const y=16+j*27,w=29+j*13;p('M80 '+y+' L'+(80+w)+' '+(y+58)+' Q80 '+(y+48)+' '+(80-w)+' '+(y+58)+'Z',j%2?d:b);}}
else if(v==='palm'){for(let j=0;j<6;j++){c.save();c.translate(80,48);c.rotate(j*Math.PI/3);p('M0 0 Q28 -27 61 -6 Q30 0 9 13Z',j%2?b:d);p('M3 3 Q28 -8 52 -6',null,h,1.5);c.restore();}e(76,54,6,7,wood);}
else{for(const [x,y,w,hh] of [[47,61,29,24],[109,64,30,25],[80,38,40,30],[80,75,39,27]])e(x,y,w,hh,b);e(69,31,22,11,h,null);if(v==='willow')for(let j=0;j<6;j++)p('M'+(35+j*17)+' 68 q-10 29 0 52',null,d,3);}
return;}
if(v==='rock'||v==='crystal'){for(let j=0;j<3;j++){let x=46+j*32,y=121-j%2*13,w=20+j*2;p('M'+(x-w)+' 136 L'+(x-w)+' '+(y-18)+' '+x+' '+(y-61)+' '+(x+w)+' '+(y-17)+' '+(x+w)+' 136Z',b);p('M'+x+' '+(y-61)+' V136 L'+(x+w)+' 136 '+(x+w)+' '+(y-17)+'Z',d,null);p('M'+x+' '+(y-61)+' L'+(x-w)+' '+(y-18)+' '+x+' '+(y-26)+'Z',t,null);}return;}
if(v==='bush'){for(let j=0;j<5;j++)e(36+j*22,105-(j%2)*15,25,27,b);for(let j=0;j<8;j++)e(32+j*13,98+(j%3)*10,4,4,t);return;}
for(let j=0;j<5;j++){let x=25+j*27,y=72+j%2*22;p('M'+x+' 139 L'+x+' '+y,null,d,3);if(v==='mushroom'){p('M'+(x-17)+' '+y+' Q'+x+' '+(y-36)+' '+(x+17)+' '+y+' Q'+x+' '+(y+7)+' '+(x-17)+' '+y+'Z',b);e(x-4,y-10,4,3,t,null);}else{for(let k=0;k<5;k++)e(x+Math.cos(k*1.257)*8,y+Math.sin(k*1.257)*8,5,5,b);e(x,y,5,5,t);}}}
function tile(c,r,f){const {p,e,rect}=painter(c),{b,t,d,h}=material(r),v=r.variant,random=rng(r.seed);rect(0,0,160,160,b,null);
if(r.category==='water'){if(v==='shore'||v==='river'){const land=v==='shore'?'#dec69a':'#82a477';p('M0 0 H42 Q62 40 42 80 Q22 120 42 160 H0Z',land,null);p('M42 0 Q62 40 42 80 Q22 120 42 160',null,'#f1e5bf',3);}
for(let y=12;y<160;y+=26)for(let x=-35;x<185;x+=40){const xx=x+(f*5)%40;p('M'+xx+' '+y+' q10 -4 20 0 t20 0',null,h,1.4);}if(v==='reef')for(let j=0;j<8;j++){const x=12+random()*136,y=12+random()*136;p('M'+x+' '+y+' q-5 -11 -12 -13 M'+x+' '+y+' q4 -15 13 -19 M'+x+' '+y+' v-17',null,t,2.6);}return;}
if(v==='stone'||v==='rune_floor'){for(let y=0;y<160;y+=32)for(let x=-32;x<160;x+=32)rect(x+(y%64?16:0),y,31,31,random()>.5?b:h,d);if(v==='rune_floor')diamond(p,80,80,13,21,t,d);return;}
if(v==='lava'){for(let j=0;j<10;j++){let x=random()*160,y=random()*160;p('M'+x+' '+y+' l12 8 18 -7 17 9',null,t,3);}return;}
for(let j=0;j<(r.detail>50?34:14);j++){let x=8+random()*144,y=8+random()*144;if(v==='swamp'&&j%5===0)e(x,y,9,4,d,null);else if(['snow','sand','path'].includes(v))p('M'+x+' '+y+' q3 -2 7 0',null,j%2?t:d,.8);else p('M'+(x-3)+' '+y+' l3 -5 3 5',null,j%2?h:d,1.1);}}
function container(c,r){const {p,e,rect}=painter(c),{b,t,d,h,wood}=material(r),v=r.variant;
if(v==='barrel'){p('M48 48 Q34 83 48 129 Q80 148 112 129 Q126 83 112 48Z',wood);e(80,48,32,12,t);e(80,48,25,7,d);for(let y of [65,112])p('M43 '+y+' Q80 '+(y+9)+' 117 '+y+' v7 Q80 '+(y+16)+' 43 '+(y+7)+'Z',d);for(let x of [60,80,100])p('M'+x+' 60 Q'+x+' 93 '+x+' 130',null,mix(wood,I,.32),1.3);return;}
if(v==='crate'||v==='secret'){p('M27 62 L49 42 H135 V118 L112 138 H27Z',b);p('M27 62 L49 42 H135 L112 62Z',t);p('M112 62 L135 42 V118 L112 138Z',d);rect(33,68,73,64,null,h);p('M35 69 L104 130 M104 69 L35 130',null,d,4);if(v==='secret')diamond(p,70,96,13,18,G,t);return;}
p('M25 78 H127 V130 Q76 142 25 130Z',b);p('M25 78 Q23 44 53 36 H99 Q130 44 127 78Z',v==='open'?d:h);if(v==='open'){p('M30 78 L19 25 Q75 12 131 25 L123 66Z',b);for(let j=0;j<5;j++)e(43+j*16,76-j%2*6,8,4,G);}for(const x of [38,106])p('M'+x+' 44 h9 V134 h-9Z',v==='royal'?G:d);rect(65,78,22,21,G);e(76,88,3,4,I);}
function items(c,r){const {p,e,rect}=painter(c),{b,t,d,h}=material(r),v=r.variant;
if(v==='gem'||v==='ore'){diamond(p,80,78,40,51,b,t);p('M40 78 H120 M80 27 V129',null,d,1.5);if(v==='ore')diamond(p,113,116,15,20,t,b);}
else if(v==='potion'){p('M66 33 H94 V55 Q125 76 120 111 Q114 139 80 139 Q46 139 40 111 Q35 76 66 55Z','#dce9e2');p('M47 93 Q80 105 113 93 Q115 130 80 132 Q45 130 47 93Z',b);e(57,80,7,13,'#fff',null);rect(62,24,36,13,W);rect(64,41,32,7,G);p('M64 99 H96 V118 H64Z',t);p('M80 102 V115 M74 109 H86',null,b,2);}
else if(v==='coin'){for(let j=0;j<4;j++){e(51+j*16,116-j*7,22,11,G,W);p('M'+(29+j*16)+' '+(116-j*7)+' v5 q22 15 44 0 v-5',G,W);}e(84,62,33,36,G,W,2);e(84,62,26,28,null,W,1.4);diamond(p,84,62,9,14,t,W);}
else if(v==='ring'||v==='necklace'){e(80,85,v==='ring'?29:45,v==='ring'?35:42,null,G,6);diamond(p,80,v==='ring'?47:129,13,19,b,t);}
else if(v==='key'){e(80,42,22,22,null,G,8);p('M75 63 H85 V127 H106 V136 H75Z',G);p('M85 110 H101 V119 H85Z',G);}
else if(v==='fish'){p('M116 79 L144 52 V111 L116 89Z',d);e(74,82,45,29,b);p('M36 90 Q77 109 111 90 Q92 113 52 107Z',t,null);e(45,75,6,6,I);e(43,73,2,2,'#fff',null);p('M67 76 Q77 65 86 77 M84 89 Q96 79 103 91',null,d,1.4);}
else if(v==='herb'){p('M80 137 Q75 85 82 27',null,d,4);for(let j=0;j<4;j++){let y=49+j*20;p('M80 '+(y+8)+' Q44 '+(y-19)+' 38 '+(y-3)+' Q53 '+(y+16)+' 80 '+(y+8)+'Z',b);p('M80 '+(y+13)+' Q118 '+(y-14)+' 124 '+(y+2)+' Q110 '+(y+21)+' 80 '+(y+13)+'Z',t);}}
else if(v==='ale'){p('M43 43 H104 V126 Q73 139 43 126Z',W);p('M104 63 Q140 55 133 90 Q125 111 104 103',null,G,8);for(let x of [57,73,89])rect(x,52,3,71,G,null);e(73,43,31,10,'#fff0c3');}
else if(v==='scroll'){rect(40,36,80,91,t);e(80,35,47,10,G);e(80,128,47,9,G);for(let y=55;y<114;y+=12)p('M52 '+y+' H108',null,d,1.5);}
else{p('M32 28 H119 L130 36 V134 H42 L32 124Z',b);rect(42,36,78,90,t);rect(32,28,10,96,d);diamond(p,82,80,17,23,b,G);}}
function effects(c,r,f){const {p,e}=painter(c),{b,t,d}=material(r),v=r.variant;c.save();c.translate(80,80);const scale=.86+.10*Math.sin(f*Math.PI/4);c.scale(scale,scale);c.translate(-80,-80);
if(v==='fire'){for(let j=0;j<7;j++){const a=j*Math.PI*2/7+f*.15;flame(p,80+Math.cos(a)*34,91+Math.sin(a)*34,.55,f,b,t);}}
else if(v==='lightning')p('M82 9 L34 83 70 77 54 150 127 65 91 72 108 9Z',t,b,2.5);
else if(v==='ice'){for(let j=0;j<6;j++){const a=j*Math.PI/3;diamond(p,80+Math.cos(a)*38,80+Math.sin(a)*38,14,25,b,t);}}
else if(v==='poison'){for(let j=0;j<9;j++)e(80+Math.cos(j)*34,80+Math.sin(j)*27,22,17,j%2?b:d,null);}
else if(v==='heal'){e(80,80,57,57,'#8ddba055',t,2);p('M66 37 H94 V66 H123 V94 H94 V123 H66 V94 H37 V66 H66Z',t,b,2);}
else if(v==='shield'){p('M80 13 L133 37 125 99 Q109 131 80 145 Q51 131 35 99 L27 37Z','#9ad7ed50',t,4);diamond(p,80,75,20,31,b,t);}
else if(v==='stun'){for(let j=0;j<5;j++){let x=80+Math.cos(j*1.257)*49,y=80+Math.sin(j*1.257)*27;p('M'+x+' '+(y-12)+' l4 8 10 2 -8 6 2 10 -8 -5 -8 5 2 -10 -8 -6 10 -2Z',t);}}
else{for(let j=0;j<3;j++)e(80,80,24+j*16,16+j*13,null,j%2?b:t,3);if(v==='void')e(80,80,28,21,d);else if(v==='calm')p('M24 80 Q52 60 80 80 T136 80',null,t,4);else diamond(p,80,80,17,28,b,t);}
c.restore();}
export function paint(c,r,f=0){const render={weapons:weapon,lighting,buildings:building,structures:structure,nature,biomes:tile,water:tile,containers:container,items,effects};if(!render[r.category])throw Error('Unknown asset category');render[r.category](c,r,f);}
