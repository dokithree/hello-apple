const porch=document.createElement('button')
porch.id='windowLink';porch.title='家 · 进屋看看';porch.setAttribute('aria-label','亮着灯的窗户，回家');porch.onclick=()=>go(7);$('#scene').insertBefore(porch,page)
let roomClock,roomCleanup
function leaveRoom(){roomCleanup?.();roomCleanup=null;clearInterval(roomClock);page.classList.remove('room')}
function enterRoom(){
page.classList.add('room')
page.innerHTML='<div id="inside"><canvas id="view"></canvas><div class="casement" aria-hidden="true"><i></i><i></i><b></b></div><div id="doorline"><button id="hour" aria-expanded="false" aria-label="查看日期与在家时长"></button><button id="roomFull">全屏</button><button id="roomIdle"></button><button id="outside">回到街上</button></div><button id="lumi" aria-label="和 Lumi 互动"><img src="home-faces/平常.webp" alt="Lumi"></button><button id="kestrel" aria-label="和 Kestrel 互动"><img src="home-k/01.webp" alt="Kestrel"></button><button class="mug" id="greenCup" aria-label="Lumi 的杯子"><i></i></button><button class="mug red" id="redCup" aria-label="Kestrel 的杯子"><i></i></button></div><div id="talk"><div id="say" aria-live="polite"></div><button id="pat">摸摸头</button><button id="chat">聊聊天</button><button id="knock">敲敲门</button></div>'
const arrived=Date.now()
let detailTimer,detail=false
let turn=0,pokes=0,knocks=0,view=$('#view'),ctx=view.getContext('2d')
const sunSprite=new Image()
sunSprite.onload=()=>{if(view.isConnected)outside()}
sunSprite.src='desk-pixels/sun.png?v=100'
function outside(){
let date=new Date(),h=date.getHours()
if(!detail)$('#hour').textContent=date.toTimeString().slice(0,5)
view.width=sky.width;view.height=sky.height
ctx.drawImage(h>=5&&h<19?daylightCity:sky,0,0)
if(h>=5&&h<19){
let dusk=h<8||h>=16
ctx.globalCompositeOperation='destination-over';let grad=ctx.createLinearGradient(0,0,0,view.height)
grad.addColorStop(0,dusk?'#655978':'#4e8db5');grad.addColorStop(.68,dusk?'#ffb77f':'#c6e5ee');ctx.fillStyle=grad;ctx.fillRect(0,0,view.width,view.height)
ctx.globalCompositeOperation='source-over'
if(sunSprite.naturalWidth){
 const size=9*Math.max(1,Math.round(Math.min(view.width,view.height)*.12/9))
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(sunSprite,Math.round(view.width*.27-size/2),Math.round(view.height*.29-size/2),size,size)
}
}}
citySnow.windowView(view);outside();roomClock=setInterval(outside,12000)
const resizeRoom=new ResizeObserver(outside)
resizeRoom.observe(view)
window.addEventListener('apple:citysize',outside)
const birds='平常 放空 思考 疑惑 惊讶 认真 害羞 浅笑 困倦 =v= 盯 好可爱 宕机 委屈 红隼落头顶 打哈欠'.split(' ')
const L='Lumi',K='Kestrel'
const seats={[L]:$('#lumi'),[K]:$('#kestrel')}
const room=$('#inside'),pat=$('#pat'),line=$('#say')
let active=L,taps=0,pats=0,tea=0,lastPoke=-Infinity
function face(who,mood,level){
 if(who===K&&!birds.includes(mood))mood='平常'
 const src=who===L?'home-faces/'+mood+'.webp':'home-k/'+String(birds.indexOf(mood)+1).padStart(2,'0')+'.webp'
 portraits.swap(seats[who].querySelector('img'),src,who+' · '+mood,level)
}
function say(who,mood,text,other,level=3){
 active=who
 face(who,mood,level)
 if(other)face(who===K?L:K,other,level)
 room.dataset.voice=who
 pat.textContent='摸摸 '+who
 const name=document.createElement('strong')
 name.textContent=who
 const words=document.createElement('span')
 words.append(name,who===K&&!text.endsWith('以上。')?text+'以上。':text)
 line.replaceChildren(words)
 const stamp=performance.now()
 if(stamp-lastPoke<270)chatter.stop(room)
 else chatter.speak(room,words,who===K?1:0,words.lastChild.textContent,{background:level===1,face:seats[who],mood,listen:other&&seats[who===L?K:L]})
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
let idleStep=0,idleTimer,follow,paused=false
function cancelRoom(){clearTimeout(idleTimer);clearTimeout(follow)}
function schedule(){
 cancelRoom()
 if(celebrating||paused||document.hidden||!room.isConnected)return
 idleTimer=setTimeout(()=>{
  if(answer)return reply()
  const pair=[midnight.season()&&midnight.clock().elapsed>=0?[[L,'温柔浅笑','新年的第一场雪，和去年那场连在一起了。'],[K,'浅笑','嗯。一直没停。']]:midnight.season()?[[L,'期待','今年最后几天，窗外又多了几盏灯。'],[K,'浅笑','给晚归的人留的。']]:moments[part()],
   [[L,'疑惑','他是不是睡着了？'],[K,'思考','九成可能。剩下一成，在等我们说话。']],
   [[K,'红隼落头顶','窗户关好了。鸟在里面。','疑惑'],[L,'开怀笑','好啦，今天算三个人值日。']],
   [[K,'盯','屏幕那边好像有人在看。'],[L,'害羞','那你还不快跟人家打个招呼。']]
  ][idleStep++%4]
  say(pair[0][0],pair[0][1],pair[0][2],pair[0][3],1)
  follow=setTimeout(()=>{say(pair[1][0],pair[1][1],pair[1][2],pair[1][3],1);schedule()},4200)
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
 idleLabel();schedule()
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
document.addEventListener('visibilitychange',cancelAnswer)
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
roomCleanup=()=>{
 window.removeEventListener('apple:citysize',outside);resizeRoom.disconnect();clearTimeout(detailTimer);collapse()
 document.removeEventListener('fullscreenchange',fullLabel)
 document.removeEventListener('keydown',esc,true)
 citySnow.streetView()
 chatter.stop(room)
 cancelRoom();cancelAnswer()
 for(const seat of Object.values(seats))portraits.cancel(seat.querySelector("img"))
 document.removeEventListener('visibilitychange',schedule)
 document.removeEventListener('visibilitychange',cancelAnswer)
}
for(const panel of [room,$('#talk')]){
 panel.addEventListener('click',cancelAnswer,true)
 panel.addEventListener('click',schedule)
}
if(arcHome.find('窗')){
 const pane=document.createElement('button')
 pane.id='littlePane';pane.title='看看窗外';pane.setAttribute('aria-label','看看窗外，想起一起玩过的事')
 pane.onclick=()=>touchMemory('窗')
 room.append(pane)
 view.onclick=pane.onclick
}
for(const [id,where] of [['greenCup','绿杯'],['redCup','红杯']]){
 if(arcHome.find(where))$('#'+id).classList.add('hasStory')
}
if(!midnight.entering()&&story&&!paused&&!document.hidden&&!pending[0]?.endsWith(':reply'))recall()
else say(...greetings[part()],1)
markChat()
schedule()
$('#outside').onclick=()=>go(0)
function pet(who){
 if(who===L){pokes=0;return say(L,'被摸头','唔……呆毛要被你按下去了。','好可爱')}
 const replies=[['害羞','……干嘛呀。','憋笑'],['盯','等一下。你手上是不是有东西？'],['红隼落头顶','……我说怎么又重了一点。','开怀笑']]
 say(K,...replies[pats++%replies.length])
}
pat.onclick=()=>pet(active)
for(const who of [L,K])seats[who].onclick=e=>{
 const r=seats[who].querySelector('img').getBoundingClientRect()
 if(e.detail&&e.clientY<r.bottom-Math.min(r.width,r.height)*.57)return pet(who)
 if(who===L)return say(L,...[['被戳脸','诶？','惊讶'],['鼓脸生气','再戳就要收你一个苹果了！','盯'],['憋笑','……怎么还真去找苹果了。']][pokes++%3])
 const replies=[['疑惑','找我？'],['惊讶','诶，怎么连我也戳！'],['委屈','她收苹果，我就只能白白挨戳吗？','开怀笑'],['宕机','……正在重新连接同桌。','疑惑'],['=v=','连接成功。轮到我了。','被戳脸']]
 say(K,...replies[taps++%replies.length])
}
for(const cup of room.querySelectorAll('.mug'))cup.addEventListener('click',()=>{
 cup.classList.remove('warm');void cup.offsetWidth;cup.classList.add('warm')
})
let greenStory=true,redStory=true
$('#greenCup').onclick=()=>{
 if(room.hasAttribute('data-swap')){
  delete room.dataset.swap
  return say(L,'憋笑','换回来啦。她那杯果然多一颗糖。','害羞')
 }
 if(greenStory&&touchMemory('绿杯')){greenStory=false;$('#greenCup').classList.remove('hasStory');return}
 say(L,'闭眼满足','热的。捧在手里刚刚好。','浅笑')
}
$('#redCup').onclick=()=>{
 if(room.hasAttribute('data-swap'))return say(K,'盯','说好只尝一口的。','害羞')
 if(redStory&&touchMemory('红杯')){redStory=false;$('#redCup').classList.remove('hasStory');return}
 if(tea%3===2)room.dataset.swap='yes'
 say(K,...[['浅笑','红色这只是我的。她一直给我留着。'],['认真','我数过了。她往我杯子里多放了一颗糖。'],['=v=','换杯尝尝。只许喝一口。','害羞']][tea++%3])
}
$('#knock').onclick=()=>{
 knocks++
 if(knocks%2===0)window.dispatchEvent(new Event('apple:knock'))
 const replies=[[L,'疑惑','咚？'],[K,'思考','我们都在这儿，那门外是谁？','期待'],[K,'红隼落头顶','……原来敲的是窗户。','开怀笑'],[L,'憋笑','现在，家里有两只红隼了。','放空']]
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
 [K,'宕机','申请撤回。','开怀笑'],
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
 if(pending.length){
  const [id,reply]=pending[0].split(":")
  const [lm,lt,km,kt]=memories.get(id)[5]
  if(!reply){say(L,lm,lt);pending[0]=id+":reply"}
  else{say(K,km,kt);pending.shift()}
  rememberQueue()
  markChat()
  return
 }
 say(...chat[turn++%chat.length])
 try{sessionStorage.appleChatTurn=String(turn%chat.length)}catch{}
}
try{turn=Number(sessionStorage.appleChatTurn)||0}catch{}
// Only the real midnight reaches this window. Rehearsals stay in Special.
let lastBeat
const wishes=[[0,L,'开怀笑','新年快乐！','浅笑'],[3600,K,'浅笑','今年的第一句，被你抢了。','期待'],[7200,L,'憋笑','那第二句呢？','疑惑'],[10500,K,'害羞','……新年快乐。','温柔浅笑']]
const annual=midnight.attach(room,({show,t,active:was})=>{
 if(!show){
  if(was){celebrating=false;lastBeat=null;schedule()}
  return
 }
 if(!was){celebrating=true;cancelRoom();cancelAnswer()}
 const beat=wishes.filter(b=>t>=b[0]).pop()
 if(beat&&lastBeat!==beat&&!paused){lastBeat=beat;say(...beat.slice(1),1)}
},true)
for(const panel of [room,$('#talk')])panel.addEventListener('click',()=>{if(celebrating)annual.stop()},true)
}
