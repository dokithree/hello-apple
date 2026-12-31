const cabinet=(()=>{
 const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
 const names=['一起','Lumi','Kestrel','关闭']
 let seat=read('arc.seat',0),selected=0
 if(!names[seat])seat=0
 function controls(){
  const el=document.createElement('div')
  el.className='spectators'
  el.innerHTML='<span>观战席</span>'+names.map((n,i)=>'<button aria-pressed="'+(i===seat)+'">'+n+'</button>').join('')
  el.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   seat=i;try{localStorage.setItem('arc.seat',i)}catch{}
   document.querySelectorAll('.spectators').forEach(s=>s.querySelectorAll('button').forEach((x,j)=>x.setAttribute('aria-pressed',j===seat)))
   const dlg=document.querySelector('#merge')
   if(dlg)apply(dlg)
  })
  return el
 }
 const crews=new WeakMap()
 function apply(dlg){
  dlg.dataset.watch=seat
  const out=dlg.querySelector('output'),text=out.dataset.line||''
  let line=text
  if(seat===1&&text.startsWith('Kestrel'))line='Lumi · '+text.slice(10).replace(/以上。$/,'').replace('此路不通。','哎呀，撞上了……').replace('第一格安全。','第一格放心点吧~').replace('记录在案。','我记住啦！')
  if(seat===2&&text.startsWith('Lumi'))line='Kestrel · '+text.slice(7).replace('啊，差一点……','触雷了。').replace('哇！真的合出来了！','目标达成。以上。').replace('看到那颗白苹果了吗？','目标在右侧。').replace('这里已经安全啦。','首轮排查完成。以上。').replace('好厉害！','任务完成。').replace('再来一局吧！','已重置。').replace(/已经有 (\d+) 了呀……/,'已合成 $1。')
  const crew=crews.get(dlg)
  if(crew){
   crew.cast.clear()
   crew.cast.begin(crew.faces,null,false,seat)
   crew.cast.turn(line.startsWith('Kestrel')?1:0,true)
  }
  out.textContent=line.startsWith('Kestrel · ')?'Kestrel · '+arcTalk.voice(1,line.slice(10)):line
 }
 function speak(dlg,text,faces=['期待','06']){
  dlg.querySelector('output').dataset.line=text
  const crew=crews.get(dlg)
  if(crew)crew.faces=faces
  apply(dlg)
  const out=dlg.querySelector('output'),line=out.textContent.match(/^(Lumi|Kestrel) · (.+)$/)
  if(line&&seat!==3&&dlg.open&&dlg.querySelector('.veil').hidden)chatter.speak(dlg,out,+(line[1]==='Kestrel'),line[2])
 }
 function setup(dlg){
  const cast=arcFaces.cast(dlg,i=>dlg.querySelector(i?'.duo .actorBox:last-child img':'.duo img'))
  crews.set(dlg,{cast})
  const veil=dlg.querySelector('.veil')
  const sync=()=>{if(!veil.hidden)chatter.stop(dlg);cast.sync(document.hidden||!veil.hidden)}
  const observer=new MutationObserver(sync)
  observer.observe(veil,{attributes:true,attributeFilter:['hidden']})
  document.addEventListener('visibilitychange',sync)
  dlg.addEventListener('close',()=>{
   observer.disconnect();document.removeEventListener('visibilitychange',sync)
   cast.clear();crews.delete(dlg)
  },{once:true})
  const panel=dlg.querySelector('.veil > div')
  panel.insertBefore(controls(),panel.querySelector('button'))
  speak(dlg,dlg.querySelector('output').textContent)
 }
 function record(i){
  if(i===8)return "上次停在 · 第 "+(read("arc.life.1",{})?.gen||0)+" 代"
  if(i===7)return "归档进度 "+Object.keys(read("box.v2",{})).length+" / 30"
  if(i===6)return "抢五获胜 "+read("rpsWins",0)+" 场"
  if(i===4)return '最远飞过 '+read('flightBest',0)+' 座'
  if(i===5)return '人机获胜 '+read('xoWins',0)+' 局'
  const n=read('arc.'+(i===1?'speed':'level'),0)
  if(i===0)return '最高分　'+(read('apple.merge.1',{}).best||0)
  if(i===1)return ['悠闲','普通','高速'][n]+' · 最多 '+read('arc.snake'+n,0)+' 颗'
  if(i===2){const r=read('arc.record'+n,0);return ['初级','中级','高级'][n]+' · '+(r?'最快 '+r+' 秒':'尚未通关')}
  return '最长回声　'+read('windowBest',0)+' 轮'
 }
 const games=[
 ['2048','合并相同的数字，向 2048 出发。','#b9ef91',openMerge],
 ['贪吃蛇','点按四个方向，追逐白苹果。','#93e8c5',()=>openArcade(true)],
 ['扫雷','读懂数字，标出藏起来的雷。','#99caff',()=>openArcade(false)],
 ['窗灯回声','记住亮灯顺序，依次点回来。','#ffcc82',startGame],
 ['飞翔的 Kestrel','轻点振翅，穿越第 37 区。','#ffac9b',()=>duoGames.open(true)],
 ['井字棋','挑战两位棋手，或与朋友同屏对弈。','#b7b5ff',()=>duoGames.open(false)],
 ["猜拳","与 Lumi 或 Kestrel 抢先赢下五分。","#ffc28d",()=>rps.open()],["推箱子","带 Lumi 把数据箱推入归档点。","#ffd087",()=>cacheBox.open()],["生命游戏","点亮五颗细胞，看看它们会走多远。","#9deaac",()=>lifeLab.open()]]
 function draw(screen,i,t){
  if(i===8)return lifeLab.preview(screen,t)
  if(i===7)return cacheBox.preview(screen,t)
  if(i===6)return rps.preview(screen,t)
  if(i>=4)return duoGames.preview(screen,i,t)
  const size=[4,13,6,2][i]
  screen.className='demo demo'+i
  screen.style.setProperty('--n',size)
  const cells=Array(size*size).fill('')
  if(i===0){
   const frames=[[2,2,4,8,4,4,8,16,8,8,16,32,16,32,64,128],[4,4,8,0,8,8,16,0,16,16,32,2,16,32,64,128],[8,8,0,0,16,16,0,0,32,32,2,0,16,32,64,128],[16,0,0,0,32,0,0,2,64,2,0,0,16,32,64,128]]
   frames[t%4].forEach((v,k)=>{if(v)cells[k]='<b style="background:'+['','#34465b','#435e77','#386e70','#48794e','#91702f','#a45732','#a04249'][Math.log2(v)]+'">'+v+'</b>'})
  }else if(i===1){
   const path=[]
   for(let j=0;j<8;j++)path.push(28+j)
   for(let j=0;j<8;j++)path.push(36+j*13)
   for(let j=0;j<8;j++)path.push(140-j)
   for(let j=0;j<8;j++)path.push(132-j*13)
   for(let j=0;j<7;j++)cells[path[(t+32-j)%32]]=j?'#':['>','v','<','^'][Math.floor(t%32/8)]
   cells[path[(Math.floor(t/8)*8+8)%32]]='<b class="pip"></b>'
  }else if(i===2){
   const bombs=[4,12,22,32],near=mineGrid(6,6)
   cells.forEach((_,k)=>{
    if(k===4||k===12){cells[k]='<b class="red">⚑</b>';return}
    if(!bombs.includes(k)&&k%6+Math.floor(k/6)<=2+t%7){
     const n=near[k].filter(j=>bombs.includes(j)).length
     cells[k]='<b class="num'+n+'">'+(n||'')+'</b>'
    }
   })
  }else cells.forEach((_,k)=>cells[k]='<b class="'+([0,1,3,2,0,3][t%6]===k?'lit':'')+'">0'+(k+1)+'</b>')
  screen.innerHTML=cells.map(x=>'<span>'+x+'</span>').join('')
 }
 function show(){
  const home=document.createElement('button')
  home.className='arcReturn';home.textContent='[ 回家 ]';home.onclick=()=>go(7)
  const book=document.createElement('button')
  book.className='giftOpen'
  book.onclick=()=>arcGifts.open(selected)
  arcGifts.restore(read)
  const refreshBook=()=>{book.textContent='✦ 纪念册 '+arcGifts.count()+'/10'}
  refreshBook()
  window.addEventListener('apple:earned',refreshBook)
  page.querySelector('.back').after(home,book)
  const box=add('div','');box.className='cabinet'
  box.innerHTML='<div class="catalog"></div><div class="monitor"><div class="glass"><div class="demo"></div></div><div class="detail"><small>▶ DEMO</small><strong></strong><div class="desc"></div><div class="record"></div><div class="tvLaunch"><button class="playNow"></button><button class="tvWatch" hidden>看她们玩</button></div></div></div>'
  const q=s=>box.querySelector(s)
  box.append(controls())
  let loop,t=0
  const stop=()=>clearInterval(loop)
  const rows=games.map(([name,,color],i)=>{
   const b=document.createElement('button')
   b.style.setProperty('--tone',color)
   b.innerHTML='<small>0'+(i+1)+'</small>'+name+'<span>›</span>'
   b.onclick=()=>selected===i?launch():choose(i)
   q('.catalog').append(b);return b
  })
  function choose(i){
   selected=i;stop();t=0
   q('.tvWatch').hidden=false;q('.tvWatch').textContent=i===8?'小小实验室':'看她们玩'
   rows.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
   const [name,desc,color]=games[i]
   box.style.setProperty('--tone',color)
   q('strong').textContent=name;q('.desc').textContent=desc;q('.record').textContent=record(i)
   const resume=i===8&&read('arc.life.1',null)||i===0&&read('apple.merge.1',{}).board?.length===16||i===2&&read('arc.mine'+read('arc.level',0),{})?.bomb
   q('.playNow').textContent=resume?'▶ 继续游戏':'▶ 开始游戏'
   function frame(){if(!document.hidden&&!document.querySelector('#merge,#fists,#cacheBox,#lifeLab'))draw(q('.demo'),i,t++)}
   frame()
   if(!preferences.motion.matches)loop=setInterval(frame,[950,170,530,520,90,620,710,590,320][i])
  }
  function launch(){
   games[selected][3]();postOffice.game(games[selected][0])
   document.querySelector('#merge,#fists,#cacheBox,#lifeLab').addEventListener('close',()=>{if(box.isConnected)choose(selected)},{once:true})
  }
  q('.tvWatch').onclick=()=>arcDay.launch(selected)
  q('.playNow').onclick=launch
  gameKey=choose;stopGame=()=>{stop();gameKey=null;window.removeEventListener('apple:earned',refreshBook)}
  choose(selected)
 }
 return {show,setup,speak}
})()
