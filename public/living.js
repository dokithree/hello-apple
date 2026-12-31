const living=(()=>{
 const still=()=>preferences.motion.matches
 function fx(id,x=0){
  if(!audible||document.hidden||preferences.state.muted||!preferences.state.world||!awake())return
  const c=soundContext
  function note(hz,len,vol,delay=0){
   const n=Math.ceil(c.sampleRate*len),buf=c.createBuffer(1,n,c.sampleRate),a=buf.getChannelData(0)
   let prev=0
   for(let j=0;j<n;j++){
    const t=j/c.sampleRate,p=t/len
    prev=.65*prev+.35*(2*Math.random()-1)
    a[j]=vol*Math.min(t*700,1)*Math.exp(-5*p)*(hz?Math.sin(6.283*hz*t)+.24*Math.sin(10.2*hz*t):prev*(.6+.4*Math.cos(83*t)))
   }
   const s=c.createBufferSource();s.buffer=buf;spatial(s,channels.world,x);shortSounds.add(s);s.onended=()=>shortSounds.delete(s);s.start(c.currentTime+delay)
  }
  if(id===1){note(1120,.32,.087);note(1640,.24,.04,.035)}
  else if(id===2)note(1840,.55,.063)
  else if(id===4){note(0,.08,.42);note(0,.13,.34,.088);note(420,.07,.08,.088)}
  else if(id===5){note(810,.07,.08);note(570,.11,.07,.06)}
  else if(id===6)for(let j=0;j<3;j++)note(0,.21,.18,j*.11)
  else if(id===8){note(0,.06,.18);note(0,.09,.14,.052)}
  else if(id===7)note(280,.15,.16)
  else {note(0,id===3?.32:.19,.27);note(0,.19,.21,id===3?.08:.19)}
 }
 function box(title,content){
  const d=document.createElement('dialog');d.className='liveB'
  d.innerHTML='<header>'+title+'<button aria-label="关闭">×</button></header>'+content+'<p aria-live="polite"></p>'
  page.append(d);d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove()
  d.showModal();return d
 }
 let guess=0
 const cursor='<i class="arrowB" aria-hidden="true"></i>'
 function sound(room,say,finish){
  const n=guess++%5,items=['纸袋','杯盖','窗框','书页'],targets=['.bag128','#greenCup','.glass128','#littlePane']
  let ready=false,timer,closed=false
  const added=[]
  for(const [cls,label] of [['bag128','纸袋'],['glass128','窗框'],['repeat128','再听一次']]){
   const b=document.createElement('button');b.className=cls;b.setAttribute('aria-label',label);b.textContent=cls==='repeat128'?'↻ 再听':'';room.append(b);added.push(b)
  }
  const nodes=targets.map(x=>room.querySelector(x)),miss=new Set()
  function stop(){
   if(closed)return
   closed=true;clearTimeout(timer);room.removeEventListener('click',click,true)
   nodes.forEach(b=>{b?.classList.remove("ring128");if(b)b.style.animation=""});added.forEach(b=>b.remove());finish()
  }
  function play(){
   ready=false;clearTimeout(timer);nodes.forEach(b=>b?.classList.remove('ring128'))
   say('Lumi','疑惑','听，第二声是哪里来的？');fx(7)
   timer=setTimeout(()=>{
    if(!room.isConnected||document.hidden)return stop()
    ready=true;fx(n===4?7:n,[.4,-.4,.1,-.35,.4][n])
    nodes[n]?.classList.add("ring128");if(still()&&nodes[n])nodes[n].style.animation="none"
    say('Lumi','期待',['有点皱巴巴的。','尾音圆圆的。','像从外面传来的。','好轻，像一阵风。','两声一模一样……试试排除法？'][n])
   },1100)
  }
  function click(e){
   const b=e.target.closest('button')
   if(!b)return
   const i=b.id==='redCup'?1:nodes.indexOf(b)
   if(i<0&&b!==added[2])return stop()
   e.stopImmediatePropagation()
   if(b===added[2])return play()
   if(!ready)return
   if(i!==n){
    miss.add(i);fx(i);say('Kestrel','思考',items[i]+'的声音是这样的。再听听？')
    if(miss.size!==4)return
   }
   stop();fx(n===4?7:n)
   if(n===4)say('Kestrel','浅笑','我把第一声复制了一遍。','开怀笑')
   else say('Lumi','开怀笑',['袋子里还有半个苹果！','杯盖落回去了。','窗外那只小家伙又来了。','风替你翻了一页。'][n],'浅笑')
  }
  room.addEventListener('click',click,true);play();return stop
 }
 function race(d,a,finish){
  const row=d.querySelector('.choices'),goal=row.querySelector('[data-m="'+a+'"]'),voice=d.querySelector('.voice')
  const left=goal.getBoundingClientRect().left-row.getBoundingClientRect().left+goal.offsetWidth/2
  const timers=[],els=[]
  function later(ms,f){timers.push(setTimeout(()=>{if(d.open&&!document.hidden)f()},ms))}
  for(let i=0;i<2;i++){
   row.insertAdjacentHTML('beforeend',cursor)
   const b=row.lastChild;els.push(b);b.style.left=(left+i*14-10)+'px';b.style.background=i?'#ff9987':'#adff86'
   if(!still())b.animate((i?[52,52,0,0,-13,0,8]:[-34,-30,-26,-5,12,0,-8]).map((x,j)=>({offset:[0,.25,.4,.5,.83,.91,1][j],opacity:i&&j<2?0:1,transform:'translate('+x+'px,'+(j===4?-9:0)+'px)'})),2400)
  }
  later(2100,()=>{fx(5);voice.textContent='× % # ？'})
  later(2500,()=>{voice.textContent='Kestrel　……';d.querySelector('img').src='home-k/11.webp'})
  later(3200,()=>voice.textContent='Kestrel　禁止场外干扰。以上。')
  later(4500,()=>{voice.textContent='Lumi　明明是你先来的！';els.forEach(e=>e.remove())})
  const img=d.querySelector('img'),src=img.src
  function stop(){timers.forEach(clearTimeout);els.forEach(e=>e.remove());if(img.src.endsWith('/11.webp'))img.src=src;d.removeEventListener('close',stop)}
  later(5800,()=>{stop();finish?.()});d.addEventListener('close',stop);return stop
 }
 function idle(el){
  if(still()||document.hidden)return
  for(let i=0;i<2;i++){
   el.insertAdjacentHTML('beforeend',cursor)
   const b=el.lastChild;b.style.cssText='top:26%;left:calc(42% + '+i*23+'px);background:'+(i?'#ff9585':'#acf58a')
   const anim=b.animate((i?[0,0,8,8,16,16,-16,-16]:[0,8,8,16,16,24,24,16]).map(x=>({transform:'translateX('+x+'px)'})),{duration:3900,easing:'steps(14)'})
   anim.onfinish=()=>b.remove()
  }
 }
 let memory=0,shot=false
 try{shot=localStorage.getItem('apple.bird126')==='1'}catch{}
 function bird(host){
  const b=document.createElement('span');b.className='birdB';b.setAttribute('aria-hidden','true')
  b.innerHTML='<svg viewBox="0 0 16 14" shape-rendering="crispEdges"><path fill="#432c36" d="M4 1h6v2h2v7h2v2h2v1H7v-1H4V9H3V4h1z"/><path fill="#ca774b" d="M4 3h6v3H4zm4 3h3v3h2v2H8z"/><path fill="#ffe3ac" d="M3 5h4v6H5V9H3z"/><path fill="#ffc74f" d="M1 5h3v1H1zm5 7h1v2H6zm3 0h1v2H9z"/><path d="M5 3h1v2H5z"/></svg>'
  host.append(b);return b
 }
 function roof(stage,pair,say,reset){
  let timer,run=false
  function stop(){
   clearTimeout(timer);pair.querySelectorAll('.arrowB,.birdB,.countB,.feather128').forEach(b=>b.remove())
   if(run){memory=Date.now();reset();chatter.stop(stage);run=false}
  }
  stage.addEventListener('click',e=>{if(run&&pair.contains(e.target)){e.stopPropagation();stop();memory=0}else stop()},true)
  function start(){
   run=true
   const back=Date.now()-memory<90000
   let prior=false;try{prior=!shot&&!!localStorage.getItem('apple.photo126')}catch{}
   const seq=[
    [2400,()=>{say('Lumi','期待',back?'刚才说要重拍一张，对吧？':prior?'这次，照着那幅画拍一张吧。':'羽毛歪了。再往左一点点。','盯',true)
     pair.insertAdjacentHTML('beforeend',cursor);const a=pair.lastChild
     if(!still()){
     const feather=document.createElement('i');feather.className='feather128';pair.querySelectorAll('button')[1].append(feather)
     feather.animate([{transform:'translate(0,0)'},{transform:'translate(-3px,2px)'},{transform:'translate(2px,-1px)'},{transform:'none'}],{delay:720,duration:1280,easing:'steps(5)'})
     }
     if(!still())a.animate([{left:'32%'},{left:'89%'},{left:'87%'},{left:'89%'}],2100)}],
    [2300,()=>say('Kestrel','认真','这是第三次一点点了。','憋笑',true)],
    ...[3,2,1].map(t=>[1000,()=>{if(t===3){pair.querySelector('.feather128')?.remove();pair.querySelector('.arrowB')?.remove();pair.insertAdjacentHTML('beforeend','<span class="countB"></span>')}pair.lastChild.textContent=t;if(t===1){fx(6,.44);const b=bird(pair);if(!still())b.animate([{transform:'translate(70px,-65px)'},{transform:'none'}],920)}}]),
    [2750,()=>{pair.querySelectorAll('.countB,.birdB').forEach(b=>b.remove());fx(4);if(!still())pair.animate([{filter:'brightness(2)'},{filter:'none'}],220)
     shot=true;try{localStorage.setItem('apple.bird126','1')}catch{}
     say('Lumi','开怀笑','现在有两只 Kestrel 了。','红隼落头顶',true)}],
    [2400,()=>say('Kestrel','红隼落头顶','建议对其中一只重命名。','憋笑',true)],
    [2250,()=>say('Lumi','疑惑','那你想叫什么？','红隼落头顶',true)],
    [2400,()=>say('Kestrel','放空','……','开怀笑',true)]
   ]
   function next(){
    if(!stage.isConnected||document.hidden||stage.classList.contains('playing'))return stop()
    if(!seq.length){stop();memory=0;bird(pair).classList.add('perchB');return}
    const [ms,f]=seq.shift();f();timer=setTimeout(next,ms)
   }
   next()
  }
  return {stop,start,get back(){return Date.now()-memory<90000}}
 }
 function photo(){
 const d=box('同一扇窗　/　两张画','<div class="picB art130"><canvas width="800" height="400"></canvas><canvas width="800" height="400"></canvas>'+cursor+'</div><div class="pick130"><button>Lumi 的画</button><button>Kestrel 的画</button><button>叠画</button></div><input aria-label="对齐窗棂" type="range" min="-44" max="44" value="26"><button class="saveB" hidden>沿窗景回到街上 ›</button>')
 const pic=d.querySelector('.picB'),layers=[...pic.querySelectorAll('canvas')],s=d.querySelector('input'),p=d.querySelector('p'),end=d.querySelector('.saveB'),tabs=[...d.querySelectorAll('.pick130 button')]
 let mode=2,done=false,start,value,last=0
 layers.forEach((can,i)=>{
 const g=can.getContext('2d'),bg=g.createLinearGradient(0,0,0,400)
 bg.addColorStop(0,i?'#202e58':'#70475a');bg.addColorStop(1,i?'#8eb8c4':'#ffc47b')
 g.fillStyle=bg;g.fillRect(0,0,800,400)
 g.fillStyle=i?'#e7f8ff':'#ffedba';g.beginPath();g.arc(i?635:165,83,34,0,Math.PI*2);g.fill()
 for(let n=0;n<26;n++){
 const x=n*34-22,y=145+n*79%112
 g.fillStyle=i?'#253654':'#604051';g.beginPath();g.moveTo(x,410);g.lineTo(x+2,y);g.lineTo(x+34,y-3);g.lineTo(x+37,410);g.fill()
 for(let k=0;k<5;k++){g.fillStyle=k%2?'#ffda87':'#b6dee0';g.fillRect(x+8+k%2*12,y+10+k*23,7,10)}
 }
 g.fillStyle='#fff8db';for(let n=0;n<105;n++){g.beginPath();g.arc(n*293%800,n*113%365,1+n%3,0,7);g.fill()}
 g.fillStyle='#202138';g.fillRect(396,0,8,400);g.fillRect(0,378,800,22)
 g.strokeStyle='#f7d695';g.lineWidth=4;g.beginPath()
 if(!i){g.moveTo(90,100);g.quadraticCurveTo(115,92,124,111);g.quadraticCurveTo(130,95,159,96)}
 else{g.moveTo(650,128);g.quadraticCurveTo(689,116,696,71);g.quadraticCurveTo(659,80,650,128);g.lineTo(641,139)}
 g.stroke()
 g.save();g.beginPath();g.rect(i?400:340,268,60,110);g.clip();g.fillStyle='white'
 for(const x of [387,413]){g.beginPath();g.ellipse(x,331,24,31,0,0,7);g.fill()}
 g.beginPath();g.ellipse(409,291,12,5,-.65,0,7);g.fill();g.restore()
 const im=new Image();im.onload=()=>portraits.drawAt(g,im,i?'lumi':'kestrel',i?194:604,384,320,320,376);im.src=i?'home-faces/开怀笑.webp':'home-k/15.webp'
 })
 function render(){
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
 layers[0].hidden=mode===1;layers[1].hidden=mode===0
 layers[1].style.transform='translateX('+(mode===2?s.value:0)+'%)'
 layers[1].style.maskImage=mode===2?'linear-gradient(to right,black 49%,transparent 51%)':'none'
 s.hidden=mode!==2||done;end.hidden=mode!==2||!done
 pic.classList.toggle('foundB',done&&mode===2)
 p.textContent=[shot?'Lumi　我画了落在你头上的那只鸟。':'Lumi　要是有只鸟停在你头上……','Kestrel　你画鸟的时候，我在画你。以上。',done?'《三个人和一只鸟》　Lumi　原来你也在照片里呀。':'拖动画面，让两半白苹果合在一起。'][mode]
 }
 tabs.forEach((b,i)=>b.onclick=()=>{mode=i;render();fx(3)})
 function align(){
 if(done||mode!==2)return
 if(performance.now()-last>210){fx(3);last=performance.now()}
 if(Math.abs(+s.value)<=2){
 s.value=0;done=true;fx(4)
 try{localStorage.setItem('apple.photo126','1')}catch{}
 }
 render()
 if(done&&!still())pic.querySelector('.arrowB').animate([0,-16,18,-12,8,0].map(x=>({transform:'rotate('+x+'deg)'})),850)
 }
 s.oninput=align;render()
 pic.onpointerdown=e=>{pic.setPointerCapture(e.pointerId);start=e.clientX;value=+s.value}
 pic.onpointermove=e=>{if(pic.hasPointerCapture(e.pointerId)&&mode===2&&!done){s.value=value+100*(e.clientX-start)/pic.clientWidth;align()}}
 end.onclick=()=>{const c=layers[0].cloneNode(),g=c.getContext('2d');g.drawImage(layers[0],0,0);g.drawImage(layers[1],0,0,400,400,0,0,400,400);d.close();street(c)}
 }
 function street(el){
 if(still())return go(0)
 const wrap=document.createElement('div'),scene=$('#scene')
 wrap.className='fadeB';wrap.style.background='#10182a'
 for(const [i,w] of [el.width,180,72,240].entries()){
 const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*el.height/el.width)
 const g=c.getContext('2d');g.imageSmoothingEnabled=i!==3
 g.drawImage(i===3?sky:el,0,0,c.width,c.height)
 c.style.cssText='position:absolute;inset:0;object-fit:cover;image-rendering:pixelated'
 wrap.append(c)
 if(i)c.animate([{opacity:0},{opacity:1}],{delay:[0,300,580,850][i],duration:280,fill:'both'})
 }
 scene.append(wrap);go(0)
 wrap.animate([{opacity:1},{opacity:1,offset:.74},{opacity:0}],1600).onfinish=()=>wrap.remove()
 }
 function gallery(film){
  const b=document.createElement('button')
  let found=false
  try{found=localStorage.getItem('apple.photo126')}catch{}
  b.textContent=found?'三个人和一只鸟':shot?'新底片 · 天台':'叠画 · 天台';b.onclick=photo;film.append(b)
 }
 function home(){
  if(!shot||Math.random()>.48)return
  const b=bird($('#scene'));b.classList.add('streetB')
 }
 let lastInput=Date.now(),lastVisit=0
 const resetIdle=()=>{lastInput=Date.now();document.querySelectorAll('.visiting132').forEach(n=>n.remove())}
 for(const event of ['keydown','input','pointerdown','visibilitychange'])document.addEventListener(event,resetIdle,true)
 setInterval(()=>{
  const time=Date.now()
  if(still()||document.hidden||time-lastInput<32000||time-lastVisit<120000)return
  const terminal=document.querySelector('#tty[open]')
  if(document.querySelector('dialog:modal:not(#tty)')||terminal&&document.querySelector('#shell')?.value)return
  const host=terminal?.querySelector('header')||document.querySelector('.booth:not([hidden]):not(.resting) .roofBar')
  if(!host||!host.getClientRects().length||host.closest('.booth')?.querySelector('.cartShelf:not([hidden]),.roofReady:not([hidden])'))return
  lastVisit=time
  const lane=document.createElement('span');lane.className='visiting132';lane.setAttribute('aria-hidden','true')
  host.append(lane);idle(lane);setTimeout(()=>lane.remove(),4000)
 },8000)
 return {idle,gallery,race,fx,roof,sound,street,home}
})()
