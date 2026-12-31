// Keep the last decoded frame on screen while the next expression loads.
// Each playback needs its own image element for the single-play WebPs.
const portraits=(()=>{
 const latest=new WeakMap()
 const lumi='home-faces/平常.webp',bird='home-k/01.webp'
 const warm=[]
 const calm=/^home-(?:faces\/(?:平常|温柔浅笑|期待|困倦|认真思考|闭眼满足)|k\/(?:01|02|03|06|08|09|11))\.webp$/
 function idle(src){return !preferences.motion.matches&&calm.test(src)?'idle/'+src:src}
 function syncMotion(){
  for(const img of document.querySelectorAll('img[src^="idle/home-"],img[src^="home-"]')){
   const src=img.getAttribute('src'),base=src.replace(/^idle\//,'')
   if(calm.test(base)&&idle(base)!==src)img.src=idle(base)
  }
 }
 preferences.motion.addEventListener('change',syncMotion)
 // Keep the bytes, never share a playback timeline between separate head pats.
 const patSrc='home-faces/被摸头.webp'
 const repeatPat='home-faces/pat-again.webp'
 const patBytes=new Map()
 function loadPat(path=patSrc){
  if(patBytes.has(path))return patBytes.get(path)
  const request=fetch(path).then(r=>{
   if(!r.ok)throw Error('portrait')
   return r.blob()
  }).catch(()=>{patBytes.delete(path);return null})
  patBytes.set(path,request)
  return request
 }
 async function decode(next,src,repeat=false){
  if(src===patSrc&&location.protocol!=='file:'){
   const data=repeat?await loadPat(repeatPat)||await loadPat():await loadPat()
   if(data){
    const url=URL.createObjectURL(data)
    try{next.src=url;await next.decode();return}
    catch{}finally{URL.revokeObjectURL(url)}
   }
  }
  next.src=idle(src)
  try{await next.decode()}catch(err){
   if(!next.getAttribute('src').startsWith('idle/'))throw err
   next.src=src;await next.decode()
  }
 }
 function preload(src,priority){
  const img=new Image()
  img.fetchPriority=priority
  if(src===patSrc){loadPat();return}
  img.src=idle(src)
  warm.push(img)
 }
 preload(lumi,'high')
 preload(bird,'high')
 if(!navigator.connection?.saveData){
  const ahead=()=>['home-k/08.webp','home-faces/温柔浅笑.webp','home-faces/疑惑.webp'].forEach(src=>preload(src,'low'))
  if(window.requestIdleCallback)window.requestIdleCallback(ahead)
  else setTimeout(ahead,1200)
 }
 // Duration and low-motion frame boundaries in ms, measured on the G-B3 assets.
 const timing={"home-faces/困倦.webp":[4000,[120,280,400,840,1040,1400,1560,1680,1920,2040,2280,2400,2600,2800,3000,3160,3320,3440,3840]],"home-faces/害羞.webp":[4000,[80,200,400,560,760,1000,1160,1360,1480,1600,1920,2120,2280,2440,2720,2840,2960,3160,3280,3440,3640,3760,3880]],"home-faces/平常.webp":[4000,[80,240,360,480,640,760,880,1240,1480,1600,1760,1920,2120,2280,2520,3040,3160,3280,3400,3560,3760,3920]],"home-faces/开怀笑.webp":[4000,[120,360,560,1040,1280,1560,1800,2000,2120,2320,2480,2800,3040,3240,3440,3680,3840]],"home-faces/憋笑.webp":[4000,[80,240,360,480,640,760,920,1240,1480,1600,1760,1920,2120,2280,2400,3040,3160,3280,3400,3520,3720,3880]],"home-faces/期待.webp":[4000,[80,200,320,480,640,1000,1240,1480,1640,1760,1880,2000,2200,2480,2600,2720,2920,3080,3280,3400,3520,3840]],"home-faces/温柔浅笑.webp":[4000,[200,480,880,1240,1480,1600,1760,1920,2120,2280,2400,3080,3280,3400,3520,3640,3800,3920]],"home-faces/疑惑.webp":[4000,[80,240,360,480,640,880,1400,1600,1920,2120,2280,2400,2520,2840,3160,3280,3400,3640,3880]],"home-faces/被戳脸.webp":[2320,[120,440,800,960,1120,1280,1600,1720]],"home-faces/被摸头.webp":[2960,[120,400,680,800,920,1040,1240,1360,1480,1600,1880,2240,2360,2600,2840]],"home-faces/认真思考.webp":[4000,[240,400,640,840,1240,1360,1600,1720,1920,2120,2320,2520,2720,2840,3040,3200,3320,3520,3640,3840]],"home-faces/闭眼满足.webp":[4000,[240,360,480,640,760,880,1240,1360,1480,1600,1760,1920,2120,2280,2520,2840,3000,3280,3480,3640,3880]],"home-faces/鼓脸生气.webp":[4000,[280,400,640,880,1240,1480,1600,1760,1920,2160,2360,2520,3080,3280,3400,3600,3720,3880]],"home-k/01.webp":[3401,[100,200,300,400,900,1000,1200,1350,1500,1600,1750,1850,1950,2250,2500,2750,3150,3250]],"home-k/02.webp":[3002,[100,200,500,650,750,900,1100,1300,1600,1750,2050,2250,2400,2700]],"home-k/03.webp":[3650,[300,750,900,1000,1100,1250,1350,1500,1650,1950,2550,2700,2800,3000,3150,3250,3350,3450]],"home-k/04.webp":[3350,[200,300,450,800,900,1000,1150,1300,1500,1650,1950,2350,2500,2650,3150,3250]],"home-k/05.webp":[2401,[250,500,1100,1250,1500,1650,1750,1850,1950,2050,2200,2300]],"home-k/06.webp":[3752,[200,600,900,1000,1200,1300,1500,1600,1850,2550,2700,2800,2900,3050,3200,3300,3400,3550]],"home-k/07.webp":[3050,[200,450,600,850,1050,1400,1500,1650,1750,1950,2050,2150,2350,2500,2750]],"home-k/08.webp":[3000,[800,1000,1200,1350,1450,1600,1750,2050,2200,2300,2400,2600]],"home-k/09.webp":[3650,[100,500,650,900,1050,1250,1400,1500,1650,1750,1900,2000,2150,2400,2550,2750,2850,3300,3500]],"home-k/10.webp":[4852,[150,300,450,550,750,850,950,1050,1150,1450,1600,1850,1950,2200,2350,2450,2650,2800,2950,3150,3300,3450,3800,4050,4200,4350,4450,4600]],"home-k/11.webp":[2901,[100,250,500,800,900,1050,1150,1250,1350,1500,1650,1850,2100,2200,2350,2700,2800]],"home-k/12.webp":[3500,[100,250,350,500,700,1150,1300,1400,1500,1600,1700,1800,1950,2150,2300,2400,2500,2650,3250,3400]],"home-k/13.webp":[3350,[150,350,450,550,650,750,850,1050,1250,1400,1500,1700,1850,2000,2100,2250,2600,2700,2850,3050,3150]],"home-k/14.webp":[6502,[300,600,750,900,1050,1250,1400,1650,1850,2000,2250,2400,2550,2800,3100,3250,3500,3600,3750,3850,3950,4100,4250,4800,5200,5350,5450,5550,5650,5800,5900,6000,6100,6200,6350]],"home-k/15.webp":[5250,[850,1050,1150,1300,1400,1700,1800,2000,2100,2450,2600,2700,2800,2950,3100,3200,3300,3400,3600,3750,4950,5100]],"home-k/16.webp":[6350,[150,300,400,600,750,850,1150,1300,1450,1700,1800,1950,2450,2650,2850,3000,3250,3400,3550,3650,3750,3900,4100,4250,4500,4650,4850,5000,5650,5850,6250]]}
 // Levels: reset, ambience, command, touch/dialogue, combo.
 function hold(src){
  if(src===lumi||src===bird)return 0
  if(/疑惑|认真思考|\/(03|04|06)\./.test(src))return 500
  if(/害羞|开怀笑|鼓脸生气|\/(05|07|13|14)\./.test(src))return 1200
  return 800
 }
 function cancel(img){
  const track=latest.get(img)
  if(!track)return
  clearTimeout(track.timer)
  track.pending=null
  latest.delete(img)
 }
 function swap(old,src,alt,level=2,onShow,petting=false){
  if(!old)return
  let t=latest.get(old)
  if(!t){
   t={src:'',start:0,level:0}
   latest.set(old,t)
  }
  if(t.pending?.level===4&&level<4){
   t.pending.after={src,alt,level,onShow}
   return
  }
  if(t.pending?.src===src){
   Object.assign(t.pending,{alt,level:Math.max(level,t.pending.level),onShow,after:null})
   return
  }
  clearTimeout(t.timer)
  t.pending=null
  const now=performance.now(),age=now-t.start
  const [duration,beats]=timing[t.src]||[0,[]]
  const protectedStory=t.level===4&&age<duration
  if(t.src===src&&src!==patSrc&&age<duration&&(!protectedStory||level===4)){
   t.level=Math.max(level,t.level)
   onShow?.()
   return
  }
  const job=t.pending={src,alt,level,onShow,petting}
  const next=new Image()
  next.id=old.id
  // Frame 2 is fully closed. Frame 67 starts opening at 2720 ms.
  const repeat=petting&&src===patSrc&&t.src===patSrc&&age>=80&&age<2720
  decode(next,src,repeat).then(()=>{
   if(t.pending!==job||!old.isConnected)return
   const elapsed=performance.now()-t.start
   let wait=0
   if(protectedStory)wait=duration-elapsed
   else if(!job.petting&&job.level<=t.level&&elapsed<duration){
    const earliest=Math.max(hold(t.src),elapsed)
    const beat=beats.find(ms=>ms>=earliest)
    wait=Math.min(beat??duration,earliest+140)-elapsed
   }
   function commit(){
    if(t.pending!==job||!old.isConnected)return
    t.pending=null
    next.alt=job.alt
    old.replaceWith(next)
    latest.delete(old)
    latest.set(next,{src,start:performance.now()-(repeat?80:0),level:job.level})
    if(src===patSrc&&!navigator.connection?.saveData)loadPat(repeatPat)
    job.onShow?.()
    if(job.after){
     const a=job.after
     swap(next,a.src,a.alt,a.level,a.onShow)
    }
   }
   if(wait>0)t.timer=setTimeout(commit,Math.ceil(wait))
   else commit()
  },()=>{
   if(t.pending!==job||!old.isConnected)return
   t.pending=null
   if(job.after){
    const a=job.after
    swap(old,a.src,a.alt,a.level,a.onShow)
   }else job.onShow?.()
  })
 }
 let warmed=false
 function warmPets(){
  if(warmed||navigator.connection?.saveData)return
  warmed=true
  const load=()=>['home-faces/被摸头.webp','home-k/07.webp','home-k/12.webp'].forEach(src=>preload(src,'low'))
  if(window.requestIdleCallback)window.requestIdleCallback(load)
  else setTimeout(load,800)
 }
 function duration(src){return timing[src]?.[0]||0}
 // One independent lifetime per actor. A pending decode can outlive its scene.
 function reaction(){
  let timer,version=0,until=0,finish
  function stop(){
   version++
   clearTimeout(timer)
   finish=null
   until=0
  }
  function arm(){
   clearTimeout(timer)
   timer=setTimeout(finish,Math.ceil(until-performance.now()))
  }
  function play(img,src,alt,level,rest,petting){
   stop()
   const ticket=version
   swap(img,src,alt,level,()=>{
    if(ticket!==version||!rest)return
    until=Math.max(until,performance.now()+Math.max(5200,duration(src)+150))
    finish=()=>{
     if(ticket!==version)return
     stop()
     rest()
    }
    arm()
   },petting)
  }
  return {play,stop}
 }
 // Ordinary artwork sets the body scale. Extra artwork grows above the baseline.
 const metrics=Object.freeze({
  lumi:Object.freeze({width:392,height:392}),
  kestrel:Object.freeze({width:209,height:222})
 })
 for(const [name,{width,height}] of Object.entries(metrics)){
  document.documentElement.style.setProperty('--portrait-'+name,String(width/height))
 }
 // The scene supplies a regular seat and optional headroom limit for fixed canvases.
 function drawAt(ctx,img,actor,center,bottom,seatWidth,seatHeight,maxHeight=Infinity){
  const base=metrics[actor]
  if(!img.naturalWidth||!img.naturalHeight)return
  const width=Math.min(seatWidth,seatHeight*base.width/base.height,maxHeight*img.naturalWidth/img.naturalHeight)
  const height=width*img.naturalHeight/img.naturalWidth
  ctx.drawImage(img,center-width/2,bottom-height,width,height)
 }
 return {metrics,drawAt,calm:src=>calm.test(src),idle,swap,cancel,lumi,bird,warmPets,reaction,duration}
})()
