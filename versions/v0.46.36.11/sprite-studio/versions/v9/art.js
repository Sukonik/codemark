// Original high-resolution, flat cel anime cutouts; all physical elements share body attachment points.
import {maturity} from './lore.js';
import {drawFauna} from './fauna.js';
import {getCostume} from './costumes.js';
const I='#252c3a',G='#e1b96d',M='#b7cad8',W='#855d48';
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
function pen(c,ink=I){const p=(d,fill,edge=ink,w=1.7)=>{const s=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(s);}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke(s);}};const e=(x,y,rx,ry,fill,edge=ink,w=1.7)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}};return {p,e};}
const hair={
swept:'M-16 1 Q-22 -14 -12 -23 Q0 -30 16 -20 Q25 -13 18 2 L13 -7 8 -14 Q-2 -4 -13 -5Z',
spiky:'M-17 2 L-22 -11 -14 -10 -16 -23 -5 -17 1 -29 7 -18 20 -25 17 -13 25 -12 18 3 11 -9 4 -4 -2 -13 -10 -5Z',
bob:'M-17 11 Q-24 -7 -16 -19 Q0 -29 15 -22 Q25 -15 21 8 L17 16 11 12 14 -8 5 -12 -2 -5 -9 -10 -14 3 -13 14Z',
long:'M-18 5 Q-22 -12 -14 -22 Q1 -30 17 -20 Q23 -12 19 8 L13 16 12 -8 5 -14 -3 -7 -9 -13 -14 4Z',
braid:'M-17 4 Q-24 -11 -13 -22 Q3 -30 17 -19 Q22 -10 18 3 L12 -9 4 -15 -5 -8 -13 -5Z',
ponytail:'M-17 4 Q-21 -13 -11 -22 Q3 -28 16 -19 L20 -7 15 5 11 -9 3 -14 -6 -6 -13 -3Z',
bowl:'M-19 6 Q-24 -13 -12 -24 Q0 -31 14 -24 Q25 -14 19 6 L14 4 L14 -6 Q0 -3 -14 -6 L-14 4Z',
buns:'M-17 4 Q-22 -13 -12 -22 Q0 -28 12 -22 Q22 -13 17 4 L12 -6 Q0 -10 -12 -6Z',
spikytail:'M-17 2 L-22 -11 -14 -10 -16 -23 -5 -17 1 -29 7 -18 20 -25 17 -13 25 -12 18 3 11 -9 4 -4 -2 -13 -10 -5Z',
longpart:'M-19 14 Q-24 -10 -13 -22 Q0 -31 13 -22 Q24 -10 19 14 L14 21 L13.4 -2 Q8 -11 0 -15 Q-8 -11 -13.4 -2 L-14 21Z',
sidetails:'M-17 3 Q-22 -13 -12 -22 Q0 -28 12 -22 Q22 -13 17 3 L12 -6 Q0 -10 -12 -6Z',
leftponytail:'M-17 3 Q-22 -13 -12 -22 Q0 -29 12 -22 Q22 -13 17 3 L13.6 -7 Q7 -13 0 -16 Q-7 -13 -13.6 -7Z',
twinlow:'M-17 3 Q-22 -13 -12 -22 Q0 -29 12 -22 Q22 -13 17 3 L13.6 -7 Q7 -13 0 -17 Q-7 -13 -13.6 -7Z',
sideponytail:'M-17 3 Q-22 -13 -12 -22 Q0 -29 12 -22 Q22 -13 17 3 L13.6 -7 Q7 -13 0 -16 Q-7 -13 -13.6 -7Z',
quadtails:'M-17 4 Q-22 -13 -12 -22 Q0 -29 14 -21 Q23 -13 18 4 L13 -6 Q6 -10 -2 -14 Q-9 -8 -13 -3Z',
raisedtail:'M-16 1 Q-22 -14 -12 -23 Q0 -30 16 -20 Q25 -13 18 2 L13 -7 8 -14 Q-2 -4 -13 -5Z',
buzz:'M-17 -4 Q-20 -16 -10 -22 Q3 -26 15 -20 L19 -5 10 -10 -9 -10Z',
waves:'M-18 9 Q-26 0 -21 -9 Q-24 -20 -13 -22 Q-8 -30 3 -26 Q17 -31 20 -19 Q28 -11 22 2 L20 15 13 12 15 -7 6 -12 -1 -5 -9 -12 -14 1Z'};
function held(c,prop,col,r){const {p,e}=pen(c); // Local origin is the exact grasp point. Hand overlays the handle.
if(prop==='none')return;
if(prop==='kunai'){p('M-1.6 9 H1.6 V-1 H-1.6Z',W);e(0,11,3.4,3.4,null,M,1.4);p('M-4.4 -1 H4.4 L0 -23Z',M);p('M0 -3 V-18',null,'#f4f4f8',.8);return;}
if(['sword','dagger','spear'].includes(prop)){const n=prop==='dagger'?18:prop==='spear'?39:30;p('M-2 7 H2 V-4 H-2Z',W);p('M-6 -5 H6 V-2 H-6Z',G);p('M-3 -5 L-3 -'+n+' 0 -'+(n+6)+' 3 -'+n+' 3 -5Z',M);p('M0 -'+(n+3)+' V-6',null,'#f5f0e2',1);}
else if(['staff','axe','hammer'].includes(prop)){const PC=(r&&/^#[0-9a-f]{6}$/i.test(r.propColor||''))?r.propColor:null;p('M-2 13 H2 V-32 H-2Z',PC||W);if(PC&&prop==='staff')p('M-1 -4 H1 M-1 -11 H1 M-1 -18 H1 M-1 -25 H1',null,'#d8ecff',1.1);if(prop==='staff')p('M0 -42 L8 -33 0 -24 -8 -33Z',col);else p(prop==='axe'?'M-3 -34 Q12 -42 18 -29 L10 -17 -3 -24Z':'M-11 -37 H12 V-25 H-11Z',M);}
else if(prop==='bow'){p('M-1 -24 Q23 0 -1 25',null,(r&&/^#[0-9a-f]{6}$/i.test(r.propColor||''))?r.propColor:W,4);p('M-1 -24 L-1 25',null,'#ede5d0',1.3);}
else if(prop==='shield'){p('M-11 -13 Q0 -18 11 -13 L10 3 Q4 11 0 14 L-10 3Z',col);p('M0 -10 L5 0 0 8 -5 0Z',G);}
else if(prop==='estoc'){p('M-2 7 H2 V-3 H-2Z',W);p('M-7 -4 Q0 -9 7 -4 L5 -1 Q0 -4 -5 -1Z',G);p('M-1.2 -4 L-1 -40 0 -45 1 -40 1.2 -4Z',M);p('M0 -42 V-6',null,'#f5f0e2',.8);}
else if(prop==='wand'){const PC=(r&&/^#[0-9a-f]{6}$/i.test(r.propColor||''))?r.propColor:null;p('M-1.6 9 H1.6 V-18 H-1.6Z',PC||W);if(PC)p('M-1 4 H1 M-1 -3 H1 M-1 -10 H1',null,'#d8ecff',1);p('M0 -27 L4 -20 0 -14 -4 -20Z',col);e(0,-20,1.4,1.4,'#fff',null);p('M-1.8 -2 H1.8',null,G,1.6);}
else if(prop==='herb'){p('M0 9 V-18',null,'#466d51',3);p('M0 -6 Q-15 -22 -13 -7 L0 0 M0 -9 Q15 -24 13 -9 L0 -2',col);}
else if(prop==='lute'){e(0,6,10,13,W);e(0,5,3.5,4,I);p('M-2 2 H2 V-25 H-2Z',W);}
else if(prop==='fish'){p('M-4 -7 Q10 -15 15 -4 L23 -11 V6 L15 0 Q4 10 -4 2Z',col);e(0,-3,1.3,1.3,I);}
else if(prop==='key'){e(0,0,5,5,null,G,3);p('M-2 4 H2 V17 H8 V20 H-2Z',G);}
else if(prop==='tankard'){p('M-7 -10 H8 V10 H-7Z',W);e(0,-10,7,2,'#fff0cf');p('M8 -7 Q18 -7 14 3 L8 4',null,G,2.5);}
else if(prop==='scroll'||prop==='book'){p('M-8 -12 H9 V11 H-8Z',prop==='scroll'?'#e7d2a6':col);p('M-5 -9 H5 M-5 -5 H5 M-5 -1 H3',null,W,1.3);}
else{p('M-8 -7 Q0 -10 8 -7 L10 9 Q0 14 -10 9Z',W);p('M-7 -6 H7 V0 H-7Z',col);}
}
export function drawPerson(c,r,a,f,n){
 const {p,e}=pen(c),base=r.primary,t=r.accent,k=r.skin,age=maturity(r.species,r.age),old=age>=4,elder=age===5,fe=r.gender==='female',ma=r.gender==='male',dwarf=r.species==='dwarf',elf=r.species==='elf',beast=!['human','elf','dwarf','spirit'].includes(r.species),cat=['catfolk','tigerfolk','lion'].includes(r.species),dog=['dogfolk','wolffolk'].includes(r.species),mask=['raccoonfolk','tanukifolk'].includes(r.species),bird=r.species==='avian';
 const h=old?mix(r.hair,'#d8d3cb',elder?.68:.38):r.hair,hs=mix(h,'#e9d4bb',.28),s=mix(base,'#263042',.38),hi=mix(base,'#fff0d4',.27),ks=mix(k,'#b56158',.25),fur=cat?(r.species==='tigerfolk'?'#ca8548':r.hair):mask?'#927e70':bird?'#b8a18a':dog?(/^#[0-9a-f]{6}$/i.test(r.fur||'')?r.fur:r.hair):'#b49b7d',cream=mix(fur,'#fff1d8',.65);
 const phase=2*Math.PI*f/n,step=a==='walk'?Math.sin(phase)*.16:0,hit=a==='action'?Math.sin(Math.PI*f/Math.max(1,n-1))*.56:0,bob=a==='idle'?Math.sin(phase)*.7:0,flow=Math.sin(phase)*2+hit*5,ratio=Number(r.preset.head_to_body_ratio.split(':')[1])||4,hsz=ratio<=3?1.03:ratio===4?.94:ratio===5?.86:ratio===6?.80:.75;
 const wide=(r.body==='broad'?4:r.body==='athletic'?2:r.body==='lean'?-2:0)+(ma?4:fe?-3:0)+(dwarf?4:0),shoulder=17+wide,waist=fe?9:14,hip=fe?19:13,hy=31+(dwarf?9:0)+(elder?3:0),neck=hy+14*hsz,top=neck+2,wy=79,foot=143,lean=r.pose==='forward lean'?4:r.pose==='watchful'?-2:fe?2.3:1.0;
 c.save();c.translate(80,bob);if(dwarf){c.translate(0,143*.12);c.scale(1.04,.88);} // Scale about grounded foot.
 const long=['long','braid','ponytail','waves','longpart'].includes(r.hairstyle);
 const CO=getCostume(r),X={c,p,e,k,ks,base,t,s,hi,h,hs,mix,I,G,M,W,shoulder,waist,hip,top,neck,lean,flow,step,hit,wy,fe,hy,hsz,r};
 // Tails originate inside the hip silhouette, never in space.
 if(beast&&!bird){p('M12 86 Q32 89 40 73 Q49 61 49 '+(51+flow)+' Q58 65 53 81 Q43 103 13 98Z',fur);if(mask||r.species==='tigerfolk')for(let j=0;j<3;j++)p('M'+(40+j*4)+' '+(77-j*8)+' l8 4 -3 5 -8 -4Z',mix(fur,I,.55),null);}
 if(long)p('M-17 '+(hy-16)+' Q-25 '+hy+' -18 '+(neck+32)+' Q-3 '+(neck+27)+' 0 '+(neck+18)+' Q10 '+(neck+33)+' '+(21+flow)+' '+(neck+29)+' Q25 '+hy+' 17 '+(hy-16)+'Z',h);
 if(r.flow==='cape'||r.outfit==='robe'||r.flow==='coat hem')p('M-15 '+top+' Q-25 71 '+(-24+flow)+' 124 L-8 119 3 127 '+(25+flow)+' 119 Q19 68 15 '+top+'Z',s);
 if(CO&&CO.back)CO.back(X);
 // Back leg / front leg. Each rotates from hip and overlaps the boot.
 for(const side of [-1,1]){c.save();c.translate(side*hip*.47+lean,wy+5);c.rotate(side*(step+.025)+(elder?.05:0));p('M-7 -5 H7 L8 25 5 43 -6 43 -8 24Z',side===1?base:s);p('M-7 37 H6 L7 49 Q15 51 12 56 H-9 Q-12 54 -8 47Z',I);p('M-6 41 H5',null,M,1.4);if(CO&&CO.leg)CO.leg(X,side);c.restore();}
 if(fe&&!beast&&['tunic','apron','leather','coat'].includes(r.outfit)){p('M-'+(waist+1)+' 74 Q'+(-hip-6)+' 92 '+(-hip-9)+' 112 Q0 119 '+(hip+9+flow*.3)+' 112 Q'+(hip+6)+' 92 '+(waist+1)+' 74Z',base);p('M'+(-hip-9)+' 108 Q0 115 '+(hip+9+flow*.3)+' 108',null,t,2);}
 if(CO&&CO.skirt)CO.skirt(X);
 // Back arm connected to shoulder.
 const BA=rot=>{c.save();c.translate(-shoulder+2,top+4);c.rotate(rot);c.scale(r.slimArms?.74:1,1);p('M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z',s);if(CO&&CO.arm)CO.arm(X,-1);e(-3,27,4.6,5,beast?fur:k);c.restore();},HF=!!r.handsForward;if(!HF)BA(-.12-step);
 // Neck under collar; head overlaps neck.
 {const nk=ma?7:fe?4:5;p('M-'+nk+' '+(neck-6)+' H'+nk+' V'+(neck+6)+' H-'+nk+'Z',beast?fur:ks);}
 // Torso tapered according to presentation, curved waist and coat hem.
 p('M-'+shoulder+' '+(top+2)+' Q-13 '+(top-3)+' -6 '+top+' L6 '+top+' Q13 '+(top-3)+' '+shoulder+' '+(top+2)+' L'+(waist+lean)+' 73 Q'+(hip+lean)+' 84 '+(hip+lean)+' 99 Q2 103 '+(-hip+lean)+' 99 Q'+(-hip+lean)+' 87 '+(-waist+lean)+' 73Z',base);
 p('M'+(shoulder-3)+' '+(top+5)+' L'+(waist+lean)+' 73 '+(hip+lean)+' 99 4 101 3 74 Q9 61 7 '+(top+8)+'Z',(CO&&CO.shade)||s,null);
 p('M-13 '+(top+1)+' Q0 '+(top+10)+' 13 '+(top+1)+' L9 '+(top+10)+' -1 '+(top+14)+' -10 '+(top+10)+'Z',hi,null);
 if(CO&&CO.torso)CO.torso(X);
 if(r.etch==='runes'){const RS='#f2f6ff',GL='#9fc0ff';for(const [col,w] of [[GL,3.1],[RS,1.7]]){p('M0 '+(top+12)+' V72',null,col,w);p('M-10 '+(top+16)+' l7 5 -7 5 M10 '+(top+16)+' l-7 5 7 5',null,col,w);p('M-9 '+(top+30)+' l9 -6 9 6 -9 6Z',null,col,w);p('M-10 '+(top+43)+' l10 7 10 -7',null,col,w);p('M-12 '+(top+55)+' h8 M12 '+(top+55)+' h-8 M0 '+(top+52)+' v6',null,col,w);p('M-'+(shoulder-2)+' '+(top+8)+' q4 -7 10 -4 M'+(shoulder-2)+' '+(top+8)+' q-4 -7 -10 -4',null,col,w);}e(0,top+30,1.6,1.6,'#ffffff');}   // v0.46.27: Yu Ashmark's permanently engraved silver runes (a soft blue glow under bright silver)
 if(r.outfit==='armor'){p('M-11 '+(top+5)+' L0 '+(top+10)+' 11 '+(top+5)+' 9 68 0 74 -9 68Z',M);p('M-8 '+(top+8)+' L0 '+(top+13)+' 8 '+(top+8)+' 6 66 0 69 -6 66Z',hi);for(const side of [-1,1]){c.save();c.translate(side*shoulder,top+3);const scale=r.asymmetry===(side<0?'left pauldron':'right pauldron')?1.15:1;c.scale(scale,scale);p('M-8 -4 Q0 -9 8 -4 L10 5 2 10 -8 6Z',M);p('M-6 -3 Q0 -6 6 -3',null,'#faf4e4',1.5);c.restore();}}
 else if(r.outfit==='robe'){p('M-8 '+top+' L0 '+(top+8)+' 8 '+top+' 5 86 0 97 -5 86Z',t);p('M-11 92 L-14 97 M11 92 L14 97',null,G,1.7);}
 else if(r.outfit==='coat'){p('M-12 '+top+' L-3 '+(top+9)+' -7 '+(top+14)+' -2 95 -12 95Z',t);p('M12 '+top+' L3 '+(top+9)+' 7 '+(top+14)+' 2 95 12 95Z',t);for(let y=top+12;y<76;y+=6)e(0,y,1.2,1.2,G,null);}
 else if(r.outfit==='apron'){p('M-9 '+(top+6)+' H9 L13 97 H-13Z',W);p('M-8 '+top+' V'+(top+7)+' M8 '+top+' V'+(top+7),null,G,1.7);p('M-6 85 H6 V92 H-6Z',s);}
 else if(r.outfit==='leather'||r.asymmetry==='cross-body strap'){p('M-12 '+top+' L12 75 8 79 -15 '+(top+4)+'Z',W);}
 p('M-'+(waist+1)+' 75 Q0 78 '+(waist+1)+' 75 V82 Q0 85 -'+(waist+1)+' 82Z',I);p('M-3 77 H3 V82 H-3Z',G);
 if(CO&&CO.belt)CO.belt(X);
 if((r.flow==='sash'||r.flow==='ribbon')&&!(CO&&CO.noSash))p('M8 80 Q17 83 '+(25+flow)+' 96 L'+(17+flow)+' 105 8 94Z',t);
 if(r.asymmetry==='slung pouch')p('M-15 79 Q-20 80 -20 90 Q-15 97 -7 90 L-8 80Z',W);
 if(r.asymmetry==='off-center brooch')e(-9,top+5,2.6,2.6,G);
 // Hair, face, ears and facial expressions anchored to same head pivot.
 c.save();c.translate(lean*.35,hy);c.rotate(r.pose==='watchful'?-.055:r.pose==='forward lean'?.075:.02);c.scale(hsz,hsz);
 if(beast){
 if(cat||dog||mask){p(cat?'M-17 -6 L-23 -28 -7 -19 -4 -8Z':dog?'M-16 -12 Q-29 -22 -26 0 L-19 8 -9 -8Z':'M-17 -8 Q-27 -27 -12 -23 L-7 -12Z',fur);p(cat?'M17 -6 L23 -28 7 -19 4 -8Z':dog?'M16 -12 Q29 -22 26 0 L19 8 9 -8Z':'M17 -8 Q27 -27 12 -23 L7 -12Z',fur);if(cat){p('M-19 -20 L-10 -16 -16 -10Z',cream,null);p('M19 -20 L10 -16 16 -10Z',cream,null);}}
 else if(bird){p('M-17 -6 L-24 -21 -10 -16 0 -26 11 -16 25 -21 17 -3Z',fur);}
 p('M-17 -14 Q0 -24 17 -14 Q24 -4 18 10 Q9 23 0 22 Q-12 23 -19 10 Q-24 -3 -17 -14Z',fur);
 if(dog&&r.dogHair){p('M-17 -12 Q0 -27 17 -12 Q22 -2 17 8 L13 -3 Q0 -13 -13 -3 L-17 8 Q-22 -2 -17 -12Z',h);p('M-18 -2 Q-26 14 -21 34 L-12 30 Q-16 14 -13 0Z',h);p('M18 -2 Q26 14 21 34 L12 30 Q16 14 13 0Z',h);if(/^#[0-9a-f]{6}$/i.test(r.hairStreak||'')){p('M-20 4 Q-24 16 -20 30',null,r.hairStreak,2.2);p('M20 4 Q24 16 20 30',null,r.hairStreak,2.2);p('M-8 -17 Q-6 -10 -9 -4',null,r.hairStreak,1.8);p('M6 -18 Q9 -11 7 -5',null,r.hairStreak,1.6);}}   // v0.43.1: dogfolk with long hair (Cleo Petra)
 if(mask){p('M-20 -2 Q-13 -12 -2 -5 L-3 7 Q-14 12 -20 -2Z',I);p('M20 -2 Q13 -12 2 -5 L3 7 Q14 12 20 -2Z',I);}
 if(r.species==='tigerfolk'){p('M-16 -12 L-7 -7 -13 -3Z M16 -12 L7 -7 13 -3Z M-3 -19 L0 -10 4 -19Z',I,null);}
 if(r.species==='lion'){p('M-19 -12 Q-26 -5 -20 15 L-10 23 0 17 10 23 20 15 Q26 -5 19 -12 L16 6 0 16 -16 6Z',mix(fur,I,.32));}
 p('M-12 5 Q-8 1 0 5 Q8 1 12 5 Q14 16 0 18 Q-14 16 -12 5Z',cream);
 if(bird)p('M-5 4 L8 8 -4 13Z',G);else{p('M-4 5 Q0 3 4 5 L0 9Z',I);p('M0 9 V11 Q-4 14 -7 11 M0 11 Q4 14 7 11',null,I,1.2);}
 }else{
 if(elf){p('M-15 -3 L-28 -12 -21 5 -15 7Z',k);p('M15 -3 L28 -12 21 5 15 7Z',k);}else{e(-17,0,4,5,k);e(17,0,4,5,k);}
 const jaw=fe?'M-17 -13 Q0 -23 17 -13 L18 2 Q16 14 0 21 Q-14 15 -18 3Z':ma?'M-17 -13 Q0 -24 17 -13 L18 4 12 16 0 21 -12 16 -18 4Z':'M-17 -13 Q0 -24 17 -13 L18 3 Q15 16 0 21 Q-15 16 -18 3Z';
 p(jaw,k);p('M12 -12 Q19 -6 17 5 Q12 16 0 21 L7 11 10 -1Z',ks,null);p('M-13 -9 Q-9 -15 -4 -13',null,mix(k,'#fff5e1',.4),1.8);
 if(r.hairstyle==='longpart'){p('M-16 -4 Q-27 22 -21 52 L-9 47 Q-14 24 -12 6Z',h);p('M16 -4 Q27 22 21 52 L9 47 Q14 24 12 6Z',h);p('M14 8 Q27 20 25 50 L18 46 Q20 28 12 12Z',h);e(20,13,2.6,2.2,'#4a4a54');}
 if(r.hairstyle==='twinlow'){for(const s of [-1,1]){p('M'+(s*15)+' 6 Q'+(s*31)+' 16 '+(s*27)+' 40 Q'+(s*24)+' 54 '+(s*17)+' 60 Q'+(s*14)+' 42 '+(s*18)+' 20Z',h);e(s*18.5,14,3,3,'#3a8a6a');e(s*21,34,2.4,2.4,'#3a8a6a');}}
 if(r.hairstyle==='leftponytail'){p('M-9 -19 Q-32 -30 -33 -4 Q-37 22 -26 44 Q-22 52 -26 60 Q-14 52 -17 38 Q-21 20 -17 7 Q-15 -6 -7 -13Z',h);p('M-26 14 Q-31 30 -24 46',null,hs,1.3);e(-10,-17,3,3,'#3a8a6a');e(-23,10,2.4,2.4,'#3a8a6a');p('M-14 -6 Q-17 6 -15 17',null,h,1.7);p('M14 -6 Q17 6 15 17',null,h,1.7);}
 if(r.hairstyle==='sideponytail'){p('M9 -19 Q31 -29 32 -4 Q35 24 23 48 Q17 31 20 8 Q16 -6 7 -13Z',h);p('M24 12 Q30 28 24 44',null,hs,1.3);e(10,-17,3,3,'#b02a34');p('M-14 -6 Q-17 6 -15 17',null,h,1.7);p('M14 -6 Q17 6 15 17',null,h,1.7);}
 if(r.hairstyle==='quadtails'){for(const s of [-1,1]){p('M'+(s*9)+' -22 L'+(s*11)+' -31 '+(s*15)+' -26 '+(s*20)+' -32 '+(s*22)+' -24 '+(s*28)+' -26 '+(s*24)+' -17Z',h);p('M'+(s*17)+' -10 L'+(s*31)+' -17 '+(s*26)+' -9 '+(s*35)+' -6 '+(s*26)+' -1 '+(s*31)+' 5 '+(s*19)+' 0Z',h);e(s*15,-20.5,2.5,2.5,'#5a3a9a');e(s*17.5,-7,2.2,2.2,'#5a3a9a');}}
 if(r.hairstyle==='sidetails'){p('M-15 -14 Q-31 -10 -28 8 Q-26 22 -20 30 Q-15 17 -17 5Z',h);p('M15 -14 Q31 -10 28 8 Q26 22 20 30 Q15 17 17 5Z',h);e(-17,-10,2.8,2.8,hs);e(17,-10,2.8,2.8,hs);}
 if(r.hairstyle==='raisedtail'){p('M2 -22 Q5 -40 22 -35 Q16 -32 19 -27 Q13 -31 11 -22Z',h);p('M19 -35 L28 -39 25 -31Z',h);}
 if(r.hairstyle==='spikytail')p('M6 -22 L9 -35 14 -28 21 -33 20 -22 27 -25 22 -11Z',h);
 if(r.hairstyle==='ponytail')p('M13 -15 Q28 -18 27 -4 L'+(26+flow)+' 25 19 24 16 4Z',h);
 p(hair[r.hairstyle]||hair.swept,h);p('M-13 -16 Q-4 -23 9 -18 L5 -14 Q-6 -18 -12 -11Z',hs,null);
 if(r.hairstyle==='buns'){e(-12,-27,6.4,6.2,h);e(12,-27,6.4,6.2,h);e(-13.4,-28.6,2,1.6,hs);e(10.6,-28.6,2,1.6,hs);}
 if(r.hairstyle==='braid')for(let j=0;j<5;j++){e(17+flow*j/7,7+j*4.8,3.8,4.2,h);p('M'+(14+flow*j/7)+' '+(6+j*4.8)+' l4 2',null,hs,1.2);}
 if(r.hairstyle==='waves')for(let j=0;j<3;j++)e(17,5+j*5,4.2,4.2,h);
 if(/^#[0-9a-f]{6}$/i.test(r.hairStreak||'')){p('M-10 -15 Q-14 -6 -11 5',null,r.hairStreak,2.2);p('M5 -19 Q10 -9 9 1',null,r.hairStreak,1.8);p('M-3 -20 Q-5 -13 -4 -8',null,r.hairStreak,1.4);p('M-19 -4 Q-23 12 -20 30',null,r.hairStreak,2.4);p('M19 -4 Q23 12 20 30',null,r.hairStreak,2.4);p('M-16 0 Q-19 14 -17 26',null,r.hairStreak,1.4);}   // v0.43.1: strands of colour in the hair (Cleo Petra)
 p('M0 3 L-1 7 2 8',null,ks,1.25);
 p(r.expression==='smile'?'M-4 13 Q0 16 4 12':r.expression==='smirk'?'M-4 13.6 Q1 14 5.4 10.8':'M-4 13 Q0 12 4 13',null,fe?'#c4485f':'#92524e',fe?2.4:1.35);
 if(dwarf&&ma||ma&&!r.clean&&(r.face==='mature'||age>=4)){p('M-11 10 Q-4 7 0 10 Q4 7 11 10 L8 14 0 12 -8 14Z',h);p(dwarf?'M-13 13 Q0 16 13 13 Q15 25 0 33 Q-15 25 -13 13Z':'M-10 16 Q0 20 10 16 L5 23 -5 23Z',h);if(dwarf)p('M-3 22 L0 29 3 22',null,hs,1.5);}else if(ma&&!beast&&!r.clean&&age>=2)p('M-15 6 Q-13 20 0 22 Q13 20 15 6 Q10 16 0 16 Q-10 16 -15 6Z',mix(h,I,.3),null);
 if(age>=3&&!r.smooth){for(const side of [-1,1])p('M'+(side*12)+' 3 l'+(side*3)+' 2 M'+(side*11)+' 8 l'+(side*2)+' 2',null,ks,1.15);}if(old)p('M-7 -9 Q0 -11 7 -9 M-6 -12 Q0 -14 6 -12',null,ks,1);
 }
 // Anime eyes: independent upper lash, colored iris, catchlight. No detached decals.
 for(const x of [-7.5,7.5]){const ew=fe?5.3:ma?4.6:5,eh=age===0?4.3:elder?2.7:3.5,up=r.expression==='fierce'?(x<0?1:-1):0;p('M'+(x-ew)+' 0 Q'+x+' '+(-eh-up)+' '+(x+ew)+' 0 Q'+x+' '+(eh+1)+' '+(x-ew)+' 0Z','#fff9ed',I,1.25);e(x+.7,.7,2.2,Math.max(1.8,eh*.8),mix(t,'#28364a',.42),I,.85);e(x+.7,1.1,1,1.8,I,null);e(x-.1,-.4,.8,.8,'#fff',null);p('M'+(x-ew)+' 0 Q'+x+' '+(-eh-up)+' '+(x+ew)+' 0',null,I,fe?1.9:1.45);p('M'+(x-ew+1)+' -5 L'+(x+ew-1)+' '+(r.expression==='fierce'?(x<0?-3:-7):-5),null,beast?I:h,ma?2.7:fe?1.1:1.5);}
 if(!beast&&fe)for(const x of [-7.5,7.5])p('M'+(x+(x<0?-5.3:5.3))+' 0 l'+(x<0?-3.5:3.5)+' -3.2',null,I,1.6);
 if(!beast&&fe&&age<4){p('M-13 7 l3 1 M10 8 l3 -1',null,mix(k,'#d4747a',.45),1.2);}
 if(r.headwear==='crown')p('M-15 -19 L-18 -29 -7 -24 0 -33 8 -24 18 -29 15 -19Z',G);
 if(r.headwear==='circlet')p('M-15 -10 Q0 -15 15 -10 L3 -11 0 -7 -3 -11Z',G);
 if(r.headwear==='hat')p('M-22 -16 Q0 -12 22 -16 L15 -20 10 -28 -10 -28 -15 -20Z',base);
 if(r.headwear==='beret'){p('M-17 -13 Q-14 -24 2 -24 Q16 -23 18 -15 Q8 -9 -17 -13Z',base);p('M-12 -13 Q0 -15 14 -13',null,'#101018',0.8);e(10,-17,2.2,2.2,G,null);}   // v0.46.22: a soft beret with a small gilded emblem (Sia Ambergale)
 if(r.headwear==='eyepatch'){e(-7.5,1,6.4,5.4,'#101018',null);p('M-17 -3 Q0 -10 17 -4',null,'#101018',1.7);}
 if(r.headwear==='shades'){e(-7.5,1,6.6,4.8,'#101018',null);e(7.5,1,6.6,4.8,'#101018',null);p('M-2 0 H2',null,'#101018',1.6);p('M-11 -1 l3 -1.2',null,'#7a8aaa',1);}
 if(r.headwear==='glasses'){const GC=/^#[0-9a-f]{6}$/i.test(r.glassColor||'')?r.glassColor:G;e(-7.5,1,5.7,5,null,GC,1.3);e(7.5,1,5.7,5,null,GC,1.3);p('M-2 0 H2',null,GC,1.3);}
 if(CO&&CO.head)CO.head(X);
 c.restore();
 if(r.flow==='scarf'&&!(CO&&CO.noScarf))p('M-10 '+neck+' Q0 '+(neck+6)+' 10 '+neck+' L12 '+(neck+7)+' Q0 '+(neck+12)+' -12 '+(neck+7)+'Z',t);
 if(CO&&CO.neck)CO.neck(X);
 // Front arm pivot. Draw the prop using the same palm transform, then the fingers.
 if(HF)BA(-.12-step);c.save();c.translate(shoulder-2,top+4);c.rotate((HF?.15:.15)+step-hit);c.scale(r.slimArms?.74:1,1);p('M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z',base);p('M-2 17 H9 L8 23 H0Z',s);if(CO&&CO.arm)CO.arm(X,1);c.translate(4,26);held(c,r.prop,t,r);e(0,0,4.6,4.9,beast?fur:k);p('M-2 1 Q0 2 2 1',null,beast?mix(fur,I,.3):ks,1);c.restore();
 c.restore();
}
export function drawBeast(c,r,a,f,n){
 const {p,e}=pen(c),b=r.primary,t=r.accent,d=mix(b,I,.38),h=mix(b,'#fff4da',.32),fam=r.category,v=r.variant,bob=Math.sin(f*2*Math.PI/n)*2,walk=a==='walk'?Math.sin(f*2*Math.PI/n)*4:0,attack=a==='action'?Math.sin(Math.PI*f/Math.max(1,n-1))*5:0,boss=r.rank==='boss',wide=r.build==='massive'?1.08:r.build==='lean'?.92:1;
 c.save();c.translate(80,5);c.scale(wide,1);
 function eyes(x,y,rx=5){for(const side of [-1,1]){const xx=x+side*rx*1.7;e(xx,y,rx,r.eyes==='cute'?rx*1.3:rx*.85,/^#[0-9a-f]{6}$/i.test(r.iris||'')?r.iris:I);e(xx-1.2,y-1.6,rx*.34,rx*.35,r.eyes==='glowing'?t:'#fff',null);}}
 function spike(x,y,sz){p('M'+(x-sz*.45)+' '+y+' L'+x+' '+(y-sz)+' '+(x+sz*.45)+' '+y+'Z',t);}
 if(fam==='slimes'){
 p('M-49 112 Q-52 93 -34 '+(73-bob)+' Q-20 '+(36-bob)+' 0 '+(43-bob)+' Q23 '+(36-bob)+' 36 '+(73-bob)+' Q53 92 49 112 Q40 135 0 135 Q-40 135 -49 112Z',b);p('M-46 112 Q0 135 46 112 Q42 131 0 132 Q-42 131 -46 112Z',d,null);e(-14,68-bob,15,7,h,null);e(-30,81,4,3,'#fff',null);eyes(0,103,6);p('M-7 115 Q0 121 7 115',null,I,2);
 if(v==='foam')for(let i=0;i<5;i++)e(-29+i*14,72+i%2*4-bob,7,7,t,d,1.3);
 if(v==='royal')p('M-24 59 L-26 34 -12 45 0 28 12 45 26 34 24 59Z',G);
 if(v==='electric')for(const x of [-20,17])p('M'+x+' 61 l10 -21 -2 14 8 -1 -14 17 2 -10Z',t);
 if(v==='fire')p('M-17 53 Q-24 39 -15 33 L-5 40 2 23 Q24 41 14 55Z',t);
 if(v==='frost')for(let j=0;j<3;j++)spike(-18+j*18,58,19);
 if(v==='toxic')for(let i=0;i<5;i++)e(-29+i*14,90+i%2*26,3.6,3.6,d,null);
 }else if(fam==='wolves'||fam==='beasts'){
 // Four feet beneath a continuous spine and anatomically joined neck, head and tail.
 p('M28 91 Q53 78 59 59 Q65 79 54 96 Q45 108 28 106Z',d);
 for(const side of [-1,1]){p('M'+(side*20-5)+' 99 L'+(side*20+7)+' 99 '+(side*20+walk+7)+' 132 '+(side*20+walk-6)+' 132Z',d);}
 e(4,94,39,24,b);p('M-21 76 Q6 69 29 85 L20 91 -16 87Z',h,null);
 for(const x of [-23,21])p('M'+(x-6)+' 101 H'+(x+7)+' L'+(x-walk+7)+' 134 H'+(x-walk-7)+'Z',b);
 p('M-42 83 L-47 60 -38 39 -25 59 -10 43 -9 70 Q9 84 -2 103 Q-17 116 -43 106 L-58 96Z',b);
 p('M-49 91 Q-34 94 -22 85 L-9 94 Q-20 110 -40 106 L-58 96Z',t);e(-55,94,4,3,I);e(-37,80,5,4,I);e(-38,79,1.5,1.5,'#fff',null);if(v==='sabre'||v==='boar')p('M-40 102 L-35 116 -30 103Z','#f5ead7');
 }else if(fam==='dragons'||fam==='bats'){
 if(r.wings!=='none'||fam==='bats'){for(const side of [-1,1]){c.save();c.scale(side,1);p(r.wings==='feathered'?'M8 79 Q25 38 57 25 L49 49 60 51 46 65 50 76 23 91Z':'M8 82 Q21 40 60 '+(26+bob)+' L53 62 43 53 32 78 23 67 16 95Z',d);p('M18 76 Q35 42 54 '+(34+bob)+' L46 59 35 54 28 72Z',t);c.restore();}}
 p('M19 100 Q41 113 57 96 Q64 109 52 124 L18 128Z',b);e(0,105,26,30,b);e(0,110,15,21,t);for(const side of [-1,1])e(side*18,130,10,7,d);
 e(0,66,29,23,b);e(0,77,17,10,t);eyes(0,63,5.5);p('M-7 80 Q0 84 7 80',null,I,1.8);if(r.horns!=='none'){spike(-17,52,r.horns==='large'?23:13);spike(17,52,r.horns==='large'?23:13);}
 }else if(fam==='monkeys'||fam==='trolls'||fam==='golems'){
 const monkey=fam==='monkeys',ape=monkey&&v==='silverback';
 if(monkey&&!ape)p('M19 108 Q54 122 55 87 Q55 74 45 80 Q48 100 21 96Z',d);
 for(const side of [-1,1]){p('M'+(side*15-9)+' 104 H'+(side*15+9)+' L'+(side*17+9+walk)+' 136 H'+(side*17-9+walk)+'Z',d);}
 e(0,92,monkey&&!ape?25:34,32,b);e(0,94,18,21,h,null);
 for(const side of [-1,1]){c.save();c.scale(side,1);p('M23 72 Q38 68 44 89 L'+(48+attack)+' 116 Q41 125 30 116 L25 99 16 85Z',b);e(39+attack,116,9,8,d);c.restore();}
 if(fam==='golems'){p('M-23 45 L-10 30 14 33 25 48 19 70 -19 70Z',d);p('M-17 47 H17 V58 H-17Z',I);e(-8,52,4,3,t,null);e(8,52,4,3,t,null);p('M0 80 L10 93 0 106 -10 93Z',t);}
 else{e(0,53,27,25,b);if(monkey){e(-25,53,7,9,d);e(25,53,7,9,d);e(0,55,19,19,t);if(v==='mandrill'){p('M-12 52 L-5 57 -5 67 -12 62Z M12 52 L5 57 5 67 12 62Z','#67a4b8');e(0,61,3,5,'#dc6555');}}eyes(0,50,5);e(0,64,12,7,h);p('M-6 67 Q0 70 6 67',null,I,2);if(!monkey)p('M-12 65 L-8 75 -4 65Z M12 65 L8 75 4 65Z','#f8efdb');}
 }else if(fam==='marine'){
 if(v==='kraken'||v==='leviathan'){for(let j=0;j<8;j++){const side=j<4?-1:1,i=j%4;c.save();c.scale(side,1);p('M12 '+(85+i*4)+' Q'+(35+i*4)+' '+(92+i*4)+' '+(48+i*3)+' '+(112-i*4+walk)+' Q'+(56+i*3)+' '+(113-i*4)+' '+(58+i*2)+' '+(97-i*5)+' Q'+(63+i*2)+' '+(120-i*4)+' '+(47+i*3)+' '+(126-i*4)+' Q30 128 8 105Z',i%2?b:d);c.restore();}e(0,69,34,43,b);e(-11,49,13,9,h,null);eyes(0,79,6);}
 else{p('M-56 119 Q-39 88 -18 106 Q0 127 16 101 Q32 83 18 60 Q5 35 25 26 Q46 23 48 47 Q61 86 32 114 Q6 143 -17 122 Q-39 102 -56 126Z',b);p('M-45 118 Q-25 98 -12 115 Q10 132 28 108',null,t,5);e(29,44,22,17,b);e(34,51,14,7,t);e(36,42,4,4,I);e(35,41,1.2,1.2,'#fff',null);}
 }else if(fam==='spiders'||fam==='insects'){
 for(let j=0;j<8;j++){const side=j<4?-1:1,i=j%4;c.save();c.scale(side,1);p('M12 '+(83+i*6)+' L'+(29+i*4)+' '+(69+i*7)+' '+(51+i*2)+' '+(105-i*5+walk)+' '+(47+i*2)+' '+(109-i*5+walk)+' '+(27+i*4)+' '+(78+i*7)+' 14 '+(91+i*6)+'Z',d);c.restore();}e(0,100,25,30,b);e(0,68,19,17,d);eyes(0,65,4);e(-8,91,7,10,h,null);if(v==='beetle'||v==='scarab')spike(0,58,22);if(v==='moth'){for(const side of [-1,1]){c.save();c.scale(side,1);p('M12 88 Q28 31 55 52 Q68 83 39 102 L15 107Z',t);c.restore();}}
 }else if(fam==='fauna'){drawFauna({c,p,e,b,t,d,h,I,mix,walk,bob,attack,v,f});
 }else if(fam==='spirits'){p('M0 24 Q32 50 39 86 Q38 110 0 136 Q-38 111 -39 86 Q-32 50 0 24Z',b);e(0,80,24,29,t);eyes(0,80,5);}
 else{p('M-34 109 Q-42 77 -20 65 L-12 43 0 60 12 43 20 65 Q42 77 34 109 Q20 129 0 128 Q-20 129 -34 109Z',b);e(-12,78,11,6,h,null);eyes(0,99,6);}
 // Optional accessories overlap the upper silhouette rather than hovering.
 if(fam!=='slimes'&&r.armor==='plated'&&['golems','trolls','monkeys','dragons','bats'].includes(fam))p('M-13 89 L0 84 13 89 10 105 0 112 -10 105Z',M);
 if(boss&&['trolls','golems','monkeys','dragons','bats'].includes(fam))p('M-14 47 L-17 28 -7 37 0 24 7 37 17 28 14 47Z',G);
 c.restore();
}
