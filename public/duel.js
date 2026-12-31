// Both seats only see completed moves. Cell indexes are 0..8 in reading order.
const tvLines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
const tvCell=['左上','上边','右上','左边','中央','右边','左下','下边','右下']
function tvPick(b,m,random=Math.random){
 const open=b.flatMap((v,i)=>v?[]:[i])
 const threats=(p)=>[...new Set(tvLines.filter(l=>l.filter(i=>b[i]===p).length===2&&l.some(i=>!b[i])).map(l=>l.find(i=>!b[i])))]
 const finish=threats(m),block=threats(-m)
 if(finish.length)return [finish[0],'落在'+tvCell[finish[0]]+'就能连成三个。']
 if(block.length)return [block[0],'对方差一格连线，先堵住'+tvCell[block[0]]+'。']
 const options=open.map(i=>{
  b[i]=m
  const attack=threats(m).length
  const risks=open.filter(j=>{
   if(i===j)return false
   b[j]=-m;const fork=threats(-m).length>=2;b[j]=0;return fork
  }).length
  b[i]=0
  const shape=i===4?3:i%2===0?2:0
  const score=(m===1?shape*1.5-5*risks+attack*2:shape+attack*6-risks)+random()*6
  return {i,attack,risks,score}
 })
 const {i,attack,risks}=options.sort((a,b)=>b.score-a.score)[0]
 return [i,attack>1?'同时威胁两条线，对方只能挡一条。':m===1&&options.some(x=>x.risks>risks)?'这里能减少对方制造双杀的机会。':attack?'造出两子相连，逼对方防守。':i===4?'中心能参与四条连线。':i%2===0?'角上能接三条线。':'先从边线试探。']
}
function duelTV(fist,session,bridge){
 const linked=!fist&&typeof sharedTable!=='undefined'&&!session
 const table=linked?sharedTable:null
 const dlg=document.createElement('dialog')
 dlg.id='fists';dlg.className='duelTV'
 if(fist)dlg.classList.add('handMatch')
 const names=['Lumi','Kestrel'],speeds=[.5,1,2,4],hands=rps.hands
 dlg.innerHTML=`<header><button data-back>‹ 游戏机</button><strong>${fist?'猜拳':'井字棋'} · 观战</strong><button data-more>菜单</button></header>
 <section class="tvScreen"><div class="tvStage">
 <div class="tvSignal"><span></span>${arcDay.button}<span>${fist?'抢五 · 平局不计分':'三子连线 · 轮换先手'}</span></div>
 <div class="tvArena">${names.map((n,i)=>`<div class="tvSeat"><picture class="actorBox"><img alt="${n}" src="${portraits.idle(i?'home-k/06.webp':'home-faces/期待.webp')}"></picture><div>${n} <b></b></div></div>`).join('')}<div class="tvField"></div></div>
 <div class="tvResult" aria-live="polite"></div>
 <div class="tvTalk"><div><b>Lumi</b> <span></span></div><div><b>Kestrel</b> <span></span></div></div>
 </div><div class="tvNotes"><div class="tvTabs"><button data-log>对局记录</button><button data-why>查看思考</button></div><div class="tvFork"><button data-take></button>${fist?'<button data-k>接管 Kestrel</button>':''}<button data-return hidden>返回原局</button></div><div class="tvList"  tabindex="0"></div></div>
 <div class="tvBar"><button data-run></button><button data-next>单步 ▸</button><button data-speed>1×</button><button data-new>再来一局</button></div><div class="tvBar picks" hidden>${hands.map((h,i)=>`<button data-hand="${i}">${i+1} · ${h}</button>`).join('')}</div></section>`
 document.body.append(dlg)
 if(bridge)dlg.dataset.fromDesk='1'
 const q=s=>dlg.querySelector(s),seats=[...dlg.querySelectorAll('.tvSeat')],list=q('.tvList')
 const speech=arcTalk.create(dlg,[q('.tvTalk div:first-child span'),q('.tvTalk div:last-child span')],i=>seats[i].querySelector('img'))
 const day=arcDay.watch(dlg,fist?6:5,speech,reset,session)
 let faces=['期待','06']
 let log,board,turn,score,brain,ended,running,timer,thinking=false,speed=1,starter=1,line,last,dialogue
 let source=null,human=-1,cursor=4,seed
 dlg.roofGuest=()=>human>=0||!!source
 const mine=()=>!ended&&human>=0&&(fist||human===turn)
 function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return seed/4294967296
 }
 function branch(at,seat=0){
  if(source||at<0||at>log.length||ended&&at===log.length)return
  freeze()
  source={log,board,turn,line,ended,last,dialogue,seed,score,brain,faces:faces.slice(),scroll:list.scrollTop}
  seed=log[at]?.seed??seed
  if(fist){
   const before=log[at]?.before
   brain=rps.versusLumi(before?.memory??brain.snapshot())
   score=(before?.score??score).slice()
   log=log.slice(0,at);human=seat;cursor=0;ended=false;list.scrollTop=0
   last='第 '+(at+1)+' 手 · 你替 '+names[seat]+' 出拳'
   dialogue=seat?['换你来跟我猜啦？','交给你了。']:['这手你来猜吧！','我会留意你的习惯。以上。']
   face(0,'期待');face(1,'06');paint();return
  }
  log=log.slice(0,at);board=Array(9).fill(0)
  turn=starter
  for(const move of log){board[move.i]=turn?-1:1;turn=1-turn}
  human=turn;cursor=board[4]?board.indexOf(0):4
  line=null;ended=false;list.scrollTop=0
  last='第 '+(at+1)+' 手 · 你替 '+names[human]+' 落子'
  dialogue=human?['那我就跟你下一盘啦。','这一步交给你。']:['等等，你有别的走法吗？','我等你落子。']
  face(0,'期待');face(1,'06');paint()
 }
 function restore(){
  if(!source)return
  freeze()
  ;({log,board,turn,line,ended,last,dialogue,seed,score,brain}=source)
  faces=source.faces.slice()
  const scroll=source.scroll
  source=null;human=-1;paint();list.scrollTop=scroll
 }
 function put(i){
  if(!mine()||!q('.veil').hidden)return
  if(fist){
   if(!Number.isInteger(i)||i<0||i>2)return
   cursor=i;playHand(i);paint();return
  }
  if(board[i]||!Number.isInteger(i)||i<0||i>8)return
  playCell(i);running=!ended;paint();schedule()
 }
 if(fist){
  q('[data-k]').onclick=()=>branch(log.length-Number(ended),1)
  q('.picks').onclick=e=>{const b=e.target.closest('[data-hand]');if(b)put(+b.dataset.hand)}
 }
 {
  q('[data-take]').onclick=()=>{
   if(linked&&!source&&!ended){
    human=human<0?turn:-1;running=human<0;cursor=board.indexOf(0);paint();schedule();return
   }
   if(!source)branch(ended?log.length-1:log.length)
   else if(!ended){human=-1;running=true;last=fist?'已交还角色 · 继续猜拳':'交还棋局 · '+names[turn]+' 落子';paint();schedule()}
  }
  q('[data-return]').onclick=restore
  list.onclick=e=>{const b=e.target.closest('[data-retry]');if(b)branch(+b.dataset.retry,+b.dataset.seat||0)}
  q('.tvField').onclick=e=>{const b=e.target.closest('[data-cell]');if(b)put(+b.dataset.cell)}
 }
 function face(i,id){
  faces[i]=id
 }
 function playHand(input){
  const startSeed=seed,before=source?null:{memory:brain.snapshot(),score:score.slice()}
  // Draw both predictions from the pre-round state, then substitute the player hand.

  const l=rps.lumi(log.map(r=>r.k),random),k=brain.predict(!log.length,score.every(x=>x===4),random)
  if(human===0)l.hand=input
  if(human===1)k.hand=input
  const result=(l.hand-k.hand+3)%3
  if(result)score[result-1]++
  ended=score.includes(5)
  brain.learn(k,l.hand,result,ended)
  const victor=result?names[result-1]+' +1':'平局'
  const pct=p=>Math.round(p*100)+'%'
  const reason=[(l.two.some(Boolean)?'连续两手有过相同走势':l.one.some(Boolean)?'参考上次相同出拳后的变化':log.length?'参考本场出拳频率':'开局三种拳等概率')+'，猜她出'+hands[l.guess]+'（'+pct(l.p[l.guess])+'）。',
   (k.first?'此前交手 '+k.games+' 场':k.final?'参考决胜手习惯':'追踪'+(k.active.length?['重复','顺循环','逆循环','模仿','反击','胜留','败换','偏好'][k.active[0].i]:'走势'))+'，'+['直接预测','反向推演一层','反向推演两层'][k.layer]+'，猜'+hands[k.guess]+'（'+pct(k.forecast[k.guess])+'）。']
  const same=log.at(-1)?.k===k.hand
  if(human>=0)reason[human]='由你出拳 · '+hands[input]
  const brief=[
   [l.two.some(Boolean)?'前两手':l.one.some(Boolean)?'上一手':log.length?'出拳频率':'等概率',hands[l.guess]],
   [k.final?'决胜习惯':k.first?'开局记录':k.layer?'反推'+k.layer+'层':k.active.length?'追踪'+['重复','顺序','逆序','模仿','反击','胜留','败换','偏好'][k.active[0].i]:'看走势',hands[k.guess]]
  ]
  if(human>=0)brief[human]=['你来出拳','']
  log.push({before,seed:startSeed,brief,result,l:l.hand,k:k.hand,text:hands[l.hand]+' / '+hands[k.hand]+'　'+victor,reason})
  last=ended?names[result-1]+' 赢得比赛！':victor
  dialogue=ended?(result===1?['五分！这次我记住啦。','下一场我还会记得。']:['再来一场，我重新想想。','五分，记录完毕。以上。']):
   same?['你又出了'+hands[k.hand]+'呀。','没有规定必须换。以上。']:
   result===0?['咦，想到一起了。','平手，再来。']:result===1?['这分归我啦！','调整预测。']:['唔，被猜到了……','拿下一分。']
  if(human>=0)dialogue[human]=ended?'这局练习结束啦。':'你替我出了'+hands[input]+'。'
  face(0,['疑惑','开怀笑','鼓脸生气'][result]);face(1,['03','05','08'][result])
 }
 function playCell(input){
  const before=seed,manual=input!=null
  const [i,reason]=manual?[input,'由你落子。']:tvPick(board,turn?-1:1,random)
  board[i]=turn?-1:1
  line=tvLines.find(l=>l.every(j=>board[j]===board[i]))
  ended=!!line||board.every(Boolean)
  const mark=turn?'O':'X'
  log.push({i,seed:before,text:(manual?"你 · ":"")+names[turn]+'　'+mark+' · '+tvCell[i],reason:[turn?'':reason,turn?reason:'']})
  last=ended?(line?names[turn]+' 连成三子！':'平局 · 棋盘满了'):names[turn]+' 落在'+tvCell[i]
  dialogue=ended?(line?(turn?['啊，这条线没守住。','连线完成。以上。']:['这条线我留了好久！','下局换先手。']):['九格都坐满啦。','平局。再来。']):
  turn?['让我看看还剩哪条线……',reason]:[reason,'正在计算下一步。']
  face(0,ended?(line?(turn?'疑惑':'开怀笑'):'温柔浅笑'):turn?'认真思考':'期待')
  face(1,ended?(line?(turn?'08':'13'):'03'):turn?'06':'11')
  turn=1-turn
  if(mine()){
   cursor=board[4]?board.indexOf(0):4
   last+=' · 轮到你了'
  }
 }
 function notes(){
  q('[data-log]').setAttribute('aria-pressed',!thinking)
  q('[data-why]').setAttribute('aria-pressed',thinking)
  const offset=list.scrollTop,oldHeight=list.scrollHeight
  list.innerHTML=log.slice().reverse().map((r,j)=>'<div><small>'+String(log.length-j).padStart(2,'0')+'</small> '+r.text+(fist&&!source?'<div class="replay">'+names.map((n,i)=>'<button data-retry="'+(log.length-j-1)+'" data-seat="'+i+'">替 '+n+' 重出</button>').join('')+'</div>':!fist&&!source?'<button data-retry="'+(log.length-j-1)+'" aria-label="重走第 '+(log.length-j)+' 手">重走</button>':'')+(thinking?r.reason.map((s,i)=>s?'<p><b>'+names[i]+'</b> '+s+'</p>':'').join(''):'')+'</div>').join('')||'等待第一手…'
  list.scrollTop=offset>2?offset+list.scrollHeight-oldHeight:0
 }
 function status(){
  q('.tvSignal span').textContent=(source?'分支 · ':'')+(ended?'■ 终局':mine()&&fist?'替 '+names[human]:mine()?'你执'+(turn?'O':'X'):running?'● 直播':'Ⅱ 暂停')+' / '+String(log.length).padStart(2,'0')
  q('[data-run]').textContent=ended?'已结束':mine()?'请落子':running?'Ⅱ 暂停':'▶ 继续'
  q('[data-run]').disabled=q('[data-next]').disabled=ended||mine()
  if(fist){
   const label=ended?'重出末手 · ':'接管 '
   q('[data-take]').textContent=source?'交还角色':label+'Lumi'
   q('[data-k]').textContent=label+'Kestrel'
   q('[data-k]').hidden=!!source
   q('[data-take]').hidden=!!source&&(human<0||ended)
   q('[data-return]').hidden=!source
   q('header strong').textContent=source?'猜拳 · 分支':'猜拳 · 观战'
   q('.tvSignal span:last-child').textContent=source?'练习 · 不写入记忆':'抢五 · 平局不计分'
   q('.tvBar').hidden=mine();q('.picks').hidden=!mine()
   const a=q('[data-pad=a]')
   if(a){a.querySelector('span').textContent=mine()?'出拳':'单步';a.setAttribute('aria-label',a.textContent)}
  }else{
   const take=q('[data-take]')
   take.textContent=source||linked&&human>=0&&!ended?'交还角色':ended?'重走最后一手':'接管 '+names[turn]
   take.hidden=!!source&&(human<0||ended)
   q('[data-return]').hidden=!source
   q('header strong').textContent=source?'井字棋 · 分支':'井字棋 · 观战'
   q('.tvSignal span:last-child').textContent=source?'练习 · 不计成绩':'三子连线 · 轮换先手'
   const a=q('[data-pad=a]')
   if(a){a.querySelector('span').textContent=mine()?'落子':'单步';a.setAttribute('aria-label',a.textContent)}
  }
  q('[data-new]').disabled=!ended||!!source
  q('[data-speed]').textContent=speeds[speed]+'×'
 }
 function paint(){
  dlg.roofResult=ended?{draw:!fist&&!line,close:fist&&score.includes(4)}:null
  const r=log.at(-1)
  seats.forEach((s,i)=>{
   s.querySelector('b').textContent=fist?score[i]:i?'O':'X'
   s.classList.toggle('tvOn',!ended&&(fist||i===turn))
  })
  q('.tvField').innerHTML=fist?'<div class="tvFists">'+[r?.l,r?.k].map(x=>'<div>'+(x==null?'?':rps.icon(x)+hands[x])+'</div>').join('<small>VS</small>')+'</div>':'<div class="tvGrid">'+board.map((x,i)=>'<span class="'+(line?.includes(i)?'three':r?.i===i?'fresh':'')+'">'+(x===1?'X':x?'O':'')+'</span>').join('')+'</div>'
  if(fist&&(dlg.closest('.roofSlot')||document.querySelector('.roofSlot[data-loading]'))){
   const hand=q('.tvFists')
   const title=document.createElement('div')
   title.className='handTally'
   title.innerHTML='<span>Lumi</span><strong>'+score.join(' : ')+'</strong><span>Kestrel</span>'
   hand.before(title)
   hand.querySelector('small').textContent=ended?'终局':log.length?'第 '+log.length+' 手':'抢五'
   for(const [i,el] of [...hand.querySelectorAll('div')].entries()){
    const [basis,prediction]=r?.brief?.[i]||[i?'回看开局':'观察对手','']
    const detail=document.createElement('small')
    detail.textContent=basis+(prediction?' · 猜'+prediction:'')
    el.append(detail)
    if(r?.result===i+1)title.children[i*2].classList.add('handPoint')
   }
  }
  if(fist&&mine())highlight()
  if(!fist&&mine())q('.tvGrid').innerHTML=board.map((x,i)=>'<button data-cell="'+i+'" aria-label="'+tvCell[i]+(x?x===1?' X':' O':' 空位')+'" '+(x?'disabled':'')+' class="'+(i===cursor?'aim':'')+'">'+(x===1?'X':x?'O':'')+'</button>').join('')
  if(!fist)q('.tvGrid').querySelectorAll('span,button').forEach(el=>el.dataset.symbol=el.textContent)
  q('.tvResult').textContent=last
  const fast=speeds[speed]>=2&&!ended
  const follow=ended&&!source?(fist?(score[0]===5?['要不要现在就试试？','好。手先藏到背后。']:['你猜我第一手出什么？','先把手里的石头放下。']):!line?['这回还要抢中间吗？','你先挑。我等你。']:[]):[]
  speech.sync(false)
  const note=ended&&!source&&!restoredEnd?memory.finish(fist?score[1]-score[0]:line?(turn===1?-1:1):0,score.slice()):null
  if(fist&&note?.lastChance&&dlg.roofScene&&!note.shown){
   note.shown=true;speech.clear();dlg.roofScene(note)
  }else if(note)speech.pair(note,note.l,note.k,note)
  else if(!source&&running&&!ended&&!fast&&[3,4,9,10].includes(log.length))
   speech.silence(dialogue,log.length%2?['认真思考','03']:['温柔浅笑','06'])
  else speech.pair(dialogue,dialogue[0],dialogue[1],{faces:faces.slice(),scene:ended&&!source&&(fist||line)?(fist?score[0]===5:turn===1)?'afterLoss':'checkIn':undefined,first:!fist&&!ended&&log.length&&turn===0?1:0,instant:!ended&&(!running||fast),follow})
  if(ended&&!source&&!restoredEnd)arcGifts.grant(fist?6:5,fist?5:1,'一起观战')
  day.state(ended,!!source,running)
  notes();status()
 }
 function schedule(){
  if(roofHold(dlg,schedule))return
  clearTimeout(timer)
  if(running&&!ended)timer=setTimeout(step,(fist?2250:turn?1490:1940)/speeds[speed])
 }
 function freeze(){day.activity(false);day.stop();speech.sync(!ended);running=false;clearTimeout(timer);status()}
 function step(){
  if(ended||mine()||!dlg.open)return
  if(speeds[speed]<=2)gameFx.hit(fist?'hand':turn?'ring':'cross')
  if(fist)playHand();else playCell()
  if(ended||mine())running=false
  paint()
  if(fist)gameFx.shine(q('.tvFists'),0,160)
  else if(line)line.forEach((cell,n)=>gameFx.shine(q('.tvGrid').children[cell],n*85,350))
  schedule()
 }
 function toggle(){if(!ended&&!mine()){if(running)day.stop();running=!running;day.activity(running);speech.sync(!running);status();schedule()}}
 function once(){freeze();step()}
 function pace(delta){speed=(speed+delta+4)%4;status();schedule()}
 function view(on){thinking=on;if(on)freeze();notes()}
 let restoredEnd=false,memory
 function reset(){
  memory=arcMemory.round(fist?6:5)
  speech.clear();seed=Math.floor(Math.random()*4294967296);list.scrollTop=0
  if(linked){restoredEnd=false;human=-1;source=null}
  starter=linked?0:1-starter;turn=starter;log=[];score=[0,0];board=Array(9).fill(0);line=null
  if(fist)brain=rps.versusLumi()
  ended=false;running=true
  last=fist?'石头、剪刀、布！':names[turn]+' 先手'
  dialogue=fist?['这回你会先出什么呢？','先看看你的习惯。']:['让我先看看棋盘。','目标，三子连线。以上。']
  face(0,'期待');face(1,'06');paint();schedule()
 }
 const hidden=()=>{if(document.hidden&&!dlg.roofWaiting)freeze()}
 const exit=()=>{dlg.close()}
 dlg.addEventListener('close',()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',hidden);dlg.remove()})
 document.addEventListener('visibilitychange',hidden)
 q('[data-back]').onclick=exit
 q('[data-run]').onclick=toggle;q('[data-next]').onclick=once
 q('[data-speed]').onclick=()=>pace(1);q('[data-new]').onclick=reset
 q('[data-why]').onclick=()=>view(true);q('[data-log]').onclick=()=>view(false)
 if(linked){
  memory=arcMemory.round(5);seed=Math.floor(Math.random()*4294967296)
  starter=0;turn=0;log=[];score=[0,0];board=Array(9).fill(0);ended=false
  last='轮到 Lumi 落子';dialogue=['位置留好了。','接着下。']
  for(const cell of table.moves)playCell(cell)
  restoredEnd=ended;human=table.hand
  running=!table.paused&&!ended&&!mine()
  if(mine())cursor=board.indexOf(0)
  paint();schedule()
  dlg.addEventListener('close',()=>{
   table.outcome=!!(source?source.ended:ended);table.moves=(source?.log||log).map(m=>m.i);table.hand=source?-1:human
   if(!ended&&!mine())table.paused=!running
   if(ended)table.hand=-1
   bridge?.()
  },{once:true})
 }else reset()
 const controls={labels:['单步','思考'],freeze,exit,start:toggle,a:()=>mine()?put(cursor):once,b:()=>view(!thinking),move:d=>mine()?aim(d):d%2?list.scrollBy(0,d===1?-80:80):pace(d===0?-1:1)}
 function highlight(){
  q('.picks').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('aim',i===cursor))
 }
 function aim(d){
  if(fist){cursor=(cursor+(d<2?2:1))%3;highlight();return}
  cursor=padStep(cursor,d,3,3)
  q('.tvGrid .aim')?.classList.remove('aim')
  q('.tvGrid').children[cursor].classList.add('aim')
 }
 dlg.onkeydown=e=>{
  e.stopPropagation()
  if(!mine()||!q('.veil').hidden)return
  const d=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key)
  if(d>=0){e.preventDefault();aim(d);q('.tvList').focus({preventScroll:true})}
  else if(/^[1-9]$/.test(e.key)&&!e.repeat)put(+e.key-1)
  else if(e.key==='Enter'&&e.target===list)put(cursor)
 }
 attachPocket(dlg,controls)
 const pause=controls.pause
 controls.pause=()=>{
  pause();speech.sync(true)
  q('.veil strong').textContent=ended?'本局结束':'已暂停'
  q('[data-resume]').textContent=ended?'查看终局':mine()&&fist?'继续出拳':mine()?'继续落子':'继续游戏'
 }
 q('[data-more]').onclick=controls.pause
 q('[data-resume]').onclick=()=>{q('.veil').hidden=true;speech.sync(false);if(!running&&!ended)toggle()}
 showGameSurface(dlg)
}
