// Small voiced pulses. The carrier, resonances and envelope are generated locally.
const chatter=(()=>{
 const key='apple.voices.1'
 const colors=[
  [['棉花糖',315,1,.34],['小水滴',379,1.55,.51],['暖灯',266,.68,.26]],
  [['短波',234,2.2,.53],['红隼',287,1.82,.73],['旧电台',195,2.76,.35]]
 ]
 const classic=i=>({tone:0,pitch:100,speed:i?115:100,grain:i?34:10,density:i?61:50})
 const defaults=i=>({...classic(i),pitch:i?88:86,speed:i?103:94,grain:i?22:6,density:i?36:30})
 const profiles=[defaults(0),defaults(1)]
 const ranges={tone:[0,2],pitch:[70,135],speed:[65,150],grain:[0,90],density:[25,100]}
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  profiles.forEach((p,i)=>{for(const [k,[min,max]] of Object.entries(ranges)){
   const v=saved?.[i]?.[k]
   if(Number.isInteger(v)&&v>=min&&v<=max)p[k]=v
  }})
 }catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(profiles));return true}catch{return false}}
 let active=null,duck=false
 function stop(scope){
  const a=active
  if(!a||scope&&scope!==a.scope)return
  active=null;clearTimeout(a.timer)
  for(const src of a.sources){src.stop();shortSounds.delete(src)}
  a.move?.cancel();a.reveal?.();a.el?.removeAttribute('data-talking')
  if(duck){duck=false;mixAudio()}
  a.done?.()
 }
 function allowed(){return audible&&!preferences.state.muted&&preferences.state.voice>0&&!document.hidden}
 function pulse(a,base,end,len,accent,seed){
  if(!allowed()||!awake())return
  const c=soundContext,n=Math.ceil(c.sampleRate*len),buf=c.createBuffer(1,n,c.sampleRate),pcm=buf.getChannelData(0)
  const [,hz,res,bright]=colors[a.i][a.p.tone],grit=a.p.grain/100
  let phase=0,hold=0
  for(let j=0;j<n;j++){
   const x=j/n,env=Math.min(1,x*10,(1-x)*(a.i?5:3))
   phase+=2*Math.PI*hz*a.p.pitch/100*(base+(end-base)*x)/c.sampleRate
   const wave=Math.sin(phase+res*Math.sin(phase*(1+(seed%3)*.025))*.55)+bright*(a.old?1:.56)*Math.sin(phase*2.01+Math.sin(phase)*.5)
   if(j%Math.max(1,Math.round(c.sampleRate/7000))===0)hold=Math.round(wave*5)/5
   pcm[j]=env*accent*.093*a.volume*((1-grit)*wave+grit*hold+grit*.10*Math.sin(phase*6.8))
  }
  const src=c.createBufferSource();src.buffer=buf;spatial(src,channels.voice,a.i?.18:-.18)
  shortSounds.add(src);a.sources.add(src)
  src.onended=()=>{a.sources.delete(src);shortSounds.delete(src);src.disconnect()}
  src.start()
 }
 // Schedule groups of characters, leaving actual silence at punctuation.
 function plan(i,text,p,mood){
  const late=mood==='09'||/困|晚安|哈欠/.test(mood+text),happy=/笑|开心|！/.test(mood+text)
  const unit=(late?92:happy?59:70)*100/p.speed
  const list=[];let credit=1,j=0
  const chars=Array.from(text)
  while(j<chars.length){
   const ch=chars[j],next=chars[j+1]||''
   if(i&&chars.slice(j).join('')==='以上。'){
    list.push({n:j+1,ms:unit*1.7,sound:[1.13,1.03,.066,.95,1]},{n:j+3,ms:unit*2.4,sound:[.9,.66,.082,.95,2]});break
   }
   if(/[，。！？、；：…~～,.!?\s]/.test(ch)){
    list.push({n:++j,ms:unit*(ch==='…'?3.3:/[。！？?!]/.test(ch)?2.3:1.5)})
    credit=1;continue
   }
   const seed=ch.codePointAt(0),base=(late?.84:happy?1.08:1)*(.94+(seed%9)*.015)
   const up=/[？?]/.test(next),long=/[~～]/.test(next),firm=/[！!]/.test(next),tail=/[。…]/.test(next)
   const sound=credit>=.999||up||firm||long||tail
   const len=Math.min(.15,unit*.001*(long?2.6:i?.91:1.2))
   list.push({n:++j,ms:unit*(long?2:1),sound:sound?[base,base*(up?1.45:tail?.74:firm?1.23:long?1.16:i?.88:1.06),len,late?.65:firm?1.2:1,seed]:null})
   credit=(sound?Math.max(0,credit-1):credit)+p.density/100*(chars.length>26?.78:1)
  }
  if(/苹果[。…~～]*$/.test(text)&&list.length){
   const tail=list.filter(part=>part.sound).at(-1)
   if(tail){tail.sound[1]=.62;tail.sound[2]=.15;tail.sound[3]=.54;tail.ms+=110}
  }
  return list
 }
 function speak(scope,el,i,text,opts={}){
  if(scope.tagName==='DIALOG'?!scope.open:document.querySelector('dialog[open]'))return
  stop()
  if(!text||document.hidden||!el?.isConnected)return
  const p={...(opts.profile||profiles[i])},list=plan(i,text,p,opts.mood||'')
  // A leading ellipsis must not swallow every rapid pat.
  if(opts.petting&&!list[0]?.sound){
   const first=list.findIndex(part=>part.sound)
   if(first>0)list.splice(0,first)
  }
  const old=!!opts.old,background=!!opts.background||scope.id==='fists'
  const a=active={old,volume:old?1:background?.27:.5,scope,el,i,p,sources:new Set(),done:opts.done}
  if(opts.listen&&/[？?]$/.test(text)){
   list.push({n:Array.from(text).length,ms:185},{n:Array.from(text).length,ms:125,answer:true})
  }
  const total=list.reduce((s,e)=>s+e.ms,0),factor=Math.min(1,(opts.limit||4200)/total)
  const node=el.lastChild,original=node?.nodeValue
  let show=()=>{}
  if(!preferences.motion.matches&&node?.nodeType===3&&original.endsWith(text)){
   const head=original.slice(0,-text.length),chars=Array.from(text)
   const rest=document.createElement('i');rest.setAttribute('aria-hidden','true')
   rest.style.cssText='visibility:hidden;font:inherit;display:inline'
   el.append(rest)
   show=n=>{node.nodeValue=head+chars.slice(0,n).join('');rest.textContent=chars.slice(n).join('')}
   a.reveal=()=>{node.nodeValue=original;rest.remove()}
  }
  el.dataset.talking='yes'
  if(!preferences.motion.matches&&opts.face?.animate)a.move=opts.face.animate([{translate:'0 0'},{translate:'0 -2px'},{translate:'0 0'}],{duration:360,iterations:Math.min(4,Math.ceil(total/360))})
  let j=0,last=-Infinity
  const hour=new Date().getHours(),soft=hour>=23||hour<6
  function step(){
   if(active!==a)return
   if(!el.isConnected||scope.tagName==='DIALOG'&&!scope.open||scope.tagName!=='DIALOG'&&document.querySelector('dialog[open]')||j>=list.length||document.hidden){stop();return}
   const part=list[j++];show(part.n)
   const time=performance.now()
   if(part.answer&&allowed()){
    pulse({...a,p:profiles[1-i],i:1-i},.91,1.05,.086,.44,2)
    if(!preferences.motion.matches)opts.listen.animate?.([{translate:'0 0'},{translate:'0 2px'},{translate:'0 0'}],{duration:230})
   }
   if(part.sound&&allowed()&&time-last>(old?46:background?215:122)&&(old||j<=(background?13:23)||i&&j===list.length)){
    if(!duck){duck=true;mixAudio()}
    const [start,end,len,amp,seed]=part.sound
    pulse(a,start,end,len,amp*(soft?.68:1),seed);last=time
    opts.beat?.(seed)
   }
   a.timer=setTimeout(step,Math.max(18,part.ms*factor,j===list.length&&part.sound?part.sound[2]*1000:0))
  }
  step()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 document.addEventListener('close',e=>stop(e.target),true)
 document.addEventListener('pointerdown',e=>{if(active?.el.contains(e.target))stop()},true)
 document.addEventListener('keydown',e=>{if(active&&e.key==='Escape')stop()},true)
 return {profiles,classic,defaults,ranges,colors,speak,stop,save,allowed,get duck(){return duck}}
})()

