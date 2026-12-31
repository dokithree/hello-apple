function mineGrid(w,h){
 const around=Array.from({length:w*h},(_,i)=>{
  const a=[]
  for(let y=Math.max(0,Math.floor(i/w)-1);y<=Math.min(h-1,Math.floor(i/w)+1);y++)
   for(let x=Math.max(0,i%w-1);x<=Math.min(w-1,i%w+1);x++)
    if(y*w+x!==i)a.push(y*w+x)
  return a
 })
 return around
}
function plantMines(near,i,n,rng=Math.random){
 const pool=near.map((_,j)=>j).filter(j=>j!==i&&!near[i].includes(j)),bomb=near.map(()=>false)
 while(n--)bomb[pool.splice(Math.floor(rng()*pool.length),1)[0]]=true
 return bomb
}
function snakeNext(head,d,w){
 const next=head+[-1,-w,1,w][d]
 return next<0||next>=w*w||Math.abs(head%w-next%w)>1?-1:next
}
function openArcade(snake){
 const dlg=document.createElement('dialog')
 dlg.id='merge';dlg.className='arc'
 const title=snake?'贪吃蛇':'扫雷',choices=snake?['悠闲','普通','高速']:['初级','中级','高级']
 dlg.innerHTML=`<header><button data-exit>‹ 游戏机</button><strong>${title}</strong><button data-pause>暂停 Ⅱ</button></header>
 <section><article><div class="scores"><button class="level" aria-expanded="false"></button><span></span><b></b>${snake?'':'<button class="flag" aria-pressed="false">插旗</button>'}</div>
 <div class="play" tabindex="0"><div class="matrix"></div></div><div class="tip"></div></article>
 <aside><div class="seat">● 观战席</div><div class="duo"><picture class="actorBox"><img alt="Lumi" src="${portraits.idle('home-faces/平常.webp')}"></picture><picture class="actorBox"><img alt="Kestrel" src="${portraits.idle('home-k/01.webp')}"></picture></div><output></output></aside></section>
 <div class="veil" hidden><div><strong></strong><small></small><button data-resume>继续游戏</button><button data-new>重新开始</button><button data-back>返回游戏机</button></div></div>`
 document.body.append(dlg)
 const q=s=>dlg.querySelector(s),field=q('.play'),grid=q('.matrix'),sel=q('.level'),veil=q('.veil'),resume=q('[data-resume]'),again=q('[data-new]')
 const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('arc.'+k))??f}catch{return f}}
 const write=(k,v)=>{try{localStorage.setItem('arc.'+k,JSON.stringify(v))}catch{}}
 const pref=snake?'speed':'level'
 let level=read(pref,0),w,h,total,near,bomb,state,elapsed,stamp,flag,body,dir,food,turns,mode,playing,timer,touch,hold,ended,best
 const save=()=>{if(!snake&&!ended)write('mine'+level,{bomb,state,elapsed:time()})}
 const time=()=>elapsed+(playing&&!snake?performance.now()-stamp:0)
 function say(text,mood='平常',k='01'){
  cabinet.speak(dlg,text,[mood,k])
 }
 function stats(){
  q('.scores span').textContent=snake?'苹果 '+(body.length-4):'雷 '+(total-state.filter(v=>v===2).length)
  q('.scores b').textContent=snake?'最高 '+best:Math.ceil(time()/1000)+'s'
 }
 function cancel(){touch=null;clearTimeout(hold)}
 let cursor=0
 let turbo=false
 function stop(){
  turbo=false
  cancel();clearTimeout(timer);clearInterval(timer)
  if(!snake&&playing)elapsed=time()
  playing=false;save()
 }
 function menu(m){
  stop();mode=m;veil.hidden=!m
  if(!m){field.focus({preventScroll:true});return}
  q('.veil strong').textContent={pause:'已暂停',confirm:'重新开始？',win:'✦ 通关 ✦',lost:snake?'本局结束':'触雷了'}[m]
  q('.veil small').textContent=snake?'白苹果 × '+(body.length-4)+' · 最高 '+best:'用时 '+Math.ceil(elapsed/1000)+'s · 最快 '+(best?best+'s':'—')
  resume.textContent=ended?'查看棋盘':m==='confirm'?'取消':'继续游戏'
  again.textContent=m==='confirm'?'确认重开':'再来一局'
  ;(ended?again:resume).focus()
 }
 function finish(win,hit){
  stop();ended=true
  if(!snake){
   write('mine'+level,null);stats()
   if(win)arcGifts.grant(2,71)
   if(win){best=Math.min(best||Infinity,Math.max(1,Math.ceil(elapsed/1000)));write('record'+level,best)}
  }
  say(win?'Lumi · 好厉害！':snake?'Kestrel · 此路不通。以上。':'Lumi · 啊，差一点……',win?'开怀笑':'疑惑',win?'08':'04')
  result=win?'win':'lost'
  if(win)return menu(result)
  mode='impact'
  const impact=grid.children[hit],quiet=preferences.motion.matches
  impact.classList.add('impact')
  impact.textContent=snake?'×':'*'
  if(!quiet){
   const cells=snake?body:near.map((_,i)=>i)
   cells.forEach((i,k)=>{
    if(i===hit)return
    const distance=snake?k:Math.hypot(i%w-hit%w,Math.floor(i/w)-Math.floor(hit/w))
    if(!snake&&distance>5&&!bomb[i])return
    const delay=snake?Math.min(480,k*48):Math.min(500,distance*75)
    grid.children[i].animate([{backgroundColor:'#ffbd79',color:'#421f21'},{backgroundColor:'#a43e44',color:'#fff'},{opacity:1}],{duration:320,delay,easing:'steps(4,end)'})
   })
   impact.animate([{backgroundColor:'#fff5b0',color:'#642433'},{backgroundColor:'#bb4248',color:'#fff'}],{duration:260,iterations:2,easing:'steps(3,end)'})
  }
  timer=setTimeout(()=>menu(result),quiet?460:1050)
 }
 function apple(){
  const free=Array.from({length:w*w},(_,i)=>i).filter(i=>!body.includes(i))
  food=free[Math.floor(Math.random()*free.length)]
 }
 function drawSnake(){
  for(const el of grid.querySelectorAll('[class]')){el.removeAttribute('class');el.textContent=''}
  body.forEach((i,j)=>{
   const cell=grid.children[i];cell.className=j?'tail':'head';cell.textContent=j?'#':['<','^','>','v'][dir]
  })
  if(food!=null)grid.children[food].className='fruit'
  stats()
 }
 function tick(){
  if(turns.length)dir=turns.shift()
  const next=snakeNext(body[0],dir,w)
  if(next<0||body.slice(0,-1).includes(next))return finish(false,next<0?body[0]:next)
  body.unshift(next)
  if(next===food){
   gameFx.hit('bite')
   body.slice(0,8).forEach((v,j)=>gameFx.shine(grid.children[v],j*32,145))
   const score=body.length-4
   arcGifts.grant(1,score)
   if(score>best){best=score;write('snake'+level,best)}
   apple()
   if(score===1||score%5===0)say(score===1?'Lumi · 第一颗苹果！':'Kestrel · 已收集 '+score+' 颗。以上。','温柔浅笑','08')
  }else body.pop()
  drawSnake()
  if(food==null)return finish(true)
  timer=setTimeout(tick,Math.max(55,Math.max(78,[285,205,145][level]-(body.length-4)*3)*(turbo ? .48 : 1)))
 }
 function steer(d){
  if(ended||mode||!snake)return
  const last=turns.at(-1)??dir
  if((d+2)%4===last)return
  if(last!==d&&turns.length<2)turns.push(d)
  if(!playing){playing=true;q('.tip').textContent='点按四个方向转弯 · 避开墙和蛇身';tick()}
 }
 const count=i=>near[i].filter(j=>bomb[j]).length
 function drawMine(){
  state.forEach((v,i)=>{
   const c=grid.children[i],n=v===1?count(i):0
   c.className=v===2?'marked':v===1?'open n'+n:'closed'
   c.textContent=v===2?'⚑':n||''
  });stats();highlight()
 }
 function highlight(){
  grid.querySelector('.aim')?.classList.remove('aim')
  grid.children[cursor]?.classList.add('aim')
 }
 function reveal(){
  if(snake||!dlg.open||!dlg.classList.contains('pocket'))return
  const cell=grid.children[cursor]
  if(!cell)return
  const r=cell.getBoundingClientRect(),box=field.getBoundingClientRect()
  if(r.left<box.left||r.right>box.right)field.scrollLeft+=r.left-box.left+(r.width-field.clientWidth)/2
  if(r.top<box.top||r.bottom>box.bottom)field.scrollTop+=r.top-box.top+(r.height-field.clientHeight)/2
 }
 if(!snake){
  const observer=new ResizeObserver(reveal)
  observer.observe(field);observer.observe(grid)
  dlg.addEventListener('close',()=>observer.disconnect(),{once:true})
 }
 function cursorMove(d){
  if(mode||ended)return
  cursor=padStep(cursor,d,w,h);highlight()
  grid.children[cursor].scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function clock(){
  if(playing)return
  playing=true;stamp=performance.now();timer=setInterval(stats,250)
 }
 function pickCell(i,mark){
  if(ended||mode||i<0||snake)return
  if(mark&&state[i]!==1){
   if(state[i]===2)state[i]=0
   else if(state.filter(v=>v===2).length<total)state[i]=2
   gameFx.hit('flag');drawMine();save();return
  }
  if(state[i]===2)return
  if(!bomb){bomb=plantMines(near,i,total);say('Lumi · 这里已经安全啦。','温柔浅笑')}
  clock()
  const opened=[];let stack=[i]
  if(state[i]===1){
   if(near[i].filter(j=>state[j]===2).length!==count(i))return
   stack=near[i].slice()
  }
  while(stack.length){
   const j=stack.pop()
   if(state[j])continue
   if(bomb[j]){
    drawMine()
    bomb.forEach((v,k)=>{if(v){grid.children[k].textContent='*';grid.children[k].className='bomb'}})
    grid.children[j].style.background='#a43e44'
    return finish(false,j)
   }
   opened.push(j);state[j]=1
   if(!count(j))stack.push(...near[j])
  }
  drawMine();save()
  if(opened.length)gameFx.hit('mine')
  opened.slice(0,24).forEach((v,j)=>gameFx.shine(grid.children[v],j*6,155))
  if(state.filter(v=>v!==1).length===total)return finish(true)
 }
 function init(fresh=false){
  q('[data-pause]').textContent='暂停 Ⅱ';ended=false;playing=false;mode='';veil.hidden=true;sel.textContent=choices[level]+' ▾'
  grid.replaceChildren();field.scrollTo(0,0)
  if(snake){
   w=h=19;body=[180,179,178,177];dir=2;turns=[];food=185;best=read('snake'+level,0)
   q('.tip').textContent='点按上、下或右侧出发'
   say('Lumi · 看到那颗白苹果了吗？','期待')
  }else{
   ;[w,h,total]=[[9,9,10],[16,16,40],[30,16,99]][level]
   near=mineGrid(w,h);flag=false;q('.flag').setAttribute('aria-pressed','false')
   const old=fresh?null:read('mine'+level,null)
   bomb=old?.bomb||null;state=old?.state||near.map(()=>0);elapsed=old?.elapsed||0;best=read('record'+level,0)
   q('.tip').textContent='点按翻格 · 长按或右键插旗'
   say(level?'Kestrel · 可拖动雷区查看边缘。以上。':'Kestrel · 第一格安全。以上。','认真思考','06')
  }
  grid.className='matrix '+(snake?'serpent':'mines')
  grid.style.setProperty('--w',w);grid.style.setProperty('--h',h)
  for(let i=0;i<w*h;i++){const c=document.createElement('div');c.dataset.i=i;grid.append(c)}
  if(snake)drawSnake();else{drawMine();cursor=Math.floor(h/2)*w+Math.floor(w/2);highlight();if(bomb)clock();save();requestAnimationFrame(reveal)}
 }
 function direction(e){
  const r=field.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
  return Math.max(Math.abs(x),Math.abs(y))<.055||Math.abs(Math.abs(x)-Math.abs(y))<.022?-1:Math.abs(x)>Math.abs(y)?(x<0?0:2):(y<0?1:3)
 }
 field.onpointerdown=e=>{
  cancel()
  if(ended||mode||!e.isPrimary||e.button!==0)return
  const i=Number(e.target.dataset.i)
  if(!snake&&!Number.isInteger(i))return
  field.setPointerCapture(e.pointerId)
  touch={x:e.clientX,y:e.clientY,id:e.pointerId,d:direction(e),i}
  if(!snake)hold=setTimeout(()=>{cancel();if(state[i]!==1)pickCell(i,true)},440)
 }
 field.onpointermove=e=>{if(touch&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>(snake?14:8))cancel()}
 field.onpointercancel=cancel
 field.onpointerup=e=>{
  const p=touch;cancel()
  if(!p||e.pointerId!==p.id)return
  if(snake){if(p.d>=0&&p.d===direction(e))steer(p.d)}
  else if(document.elementFromPoint(e.clientX,e.clientY)===grid.children[p.i]){cursor=p.i;pickCell(p.i,flag);highlight()}
 }
 field.oncontextmenu=e=>{
  e.preventDefault()
  if(!snake&&e.pointerType!=='touch'&&e.button===2&&e.target.dataset.i!=null){cancel();pickCell(+e.target.dataset.i,true)}
 }
 if(!snake)q('.flag').onclick=()=>{
  if(ended||mode)return
  flag=!flag;q('.flag').setAttribute('aria-pressed',String(flag))
  q('.tip').textContent=flag?'插旗中 · 再点「插旗」恢复翻格':'点按翻格 · 长按或右键插旗'
 }
 let result='lost',wasRunning=false
 const picker=document.createElement('div')
 picker.className='veil picker';picker.hidden=true
 picker.innerHTML='<div><strong>'+ (snake?'选择速度':'选择难度')+'</strong><small>'+(snake?'更换速度将重新开局':'各难度分别保存进度')+'</small>'+choices.map((t,i)=>'<button data-choice="'+i+'">'+t+(snake?'':' · '+['9×9 / 10 雷','16×16 / 40 雷','30×16 / 99 雷'][i])+'</button>').join('')+'<button data-cancel>取消</button></div>'
 dlg.append(picker)
 sel.onclick=()=>{
  if(mode)return
  wasRunning=playing;stop();mode='choose';picker.hidden=false;sel.setAttribute('aria-expanded','true')
  picker.querySelectorAll('[data-choice]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===level)))
  picker.querySelector('[aria-pressed=true]').focus()
 }
 function choose(i){
  picker.hidden=true;sel.setAttribute('aria-expanded','false');mode=''
  if(i!==level){level=i;write(pref,level);init()}
  else if(wasRunning&&!ended){
   if(snake){turns=[];q('.tip').textContent='点按方向继续'}
   else clock()
  }
  field.focus({preventScroll:true})
 }
 picker.onclick=e=>{
  if(e.target.hasAttribute('data-choice'))choose(+e.target.dataset.choice)
  else if(e.target.hasAttribute('data-cancel')||e.target===picker)choose(level)
 }
 function pause(){if(!mode)menu(ended?result:'pause')}
 function hide(){if(document.hidden)pause()}
 function exit(){stop();document.removeEventListener('visibilitychange',hide);dlg.close();dlg.remove()}
 document.addEventListener('visibilitychange',hide)
 q('[data-exit]').onclick=q('[data-back]').onclick=exit
 q('[data-pause]').onclick=pause
 resume.onclick=()=>{
  if(ended){veil.hidden=true;mode='';q('[data-pause]').textContent='再来一局';field.focus();return}
  menu('')
  if(snake){turns=[];q('.tip').textContent='点按方向继续'}
  else if(bomb)clock()
 }
 again.onclick=()=>{
  if(!ended&&mode!=='confirm')return menu('confirm')
  init(true);field.focus()
 }
 dlg.oncancel=e=>{e.preventDefault();if(mode==='choose')choose(level);else pause()}
 dlg.onkeydown=e=>{
  e.stopPropagation()
  if(e.target===sel)return
  const d=['arrowleft','arrowup','arrowright','arrowdown','a','w','d','s'].indexOf(e.key.toLowerCase())
  if(snake&&d>=0){e.preventDefault();if(!e.repeat)steer(d%4)}
 }
 cabinet.setup(dlg)
 if(snake)attachPocket(dlg,{snake:true,move:steer,pause,
  start(){if(playing||ended)pause();else steer(dir)},
  freeze(){if(playing){stop();turns=[];q('.tip').textContent='点按方向继续'}else cancel()},
  boost(v){turbo=v&&!mode&&!ended}
 })
 else attachPocket(dlg,{change:()=>requestAnimationFrame(reveal),labels:['翻开','插旗'],move:cursorMove,a:()=>pickCell(cursor,false),b:()=>pickCell(cursor,true),pause,repeat:110,freeze:cancel})
 dlg.showModal();init();field.focus()
}
