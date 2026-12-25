const porch=document.createElement('button')
porch.id='windowLink';porch.title='家 · 进屋看看';porch.setAttribute('aria-label','亮着灯的窗户，回家');porch.onclick=()=>go(7);$('#scene').insertBefore(porch,page)
let roomClock
function leaveRoom(){clearInterval(roomClock);page.classList.remove('room')}
function enterRoom(){
page.classList.add('room')
page.innerHTML='<div id="inside"><canvas id="view"></canvas><div id="doorline"><span id="hour"></span><button id="outside">[ 回到街上 ]</button></div><button id="lumi" aria-label="和 Lumi 互动"><img alt="Lumi"></button><button class="mug" id="greenCup" aria-label="Lumi 的杯子"><i></i></button><button class="mug red" id="redCup" aria-label="Kestrel 的杯子"><i></i></button></div><div id="talk"><div id="say" aria-live="polite"></div><button id="pat">摸摸头</button><button id="chat">聊聊天</button><button id="knock">敲敲门</button></div>'
let img=$('#lumi img'),turn=0,pokes=0,knocks=0,view=$('#view'),ctx=view.getContext('2d')
function outside(){
let date=new Date(),h=date.getHours()
$('#hour').textContent='家 · '+date.toTimeString().slice(0,5)
view.width=sky.width;view.height=sky.height
ctx.drawImage(sky,0,0)
if(h>=5&&h<19){
let dusk=h<8||h>=16
ctx.globalCompositeOperation='destination-over';let grad=ctx.createLinearGradient(0,0,0,view.height)
grad.addColorStop(0,dusk?'#655978':'#4e8db5');grad.addColorStop(.68,dusk?'#ffb77f':'#c6e5ee');ctx.fillStyle=grad;ctx.fillRect(0,0,view.width,view.height)
ctx.globalCompositeOperation='source-over';ctx.fillStyle='#fff3b6';ctx.beginPath();ctx.arc(view.width*.27,view.height*.35,view.height*.075,0,7);ctx.fill()
}}
outside();roomClock=setInterval(outside,12000)
let doorTimer
function say(face,text){
clearTimeout(doorTimer)
img.src='faces/'+face+'.webp'
$('#say').textContent=text.startsWith('Kestrel：')?text:'Lumi　'+text
}
let hour=new Date().getHours()
if(hour<5||hour>=23)say('困倦','嘘……这么晚了，你也没睡呀。')
else if(hour<11)say('温柔浅笑','早呀。要不要一起看一会儿窗外？')
else say('平常','你找到这扇窗啦。欢迎回家。')
$('#outside').onclick=()=>go(0)
$('#pat').onclick=()=>{pokes=0;say('被摸头','唔……呆毛要被你按下去了。')}
$('#lumi').onclick=e=>{
let r=img.getBoundingClientRect()
if(!e.detail||e.clientY<r.bottom-Math.min(r.width,r.height)*.57)return $('#pat').onclick()
pokes++
say(...[['被戳脸','诶？'],['鼓脸生气','再戳就要收你一个苹果了！'],['憋笑','……怎么还真去找苹果了。']][(pokes-1)%3])}
$('#greenCup').onclick=()=>say('闭眼满足','热的。捧在手里刚刚好。')
$('#redCup').onclick=()=>say('期待','红色那只留给 Kestrel。等她回来再倒茶吧。')
$('#knock').onclick=()=>{
 clearTimeout(doorTimer)
 knocks++
 if(knocks%4===0)return say('害羞','Kestrel：别欺负她啦。')
 if(knocks%2)return say('疑惑','咚？')
 say('期待','Kestrel？')
 doorTimer=setTimeout(()=>{if(img.isConnected)say('温柔浅笑','……原来是你呀。欢迎回家。')},1050)
}
$('#chat').onclick=()=>say(...[['温柔浅笑','从街上看，这里也只是一小格光吧。'],['认真思考','你说，哪一盏灯是第一本的？'],['憋笑','我猜是那盏半夜还在改网页的。'],['期待','等 Kestrel 回来，我们也问问她。'],['闭眼满足','先坐一会儿吧。']][turn++%5])
}
