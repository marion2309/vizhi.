// Vizhi sound: ambient music + button sounds, generated live with the Web Audio API (no audio files, no copyright issues)
(function(){
const S=localStorage;let ctx,sfxG,musG,on=S.getItem('vizhi_music')!=='off',started=false,step=0;
const get=()=>{if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ctx=new A();sfxG=ctx.createGain();sfxG.gain.value=.5;sfxG.connect(ctx.destination);musG=ctx.createGain();musG.gain.value=on?.6:0;musG.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume();return ctx};
const hz=n=>440*Math.pow(2,(n-69)/12);
function note(dest,m,t,d,type,v,a){a=a||.01;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.05)}
const CH=[[48,55,59,64],[45,52,57,64],[41,48,57,65],[43,50,55,62]],PENT=[72,74,76,79,81,84];
function bar(){const t=ctx.currentTime+.1,ch=CH[step%4];ch.forEach((m,i)=>note(musG,m,t+i*.05,4.2,'sine',.05,1.2));
 for(let i=0;i<8;i++)if(Math.random()<.65)note(musG,PENT[Math.floor(Math.random()*PENT.length)],t+i*.5,1.6,'triangle',.035,.03);step++}
function start(){if(started||!on)return;if(!get())return;started=true;bar();setInterval(bar,4000)}
const play=f=>{if(get())f(ctx.currentTime)};
window.sfx={
 start,isOn:()=>on,
 click:()=>play(t=>{note(sfxG,84,t,.09,'sine',.22,.005);note(sfxG,91,t+.04,.08,'sine',.12,.005)}),
 done:()=>play(t=>[76,81,88].forEach((m,i)=>note(sfxG,m,t+i*.09,.35,'sine',.2,.01))),
 warn:()=>play(t=>{note(sfxG,70,t,.25,'triangle',.25,.01);note(sfxG,65,t+.22,.35,'triangle',.25,.01)}),
 toggle:()=>{on=!on;S.setItem('vizhi_music',on?'on':'off');if(get()){musG.gain.setTargetAtTime(on?.6:0,ctx.currentTime,.2);if(on)start()}return on}
};
addEventListener('pointerdown',()=>start());
document.addEventListener('click',e=>{if(e.target.closest('button,a,summary')&&!e.target.closest('#mus'))sfx.click()},true);
})();
