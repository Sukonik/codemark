import {colors,seeded,mix} from './pixel-core.js';
// Individually layered silhouettes, human proportions, top-down & side-facing poses.
// Each shape is sampled directly on the target pixel grid, not scaled screenshots.
export function human(s,r,a,f,count){
const {P,E,R,L}=s,C=colors(r),rd=seeded(r.seed),ratio=+r.preset.head_to_body_ratio.split(':')[1],profile=r.preset.perspective==='Side-Scroller',front=r.preset.perspective==='Front-Facing',iso=r.preset.perspective==='Isometric',side=profile||iso,phase=2*Math.PI*f/count,walking=a==='walk',attacking=a==='action',swing=walking?Math.sin(phase)*4:0,hit=attacking?Math.sin(Math.PI*f/Math.max(1,count-1))*7:0,bob=a==='idle'?Math.round(Math.sin(phase)):-Math.abs(swing)*.18;
const body=r.body,role=r.outfit,wide=body==='broad'?4:body==='athletic'?2:0,lean=body==='slender'?1.5:0,head=ratio===2?12:ratio===3?9:6.8,hy=ratio===2?17:ratio===3?14:11,neck=hy+head*.85,waist=39,foot=58,center=side?30:32,dx=front?0:iso?3:profile?5:2;
const shift=r.gender==='female'?2.5:1.6, leanPose=attacking?hit*.3:shift;
const X=x=>center+x, y=v=>v+bob;
const poly=(pts,col)=>P(pts.map(([x,y0])=>[X(x)+(y0>31&&y0<49?leanPose*(1-Math.abs(y0-40)/10):0),y(y0)]),col);
const e=(x,y0,w,h,col)=>E(X(x),y(y0),w,h,col);
const l=(x,y0,xx,yy,col,w=1)=>L(X(x),y(y0),X(xx),y(yy),col,w);
const rect=(x,y0,w,h,col)=>R(X(x),y(y0),w,h,col);
const long=['long','braid','ponytail','waves'].includes(r.hairstyle),cape=r.accessory==='cape'||role==='royal robe'||role==='battle mage',flow=Math.sin(phase)*2+hit*.55;
if(long){poly([[-head*.9,hy-head*.5],[head*.85,hy-head*.6],[head+2,neck+10],[head+3,neck+18],[0,neck+12],[-head-3,neck+17],[-head-2,neck]],C.hairDark);poly([[head*.5,hy],[head+1,neck+8],[head+1,neck+16],[head-3,neck+9]],C.hairLight);}
if(cape){poly([[-7,neck+2],[7,neck+2],[17+wide+flow,52],[5+flow,55],[0,50],[-16-wide+flow,55],[-12,35]],C.shadow);poly([[-7,neck+3],[-11,48],[-4,51],[-1,35]],C.base);poly([[7,neck+3],[14,49],[6,52],[5,32]],C.light);}
if(!['cape','scarf'].includes(r.accessory)&&!long&&!cape)poly([[6,waist],[12+flow,waist+4],[15+flow,waist+12],[9+flow,waist+9]],C.accent);
if(r.accessory==='scarf')poly([[4,neck+2],[12,neck+4],[19+hit,neck+8],[15+hit,neck+13],[7,neck+7]],C.accent);
const stride=profile?swing*1.5:swing;
poly([[-6-wide,waist-2],[-1,waist],[-2-stride,49],[-3-stride,foot-3],[-9-stride,foot-3],[-8-stride,49]],C.shadow);
poly([[1,waist],[7+wide,waist-2],[8+stride,49],[9+stride,foot-3],[3+stride,foot-3],[2+stride,49]],C.base);
poly([[-8-stride,foot-6],[-3-stride,foot-6],[-2-stride,foot],[-11-stride,foot]],C.hairDark);
poly([[3+stride,foot-6],[9+stride,foot-6],[12+stride,foot],[3+stride,foot]],C.hairDark);
l(-8-stride,foot-4,-4-stride,foot-4,C.metalShadow,1);l(4+stride,foot-4,9+stride,foot-4,C.metalShadow,1);
const top=neck+1,shoulder=9+wide,hip=8+wide*.4;
poly([[-shoulder,top],[-shoulder-4,top+6],[-shoulder-3,top+14],[-shoulder+1,top+17],[-shoulder+4,top+9],[-5,top+3]],C.shadow);
e(-shoulder-1,top+16,2.8,3,C.skinShadow);
poly([[-shoulder,top],[-5,neck],[5,neck],[shoulder,top],[7+wide*.3,34],[5+lean,waist-3],[hip,waist+5],[0,waist+7],[-hip,waist+5],[-5-lean,waist-3],[-7-wide*.3,34]],C.base);
poly([[-shoulder,top],[-5,neck],[0,neck+4],[5,neck],[shoulder,top],[4,top+7],[-3,top+7]],C.light);
poly([[shoulder,top+2],[7,34],[5,waist-3],[hip,waist+5],[2,waist+5],[1,top+7]],C.shadow);
if(role==='plate armor'||role==='dragon armor'){poly([[-shoulder-3,top+2],[-shoulder,top-2],[-4,top],[-5,top+5],[-shoulder,top+7]],C.metal);poly([[4,top],[shoulder,top-2],[shoulder+3,top+2],[shoulder,top+7],[5,top+5]],C.metal);poly([[-6,top+5],[6,top+5],[7,33],[0,37],[-7,33]],C.metalShadow);poly([[-6,top+5],[0,top+8],[6,top+5],[4,32],[0,34],[-4,32]],C.metal);l(-4,top+7,0,top+9,C.metalLight,1);if(role==='dragon armor'){poly([[-shoulder-3,top+2],[-shoulder-6,top-6],[-shoulder+2,top]],C.accent);poly([[shoulder+3,top+2],[shoulder+6,top-6],[shoulder-2,top]],C.accent);}}
else if(role==='royal robe'||role==='battle mage'){poly([[-5,neck],[0,neck+5],[5,neck],[3,waist+5],[0,waist+10],[-3,waist+5]],C.accent);l(-hip,waist+3,-4,waist+5,C.gold,1.5);l(4,waist+5,hip,waist+3,C.gold,1.5);}
else if(role==='shinobi'||role==='martial gi'){poly([[-6,neck],[-1,neck+5],[6,neck],[2,neck+8],[-4,neck+12],[-7,neck+8]],C.accent);poly([[-hip,waist],[hip,waist],[hip,waist+3],[-hip,waist+3]],C.hairDark);if(role==='shinobi')l(-shoulder-1,top+9,-shoulder+1,top+9,C.metalLight,2);}
else if(role==='ranger leather'){poly([[-8,top],[7,waist-5],[4,waist-2],[-10,top+3]],C.wood);rect(4,waist-2,5,6,C.wood);l(-6,top+3,-2,top+6,C.gold,1);}
else if(role==='captain coat'){poly([[-6,neck],[-2,top+8],[-5,top+11],[-2,waist+5],[-6,waist+5]],C.accent);poly([[6,neck],[2,top+8],[5,top+11],[2,waist+5],[6,waist+5]],C.accent);for(let i=0;i<3;i++)rect(-1,top+6+i*3,2,1,C.gold);}
else {poly([[-5,neck],[0,neck+4],[5,neck],[3,neck+5],[-3,neck+5]],C.accent);if(role==='smith apron'){poly([[-4,top+4],[4,top+4],[7,waist+6],[-7,waist+6]],C.wood);l(-4,top+3,-4,neck,C.gold,1.5);l(4,top+3,4,neck,C.gold,1.5);}}
rect(-hip,waist-1,hip*2,3,C.hairDark);rect(-2,waist-1,4,3,C.gold);
const handX=shoulder+3+hit*.4,handY=top+15-hit*.65;
poly([[shoulder,top],[shoulder+4,top+4],[handX+2,handY-3],[handX-2,handY],[shoulder-1,top+11],[shoulder-3,top+6]],C.base);
poly([[handX-2,handY-5],[handX+2,handY-5],[handX+2,handY-1],[handX-2,handY-1]],C.shadow);e(handX,handY,2.7,2.7,C.skin);
rect(-2.5,neck-2,5,5,C.skinShadow);
const h=head,faceX=dx*.6;
poly([[-h+faceX,hy-h*.55],[-h*.7+faceX,hy-h*.85],[h*.64+faceX,hy-h*.8],[h+faceX,hy-h*.25],[h*.92+faceX,hy+h*.45],[h*.42+faceX,hy+h*.9],[faceX,hy+h],[ -h*.55+faceX,hy+h*.72],[-h+faceX,hy+h*.2]],C.skin);
poly([[h*.5+faceX,hy-h*.65],[h+faceX,hy-h*.25],[h*.92+faceX,hy+h*.45],[h*.42+faceX,hy+h*.9],[faceX,hy+h],[h*.4+faceX,hy+h*.35]],C.skinShadow);
if(r.face==='soft')e(faceX,hy+h*.3,h*.65,h*.61,C.skin);
if(r.face==='angular')poly([[h*.5+faceX,hy+h*.25],[h*.7+faceX,hy+h*.35],[faceX,hy+h],[h*.1+faceX,hy+h*.65]],C.skinShadow);
poly([[-h*.7+faceX,hy-h*.45],[-h*.1+faceX,hy-h*.5],[-h*.2+faceX,hy+h*.15],[-h*.7+faceX,hy+h*.1]],C.skinLight);
const topH=hy-h,ha=r.hairstyle,peak=ha==='spiky'?Math.min(5,topH-3):0;
if(ha==='spiky'){poly([[-h-2,hy-1],[-h-3,topH+1],[-h*.4,topH+1],[-h*.25,topH-peak],[h*.1,topH],[h*.45,topH-peak],[h*.65,topH+1],[h+5,topH-2],[h+2,hy-1],[h*.35,topH+3],[0,hy-1],[-h*.35,topH+3]],C.hair);}
else if(ha==='buzz'){poly([[-h,hy-2],[-h*.7,topH], [h*.65,topH],[h,hy-3],[h*.1,hy-h*.55],[-h*.4,hy-h*.5]],C.hair);}
else{poly([[-h-1,hy+1],[-h-2,topH+3],[-h*.6,topH-1],[h*.35,topH-2],[h+1,topH+3],[h+2,hy+1],[h*.35,topH+3],[0,hy-1],[-h*.35,topH+3]],C.hair);if(ha==='bob'||ha==='waves'){poly([[-h-2,hy-4],[-h,hy+4],[-h*.5,hy+h*.9],[-h-4,hy+h*.5]],C.hair);poly([[h+1,hy-4],[h+3,hy+h*.7],[h*.4,hy+h*.9],[h*.8,hy+1]],C.hair);}}
poly([[-h*.65,topH+1],[-h*.2,topH],[h*.4,topH+1],[0,topH+3],[-h*.45,topH+4]],C.hairLight);
if(ha==='waves'){for(let i=0;i<3;i++){e(-h-1,hy+4+i*4,2.4,2.8,i%2?C.hairLight:C.hair);e(h+1+flow*.3,hy+4+i*4,2.5,2.8,i%2?C.hairLight:C.hair);}}if(ha==='braid')for(let i=0;i<5;i++)e(h+1+i*.2+flow*i/5,hy+h+i*3,2.2,2.5,i%2?C.hairLight:C.hair);
if(ha==='ponytail')poly([[h,topH+3],[h+7,hy],[h+9+flow,neck+10],[h+3+flow,neck+7],[h,hy+3]],C.hair);
const ey=hy+1,ew=ratio===2?2.6:1.8;for(const ex of (profile?[faceX+h*.4]:[faceX-h*.43,faceX+h*.43])){rect(ex-ew,ey-1,ew*2,2.2,C.white);rect(ex+(side?.6:0)-.7,ey-1,1.5,2.4,C.eye);if(s.px.n>=48)rect(ex-.8,ey-1,1,1,C.white);l(ex-ew,ey-2,ex+ew,ey-2+(r.expression==='fierce'?1:0),C.hairDark,1);}
rect(faceX+.7,hy+3,1,1.3,C.skinShadow);l(faceX-1.5,hy+h*.62,faceX+2,hy+h*.62-(r.expression==='smile'?1:0),C.skinShadow,1);
if(r.face==='mature'||r.variant==='georgy'){l(faceX-2,hy+4,faceX+2,hy+4,C.hair,1.2);if(r.face==='mature')l(faceX-2,hy+h*.8,faceX+2,hy+h*.8,C.hairLight,1);}
if(r.accessory==='circlet'){l(-h,hy-3,0,hy-4,C.gold,1.8);l(0,hy-4,h,hy-3,C.gold,1.8);rect(-1,hy-4,2,2,C.accent);}
if(r.accessory==='headband'){rect(-h,hy-4,2*h,2,C.accent);rect(-2,hy-4,4,2,C.metal);}
if(r.accessory==='earrings'){rect(-h,hy+4,1.3,3,C.gold);rect(h,hy+4,1.3,3,C.gold);}
if(r.accessory==='scarf')poly([[-5,neck],[5,neck],[6,neck+3],[0,neck+4],[-6,neck+3]],C.accent);
function blade(x,y,len,dir=1){const ang=attacking?(-.5+hit*.12):-.2,ux=Math.sin(ang)*dir,uy=-Math.cos(ang),vx=-uy,vy=ux;poly([[x+vx*1.6,y+vy*1.6],[x+ux*len+vx*1.6,y+uy*len+vy*1.6],[x+ux*(len+4),y+uy*(len+4)],[x+ux*len-vx*1.6,y+uy*len-vy*1.6],[x-vx*1.6,y-vy*1.6]],C.metal);l(x,y,x+ux*len,y+uy*len,C.metalLight,1);l(x-vx*4,y-vy*4,x+vx*4,y+vy*4,C.gold,2);}
const eq=r.equipment;if(eq==='sword'||eq==='dual blades'||eq==='dagger'||eq==='polearm'){blade(handX,handY,eq==='dagger'?10:eq==='polearm'?25:18);if(eq==='dual blades')blade(-shoulder-1,top+15,14,-1);}
else if(eq==='bow'){l(handX,handY-19,handX+5,handY-11,C.wood,2.5);l(handX+5,handY-11,handX+6,handY+3,C.wood,2.5);l(handX+6,handY+3,handX,handY+13,C.wood,2.5);l(handX,handY-19,handX,handY+13,C.white,1);}
else if(eq==='staff'){l(handX,handY+12,handX+1,handY-22,C.wood,3);poly([[handX+1,handY-27],[handX+5,handY-22],[handX+1,handY-17],[handX-3,handY-22]],C.accent);}
else if(eq==='axe'||eq==='hammer'){l(handX-3,handY+10,handX+2,handY-17,C.wood,3);poly(eq==='axe'?[[handX-2,handY-18],[handX+9,handY-21],[handX+13,handY-12],[handX+6,handY-8],[handX-2,handY-12]]:[[handX-5,handY-20],[handX+10,handY-20],[handX+10,handY-12],[handX-5,handY-12]],C.metal);}
if(r.detail>=65){l(-shoulder-1,top+3,-shoulder-2,top+7,C.light,1);l(hip-1,waist+1,hip+1,waist+4,C.light,1);l(-h*.75,topH+3,-h*.9,hy-2,C.hairLight,1);}
if(attacking&&hit>3&&r.power>50){const k=r.power/100;poly([[handX+2,handY-7],[handX+7,handY-12-k*4],[handX+9,handY-3],[handX+4,handY+4]],C.accent);}
}
