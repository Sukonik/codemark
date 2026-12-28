// Original smooth storybook illustration. No franchise art or low-res pixel upscaling.
const INK='#263039',GOLD='#eac176',METAL='#bdcbd2',WOOD='#805b48';
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
export function pen(c,stroke=INK,width=2.1){const p=(d,fill,edge=stroke,w=width)=>{const path=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(path);}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke(path);}};const e=(x,y,rx,ry,fill,edge=stroke,w=width)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}};return {p,e};}
const hairShapes={
 swept:'M-18 3 Q-22 -20 -5 -25 Q10 -30 21 -15 L19 3 Q13 -5 6 -13 Q-4 0 -13 -4 L-17 7Z',
 spiky:'M-18 5 L-25 -12 -14 -10 -16 -26 -4 -18 5 -32 8 -20 24 -28 20 -12 28 -10 17 6 12 -9 3 -4 -4 -14 -11 1Z',
 bob:'M-19 9 Q-27 -18 -9 -25 Q6 -30 20 -18 Q28 -6 20 17 L12 15 13 -9 Q2 -3 -4 -12 L-13 -2 -13 16Z',
 long:'M-18 4 Q-25 -15 -10 -25 Q9 -31 22 -13 L23 8 16 18 12 -12 2 -6 -6 -13 -15 6Z',
 braid:'M-18 4 Q-24 -14 -10 -23 Q8 -30 21 -13 L21 6 14 -8 7 -16 -2 -9 -12 -5 -17 5Z',
 ponytail:'M-18 6 Q-23 -14 -8 -24 Q10 -28 21 -14 L19 5 12 -8 5 -14 -4 -7 -12 -5Z',
 buzz:'M-18 -3 L-19 -12 Q-16 -24 0 -24 Q16 -24 20 -11 L18 -3 9 -9 -9 -9Z',
 waves:'M-20 9 Q-29 1 -23 -9 Q-28 -22 -13 -23 Q-6 -34 5 -27 Q20 -33 23 -17 Q33 -7 23 5 L22 17 13 15 15 -7 5 -13 -2 -5 -10 -12 -15 0Z'
};
export function drawHuman(c,r,a,f,count){
 const {p,e}=pen(c),base=r.primary,t=r.accent,h=r.hair,k=r.skin,s=mix(base,'#25303d',.34),hi=mix(base,'#fff3dc',.25),hs=mix(h,'#e0c6ae',.22),ss=mix(k,'#ad5e59',.29);
 const phase=f*2*Math.PI/count,step=a==='walk'?Math.sin(phase)*6:0,hit=a==='action'?Math.sin(Math.PI*f/Math.max(1,count-1))*12:0,bob=a==='idle'?Math.sin(phase)*1.1:-Math.abs(step)*.19,flow=Math.sin(phase)*3+hit*.5;
 const ratio=Number(r.preset.head_to_body_ratio.split(':')[1])||4,head=ratio===2?1.13:ratio===3?1.03:ratio===4?.90:ratio===5?.80:ratio===6?.72:.66;
 const body=r.body,wide=body==='broad'?6:body==='athletic'?3:body==='lean'?-2:body==='hunched'?3:0,tall=body==='tall'?4:body==='hunched'?-4:0,lean=r.pose==='forward lean'?5:r.pose==='graceful'?3:r.pose==='grounded'?0:r.pose==='watchful'?-2:1.4;
 const female=r.gender==='female',male=r.gender==='male',dwarf=r.species==='dwarf',waist=female?10:male?16:14,hip=female?22:male?15:17,shoulder=20+wide+(male?3:female?-3:0);
 const headY=Math.max(r.headwear==='crown'?38*head+5:r.headwear==='hat'||r.hairstyle==='spiky'?33*head+4:27*head+4,30-tall+(dwarf?7:0)),neckY=headY+18*head,torsoTop=neckY+3,waistY=78,foot=115,sw=step*.8;
 c.save();c.translate(64,bob);c.scale(dwarf?1.05:1,dwarf?.93:1);
 // Articulated flat back layers and secondary motion.
 const long=['long','braid','ponytail','waves'].includes(r.hairstyle);
 if(long)p('M-19 '+(headY-13)+' Q-29 '+headY+' -23 '+(neckY+23)+' L-13 '+(neckY+34)+' 0 '+(neckY+21)+' 19 '+(neckY+32)+' Q'+(26+flow)+' '+(neckY+13)+' 19 '+(headY-13)+'Z',h);
 if(['cape','coat hem'].includes(r.flow)||r.outfit==='robe')p('M-17 '+torsoTop+' Q-26 65 '+(-29+flow)+' 105 Q-9 111 0 102 Q14 111 '+(28+flow)+' 105 L17 '+torsoTop+'Z',s);
 if(r.flow==='scarf'||r.flow==='ribbon')p('M12 '+neckY+' Q29 '+(neckY+3)+' '+(39+flow)+' 62 L'+(35+flow)+' 77 Q21 67 10 '+(neckY+8)+'Z',t);
 // Grounded weight shift, independently hinged legs.
 function leg(side){const x=side*(hip*.48),dx=side===1?sw:-sw; c.save();c.translate(x,waistY+7);c.rotate((side===1?1:-1)*step*.015+(side===1?.04:-.04));p('M-8 -2 L8 -2 8 23 4 29 -7 28 -9 14Z',side===1?base:s);p('M-8 21 L7 21 8 29 Q14 30 13 35 L-9 35 Q-12 33 -9 28Z',INK);p('M-7 24 L6 24',null,METAL,1.6);c.restore();}
 leg(-1);leg(1);
 if(female&&!['armor','robe'].includes(r.outfit)){const fl=hip+8;p('M-'+(waist+1)+' 74 L'+(waist+1)+' 74 Q'+(fl+3)+' 92 '+(fl+flow*.4)+' 103 Q0 108 -'+fl+' 103 Q-'+(fl+3)+' 92 -'+(waist+1)+' 74Z',t);p('M-'+fl+' 100 Q0 106 '+fl+' 100',null,GOLD,1.6);}
 const top=torsoTop;
 // Rear arm.
 c.save();c.translate(-shoulder,top+7);c.rotate(-.12-step*.014);p('M-6 -5 Q-14 -3 -13 9 L-10 24 Q-6 29 1 25 L5 10 5 -2Z',s);e(-5,26,5,5,k);c.restore();
 const bod='M-'+shoulder+' '+(top+2)+' Q-12 '+(top-4)+' -6 '+top+' L6 '+top+' Q13 '+(top-4)+' '+shoulder+' '+(top+2)+' L'+(waist+lean)+' 75 Q'+(hip+lean)+' 83 '+(hip+lean)+' 92 Q3 97 '+(-hip+lean)+' 92 L'+(-waist+lean)+' 75Z';
 p(bod,base);p('M'+(shoulder-3)+' '+(top+6)+' L'+(waist+lean)+' 75 '+(hip+lean)+' 92 5 94 3 73 Q10 65 7 '+(top+9)+'Z',s,null);
 p('M-14 '+(top+2)+' L-2 '+(top+7)+' 14 '+(top+2)+' 10 '+(top+13)+' -4 '+(top+17)+' -12 '+(top+12)+'Z',hi,null);
 if(r.outfit==='armor'){p('M-12 '+(top+5)+' L0 '+(top+12)+' 12 '+(top+5)+' 10 71 0 77 -10 71Z',METAL);p('M-9 '+(top+9)+' L0 '+(top+15)+' 9 '+(top+9)+' 6 70 0 73 -6 70Z',hi);for(const side of [-1,1]){const size=r.asymmetry===(side===-1?'left pauldron':'right pauldron')?1.25:1;c.save();c.translate(side*shoulder,top+4);c.scale(size,size);p('M-10 -5 Q0 -12 10 -5 L12 4 5 11 -8 8Z',METAL);p('M-7 -4 Q0 -7 7 -4',null,'#f5f1dc',2);c.restore();}}
 else if(r.outfit==='robe'){p('M-9 '+top+' L0 '+(top+9)+' 9 '+top+' 7 81 0 91 -7 81Z',t);p('M-10 86 L-18 91 M10 86 L18 91',null,GOLD,2);}
 else if(r.outfit==='apron'){p('M-11 '+(top+6)+' L11 '+(top+6)+' 15 91 -15 91Z',WOOD);p('M-9 '+top+' L-9 '+(top+6)+' M9 '+top+' L9 '+(top+6),null,GOLD,2);p('M-7 80 H7 V88 H-7Z',s);}
 else if(r.outfit==='leather'||r.asymmetry==='cross-body strap'){p('M-14 '+(top+1)+' L13 74 9 79 -17 '+(top+5)+'Z',WOOD);p('M6 79 H17 V89 H6Z',WOOD);e(11,82,2,2,GOLD);}
 else if(r.outfit==='coat'){p('M-12 '+top+' L-3 '+(top+11)+' -8 '+(top+17)+' -3 90 -13 89Z',t);p('M12 '+top+' L3 '+(top+11)+' 8 '+(top+17)+' 3 90 13 89Z',t);for(let y=top+13;y<76;y+=7)e(0,y,1.6,1.6,GOLD,null);}
 p('M-'+(waist+2)+' 76 Q0 79 '+(waist+2)+' 76 L'+(waist+2)+' 82 Q0 85 -'+(waist+2)+' 82Z',INK);p('M-4 77 H4 V83 H-4Z',GOLD);if(r.flow==='sash'||(!long&&r.flow==='ribbon'))p('M9 81 Q20 82 '+(24+flow)+' 94 L'+(18+flow)+' 103 9 94Z',t);
 // Head is independently articulated, with expressive facial swaps.
 p('M-5 '+(neckY-6)+' H5 V'+(neckY+5)+' H-5Z',ss);
 c.save();c.translate(lean*.35,headY);c.rotate((r.pose==='watchful'?-.045:r.pose==='forward lean'?.08:.035)+Math.sin(phase)*.012);c.scale(head,head);
 if(r.species==='elf'){p('M-15 -2 L-29 -10 -21 7 -15 8Z',k);p('M15 -2 L29 -10 21 7 15 8Z',k);}
 else{e(-18,0,5,7,k);e(18,0,5,7,k);}
 if(r.species==='lion'){for(let i=0;i<10;i++){const a=i*Math.PI/5;e(Math.cos(a)*19,Math.sin(a)*19,9,9,h);}}
 if(r.species==='avian'){p('M-18 -15 Q0 -29 18 -15 L23 0 10 20 -10 20 -23 0Z',k);}
 const jaw=male?'M-19 -13 Q0 -23 19 -13 L20 6 13 22 -13 22 -20 6Z':female?'M-17 -13 Q0 -24 17 -13 L17 3 Q15 14 3 21 Q-12 21 -17 6Z':r.face==='soft'?'M-18 -13 Q0 -24 18 -13 L19 1 Q18 15 3 21 Q-12 21 -18 8Z':r.face==='mature'?'M-18 -13 Q0 -23 18 -13 L19 8 11 21 -11 21 -19 8Z':'M-18 -13 Q0 -24 18 -13 L19 3 12 15 2 22 -12 15 -19 4Z';
 p(jaw,k);p('M11 -13 Q21 -7 18 5 Q14 15 2 21 L8 10 10 -1Z',ss,null);p('M-15 -9 Q-12 -15 -4 -14',null,mix(k,'#fff4e6',.4),2.5);
 if(r.hairstyle==='ponytail')p('M16 -15 Q34 -17 30 0 L'+(31+flow)+' 27 23 23 19 8Z',h);
 p(hairShapes[r.hairstyle]||hairShapes.swept,h);p('M-15 -17 Q-5 -25 9 -20 L5 -16 Q-7 -19 -13 -12Z',hs,null);if(r.seed%3===0)p('M8 -21 Q17 -17 18 -10',null,hs,1.6);
 if(r.hairstyle==='braid')for(let i=0;i<5;i++){e(20+flow*i/8,10+i*5,4.4,4.1,h);p('M'+(17+flow*i/8)+' '+(9+i*5)+' l4 2',null,hs,1.4);}
 if(r.hairstyle==='waves')for(let i=0;i<3;i++){e(-20,4+i*6,5,5,h);e(20+flow*.3,4+i*6,5,5,h);}
 const fierce=r.expression==='fierce',smile=r.expression==='smile';
 function eye(x){p('M'+(x-5)+' 0 Q'+x+' -5 '+(x+5)+' 0 Q'+x+' 6 '+(x-5)+' 0Z','#fff8eb',INK,1.45);e(x+1,1,2.3,3.3,mix(t,'#263039',.45),INK,1);e(x,.0,1.05,1.05,'#fff',null);p('M'+(x-5)+' -5 L'+(x+5)+' '+(fierce?(x<0?-2:-7):-5),null,h,male?3.4:female?1.4:2);if(female){p('M'+(x-5)+' 0 L'+(x-8)+' -3 M'+(x+5)+' 0 L'+(x+8)+' -3',null,INK,1.3);}}
 eye(-8);eye(8);p('M0 3 L-1 7 2 8',null,ss,1.3);
 if(r.species==='lion'){e(0,9,7,4,mix(k,'#fff0ce',.25));e(0,7,2.8,1.8,INK,null);}if(r.species==='avian')p('M-4 4 L7 9 -4 12Z',GOLD);
 p(smile?'M-4 13 Q0 17 5 12':'M-4 14 Q0 13 5 13',null,female?'#c2455c':'#8d4f49',female?2.6:1.5);if(male&&r.species!=='lion'){p('M-14 6 Q-12 20 0 22 Q12 20 14 6 Q9 16 0 16 Q-9 16 -14 6Z',mix(h,'#25303d',.35),null);}
 if(r.face==='mature'){p('M-10 11 Q-5 8 0 12 Q5 8 10 11 L8 15 0 13 -8 15Z',h);p('M-10 17 Q0 26 10 17',h);}
 if(r.headwear==='crown'){p('M-17 -20 L-20 -34 -9 -27 0 -38 10 -27 20 -34 17 -20Z',GOLD);e(0,-27,3,4,t);}
 if(r.headwear==='circlet'){p('M-17 -10 Q0 -17 17 -10',null,GOLD,3);p('M0 -16 L4 -11 0 -7 -4 -11Z',t);}
 if(r.headwear==='hat'){p('M-25 -15 Q0 -9 25 -15 L15 -20 10 -32 -10 -32 -15 -20Z',base);p('M-16 -20 H16',null,t,3);}
 if(r.headwear==='glasses'){e(-8,1,6,5,null,GOLD,1.8);e(8,1,6,5,null,GOLD,1.8);p('M-2 0 H2',null,GOLD,1.5);}
 c.restore();
 if(r.flow==='scarf')p('M-9 '+(neckY-2)+' Q0 '+(neckY+3)+' 9 '+(neckY-2)+' L11 '+(neckY+6)+' Q0 '+(neckY+11)+' -11 '+(neckY+6)+'Z',t);
 // Front arm pivots independently, carrying a specific role prop.
 c.save();c.translate(shoulder,top+6);c.rotate(.12+step*.012-hit*.038);p('M-6 -4 Q3 -8 9 0 L11 17 Q9 26 2 26 L-5 17Z',base);p('M0 15 L11 17 9 23 1 23Z',s);e(5,25,5,5,k);c.translate(5,25);prop(c,r.prop,t);c.restore();
 if(r.asymmetry==='off-center brooch')e(-10,top+7,3,3,GOLD);
 if(r.asymmetry==='slung pouch')p('M-20 77 H-9 L-8 89 Q-15 94 -21 88Z',WOOD);
 if(r.asymmetry==='rolled sleeve')p('M-19 '+(top+18)+' L-10 '+(top+20),null,hi,4);
 c.restore();
}
function prop(c,name,t){const {p,e}=pen(c);if(name==='none')return;
 if(name==='sword'||name==='dagger'||name==='spear'){const len=name==='spear'?55:name==='dagger'?25:42;p('M-3 5 H3 V-'+len+' L0 -'+(len+8)+' -3 -'+len+'Z',METAL);p('M0 -'+len+' V-4',null,'#f7f1df',1.5);p('M-8 -4 H8 V0 H-8Z',GOLD);p('M-2 0 H2 V11 H-2Z',WOOD);}
 else if(name==='axe'||name==='hammer'){p('M-2 14 H2 V-37 H-2Z',WOOD);p(name==='axe'?'M-4 -38 L12 -43 22 -31 14 -18 -4 -24Z':'M-12 -42 H13 V-28 H-12Z',METAL);}
 else if(name==='staff'){p('M-2 18 H2 V-39 H-2Z',WOOD);p('M0 -52 L9 -42 0 -31 -9 -42Z',t);e(-2,-43,2,3,'#fff4e7',null);}
 else if(name==='bow'){p('M-3 -35 Q20 -12 -3 16',null,WOOD,5);p('M-3 -35 V16',null,'#e9dbc4',1.3);}
 else if(name==='shield')p('M-12 -19 Q0 -25 12 -19 L11 -1 0 12 -11 -1Z',t);
 else if(name==='book'||name==='scroll'){p('M-10 -17 H10 V10 H-10Z',name==='book'?WOOD:'#e9d9ae');p('M-7 -13 H7 V7 H-7Z',t);p('M-4 -7 H4 M-4 -2 H4',null,GOLD,1.2);}
 else if(name==='fish'){p('M-10 -8 Q2 -16 11 -7 L19 -13 18 4 11 -1 Q0 9 -10 0Z',t);e(-5,-5,1.8,1.8,INK,null);}
 else if(name==='lute'){e(0,-1,10,12,WOOD);e(0,-2,4,4,t);p('M-2 -12 H2 V-34 H-2Z',WOOD);}
 else if(name==='herb'){p('M0 12 V-19 M0 -7 Q-18 -22 -12 -4 L0 -2 M0 -10 Q16 -25 15 -7 L0 -4',t);}
 else if(name==='key'){e(0,-14,6,6,null,GOLD,4);p('M-2 -7 H2 V13 H9 V17 H-2Z',GOLD);}
 else if(name==='tankard'){p('M-9 -15 H8 V9 H-9Z',WOOD);e(0,-15,8,3,'#fff0c8');p('M8 -10 Q20 -10 17 2 L8 3',null,GOLD,3);}
 else{p('M-12 -12 Q0 -18 12 -12 L14 10 Q0 15 -14 10Z',WOOD);p('M-9 -10 H9 V-2 H-9Z',t);e(0,0,2.5,2.5,GOLD);}
}
export function drawSlime(c,r,a,f,n){const {p,e}=pen(c,INK,2.5),t=r.accent,base=r.primary,shadow=mix(base,INK,.28),light=mix(base,'#fff6de',.35),b=Math.sin(f*2*Math.PI/n)*3; c.save();c.translate(64,0);
 p('M-42 91 Q-45 71 -25 '+(49-b)+' Q-15 '+(23-b)+' 0 '+(29-b)+' Q17 '+(23-b)+' 26 '+(49-b)+' Q46 68 43 91 Q41 108 0 108 Q-40 108 -42 91Z',base);
 p('M-39 90 Q0 111 39 90 Q40 103 0 105 Q-39 103 -39 90Z',shadow,null);e(-13,51-b,15,7,light,null);e(-29,64-b,4,3,'#fff7e9',null);
 for(const x of [-15,15]){e(x,80,6,8,INK);e(x-1,77.5,2.4,2.4,'#fff',null);}p('M-6 91 Q0 97 6 91',null,INK,2.4);
 if(r.variant==='foam')for(let i=0;i<6;i++)e(-31+i*12,43+i%2*7,7,7,t,shadow,1.5);
 if(r.variant==='electric')for(const x of [-25,20])p('M'+x+' 25 l12 -16 -2 15 8 -1 -15 21 3 -17 -8 2Z',t);
 if(r.variant==='royal')p('M-22 38 L-25 15 -12 25 0 8 12 25 25 15 22 38Z',GOLD);
 if(r.variant==='fire')p('M-14 32 Q-23 16 -12 12 L-4 20 3 4 Q24 23 14 34Z',t);
 if(r.variant==='frost')for(let i=0;i<3;i++)p('M'+(-22+i*22)+' 41 l-6 -14 6 -12 6 12Z',t);
 if(r.variant==='toxic')for(let i=0;i<5;i++)e(-28+i*14,67+(i%2)*33,3.8,3.8,shadow,null);
 if(r.variant==='shadow')for(const x of [-33,33])e(x,30,4,4,t);
 if(a==='action'&&f===Math.floor(n/2))p('M39 51 l9 -12 1 10 9 2 -10 5 -3 10Z',t);c.restore();
}
