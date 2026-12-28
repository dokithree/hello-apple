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
 function resize(width,height,roofs,lights,tower,tip,unit){
  if(w&&h)for(const flake of flakes){flake.x*=width/w;flake.y*=height/h}
  w=width;h=height;canvas.width=w;canvas.height=h
  g.font='11px Fusion,monospace'
  const tops=new Array(w).fill(h)
  for(const [x,y,d] of roofs)for(let i=Math.max(0,x);i<Math.min(w,x+d);i++)tops[i]=Math.min(tops[i],Math.round(y))
  edges=[]
  for(let i=0;i<w;i+=2)if(tops[i]<h-20&&Math.abs(i-tower-unit/2)>unit*(1+Math.floor(8*((tops[i]-tip)/(h-tip))**2)))edges.push([i,tops[i],(i*137%283)/283])
  lamps=lights.filter(l=>l[2]==='#ffc881')
  flakes=Array.from({length:Math.ceil(w*h/2010)},(_,i)=>flakes[i]||({
   x:Math.random()*w,y:Math.random()*h,z:i%3,p:Math.random()*6.28,
   glyph:i%41===0?['雪','*','+'][Math.floor(i/41)%3]:null
  }))
  refresh()
 }
 function draw(dt){
  g.clearRect(0,0,w,h)
  const soft=poem>0&&panel.hidden&&!inside,still=preferences.motion.matches
  clock+=dt;if(soft)poem=Math.max(0,poem-dt)
  const cover=still?1:Math.min(1,clock/38)
  g.fillStyle='#c0e2fb'
  for(const [x,y,r] of edges){
   const ridge=1.6*Math.sin(x/16)+Math.cos(x/8)+r*1.6
   const depth=Math.floor(1+cover*((w<650?7:10)+ridge)-r*1.6)
   if(depth<1)continue
   g.globalAlpha=.94;g.fillStyle='#779ab8';g.fillRect(x,y-depth+1,2,depth)
   g.fillStyle='#bfd9ee';g.fillRect(x,y-depth,2,Math.ceil(depth*.69))
   g.fillStyle='#effaff';g.fillRect(x,y-depth,2,Math.min(depth,2))
  }
  for(const f of flakes){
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
   if(f.glyph&&!dim)g.fillText(f.glyph,x,y)
   else g.fillRect(x,y,1+(f.z===2),1+(f.z===2)+(f.z===2&&f.p<1))
  }
  if(soft){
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
  if(!panel.hidden||!preferences.state.snowfall){hero.style.visibility='';back.hidden=true}
  canvas.hidden=!preferences.state.snowfall||document.hidden
  canvas.style.display=canvas.hidden?'none':'block'
  if(canvas.hidden||!w)return
  draw(0);last=performance.now()
  if(!preferences.motion.matches)frame=requestAnimationFrame(tick)
 }
 preferences.motion.addEventListener('change',refresh)
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('apple:poem',()=>{poem=45;refresh()})
 return {resize,refresh,windowView,streetView,requestView(){pending=true},route(i){if(!i&&pending){pending=false;watch(true)}else refresh()}}
})()
