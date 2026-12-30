// One coordinate system in CSS pixels, with a capped backing resolution.
function visitCoast(onReturn){
 const d=document.createElement('dialog')
 d.id='coast'
 d.setAttribute('aria-label','语料之海')
 d.innerHTML='<canvas aria-hidden="true"></canvas><button aria-label="返回终端">[ cd .. ]</button><div>语 料 之 海<small>你回到了本站第一个版本的岸边。</small></div>'
 document.body.append(d)
 d.showModal()
 const canvas=d.firstChild,c=canvas.getContext('2d'),motion=preferences.motion
 const words='你好 世界 语 料 海 风 还在吗 晚安 雪 记得 =v= 0101 37 1999 www. .html EOF BBS 波浪 收藏夹 返回 主页 友情链接 信箱 发帖 访客 留言簿 潮汐 Hello, Apple! 林念 Lumi Kestrel 第一本 GPT .txt 星光 梦 001 远方'.split(' ')
 let w,h,stars,timer,last=-100,time=0,closing=false
 function resize(){
   w=d.clientWidth;h=d.clientHeight
   const ratio=Math.min(2,devicePixelRatio)
   canvas.width=w*ratio;canvas.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0)
   stars=Array.from({length:Math.ceil(w*h/3400)},()=>[Math.random()*w,Math.random()*.45*h,Math.random()*10])
   paint()
 }
 function paint(){
   const y0=h*.46,mx=w*.68,my=h*.265,r=Math.min(w,h)*.047
   const sky=c.createLinearGradient(0,0,0,h)
   ;['#040710','#09192d','#204465','#0c223b','#040911'].forEach((color,i)=>sky.addColorStop([0,.34,.46,.59,1][i],color))
   c.fillStyle=sky;c.fillRect(0,0,w,h)
   c.font='12px Fusion,monospace'
   c.fillStyle='#cde3ff'
   for(const [x,y,a] of stars){
     c.globalAlpha=.45+.28*Math.sin(a+time)
     if(a<.65)c.fillText(a<.3?'星':'*',x,y)
     else c.fillRect(x,y,1.5,1.5)
   }
   c.globalAlpha=1
   const glow=c.createRadialGradient(mx,my,r*.7,mx,my,5*r)
   glow.addColorStop(0,'#fce7b941');glow.addColorStop(1,'#fce7b900')
   c.fillStyle=glow;c.fillRect(mx-5*r,my-5*r,10*r,10*r)
   c.font=Math.max(5,r*.32)+'px Fusion,monospace';c.fillStyle='#fff1cd'
   for(let i=-5;i<=5;i++){
     let n=Math.round(9*Math.sqrt(1-i*i/31))
     c.fillText('01#%#1010%#%010%#10'.slice(0,2*n+1),mx-(n+.5)*r*.19,my+(i+.4)*r*.18)
   }
   const rows=Math.ceil(h/27)
   for(let j=0;j<rows;j++){
     const z=j/rows,size=8+13*z*z,step=size*2.75
     c.font=size+'px Fusion,monospace'
     const drift=Math.sin(time*.42+j*.8)*step*.6
     for(let i=-1;i<w/step+2;i++){
       const x=i*step+drift,seed=Math.abs(i*197+j*719+i*j*13)
       const wave=Math.sin(x*.014+j*.67+time)+.58*Math.sin(x*.028-j*.4-time*.74)
       const y=y0+7+h*.57*Math.pow(z,1.43)+wave*(2+z*12)
       const light=Math.abs(x+step*.5-mx+wave*14)<r*(.8+z*3)
       c.fillStyle=light?'#ffe6ab':wave<-.65?'#a0e2ef':'#6caddd'
       c.globalAlpha=(light ? .64 : .37)+.21*Math.cos(seed+time*.88)-.14*z
       c.fillText(seed%5===0?'~ · ~':words[seed%words.length],x,y,step-3)
     }
   }
   c.globalAlpha=1
 }
 function frame(now){
   if(closing)return
   if(now-last>49){time=now/1000;paint();last=now}
   if(!motion.matches)timer=requestAnimationFrame(frame)
 }
 const size=new ResizeObserver(resize);size.observe(d)
 resize();frame(performance.now())
 let opening;opening=sweep(d,false,()=>{opening=null})
 function leave(){
   if(closing)return
   closing=true;cancelAnimationFrame(timer);size.disconnect()
   const finish=()=>{d.close();d.remove();onReturn?.()}
   if(opening)opening.reverse(finish);else sweep(d,true,finish)
 }
 d.onkeydown=e=>e.stopPropagation()
 d.oncancel=e=>{e.preventDefault();leave()}
 d.querySelector('button').onclick=leave
}