// Short interface effects share a single UI bus and a rate limit across both lanes.
const gameFx=(()=>{
 let last=-Infinity
 function shine(el,delay=0,duration=260){
  if(!el?.animate||preferences.motion.matches||document.hidden)return
  el.animate([{filter:'brightness(1)'},{filter:'brightness(1.75)',offset:.26},{filter:'brightness(1)'}],{duration,delay})
 }
 function hit(kind,value=0){
  const now=performance.now()
  if(now-last<66||!audible||preferences.state.muted||!preferences.state.ui||document.hidden||!awake())return
  last=now
  const table={
   merge:[280,350+Math.min(10,Math.log2(Math.max(2,value)))*56,.115,.077],
   bite:[375,925,.098,.075],mine:[1300,450,.09,.044,.6],flag:[520,460,.046,.06],
   flap:[570,185,.086,.037,.76],gate:[610,1110,.15,.06],edge:[1080,470,.15,.05,.28],
   cross:[320,155,.065,.081],ring:[605,430,.083,.071],
   ready:[195,110,.19,.067,.1],hand:[650,118,.126,.093,.34],
   push:[162,86,.15,.069,.48],bay:[320,713,.17,.076,.08],
   light:[[285,405,520,695][value],[285,405,520,695][value]*.94,.24,.073]
  }
  const [start,end,len,gain,noise=0]=table[kind]
  const c=soundContext,buf=c.createBuffer(1,Math.ceil(c.sampleRate*len),c.sampleRate),arr=buf.getChannelData(0)
  let phase=0,smooth=0
  for(let j=0;j<arr.length;j++){
   const t=j/arr.length
   phase+=2*Math.PI*(start+(end-start)*t)/c.sampleRate
   smooth=.74*smooth+.26*(Math.random()*2-1)
   const beat=kind==='ready'?t*2%1:t
   arr[j]=gain*Math.min(1,beat*35)*(1-beat)**1.35*((1-noise)*(Math.sin(phase)+.21*Math.sin(phase*2))+noise*3*smooth)
  }
  const src=c.createBufferSource();src.buffer=buf;src.connect(channels.ui)
  shortSounds.add(src);src.onended=()=>{shortSounds.delete(src);src.disconnect()};src.start()
 }
 return {hit,shine}
})()
