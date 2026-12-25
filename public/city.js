const $=s=>document.querySelector(s),sky=$('#sky'),ctx=sky.getContext('2d'),logo=$('#title'),page=$('#page'),input=$('form input')
let glyphs={H:[17,17,17,31,17,17,17],e:[0,0,14,17,31,16,15],l:[12,4,4,4,4,4,14],o:[0,0,14,17,17,17,14],',':[0,0,0,0,0,6,4,8],' ':[],A:[14,17,17,31,17,17,17],p:[0,0,30,17,17,30,16,16], '!':[4,4,4,4,4,0,4]}
logo.width=78;logo.height=8
let pen=logo.getContext('2d')
Array.from('Hello, Apple!').forEach((ch,i)=>{pen.fillStyle=i<6?'#fff1d4':'#ff806e';glyphs[ch].forEach((v,y)=>{for(let b=0;b<5;b++)if(v&(16>>b))pen.fillRect(i*6+b,y,1,1)})})
let seed,rand=()=> (seed=seed*16807%2147483647)/2147483647,lights=[]
function paint(){
let w=sky.clientWidth,h=sky.clientHeight,m=w<650,u=m?5:7,v=u*1.55,N=Math.ceil(w/u),R=h/v
sky.width=w*2;sky.height=h*2;ctx.scale(2,2);ctx.font='bold '+(u*1.73)+'px monospace';ctx.textBaseline='top';seed=85;lights=[]
function put(x,y,s,color){ctx.fillStyle=color;ctx.fillText(s,x*u,y*v)}
for(let j=0;j<N*.95;j++){let x=rand()*N,y=rand()*R*.76;if(x<N*(m?.85:.66)&&y<R*.45)continue;put(x,y,rand()<.1?'+':'.',rand()<.2?'#fce9b1':'#657c98')}
for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)if(x*x+y*y*2.2<=18&&(x-1.7)**2+(y+0.65)**2*2.2>14)put(N*.87+x,R*(m?.33:.18)+y,'#','#ffe3a2')
for(let layer=0;layer<3;layer++){
for(let x=-2;x<N;){
let width=4+Math.floor(rand()*(layer*2+5)),height=Math.floor(R*(.09+rand()*.28)*(layer===2?.65:1)),edge=x>N*.65&&!m
if(edge&&layer===1)height+=Math.floor(rand()*R*.24)
let top=R-height,col=['#304761','#4b6680','#2e445d'][layer]
ctx.fillStyle=['#122238','#0c1829','#08111d'][layer];ctx.fillRect(x*u,top*v,width*u,height*v)
if(rand()<.48){put(x+2,top-1,'[]',col);put(x+2,top-2,'|',col);put(x+2,top-3,'·','#fa786b')}
put(x,top,'+'+'-'.repeat(width-2)+'+',col)
for(let y=1;y<height;y++){
put(x,top+y,'|',col);put(x+width-1,top+y,'|',col)
for(let b=1;b<width-1;b++){let lit=rand()<.25;let color=lit?(rand()<.7?'#ffc881':'#8dd9dc'):col
put(x+b,top+y,lit?'▪':rand()<.4?':':'·',layer===0?'#435a73':color)
if(layer&&lit&&rand()<.1)lights.push([(x+b)*u,(top+y)*v,color])}}
x+=width+Math.floor(rand()*3)}}
let tx=Math.floor(N*(m?.68:.735)),ty=R*(m?.44:.24)
for(let y=0;y<R-ty;y++){
let a=Math.floor(Math.pow(y/(R-ty),2)*8)
ctx.fillStyle='#0a1626';ctx.fillRect((tx-a)*u,(ty+y)*v,(a*2+1)*u,v)
put(tx-a,ty+y,a?'/'+'x'.repeat(a*2-1)+'\\':'|',y%4===0?'#f49273':'#8ba5b8')
if(y===6||y===7||y===13)put(tx-4,ty+y,y===7?'[=======]':'<------> ', '#ffbc79')}
put(tx,ty-1,'*','#ff796b')
for(let x=0;x<N;x++){let y=R-2;put(x,y,'=','#42566d');put(x,y+1,x%12===0?'H':'_','#20324b')}
}
onresize=paint;paint()
setInterval(()=>{if(!lights.length)return;let [x,y,col]=lights[Math.floor(Math.random()*lights.length)];ctx.fillStyle=Math.random()<.5?col:'#243449';ctx.fillText('▪',x,y)},320)
const names=['首页','漫画馆','文学馆','绘图馆','特别篇','关于','小游戏','家'],dirs=['home','comic','text','art','newyear','about','game','room'],colors=['#a6e797','#ffc47e','#9bcaff','#ff9890','#ffe197','#c5a9fd','#7be3d6','#a8bbcf']
const icons=[
'    /|   ;  .\' |   ; /___|__ ;|  []  | ;|__||__| ',
'.-------.;| o | * |;|---+---|;| ^ | :D|;\'-------\'',
' ___ ___ ;/   V   \\;| --|-- |;| --|-- |;|___|___|',
' .-----. ; |  o  | ; | /\\  | ; |/  \\/| ; +-----+ ',
'  . | .  ;  \\ | /  ;--  *  --;  / | \\  ;  \' | \'  ',
' .-----. ; | >_  | ; |     | ; \'--+--\' ;   ===   ']
icons.push('  _____  ; /     \\ ;| +  o x|;|  ___  |; --   -- ','  .---.  ;     /   ;    ?    ;         ;    *    ')
icons[7]='  .---.  ;  | + |  ;  |---|  ;  | + |  ; _|___|_ '
let current=0,timer,anim
names.forEach((name,i)=>{let el=document.createElement('button');el.style.setProperty('--t',colors[i]);el.innerHTML='<pre aria-hidden="true"></pre>'+name+'<small>[0'+(i+1)+']</small>';el.firstChild.textContent=icons[i].replaceAll(';','\n');el.onclick=()=>go(i);$('nav').append(el)})
function add(tag,txt,fn){let e=document.createElement(tag);e.textContent=txt;if(fn)e.onclick=fn;page.append(e);return e}
// One reversible sweep. The opaque frame hides the text until fully open.
function sweep(el,closing,done){
 if(!el.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){done();return}
 const frame=document.createElement('div')
 frame.style.cssText='position:absolute;inset:0;z-index:999;pointer-events:none;background:#070d14;border:1px solid #a3d97a'
 ;(el===page?el.parentNode:el).append(frame)
 const line='calc(50% - 1px)'
 const stops=[[0,line],[.14,line],[.48,'0%'],[1,'0%']]
 const keys=stops.map(([offset,y])=>({offset,clipPath:'inset('+y+' 0%)'}))
 const options={duration:closing?185:235,direction:closing?'reverse':'normal',fill:'both'}
 const animations=[el.animate(keys,options),frame.animate([
 {offset:0,opacity:1,borderColor:'#b7ef92'},
 {offset:.14,opacity:1,borderColor:'#b7ef92'},
 {offset:.48,opacity:1,borderColor:'#485e55'},
 {offset:1,opacity:0,borderColor:'#38485a'}],options)]
 if(el===page)animations.push(frame.animate(keys,options))
 const a=animations[0]
 function finish(){
   a.onfinish=null
   animations.forEach(x=>x.cancel())
   frame.remove()
   done()
 }
 a.onfinish=finish
 return {reverse(callback){
   done=callback
   animations.forEach(x=>x.reverse())
 }}
}
let passage,departing=false,destination
function go(i){
 destination=i
 if(passage){
   if(departing===(i!==current))return
   departing=!departing
   passage.reverse(departing?arrive:settled)
   return
 }
 if(!current)return arrive()
 if(current===i)return
 departing=true
 passage=sweep(page,true,arrive)
}
function settled(){passage=null;departing=false}
function arrive(){
 settled()
 renderPage(destination)
 if(destination)passage=sweep(page,false,settled)
}
function renderPage(i){
if(typeof stopGame==='function')stopGame()
if(typeof leaveRoom==='function')leaveRoom()
current=i;clearInterval(timer);clearInterval(anim);$('#notice').textContent='';page.replaceChildren();page.hidden=!i;page.scrollTop=0;$('#path').textContent=i?'/'+dirs[i]:''
Array.from($('nav').children).forEach((el,j)=>el.classList.toggle('active',i===j))
if(!i)return
if(i===7)return enterRoom()
add('button','[ 返回首页 ]',()=>go(0)).className='back';add('h2',names[i])
if(i===6)startGame()
if(i===1)comics()
if(i===2)literature()
if(i===3)gallery()
if(i===4){
let end=new Date(2027,0,1),clock=add('div',''),fire=add('pre','         .         '),burst=()=>{clearInterval(anim);let k=0;anim=setInterval(()=>{fire.textContent=Array.from({length:7},(_,y)=>Array.from({length:23},(_,x)=>Math.abs(Math.hypot(x-11,(y-3)*2)-k%10)<1?'*+.'[Math.floor(Math.random()*3)]:' ').join('')).join('\n');fire.style.color=colors[Math.floor(k/10)%6];if(++k===40){clearInterval(anim);fire.textContent='  *  2027  *  ' }},85)}
let tick=()=>{let s=Math.ceil((end-Date.now())/1000);clock.textContent=s>0?'距 2027 年（本地时间） '+Math.floor(s/86400)+' 天 '+[s/3600%24,s/60%60,s%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(':'):'新年快乐！';if(s===0)burst()};tick();timer=setInterval(tick,1000);add('button','[ 放一束烟花 ]',burst)}
if(i===5)add('div','Hello, Apple!\n《苹果》非官方专题站\n\n站长　第一本\n共建　GPT　=v=\n\n这里收集关于《苹果》的漫画、文字和表情。\n始建于 2026 年冬。\n\n角色、游戏标志与部分终端台词来自《苹果》。\n字符城市、语料之海与建站日记由第一本和 GPT 共同创作。\n抽签机制参考 TapTap 玩家整理。\n字体　Fusion Pixel Font（SIL OFL）')
}
go(0)
function clock(){$('time').textContent=new Date().toTimeString().slice(0,8)}clock();setInterval(clock,1000)
$('form').onsubmit=e=>{e.preventDefault();let s=input.value.trim().toLowerCase().replace(/^cd +/,'').replace(/\/$/,'');input.value='';let i=dirs.indexOf(s);if(i<0)i=names.indexOf(s);if(/^0?[1-8]$/.test(s))i=Number(s)-1;if(s==='..'||s==='~')i=0
if(s==='secret')return go(7);if(i>=0)return go(i)
$('#notice').textContent=s==='clear'?'':s==='ls'||s==='help'||!s?'01 home · 02 comic · 03 text · 04 art · 05 newyear · 06 about · 07 game · 08 room ｜ cd .. 返回 · clear 清屏':'找不到命令，输入 help 查看目录'}
document.onkeydown=e=>{if(e.key==='Escape')go(0);else if(current===6&&e.target!==input&&/^[1-4]$/.test(e.key))gameKey(+e.key-1);else if(e.target!==input&&/^[1-8]$/.test(e.key))go(+e.key-1)}

function literature(){
 const stories=[
 ['01','第二声','家',`咚。

Lumi 放下杯子，等了一会儿。门外只有塑料袋窸窸窣窣的声音。

她把耳朵贴上门板。

「你倒是再敲一下呀。」

「西瓜要掉了。」

Lumi 赶紧开门。Kestrel 一手抱着西瓜，一手拎着两大袋东西，正抬着膝盖，努力往门上凑。

「第一下你怎么敲的？」

「脑袋。」

Lumi 接过西瓜，往旁边让了让。Kestrel 进了屋，却又退回去，腾出一只手。

咚。

「好啦。现在可以说欢迎回家了。」`],
 ['02','选择题','校园 · 第 1 期番外',`第二天，Kestrel 从课桌里摸出一张小测验。

第一题　如果 Kestrel 又骗了 Lumi，Lumi 会怎么办？

A　告诉老师
B　告诉校长
C　告诉她爸爸
D　原谅她

Kestrel 圈了 D，想了想，又在旁边画了一包辣条。

纸条传回来的时候，D 上面打了个大大的红勾。

她刚要笑，就看见背面还有一题。

第二题　请写出 C 选项中家长的真实姓名。

（本题 100 分）`],
 ['03','留白两秒','FM 03.17',`今晚收到一份点播。听众寄来一段两秒钟的录音，嘱咐我，务必在节目结束前播两遍。

我戴上耳机，把音量拧到最大。

咚，咚。

就这些。

第一遍播完，值班室的门响了两下。我出去看，走廊空荡荡的。

第二遍播完，我没起身。隔壁演播室的玻璃上，有人拿白板笔写了一行大字。

「听见了！你那边的麦没关！」

第二天，听众来信了。

「谢谢。后面那声笑也能寄给我吗？」`],
 ['试刊','那个亮着的窗口','论坛',`小时候我以为，只要关掉电脑，网上的人就都回家了。\n\n直到有天深夜，我又偷偷打开了论坛。两点十三分，有人回复了我三年前发的求助帖。\n\n「楼主还在吗？我试出来了。」`]
 ]
 const nav=add('div',''),body=add('article','')
 nav.className='storyIndex'
 body.className='storyBody'
 function show(i){
  const [id,title,tag,copy]=stories[i]
  Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  const meta=document.createElement('small'),heading=document.createElement('h3')
  meta.textContent=id+' / '+tag+(i<3?' · 本站原创':'')
  heading.textContent=title
  body.replaceChildren(meta,heading,document.createTextNode(copy))
  const next=document.createElement('button')
  next.textContent=i===3?'↑ 回到首篇':'下一篇 › '+stories[i+1][1]
  next.onclick=()=>{show((i+1)%4);nav.children[(i+1)%4].focus({preventScroll:true})}
  body.append(next)
  page.scrollTop=0
 }
 stories.forEach(([id,title],i)=>{
  const b=document.createElement('button')
  b.textContent=id+'  '+title;b.onclick=()=>show(i);nav.append(b)
 })
 show(0)
}
