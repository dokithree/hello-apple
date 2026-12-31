const duoGames=(()=>{
 const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
 const win=b=>lines.find(([i,j,k])=>b[i]&&b[i]===b[j]&&b[j]===b[k])
 const random=a=>a[Math.floor(Math.random()*a.length)]
 const empty=b=>b.flatMap((x,i)=>x?[]:[i])
 function ai(b,hard){
  const options=empty(b)
  function rate(i,mark,depth){
   b[i]=mark
   const left=empty(b)
   const score=win(b)?mark*(10-depth):!left.length?0:(mark===1?Math.min:Math.max)(...left.map(j=>rate(j,-mark,depth+1)))
   b[i]=0;return score
  }
  for(const mark of [1,-1]){
   const j=options.find(i=>{b[i]=mark;const ok=win(b);b[i]=0;return ok})
   if(j!=null)return j
  }
  if(!hard)return random(options)
  if(options.length===9)return random([0,2,4,6,8])
  const scores=options.map(i=>rate(i,1,0))
  return random(options.filter((_,i)=>scores[i]===Math.max(...scores)))
 }
 const bird=new Image()
 bird.src='flight.webp'
 function sky(c,x,y,gates,frame,crash=0){
  const ctx=c.getContext('2d')
  ctx.imageSmoothingEnabled=false
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  const bg=ctx.createLinearGradient(0,0,0,256)
  bg.addColorStop(0,'#080f24');bg.addColorStop(.7,'#243d5c');bg.addColorStop(1,'#905962')
  ctx.fillStyle=bg;ctx.fillRect(0,0,256,256)
  for(let i=0;i<64;i++)rect((i*113+256-x*.04%256)%256,(i*i*7+31*i)%177,1,1,i%4?'#657fa5':'#ffedce')
  ctx.font='13px Fusion,monospace';ctx.fillStyle='#ffdc90'
  ;[' .-.','( ('," `-’"].forEach((s,i)=>ctx.fillText(s,187,26+i*10))
  for(let l=0;l<2;l++){
   const drift=x*(l?.36:.15),w=l?22:15
   for(let i=0;i<21;i++){
    const n=i+Math.floor(drift/w),h=12+(n*31+17)%43+l*6,p=i*w-drift%w
    rect(p,256-h,w-1,h,l?'#0d1b2d':'#1b3049')
    rect(p+4,251-h,1,5,'#18283b')
    for(let j=0;j<4;j++)for(let k=0;k<3;k++)if((n*7+j*11+k*3)%5<2)rect(p+3+k*5,260-h+j*7,2,3,l?'#e9b477':'#557997')
   }
  }
  for(const g of gates){
   const a=g.x-x
   for(const side of [-1,1]){
    const base=g.y+side*g.gap
    const ink=crash?'#ff8775':'#8ecaca'
    rect(a+3,side<0?0:base,14,side<0?base:256-base,'#0b1a29')
    for(let i=0;i<256;i+=12){
     const z=base+side*(i+6)
     rect(a+4,z,12,1,'#41687a')
     for(let j=0;j<11;j++)rect(a+5+j,z+side*j,1,1,'#2b485f')
    }
    rect(a,side<0?base-6:base,20,6,'#3b6170')
    rect(a,side<0?base-2:base,20,2,ink)
    rect(a+8,base+side*5,4,2,'#fbb382')
   }
   if(!g.passed){ctx.fillStyle='#fae4a0';ctx.fillText('+',a+7,g.y+4)}
  }
  for(let i=0;i<4;i++)rect(51-i*6,y+2+Math.sin(frame+i)*3,3-i*.55,2,'#f7b9a1')
  if(bird.naturalWidth){
   const w=bird.width/3
   ctx.drawImage(bird,[0,1,2,1][frame%4]*w,0,w,bird.height,47,Math.round(y)-15,31,30)
  }else{ctx.fillStyle='#ffd294';ctx.fillText('>v>',52,y+3)}
  if(crash)for(let i=0;i<12;i++)rect(63+Math.cos(i*.524)*crash,y+Math.sin(i*.524)*crash,3,3,'#ffcf84')
 }
 function preview(el,i,t){
  if(i===4){
   if(!t){el.className='demo airDemo';el.innerHTML='<canvas width="256" height="256"></canvas>'}
   const x=t*5
   sky(el.firstChild,x,127+Math.sin(t*.22)*22,[0,1,2].map(j=>({x:x+((j*121+280-x%363)%363)-30,y:127,gap:49})),t)
  }else{
   el.className='demo xoDemo';el.style.setProperty('--n',3)
   const b=Array(9).fill('')
   ;[4,1,0,8,6,2,3].slice(0,Math.min(t%10+1,7)).forEach((k,j)=>b[k]=j%2?'O':'X')
   el.innerHTML=b.map((v,k)=>'<span class="'+(win(b)?.includes(k)?'trio':v)+'">'+v+'</span>').join('')
  }
 }
 function open(fly){
  const dlg=document.createElement('dialog');dlg.id='merge';dlg.className='twins'
  dlg.innerHTML=`<header><button data-back>‹ 游戏机</button><strong>${fly?'飞翔的 Kestrel':'井字棋'}</strong><button data-menu>暂停 Ⅱ</button></header>
  <section><article>${fly?'<div class="scores">穿过 <b>0</b>最高 <b></b></div><canvas tabindex="0" aria-label="点按起飞" width="256" height="256"></canvas>':'<div class="versus"><button>Lumi</button><button>Kestrel</button><button>双人</button></div><div class="xo"></div>'}
  <div class="tip"></div></article>
  <aside><div class="seat">● 观战席</div><div class="duo"><picture class="actorBox"><img alt="Lumi" src="${portraits.idle('home-faces/平常.webp')}"></picture><picture class="actorBox"><img alt="Kestrel" src="${portraits.idle('home-k/01.webp')}"></picture></div><output></output></aside></section>
  <div class="veil" hidden><div><strong></strong><small></small><button data-go>继续游戏</button><button data-new>再来一局</button><button data-leave>返回游戏机</button></div></div>`
  document.body.append(dlg)
  const q=s=>dlg.querySelector(s),v=q('.veil'),tip=q('.tip'),go=q('[data-go]'),canvas=q('canvas')
  let paused=false,done=false,timer,raf,score,best=0,x,y,speed,gates,running,last,frame,crash,board,turn,rival=0,wins=0
  try{best=+localStorage.flightBest||0;wins=+localStorage.xoWins||0}catch{}
  cabinet.setup(dlg)
  function say(t,faces){cabinet.speak(dlg,t,faces)}
  function halt(){cancelAnimationFrame(raf);clearTimeout(timer)}
  function menu(title='已暂停'){
   halt();paused=true;v.hidden=false;go.hidden=done
   q('.veil strong').textContent=title
   q('.veil small').textContent=fly?'通过 '+score+' · 最高 '+best:rival===2?'同屏对弈':'人机累计获胜 '+wins+' 局'
   ;(done?q('[data-new]'):go).focus()
  }
  function pause(){if(!paused&&!done)menu()}
  function visibility(){if(document.hidden)pause()}
  function exit(){halt();document.removeEventListener('visibilitychange',visibility);dlg.close();dlg.remove()}
  document.addEventListener('visibilitychange',visibility)
  q('[data-back]').onclick=q('[data-leave]').onclick=exit
  q('[data-menu]').onclick=pause
  dlg.oncancel=e=>{e.preventDefault();pause()}
  function loop(now){
   const dt=Math.min(.045,(now-last)/1000)||0;last=now
   if(done){
    crash+=dt*70
    if(crash>38)return menu('航程结束')
   }else if(running){
    frame+=dt*10;x+=dt*Math.min(110,74+score*1.3)
    speed+=dt*365;y+=speed*dt
    if(gates[0].x<x-24){
     gates.shift();const prev=gates.at(-1)
     gates.push({x:prev.x+122,y:Math.min(183,Math.max(73,prev.y+Math.random()*114-57)),gap:Math.max(32,46-score*.6)})
    }
    if(y<10||y>246||gates.some(g=>g.x-x<73&&g.x-x+20>53&&Math.abs(y-g.y)>g.gap-10)){
     done=true;crash=1;say('Kestrel · 本次迫降不在计划内。以上。',['疑惑','13'])
    }
    for(const g of gates)if(!done&&!g.passed&&g.x-x+20<53){
     g.passed=true;score++
     gameFx.hit(Math.abs(y-g.y)>g.gap-15?'edge':'gate');gameFx.shine(q('b'));arcGifts.grant(4,score);best=Math.max(score,best);try{localStorage.flightBest=best}catch{}
     q('b').textContent=score;q('b:last-child').textContent=best
     if(score===1||score%5===0)say('Lumi · 第 '+score+' 座信号塔，飞过去啦！',['开怀笑','08'])
    }
   }else frame+=dt*6
   sky(canvas,x,y,gates,Math.floor(frame),crash)
   raf=requestAnimationFrame(loop)
  }
  function flap(){
   if(done||paused)return
   gameFx.hit('flap');running=true;speed=-118;tip.textContent='轻点振翅 · 穿过信号塔之间的空隙'
  }
  if(fly)canvas.oncontextmenu=e=>e.preventDefault()
  if(fly)canvas.onpointerdown=e=>{if(e.isPrimary&&e.button===0){canvas.focus({preventScroll:true});flap()}}
  dlg.onkeydown=e=>{
   e.stopPropagation()
   if(fly&&!paused&&['Space','ArrowUp','KeyW'].includes(e.code)&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)flap()}
  }
  const rivals=['Lumi','Kestrel','双人']
  function think(){
   if(turn===1&&rival!==2&&!paused&&!done)timer=setTimeout(()=>place(ai(board,rival===1)),440)
  }
  function place(i){
   if(paused||done||board[i])return
   gameFx.hit(turn===1?'ring':'cross');board[i]=turn
   dlg.querySelectorAll('.versus button').forEach(b=>b.disabled=true)
   const cell=q('.xo').children[i]
   cell.className=cell.textContent=turn===1?'O':'X'
   cell.setAttribute('aria-label',cell.textContent+' '+(i+1))
   const line=win(board)
   if(line||!board.includes(0)){
    done=true
    arcGifts.grant(5,1)
    const winner=turn===-1?'X':'O'
    if(line){
     line.forEach((j,n)=>{const el=q('.xo').children[j];el.classList.add('trio');gameFx.shine(el,n*90,390)})
     if(turn===-1&&rival!==2){wins++;try{localStorage.xoWins=wins}catch{}}
    }
    const result=!line?'平局':rival===2?winner+' 获胜':turn===-1?'你赢了！':rivals[rival]+' 获胜'
    tip.textContent=result
    say(!line?'Kestrel · 棋盘已满，未分胜负。以上。':'Lumi · 三个连起来啦！',line?['开怀笑','05']:['疑惑','03'])
    timer=setTimeout(()=>menu(result),1200);return
   }
   turn=-turn
   tip.textContent=turn===-1?'X 落子':rival===2?'O 落子':rivals[rival]+' 正在思考…'
   think()
  }
  if(!fly){
   dlg.querySelectorAll('.versus button').forEach((b,i)=>b.onclick=()=>{
    if(!paused&&!done&&i!==rival&&!board.some(Boolean)){rival=i;reset()}
   })
   for(let i=0;i<9;i++){
    const b=document.createElement('button')
    b.onclick=()=>{if(turn===-1||rival===2){cursor=i;place(i);mark()}}
    q('.xo').append(b)
   }
  }
  function reset(){
   halt();done=paused=false;v.hidden=true
   if(fly){
    x=score=frame=crash=0;y=128;last=performance.now();running=false
    gates=[128,100,148].map((y,i)=>({x:192+i*122,y,gap:46}))
    q('b').textContent=0;q('b:last-child').textContent=best
    tip.textContent='轻点画面或按空格起飞'
    say('Kestrel · 第 37 区上空，准备起飞。以上。')
    canvas.focus();raf=requestAnimationFrame(loop)
   }else{
    cursor=4;board=Array(9).fill(0);turn=-1
    dlg.querySelectorAll('.versus button').forEach((b,i)=>{b.disabled=false;b.setAttribute('aria-pressed',String(i===rival))})
    dlg.querySelectorAll('.xo button').forEach((b,i)=>{b.textContent=b.className='';b.setAttribute('aria-label','空格 '+(i+1))})
    mark();tip.textContent=rival===2?'双人轮流 · X 先手':'你执 X 先手 · '+rivals[rival]+' 执 O'
    say(['Lumi · 来下一盘吧~','Kestrel · 我会认真下的。以上。','Lumi · 两个人轮流落子哦。'][rival])
   }
  }
  go.onclick=()=>{
   paused=false;v.hidden=true
   if(fly){
    running=false;last=performance.now();tip.textContent='点按振翅继续';canvas.focus();raf=requestAnimationFrame(loop)
   }else think()
  }
  q('[data-new]').onclick=reset
  let cursor=4
  function mark(){if(!fly)[...q('.xo').children].forEach((el,i)=>el.classList.toggle('aim',i===cursor))}
  attachPocket(dlg,{labels:fly?['振翅','暂停']:['落子','菜单'],pause,freeze(){if(fly&&running)pause()},
   move(d){if(fly){if(d===1)flap()}else{cursor=padStep(cursor,d,3,3);mark()}},
   a(){if(fly)flap();else q('.xo').children[cursor].click()},b:pause,instant:fly,
   start(){if(fly&&!running)flap();else pause()}
  })
  dlg.showModal();reset()
 }
 return {open,preview,sky}
})()
