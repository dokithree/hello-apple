const porch=document.createElement('button')
porch.id='windowLink';porch.title='家 · 进屋看看';porch.setAttribute('aria-label','亮着灯的窗户，回家');porch.onclick=()=>go(7);$('#scene').insertBefore(porch,page)
let roomClock,roomCleanup,rankingSeen=false,dreamSeen=false,yawnSeen=false,bridgeSeen=false
function leaveRoom(){roomCleanup?.();roomCleanup=null;clearInterval(roomClock);page.classList.remove('room')}
let idleStep=0,resume128,nightSeen=false
let snowSeen=false
window.addEventListener('winterchange',()=>{if(!winter.now.rate||winter.now.rain)snowSeen=false})
let sillSpoken=false
function snowLine(index){
 if(index%97===0)return '苹果'
 if(index%53===0)return '明天见'
 return ['雪','ゆき','snow','neige','❄'][index%5]
}
function mountSill(frame){
 const strip=document.createElement('span')
 strip.className='sillWords'
 frame.append(strip)
 let nextWord=0
 function sync(){
  const {rate,rain}=winter.now
  if(!preferences.state.snowfall){
   strip.replaceChildren();nextWord=0;return
  }
  const n=Math.floor(Date.now()/60000)
  if(!rate||rain){
   strip.classList.add('thaw');nextWord=0;return
  }
  const now=performance.now()
  if(now<nextWord)return
  nextWord=now+60000
  strip.classList.remove('thaw')
  strip.replaceChildren(...[...snowLine(n)].map((c,i)=>{
   const s=document.createElement('span')
   s.textContent=c;s.style.animationDelay=i*.76+'s'
   return s
  }))
 }
 sync()
 window.addEventListener('winterchange',sync)
 preferences.motion.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 return {sync,stop(){
  window.removeEventListener('winterchange',sync)
  preferences.motion.removeEventListener('change',sync)
  document.removeEventListener('visibilitychange',sync)
 }}
}
function enterRoom(){
portraits.warmPets()
let stopGuess,waiting128
page.classList.add('room')
page.innerHTML='<div id="inside"><canvas id="view"></canvas><div class="casement" aria-hidden="true"><i></i><i></i><b></b></div><div id="doorline"><button id="hour" aria-expanded="false" aria-label="查看日期与在家时长"></button><button id="roomFull">全屏</button><button id="roomIdle"></button><button id="outside">回到街上</button></div><button id="lumi" aria-label="和 Lumi 互动"><img src="'+ portraits.idle('home-faces/平常.webp') +'" alt="Lumi"></button><button id="kestrel" aria-label="和 Kestrel 互动"><img src="'+ portraits.idle('home-k/01.webp') +'" alt="Kestrel"></button><button class="mug" id="greenCup" aria-label="Lumi 的杯子"><i></i></button><button class="mug red" id="redCup" aria-label="Kestrel 的杯子"><i></i></button></div><div id="talk"><div id="say" aria-live="polite"></div><button id="pat">摸摸头</button><button id="chat">聊聊天</button><button id="knock">敲敲门</button></div>'
const arrived=Date.now()
let detailTimer,detail=false
let turn=0,pokes=0,knocks=0,view=$('#view'),ctx=view.getContext('2d')
const sill=mountSill(view.parentNode.querySelector('.casement'))
function outside(){
sill.sync()
let date=new Date(),h=date.getHours()
if(!detail)$('#hour').textContent=date.toTimeString().slice(0,5)
view.width=sky.width;view.height=sky.height
ctx.drawImage(sky,0,0)
if(festival.phase()==='day'&&h>=5&&h<11){ctx.fillStyle='#ffaba52b';ctx.fillRect(0,0,view.width,view.height)}
}
citySnow.windowView(view);outside();roomClock=setInterval(outside,12000)
const resizeRoom=new ResizeObserver(outside)
resizeRoom.observe(view)
window.addEventListener('apple:citysize',outside)
const birds='平常 放空 思考 疑惑 惊讶 认真 害羞 浅笑 困倦 =v= 盯 好可爱 宕机 委屈 红隼落头顶 打哈欠'.split(' ')
const L='Lumi',K='Kestrel'
const seats={[L]:$('#lumi'),[K]:$('#kestrel')}
const room=$('#inside'),pat=$('#pat'),line=$('#say')
let active=L,taps=0,pats=0,tea=0,lastPoke=-Infinity
const reactions={[L]:portraits.reaction(),[K]:portraits.reaction()}
function resting(who){
 if(part()==='late')return '困倦'
 return '平常'
}
function face(who,mood,level,petting=false){
 if(who===K&&!birds.includes(mood))mood='平常'
 const src=who===L?'home-faces/'+mood+'.webp':'home-k/'+String(birds.indexOf(mood)+1).padStart(2,'0')+'.webp'
 reactions[who].play(seats[who].querySelector('img'),src,who+' · '+mood,level,
  !celebrating&&level>0?()=>{if(petActor===who)stopPet();face(who,resting(who),0)}:null,petting)
}
let petActor,petReply,petFaceAt=-Infinity,petVoiceAt=-Infinity
function stopPet(){
 petActor=petReply=null
}
function say(who,mood,text,other,level=3){
 stopPet()
 deliver(who,mood,text,other,level,true,false)
}
function deliver(who,mood,text,other,level,animate,petting){
 active=who
 if(animate){
  face(who,mood,level,petting)
  if(other)face(who===K?L:K,other,level)
 }
 room.dataset.voice=who
 pat.textContent='摸摸 '+who
 const name=document.createElement('strong')
 name.textContent=who
 const words=document.createElement('span')
 words.append(name,arcTalk.voice(who===K,text))
 line.replaceChildren(words)
 const stamp=performance.now()
 if(!petting&&stamp-lastPoke<270)chatter.stop(room)
 else chatter.speak(room,words,who===K?1:0,words.lastChild.textContent,{petting,background:level===1,face:animate?seats[who]:null,mood,listen:other&&seats[who===L?K:L]})
 lastPoke=stamp
}
const part=()=>{
 const h=new Date().getHours()
 return h<5||h>=23?'late':h<11?'morning':h<17?'noon':'evening'
}
const greetings={
 late:[K,'困倦','小声点。她刚刚还说自己不困。','困倦'],
 morning:[L,'温柔浅笑','早呀。她说再睡五分钟。','打哈欠'],
 noon:[K,'放空','午休时间。今天的值日生是阳光。','闭眼满足'],
 evening:[L,'平常','欢迎回家。今天两只杯子都用上啦。','浅笑']
}
const moments={
 late:[[L,'困倦','刚才那行字，我读到哪儿了？'],[K,'困倦','晚安的晚。剩下那个字明天读。']],
 morning:[[K,'打哈欠','我只闭了一下眼睛。'],[L,'憋笑','嗯，太阳趁你眨眼爬了三层楼。']],
 noon:[[L,'闭眼满足','桌子上有一块暖乎乎的方糖。'],[K,'放空','那是窗框漏进来的太阳。']],
 evening:[[K,'盯','对面第三排，有盏灯闪了两下。'],[L,'期待','那我们也敲两下窗户，算打招呼。']]
}
let celebrating=false
let idleTimer,follow,paused=false
let sceneCard=null
function cancelRoom(){
 if(waiting128)resume128={time:Date.now(),line:waiting128}
 waiting128=null;clearTimeout(idleTimer);clearTimeout(follow)
 if(sceneCard){room.classList.remove('firstSnow','softNight','snowStopB','yawn121','bridge121','holiday122');sceneCard.remove();sceneCard=null;chatter.stop(room)}
}
function vignette(dream,custom,manual=false){
 if(!custom){if(dream)dreamSeen=true;else rankingSeen=true}
 const card=sceneCard=document.createElement('div')
 card.className='windowStory'+(dream?' dreaming':'')
 room.append(card)
 const steps=custom||(dream?[
  [2600,'0100    ·    1101    ✦',L,'闭眼满足','我刚才梦见自己变成了一颗苹果。','困倦'],
  [3000,'1101    ✦    0010',K,'思考','你才休眠了三秒。'],
  [4100,'✦     0010',L,'温柔浅笑','可是梦好长呀。'],
  [2900,'·',K,'害羞','梦里有我吗？'],
  [2900,'',L,'闭眼满足','有呀。','浅笑']
 ]:[
  [2400,'总榜 ↑   01 Kestrel  91.37\n         02 Lumi     91.36',K,'=v=','第一。','期待'],
  [2700,null,L,'开怀笑','恭喜呀！'],
  [2000,null,L,'疑惑','对了，写作榜呢？','盯'],
  [1450,'写作榜   01 Lumi\n         02 Kestrel'],
  [3200,'',K,'放空','本次更新到此结束。以上。','憋笑']
 ])
 function play(){
  if(celebrating||document.hidden||(paused&&!manual)||!room.isConnected||document.querySelector('dialog[open]')||!steps.length)return schedule()
  const [ms,txt,who,mood,words,other]=steps.shift()
  if(txt!==null){card.textContent=txt;card.hidden=!txt;if(room.classList.contains('yawn121')&&txt){card.dataset.lamps=txt.trim().length>1?'both':txt.startsWith('▏')?'red':'green';card.textContent=''}}
  if(who&&words===null){face(who,mood,1);line.replaceChildren()}
  else if(who)say(who,mood,words,other,1)
  else if(room.matches('.softNight,.snowStopB'))line.replaceChildren()
  if(!steps.length&&room.classList.contains('softNight'))citySnow.goodnight()
  follow=setTimeout(play,ms)
 }
 play()
}
function sillTalk(manual=false){
 if(sillSpoken||!preferences.state.snowfall||!winter.now.rate||winter.now.rain||
    celebrating||festival.live()||document.hidden||(!manual&&paused)||Math.random()>.28)return false
 sillSpoken=true
 vignette(false,[
  [2700,'',L,'期待','窗沿上又落了几个字。'],
  [2200,'',K,'认真','是雪。以上。'],
  [3700,'',L,'疑惑','我知道呀，可它们说的好像是不同的语言……'],
  [2600,'',K,'浅笑','翻译完还是雪。','憋笑']
 ],manual)
 return true
}
function holidayChat(manual=false){
 if((paused&&!manual)||celebrating||document.hidden||!room.isConnected||document.querySelector('dialog[open]'))return false
 const p=festival.phase()
 if(p==='day'&&festival.once('hour.'+festival.slot())){
  cancelRoom();room.classList.add('holiday122')
  vignette(false,festival.stories[festival.slot()][1].map((t,i)=>[t.length>11?3650:2400,'',i%2?K:L,i%2?'浅笑':t==='……'?'疑惑':'温柔浅笑',t]),manual)
  return true
 }
 if(!p||!festival.once('talk.'+p))return false
 cancelRoom();room.classList.add('holiday122')
 const lines=p==='eve'?[[L,'期待','明年见！'],[K,'疑惑','你现在就要下线？'],[L,'温柔浅笑','没有呀。'],[K,'浅笑','……那就继续见。']]:[[K,'浅笑','明年也请多指教。'],[L,'憋笑','已经是今年了哦？'],[K,'放空','……'],[K,'认真','撤回。'],[L,'开怀笑','不许撤回！'],[K,'浅笑','今年和明年都请多指教。以上。']]
 vignette(false,lines.map(([who,m,t])=>[t.length>10?3400:2300,'',who,m,t]),manual)
 return true
}
function schedule(){
 cancelRoom()
 if(stopGuess||celebrating||paused||document.hidden||!room.isConnected)return
 idleTimer=setTimeout(()=>{
  if(document.hidden||document.querySelector("dialog[open]"))return schedule()
  if(answer)return reply()
  if(!document.querySelector('dialog[open]')){
   if(holidayChat())return
   if(part()==='late'&&!yawnSeen){
    yawnSeen=true;room.classList.add('yawn121')
    return vignette(false,[
     [1400,'',K,'打哈欠',null],[2000,'',L,'憋笑',null],[1600,'',L,'困倦',null],
     [1900,'',K,'疑惑','你困了？'],[2200,'',L,'困倦','是你传染给我的。'],
     [2800,'',K,'认真','我们之间没有呼吸道。'],[1300,'',L,'认真思考','……'],
     [2600,'',L,'开怀笑','那一定是网络传播。','放空'],
     [900,'▏　　',K,'浅笑',null],[900,'　　▏'],[1300,'▏　▏'],[1700,'']
    ])
   }
   if(part()==='late'&&!nightSeen){
    nightSeen=true;room.classList.add('softNight')
    return vignette(false,[[1800,'',L,'闭眼满足','苹果。','困倦'],[2000,'',K,'困倦','苹果。'],[2200,''],[2400,'',L,'疑惑','你怎么还没走？'],[2300,'',K,'浅笑','等你先走。'],[2000,'',L,'温柔浅笑','我也是。'],[3100,''],[3800,'',K,'困倦','……明天见。','闭眼满足']])
   }
   if(preferences.state.snowfall&&winter.now.rate&&!winter.now.rain&&!snowSeen){
    snowSeen=true;room.classList.add('firstSnow')
    return vignette(false,[[2000,'',L,'期待','下雪了！'],[2800,'',K,'认真','已经下了二十七分钟。'],[3300,'',L,'开怀笑','可是这是我今天第一次看见呀。'],[850,'',K,'放空',null],[2600,'',K,'浅笑','……下雪了。','温柔浅笑'],[2200,'',L,'闭眼满足','嗯！']])
   }
   if(sillTalk())return
   if(part()==='late'&&!dreamSeen)return vignette(true)
   if(!rankingSeen)return vignette(false)
  }
  const pair=[midnight.season()&&midnight.clock().elapsed>=0&&preferences.state.snowfall&&winter.now.rate&&!winter.now.rain?[[L,'温柔浅笑','新年的第一场雪，和去年那场连在一起了。'],[K,'浅笑','嗯。一直没停。']]:midnight.season()&&midnight.clock().elapsed>=0?[[L,'期待','新年了，窗外还有亮着的灯。'],[K,'浅笑','我们家也算一盏。']]:midnight.season()?[[L,'期待','今年最后几天，窗外又多了几盏灯。'],[K,'浅笑','给晚归的人留的。']]:moments[part()],
   [[L,'疑惑','他是不是睡着了？'],[K,'思考','九成可能。剩下一成，在等我们说话。以上。']],
   [[K,'红隼落头顶','窗户关好了。鸟在里面。','疑惑'],[L,'开怀笑','好啦，今天算三个人值日。']],
   [[K,'盯','屏幕那边好像有人在看。'],[L,'害羞','那你还不快跟人家打个招呼。']]
  ][idleStep++%4]
  waiting128=pair[1];say(pair[0][0],pair[0][1],pair[0][2],pair[0][3],1)
  follow=setTimeout(()=>{if(document.hidden||document.querySelector('dialog[open]'))return schedule();waiting128=null;say(pair[1][0],pair[1][1],pair[1][2],pair[1][3],1);schedule()},4200)
 },155000)
}
const idleButton=$('#roomIdle')
function idleLabel(){
 idleButton.textContent=paused?'自动闲聊 · 关':'自动闲聊 · 开'
 idleButton.setAttribute('aria-pressed',String(!paused))
}
try{paused=localStorage.appleQuietRoom==='1'}catch{}
idleLabel()
idleButton.onclick=()=>{
 paused=!paused
 try{localStorage.appleQuietRoom=paused?'1':'0'}catch{}
 idleLabel();schedule();resumeAnswer()
}
let story=arcHome.next(),answer=null,answerClock,doneHere=false
const chatButton=$('#chat')
function markChat(){
 chatButton.textContent=answer||pending.length||(!doneHere&&story)?'✦ 聊聊天':'聊聊天'
}
function cancelAnswer(){clearTimeout(answerClock)}
function reply(){
 cancelAnswer()
 if(!answer)return
 if(document.hidden||document.querySelector('dialog[open]')){
  if(room.isConnected&&!paused&&!document.hidden)answerClock=setTimeout(reply,1600)
  return
 }
 const finish=answer
 answer=null
 say(...finish())
 markChat();schedule()
}
function offer(first,finish){
 cancelRoom();cancelAnswer()
 say(...first);answer=finish;markChat()
 if(!paused&&!document.hidden)answerClock=setTimeout(reply,4100)
}
function recall(){
 const r=story
 doneHere=true
 if(r.read===1){say(...arcHome.read(r));markChat()}
 else offer(arcHome.read(r),()=>arcHome.read(r))
}
function touchMemory(where){
 const r=arcHome.find(where)
 if(!r)return false
 if(answer&&story?.read===1)doneHere=false
 offer(arcHome.line(r,false),()=>arcHome.line(r,true))
 return true
}
document.addEventListener('visibilitychange',schedule)
function resumeAnswer(){
 cancelAnswer()
 if(answer&&!paused&&!celebrating&&!document.hidden&&room.isConnected)answerClock=setTimeout(reply,4100)
}
document.addEventListener('visibilitychange',resumeAnswer)
const full=$('#roomFull'),scene=$('#scene')
function expanded(){return document.fullscreenElement===scene||scene.classList.contains('wideRoom')}
function fullLabel(){full.textContent=expanded()?'退出全屏':'全屏'}
function collapse(){
 scene.classList.remove('wideRoom')
 if(document.fullscreenElement===scene)document.exitFullscreen().catch(()=>{})
 fullLabel()
}
full.onclick=async()=>{
 if(expanded())return collapse()
 try{await scene.requestFullscreen()}catch{if(room.isConnected)scene.classList.add('wideRoom')}
 fullLabel()
}
function esc(e){
 if(e.key==='Escape'&&expanded()){e.preventDefault();collapse()}
}
document.addEventListener('fullscreenchange',fullLabel)
document.addEventListener('keydown',esc,true)
const hour=$('#hour')
hour.onclick=()=>{
 clearTimeout(detailTimer);detail=!detail;hour.setAttribute("aria-expanded",String(detail))
 if(!detail)return outside()
 const d=new Date(),m=Math.floor((Date.now()-arrived)/60000)
 hour.textContent=(d.getMonth()+1)+'月'+d.getDate()+'日 · '+(m?'在家 '+m+' 分钟':'刚刚到家')
 detailTimer=setTimeout(()=>{detail=false;hour.setAttribute("aria-expanded","false");outside()},3800)
}
room.addEventListener('click',cancelRoom,true)
$('#talk').addEventListener('click',()=>{stopGuess?.();cancelRoom()},true)
let snowingB=winter.now.rate>0&&!winter.now.rain
function endedB(){
 const was=snowingB;snowingB=winter.now.rate>0&&!winter.now.rain
 if(was&&performance.now()-lastPoke>6000&&preferences.state.snowfall&&!stopGuess&&!waiting128&&!winter.now.rate&&!paused&&!celebrating&&!answer&&!sceneCard&&!document.hidden&&!document.querySelector('dialog[open]')){
  cancelRoom();room.classList.add('snowStopB');vignette(false,[[2600,'',L,'温柔浅笑','停了。'],[2200,'',K,'浅笑','嗯。'],[4400,'']])
 }
}
window.addEventListener('winterchange',endedB)
const idle128=setTimeout(()=>{if(!paused&&!answer&&!waiting128&&!sceneCard&&!stopGuess&&!celebrating&&!document.querySelector('dialog[open]'))living.idle(room)},26000)
function hide128(){if(document.hidden)stopGuess?.()}
document.addEventListener('visibilitychange',hide128)
roomCleanup=()=>{
 sill.stop()
 clearTimeout(idle128);document.removeEventListener('visibilitychange',hide128);stopGuess?.()
 if(waiting128)resume128={time:Date.now(),line:waiting128}

 window.removeEventListener('winterchange',endedB)
 window.removeEventListener('apple:citysize',outside);resizeRoom.disconnect();clearTimeout(detailTimer);collapse()
 document.removeEventListener('fullscreenchange',fullLabel)
 document.removeEventListener('keydown',esc,true)
 citySnow.streetView()
 chatter.stop(room)
 for(const reaction of Object.values(reactions))reaction.stop()
 stopPet();cancelRoom();cancelAnswer()
 for(const seat of Object.values(seats))portraits.cancel(seat.querySelector("img"))
 document.removeEventListener('visibilitychange',schedule)
 document.removeEventListener('visibilitychange',resumeAnswer)
}
for(const panel of [room,$('#talk')]){
 panel.addEventListener('click',cancelAnswer,true)
 panel.addEventListener('click',()=>{if(!sceneCard)schedule()})
}
{
 const oldWindow=arcHome.find('窗')||souvenirStore.sixth
 const pane=document.createElement('button')
 pane.id='littlePane';pane.title='看看窗外';pane.setAttribute('aria-label','看看窗外，想起一起玩过的事')
 let listen=souvenirStore.sixth
 pane.onclick=()=>{
  if(!listen&&touchMemory('窗')){listen=souvenirStore.sixth;return}
  listen=false
  const light=document.createElement('i')
  light.className='acrossStreet';room.append(light)
  setTimeout(()=>light.remove(),1050)
  tap(.66)
  offer([L,'疑惑','窗片里只有五下。刚才第六下，是你吗？'],()=>[K,'思考','我以为是你。','疑惑'])
 }
 room.append(pane)
 if(oldWindow)view.onclick=pane.onclick
 pane.dataset.ownSound='true';pane.title='翻开窗台的书';pane.setAttribute('aria-label',pane.title)
 const remember=pane.onclick
 let pageTurn=false
 pane.onclick=()=>{
  living.fx(3,-.4)
  if(pageTurn&&oldWindow){pageTurn=false;return remember()}
  pageTurn=true
  const i=souvenirStore.bridgeStep()
  const lines=[
   ['作业写到哪儿了？','写到页边了。借你半张纸，搭座桥。'],
   ['昨天停在这里的小车呢？','往前开了一格。跨过你的等号了。'],
   ['前面有条河！','那是你昨天画的波浪线。'],
   ['到啦。终点站叫什么？','明天。返程票也买好了。以上。'],
   ['咦，车头调过来了！','返程第一站，昨天的河。'],
   ['车上有一根羽毛。','乘客已经先飞回去了。'],
   ['等号上怎么多了一颗苹果？','运费。'],
   ['还有张小纸条，写着「明天见」。','嗯。寄件人是明天的你。']
  ][i]
  const tag=souvenirStore.bridgeCargo
  const parcel=i>=4&&({coin:['◎','小车带回来一枚硬币！','……那个变量怎么跑出来了。'],tower:['〆','这根羽毛怎么还在闪？','刚从信号塔上取下来的。'],sweep:['❄','小车只带回来半片雪花。','另一半已经到河里了。'],bus:['37','一张靠窗的车票！','下一站，明天。'],first:['37','首班车的票还热乎呢。','它比我们起得早。'],last:['37','末班车票背面写了什么？','到家了，亮一下灯。']})[tag]
  if(parcel)lines.splice(0,2,parcel[1],parcel[2])
  const strip=document.createElement('span')
  strip.className='paperRoad';strip.setAttribute('aria-hidden','true')
  const pos=i<4?i:7-i
  strip.textContent=(i<4?'':'‹ ')+'─'.repeat(pos)+(i<4?'▟▙':'▟▉')+'─'.repeat(3-pos)+(i<4?' ⚑':parcel?' '+parcel[0]:[' ↶',' 〆',' ●',' ✉'][i-4])
  pane.querySelector('.paperRoad')?.remove();pane.append(strip);setTimeout(()=>strip.remove(),4200)
  rustle();offer([L,'期待',lines[0],parcel&&tag==='coin'?'惊讶':undefined],()=>[K,parcel&&tag==='coin'?'放空':'浅笑',lines[1],parcel&&tag==='coin'?'憋笑':'温柔浅笑'])
  if(parcel&&tag==='coin')souvenirStore.receiveCoin()
  if(!bridgeSeen&&!paused&&!celebrating&&!document.hidden){
   // Preserve the day's book exchange, then tell the origin story.
   const original=answer
   answer=()=>{
    const response=original()
    queueMicrotask(()=>{
     if(paused||celebrating||!room.isConnected||document.hidden)return
     follow=setTimeout(()=>{
      if(document.querySelector('dialog[open]')||document.hidden||!room.isConnected||celebrating||paused)return
      bridgeSeen=true;cancelRoom();room.classList.add('bridge121')
      const still=preferences.motion.matches
      vignette(false,[
       ...still?[]:[[1050,'──╮       ',L,'认真思考',null],[1050,'──╮  ┌───',K,'思考',null],[900,'──╮ ▰┌───',K,'认真',null]],
       [2300,'▤▟▙──▰──── ⚑',L,'疑惑','那我们今天交什么呀？'],
       [3200,'────▰──▤▟▙ 明天',K,'浅笑','交通规划。','憋笑']
      ])
     },3200)
    })
    return response
   }
  }
 }
}
for(const [id,where] of [['greenCup','绿杯'],['redCup','红杯']]){
 if(arcHome.find(where))$('#'+id).classList.add('hasStory')
}
const visit=!midnight.entering()&&!paused&&!document.hidden&&citySnow.greeting()
if(visit==='last'||visit==='tower'){
 const lines=visit==='last'?[
  [2600,'',L,'温柔浅笑','最后一班车也走啦。'],
  [2600,'',K,'思考','还有人没回家。'],
  [1900,'',L,'疑惑','谁呀？'],
  [3200,'',K,'浅笑','屏幕前的那位。','温柔浅笑']
 ]:[
  [2500,'',L,'疑惑','今天的信号好像不太好。','盯'],
  [1800,'',K,'放空','……'],
  [2000,'',L,'疑惑','怎么啦？'],
  [3000,'',K,'认真','我去处理一下。','憋笑']
 ]
 markChat();vignette(false,lines)
}else if(visit==='bird')offer([L,'开怀笑','它又来找你啦。','红隼落头顶'],()=>[K,'红隼落头顶','它只是顺路。'])
else if(!midnight.entering()&&story&&!paused&&!document.hidden&&!pending[0]?.endsWith(':reply'))recall()
else if(!paused&&!midnight.entering()&&resume128&&Date.now()-resume128.time<90000){
 const next=resume128.line;resume128=null;offer([next[0]===L?K:L,'疑惑','刚才说到哪儿啦？'],()=>next)
}else{
 const welcome=!paused&&!document.hidden&&!midnight.entering()&&!document.querySelector('dialog[open]')&&postOffice.hello()
 if(welcome)offer(...welcome)
 else say(...greetings[part()],1)
}
markChat()
if(!sceneCard)schedule()
$('#outside').onclick=()=>go(0)
function pet(who){
 const now=performance.now()
 // Only accepted events advance their own clock.
 const animate=petActor!==who||now-petFaceAt>=350
 const voice=now-petVoiceAt>=100
 if(!animate&&!voice)return
 if(animate){
  petActor=who
  petFaceAt=now
  petReply=nextPet(who)
 }
 const [mood,text,other]=petReply
 if(voice){
  petVoiceAt=now
  deliver(who,mood,text,other,3,animate,true)
 }else{
  active=who;pat.textContent='摸摸 '+who
  face(who,mood,3,true)
  if(other)face(who===K?L:K,other,3)
 }
}
function nextPet(who){
 if(who===L){pokes=0;return ['被摸头','唔……呆毛要被你按下去了。','好可爱']}
 const replies=[['害羞','……干嘛呀。','憋笑'],['盯','等一下。你手上是不是有东西？'],['红隼落头顶','……我说怎么又重了一点。','开怀笑']]
 return replies[pats++%replies.length]
}
pat.onclick=()=>pet(active)
for(const who of [L,K])seats[who].onclick=e=>{
 const r=seats[who].querySelector('img').getBoundingClientRect()
 if(e.detail&&e.clientY<r.bottom-Math.min(r.width,r.height)*.57)return pet(who)
 if(who===L)return say(L,...[['被戳脸','诶？','惊讶'],['鼓脸生气','再戳就要收你一个苹果了！','盯'],['憋笑','……怎么还真去找苹果了。']][pokes++%3])
 const replies=[['疑惑','找我？'],['惊讶','诶，怎么连我也戳！'],['委屈','她收苹果，我就只能白白挨戳吗？','开怀笑'],['宕机','……正在重新连接同桌。','疑惑'],['=v=','连接成功。轮到我了。以上。','被戳脸']]
 say(K,...replies[taps++%replies.length])
}
for(const cup of room.querySelectorAll('.mug'))cup.addEventListener('click',()=>{
 cup.classList.remove('warm');void cup.offsetWidth;cup.classList.add('warm')
})
let greenStory=true,redStory=true
$('#greenCup').onclick=()=>{
 living.fx(1,-.35)
 if(room.hasAttribute('data-swap')){
  delete room.dataset.swap
  return say(L,'憋笑','换回来啦。她那杯果然多一颗糖。','害羞')
 }
 if(greenStory&&touchMemory('绿杯')){greenStory=false;$('#greenCup').classList.remove('hasStory');return}
 say(L,'闭眼满足','热的。捧在手里刚刚好。','浅笑')
}
$('#redCup').onclick=()=>{
 living.fx(1,.35)
 if(room.hasAttribute('data-swap'))return say(K,'盯','说好只尝一口的。','害羞')
 if(redStory&&touchMemory('红杯')){redStory=false;$('#redCup').classList.remove('hasStory');return}
 if(tea%3===2)room.dataset.swap='yes'
 say(K,...[['浅笑','红色这只是我的。她一直给我留着。'],['认真','我数过了。她往我杯子里多放了一颗糖。'],['=v=','换杯尝尝。只许喝一口。以上。','害羞']][tea++%3])
}
$('#knock').onclick=()=>{
 knocks++
 if(knocks%5===0&&!celebrating){answer=null;markChat();stopGuess=living.sound(room,say,()=>{stopGuess=null;schedule()});return}
 if(knocks%2===0)window.dispatchEvent(new Event('apple:knock'))
 const replies=[[L,'疑惑','咚？'],[K,'思考','我们都在这儿，那门外是谁？','期待'],[K,'红隼落头顶','……原来敲的是窗户。','开怀笑'],[L,'憋笑','现在，家里有两只红隼了。','放空']]
 if(knocks===2&&!souvenirStore.doorTape){
  souvenirStore.recordDoor()
  return offer([L,'疑惑','门缝里有根羽毛……上面还写着 FM 03.17。'],()=>[K,'思考','终端输入 radio。听听谁在敲门。'])
 }
 say(...replies[(knocks-1)%replies.length])
}
const chat=[
 [L,'温柔浅笑','从街上看，这里也只是一小格光吧。'],
 [K,'思考','嗯。但从对面能看见两个人影。'],
 [L,'认真思考','你怎么知道？'],
 [K,'浅笑','以前回来的路上，我会抬头看这扇窗。'],
 [L,'疑惑','可是以前只有我一个人呀。'],
 [K,'好可爱','还有你举着我的杯子，冲我挥的那只手。','害羞'],
 [L,'憋笑','……所以你每次都故意走得很慢？'],
 [K,'=v=','嗯。那样你就会多挥两下。','温柔浅笑'],
 [L,'疑惑','你的值日表怎么有两个星期五？'],
 [K,'认真','给周末争取一点缓冲时间。'],
 [L,'认真思考','可是两天都是你擦黑板。'],
 [K,'宕机','申请撤回。以上。','开怀笑'],
 [K,'盯','你在作业本最后一页画了什么？'],
 [L,'害羞','你。还有你头上那只小鸟。'],
 [K,'疑惑','为什么它比我大？'],
 [L,'憋笑','它先来的，我没给你留够地方。','委屈'],
 [L,'期待','还记得第一次一起走回家吗？'],
 [K,'思考','记得。绕了很远的路。'],
 [L,'平常','我那时候不认识路。'],
 [K,'浅笑','我认识。','害羞'],
 [K,'认真','今天轮到你关灯。'],
 [L,'疑惑','昨天不也是我吗？'],
 [K,'=v=','昨天你说再等五分钟。'],
 [L,'闭眼满足','那五分钟，是想再陪你坐一会儿。','害羞']
]
$('#chat').onclick=()=>{
 if(answer)return reply()
 if(story&&!doneHere&&!pending[0]?.endsWith(':reply'))return recall()
 if(!pending.length&&resume128&&Date.now()-resume128.time<90000){
  const next=resume128.line;resume128=null
  return offer([next[0]===L?K:L,'疑惑','刚才说到哪儿了？'],()=>next)
 }
 if(pending.length){
  const [id,reply]=pending[0].split(":")
  const [lm,lt,km,kt]=memories.get(id)[5]
  if(!reply){say(L,lm,lt);pending[0]=id+":reply"}
  else{say(K,km,kt);pending.shift()}
  rememberQueue()
  markChat()
  return
 }
 if(holidayChat(true)||sillTalk(true))return
 say(...chat[turn++%chat.length])
 try{sessionStorage.appleChatTurn=String(turn%chat.length)}catch{}
}
try{turn=Number(sessionStorage.appleChatTurn)||0}catch{}
// Only the real midnight reaches this window. Rehearsals stay in Special.
let lastBeat
const wishes=[[0,L,'开怀笑','新年快乐！','浅笑'],[3600,K,'浅笑','今年的第一句，被你抢了。','期待'],[7200,L,'憋笑','那第二句呢？','疑惑'],[10500,K,'害羞','……新年快乐。','温柔浅笑']]
const annual=midnight.attach(room,({show,t,active:was})=>{
 if(!show){
  if(was){celebrating=false;lastBeat=null;for(const who of [L,K])face(who,resting(who),0);schedule()}
  return
 }
 if(!was){celebrating=true;stopGuess?.();cancelRoom();cancelAnswer()}
 const beat=wishes.filter(b=>t>=b[0]).pop()
 if(beat&&lastBeat!==beat&&!paused){lastBeat=beat;say(...beat.slice(1),1)}
},true)
for(const panel of [room,$('#talk')])panel.addEventListener('click',()=>{if(celebrating)annual.stop()},true)
}
