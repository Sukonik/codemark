// Royal Papercraft aquatic companions. Independent anatomy, palettes and swim poses.
// Coordinates are on a 120 x 80 transparent canvas. No external assets.
export function drawAquatic(ctx, f, phase=0, inflated=false) {
  const id=f.id.replace(/^fish_/,''), b=f.color, t=f.fin, a=f.stripe, ink='#29363b', paper='#f4eee0';
  const p=(d,col,edge=true)=>{const z=new Path2D(d);if(edge){ctx.strokeStyle=paper;ctx.lineWidth=3.8;ctx.stroke(z);ctx.strokeStyle=ink;ctx.lineWidth=1.6;ctx.stroke(z);}ctx.fillStyle=col;ctx.fill(z);};
  const line=(d,col,w=1.7)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke(new Path2D(d));};
  const e=(x,y,rx,ry,col,edge=false)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(edge){ctx.strokeStyle=paper;ctx.lineWidth=3.5;ctx.stroke();ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.stroke();}ctx.fillStyle=col;ctx.fill();};
  const eye=(x,y,r=3)=>{e(x,y,r+1,r+1,paper);e(x-.5,y,r*.65,r*.65,ink);e(x-1,y-1,.7,.7,'#fff');};
  const dots=(points,col)=>points.forEach(([x,y,r])=>e(x,y,r,r*.82,col));
  const tail=(d,col)=>{ctx.save();ctx.translate(0,phase===1?2:phase===2?-2:0);p(d,col);ctx.restore();};
  ctx.lineJoin='round';ctx.lineCap='round';
  switch(id) {
    case 'clownfish':
      tail('M87 33 Q103 20 109 25 L108 54 Q98 59 86 48Z',t);
      p('M46 25 Q54 12 77 17 L87 29Z',t);p('M49 53 L61 65 Q77 64 79 53Z',t);
      p('M14 40 Q20 19 48 23 Q77 19 95 39 Q80 60 49 58 Q23 60 14 45Z',b);
      p('M32 26 Q38 36 33 55 L42 58 Q48 39 42 24Z',a,false);p('M67 24 Q62 39 68 56 L77 53 Q72 40 78 28Z',a,false);
      line('M32 27 Q38 39 33 54 M42 25 Q48 39 42 57 M67 25 Q62 39 68 55 M77 29 Q72 40 77 53',ink,1.3);
      p('M45 41 Q57 34 60 47 L47 52Z',t);eye(24,37);break;
    case 'blue_tang':
      tail('M85 31 L108 20 L105 60 L85 48Z',t);
      p('M42 19 Q65 5 84 27 L92 35Z','#2856a5');
      p('M13 38 Q19 22 45 16 Q75 8 93 39 Q75 70 44 65 Q19 58 13 45Z',b);
      p('M35 26 Q67 12 83 36 L71 38 Q53 22 44 37 Q43 50 70 46 L87 42 Q76 58 46 57 Q24 48 35 26Z',a,false);p('M40 42 L59 36 L53 53Z','#90b6e8',false);eye(24,35);break;
    case 'lionfish':
      tail('M79 34 Q104 17 110 29 L109 59 Q94 63 79 48Z',a);
      for(let i=0;i<9;i++){const x=34+i*6;p('M'+x+' 35 L'+(x-8+i*2)+' '+(7+Math.abs(i-4)*2)+' L'+(x+5)+' 34Z',i%2?t:a);}
      p('M30 43 Q7 55 17 68 Q48 69 65 46Z',t);p('M47 44 Q52 72 84 72 L75 46Z',a);
      p('M15 39 Q26 22 52 29 Q75 23 91 41 Q76 57 50 55 Q24 56 15 44Z',b);
      for(let x=36;x<84;x+=13)line('M'+x+' 31 Q'+(x-7)+' 41 '+x+' 53',a,4);for(let i=0;i<5;i++)line('M45 43 L'+(20+i*6)+' 65',b,1.7);eye(24,37);break;
    case 'pufferfish': {
      const q=inflated?1:0;
      tail('M80 35 L108 24 Q111 41 108 56 L80 47Z',t);
      p(q?'M14 40 Q14 11 46 6 Q80 3 96 37 Q97 72 63 75 Q20 72 14 40Z':'M16 40 Q19 18 51 18 Q78 15 89 40 Q85 65 52 63 Q22 65 16 40Z',b);
      e(50,48,29,q?22:15,'#f7e7bd');
      dots([[39,26,3],[58,22,3],[72,31,3],[36,44,2],[62,41,3],[75,48,2],[50,35,2],[50,56,2]],a);
      if(q)for(let i=0;i<10;i++){const th=i*Math.PI/5,x=55+37*Math.cos(th),y=40+31*Math.sin(th);line('M'+x+' '+y+' L'+(x+7*Math.cos(th))+' '+(y+6*Math.sin(th)),ink,1.6);}
      p('M50 36 Q67 30 69 46 L53 51Z',t);eye(27,33,4);e(17,43,4,3,'#856b49');break;
    }
    case 'seahorse':
      p('M63 33 Q82 24 81 39 L70 50Z',t);
      p('M41 10 Q57 5 65 20 L60 31 Q81 37 72 53 Q60 67 76 66 Q88 65 83 54 Q98 67 81 74 Q62 79 55 66 Q45 58 53 47 Q60 39 46 32 L24 29 L24 23 L40 20Z',b);
      p('M44 13 L48 5 L54 11 L62 7 L63 20Z',a);
      line('M53 33 Q60 42 65 50 M52 37 L64 39 M53 43 L68 45 M55 51 L69 54',a,2);eye(47,20);break;
    case 'mandarin':
      tail('M83 35 Q106 19 110 35 L108 56 Q95 60 83 47Z',t);
      p('M39 29 Q56 4 76 26 L66 38Z',t);
      p('M15 43 Q22 26 50 30 Q81 23 95 43 Q79 55 54 55 Q22 58 15 48Z',b);
      for(let x=35;x<88;x+=14){line('M'+x+' 31 Q'+(x+13)+' 39 '+(x-5)+' 53',t,5);line('M'+(x+4)+' 32 Q'+(x+12)+' 40 '+x+' 51',a,2);}
      p('M40 44 Q53 35 63 46 L51 57Z',a);eye(24,38);break;
    case 'moray': case 'leopard_moray': case 'painted_moray': case 'ribbon_eel': {
      const ribbon=id==='ribbon_eel', leopard=id==='leopard_moray', painted=id==='painted_moray';
      const body=painted?'M8 26 Q18 13 33 26 Q47 57 69 53 Q92 49 111 31 Q109 54 86 64 Q59 78 36 50 Q23 34 12 39 L7 34Z':ribbon?'M12 25 Q25 13 37 25 Q53 53 75 38 Q94 23 110 31 Q99 45 81 50 Q45 67 30 39 L12 37 L8 31Z':'M8 25 Q20 12 37 24 Q52 48 71 48 Q94 48 111 23 Q113 48 90 60 Q64 76 41 52 Q26 35 12 39 L7 34Z';
      const sway=phase===1?4:phase===2?-4:0;const wave=d=>d.replace(/(11[01]|109|113|110|99|94|92|93) (\d+)/g,(_,x,y)=>x+' '+(Number(y)+sway));
      p(wave(body),b);line(wave(ribbon?'M33 22 Q54 52 76 35 Q93 22 110 31':'M34 22 Q51 44 70 45 Q94 45 109 25'),t,ribbon?4:3);
      if(leopard||painted){const pts=[[24,24,3],[34,29,2],[39,35,3],[46,44,3],[55,51,3],[65,55,3],[76,55,3],[86,51,2],[98,39,2],[20,32,2],[49,51,1.7],[70,61,2]];dots(pts,a);if(leopard)dots(pts.map(([x,y,r])=>[x,y,r*.48]),b);}
      if(ribbon){line('M9 30 L26 27 L34 34',t,3);line('M17 20 L12 12 M20 20 L22 12',t,2);}
      line('M9 34 Q19 31 31 32',ink,2.2);if(!ribbon)for(let x=12;x<27;x+=5)line('M'+x+' 33 l2 3',paper,1.5);eye(22,24,3);break;
    }
    case 'cuttlefish':
      p('M56 19 Q87 11 108 35 Q108 57 76 63 Q59 63 49 52Z',t);
      p('M59 23 Q94 19 103 40 Q89 60 58 58 Q44 48 44 39Z',b);
      for(let i=0;i<6;i++){const y=27+i*5;p('M52 '+y+' Q31 '+(y-13)+' '+(12+(i%2)*5)+' '+(y+5)+' Q29 '+(y+1)+' 51 '+(y+5)+'Z',i%2?a:b);}
      p('M34 31 Q52 22 65 38 Q59 54 38 52 Q26 44 34 31Z',b);for(let i=0;i<5;i++)line('M'+(66+i*7)+' 28 q-8 8 0 22',a,2);eye(39,37,4);break;
    case 'emperor_angelfish':case 'queen_angelfish':case 'copperband': {
      const copper=id==='copperband',queen=id==='queen_angelfish';
      tail('M84 34 L108 20 L106 60 L85 48Z',t);
      p('M30 25 Q47 7 77 13 L91 35Z',t);p('M31 55 Q49 73 81 67 L91 44Z',t);
      p(copper?'M42 15 Q74 9 91 38 Q76 67 43 65 L25 49 L9 43 L26 36Z':'M15 39 Q26 15 54 16 Q81 13 92 40 Q79 68 52 65 Q29 62 15 45Z',b);
      if(copper){for(let x=35;x<91;x+=17)line('M'+x+' 21 Q'+(x-5)+' 41 '+x+' 60',a,7);e(77,22,4,3,ink);}
      else if(queen){p('M19 37 Q27 13 51 19 L45 29 L32 48Z',a,false);e(44,21,7,5,'#234a8c');e(44,21,3,2,t);for(let x=42;x<85;x+=9)line('M'+x+' 31 l9 12',t,2);}
      else {for(let y=26;y<64;y+=8)line('M32 '+y+' Q58 '+(y-8)+' 83 '+(y-3),a,4);p('M23 26 L33 23 Q45 40 33 55 L24 49Z',ink,false);}
      eye(copper?37:26,35,3);break;
    }
    case 'parrotfish':
      tail('M85 32 L110 19 L105 40 L110 60 L85 49Z',t);p('M36 23 Q57 10 86 21 L92 35Z',a);
      p('M10 40 Q17 22 42 24 Q71 16 96 39 Q79 64 42 58 Q19 58 10 47Z',b);
      p('M13 32 Q32 18 43 36 L33 54 Q18 58 10 47Z',t,false);p('M11 38 L25 37 L21 45 L11 47Z',paper);for(let x=45;x<88;x+=10){line('M'+x+' 29 q10 6 0 12 M'+x+' 42 q10 6 0 12',a,1.7);}eye(30,34);break;
    case 'longhorn_cowfish':
      tail('M85 32 L108 25 L105 56 L86 46Z',t);
      p('M19 29 L9 9 L34 21 L61 18 L91 34 L87 53 L100 66 L74 58 L30 61 L16 50 L8 51 L14 42Z',b);
      p('M32 45 L53 37 L62 49 L44 55Z',t);
      dots([[35,28,2],[54,25,3],[68,31,2],[36,44,2],[65,46,3],[76,39,2],[55,54,2]],a);eye(25,34);break;
    case 'spotted_eagle_ray':
      line('M79 47 Q103 43 116 65',ink,4);line('M79 47 Q103 43 116 65',a,1.3);
      p('M13 42 Q22 23 38 29 Q51 10 79 5 Q70 29 101 41 Q77 52 81 74 Q55 63 37 50 Q18 51 13 42Z',b);
      p('M17 43 Q28 48 41 49 Q56 60 77 69 Q57 48 56 40Z',t,false);dots([[43,31,2],[51,22,2],[66,16,2],[60,35,2],[76,36,2],[86,42,2],[59,51,2],[68,56,2],[47,40,2],[32,39,2]],a);eye(23,37,2.8);break;
    case 'tiger_shark':case 'silky_shark':case 'dusky_shark':case 'lemon_shark': {
      const tiger=id==='tiger_shark',lemon=id==='lemon_shark',silky=id==='silky_shark';
      tail('M93 36 Q106 23 115 10 L111 34 L115 63 Q101 54 93 44Z',t);
      p(silky?'M45 30 L62 8 L67 29Z':'M44 31 L59 6 L66 28Z',t);
      p('M77 32 L86 '+(lemon?14:24)+' L93 36Z',t);
      p(silky?'M7 40 Q22 28 48 30 Q77 27 99 39 Q76 48 42 50 Q16 50 7 44Z':id==='dusky_shark'?'M7 40 Q15 22 45 25 Q76 20 99 39 Q79 57 42 58 Q14 56 7 47Z':lemon?'M7 40 Q16 27 45 29 Q76 25 99 39 Q78 53 42 54 Q16 53 7 46Z':'M7 40 Q18 25 45 27 Q76 23 99 39 Q78 53 42 55 Q16 54 7 45Z',b);
      p(silky?'M8 44 Q30 44 47 44 Q77 45 99 39 Q74 49 41 50 Q15 49 8 44Z':id==='dusky_shark'?'M8 46 Q30 45 47 48 Q77 49 99 39 Q74 57 41 58 Q15 55 8 46Z':'M8 44 Q30 44 47 47 Q77 47 99 39 Q74 54 41 54 Q15 53 8 44Z',a,false);
      p('M46 42 Q64 40 '+(silky?76:70)+' 47 L60 66 L47 51Z',t);
      if(tiger)for(let x=39;x<85;x+=10)line('M'+x+' 29 q-6 7 -1 13','#43555a',3);
      if(id==='dusky_shark')line('M54 13 L59 6 L61 15','#323c47',2.4);
      line('M12 45 Q22 47 30 43',ink,1.7);for(let x=33;x<43;x+=4)line('M'+x+' 37 l-1 6',ink,1.2);eye(24,36,2.4);break;
    }
    case 'bignose_unicornfish':
      tail('M86 32 L109 20 L106 60 L87 49Z',t);p('M37 22 Q61 9 83 24 L92 37Z',a);
      p('M15 39 L12 34 Q12 21 27 23 L33 27 Q54 13 77 22 Q95 30 95 42 Q82 64 52 64 Q25 62 15 47Z',b);
      p('M44 43 L61 37 L56 52Z',a);line('M27 46 Q44 58 71 53',t,3);eye(26,35,3);break;
    case 'largetooth_sawfish':
      tail('M97 36 L113 15 L110 39 L113 58 L97 45Z',t);
      p('M60 28 L69 13 L78 29Z',t);p('M85 34 L91 22 L98 37Z',t);
      p('M50 28 L39 11 Q51 8 70 32 L66 45 L48 68 Q36 62 50 48Z',t);
      p('M35 31 Q62 20 98 38 Q79 55 49 54 L34 48 L7 44 L4 35Z',b);
      p('M36 40 L5 35 L4 44 L36 48Z',a,false);
      for(let x=8;x<35;x+=5){p('M'+x+' 35 l-1 -5 l4 5Z',a);p('M'+x+' 44 l-1 5 l4 -4Z',a);}
      line('M48 47 Q72 52 95 41',a,3);eye(40,33,2.8);break;
    case 'suttons_flyingfish':
      tail('M91 35 L112 17 L108 39 L116 63 L93 48Z',t);
      p('M39 36 Q37 10 69 7 Q84 16 88 38Z',t);p('M39 44 Q50 78 92 68 L68 43Z',t);
      for(let x=52;x<84;x+=7){line('M45 37 L'+x+' 13',a,1.6);line('M48 44 L'+x+' 67',a,1.4);}
      p('M10 39 Q30 24 58 29 Q81 27 97 40 Q80 53 47 51 Q21 51 10 44Z',b);line('M16 43 Q48 47 86 43',a,3);eye(23,36,2.5);break;
    case 'rissos_dolphin':
      tail('M91 35 Q106 20 116 25 Q110 34 107 39 Q116 48 113 56 Q102 53 92 44Z',t);
      p('M51 30 Q55 13 75 8 L68 21 L70 31Z',t);
      p('M9 39 Q9 21 29 21 Q48 21 62 27 L99 38 Q83 54 51 58 Q26 62 12 48Z',b);
      p('M13 47 Q33 49 47 46 Q69 52 96 40 Q79 53 51 58 Q26 62 13 47Z',a,false);
      p('M43 42 Q61 39 65 46 L55 65 Q45 62 43 52Z',t);
      for(const [x,y] of [[35,29],[48,34],[56,29],[70,36],[32,43],[76,44]])line('M'+x+' '+y+' q6 -4 11 0',a,1.7);eye(22,35,2.7);line('M10 45 Q17 49 26 45',ink,1.5);break;
    default: throw Error('Aquatic art missing: '+id);
  }
}
