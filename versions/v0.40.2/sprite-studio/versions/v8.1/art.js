// Original CODEMARK papercraft illustrations. No third-party artwork embedded.
import {paperUnit} from './anime-units.js?v=8.1-style2';
export const palettes={blue:['#416d91','#7bb0c4','#244a65'],red:['#b95f52','#e5a078','#703c47'],green:['#55836a','#a5bd76','#345d57'],gold:['#bd8b4a','#e9c988','#78583d'],purple:['#76669e','#b4a2cb','#4c456b'],stone:['#78888c','#bccac3','#465b65']};
const ink='#252c3a',cream='#fff0d4',wood='#855d48',dark='#57404a',gold='#e1b96d',skin='#ecc19a';
const p=(d,f,s=ink,w=1.155)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const e=(x,y,rx,ry,f,s=ink,w=1.2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const rect=(x,y,w,h,f,r=2,s=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="1.2"/>';
const group=(s,t='')=>'<g transform="'+t+'">'+s+'</g>';
const edge=(d,col)=>p(d,col,'#fff1da',1);
const line=(d,c=ink,w=1.3)=>p(d,'none',c,w);
const arch=(x,y,w,h,f)=>p('M'+x+' '+(y+h)+' V'+(y+w/2)+' Q'+(x+w/2)+' '+(y-w*.15)+' '+(x+w)+' '+(y+w/2)+' V'+(y+h)+' Z',f);
const star=(x,y,r,f)=>p('M'+x+' '+(y-r)+' l'+(r*.22)+' '+(r*.78)+' '+(r*.78)+' '+(r*.22)+' -'+(r*.78)+' '+(r*.22)+' -'+(r*.22)+' '+(r*.78)+' -'+(r*.22)+' -'+(r*.78)+' -'+(r*.78)+' -'+(r*.22)+' '+(r*.78)+' -'+(r*.22)+' Z',f,'none');
function roof(x,y,w,h,a,b,c){let s=p('M'+(x-5)+' '+(y+h)+' L'+(x+w*.48)+' '+y+' L'+(x+w+5)+' '+(y+h)+' L'+(x+w-1)+' '+(y+h+5)+' H'+(x+1)+' Z',c);s+=edge('M'+x+' '+(y+h)+' L'+(x+w*.48)+' '+y+' L'+(x+w*.51)+' '+(y+6)+' L'+(x+w-1)+' '+(y+h)+' Z',a);for(let j=1;j<4;j++){let t=j/4,yy=y+h*t,xx=x+w*.48*(1-t);s+=line('M'+xx+' '+yy+' H'+(x+w*.48+w*.52*t),b,1.5);}return s;}
function house(k,a,b,c){let s='';const tall=k==='monastery',wide=['inn','barracks','archery'].includes(k),x=wide?23:33,w=wide?82:62,y=tall?54:62;
s+=p('M'+x+' '+y+' L'+(x+w)+' '+y+' L'+(x+w+15)+' '+(y-10)+' V104 L'+(x+w)+' 116 H'+x+' Z','#e6d5ad');
s+=p('M'+(x+w)+' '+y+' l15 -10 v52 l-15 12 Z','#b7a685');s+=rect(x,y,w,54,'#eadbb9',1);for(let j=0;j<3;j++)s+=line('M'+(x+5)+' '+(y+13+j*13)+' H'+(x+w-5),'#d1bd96',1);
s+=p('M'+(x-5)+' '+y+' L'+(x+w*.48)+' '+(y-35)+' L'+(x+w*.48+17)+' '+(y-45)+' L'+(x+w+20)+' '+(y-10)+' L'+(x+w+4)+' '+y+' Z',c);s+=roof(x,y-35,w,35,a,b,c);s+=rect(x+2,y+2,5,52,wood,1)+rect(x+w-7,y+2,5,52,wood,1)+arch(x+w*.4,y+24,w*.21,30,wood)+arch(x+10,y+12,12,15,'#8fb6bc')+arch(x+w-23,y+12,12,15,'#8fb6bc');s+=line('M'+(x+w*.5)+' '+(y+29)+' V'+(y+51),dark);
if(tall){s+=rect(52,19,25,39,'#e8d9b6')+roof(48,5,33,20,a,b,c)+arch(60,28,9,14,'#8fb6bc')+line('M64 5 V0 M60 2 H68',gold,2);}
if(k==='forge'||k==='house2')s+=rect(91,23,11,31,'#9b9c90')+rect(88,21,17,5,'#b1b3a4');
if(['inn','archery','barracks','house3'].includes(k)){s+=rect(x+15,y+1,w-30,12,c,2)+line('M'+(x+22)+' '+(y+7)+' H'+(x+w-22),gold,2);}
if(k==='archery'){s+=e(20,91,10,12,cream)+e(20,91,7,9,'#be6f54')+e(20,91,3,4,cream)+line('M20 103 V114',wood,3);}
return s;}
function tower(x,y,w,h,a,b,c){let s=p('M'+x+' '+(y+15)+' L'+(x+w)+' '+(y+15)+' V'+(y+h)+' Q'+(x+w/2)+' '+(y+h+9)+' '+x+' '+(y+h)+' Z','#d5cbb0');s+=p('M'+(x+w*.7)+' '+(y+15)+' H'+(x+w)+' V'+(y+h)+' L'+(x+w*.7)+' '+(y+h+4)+' Z','#a8a893');for(let i=0;i<3;i++)s+=line('M'+(x+3)+' '+(y+33+i*13)+' H'+(x+w-3),'#9f9d89',.9);s+=e(x+w/2,y+15,w*.58,12,c)+e(x+w/2,y+13,w*.45,8,wood);for(let i=0;i<4;i++)s+=rect(x-3+i*(w+3)/3,y+6,9,12,a,2);return s+arch(x+w*.36,y+h-25,w*.27,25,c);}
function building(k,a,b,c){if(k==='tower')return tower(39,17,50,89,a,b,c);if(k==='castle')return rect(35,54,58,55,'#d4c6a5')+rect(35,45,58,12,a)+[38,54,70,86].map(x=>rect(x,40,10,15,a)).join('')+arch(55,75,18,34,c)+tower(12,29,36,75,a,b,c)+tower(83,29,33,75,a,b,c)+line('M64 40 V12',wood,2)+p('M64 12 L83 18 L64 25 Z',b);return house(k,a,b,c);}
function unit(k,a,b,c,seed,t){if(k==='slime')return group(p('M27 95 Q12 75 37 52 Q43 20 64 28 Q84 28 93 55 Q119 76 100 97 Q64 110 27 95 Z',a)+p('M29 89 Q60 103 97 86 Q94 101 65 104 Q41 104 29 89 Z',c)+e(52,52,13,7,b,'none')+e(49,76,4,6,ink)+e(79,76,4,6,ink)+line('M58 83 Q64 88 70 83'), 'translate(0 '+(Math.sin(t)*2)+')');
if(k==='fox')return p('M82 88 Q118 91 114 50 Q95 56 85 73 Q78 70 70 77 Z',a)+p('M100 70 Q115 63 114 50 Q101 54 95 61 Z',cream)+e(66,86,29,16,a)+p('M23 54 L19 24 L45 43 Q58 37 72 43 L89 24 L86 57 Q94 82 60 91 Q25 91 23 54 Z',a)+p('M26 68 Q42 69 60 86 Q75 73 87 67 Q77 95 60 94 Q35 91 26 68 Z',cream)+e(41,64,3,5,ink)+e(76,64,3,5,ink)+e(59,79,4,3,ink)+rect(45,96,10,8,c)+rect(76,96,10,8,c);
if(k==='sheep')return [36,49,64,80,91].map((x,i)=>e(x,72+(i%2)*8,19,23,cream,'#bcb6a0')).join('')+rect(48,89,8,17,c)+rect(81,88,8,18,c)+e(31,78,16,19,c)+e(18,69,10,5,c)+e(37,75,3,4,ink)+e(36,74,1,1,'white','none');
const fem=seed===6||seed===7||seed===8,step=Math.sin(t)*3;let s=p('M39 56 Q24 77 28 105 L96 105 Q100 75 88 56 Z',c)+rect(45+step,88,15,24,c,4)+rect(69-step,88,15,24,c,4)+rect(42+step,104,19,10,dark,3)+rect(68-step,104,19,10,dark,3)+p('M44 55 Q64 49 84 55 L93 83 L82 101 H46 L35 83 Z',a)+p('M46 58 L64 73 L83 58 L80 69 L64 83 L48 69 Z',b)+rect(44,85,40,6,dark,2)+rect(59,83,10,10,gold,2)+p('M43 57 Q29 57 29 72 L34 86 L43 82 L40 73 Z',b)+p('M84 57 Q98 57 100 71 L93 86 L84 81 L88 71 Z',b)+e(38,85,7,7,skin)+e(92,85,7,7,skin);
if(fem)s+=p('M43 20 Q64 5 85 20 L91 58 L79 63 L76 30 L48 32 L46 63 L35 59 Z',dark);s+=e(64,37,23,24,skin)+p('M41 35 Q35 15 53 11 Q74 3 88 23 L86 35 L77 25 L65 33 L55 25 L46 36 Z',fem?'#82513d':dark);
if(['warrior','lancer','archer'].includes(k))s+=p('M39 27 Q40 7 64 6 Q87 7 89 27 L83 32 H45 Z',c)+p('M44 24 Q52 10 64 10 Q78 10 84 24 Z',a)+rect(43,25,42,5,b,2);
s+=e(54,39,3,4,ink)+e(74,39,3,4,ink)+e(53,38,1,1,'white','none')+e(73,38,1,1,'white','none')+line('M60 48 Q64 51 68 48','#985d58',1.6);
if(k==='warrior')s+=group(item('shield',a,b,c),'translate(8 58) scale(.46)')+group(item('sword',a,b,c),'translate(78 39) scale(.43)');
if(k==='lancer')s+=line('M93 96 L112 12',wood,4)+p('M112 3 L119 24 L108 20 L105 27 Z',b);
if(k==='archer')s+=line('M96 49 Q122 75 96 100',wood,5)+line('M96 49 V100',cream);
if(k==='monk')s+=line('M91 103 L100 46',wood,4)+e(101,42,7,7,gold);
if(k==='pawn')s+=group(item(seed===9?'hammer':'pick',a,b,c),'translate(77 50) scale(.42)');
return s;}
function terrain(k,a,b,c,t){if(['water','shore','grass','sand'].includes(k)){const water=k==='water'||k==='shore';let s=rect(0,0,128,128,water?a:k==='sand'?'#dfc38a':a,0,'none');if(water){for(let i=0;i<5;i++)s+=line('M0 '+(18+i*21)+' Q32 '+(10+i*21+Math.sin(t+i)*4)+' 64 '+(18+i*21)+' T128 '+(18+i*21),b,2);if(k==='shore')s+=p('M0 0 H27 Q52 28 30 52 T35 100 L22 128 H0 Z','#e2c795','none')+line('M27 0 Q52 28 30 52 T35 100 L22 128',cream,4);}else for(let i=0;i<13;i++){let x=10+(i*37)%108,y=15+(i*53)%99;s+=k==='sand'?line('M'+x+' '+y+' q5 -2 10 0',c,.8):line('M'+x+' '+y+' l3 -6 3 6',b,2);}return s;}
if(k==='bridge')return p('M8 62 Q64 22 120 62 V89 Q64 55 8 89 Z',dark)+p('M8 55 Q64 15 120 55 V76 Q64 43 8 76 Z',wood)+Array.from({length:9},(_,i)=>line('M'+(12+i*13)+' '+(54-Math.sin(i*Math.PI/8)*22)+' v22','#d4af7d',2)).join('')+line('M8 43 Q64 4 120 43 M8 74 Q64 35 120 74',dark,4)+[12,40,88,116].map((x,i)=>rect(x, i===0||i===3?40:25,5,34,wood)).join('');
if(k==='pine'||k==='oak'||k==='palm'||k==='stump'){let s=p('M53 106 L56 39 H72 L76 106 Q64 113 53 106 Z',wood)+line('M63 54 V103','#c39a6b',2);if(k==='stump')return rect(44,73,40,35,wood)+e(64,73,20,9,'#e0ba80')+e(64,73,12,5,'none',dark);if(k==='pine'){for(let j=2;j>=0;j--)s+=p('M64 '+(7+j*22)+' Q'+(73+j*4)+' '+(25+j*22)+' '+(94+j*7)+' '+(52+j*18)+' Q64 '+(65+j*18)+' '+(34-j*7)+' '+(52+j*18)+' Q52 '+(24+j*22)+' 64 '+(7+j*22)+' Z',j===0?b:a,c,1.8);return s;}if(k==='palm'){for(let j=0;j<7;j++){const angle=j*52-90;s+=group(p('M64 35 Q90 7 114 29 Q87 25 69 43 Z',j%2?a:b,c),'rotate('+angle+' 64 38)');}return s+e(61,44,5,6,dark)+e(70,44,5,6,dark);}return s+e(43,53,25,24,c)+e(82,49,28,27,a)+e(62,31,30,25,b)+e(60,56,27,24,a);}
if(k==='bush')return e(37,85,24,18,c)+e(87,83,24,21,c)+e(64,66,31,27,a)+e(42,69,20,18,b)+[34,58,80,93].map((x,i)=>e(x,73+i%2*12,4,4,'#bd5f61')).join('');
let s=p('M18 90 L27 51 L57 31 L90 39 L112 81 L89 105 L39 105 Z',c)+p('M18 90 L27 51 L57 31 L61 69 L39 105 Z',a)+edge('M27 51 L57 31 L90 39 L61 69 Z',b)+p('M61 69 L90 39 L112 81 L89 105 Z',a);if(k==='goldrock')s+=[38,65,90].map((x,i)=>p('M'+x+' '+(65+i*7)+' l8 -10 10 8 -6 13 -12 1 Z',gold,'#f7db86')).join('');return s;}
function item(k,a,b,c){switch(k){
case 'sword':return group(p('M59 13 L70 3 L78 16 L73 78 H58 Z','#c8d8da')+p('M70 3 L70 76 H58 L59 13 Z','#eef3e6')+rect(44,73,44,8,gold)+rect(60,81,12,28,wood)+line('M61 88 L71 85 M61 96 L71 93 M61 104 L71 101',cream,2)+e(66,112,8,5,gold),'rotate(32 64 64)');
case 'shield':return p('M24 29 Q64 6 104 29 V64 Q100 94 64 115 Q28 94 24 64 Z',gold)+p('M32 34 Q64 16 96 34 V64 Q91 89 64 105 Q37 89 32 64 Z',a)+p('M64 38 L72 53 L89 56 L77 67 L79 84 L64 76 L49 84 L51 67 L39 56 L56 53 Z',b)+line('M64 22 V35',cream,2);
case 'bow':return line('M35 11 Q125 58 35 117',wood,8)+line('M35 11 V117',cream,1.8)+line('M18 64 H108',c,3)+p('M108 58 L119 64 L108 70 Z',b);
case 'hammer':case 'pick':case 'axe':return group(line('M64 110 V35',wood,10)+line('M62 102 V48','#c69b6b',2)+(k==='hammer'?rect(34,21,60,28,a,5)+rect(36,25,56,8,b):k==='pick'?p('M18 37 Q64 4 109 37 L91 30 L66 27 L44 30 Z',b):p('M58 23 Q80 9 104 18 L109 45 Q82 59 58 39 Z',b))+rect(57,38,14,8,gold),'rotate(26 64 64)');
case 'chest':return p('M18 52 L34 27 H94 L111 52 V99 L95 111 H18 Z',wood)+rect(18,53,77,58,'#b18154')+p('M18 53 Q21 25 43 25 H79 Q96 26 95 53 Z','#d1a06c')+p('M95 53 L111 41 V99 L95 111 Z',dark)+[29,78].map(x=>rect(x,31,8,80,gold,2)).join('')+rect(50,61,20,21,gold)+e(60,70,3,4,dark);
case 'potion':return rect(55,13,18,22,'#a8c5ca')+rect(51,10,26,9,wood)+p('M55 32 V45 Q24 57 28 88 Q31 115 64 115 Q97 115 100 88 Q104 57 73 45 V32 Z','#d6e4df')+p('M34 73 Q64 59 94 73 V88 Q90 109 64 109 Q38 109 34 88 Z',a)+e(45,62,5,11,'white','none')+star(78,82,8,b);
case 'coin':return [0,1,2,3].map((x)=>e(37+x*13,88-x*6,21,10,gold,dark)).join('')+e(63,43,29,32,gold)+e(63,43,22,25,'#e8c773',dark)+star(63,43,15,'#fff0b1');
case 'wood':return [0,1,2].map(i=>p('M22 '+(83-i*19)+' L76 '+(58-i*19)+' L105 '+(73-i*19)+' L52 '+(100-i*19)+' Z',wood)+e(39,91-i*19,18,13,'#d2a876')+e(39,91-i*19,11,7,'none',dark)).join('');
case 'banner':return line('M24 110 V13',wood,5)+line('M18 19 H108',gold,5)+p('M34 23 H99 V98 L66 83 L34 98 Z',a)+p('M40 29 H93 V86 L66 73 L40 86 Z',c)+star(66,53,15,b);
case 'lantern':return rect(55,66,18,48,c)+rect(40,109,48,6,c)+p('M38 23 L64 7 L90 23 Z',a)+rect(40,25,48,46,c)+rect(46,31,36,33,'#f7d78a')+p('M55 60 Q49 50 63 35 Q78 50 72 60 Z','#fff1ac','none')+line('M64 31 V64',gold,2);
}return '';}
function effect(k,a,b,c,t){const pulse=1+Math.sin(t)*.09;let s='';if(k==='fire'){s=p('M25 99 Q10 70 45 48 Q37 30 58 8 Q65 40 82 46 Q101 34 102 62 Q120 100 64 112 Z',a)+p('M43 101 Q31 85 60 52 Q62 75 77 68 Q95 96 64 107 Z',b)+p('M53 101 Q47 89 65 78 Q79 94 64 107 Z',cream);}else if(k==='dust'||k==='smoke'){for(let i=0;i<7;i++){const angle=i*2.4;s+=e(64+Math.cos(angle)*(13+i*3),70+Math.sin(angle)*(12+i*2)-Math.sin(t)*4,13+i%3*5,10+i%3*4,i%2?a:b,'none');}}else if(k==='splash'||k==='foam'){s=e(64,91,45,13,b,'none')+p('M18 87 Q35 63 41 38 Q52 64 61 81 Q75 61 85 27 Q98 60 110 87 Q64 112 18 87 Z',a)+line('M23 87 Q64 104 105 87',cream,4);for(let i=0;i<4;i++)s+=e(27+i*25,36+(i%2)*9-Math.sin(t+i)*4,4,7,b,'none');}else{if(k==='magic')s+=e(64,64,43,43,'none',b,3)+e(64,64,33,33,'none',a,2);s+=star(64,64,40,a)+star(64,64,23,b)+star(64,64,12,cream);for(let i=0;i<5;i++){let angle=i*1.256+t*.25;s+=star(64+Math.cos(angle)*49,64+Math.sin(angle)*49,4,b);}}return group(s,'translate(64 64) scale('+pulse+') translate(-64 -64)');}

// Shared V6-inspired selective cel highlights and hand-placed material cuts.
function polish(r,a,b,c,t){const k=r.kind;let s='';
if(r.family==='Buildings'){
 if(k==='castle'||k==='tower'){const towers=k==='castle'?[[12,29,36,75],[83,29,33,75]]:[[39,17,50,89]];for(const [x,y,w,h] of towers){for(let row=0;row<3;row++){let yy=y+39+row*13; if(yy<y+h-26)s+=line('M'+(x+4)+' '+yy+' h'+(w*.46),'#f4e8cf',1.1);for(let col=0;col<2;col++){let xx=x+8+col*13+(row%2)*5;if(xx<x+w*.7&&yy<y+h-26)s+=line('M'+xx+' '+(yy-6)+' v6','#9f9b8e',.85);}}s+=arch(x+w*.43,y+27,w*.13,12,c)+line('M'+(x+4)+' '+(y+20)+' V'+(y+h-8),'#f2e6ca',1.4);}}
 else{const wide=['inn','barracks','archery'].includes(k),x=wide?23:33,w=wide?82:62,y=k==='monastery'?54:62;for(let j=0;j<3;j++){const yy=y-27+j*8;let left=x+w*.48*(1-(yy-(y-35))/35);let right=x+w*.48+w*.52*((yy-(y-35))/35);for(let xx=left+6;xx<right-5;xx+=10)s+=line('M'+xx+' '+yy+' l4 5',c,.85);}s+=line('M'+(x+4)+' '+(y-2)+' L'+(x+w*.48)+' '+(y-33),cream,1.4);for(const xx of [x+10,x+w-23])s+=line('M'+(xx+6)+' '+(y+16)+' v11 M'+(xx+2)+' '+(y+22)+' h8',ink,.8);s+=line('M'+(x+w*.43)+' '+(y+39)+' v11','#c79a73',1.3);if(k==='inn')s+=p('M'+(x+w-8)+' '+(y+30)+' l10 2 v17 l-10 -2 Z',a)+line('M'+(x+w-5)+' '+(y+35)+' l5 1',gold,1.5);}}
if(r.family==='Terrain & Nature'){if(k==='oak'||k==='bush'){const spots=k==='oak'?[[43,49],[61,25],[80,45],[59,56]]:[[40,68],[65,51],[85,70]];for(const [x,y] of spots)s+=p('M'+(x-10)+' '+y+' q9 -11 20 -4 q-11 -1 -20 7Z',cream,'none')+line('M'+(x-8)+' '+(y+9)+' q7 -5 12 1',c,1.15);}
if(k==='pine')for(let i=0;i<3;i++)s+=p('M64 '+(13+i*22)+' q-9 20 -23 34 q15 -7 23 -18Z',b,'none');
if(k==='palm')for(let i=0;i<7;i++)s+=group(line('M69 36 Q88 21 107 28',cream,1.1),'rotate('+(i*52-90)+' 64 38)');
if(k==='rock'||k==='goldrock')s+=line('M28 53 L40 62 37 75 M62 70 L74 81 71 91 M90 41 L96 57',c,1.4)+line('M30 49 L57 34 83 39',cream,1.3);
if(k==='stump')s+=line('M50 83 l2 19 M68 84 l-1 18 M77 84 v14',dark,1.4);
if(k==='bridge')for(let x=18;x<114;x+=16)s+=e(x,65-Math.sin((x-8)/112*Math.PI)*21,1.2,1.2,cream,'none');
if(k==='water'||k==='shore')for(let i=0;i<6;i++){const x=38+(i*23)%74,y=16+i*17;s+=line('M'+x+' '+y+' q7 -2 13 0',cream,1);}
}
if(r.family==='Items & UI'){
 if(k==='shield')s+=p('M34 35 Q64 19 91 35 L86 38 Q64 27 39 40Z',cream,'none')+[ [33,46],[95,46],[64,100] ].map(([x,y])=>e(x,y,2,2,gold,ink,.75)).join('');
 if(k==='chest'){for(const y of [84,96])s+=line('M39 '+y+' H74',dark,1);s+=line('M22 56 H90',cream,1.6)+[34,82].map(x=>e(x,98,2,2,cream,ink,.7)).join('');}
 if(k==='potion')s+=p('M43 49 Q36 57 38 70 Q43 59 50 56Z','#fff9ed','none')+e(82,94,4,5,b,'none');
 if(k==='lantern')s+=line('M48 33 V61 M47 29 H81',cream,1.4)+p('M57 58 Q55 50 64 43 Q69 52 67 58Z','#fff9ed','none');
 if(k==='coin')s+=line('M43 36 Q45 19 62 17',cream,1.7);
 if(k==='wood')for(let i=0;i<3;i++)s+=line('M53 '+(85-i*19)+' l35 -17','#c69a73',1.2);
 if(k==='banner')s+=line('M38 30 V85 M92 30 V82',gold,1.25);
}
if(k==='fox')s+=p('M25 31 L31 49 39 44Z M82 31 L78 49 70 44Z','#e5b18b','none')+p('M33 55 Q41 48 52 51 Q41 52 36 59Z M67 51 Q78 48 84 55 L80 58 Q74 52 67 51Z',b,'none')+e(40,62,1.2,1.5,'#fff','none')+e(75,62,1.2,1.5,'#fff','none');
if(k==='sheep')s+=line('M41 58 q6 -6 12 0 M57 52 q7 -6 13 0 M77 59 q7 -5 12 2','#fff9ed',2);
return s;}

export function svg(r,phase=0){const [a,b,c]=palettes[r.palette]||palettes.blue,k=r.kind,t=phase*Math.PI/4;let body=r.family==='Units'?(['fox','sheep'].includes(k)?unit(k,a,b,c,r.seed,t):paperUnit(r,[a,b,c],phase)):r.family==='Buildings'?building(k,a,b,c):r.family==='Terrain & Nature'?terrain(k,a,b,c,t):r.family==='Items & UI'?item(k,a,b,c):effect(k,a,b,c,t);body+=polish(r,a,b,c,t);const tile=['grass','sand','water','shore'].includes(k);return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="512" height="512"><defs><filter id="paper" x="-15%" y="-15%" width="130%" height="135%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="1.15" result="outline"/><feFlood flood-color="#faf8f5" result="paperColor"/><feComposite in="paperColor" in2="outline" operator="in" result="rim"/><feDropShadow in="rim" dx="0" dy="1.1" stdDeviation=".55" flood-color="#252c3a" flood-opacity=".18" result="back"/><feMerge><feMergeNode in="back"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+ (tile?body:'<g filter="url(#paper)">'+body+'</g>')+'</svg>';}
