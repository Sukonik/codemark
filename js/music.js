// Three original procedural instrumental loops. No external files, no licensed melodies.
import * as G from './state.js';
const TRACKS=[
 {name:'Emberwell Hearth',tempo:92,notes:[60,64,67,64,62,65,69,65,60,64,67,72,69,67,64,62],bass:[48,48,50,50,48,48,45,43]},
 {name:'Saltby Breeze',tempo:112,notes:[67,0,69,71,74,71,69,0,67,64,67,69,71,69,64,0],bass:[43,43,45,45,43,43,40,38]},
 {name:'Cairn Lanterns',tempo:84,notes:[57,60,64,67,65,64,60,0,57,60,64,69,67,65,62,60],bass:[45,45,41,41,45,45,43,40]}
];
let ctx=null,master=null,timer=null,index=0,step=0,next=0,playing=false,token=0;
const $=id=>document.getElementById(id);
function render(){const p=$('musicPlay'),t=$('musicTrack');if(p){p.textContent=playing?'Ⅱ':'▶';p.setAttribute('aria-label',playing?'Pause music':'Play music');}if(t){t.textContent=TRACKS[index].name;t.title=TRACKS[index].name;}}
function tone(note,start,dur,gain,type='sine'){
 if(!note)return;
 const o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.value=440*2**((note-69)/12);
 a.gain.setValueAtTime(0,start);a.gain.linearRampToValueAtTime(gain,start+.025);a.gain.exponentialRampToValueAtTime(.0001,start+dur);o.connect(a);a.connect(master);o.start(start);o.stop(start+dur+.02);o.onended=()=>{o.disconnect();a.disconnect();};
}
function schedule(){if(!playing||!ctx)return;const tr=TRACKS[index],beat=60/tr.tempo/2;while(next<ctx.currentTime+.12){if(next<ctx.currentTime-.5){next=ctx.currentTime+.03;break;}const i=step%tr.notes.length;tone(tr.notes[i],next,beat*.85,.065,'triangle');if(step%2===0)tone(tr.bass[Math.floor(step/2)%tr.bass.length],next,beat*1.75,.045);step++;next+=beat;}}
export function stopMusic(){token++;playing=false;if(timer!==null)clearInterval(timer);timer=null;if(master&&ctx)master.gain.setValueAtTime(0,ctx.currentTime);render();}
async function play(){if(!G.S?.audio?.soundtrack)return;const id=++token;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Audio unavailable');if(!ctx){ctx=new AC();master=ctx.createGain();master.connect(ctx.destination);}await ctx.resume();if(id!==token||!G.S?.audio?.soundtrack)return;master.gain.setValueAtTime(.7,ctx.currentTime);next=ctx.currentTime+.04;playing=true;if(timer!==null)clearInterval(timer);timer=setInterval(schedule,40);schedule();render();}catch{stopMusic();if($('musicTrack'))$('musicTrack').textContent='Audio unavailable';}}
function change(dir){const was=playing;stopMusic();index=(index+dir+TRACKS.length)%TRACKS.length;step=0;render();if(was)void play();}
export function bindMusic(){stopMusic();step=0;const p=$('musicPlay');if(!p)return;p.onclick=()=>{if(playing){stopMusic();return;}if(!G.S.audio.soundtrack)G.preferAudio('soundtrack',true);void play();};$('musicPrev').onclick=()=>change(-1);$('musicNext').onclick=()=>change(1);render();}
G.on((type,info)=>{if(type==='addon-settings'&&info?.key==='soundtrack'&&!info.value)stopMusic();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMusic();});
window.addEventListener('pagehide',stopMusic);
