// A session belongs to the spectator. Closing the dialog never starts another one.
const arcDay=(()=>{
 const button='<button type="button" data-chain aria-pressed="false" title="让她们自己续局、换游戏和休息">▷ 连玩</button>'
 const titles=['2048','贪吃蛇','扫雷','窗灯回声','飞翔的 Kestrel','井字棋','猜拳','推箱子','小小实验室']
 const bridges={
  1:[2,'刚才追着苹果跑，现在倒不敢点了。','苹果不会炸。这个会。'],
  3:[8,'又是小灯！要记住哪几盏？','这回不用背。看它们自己变。'],
  8:[3,'小灯这次归我们管啦。','先说好，不许自己长出来。'],
  0:[7,'刚才两个一样的，碰一下就合起来了。','箱子不行。别推到死角。'],
  7:[0,'这次能把两个方块推到一起了！','嗯。往角落推也行。'],
  5:[6,'这回总能分出胜负了吧？','先把你攥好的拳头松开。'],
  6:[5,'这次手可以放桌上了吧？','可以。别挡着棋盘。'],
  2:[1,'总算能放心捡苹果啦。','记得看路。'],
  4:[8,'刚才你飞，这次让小格子飞吧。','好。给它折一对翅膀。']
 }
 const plays=[
  ['你头上那只也在看。','它在看你。',['期待','15'],['那我跟它换个位子？','……你坐旁边就好。'],'perch'],
  ['我的发卡歪了吗？','往右一点。',['疑惑','03'],['这样呢？','嗯。现在我看得见屏幕了。']],
  ['草莓塔还有最后一口。','一人一半。',['温柔浅笑','08'],['那草莓呢？','刚才就放到你那半边了。']],
  ['来比谁先眨眼！','开始。',['期待','03'],['……你怎么闭上眼了？','还没睁开。怎么算眨眼？']]
 ]
 const used=new Set()
 let previous=-1,lastChat=-Infinity,rare=0,watched=0,nextBreak=240000
 function chatter(id,prev,now){
  if(watched>=nextBreak){
   nextBreak=watched+300000
   return ['手借我一下。','怎么了？',['温柔浅笑','06'],['伸个懒腰。一起。','……好。再坐一会儿。'],null,12000]
  }
  if(now-lastChat<38000)return
  const bridge=bridges[prev]
  if(bridge?.[0]===id&&!used.has(prev)){
   used.add(prev);return [bridge[1],bridge[2]]
  }
  if(Math.random()<.16&&rare<plays.length)return plays[rare++]
  const h=new Date().getHours()
  const slot=h<5||h>=23?'night':h<10?'early':h>=17&&h<20?'dusk':'day'
  if(used.has(slot)||Math.random()>.48)return
  used.add(slot)
  return {
   night:['苹果。','苹果。',['困倦','07']],
   early:['这么早就来练习啦？','本来想趁你没醒多练两局。',['开怀笑','11']],
   dusk:['陪我去窗边看一会儿天吧。','嗯。给你留了靠窗的位置。'],
   day:['我去倒杯水。你要吗？','半杯就好。谢谢。']
  }[slot]
 }
 function launch(id,session){
  if(id===8)littleLab(session)
  else if(id===3)echoMatch(session)
  else if(id===5||id===6)duelTV(id===6,session)
  else openTrial(id,session)
 }
 function watch(d,id,talk,again,session,changed=()=>{}){
  d.roofTalking=()=>talk.busy
  const b=d.querySelector('[data-chain]')
  let timer,finished=false,blocked=false,activeSince=null,quietAt=0,closed=false
  function label(t){
   b.setAttribute('aria-pressed',String(!!session))
   b.textContent=session?t||'↻ 连玩中':'▷ 连玩'
   b.title=session?'停止连玩，留在本局':'让她们自己续局、换游戏和休息'
  }
  function stop(){
   clearTimeout(timer)
   session=null;label()
  }
  function count(active){
   const now=performance.now()
   if(activeSince!==null)watched+=Math.max(0,now-activeSince)
   activeSince=active?now:null
  }
  function later(ms,fn){
   clearTimeout(timer)
   timer=setTimeout(()=>{
    if(closed||!d.open||document.hidden||blocked||!finished)return
    if(d.playingScene||talk.busy)return later(600,fn)
    fn()
   },ms)
  }
  function continuePlay(){
   if(!session)return
   if(session.repeat<1&&Math.random()<.33){
    session.repeat++;label('↻ 再一局');later(2100,again);return
   }
   const pool=titles.map((_,i)=>i).filter(i=>i!==id&&i!==session.before)
   const link=bridges[id][0]
   const next=pool.includes(link)&&!used.has(id)&&Math.random()<.52?link:pool[Math.floor(Math.random()*pool.length)]
   label('→ '+(next===4?'飞翔':next===8?'实验室':titles[next]))
   later(2100,()=>switchGame(next))
  }
  function switchGame(next){
   const nextSession={before:id,repeat:0}
   // The old game removes its listeners and DOM before its successor opens.
   d.addEventListener('close',()=>{
    if(!document.hidden&&!document.querySelector('#fists,#lifeLab,#cacheBox,#merge'))launch(next,nextSession)
   },{once:true})
   d.close()
  }
  function interlude(prev){
   const now=performance.now(),line=chatter(id,prev,now)
   if(line){
    lastChat=now
    const [l,k,faces=['温柔浅笑','08'],follow=[],scene,rest]=line
    talk.pair(line,l,k,{faces,follow,scene})
    if(session){label(rest?'Ⅱ 歇一会':'↻ 连玩中');later(rest||3500,()=>later(2000,continuePlay))}
   }else if(session)later(1600,continuePlay)
  }
  function state(end,exclude,playing){
   const active=playing&&!end&&!exclude&&!document.hidden
   count(active)
   b.hidden=blocked=!!exclude
   if(blocked){stop();finished=false;return}
   if(!end){
    if(finished){clearTimeout(timer);label()}
    finished=false
    const now=performance.now()
    if(active&&now>=quietAt&&talk.quiet()){quietAt=now+18000}
    return
   }
   if(finished)return
   finished=true
   const prev=previous;previous=id
   later(6500,()=>interlude(prev))
  }
  b.onclick=()=>{
   if(session)stop()
   else{
    session={repeat:0,before:previous};label()
    if(finished)later(3500,continuePlay)
   }
   changed()
  }
  function hidden(){if(document.hidden){count(false);stop()}}
  document.addEventListener('visibilitychange',hidden)
  d.addEventListener('close',()=>{closed=true;count(false);stop();document.removeEventListener('visibilitychange',hidden)},{once:true})
  label()
  return {state,stop,activity:on=>count(on&&!finished&&!blocked&&!document.hidden),get enabled(){return !!session}}
 }
 return {watch,button,launch,titles}
})()
