// A shared match survives leaving the rooftop. Other cartridges use the arcade's own rules.
function coinStory(){
  const empty='INSERT COIN\nCREDIT 00',full='INSERT COIN\nCREDIT 01'
  return [[1900,empty,0,'我们有硬币吗？'],[1400,empty,1,'没有。'],[950,full],
   [1750,full,0,'你做了什么？'],[1900,full,1,'修改了一个变量。'],[2000,full,0,'这样真的可以吗？'],[2400,full,1,'是我们自己的网站。以上。']]
 }
const sharedTable={moves:[],hand:-1,paused:false}
// Some games draw their opening position before showGameSurface is called.
function roofHold(d,begin){
 if(!d.roofWaiting&&!document.querySelector('.roofSlot[data-loading]'))return false
 if(begin)d.roofBegin=begin
 return true
}
function showGameSurface(d){
 const slot=document.querySelector('.roofSlot[data-loading]')
 if(!slot)return d.showModal()
 slot.append(d);d.classList.add('docked');d.show()
}
function rooftopGames(stage,pair,label,quiet,after){
 const play=stage.querySelector('[data-playroof]')
 const booth=document.createElement('section')
 booth.className='booth';booth.hidden=true
 booth.innerHTML='<div class="roofBar"><button data-fold>‹ 收起</button><strong></strong><button data-swap>换游戏</button></div><div class="roofSlot"></div><div class="roofKeys"></div><div class="cartShelf" hidden><strong>选一盘给她们玩</strong><div>'+arcDay.titles.map((n,i)=>'<button data-cart="'+i+'">'+n+'</button>').join('')+'</div><button data-cancel>‹ 返回</button></div>'
 stage.append(booth)
 const q=s=>booth.querySelector(s),slot=q('.roofSlot'),keys=q('.roofKeys'),shelf=q('.cartShelf')
 let game,observer,titles,timer,closing=false,resume=false,last=5
 const srcs=[...pair.querySelectorAll('img')].map(img=>img.src)
 const pictures=[...pair.querySelectorAll('img')]
 const banter=[
  ['角落留给谁？','最大的那块。'],['第一颗苹果归谁？','先到先得。'],['这格安全吗？','还没开局。以上。'],
  ['灯亮了叫我。','别眨眼。'],['飞低一点？','听你的。'],['中间留给我？','看你手速。'],
  ['我出石头哦。','记录在案。以上。'],['帮我看着墙角。','别推进去。'],['这次画什么？','一颗星。']
 ]
 const more=midnight.season()?[['明年还打吗？','已预约。以上。'],['赢了放烟花？','平局也放。'],['听见钟声了吗？','先看这一局。']]:[['你紧张吗？','只有一点。'],['准备好了吗？','等你呢。'],['再比一次？','这次我赢。']]
 const visits=Array(9).fill(0)
 const ready=document.createElement('div')
 ready.className='roofReady';ready.hidden=true
 ready.innerHTML='<strong role="timer"></strong><i aria-hidden="true"></i>'

 let pending=null,hold=null,cutScene=null
 function stopScene(){cutScene?.();cutScene=null}
 booth.addEventListener('click',stopScene,true)
 function lastRound(d,note,restart){
  if(lastMinute()||hold||closing||game!==d||!shelf.hidden||document.hidden)return
  d.playingScene=true
  const field=d.querySelector('.tvField'),timers=[]
  const later=(ms,fn)=>timers.push(setTimeout(fn,ms))
  function speak(i,t){
   t=arcTalk.voice(i,t)
   const who=i?'Kestrel':'Lumi'
   label.dataset.who=who;label.textContent=who+'　'+t
   chatter.speak(d,label,i,t,{background:true,limit:950})
  }
  cutScene=()=>{
   timers.forEach(clearTimeout);field.style.removeProperty('opacity')
   chatter.stop(d);d.playingScene=false;label.textContent=''
  }
  label.textContent='Lumi　5 分！'
  pictures[0].src='home-faces/开怀笑.webp';pictures[1].src='home-k/01.webp'
  later(1900,()=>{if(!preferences.motion.matches)field.style.opacity='.38';label.textContent=''})
  later(3200,()=>pictures[0].src='home-faces/疑惑.webp')
  later(3900,()=>speak(0,'还来吗？'))
  later(5600,()=>{label.textContent='Kestrel　……';pictures[1].src='home-k/11.webp'})
  later(6800,()=>{field.style.removeProperty('opacity');cue('send')})
  later(7800,()=>{note.onLine(1);speak(1,'最后一局。以上。')})
  later(9300,()=>pictures[0].src='home-faces/憋笑.webp')
  later(10400,()=>{stopScene();if(game===d&&!hold&&!closing&&shelf.hidden&&!document.hidden)restart.click()})
 }
 let rounds=0,draws=0,active=0,waiting=0,scene=null,previous=-1
 const restAt=()=>600000+Math.random()*300000
 let due=restAt()
 const screen=document.createElement('button')
 screen.className='roofBreak';screen.hidden=true;booth.append(screen)
 function cleanBreak(){
  scene=null;waiting=0;screen.hidden=true;booth.classList.remove('yearResume')
  slot.inert=keys.inert=!!pending
  if(booth.classList.contains('resting')){booth.classList.remove('resting');mixAudio()}
  booth.classList.remove('between')
 }
 function showBreak(type,next,steps){
  scene={type,next,steps,time:0};booth.classList.toggle('yearResume',type==='year')
  slot.inert=keys.inert=true;screen.hidden=false;booth.classList.add('between')
  if(type==='rest'){booth.classList.add('resting');mixAudio()}
  advance()
 }
 function advance(){
  const item=scene.steps.shift()
  if(!item)return finishBreak()
  const [ms,title,i,raw]=item
  const line=arcTalk.voice(i,raw)
  scene.time=ms;screen.textContent=title
  if(i==null){scene.caption=label.textContent='';return}
  const who=i?'Kestrel':'Lumi'
  scene.who=label.dataset.who=who;scene.caption=label.textContent=who+'　'+line
  pictures[i].src=i?portraits.idle('home-k/08.webp'):portraits.idle('home-faces/期待.webp')
  chatter.speak(game,label,i,line,{background:true,limit:1350})
 }
 function finishBreak(){
  if(!scene||hold||closing||!shelf.hidden)return
  const {next,type}=scene
  if(document.activeElement===screen)q('[data-fold]').focus({preventScroll:true})
  cleanBreak();chatter.stop(game);label.textContent=''
  if(type==='year'){
   const run=game.querySelector('[data-run]')
   if(!run.disabled&&!run.textContent.includes('暂停'))run.click()
   game.roofSync();return
  }
  if(type==='wait'&&last===8){select(last,true);return}
  if(type==='coin'){
   souvenirStore.insertCoin();citySnow.coin();cue('send');prepare(last);return
  }
  if(type==='rest'){active=0;due=restAt();cue('send')}
  if(next===last&&last!==8)prepare(last,()=>game.querySelector('[data-fresh],[data-new],[data-replay]').click())
  else select(next,true)
 }
 screen.onclick=finishBreak
 function intro(){showBreak('coin',last,coinStory())}
 function chooseNext(result){
  rounds++;draws=result?.draw?draws+1:0
  if(rounds<3&&draws<2&&(rounds===1||result?.close||Math.random()<.4))return last
  const h=new Date().getHours()
  const pool=(h>=23||h<6?[3,5,7,8]:arcDay.titles.map((_,i)=>i)).filter(i=>i!==last&&i!==previous)
  return pool[Math.floor(Math.random()*pool.length)]
 }
 function lastMinute(){
  const t=midnight.clock().elapsed
  return t>=-60000&&t<0
 }
 function intermission(){
  if(lastMinute()){
   showBreak('wait',last,[[3200,'23 : 59',0,'还来吗？'],[3200,'23 : 59',1,'下一局要等明年了。'],[Infinity,'✦  等零点  ✦']])
   return
  }
  const next=chooseNext(game.roofResult)
  if(active>=due)return showBreak('rest',next,[[2800,'◆  休息一下',0,'等一下，看看那边。'],[3200,'◆  休息一下',1,'那扇窗也还亮着。'],[12000+Math.random()*25000,'◆  继续'],[2000,'▶  继续',0,'再玩一会儿？']])
  if(next===last)return showBreak('again',next,[[2000,'↻  再一局',1,game.roofResult?.close?'就差一分。再来。':'再来一局。以上。']])
  showBreak('swap',next,[[900,'━━━━━━',0,draws>=2?'又平啦，换一个吧。':'下一盘玩什么？'],[700,'SEARCHING ·'],[650,'SEARCHING ··'],[1350,'▶ '+arcDay.titles[next],1,'就这个。']])
 }
 const pulse=setInterval(()=>{
  if(!game||closing||hold||document.hidden||!shelf.hidden||pending||game.playingScene||document.querySelector('dialog:modal'))return
  if(scene){
   if((scene.type==='again'||scene.type==='swap')&&lastMinute()){cleanBreak();intermission();return}
   if(scene.type==='wait'&&!lastMinute()){cleanBreak();intermission();return}
   scene.time-=250;if(scene.time<=0)advance();return}
  if(game.roofGuest?.()||slot.classList.contains('solo')){waiting=0;return}
  const state=game.querySelector('[data-run]').textContent
  if(state.includes('暂停'))active+=250
  if(state!=='已结束'){waiting=0;return}
  waiting+=250
  if(waiting>=(lastMinute()?2750:8500)&&!game.roofTalking?.())intermission()
 },250)
 function suspend(){stopScene();
  if(booth.hidden)return true
  if(hold)return true
  if(!game||closing||slot.classList.contains('solo')||game.roofGuest?.())return false
  const run=game.querySelector('[data-run]')
  hold={focus:booth.contains(document.activeElement)?document.activeElement:null,
    running:!scene&&!pending&&shelf.hidden&&!run.disabled&&run.textContent.includes('暂停')}
  if(pending&&shelf.hidden)pauseCount()
  if(hold.running)run.click()
  chatter.stop(game);booth.inert=true
  stage.classList.add('yearHold')
  return true
 }
 function restore(live=false){
  if(!hold)return
  const old=hold;hold=null
  stage.classList.remove('yearHold');booth.inert=false
  if(!game)return
  if(scene&&shelf.hidden){
   label.textContent=scene.caption||''
   if(scene.who)label.dataset.who=scene.who
  }
  if(live&&old.running&&shelf.hidden){
   showBreak('year',last,[[2850,'2026  ▸  2027',0,'这局我们打了整整一年诶！'],[2950,'接着玩  ▸',1,'准确来说，才过了一分多钟。以上。']])
  }else if(shelf.hidden){
   if(pending)beat()
   else if(old.running)game.querySelector('[data-run]').click()
  }
  game.roofSync()
  if(old.focus&&document.activeElement===document.body)old.focus.focus({preventScroll:true})
 }
 function resetReady(){
  clearTimeout(timer);pending=null;ready.hidden=true;ready.remove()
  booth.classList.remove('preparing');keys.inert=slot.inert=false
  chatter.stop(game||stage)
 }
 function beat(){
  clearTimeout(timer)
  if(hold||!pending||document.hidden||!shelf.hidden||closing)return
  if(!pending.n){
   const begin=game.roofBegin
   game.roofBegin=null;game.roofWaiting=false
   resetReady();label.textContent='';begin?.();game.roofSync();return
  }
  const {n,lines}=pending
  ready.firstChild.textContent=n
  ready.lastChild.textContent='◆ '.repeat(4-n)+'◇ '.repeat(n-1)
  if(n===3||n===2){
   const i=3-n,words=arcTalk.voice(i,lines[i])
   const who=i?'Kestrel':'Lumi'
   label.dataset.who=who;chatter.stop(game||stage);label.textContent=who+'　'+words
   pictures[i].src=i?portraits.idle('home-k/08.webp'):portraits.idle('home-faces/期待.webp')
   chatter.speak(game||stage,label,i,words,{background:true,limit:i?1450:880,face:pictures[i]})
  }
  pending.n--
  timer=setTimeout(beat,1000)
 }
 function prepare(id,next,guest=false){
  if(closing||booth.hidden||pending)return
  waiting=0
  const v=visits[id]++
  game.roofWaiting=true
  next?.()
  game.roofSync()
  game.append(ready)
  pending={n:3,lines:guest?['这次换你啦！','加油。']:v%2?more[(id+(v-1)/2)%more.length]:banter[id]}
  booth.classList.add('preparing');keys.inert=slot.inert=true
  ready.hidden=false;beat()
 }
 function pauseCount(){
  if(!pending)return
  clearTimeout(timer);chatter.stop(game||stage)
  pending.n=Math.min(3,pending.n+1)
 }
 function visibility(){stopScene();if(hold||!pending)return;if(document.hidden)pauseCount();else beat()}
 document.addEventListener('visibilitychange',visibility)
 function select(id,auto=false,boot=false){
  if(!auto||last!==id){previous=last;rounds=draws=0}
  clear();last=id;q('.roofBar strong').textContent=arcDay.titles[id]
  if(id===5&&sharedTable.outcome)Object.assign(sharedTable,{moves:[],hand:-1,paused:false,outcome:false})
  mount(id)
  if(boot&&!souvenirStore.hasCoin&&!game.roofGuest?.()) {game.roofWaiting=true;intro()}
  else prepare(id)
 }
 function clear(){stopScene();cleanBreak()
  resetReady()
  clearTimeout(timer);titles?.disconnect();titles=null;observer?.disconnect();observer=null
  if(game){game.roofBegin=null;chatter.stop(game);game.close();game.remove();game=null}
  slot.replaceChildren();keys.replaceChildren();shelf.hidden=true;slot.inert=keys.inert=false
 }
 function leave(now=false){stopScene();
  if(booth.hidden)return
  if(closing&&!now)return
  const finish=()=>{
   if(booth.hidden)return
   clear();booth.hidden=true;pair.inert=false;closing=false;stage.classList.remove('playing','folding')
   pictures.forEach((img,i)=>img.src=srcs[i])
   if(!now){after(last);play.focus({preventScroll:true})}
  }
  if(now)return finish()
  closing=true;clearTimeout(timer);stage.classList.add('folding')
  sweep(slot,true,finish,290)
 }
 function mount(id){
  slot.dataset.loading='1'
  try{arcDay.launch(id)}finally{delete slot.dataset.loading}
  game=slot.querySelector('dialog')
  const d=game,find=s=>d.querySelector(s)
  d.addEventListener('close',()=>{if(game===d)leave(true)},{once:true})
  d.roofNext=fn=>{if(lastMinute()||rounds>=2||active>=due)intermission();else{rounds++;prepare(id,fn)}}
  const single=id===5||id===6||id===8
  slot.classList.toggle('one',single)
  const run=find('[data-run]'),again=find('[data-fresh],[data-new],[data-replay]')
  label.textContent=id===8?'点亮格子，和她们一起画。':'Lumi　×　Kestrel'
  const bindings=[]
  function bind(el,mode){
   if(!el)return
   const b=document.createElement('button')
   b.onclick=()=>{
    if(pending||closing)return
    const start=()=>{el.click();sync()}
    if(mode==='join'||mode==='again'){
     if(mode==='join'&&!run.disabled&&run.textContent.includes('暂停'))run.click()
     prepare(id,start,mode==='join')
    }else start()
   }
   keys.append(b);bindings.push([b,el,mode])
  }
  bind(run,'run');bind(again,'again')
  if(id===6)d.roofScene=note=>lastRound(d,note,bindings.find(row=>row[2]==='again')[0])
  for(const a of ['take','k','join','return','pause','rest'])bind(find('[data-'+a+']'),a)
  const panel=find('.pairStage')
  const names=[...d.querySelectorAll('.pairLane .pairName')]
  if(names.length===2){
   titles=new ResizeObserver(()=>{
    const narrow=names.some(n=>n.clientWidth>0&&n.firstElementChild.offsetWidth+n.lastElementChild.offsetWidth+12>n.clientWidth)
    d.classList.toggle('stackNames',narrow)
   })
   for(const n of names)for(const el of [n,...n.children])titles.observe(el)
  }
  function sync(){
   if(hold||pending||closing||game!==d)return
   const solo=!!panel?.hidden
   slot.classList.toggle('solo',solo)
   for(const [b,el,mode] of bindings){
    const hidden=el.hidden||!!el.closest('[hidden]')
    const off=mode==='run'?solo||run.disabled:mode==='again'?solo||!run.disabled||el.disabled:mode==='join'?solo:mode==='pause'?!solo:false
    b.hidden=hidden||off
    const v=mode==='again'?'再一局':mode==='join'?'挑战同局':el.textContent
    if(b.textContent!==v)b.textContent=v
    b.disabled=el.disabled
   }
   if(d.playingScene||scene)return
   d.querySelectorAll('.tvSeat img,.pairChat img,.lifeSeats img').forEach((img,i)=>{
    if(pictures[i]&&img.getAttribute('src')&&img.src!==pictures[i].src)pictures[i].src=img.src
   })
   const texts=[...d.querySelectorAll('.tvTalk span,.pairChat span,.lifeSeats output')]
   const i=texts.findIndex(el=>el.dataset.speaking==='yes'&&el.textContent)
   if(i>=0){
    label.dataset.who=i?"Kestrel":"Lumi"
    const words=(i?'Kestrel':'Lumi')+'　'+texts[i].textContent
    if(label.textContent!==words)label.textContent=words
   }
   const note=solo?find('.trialNote'):id===8?find('.lifeStatus'):find('.tvResult')
   const v=note?.textContent||''
   if(q('.roofNote').textContent!==v)q('.roofNote').textContent=v
  }
  const note=document.createElement('div');note.className='roofNote';slot.append(note)
  observer=new MutationObserver(sync)
  observer.observe(d,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['src','hidden','disabled','data-speaking']})
  d.roofSync=sync
  sync();sweep(slot,false,()=>{},450)
 }
 function cancel(){
  shelf.hidden=true;slot.inert=keys.inert=false
  if(scene)slot.inert=keys.inert=true
  else if(pending){slot.inert=keys.inert=true;beat()}
  else if(resume)game.querySelector('[data-run]').click()
  q('[data-swap]').focus({preventScroll:true})
 }
 q('[data-swap]').onclick=()=>{
  if((!game&&!pending)||closing)return
  if(!shelf.hidden)return cancel()
  if(scene){resume=false;chatter.stop(game)}else if(pending){pauseCount();resume=false}else{
  const run=game.querySelector('[data-run]')
  resume=!run.disabled&&run.textContent.includes('暂停')&&!slot.classList.contains('solo')
  if(resume)run.click()
  }
  slot.inert=keys.inert=true;shelf.hidden=false
  shelf.querySelector('[data-cart="'+last+'"]').focus({preventScroll:true})
 }
 q('[data-cancel]').onclick=cancel
 shelf.querySelectorAll('[data-cart]').forEach(b=>b.onclick=()=>{select(+b.dataset.cart);q('[data-swap]').focus({preventScroll:true})})
 q('[data-fold]').onclick=()=>leave()
 play.onclick=()=>{
  if(!booth.hidden)return
  quiet();pair.inert=true;stage.classList.add('playing');booth.hidden=false
  q('[data-fold]').focus({preventScroll:true})
  active=0;due=restAt();timer=setTimeout(()=>select(last,false,true),preferences.motion.matches?0:360)
 }
 function escape(e){
  if(hold||booth.hidden||e.key!=='Escape'||document.querySelector('dialog:modal'))return
  e.preventDefault();e.stopPropagation()
  if(!shelf.hidden)cancel();else leave()
 }
 document.addEventListener('keydown',escape,true)
 return {suspend,restore,hide:()=>leave(true),destroy(){clearInterval(pulse);document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',escape,true);leave(true)}}
}
