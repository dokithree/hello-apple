// The city supplies its actual roof edges and warm windows on each repaint.
const citySnow=(()=>{
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 const hero=document.querySelector('#hero'),panel=document.querySelector('#page')
 canvas.style.cssText='position:absolute;inset:0;pointer-events:none'
 canvas.setAttribute('aria-hidden','true')
 hero.before(canvas)
 const back=document.createElement('button')
 back.textContent='‹ 返回首页'
 back.style.cssText='position:absolute;left:12px;top:10px;color:#a8bed1;background:#08111dcc;border:1px solid #304761;padding:6px 10px;font:14px Fusion,monospace;cursor:pointer'
 back.hidden=true
 hero.after(back)
 let inside=false
 const street=canvas.parentNode
 function windowView(view){
  inside=true;view.after(canvas);canvas.id='paneSnow';refresh()
 }
 function streetView(){
  inside=false;canvas.id='';street.insertBefore(canvas,hero);refresh()
 }
 let pending=false,w,h,flakes=[],edges=[],lamps=[],frame,last=0,clock=0,poem=0
 function watch(on){
  hero.style.visibility=on?'hidden':''
  back.hidden=!on
  if(on)back.focus({preventScroll:true})
  refresh()
 }
 back.onclick=()=>{watch(false);document.querySelector('#apple').focus({preventScroll:true})}
 document.addEventListener('keydown',e=>{if(!back.hidden&&e.key==='Escape'&&!document.querySelector('dialog[open]'))back.click()})
 function edgesForRoof(tops,tower){
  for(let x=6;x<w-46;x++)
   if(tops[x]<h-25&&Math.abs(x-tower)>60&&tops.slice(x,x+44).every(y=>y===tops[x]))return [x,tops[x]]
  const x=tops.findIndex((y,i)=>i>5&&i<w-45&&y<h-25)
  return x>0?[x,tops[x]]:null
 }
 function resize(width,height,roofs,lights,tower,tip,unit){
  if(w&&h)for(const flake of flakes){flake.x*=width/w;flake.y*=height/h}
  w=width;h=height;canvas.width=w;canvas.height=h
  g.font='11px Fusion,monospace'
  const tops=new Array(w).fill(h)
  for(const [x,y,d] of roofs)for(let i=Math.max(0,x);i<Math.min(w,x+d);i++)tops[i]=Math.min(tops[i],Math.round(y))
  mast=[Math.round(tower+unit/2),Math.round(tip-unit*.65)]
  const target=edgesForRoof(tops,tower)
  roof=target||[Math.round(w*.25),h-35]
  edges=[]
  for(let i=0;i<w;i+=2)if(tops[i]<h-20&&Math.abs(i-tower-unit/2)>unit*(1+Math.floor(8*((tops[i]-tip)/(h-tip))**2)))edges.push([i,tops[i],(i*137%283)/283])
  windows=lights.filter(([x,y,c])=>c==="dark"&&x>0&&x<w-4&&y>h*.65&&y<h-7)
  lamps=lights.filter(l=>l[2]==='#ffc881')
  flakes=Array.from({length:Math.ceil(w*h/2010)},(_,i)=>flakes[i]||({
   x:Math.random()*w,y:Math.random()*h,z:i%3,p:Math.random()*6.28,
   glyph:i%41===0?['雪','*','+','ゆき','snow','❄','neige'][Math.floor(i/41)%7]:null
  }))
  refresh()
 }
 let windows=[],mast=[0,0],roof=[0,0],streetTime=0,nextEvent=14,event=null,serial=0
 let perchUntil=0,sweptAt=-Infinity,birdUntil=0,lastBusUntil=0,seenBird=false
 const key='apple.street.116',today=()=>new Date().toDateString()
 let diary
 function book(){
  if(!diary||diary.day!==today()){
   try{diary=JSON.parse(localStorage.getItem(key))}catch{}
   if(diary?.day!==today()||!Array.isArray(diary.rows))diary={day:today(),rows:[]}
  }
  return diary
 }
 function log(id,text){
  const d=book(),time=new Date().toTimeString().slice(0,5)
  d.rows.push(time+'  '+text);d.rows=d.rows.slice(-48);d[id]=time
  if(['bus','first','last','tower','sweep','coin'].includes(id))d.cargo=id
  try{localStorage.setItem(key,JSON.stringify(d))}catch{}
 }
 function journal(){
  const d=book()
  return '城市值班簿 · '+new Date().toLocaleDateString()+' · 本机\n'+(d.rows.join('\n')||'街道很安静。今天还没有记录。')+'\n车票夹 → cat /city/37.ticket'
 }
 function ticket(){
  const d=book(),time=d.last||d.bus||d.first
  return '┌─ 37 路 · 单程 ─┐\n  信号塔 → 窗灯街\n  '+(time?time+'  已打孔 ◇':'未打孔 · 等下一班')+'\n└─ GUEST ─────┘\n'+(time?'背面有一行小字：到家了，亮一下灯。':'Lumi　靠窗的位置给你留着。')
 }
 function greeting(){
  if(Date.now()<lastBusUntil){lastBusUntil=0;return 'last'}
  if(Date.now()<birdUntil&&!seenBird){
   seenBird=true
   return Date.now()<perchUntil?'tower':'bird'
  }
 }
 function choose(){
  const now=new Date(),m=now.getHours()*60+now.getMinutes(),d=book()
  const morning=m>=330&&m<480
  const kind=morning&&!d.sweep&&winter.now.pack>.2&&preferences.state.snowfall?'sweep':
   morning&&!d.first?'first':m>=1380&&!d.last?'last':['bus','bird','home','echo'][serial++%4]
  const pick=kind==='bus'&&(m<330||m>=1380)?'home':kind
  event={kind:pick,t:0,seed:Math.random(),evening:m>=1020}
  nextEvent=kind==='sweep'?24:95+Math.random()*100
  if(pick==='sweep'){sweptAt=streetTime;log('sweep','北侧屋顶开始扫雪');streetSound('sweep')}
  if(['first','last','bus'].includes(pick)){
   log(pick,'37 路 · '+({first:'首班车驶出',last:'末班车驶出',bus:'经过信号塔站'})[pick])
   streetSound('bus')
  }
 }
 function life(dt){
  if(!panel.hidden||inside||preferences.motion.matches||document.querySelector('dialog[open]'))return
  streetTime+=dt;nextEvent-=dt
  if(!event&&nextEvent<=0)choose()
  if(!event)return
  const {kind,seed,evening}=event,t=event.t+=dt
  const pixel=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),a,b)}
  const gold='#ffe2a0',ink='#0b1325'
  g.globalAlpha=.96
  if(kind==='sweep'){
   if(!preferences.state.snowfall||t>10){event=null;return}
   const x=roof[0]+t*3,y=roof[1]-2
   if(t>7&&event.seed<.2){
    for(const [i,row] of ['00010','11011','11111','11111','01010'].entries())
     for(let j=0;j<5;j++)if(row[j]==='1')pixel(roof[0]+8+j,roof[1]-5+i,1,1,'#fffdf3')
   }
   pixel(x,y-6,3,4,'#7b98b4');pixel(x,y-8,3,2,gold)
   pixel(x+(Math.floor(4*t)%2),y-2,2,2,ink)
   for(let j=0;j<4;j++)pixel(x+3+j,y-5+j,1,2,'#b49065')
   pixel(x+5,y-1,5,1,gold);pixel(x+10,y-2,3,2,'#dbeaff')
   // A small bank of powder slips off the eave as the broom reaches the edge.
   if(t>8){for(let i=0;i<6;i++)pixel(roof[0]+39+i,roof[1]+(t-8)**2*(4+i),2,2,'#c6deef')}
  }else if(kind==='bird'){
   const [a,b]=mast,perch=t>=6&&t<21
   if(t>=6&&!event.landed){event.landed=true;perchUntil=Date.now()+15000;log('tower','信号塔出现不明飞行物');streetSound('chirp')}
   if(t>=21&&!event.gone){event.gone=true;perchUntil=0;log('clear','信号恢复正常')}
   if(t>30){event=null;return}
   const x=t<6?a+(w+9-a)*(1-t/6):a-(a+12)*Math.max(0,t-21)/9
   const y=b-(perch?0:Math.abs(Math.sin(t<6?t*Math.PI/6:(t-21)*Math.PI/9))*h*.13)
   if(!event.started){seenBird=false;event.started=true}
   birdUntil=Date.now()+60000
   pixel(x-3,y-3,7,4,'#a95542');pixel(x-4,y-5,4,3,'#d08657')
   pixel(x-6,y-3,2,1,gold);pixel(x-3,y-4,1,1,ink)
   if(perch){
    pixel(x,y-2,6,3,'#793e38');pixel(x+4,y,3,2,'#593040')
    if(t>13&&t<15)pixel(x-4,y-5,5,1,gold)
   }else for(const j of [-5,1])pixel(x+j,y+(Math.sin(t*7)>0?-5:0),5,2,'#8b433a')
  }else if(['bus','first','last'].includes(kind)){
   if(t>16){
    if(kind==='last'){lastBusUntil=Date.now()+90000;log('left','末班车驶离窗灯街')}
    event=null;return
   }
   const x=(w+48)*t/16-48,y=h-19
   g.save();g.beginPath()
   for(const [l,r] of [[0,.19],[.23,.69],[.76,1]])g.rect(Math.floor(l*w),y,Math.ceil((r-l)*w),19)
   g.clip()
   pixel(x,y,44,14,'#46657d');pixel(x+1,y-1,41,1,'#8eabb6')
   pixel(x,y+10,44,2,'#cb7959');pixel(x+1,y+1,11,8,ink)
   ;['11110111','00010001','01110010','00010010','11110010'].forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')pixel(x+2+i,y+2+j,1,1,gold)}))
   for(let i=0;i<5;i++)pixel(x+13+6*i,y+2,5,6,i<(kind==='first'?1:evening?5:3)?gold:'#172a46')
   for(const j of [6,33])pixel(x+j,y+13,5,3,ink)
   pixel(x+42,y+9,2,2,'#fff5cb');g.restore()
  }else{
   if(t>15||!windows.length){event=null;return}
   const first=windows[Math.floor(seed*windows.length)]
   const upper=windows.find(a=>a[0]===first[0]&&a[1]<first[1])
   const light=([x,y],alpha)=>{g.globalAlpha=alpha;pixel(x,y,4,6,gold)}
   if(kind==='echo'){
    const seq=arcGifts.streetTrace(),j=Math.floor(t/1.4)
    const other=windows.reduce((best,a)=>a[0]!==first[0]&&(!best||Math.hypot(a[0]-first[0],a[1]-first[1])<Math.hypot(best[0]-first[0],best[1]-first[1]))?a:best,null)||first
    if(j<5){
     const n=seq?.[j]??j%2
     light(n%2?other:first,Math.sin(Math.PI*(t%1.4)/1.4)*(n>=2?1:.62))
    }else if(souvenirStore.sixth&&t>9&&t<11)light(first,Math.sin(Math.PI*(t-9)/2))
    if(j===4&&!event.sent){log('echo','对街的窗灯闪了五下');event.sent=true}
   }else{
    if(t<6)light(first,Math.min(1,t,6-t))
    if(t>4){
     light(upper||first,Math.min(1,t-4,15-t))
     if(!event.sent){log('home','有人回家了');event.sent=true}
    }
   }
  }
 }
 function draw(dt){
  g.clearRect(0,0,w,h)
  const soft=poem>0&&panel.hidden&&!inside,still=preferences.motion.matches
  clock+=dt;if(soft)poem=Math.max(0,poem-dt)
  const snowy=preferences.state.snowfall,flurry=inside&&!still&&canvas.closest(".firstSnow")
  if(snowy){
  if(sweptAt>-Infinity&&streetTime-sweptAt<78){
   const pass=streetTime-sweptAt
   g.globalAlpha=Math.min(1,(78-pass)/40)
   g.fillStyle='#172635';g.fillRect(roof[0],h-4,Math.floor(Math.min(40,pass*4)),2)
  }
  const cover=winter.now.pack
  g.fillStyle='#c0e2fb'
  for(const [x,y,r] of edges){
   const ridge=1.6*Math.sin(x/16)+Math.cos(x/8)+r*1.6
   const since=streetTime-sweptAt,dx=x-roof[0]
   const clear=dx>=0&&dx<Math.min(40,10+since*3)&&Math.abs(y-roof[1])<3?Math.min(1,Math.max(0,(since-10)/68)):1
   const depth=Math.floor(clear*(1+cover*((w<650?7:10)+ridge)-r*1.6))
   if(depth<1||!cover)continue
   g.globalAlpha=.94;g.fillStyle='#779ab8';g.fillRect(x,y-depth+1,2,depth)
   g.fillStyle='#bfd9ee';g.fillRect(x,y-depth,2,Math.ceil(depth*.69))
   g.fillStyle='#effaff';g.fillRect(x,y-depth,2,Math.min(depth,2))
  }
  const {rate,rain,pack}=winter.now
  if(!inside&&pack>.18){
   g.save();g.globalAlpha=.88;g.fillStyle='#e4f4ff';g.font='12px Fusion,monospace'
   const index=Math.floor(Date.now()/60000),phase=still?24:(Date.now()%60000)/1000
   const word=index%53===0?'明天见':['雪','ゆき','snow','neige','❄'][index%5]
   const y=Math.max(18,roof[1]-7),x=Math.max(8,Math.min(w-65,roof[0]))
   const pass=streetTime-sweptAt
   ;[...word].forEach((ch,i)=>{
    const age=phase-i*1.7
    if(age<0||pass<78&&pass>i*2)return
    const fall=rate&&!rain?Math.max(0,1-age/8):0
    const hide=still?0:Math.min(1,pack*1.4)*Math.min(1,Math.max(0,(age-24)/12),Math.max(0,(54-age)/10))
    g.save();g.globalAlpha=.85*Math.min(1,age/2,(60-phase)/4)
    const tx=x+i*11+(pass<78?pass*3:0),ty=y-fall*70
    g.beginPath();g.rect(tx,ty-13,14,15-hide*14);g.clip();g.fillText(ch,tx,ty);g.restore()
   });g.restore()
  }
  for(const [i,f] of flakes.entries()){
   if((i*37%100)>=rate*100)continue
   if(rain){f.y=(f.y+dt*150)%h;g.globalAlpha=.4;g.fillStyle='#97b7d5';g.fillRect(f.x,f.y,1,5);continue}
   f.y+=dt*(13+13*f.z+f.p)*(soft?.52:1)
   f.x+=dt*(5+6*Math.sin(clock*.48)+Math.cos(clock+f.p)*9)
   if(f.y>h+9){f.y=-10;f.x=Math.random()*w}
   if(f.x>w+6)f.x=-6
   if(f.x< -6)f.x=w+6
   const x=Math.round(f.x),y=Math.round(f.y)
   const dim=!inside&&!hero.style.visibility&&x<w*(w<650?.86:.66)&&y<h*.46
   const warm=y>h*.36&&lamps.some(([a,b])=>Math.abs(a-x)<14&&Math.abs(b-y)<14)
   g.globalAlpha=(dim?.19:1)*(warm?.94:.32+.19*f.z)
   g.fillStyle=warm?'#ffe4b7':'#d6efff'
   if(flurry&&f.z===2)g.fillRect((x+45)%w,(y+73)%h,2,2)
   if(f.glyph&&!dim)g.fillText(f.glyph,x,y)
   else g.fillRect(x,y,1+(f.z===2),1+(f.z===2)+(f.z===2&&f.p<1))
  }
  }
  g.save();life(dt);g.restore()
  if(snowy&&soft){
   g.globalAlpha=.39*Math.min(1,poem/3)
   lamps.forEach(([x,,color],i)=>{
    g.fillStyle=color;g.fillRect(x+Math.round(2*Math.sin(clock+i)),h-4-i%11,2+i%5,1)
   })
  }
 }
 function tick(t){
  if(t-last>=40){draw(Math.min(.1,(t-last)/1000));last=t}
  frame=requestAnimationFrame(tick)
 }
 function refresh(){
  cancelAnimationFrame(frame)
  if(!panel.hidden||inside||document.hidden||preferences.motion.matches){
   if(event&&typeof stopStreetSound==='function')stopStreetSound()
   event=null;nextEvent=Math.min(nextEvent,55)
  }
  if(!panel.hidden||!preferences.state.snowfall){hero.style.visibility='';back.hidden=true}
  canvas.hidden=document.hidden||(!preferences.state.snowfall&&(inside||!panel.hidden||preferences.motion.matches))
  canvas.style.display=canvas.hidden?'none':'block'
  if(canvas.hidden||!w)return
  draw(0);last=performance.now()
  if(!preferences.motion.matches)frame=requestAnimationFrame(tick)
 }
 preferences.motion.addEventListener('change',refresh)
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('apple:poem',()=>{poem=45;refresh()})
 return {journal,ticket,greeting,yearEntry(id,text){if(!book()[id])log(id,text)},coin:()=>log('coin','天台的掌机收到了一枚不存在的硬币。试试 credit'),goodnight:()=>log('goodnight','窗边收到了两声苹果。'),cargo:()=>book().cargo,resize,refresh,windowView,streetView,requestView(){pending=true},route(i){if(!i&&pending){pending=false;watch(true)}else refresh()}}
})()
