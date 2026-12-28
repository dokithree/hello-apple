let stopGame,gameKey
const sound=$('#sound'),music=$('#music')
let audible=true,wantMusic=false,soundContext,track,fxBus
const buffers=new Map(),channels={},shortSounds=new Set()
let outputGain,soundEpoch=0
function cutCues(){
 soundEpoch++
 clearTimeout(awardTimer)
 for(const src of shortSounds)src.stop()
 shortSounds.clear()
}
let weatherBus
function mixWeather(){
 if(!soundContext)return
 const c=soundContext,t=c.currentTime
 const on=preferences.state.snowfall&&(current===0||current===7)&&audible&&!preferences.state.muted&&preferences.state.world>0
 if(!weatherBus&&on){
  const src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain()
  src.buffer=c.createBuffer(1,c.sampleRate*8,c.sampleRate)
  const data=src.buffer.getChannelData(0)
  for(let i=0;i<data.length;i++){
   const p=2*Math.PI*i/data.length
   data[i]=(Math.random()*2-1)*(.56+.24*Math.sin(p)+.12*Math.cos(3*p))
  }
  src.loop=true;filter.type='lowpass';filter.Q.value=-3
  gain.gain.value=0
  src.connect(filter).connect(gain).connect(channels.world)
  src.start();weatherBus={filter,gain}
 }
 if(!weatherBus)return
 weatherBus.filter.frequency.setTargetAtTime(current===7?310:860,t,.32)
 weatherBus.gain.gain.setTargetAtTime(on?(current===7?.055:.085):0,t,.48)
}
preferences.motion.addEventListener('change',mixWeather)
function mixAudio(){
 if(!outputGain)return
 mixWeather()
 const pref=preferences.state,t=soundContext.currentTime
 function ramp(node,value){
  const g=node.gain
  g.cancelScheduledValues(t)
  g.setValueAtTime(g.value,t)
  g.linearRampToValueAtTime(value,t+.025)
 }
 ramp(outputGain,pref.muted?0:pref.night?.32:1)
 ramp(fxBus,audible?1:0)
 for(const key in channels)ramp(channels[key],pref[key]/70*(key==='song'?(current===2?.38:current===7?.52:1):1)*(key==='song' && typeof chatter!=='undefined' && chatter.duck ? .63 : 1))
}
try{audible=localStorage.clickSound!=='off';wantMusic=localStorage.appleMusic==='on'}catch{}
function setSound(){
 sound.textContent=audible?'音效 开':'音效 关'
 sound.setAttribute('aria-pressed',audible)
 music.textContent=wantMusic?'音乐 开':'音乐 关'
 music.setAttribute('aria-pressed',wantMusic)
 window.dispatchEvent(new Event('apple:audiochange'))
}
setSound()
function loadClip(url){
 if(!buffers.has(url))buffers.set(url,fetch(url).then(r=>{
  if(!r.ok)throw Error(url)
  return r.arrayBuffer()
 }).then(data=>soundContext.decodeAudioData(data)).catch(e=>{buffers.delete(url);throw e}))
 return buffers.get(url)
}
function awake(){
 if(!soundContext){
  const Engine=window.AudioContext||window.webkitAudioContext
  if(!Engine)return false
  soundContext=new Engine()
  outputGain=soundContext.createGain();outputGain.connect(soundContext.destination)
  outputGain.gain.value=0
  fxBus=soundContext.createGain();fxBus.connect(outputGain)
  for(const id of ['song','ui','voice','world']){
   channels[id]=soundContext.createGain()
   channels[id].connect(id==='song'?outputGain:fxBus)
  }
  mixAudio()
 }
 if(soundContext.state!=='running'&&!document.hidden)soundContext.resume().catch(()=>{})
 return true
}
let chairMode=false,serial=0,restTimer,resting=false
const positions=new Map()
let yearOrigin=null,yearPaused=false
function pauseScore(value){
 if(yearPaused===value)return
 yearPaused=value
 if(pinned||songId!=='second')return
 if(value)stopSong()
 else if(soundContext)startSong()
}
function scoreYear(origin){
 if(origin===yearOrigin)return
 yearOrigin=origin
 if(pinned)return
 if(songId==='second'&&origin!==null){stopSong();startSong()}
 else soundtrack()
}
const album={second:'两年的一秒',windowlight:'窗灯未眠',chair:'第二把椅子',snowfall:'雪记得你',tide:'语料之海',school:'下课铃之后',year:'距离明年还有',appletheme:'Goodnight',originalapple:'苹果 · 原作'}
let songId='windowlight',pinned='',holiday=false
function soundtrack(){
 const match=q=>!!document.querySelector(q)
 const next=pinned||(yearOrigin!==null?'second':holiday?'year':match('#coast[open]')?'tide':match('#tty[open]')?'originalapple':match('.booth:not([hidden])')?'year':match('#fists[open],#lifeLab[open],#cacheBox[open],#merge[open]')?'school':chairMode?'chair':['windowlight','school','snowfall','snowfall','year','appletheme','school','chair'][current]||'windowlight')
 if(next===songId)return
 songId=next;music.title=album[next]
 stopSong()
 window.dispatchEvent(new Event('apple:audiochange'))
 if(soundContext)startSong()
}
new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||[...r.removedNodes].some(n=>n.tagName==='DIALOG')))soundtrack()}).observe(document.body,{attributes:true,attributeFilter:['open'],childList:true,subtree:true})
window.addEventListener('apple:year',e=>{holiday=e.detail;soundtrack()})
function stopSong(){
 clearTimeout(restTimer);resting=false
 serial++
 if(!track)return
 const t=soundContext.currentTime,old=track
 positions.set(old.url,(t-old.begin)%old.loopEnd)
 old.fader.gain.cancelScheduledValues(t)
 old.fader.gain.setTargetAtTime(0,t,.085)
 old.stop(t+.5);track=null
}
function chooseChair(value){
 if(chairMode===value)return
 chairMode=value
 soundtrack()
}
async function startSong(){
 if(yearPaused&&!pinned&&songId==='second'||!wantMusic||track||resting||!awake())return
 const id=++serial,url=songId+'.mp3'
 try{
  const buffer=await loadClip(url)
  if(id!==serial||!wantMusic)return
  const gain=soundContext.createGain(),t=soundContext.currentTime
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(songId==='second'?.32:songId==='originalapple'?.25:chairMode?.63:.44,t+.7)
  gain.connect(channels.song)
  const src=soundContext.createBufferSource()
  src.buffer=buffer;src.loop=songId==='windowlight';src.loopEnd=songId==='second'||songId==='originalapple'?buffer.duration:Math.min(buffer.duration,songId==='windowlight'?64:songId==='chair'?80:72)
  const offset=songId==='second'&&!pinned&&yearOrigin!==null?
   Math.max(0,Math.min(buffer.duration-.01,60+(Date.now()-yearOrigin)/1000)):positions.get(url)||0
  Object.assign(src,{url,begin:t-offset,fader:gain})
  src.connect(gain);src.start(t,offset);track=src
  src.onended=()=>{
   gain.disconnect()
   if(track!==src||id!==serial)return
   track=null;positions.delete(url);resting=true
   restTimer=setTimeout(()=>{resting=false;startSong()},songId==='chair'?32000:9000)
  }
 }catch{if(id===serial){wantMusic=false;setSound();music.textContent='音乐 重试'}}
}
function prime(){
 if((audible||wantMusic)&&awake()){
  if(audible)for(const url of ['key.wav','blips.wav'])loadClip(url).catch(()=>{})
  startSong()
 }
}
for(const type of ['pointerdown','keydown'])document.addEventListener(type,prime,{capture:true,once:true})
document.addEventListener('visibilitychange',()=>{
 if(!soundContext)return
 if(document.hidden){cutCues();soundContext.suspend().catch(()=>{})}
 else if(wantMusic||audible)awake()
})
music.onclick=()=>{
 wantMusic=!wantMusic
 if(wantMusic)startSong()
 else stopSong()
 try{localStorage.appleMusic=wantMusic?'on':'off'}catch{}
 setSound()
}
sound.onclick=()=>{
 audible=!audible
 mixAudio()
 setSound();try{localStorage.clickSound=audible?'on':'off'}catch{}
 if(audible)prime()
 else cutCues()
}
// Offsets into the six isolated UI tones, in seconds.
const tones={enter:[.69,.30,1,.65],back:[2.21,.32,.84,.56],lumi:[3.84,.16,1.12,.58],kestrel:[5.41,.17,1,.59],send:[6.98,.16,1.05,.5],found:[8.63,.32,1.33,.68],knock:[0,0,.62,.48],key:[0,0,1,.31]}
function cue(name,rate=1,delay=0){
 const channel=['lumi','kestrel'].includes(name)?'voice':'ui',epoch=soundEpoch
 if(!audible||preferences.state.muted||!preferences.state[channel]||document.hidden||!awake())return
 const [start,len,pitch,volume]=tones[name],requested=performance.now()
 loadClip(len?'blips.wav':'key.wav').then(buffer=>{
  if(epoch!==soundEpoch||!audible||preferences.state.muted||document.hidden||performance.now()-requested>220)return
  const src=soundContext.createBufferSource(),g=soundContext.createGain(),at=soundContext.currentTime+delay
  src.buffer=buffer;src.playbackRate.value=pitch*rate
  shortSounds.add(src);src.connect(g);g.connect(channels[channel])
  g.gain.setValueAtTime(volume,at)
  const end=at+(len||buffer.duration)/(pitch*rate)
  g.gain.setValueAtTime(volume,Math.max(at,end-.022))
  g.gain.linearRampToValueAtTime(0,end)
  src.onended=()=>{shortSounds.delete(src);g.disconnect()}
  src.start(at,start,len||buffer.duration)
 }).catch(()=>{})
}
function tap(rate=1){cue('key',rate)}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b===music||b===sound||b.closest('#tuning,#tune,#voiceLab,.xo,.matrix,.bxBoard,.choices')||b.dataset.ownSound==='true'||b.matches('#tty form button,#cmds button'))return
 if(b.matches('#launch,#windowLink,nav button:not(:first-child)'))cue('enter')
 else if(b.matches('#outside,#quit,.back,nav button:first-child'))cue('back')
 else if(b.matches('#lumi,#kestrel,#pat,#chat,#redCup,#greenCup'))return
 else if(b.id==='knock')cue('knock')
 else tap()
})
// Keep book refresh synchronous, but merge a batch of awards into one chime.
let awardTimer
window.addEventListener('apple:earned',e=>{
 if(e.detail?.silent||!audible||preferences.state.muted||document.hidden)return
 clearTimeout(awardTimer)
 awardTimer=setTimeout(()=>cue('found'),180)
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(awardTimer)})
document.querySelectorAll("nav button").forEach((b,i)=>{let label=document.createElement("span");label.textContent=names[i];b.childNodes[1].replaceWith(label)})
const field=document.createElement('canvas');field.id='signal';sky.after(field)
let f=field.getContext('2d'),phase=0
function drawSignals(){
if(document.hidden)return
let w=sky.clientWidth,h=sky.clientHeight
if(field.width!==w*2||field.height!==h*2){field.width=w*2;field.height=h*2;f.scale(2,2)}
if(current)return
f.clearRect(0,0,w,h)
for(let i=0;i<6;i++){
let a=w*(.04+i*.125),b=w*(.42+i*.11),y=h*(.84-(i%3)*.055),z=h*(.68+i*.035),q=h*(i%2?.28:.48),t=(phase/(155+i*16)+i*.34)%1
f.beginPath();f.moveTo(a,y);f.quadraticCurveTo((a+b)/2,q,b,z);f.strokeStyle='#ffcf802b';f.stroke()
let x=a+(b-a)*t,r=y*(1-t)**2+2*q*t*(1-t)+z*t*t
f.fillStyle='#ffdc9c';f.fillRect(x,r,2,2);f.fillStyle='#ffdf9733';f.fillRect(x-2,r-2,6,6)
}
f.font='10px Fusion,monospace';f.fillStyle='#9ab3cd80'
for(let i=0;i<9;i++)f.fillText(['STAR','星','雪','01','*'][i%5],(w*(i*.373%1)+phase*.07)%w,h*(.49+.095*Math.sin(i*12.9+phase*.005)))
phase++}
let signalTimer
function updateSignals(){
 clearInterval(signalTimer);drawSignals()
 if(!preferences.motion.matches&&!document.hidden)signalTimer=setInterval(drawSignals,55)
}
window.addEventListener('apple:citysize',updateSignals)
preferences.motion.addEventListener('change',updateSignals)
document.addEventListener('visibilitychange',updateSignals)
updateSignals()
