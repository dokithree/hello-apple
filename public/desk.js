// A shared match survives leaving the rooftop. Other cartridges use the arcade's own rules.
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
 let game,observer,timer,closing=false,resume=false,last=5
 const srcs=[...pair.querySelectorAll('img')].map(img=>img.src)
 const pictures=[...pair.querySelectorAll('img')]
 const banter=[
  ['角落留给谁？','最大的那块。'],['第一颗苹果归谁？','先到先得。'],['这格安全吗？','还没开局。'],
  ['灯亮了叫我。','别眨眼。'],['飞低一点？','听你的。'],['中间留给我？','看你手速。'],
  ['我出石头哦。','记录在案。'],['帮我看着墙角。','别推进去。'],['这次画什么？','一颗星。']
 ]
 const more=midnight.season()?[['明年还打吗？','已预约。'],['赢了放烟花？','平局也放。'],['听见钟声了吗？','先看这一局。']]:[['你紧张吗？','只有一点。'],['准备好了吗？','等你呢。'],['再比一次？','这次我赢。']]
 const visits=Array(9).fill(0)
 const ready=document.createElement('div')
 ready.className='roofReady';ready.hidden=true
 ready.innerHTML='<strong role="timer"></strong><i aria-hidden="true"></i>'

 let pending=null,hold=null
 function suspend(){
  if(booth.hidden)return true
  if(hold)return true
  if(!game||closing||slot.classList.contains('solo')||game.roofGuest?.())return false
  const run=game.querySelector('[data-run]')
  hold={focus:booth.contains(document.activeElement)?document.activeElement:null,
    running:!pending&&shelf.hidden&&!run.disabled&&run.textContent.includes('暂停')}
  if(pending&&shelf.hidden)pauseCount()
  if(hold.running)run.click()
  chatter.stop(game);booth.inert=true
  stage.classList.add('yearHold')
  return true
 }
 function restore(){
  if(!hold)return
  const old=hold;hold=null
  stage.classList.remove('yearHold');booth.inert=false
  if(!game)return
  if(shelf.hidden){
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
   const i=3-n,words=lines[i]+(i?'以上。':'')
   const who=i?'Kestrel':'Lumi'
   label.dataset.who=who;chatter.stop(game||stage);label.textContent=who+'　'+words
   pictures[i].src=i?'home-k/08.webp':'home-faces/期待.webp'
   chatter.speak(game||stage,label,i,words,{background:true,limit:i?1450:880,face:pictures[i]})
  }
  pending.n--
  timer=setTimeout(beat,1000)
 }
 function prepare(id,next,guest=false){
  if(closing||booth.hidden||pending)return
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
 function visibility(){if(hold||!pending)return;if(document.hidden)pauseCount();else beat()}
 document.addEventListener('visibilitychange',visibility)
 function select(id){
  clear();last=id;q('.roofBar strong').textContent=arcDay.titles[id]
  if(id===5&&sharedTable.outcome)Object.assign(sharedTable,{moves:[],hand:-1,paused:false,outcome:false})
  mount(id)
  prepare(id)
 }
 function clear(){
  resetReady()
  clearTimeout(timer);observer?.disconnect();observer=null
  if(game){game.roofBegin=null;chatter.stop(game);game.close();game.remove();game=null}
  slot.replaceChildren();keys.replaceChildren();shelf.hidden=true;slot.inert=keys.inert=false
 }
 function leave(now=false){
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
  d.roofNext=fn=>prepare(id,fn)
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
  for(const a of ['take','k','join','return','pause','rest'])bind(find('[data-'+a+']'),a)
  const panel=find('.pairStage')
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
  if(pending){slot.inert=keys.inert=true;beat()}
  else if(resume)game.querySelector('[data-run]').click()
  q('[data-swap]').focus({preventScroll:true})
 }
 q('[data-swap]').onclick=()=>{
  if((!game&&!pending)||closing)return
  if(!shelf.hidden)return cancel()
  if(pending){pauseCount();resume=false}else{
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
  timer=setTimeout(()=>select(last),preferences.motion.matches?0:360)
 }
 function escape(e){
  if(hold||booth.hidden||e.key!=='Escape'||document.querySelector('dialog:modal'))return
  e.preventDefault();e.stopPropagation()
  if(!shelf.hidden)cancel();else leave()
 }
 document.addEventListener('keydown',escape,true)
 return {suspend,restore,hide:()=>leave(true),destroy(){document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',escape,true);leave(true)}}
}
