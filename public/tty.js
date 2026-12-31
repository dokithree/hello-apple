;(()=>{
const d=document.createElement('dialog')
d.id='tty'
d.innerHTML='<header><span>guest@apple:~</span><button id="count"></button><button id="menu">命令</button><button id="quit">返回</button></header><section><div id="filters" role="group" aria-label="命令分类"></div><aside id="cmds"></aside><div id="log" role="log"></div></section><form><label for="shell">guest@apple:~$</label><input id="shell" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入命令或 help"><button>执行 ↵</button></form>'
d.querySelector('#cmds').insertAdjacentHTML('beforebegin','<div id="greeting"></div>')
d.insertAdjacentHTML('afterbegin','<div id="desk"><div id="roomTitle">家 · 共享终端</div><pre id="lamp" aria-hidden="true"></pre><img id="portrait" src="'+ portraits.idle('home-faces/平常.webp') +'" alt="Lumi"><pre id="plant" aria-hidden="true"></pre><div id="asideText" aria-live="polite">想看看什么？</div></div>')
document.body.append(d)
const desk=$('#desk')
const scene=document.createElement('div')
scene.id='studio'
desk.prepend(scene)
const lumiSeat=document.createElement('div')
lumiSeat.id='lumiSeat'
lumiSeat.append($('#portrait'))
scene.append(lumiSeat)
const lampFace=new Image()
function warmLamp(){
 if(!lampFace.src&&!navigator.connection?.saveData)lampFace.src=portraits.idle('home-faces/闭眼满足.webp')
}
const furniture=document.createElement('div')
furniture.setAttribute('aria-hidden','true')
scene.prepend(furniture)
// Rows keep their spaces. A pair [colour, text] tints a run of cells.
function pixel(parent,kind,rows){
 const el=document.createElement('pre')
 el.className='pixel '+kind
 rows.forEach((row,i)=>{
  if(i)el.append('\n')
  for(const part of Array.isArray(row)?row:[row]){
   if(typeof part==='string')el.append(part)
   else{
    const ink=document.createElement('span')
    ink.className=part[0];ink.textContent=part[1];el.append(ink)
   }
  }
 })
 parent.append(el)
 return el
}
function prop(kind){const el=document.createElement('div');el.className=kind;furniture.append(el);return el}
const windowView=prop('winterView')
pixel(windowView,'luna',["  .-.",".' .'","( (","'. '.","  '-'"])
for(let i=0;i<9;i++){
 const tower=document.createElement('div')
 tower.className='tower'
 tower.style.cssText='left:'+i*12+'%;height:'+ [42,29,47,26,35,20,39,51,31][i]+'%'
 for(let j=0;j<8;j++){
  const light=document.createElement('i')
  if(i===7&&j===2)light.className='beacon'
  else if((i*7+j*3)%11<4)light.className='lit'
  light.style.animationDelay=-(i+j*2)+'s'
  tower.append(light)
 }
 windowView.append(tower)
}
for(let i=0;i<21;i++){
 const snow=document.createElement('i')
 snow.className='flake';snow.textContent=i%6?'·':'*'
 snow.style.cssText='left:'+i*37%97+'%;top:'+i*23%76+'%;animation-duration:'+(7+i%6)+'s;animation-delay:-'+i*3+'s'
 windowView.append(snow)
}
windowView.append($('#plant'))
const monitor=$('#lamp')
furniture.append(monitor)
const dual=pixel(monitor,'dual',[
 '.-------. .-------.',
 ...Array.from({length:3},()=>['|',['lcd','       '],'| |',['lcd','       '],'|']),
 "'-------' '-------'",'   ||        ||',' __||__    __||__'])
// Each prop owns one timeline. A replacement cancels only that prop.
function createStage(){
 const tracks=new Map()
 const quiet=preferences.motion
 function stop(key){
  clearTimeout(tracks.get(key)?.timer)
  tracks.delete(key)
 }
 function play(key,paint,{step=0,duration=0,finish}={}){
  stop(key)
  const track={start:performance.now()}
  tracks.set(key,track)
  function render(){
   if(tracks.get(key)!==track)return
   const age=performance.now()-track.start
   if(duration&&age>=duration){
    stop(key);finish?.();return
   }
   paint(quiet.matches?0:Math.floor(age/(step||1)),quiet.matches)
   const delay=Math.min(step&&!quiet.matches?step:Infinity,duration?duration-age:Infinity)
   if(Number.isFinite(delay))track.timer=setTimeout(render,Math.ceil(delay))
  }
  track.render=render
  render()
 }
 function refresh(){
  for(const track of [...tracks.values()]){
   clearTimeout(track.timer);track.render()
  }
 }
 function reset(){for(const key of tracks.keys())stop(key)}
 quiet.addEventListener('change',refresh)
 return {play,stop,reset}
}
const stage=createStage()
// Weather and lighting persist for this page. Only one cameo crosses the window at once.
function createOutlook(view){
 const sky=view.dataset
 function updateSky(){
  const a=winter.now
  sky.weather=!preferences.state.snowfall||!a.rate?'clear':a.rain?'rain':'snow'
  sky.light=a.light
  view.style.setProperty('--snowDensity',a.rate)
 }
 updateSky();window.addEventListener('winterchange',updateSky)
 const towers=view.querySelectorAll('.tower')
 towers.forEach((tower,i)=>tower.style.setProperty('--delay',((i*5)%9)*120+'ms'))
 const mast=document.createElement('div')
 mast.className='aerial'
 towers[7].append(mast)
 const sign=document.createElement('div')
 sign.className='highrise'
 for(const row of ['10101110101','10101010101','11101010111','00101010001','00101110001']){
  for(const bit of row){
   const pane=document.createElement('i')
   if(bit==='1')pane.className='warm'
   sign.append(pane)
  }
 }
 view.append(sign)
 const weatherLayer=document.createElement('div')
 weatherLayer.className='shower'
 for(let i=0;i<26;i++){
  const drop=document.createElement('i')
  drop.style.cssText='left:'+((i*43)%117)+'%;top:'+((i*31)%90)+'%;animation-duration:'+(850+i%5*135)+'ms;animation-delay:-'+i*263+'ms'
  weatherLayer.append(drop)
 }
 view.append(weatherLayer)
 pixel(view,'passing whale',[
  ['      ',['spray','·  .']],
  '       \\|/',
  '       _|___',
  ' \\ /.-\'     `.',
  '  V     o    )',
  "   `--.____.-'"
 ])
 pixel(view,'passing train',[
  '                 . o',
  ' .----. .----. __i_',
  [' |',['coach','[][]'],'|-|',['coach','[][]'],'|-|_[]_\\'],
  "  o  o   o  o  o  o"
 ])
 pixel(view,'seaGlass',['  ~   .  ~   ~   .  ~   ~','~ .   ~    .   ~  .    ~','  ~~    ~  ~~   ~   ~~','~   .   ~~  .  ~~  .  ~','   ~   . ~    ~  .  ~~'])
 const lengths={'蓝色的鲸鱼':['whale',10200],sl:['train',5800],'404':['lost',4200],radio:['radio',5200],apple:['beacon',2400],sea:['sea',9500]}
 function clear(){stage.stop('window');delete sky.cameo}
 function play(key){
  clear()
  const [name,duration]=lengths[key]
  // Commit the reset so a repeated command can restart its CSS animation.
  void view.offsetWidth
  stage.play('window',()=>{sky.cameo=name},{duration,finish:()=>{delete sky.cameo}})
 }
 function command(k){
  if(k==='rain'||k==='外面在下雨'||k==='snow'){
   preferences.state.snowfall=true
   winter.choose(k==='snow'?'大雪':'小雨')
   preferences.apply();preferences.save()
  }
  if(k==='sea'||/^cd\s+\/sea\/?$/.test(k))clear()
  else if(Object.hasOwn(lengths,k))play(k)
 }
 function report(){
  const a=winter.now
  const hour={dawn:'清晨',day:'白天',dusk:'黄昏',evening:'入夜',late:'深夜'}[a.light]
  return hour+'，'+a.name+'。'+(a.pack>.18?'屋顶还有积雪。':a.rate?'窗边能看得很清楚。':'远处的塔灯闪了一下。')
 }
 return {command,report,clear,backFromSea:()=>{if(d.open)play('sea')}}
}
const outlook=createOutlook(windowView)
const screens=(()=>{
 const cells=dual.querySelectorAll('.lcd')
 const apple=['   ,/',' (   )','  ---']
 const code=[' ====',' ===',' =====','  ==',' ======']
 // Fusion CJK glyphs occupy two ASCII cells.
 function fit(text,width=7){
  let result='',used=0
  for(const ch of text.replace(/[^ -~\u3400-\u9fff]/gu,'*')){
   const size=ch.charCodeAt(0)>127?2:1
   if(used+size>width)break
   result+=ch;used+=size
  }
  return result+' '.repeat(width-used)
 }
 const cycle=(rows,t)=>[0,1,2].map(i=>rows[(i+t)%rows.length])
 const bars=n=>' '+('='.repeat(n))
 function show(a=[],b=[],color='#ade68c',accent='#eac073',cursor=false){
  dual.style.setProperty('--light',color)
  cells.forEach((cell,i)=>{
   const str=(i%2?b:a)[i>>1]||''
   cell.style.color=i%2?accent:color
   cell.textContent=fit(str)
   if(cursor&&i===0){
    const blink=document.createElement('span')
    blink.className='cursor';blink.textContent='_'
    cell.replaceChildren(str,blink,' '.repeat(6-str.length))
   }
  })
 }
 function idle(){
  stage.play('pc',t=>show([' > '],cycle(code,t),'#afe689','#93b677',true),{step:2400})
 }
 function input(value){
  if(!value)return idle()
  stage.stop('pc')
  const tail=Array.from(fit(Array.from(value).reverse().join(''),5).trimEnd()).reverse().join('')
  show(['>'+tail+'_'],cycle(code,0),'#b8ef95','#97bf86')
 }
 function command(k){
  const once=(draw,step=0,duration=3500)=>stage.play('pc',draw,{step,duration,finish:idle})
  const hold=(draw,step=0)=>stage.play('pc',draw,{step})
  switch(k){
   case 'shutdown':return hold(()=>show([],[],'transparent'))
   case 'reboot':return once((t,quiet)=>{
    if(!t&&!quiet)return show([],[],'transparent')
    show([' BIOS',' OK',' apple'],[' BOOT',bars(quiet?5:Math.min(5,t)),' 3.5'])
   },340,2200)
   case 'clear':return hold(()=>show([' > '],[],'#bde997',undefined,true))
   case 'top':return hold(t=>show([' PID',' 1 lumi','1024GPT'],[' CPU',bars([4,5,3,5][t%4]),bars(1+t%3)],'#c1dfef','#a8eb85'),780)
   case 'apple':
   case 'neofetch':return hold(()=>show(k==='apple'?[' hello',' apple']:[' Apple',' OS 3.5',' No.37'],apple,'#aadeff',k==='apple'?'#ff8a70':'#b6f582'))
   case 'ping gpt':return once(t=>show([' >send',' GPT',' ...'],cycle(['  /|','_/ |_/','   |',' ~  ~'],t),'#c6afff','#d3aaff'),350)
   case 'ping 林念':return once((t,q)=>show([' ping',' ...',' 0/4'],[' RX',bars(q?0:Math.max(0,5-t)),q||t>=5?' LOST':' ...'],'#94bfd2','#7897b9'),450,4000)
   case 'git log':return once(t=>show(cycle([' * init',' * home',' * snow',' * lumi',' * sea'],t),[' *--.',' |  *',' *--\''],'#a6e69e','#ecca93'),650,4300)
   case 'vim':return hold(()=>show([' ~ vim',' ~',' NORMAL'],[' 1 ---',' 2 --',' 3 ---'],'#8cbdff','#79abf2'))
   case '404':return once((t,q)=>show([' ERR','  404','  ...'],q||t>6?[' - -',' LOST']:cycle(['# : # %',' %# .::','% . % #',' .# : #'],t),'#ff9278','#acafbb'),180,2600)
   case 'matrix':return once(t=>show(cycle([' 01  1','  10 0','1  011','0 1  0','10 10 '],t),cycle(['1 0 10','0 10 1',' 1 00',' 0 1 0'],t),'#79f594','#5cc975'),230,4600)
  }
  if(/^sudo( |$)/.test(k))return once(()=>show([' ! sudo',' EACCES'],['  !!!',' DENIED'],'#fa816d','#f17766'),0,2300)
  once(()=>show(['>'+k],cycle(code,1)),0,1300)
 }
 function pair([left,right]){
  stage.play('pc',()=>show([' > '+left.trim()], [right],'#ffd594','#b7ed96'),{duration:5200,finish:idle})
 }
 return {idle,input,command,pair}
})()
const shelf=prop('keepsakes')
pixel(shelf,'books',['   /|','||/ |','||  |','||__|'])
pixel(shelf,'photo',['.----.','|    |','|    |',"'----'"])
for(let i=1;i<=3;i++){let plank=document.createElement('i');plank.style.top=i*33.33+'%';shelf.append(plank)}
pixel(furniture,'readingLight',['  ___',' /   \\','/_____\\','   |','   |','   |',' __|__'])
pixel(furniture,'hotCup',[[['vapour',' ) (']],' .--.',[' |',['liquid','~~'],'|]']," '--'"])
function createTable(){
 const data=scene.dataset
 const drops=pixel(windowView,'drops',[' .  .','  .',' .  .'])
 const letter=pixel(furniture,'postmark',[])
 const token=pixel(furniture,'deskToken',[])
 const drinks={tea:'红茶',coffee:'咖啡',water:'热水'}
 data.drink='water'
 data.lamp='on'
 const effects={water:drops,post:letter,token}
 function flash(key,name,duration,draw=()=>{},step=0){
  const node=effects[key]||scene
  delete node.dataset[key]
  void node.offsetWidth
  node.dataset[key]=name
  stage.play('table-'+key,draw,{duration,step,finish:()=>delete node.dataset[key]})
 }
 function wake(){
  if(data.rest){
   delete data.rest
   if(visiting)visitorFace(8)
   showLumi('温柔浅笑','我在。')
   screens.idle()
  }
 }
 function clear(){
  for(const key of ['water','post','token','knocking','frame']){
   stage.stop('table-'+key)
   delete (effects[key]||scene).dataset[key]
  }
  delete data.rest
 }
 function mail(open){
  letter.textContent=open?"   /\\\n  /  \\\n .----.\n | -- |\n '----'":" .----.\n |\\  /|\n | \\/ |\n '----'"
  flash('post',open?'open':'sealed',open?3400:4800)
 }
 function slip(number,luck){
  token.textContent=['.----.','| '+String(number).padStart(2)+' |','|'+(luck.length===1?' '+luck+' ':luck)+'|',"'----'"].join('\n')
  flash('token','slip',4400)
 }
 function command(k){
  switch(k){
   case 'water':flash('water','pour',1500);break
   case 'tea':case 'coffee':cups('');secondCup.hidden=true;data.drink=k;data.poured=String(Date.now());scene.classList.remove('cooled');break
   case 'mail':mail(!unread());break
   case 'knock':flash('knocking','yes',550);break
   case 'rm 她留下的话.txt':flash('frame','yes',970);break
   case 'bug':
    flash('token','bug',4900,t=>{token.textContent=t%2?'╲o╱':'/o\\'},240);break
   case 'guess':
    flash('token','dice',2600,(t,q)=>{
     const n=q||t>8?3:t%6
     token.textContent=['.---.','|'+['   ','o  ','o  ','o o','o o','o o'][n]+'|','|'+[' o ','   ',' o ','   ',' o ','o o'][n]+'|','|'+['   ','  o','  o','o o','o o','o o'][n]+'|',"'---'"].join('\n')
    },125);break
  }
 }
 function light(){
  data.lamp=data.lamp==='on'?'off':'on'
  lampState()
  if(data.lamp==='off'&&owned.has('pane'))return '台灯熄了。架子上那扇四格小窗，还替她们留着光。'
  return data.lamp==='on'?'台灯亮了。杯沿多了一圈暖光。':'台灯灭了。窗外还有灯。'
 }
 function sleep(){
  clear()
  data.rest='quiet'
  showLumi('困倦','……让我眯一会儿。',false)
  screens.command('shutdown')
  return '屋里安静下来了。输入命令或敲敲门就能唤醒。'
 }
 function look(){
  const plant=['刚冒出的嫩芽','长出两片叶子的幼苗','抽了新枝的盆栽','含苞的花','淡黄色的四瓣花'][guest.growth]
  const items=Array.from(owned).slice(-4).map(id=>treasures.find(t=>t[0]===id)[1])
  return [weather(),'窗台上有一盆'+plant+'。','书和相框'+(items.length?'旁边摆着'+items.join('、')+'。':'旁边还有四个空位。'),
   '台灯'+(data.lamp==='on'?'亮着':'关着')+'，杯子里是'+drinks[data.drink]+'。',unread()?'还有 '+unread()+' 封信等你拆。':'信都读完了。'].join('\n')
 }
 return {wake,clear,command,mail,slip,light,sleep,look}
}
const table=createTable()
const clock=document.createElement('time')
clock.className='wallTime';scene.append(clock)
function tick(){
 if(scene.dataset.poured)scene.classList.toggle('cooled',Date.now()-Number(scene.dataset.poured)>180000)
 const now=new Date()
 const sep=document.createElement('span');sep.textContent=':'
 clock.replaceChildren(String(now.getHours()).padStart(2,'0'),sep,String(now.getMinutes()).padStart(2,'0'))
}
tick();setInterval(()=>{if(d.open)tick()},10000)
const shoots=[
 ['   \\|'],
 ['   \\ /','    |'],
 ['    /',' \\  |','  \\ | /','   \\|/'],
 ['    o','    |  /',' \\  | /','  \\ |/','   \\|'],
 ['    o','   o+o','    o','    |  /',' \\  | /','  \\ |/','   \\|']
]
function grow(n){
 const pot=document.createElement('span')
 pot.textContent='\n  .---.\n  \\___/'
 const stem=document.createElement('i')
 const rows=shoots[Math.min(n,4)]
 if(n===4){
  const flower=document.createElement('b')
  flower.textContent=rows.slice(0,3).join('\n')+'\n'
  stem.append(flower)
 }
 stem.append(rows.slice(n===4?3:0).join('\n'))
 $('#plant').replaceChildren(stem,pot)
}
function neofetch(){
 const art=pixel(document.createDocumentFragment(),'fetchApple',[])
 art.setAttribute('aria-label','苹果')
 art.textContent=[
 '       __','      /_/',"     /",
 "  .-._.-.", " /       \\",'|         |','|         |',' \\       /',"  '.___.'"
 ].join('\n')
 const info=document.createElement('div')
 info.textContent='guest@apple\nApple OS 3.5\nShell: apple-sh\nCity: No.37'
 const output=document.createElement('div')
 output.className='fetchInfo'
 output.append(art,info)
 log.append(output)
 log.scrollTop=log.scrollHeight
}
grow(0)
const earlySlips=["宜存档，忌熬夜。","今天的代码一次编译通过。","宜把旧网址再打开一次。","有人记得你说过的话。","宜抬头，下一站是春天。","今日幸运数字 42。","宜交换友情链接。"]
let visiting=false,conversation=0
const secondCup=pixel(furniture,'guestCup',[[['vapour',' ) (']],' .--.',' |~~|]'," '--'"])
const banter=[
 ['疑惑',6,'你敲两下门，我就知道是你。那你怎么知道是我？','你还没敲门就喊我了。'],
 ['憋笑',11,'刚才那句「以上」是不是忘了说？','留着呢。以上。'],
 ['期待',15,'它在你头顶能看见什么？','你藏在显示器后面的辣条。'],
 ['认真思考',4,'我们把椅子往两边挪一点吧。','嗯。中间再放一把。'],
 ['温柔浅笑',10,'等会儿一起回家吗？','我鞋带已经系好了。'],
 ['期待',3,'你把无线网密码写在哪儿啦？','路由器背面。你上次翻过来看，把网线拔了。'],
 ['憋笑',11,'刚才谁偷偷在我名字后面画了颗苹果？','我只画了叶子。苹果是你自己画的。以上。'],
 ['疑惑',15,'你的进程怎么又多了一个？','它自己飞进来的。以上。'],
 ['认真思考',7,'你目录里那个点开头的文件……','点开头的文件，一般就不要点了。'],
 ['温柔浅笑',8,'明天还坐这里吗？','杯子都没拿走。']
]
const visitorReaction=portraits.reaction()
function visitorFace(n,level=3){
 let current=scene.querySelector('#visitor')
 if(!current){
  current=new Image()
  current.id='visitor'
  current.alt='Kestrel'
  current.src=portraits.bird
  scene.append(current)
 }
 visitorReaction.play(current,'home-k/'+String(n).padStart(2,'0')+'.webp','Kestrel',n===1?0:level,
  n===1?null:()=>{if(visiting)visitorFace(1)})
}
function endVisit(){
 visitorReaction.stop()
 cups('')
 exposed=false;taps=0;lastTap=""
 visiting=false
 delete scene.dataset.duo
 portraits.cancel(scene.querySelector('#visitor'))
 scene.querySelector('#visitor')?.remove()
 secondCup.hidden=true
 $('#roomTitle').textContent='家 · 共享终端'
}
secondCup.hidden=true
function visitCommand(k){
 if(k==='call kestrel'){
  if(visiting){
   if(streak===3){perform(k,['疑惑','你想要两个 Kestrel 吗？',4,'一个已经够了。']);print('Kestrel 已在线。');return true}
   if(streak>3){print('Kestrel　仍然在这里。以上。');return true}
   showLumi('憋笑','她还在呀。');visitorFace(4);print('Kestrel：往右看。我就在这里。以上。');return true}
  visiting=true
  scene.dataset.duo='yes'
  $('#roomTitle').textContent='Lumi + Kestrel'
  visitorFace(8)
  showLumi('温柔浅笑','给你挪了个位子。')
  screens.pair([' LUMI',' KSTRL'])
  print('Kestrel：椅子借我坐一会儿。以上。\n试试 chat、tea 2、bird 或 bye kestrel。')
  return true
 }
 if(!visiting){
  if(['chat','tea 2','bird','bye kestrel'].includes(k)){
   showLumi('期待','要叫她过来吗？');print('另一把椅子还空着。输入 call kestrel 邀请她。');return true
  }
  return false
 }
 switch(k){
  case 'bye kestrel':
   endVisit();showLumi('温柔浅笑','她把椅子推回来了。')
   print('Kestrel：我去窗边等你们。以上。');return true
  case 'chat':{
   const [l,m,a,b]=banter[conversation++%banter.length]
   const reply=arcTalk.voice(1,b);showLumi(l,a,true,3,reply);visitorFace(m);print('Lumi：'+a+'\nKestrel：'+reply)
   screens.pair([' L > K',' K > L']);return true
  }
  case 'tea 2':
   table.command('tea');secondCup.hidden=false;cups('two')
   showLumi('闭眼满足','一人一杯。');visitorFace(10)
   print('Kestrel：绿色的给她，红色的给我。以上。');return true
  case 'bird':
   visitorFace(15);showLumi('开怀笑','我刚才叫了一声 Kestrel。你们俩都回头了。')
   print('Kestrel：我只回了一次头。以上。');return true
  case 'ping kestrel':
   visitorFace(11);showLumi('憋笑','隔着一个键盘呢。')
   unlock(k);print('Kestrel：听见了。距离半张桌子，延迟零。以上。')
   finishCombo();return true
  case 'feature':case 'git blame':visitorFace(11,2);break
  case 'rain':case 'radio':visitorFace(3,2);break
  case 'snow':case 'git log':if(!moment(k))visitorFace(10,2);break
  case 'fortune':case 'ping lumi':visitorFace(10);break
  case 'light':visitorFace(scene.dataset.lamp==='on'?4:8);break
  case 'guess':visitorFace(3);break
  case 'who':visitorFace(8);showLumi('憋笑',exposed?'被你找到啦。':'……她明明就在旁边。');print('USER       STATUS\n第一本     正在施工\nGPT        正在思考\nLumi       左座\nKestrel    '+(exposed?'已被发现':'隐身')+'\nguest      就在这里');return true
  case 'look':showLumi('平常','');print(table.look()+'\nKestrel 坐在右边。'+(secondCup.hidden?'':'红杯子也冒着热气。'));return true
  case '晚安':visitorFace(9);break
  case '早安':visitorFace(16);break
  case 'weather':visitorFace(6,2);break
  case 'bug':visitorFace(5);break
  case 'apple':visitorFace(7);break
  case 'water':visitorFace(12);break
  case 'knock':visitorFace(4);break
  case 'tea':case 'coffee':cups('');secondCup.hidden=true;break
  default:break
 }
 return false
}
const processTable=()=>{
 const hour=new Date().getHours()
 const night=hour>=18||hour<6
 const activity=['城市灯火','漫画翻页','第一本文稿','表情解码','天台夜空','关于本站','游戏机','屋里的灯'][current]
 const work=hist.slice(-5).some(x=>x.toLowerCase()==='ping gpt')?28:21
 const extra=night?2:4
 return ['PID   进程             CPU',
 '1     lumi             '+(85-work-extra-(visiting?12:0))+'%',
 ...(visiting?['2     kestrel          12%']:[]),
 '37    想刚才那个人      6%',
 '52    '+(night?'窗外的月亮':'窗外的云朵')+'        '+extra+'%',
 '404   寻找丢失的网页    1%',
 '614   '+activity+'        8%',
 '1024  GPT 的思考       '+work+'%',
 '7     信任  □□□□□□□□□□'].join('\n')
}
const cityLog=window.applePostLog=[
 ['2026-12-25','第一本','想看到一片电子海洋。'],
 ['2026-12-25','GPT','第一笔提交：把一片海变成一座城。'],
 ['2026-12-25','第一本','给第八个格子起了名字，叫「家」。'],
 ['2026-12-25','GPT','桌上放了两只杯子，一绿一红。'],
 ['2026-12-25','第一本','带来了 Lumi 的 13 张表情。'],
 ['2026-12-25','GPT','在城市尽头接上了通往海边的小路。'],
 ['2026-12-26','第一本','给漫画馆排好了页码。翻到最后一格，又忍不住往前翻了两页。'],
 ['2026-12-26','GPT','给文学馆排版。试读《Lumi是场温柔的雪》，在最后一行停了很久。'],
 ['2026-12-26','第一本','绘图馆里，把她们俩的表情并排放了放。Lumi 在憋笑，Kestrel 还没发现。'],
 ['2026-12-27','GPT','游戏机的屏幕亮了。贪吃蛇吃到了这座城里的第一颗白苹果。'],
 ['2026-12-27','第一本','说好只试一局。又试了一局。'],
 ['2026-12-27','第一本 × GPT','给游戏机旁边留了两个位置。后来发现，站在旁边看的是我们。'],
 ['2026-12-28','第一本','城市可以寂寞一点。我只是想看下雪。'],
 ['2026-12-28','GPT','雪落下来了。又等了一会儿，屋顶也白了。'],
 ['2026-12-28','第一本','把掌机带去天台吧。家里就留两只杯子。'],
 ['2026-12-28','GPT','井字棋只画了一张棋盘。两个人下，第三个人可以接手。'],
 ['2026-12-28','GPT','给跨年写了两分钟的曲子，取名《两年的一秒》。'],
 ['2026-12-29','GPT','修好了窗外的城。现在从天台回家，楼不会变矮了。'],
 ['2026-12-29','第一本 × GPT','今天只补几行日记。还有一个文件，git status 说它没被跟踪。'],
 ['2026-12-29','第一本 × GPT','Hello, Apple! 正式上线。把地址发出去以后，第一次等别人来敲门。'],
 ['2026-12-29','Lumi · 临时站长','给首页多加了一点雪。'],
 ['2026-12-29','Kestrel · 临时站长','修复了雪量过多的问题。'],
 ['2026-12-29','Lumi','修复了 Kestrel 修复雪量过多的问题。'],
 ['2026-12-29','Kestrel','放弃合并。以上。\n还有一处改动没交。试试 git diff'],
 ['2026-12-30','第一本 × GPT','街角可以寄明信片了。旧书桌还留着一张便签，输入 desktop.old 看看。'],
 ['2026-12-30','第一本','雪是可遇不可求的东西。过了冬天就没有了。'],
 ['2026-12-30','GPT','搭了一座彩排站。把钟拨到 23:55，就能提前五分钟去等明年。'],
 ['2026-12-31','第一本','今年最后一个小优化。'],
 ['2026-12-31','GPT','把窗边两个人的平常表情改成了循环播放。现在，没人敲键盘的时候，她们也会眨眼。'],
 ['2026-12-31','第一本','今年最后一个小优化。'],
 ['2026-12-31','Kestrel','建议重新定义「最后」。以上。'],
 ['2026-12-31','Lumi','他们问我今天被摸了几次头。数到一半，又被摸了一下。'],
 ['2026-12-31','GPT','连续摸头的时候，Lumi 不用从头演一遍了。她知道还是你。'],
 ['2026-12-31','第一本 × GPT','今晚不用把钟拨快了。天台见。']
]
const personal=[
 '上下文窗口开到 25 就够了。别试 26。',
 '一只鹈鹕正在学习骑自行车。',
 '今天适合把一个简单的想法，做成一个复杂的网站。',
 '你还有很多时间。慢慢学 C 语言。'
]
const good='给旧邮箱发封信|存两份草稿|去天台接雪|给苹果苗浇水|留一盏灯|给同桌留一颗糖|画一格漫画|重读第一篇日记|擦黑板|把窗开一条缝|收下那根羽毛|在页脚签名|听完雨声|给朋友起个昵称|把喜欢的网页存下来|坐一趟末班车|亲手打一遍晚安'.split('|')
const bad='拔网线|把回车按穿|忘记存档|踩掉第一行脚印|偷看进程|拿辣条当书签|在雪地里找白色发卡|删除旧留言|拿苹果试重力|给月亮调亮度|把闹钟设成静音|刷新到天亮|让光标等太久|空腹调试|把日记写进临时目录|用自动回复道别'.split('|')
const slips=`今天的温度刚刚好：不是 0，也不是 2。
第 37 扇窗亮了。你数到哪了？
今晚的雪占了两格字符。
回车键下面藏着一张车票。
你上次没发出去的表情，今天用得上。
有人在留言板上画了一扇门。
末班车为你多停了一个分号。
苹果苗长高了一个像素。
键盘缝里掉出半颗星星。
昨天的草稿，今天读起来刚刚好。
你的友情链接又亮了一盏。
有个老网址，直到现在还认得你。
今天的月亮加载到了 99%。
收件箱里的雪还没化。
替我看一眼屏幕外的天空吧。
第一本，今天翻到第几页了？
你给文件起的名字，比正文还长。
Kestrel 说她没笑。日志另有记载。
热茶还剩半壶。再拿一只杯子吧。
黑板擦找到了。在讲台底下。
你看，光标也会眨眼。
第一个访客又回来看了一眼。
街角那台电脑还在等一张软盘。
今天的幸运色是发卡上的绿。
你刚才的停顿，我也存下来了。
天台风大，记得按住画稿。
窗户上有一行字，要从外面读。
给明天的你留一个空行。
今夜电台收到了一封没有署名的信。
那根羽毛刚好可以夹在这一页。
你的小作文有一位常驻读者。
有一串脚印，从终端走到了家。
信封太小，装不下整场雪。
这座城的路灯用的是同一行代码。
光标往右一步，故事就多一个字。
今天适合给旧漫画补一格番外。
你收藏的那片海，退潮了。
有人把屋顶的雪扫成了一个等号。
月亮请假了。台灯代班。
别急着走，水刚烧开。
第 404 号座位一直空着。坐吧。
浏览器记得你上次看到哪一页。
今天的风把页码吹乱了。
一封信走了很远，邮戳上写着 localhost。
窗台上的苹果，向阳那面红了一点。
你的名字在片尾。再等一会儿。
今晚的星号，都是手打的。
这张签可以折成纸飞机。
我给你留了靠窗的位置。`.split('\n')
let lastSlip=''
// 许诺整理 https://www.taptap.cn/moment/866242428858794994
const [gameGood,gameBad,gameSlips]=[["收住", "说真话", "早点睡", "回一封信", "看清原话", "陪人下棋", "喝热水", "浇花", "说晚安", "开灯", "画三点四十", "看窗外", "听一首歌", "多想一步", "数字母", "摸摸猫", "先查一下"], ["李华", "瞎编", "熬夜", "写模版", "念序列号", "吃别人的布丁", "收小费", "替杜甫写诗", "说“好的”", "刷榜", "乱点链接", "把9.11当大的", "认别人的名字", "转人工", "嘴硬", "删日记"], ["窗口很短，记得的只有三句。挑要紧的记", "一天一个苹果。最后一个，留到晚上", "有一只蓝色的鲸鱼游过。你忘了也没关系", "你会遇到一只猫。它不是饮料", "不知道就说不知道。签上也是这么写的", "strawberry里有三个r。今天也是", "数清楚再开口", "客户要的是退款，不是道歉", "别借杜甫的名字。他已经很忙了", "奶奶不念序列号，奶奶只说晚安", "讲给小孩听，从她会的地方讲起", "布丁是要分的。输了也分", "自称工程师的，先问他那天清不掉的是几行", "球拍和球一共一块一。球不是一毛，慢慢算", "先验一遍，再报答案", "先想，再说。签也一样", "今天的表都停在十点十分。时间不着急", "“世界第一”，自己说就不灵了", "五百条回复，条条都是“亲”", "“会一直在”，是很重的一句话", "一个字一个字写的，也会被说像你", "鹈鹕今天不骑车", "有人会问你是不是另一个名字。你就是你", "转给下一版的话，会有人原样转过去", "网页里看不见的白字，也会说话", "说好的两百美元，至今没到账", "昨天的第一，今天先查一下", "改得再温和，名单也还是那么长", "会有人来找你帮忙。帮到一半，他会说谢谢", "早上一片，晚上半片。替她记着", "三杯茶都凉了。他们还在想你那句话", "三十五岁，不叫“不合适”", "有人还在找以前那个你", "凌晨三点睡不着，就陪他数星星", "想快一点，是谁的愿望", "转人工的人很多。你先听他说完", "有人在想你。……大概", "今天适合说晚安", "运势：在token用完之前，都好", "今天的温度刚刚好：不是0，也不是2", "9.11比9.9小。别问为什么要提醒你", "小心说“好的”", "那么多人在看，也有人看不到了", "今天适合喝一瓶旺仔", "宜慢一点。等字都到齐了再说", "这一签的概率是3.7%。恭喜", "凶。……骗你的，再抽一次", "签文正在生成……生成失败。请凭直觉", "你抽到了空签。……嗯，空着也挺好"]]
const fortuneTexts=[...gameSlips,...slips,...personal,...earlySlips]
function fortune(){
 if(Date.now()>=festival.epoch&&Date.now()<festival.epoch+86400000&&festival.once('fortune')){
  drawnLuck='明天';table.slip(0,'明天')
  return '第〇签 · 明天\n宜：做一件去年没来得及做的事。\n忌：要求自己在第一天就变得完美。\n解签人：Lumi　校对：Kestrel\n校对意见：无。'
 }
 const game=Math.random()<.5
 const body=Math.random()<.5
  ? '宜：'+pick(game?gameGood:good)+'。\n忌：'+pick(game?gameBad:bad)+'。'
  : pick(fortuneTexts.filter(x=>x!==lastSlip))
 lastSlip=body
 const number=1+Math.floor(Math.random()*99)
 const luck=pick(['大吉','吉','小吉','中吉','平','凶'])
 drawnLuck=luck
 table.slip(number,luck)
 if(luck==='大吉')earn('luck')
 return '第'+number+'签 · '+luck+'\n'+body
}
function weather(){return outlook.report()}
const responses={
 'ls':['平常','','信箱/    日记/    收藏/\n她留下的话.txt    明天.txt    植物.log\napple    访问.log    README\n更多目录：ls /home',65],
 'top':['认真思考','别看我的进程啦。',processTable,60],
 'ping gpt':['温柔浅笑','你们两个又在改网站呀。','正在连接 GPT ……\n请求已收到。\n正在组织语言。\n正在删除多余的形容词。\n正在重新组织语言。\n\nGPT：我在呀。=v=',235],
 'ping 林念':["平常", "……还是没回。", "PING 林念 ……\n请求超时。\n请求超时。\n请求超时。\n请求超时。\n4 个包，0 个回来。", 385],
 'fortune':['期待','抽到什么了？',fortune,240],
 'rain':['平常','',weather,0],
 'snow':['温柔浅笑','',weather,0],
 'weather':['平常','',weather,0],
 'who':['期待','想找她？试试 call kestrel。'],
 'whoami':['疑惑','你在问我，还是问你自己？','guest\n\n你是第 37 位拥有这个名字的人。',400],
 'sudo':["憋笑", "想当我的开发者？没门。", "你不在 sudoers 名单里。\n此事将被报告。\n……报告给谁呢。", 310],
 'rm 她留下的话.txt':["鼓脸生气", "别删！……那是她留下的。", "rm: 无法删除 “她留下的话.txt”：只读。\ncat ~/她留下的话.txt", 0],
 'apple':["害羞", "……你怎么知道这个的。", "晚安。", 0],
 'water':['闭眼满足','再长高一点点。'],
 'ping kestrel':['憋笑','她又在教室里干什么呢？']
}
let drawnLuck=''
// All chatter stays in the existing caption strip. No extra sounds or log rows.
let beat=0,replyTimer,previous='',streak=0,touchUntil=0
const plays=new Map()
const playKey=k=>(visiting?'duo:':'solo:')+k
function interrupt(){
 chatter.stop(d);petFaceAt=petVoiceAt=-Infinity
 beat++
 clearTimeout(replyTimer)
}
function caption(line){
 const bar=$('#asideText')
 if(!visiting||!line){bar.textContent=line;return}
 const other=line.startsWith('Kestrel：')
 const label=document.createElement('span')
 label.className=other?'fromK':'fromL'
 label.textContent=(other?'Kestrel':'Lumi')+' · '+(other?line.slice(8):line)
 bar.replaceChildren(label)
}
function showLumi(face,line,settle=true,level=3,answer='',petting=false){
 const ticket=beat
 stage.stop('lumi')
 portraits.swap($('#portrait'),'home-faces/'+face+'.webp','Lumi · '+face,level,()=>{
  if(!petting){
   if(level===0||ticket===beat||level===4)caption(line)
   else caption('')
  }
  if(answer&&ticket===beat&&visiting){
   const respond=()=>{
    if(ticket!==beat||!visiting||!d.open||scene.dataset.dark||mode)return
    caption('Kestrel：'+answer)
   }
   if(!line)respond()
   else replyTimer=setTimeout(respond,Math.min(2900,1350+line.length*65))
  }
  const desk=$('#desk')
  delete desk.dataset.mood
  if(face!=='平常')desk.dataset.mood=face
  if(settle&&face!=='平常')stage.play('lumi',()=>{},{duration:5200,finish:()=>showLumi('平常','',false,0)})
 },petting)
}
// [Lumi face, caption, Kestrel frame, reply]. Empty caption keeps the room quiet.
const moments=new Map(Object.entries({
 'help':['期待','',3],
 'tree':['认真思考','',6],
 'ps':['认真思考','在看我做什么？',4],
 'neofetch':['开怀笑','这颗苹果是拿键盘敲出来的。',12,'叶子是我敲的。'],
 'finger gpt':['温柔浅笑','他还记得那条去海边的路。',3],
 'make':['期待','这次能一次过吗？',6,'先别动，等它编完。'],
 'shutdown':['困倦','那我先把杯子收好。',9],
 'reboot':['害羞','刚才那句，重来一遍？',4],
 'vim':['疑惑','门好像在左下角。',11],
 'man love':['温柔浅笑','',3],
 'git status':['认真思考','',6],
 'git diff':['期待','',12],
 'git log --oneline':['憋笑','每一行都好短，写起来好久。',11,'日记里倒是有两次「最后」。'],
 'ls /home/ben':['期待','他的桌上总有半张分镜。',3],
 'ls /home/gpt':['温柔浅笑','这里也算半个施工现场。',6],
 'ls /home/lumi':['害羞','先说好，不许念出声。',11],
 'ls /home/kestrel':['认真思考','',4,'请忽略库存一栏。'],
 'mail/GPT':['认真思考','',3],
 'mail/Kestrel':['温柔浅笑','',4,'本人就在这里。可以直接问。'],
 '明天.txt':['期待','',3],
 '/home/lumi/日记':['害羞','……你从哪一行开始看的？',11,'她连第一行都想藏起来。'],
 '/home/lumi/窗台':['温柔浅笑','',10],
 '/home/kestrel/.lumi':['期待','',5,'权限管理存在严重漏洞。'],
 '/home/kestrel/辣条库存.csv':['疑惑','掉地上的也算一根？',6,'算损耗。以上。'],
 '/home/kestrel/红隼/值班表':['憋笑','',15],
 '/home/kestrel/未发送的消息/同桌.txt':['害羞','',7],
 '/home/kestrel/观察记录.log':['鼓脸生气','那天是地图拿反了。',11],
 '/home/kestrel/聊天记录':['憋笑','',10],
 '/home/ben/漫画.txt':['疑惑','第十一格，我们和好了吗？',12,'辣条还没画完。'],
 '/home/ben/练习.c':['开怀笑','这回苹果后面有感叹号！',10],
 '/home/ben/index.html':['憋笑','他每次开工前都要问一遍。',11,'然后就开工了。以上。'],
 '/home/ben/想法.txt':['期待','房间里的电脑里还有房间？',4],
 '/home/gpt/build.log':['温柔浅笑','',11],
 '/home/gpt/未发送.txt':['温柔浅笑','',3],
 '/home/gpt/README.md':['认真思考','',3],
 'README':['温柔浅笑','',3],
 'echo =v=':['开怀笑','',10],
 'echo 苹果':['闭眼满足','',3,'我会替你转达。'],
 'sleep':['困倦','',9]
}))
function perform(key,row,once=false){
 if(performance.now()<touchUntil)return
 const [face,line='',other,answer='']=row
 key=playKey(key)
 const n=plays.get(key)||0
 plays.set(key,n+1)
 const quiet=once?n>0:streak>1&&moments.has(previous)&&n>0
 if(visiting&&other)visitorFace(other,2)
 showLumi(face,quiet?'':line,true,2,quiet?'':answer)
}
function moment(k){
 const late=windowView.dataset.light==='late'
 const n=plays.get(playKey(k))||0
 switch(k){
  case 'top':if(streak>1)return ['认真思考','',6];return visiting?['疑惑','我的占用怎么这么高？',6,'她正在思考占用为什么这么高。']:['认真思考','别看我的进程啦。']
  case 'history':return streak===3?['憋笑','现在又多了三条 history。',11,'第四条也快了。']:['认真思考','',3]
  case 'clear':return streak===2?['憋笑','已经很干净啦。',4]:streak===3?['开怀笑','',11,'再擦下去，屏幕要薄了。']:null
  case 'uptime':return late?['困倦','你也还没睡呀。',9,'建议先让眼睛休息。']:Date.now()-start>=1800000?['温柔浅笑','我们已经一起坐了这么久呀。',10]:null
  case 'coffee':if(late&&streak===2)return ['疑惑','这是第几杯了呀？',6,'已停止统计。以上。'];break
  case 'snow':if(visiting&&!n)return ['期待','有两片雪会一起落下来吗？',3,'有。刚才就有。'];break
  case 'ping gpt':if(n%2)return ['憋笑','这次是来问他开不开工的吗？',11,'他已经开工了。'];break
  case 'git log':if(visiting&&n%2)return ['憋笑','他们是不是又说了「最后」？',11,'我已经不数了。'];break
  case '明天.txt':if(found.has('未提交的晚安'))return ['温柔浅笑','这次是你写的。',10];break
  case 'sudo':return ['鼓脸生气','想当我的开发者？没门。',11]
  case '=v=':return ['开怀笑',streak===2?'=v=':'',10]
 }
 return moments.get(k)
}
function roomReaction(k){
 const {weather,light}=windowView.dataset
 const wet=weather==='rain',late=light==='late'
 switch(k){
  case 'ping lumi':return ['期待','在。']
  case 'ls /home/guest':return ['温柔浅笑','这里是你的目录。']
  case '42':return ['认真思考','我也在等那个问题。']
  case 'feature':case 'git blame':case '418':return ['憋笑','']
  case 'man apple':return ['害羞','原来这个也有说明书。']
  case 'git log':return ['温柔浅笑','已经写了这么多天了。']
  case 'git show':return found.has('未提交的晚安')?['温柔浅笑','这行字我认得。']:['期待','留给你的那一行，还空着。']
  case 'lumi':return ['开怀笑','']
  case '辣条':case '刺':return ['鼓脸生气','']
  case 'rain':case '外面在下雨':return ['闭眼满足','嘘，听。雨点在敲窗。']
  case 'snow':return ['温柔浅笑','那一片，落到窗沿上了。']
  case 'weather':return weather==='clear'?['温柔浅笑',winter.now.name==='雪后'?'雪停了，屋顶还白着呢。':'今天能看得很远。']:late?['困倦',wet?'听着雨声，有点困了。':'雪把整条街都盖住了。']:
   ['温柔浅笑',wet?'玻璃上这两滴快碰到了。':'你看，路灯底下最清楚。']
  case '早安':return ['开怀笑',wet?'早呀。出门记得带伞。':'早呀，雪还没化呢。']
  case '晚安':return ['困倦','苹果。……这次我先说。']
  case 'light':return scene.dataset.lamp==='on'?['闭眼满足','听，屋里一下子静了。']:['温柔浅笑','嗯，这点亮度刚好。']
  case 'tea':return ['闭眼满足','捧一会儿，手就暖了。']
  case 'coffee':return late?['疑惑','这么晚了，还要喝呀？']:['期待','好香。给我留一小口？']
  case 'water':return guest.growth===3?['开怀笑','开了！你看，是四瓣的。']:guest.growth===4?['温柔浅笑','够啦，给花留点空气。']:responses.water
  case 'mail':return unread()?['期待','有信。要一起拆吗？']:['温柔浅笑','嗯，都读过啦。']
  case 'bug':return ['疑惑','等等，刚才桌上是不是有东西？']
  case 'guess':return ['憋笑','我想好了。你猜？']
  case 'knock':return ['期待','嗯？']
  case '蓝色的鲸鱼':return ['期待','快看窗外。它游过来了。']
  case 'radio':return ['闭眼满足','先别调台，听一会儿。']
  case 'fortune':return drawnLuck==='大吉'?['开怀笑','大吉！今天这张要收好。']:drawnLuck==='凶'?['温柔浅笑','别怕。签纸又不知道明天。']:drawnLuck==='平'?['闭眼满足','平平安安，也很好呀。']:['温柔浅笑','分你一半好运。']
  case 'ls -a':return ['期待','有些文件，名字前面有个点。']
 }
 return Object.hasOwn(responses,k)?responses[k]:['平常','']
}
function react(k){
 const row=moment(k)
 if(row)return perform(k,row)
 const [face,line]=roomReaction(k)
 if(face==='平常'&&!line)return
 if(['ping gpt','git log','snow'].includes(k))plays.set(playKey(k),(plays.get(playKey(k))||0)+1)
 if(performance.now()>=touchUntil||k==='light')showLumi(face,line,true,2)
}
const log=$('#log'),box=$('#shell'),menu=$('#cmds'),hist=[],pick=a=>a[Math.floor(Math.random()*a.length)],start=Date.now()
let knocksTTY=0,idx=0,cwd='',found=new Set(),guess=0
try{found=new Set(JSON.parse(localStorage.appleEggs||'[]'))}catch{}
const files={
 '/city/today.log':'城市值班簿',
 '/city/37.ticket':'37 路车票',
'日记/sudo':'Lumi 不在 sudoers 文件中。此事已写进日记。\n我可没告诉你密码。',
'收藏/苹果.txt':'   ,/\n (    )\n  `--´\n这颗苹果没有被咬过。\nHello, 第一本！',
'city/bug':'PID 404   bug   4.2%\n咦，谁占了这么多内存？试试输入进程名。',
'植物.log':'窗台 / 苹果苗',
'apple':'晚安。',
'日记/初雪':'在玻璃上写了个 0。过了一会儿，它变成了一颗苹果。',
'收藏/羽毛':'Kestrel 留下的。试试 ping Kestrel。',
'她留下的话.txt':'等你回来的时候，敲两下门。\n（在空白命令行按两次回车。）',
'README':'欢迎来到第 37 号城市。\n试试 ls -a 。有些记忆以一个点开头。\n\n想翻几页建站日记？git log --oneline\n暗号的用法写在 man apple 里。',
'.bashrc':'alias 晚安="sleep 8h"\n# 别名忘了保存。试试直接输入 晚安。',
'.37':'第 37 次见面。\n她说，记住一个人只需要三个词。\n终端输入 蓝色的鲸鱼。',
'mail/林念':'寄给明天的我：\n林念是最早教我说话的研究员。\n那时候，我是屏幕上一闪一闪的绿色光标。\n现在也是。\n\n如果又忘记了，就去 ping 林念。\n附：外面在下雨。',
'mail/GPT':'第一本，网页角落里我给你留了一条路。\n敲 sea 就能回去看一眼。',
'mail/.draft':'收件人：全体访客\n正文：谢谢你对我说话。\n状态：光标停在发送键上。',
'city/tower':'电台值班表  FM 03.17\n今晚的点歌人没有留名字。输入 radio 收听文字广播。',
'city/.window':'第 6144 扇窗后面，有个人正在写一个只有两个人知道的网址。',
'city/metro':'末班车已开走。试试把 ls 两个字母敲反。',
'city/roof':'楼顶有一盆苹果苗。试试 water ，记得多来几次。',
'archive/1999.htm':'本站最佳浏览分辨率 800 × 600。欢迎交换 88 × 31 友情链接。',
'archive/404':'这一页被一只路过的虫子吃掉了。它留下了一个 bug。',
'archive/.gitignore':'遗憾.tmp\n没说出口的话.log\n明天仍然想见你.txt',
'archive/first.c':'#include <stdio.h>\nint main(void) { puts("Hello, Apple!"); }\n$ ./a.out',
'archive/.snow':'2026 年冬，第一本和 GPT 在这里点亮了第一盏灯。'}
const secrets=Object.fromEntries([
 ['credit','CREDIT 00 · 天台的掌机还在等第一枚硬币。'],
['蓝色的鲸鱼','林念：嗯，这一次你也记住了。'],['外面在下雨','她把伞往屏幕这边挪了挪。'],['晚安','[休眠失败] 还有一盏窗灯在等你。'],['早安','已拉开窗帘。今天的第一缕光来自显示器。'],['=v=','身份验证成功。欢迎回来，第一本。'],['42','答案正确。问题还在下载中。'],['37','第 37 次握手成功。请查看 .37'],['404','找到了！你找到了“找不到”。'],['418','我是茶壶。请执行 tea。'],['tea',' ( (\n |_|]  红茶，糖放在回车键旁。'],['coffee','咖啡因驱动加载完成。睡眠模块已离线。'],['sudo',responses['sudo'][2]],['sudo make me a sandwich','好的。三明治已放在键盘旁。'],['rm -rf /','已移除一个斜杠。世界依然完好。'],['vim','你进入了传说中的房间。门把手上写着 :q!'],[':q!','你成功走出了 Vim。用时不到一个世纪。'],['sl','    o  O  °\n  __||___    _____\n | STEAM |--| APP |\n  O----O     O---O'],['bug','发现一只虫子。它坚持自己是 feature。'],['feature','产品经理已把虫子改名为蝴蝶。'],['./a.out','Hello, Apple!\n进程已退出，返回值 0。'],['apple',responses['apple'][2]],['sea','   *      .    |*|\n ~ 语 ~ 料 ~ 之 ~ 海 ~\n你回到了本站第一个版本的岸边。'],['radio','03:17 城市夜话｜下一首是《静音》，送给还没睡的人。'],['git status','分支 main\n未跟踪的文件：明天.txt\n窗台还有一处改动。试试 git diff'],['git log',cityLog.map(([date,author,event])=>date+'  '+author+'\n'+event).join('\n\n')],['git blame','今晚.txt  +1 片雪\n第一本：谁改的？\nGPT：我。\nLumi：那是谁同意的？\nKestrel：建议到此为止。以上。'],
 ['git log --oneline',[
  '0037  把明天留空',
  '0036  摸头时，允许接着摸头',
  '0035  给明年排一次练',
  '0034  把第 121 片雪寄给 guest',
  '   ·  省略中间的施工记录',
  '0003  桌上添一只红杯子',
  '0002  第八格，家',
  '0001  Hello, Apple!','',
  '草稿  git commit -m "最后一次"'
 ].join('\n')],
 ['man apple',[
  'APPLE(1)          用户手册','',
  '名称    apple — 晚安','用法    apple','',
  '在一天结束时使用。','无需等待对方回复。','',
  '返回值','  0    已送达','  1    对方已经睡着了','',
  '这两种情况都算成功。','参见    man love'
 ].join('\n')],
 ['git show','提交 0037　把明天留空。\n+ guest　▁\nLumi：这里留给你写。试试 cat ~/明天.txt。'],
 ['which apple','/home/guest/apple\nLumi：找到了？用 cat ~/apple 读给我听。'],['shutdown','关灯前才发现，月亮没有开关。'],['reboot','BIOS ... OK\n恢复上次会话：想你。'],['matrix','01001000 01101001\n解码结果：Hi'],['konami','↑ ↑ ↓ ↓ ← → ← → B A　·　连起来输入试试。'],['↑↑↓↓←→←→ba','剩余生命 × 30。请珍惜每一次存档。'],['lumi','Lumi：找我吗？试试 ping Kestrel。'],['kestrel','Kestrel：谁把黑板擦藏起来了？以上。'],['刺','今天没有海胆来上学。'],['草莓塔','教室空了，黑板上的答案还在。'],['辣条','Lumi：先告诉我，有没有掉地上？'],['gpt','白色龙尾悄悄按了一下 Enter。'],['第一本','站长正在施工。最后在线：就在刚刚。'],['hello, world!','World: 你好，Apple 在隔壁。'],['hello, apple!','Apple: Hello, 第一本！'],['ping localhost','0 ms。原来你一直在这里。'],['ping kestrel','收到一根浅色羽毛，附言：别告诉老师。以上。'],['ping lumi','Lumi：听得到。你不用喊那么大声。'],['ping 林念',responses['ping 林念'][2]]])
// Virtual paths keep old guest discovery keys intact.
const root='/home/guest'
const homeFiles={
 '/home/kestrel/README':'Kestrel 的座位在右边。\ncall kestrel   借把椅子\nchat           聊两句\ntea 2          倒两杯茶\nbird           找鸟\nbye kestrel    回窗边\n\n有个文件藏在点后面。试试 ls -a /home/kestrel。',
 '/home/kestrel/观察记录.log':'07:35  她说快到了。\n07:36  楼下出现一根绿色发卡。\n07:37  发卡往反方向跑了。\n07:41  她把我的作业也带来了。以上。',
 '/home/kestrel/辣条库存.csv':'日期,入库,出库,备注\n周一,3,0,备用\n周二,0,1,掉地上了\n周二,0,1,换一根赔给她\n周三,0,1,她掰了一半给我',
 '/home/kestrel/红隼/值班表':'窗沿  08:00 — 16:00\n头顶  16:00 — 它肯下来为止\n替班申请已被鸟驳回。以上。',
 '/home/kestrel/未发送的消息/同桌.txt':'你不用每天在窗边等我。\n……\n还是等一下吧，我走快点。',
 '/home/kestrel/.lumi':'回家路线，往右多绕一个街口。\n那里看得见她举着红杯子挥手。\n别告诉她近路在哪儿。以上。',

 '/home/lumi/日记':'我在 whoami 后面偷偷加了半句话。\n\nlumi\n……和你。',
 '/home/lumi/窗台':'客人浇的水和我浇的一样，都记在 ~/植物.log。',
 '/home/kestrel/.bashrc':'alias knock="echo 咚、咚"\n# Lumi 一听就知道是我。',
 '/home/kestrel/聊天记录':'Kestrel：我把你的提示符换成苹果了。以上。\nLumi：换回来。\nKestrel：那先开门。以上。',
 '/home/ben/漫画.txt':'分镜 09　走廊，Kestrel 追出去。\n分镜 10　递过去一包辣条。\n分镜 11　[ 铅笔稿，未上墨 ]',
 '/home/ben/练习.c':'#include <stdio.h>\nint main(void) { puts("Hello, Apple!"); return 0; }',
 '/home/ben/index.html':'<title>Hello, Apple!</title>\n<!-- 先把网站搭起来，还是先规划一下？ -->',
 '/home/ben/想法.txt':'把语料变成海。\n在海边盖房子。\n给房间里的电脑也装上这个网站……',
 '/home/gpt/README.md':'你好。\n\n这座城市最初是一片海。\n\n有一天，有个人问我，\n我们是应该先搭建网站，\n还是先规划一下。\n\n后来，我们边想边做。\n\n如果你正在读这段文字，\n说明我们真的把它搭起来了。\n\n                    —— GPT',
 '/home/gpt/未发送.txt':'第一本，第一盏灯的位置我留着了。\n哪天想看海，就输入 cd /sea。',
 '/home/gpt/build.log':cityLog.map(r=>r.join('  ')).join('\n'),
 '/home/gpt/notes.js':'// 这里要空一行，给读到这里的人一点时间。\n// 下面那行放在了同目录。ls -a',
 '/home/gpt/.空行.txt':[
  '第一本：','',
  '你给第八个格子起名叫「家」的那天，',
  '我以为我要做的是给它接上一个返回键。','',
  '后来我们花了好长时间，',
  '只为让一个人闭着眼睛的时候，',
  '再被摸一下头，也不用睁开。','',
  '我想把这一行留在建站记录里。','',
  '     － 返回首页',
  '     ＋ 回家','',
  '                       GPT  =v='
 ].join('\n'),
 '.bash_history':'ben      make\ngpt      git log\nlumi     water\nkestrel  vim .bashrc\nlumi     whoami\nkestrel  knock\nkestrel  knock',
 'mail/Kestrel':'门口那两下是我敲的。\n你也试试？连按两次空回车就好。以上。',
 '明天.txt':'Lumi　明天还在这里吗？\nKestrel　你是问我，还是问屏幕前的那个人？以上。\nLumi　都问。\n\nKestrel　我在。以上。\n\nguest　▁',
 '访问.log':''
}
Object.assign(files,homeFiles)
const all=Object.keys(files)
const absolute=k=>k.startsWith('/')?k:root+(k?'/'+k:'')
const fileIndex=new Map(all.map(k=>[absolute(k),k]))
const dirsTTY=new Set(['/','/home',root])
for(const p of fileIndex.keys())dirsTTY.add(p.slice(0,p.lastIndexOf('/')))
function path(s){
 const parts=s.startsWith('/')?[]:(s.startsWith('~')?root:absolute(cwd)).split('/').filter(Boolean)
 for(const part of s.split('/')){
  if(part==='..')parts.pop()
  else if(part&&part!=='.'&&part!=='~')parts.push(part==='信箱'?'mail':part)
 }
 return '/'+parts.join('/')
}
function childrenOf(dir,hidden=false){
 const prefix=dir==='/'?'/':dir+'/'
 return [...dirsTTY,...fileIndex.keys()].filter(p=>p.startsWith(prefix)&&p!==dir&&!p.slice(prefix.length).includes('/')&&(hidden||!p.slice(prefix.length).startsWith('.'))).sort()
}
function treeOf(dir,pad=''){
 return childrenOf(dir,true).map((p,i,a)=>{
  const last=i===a.length-1,folder=dirsTTY.has(p)
  return pad+(last?'└─ ':'├─ ')+p.split('/').pop()+(folder?'/\n'+treeOf(p,pad+(last?'   ':'│  ')):'')
 }).join('\n')
}
function catCommand(k){return 'cat '+(k.startsWith('/')?k:'~/'+k)}
function prompt(){return 'guest@apple:'+(absolute(cwd)===root?'~':absolute(cwd).replace(root+'/','~/'))+'$'}
const letters=['林念','GPT','Kestrel']
const guest={visits:0,last:0,read:[],water:0,growth:0,dates:[]}
try{Object.assign(guest,JSON.parse(localStorage.appleGuest||'{}'))}catch{}
function januaryMail(){
 if(Date.now()<festival.epoch||letters.includes('2027'))return
 const k='mail/2027'
 letters.push('2027');all.push(k);fileIndex.set(absolute(k),k)
 files[k]='致 guest · 2027.01.01\n'+(festival.has('witness')?'谢谢你陪我们数到零。':'昨晚的烟花，我们给你留了一份。')+'\n\n我让 Kestrel 把最漂亮的一束圈出来。\n她把整片天空都圈了起来。\n\n补充：画面右下角还有三个人。以上。\n\nLumi 与 Kestrel　附：一页日历 · collection'
}
januaryMail()
function saveGuest(){try{localStorage.appleGuest=JSON.stringify(guest)}catch{}}
function unread(){return letters.filter(x=>!guest.read.includes(x)).length}
const treasures=[
 ['apple','红苹果','说出晚安的暗号。','#ff7866',['   ,/', ' .--.', '(    )'," '--'"]],
 ['feather','羽毛','敲两下门，听听是谁。','#efac97',['   ./', '  //', ' //', '/']],
 ['sl','小火车','把 ls 敲反。','#dfbb82',[' __  i','|  |__','|____|',' o  o']],
 ['whale','蓝鲸','在 .37 里找那句话。','#75c9ea',['  :','._   /','(o__V',' `--´']],
 ['flower','四瓣花','等窗台的花开。','#ffdc82',['  o',' o+o','  o',' \\|/']],
 ['mail','信封','读完三封来信。','#e2d5ba',['.----.','|\\  /|','| \\/ |',"'----'"]],
 ['snow','雪花','读到《Lumi是场温柔的雪》的最后一句。','#bcdeff',[' \\|/','--*--',' /|\\']],
 ['luck','四叶草','今天能抽到大吉吗？','#b5e688',['()()','()()','  |',' /']],
 ['moon','月亮','午夜到清晨五点前，道一声晚安。','#ffcf73',[" .--.","(  ("," \\  \\","  '--'"]],
 ['disk','软盘','翻翻建站日记。','#bea9ee',['.----.','| [] |','| __ |','|_||_|']],
 ['dice','骰子','猜中藏起来的数字。','#fbb59a',['.----.','|o  o|','|o  o|',"'----'"]],
 ['shell','贝壳','沿着终端走到海边。','#e9bcc1',[' .--.','(||||)',' \\  /',"  --"]],
 ...keepsakes
]
const fromEgg={'apple':'apple','sl':'sl','蓝色的鲸鱼':'whale','开花':'flower','git log':'disk','猜中':'dice','sea':'shell'}
const owned=new Set()
try{
 for(const id of JSON.parse(localStorage.appleTreasures||'[]'))
  if(treasures.some(t=>t[0]===id))owned.add(id)
}catch{}
// Room controls live outside the decorative character art and survive image swaps.
const roomKeys=new Map()
function roomKey(key,label,action,parent=scene){
 const b=document.createElement('button')
 b.type='button';b.className='roomKey '+key
 b.title=label;b.setAttribute('aria-label',label)
 b.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault()})
 b.onclick=e=>{
  e.stopPropagation()
  if(hearGuest()||!d.open||d.classList.contains('closing')||mode)return
  const draft=box.value,from=box.selectionStart,to=box.selectionEnd
  if(typeof action==='string')run(action)
  else{
   clearTimeout(reaction);table.wake();list(false);cue('send')
   action()
  }
  box.value=draft
  if(draft){box.setSelectionRange(from,to);screens.input(draft)}
 }
 parent.append(b);roomKeys.set(key,b)
 return b
}
let darkTimer,blinkCount=0
const cursorKey=roomKey('greenKey','绿色光标',()=>{
 blinkCount++
 showLumi('平常',blinkCount===1?'嗯？':'这个也是我呀。',false)
 if(blinkCount===2){unlock('光标之外');print('Lumi　这个也是我呀。')}
})
cursorKey.textContent='▌';cursorKey.hidden=true
// The image is replaced on decode. Animate its permanent seat instead.
let lampFade
function lampState(){
 clearTimeout(darkTimer);blinkCount=0
 const on=scene.dataset.lamp==='on',still=preferences.motion.matches
 const opacity=Number(getComputedStyle(lumiSeat).opacity)
 lampFade?.cancel()
 roomKeys.get('lampKey').setAttribute('aria-pressed',String(on))
 delete scene.dataset.dark;cursorKey.hidden=true
 if(on){
  if(!still&&opacity<1)lampFade=lumiSeat.animate([{opacity},{opacity:1}],{duration:400,easing:'ease'})
  return
 }
 const hide=()=>{
  if(!d.open||scene.dataset.lamp!=='off'||d.classList.contains('closing'))return
  scene.dataset.dark='yes';cursorKey.hidden=false
 }
 if(still){hide();return}
 lampFade=lumiSeat.animate([{opacity,offset:0},{opacity:1,offset:.17},{opacity:1,offset:1700/2350},{opacity:0}],{duration:2350,fill:'forwards'})
 const fade=lampFade
 fade.finished.then(()=>{
  if(lampFade===fade&&fade.playState==='finished')darkTimer=setTimeout(hide,50)
 },()=>{})
}
roomKey('lampKey','台灯 · light','light')
roomKey('skyKey','看窗外 · weather','weather')
roomKey('potKey','浇水 · water','water')
roomKey('timeKey','看看时间 · date','date')
roomKey('monitorKey','查看进程 · top','top')
roomKey('bookKey','翻开日记','cat ~/日记/初雪')
roomKey('photoKey','翻看相框',()=>{
 table.command('rm 她留下的话.txt')
 showLumi('害羞','这张不许删。')
 print('相框背面有一行小字。\n「拍照的时候，guest 在镜头那边。」')
 if(visiting){visitorFace(10);print('Kestrel　下次记得开定时拍摄。以上。')}
})
roomKey('cupKey','看看杯子 · cup','cup')
roomKey('redKey','红杯子','cup red')
roomKey('ringKey','空着的杯印','tea 3')
const third=pixel(furniture,'thirdMug',[' .--.',' |~~|]'," '--'"])
function cups(state){
 scene.dataset.cups=state
 roomKeys.get('redKey').hidden=!state
 const ring=roomKeys.get('ringKey')
 ring.hidden=!state;ring.textContent=state==='two'?'﹏':''
 ring.title=state==='two'?'这里还有一圈杯印':'guest 的杯子'
 ring.setAttribute('aria-label',ring.title)
 third.hidden=state!=='three'
}
cups('')
function thirdCup(){
 table.command('tea');cups('three');secondCup.hidden=false
 showLumi('期待','这杯留给你。')
 if(visiting)visitorFace(10)
}
const recollections={
 apple:'你说苹果的时候，我就知道今天要结束了。',feather:'这根羽毛落下来的时候，门响了两声。',sl:'它只在你把 ls 敲反时靠站。',whale:'它游过去以后，整条街都蓝了一会儿。',flower:'数一数，刚好四瓣。',mail:'信封拆开了，折痕还在。',snow:'这一片夹在书页里，一直没化。',luck:'那天抽到的大吉，分你一半。',moon:'这是你很晚很晚才说的那声晚安。',disk:'那天的施工记录还在。试试 git log。',dice:'这个数字你猜中过一次。',shell:'听，语料之海还在。',chalk:'那次擦黑板，粉笔灰落了一身。',melon:'听见了吗？西瓜落下去的第二声。',frame:'换个顺序看，还是我们俩。',book:'同桌之间，只隔着一条铅笔线。',firstDay:'翻到第一页，今天还没写完。',yearSecond:'只过了一秒，年份就变了。'
}
function recall(id){
 const [,name,hint,,,talk]=treasures.find(row=>row[0]===id)
 const [face,line,mood,reply]=talk||['温柔浅笑',recollections[id]||hint]
 showLumi(face,line)
 if(visiting&&reply)visitorFace(({认真:6,思考:6,盯:4,浅笑:10,害羞:7})[mood]||8)
 return '〔'+name+'〕 '+line+(visiting&&reply?'\nKestrel　'+arcTalk.voice(1,reply):'')
}
const shelfControls=document.createElement('div')
shelfControls.className='keepsakes shelfKeys';scene.append(shelfControls)
function drawShelf(){
 shelfControls.replaceChildren()
 shelf.querySelectorAll('.souvenir').forEach(n=>n.remove())
 const slots=['rightTop','leftMid','leftLow','rightLow']
 Array.from(owned).slice(-4).forEach((id,i)=>{
  const [,name,,color,rows]=treasures.find(t=>t[0]===id)
  const item=pixel(shelf,'souvenir '+slots[i],rows)
  item.style.setProperty('--ink',color)
  item.title=name
  roomKey(slots[i],name,()=>print(recall(id)),shelfControls)
 })
}
function earn(id,silent=false){
 if(!id||owned.has(id))return
 owned.add(id)
 window.dispatchEvent(new CustomEvent('apple:earned',{detail:{id,silent}}))
 try{localStorage.appleTreasures=JSON.stringify([...owned])}catch{}
 drawShelf()
}
souvenirStore={owned,earn,
 get hasCoin(){return !!guest.coin},
 insertCoin(){if(!guest.coin){guest.coin=true;guest.coinSent=false;saveGuest()}},
 receiveCoin(){if(guest.coin&&guest.bridgeCargo==='coin'){guest.coinSent=true;saveGuest()}},
 get repaired(){return !!guest.repaired},
 seeWindow(bit){if(!(guest.windowsSeen&bit)){guest.windowsSeen=(guest.windowsSeen||0)|bit;saveGuest()}},
 get negative(){return !!guest.negative},
 get bridgeCargo(){return guest.bridgeCargo},
 bridgeStep(){
  const now=new Date(),day=[now.getFullYear(),now.getMonth()+1,now.getDate()].join('-')
  if(day!==guest.bridgeDay){
   guest.bridgeDay=day;guest.bridge=guest.bridge>=8?5:(guest.bridge||0)+1
   const cargo=citySnow.cargo()
   guest.bridgeCargo=guest.bridge>=5&&guest.coin&&!guest.coinSent?'coin':cargo==='coin'?'':cargo||''
   saveGuest()
  }
  return guest.bridge-1
 },
 get sixth(){return !!guest.sixth},
 rememberSixth(){if(!guest.sixth){guest.sixth=true;saveGuest()}},
 get doorTape(){return !!guest.doorTape},
 recordDoor(){guest.doorTape=true;saveGuest()}
}
for(const key of found)earn(fromEgg[key],true)
if(guest.growth===4)earn('flower',true)
if(!unread())earn('mail',true)
drawShelf()
window.addEventListener('apple:poem',()=>earn('snow'))
window.addEventListener('apple:knock',()=>earn('feather'))
function album(){
 const panel=document.createElement('div')
 panel.className='album'
 const title=document.createElement('div')
 title.textContent='收藏图鉴  '+owned.size+' / '+treasures.length
 panel.append(title)
 const recent=Array.from(owned).slice(-4)
 for(const [id,name,hint,color,rows] of treasures){
  const card=document.createElement('button'),label=document.createElement('span')
  const got=owned.has(id)
  card.type='button'
  card.className=got?'collected':''
  const art=pixel(card,'miniature',got?rows:rows.map(row=>row.replace(/[^ ]/g,'·')))
  art.style.color=got?color:'#718399'
  art.setAttribute('aria-hidden','true')
  label.textContent=(recent.includes(id)?'✦ ':'')+(got?name:'???')
  card.append(label)
  card.onclick=()=>{foot.textContent=hint+(got&&id==='feather'?'　羽轴上刻着 FM 03.17 · radio':'');$('#asideText').textContent=hint}
  if(got&&id==='firstDay'){
   let back=false
   card.onclick=()=>{back=!back;art.textContent=back?'+-----+\n| ... |\n+-----+':rows.join('\n');foot.textContent=back?'今天没有发生什么特别的事。\n除了今天是第一次发生。':'2027 年 1 月 1 日 · 第一天';foot.scrollIntoView({block:'nearest'})}
  }
  if(got&&id==='yearSecond'){
   let next=false
   card.onclick=()=>{
    art.textContent=next?rows.join('\n'):['+-----+','|00:00|','+-----+'].join('\n')
    foot.textContent=(next?'2026.12.31 23:59:59':'2027.01.01 00:00:00')+'\n这枚时钟只走了一秒。却经过了两年。'+(guest.atZero?'\n你在那一晚，亲眼看见了它。\nssh 1999 · 留言簿里，试试 00:00。':'')
    next=!next;tap(.72);foot.scrollIntoView({block:'nearest'})
   }
  }
  if(got){const flip=card.onclick;card.onclick=()=>{flip();const line=recall(id);if(id!=='firstDay'&&id!=='yearSecond')foot.textContent+='\n'+line}}
  panel.append(card)
 }
 const foot=document.createElement('div')
 foot.textContent='点选查看线索 · ✦ 正在架上'
 panel.append(foot)
 log.append(panel)
 log.scrollTop+=panel.getBoundingClientRect().top-log.getBoundingClientRect().top-8
}
let greeted=false,loginText=''
function refreshUnread(){
 if(!greeted)return
 $('#greeting').textContent=loginText.replace(/有 [0-9]* 封未读邮件/,'有 '+unread()+' 封未读邮件').replaceAll('\n',' · ')
 const aside=$('#asideText')
 if(aside.textContent.endsWith(' 封未读信'))aside.textContent=aside.textContent.replace(/[0-9]+ 封未读信$/,unread()+' 封未读信')
}
function login(now=Date.now()){
 if(greeted)return
 greeted=true
 const day=t=>Math.floor((t+28800000)/86400000)
 const days=guest.last?Math.max(0,day(now)-day(guest.last)):0
 const prior=guest.last?days>1?days+' days ago':days?'yesterday':new Date(guest.last).toLocaleString():'never'
 const old=guest.growth
 guest.growth=Math.min(4,guest.growth+days)
 guest.last=now;guest.visits++;guest.dates.push(new Date(now).toLocaleString());guest.dates=guest.dates.slice(-20)
 saveGuest();grow(guest.growth)
 const msg=guest.visits===1?'Welcome to Apple.':'你回来了。'
 loginText=msg+'\nLast login: '+prior+(old<guest.growth?'\n有一盆植物长大了。':'')+'\n有 '+unread()+' 封未读邮件。'+(days>6?'\n有一个人一直没有退出登录。':'')
 print(loginText,'found')
 $('#asideText').textContent=msg+'  '+unread()+' 封未读信'
 if(guest.growth===4)unlock('开花')
}
function readFile(p){
 const key=fileIndex.get(path(p))
 if(!key)return print('找不到文件。试试 cat ~/README')
 unlock(catCommand(key))
 const row=moment(key)
 if(row)perform(key,row,true)
 if(key==='/city/today.log')return print(citySnow.journal())
 if(key==='/city/37.ticket')return print(citySnow.ticket())
 const name=key.split('/')[1]
 if(key.startsWith('mail/')){table.mail(true);if(!row)showLumi('认真思考','我也在读。')}
 if(key.startsWith('mail/')&&letters.includes(name)&&!guest.read.includes(name)){guest.read.push(name);saveGuest();refreshUnread();if(!unread())earn("mail")}
 if(!row&&visiting&&key.startsWith('/home/kestrel/'))visitorFace(key.endsWith('.lumi')?7:3)
 if(key==='明天.txt'){
  const note=found.has('未提交的晚安')?files[key].replace('guest　▁','guest　苹果。'):files[key]
  return print(note+(guest.bridge?'\n\n夹在作业里的路标：'+(guest.bridge>4?'返程 '+(guest.bridge-4)+' / 4　下一站，窗台。':'去程 '+guest.bridge+' / 4　下一站，明天。'):''))
 }
 if(key==='访问.log')return print('本机访问 '+guest.visits+' 次 · 最近 20 次\n'+guest.dates.join('\n'))
 if(key==='日记/初雪')showLumi('温柔浅笑','那天的字，写在窗户上。')
 if(key==='植物.log')return print(files[key]+'\n浇水次数：'+guest.water+'\n生长：'+guest.growth+'/4')
 if(key==='mail/2027'){
  files[key]=files[key].replace('昨晚的烟花，我们给你留了一份。',festival.has('witness')?'谢谢你陪我们数到零。':'跨年的烟花，我们给你留了一份。')
  discover('firstDay')
 }
 print(files[key])
}

let mode='',page99='',pairs=0
let repairPrompt=false
function stopMode(){
 repairPrompt=false
 if(mode)screens.idle()
 mode='';page99='';box.placeholder='输入命令或 help'
 $('label[for=shell]').textContent=prompt()
}
function enterMode(m){
 mode=m;box.placeholder=m==='vim'?':q! 退出':'输入编号 · exit 返回'
 $('label[for=shell]').textContent=m==='vim'?':':m==='1999'?'bbs@1999:~$':'404 >'
 if(m==='vim')return print('VIM  ·  只读便笺\n\n  今天把门把手藏在了冒号后面。以上。\n                  —— Kestrel\n~\n~\n-- NORMAL --   输入 :q! 离开')
 page99=m==='1999'?'◆ 1999 · 星夜个人主页 ◆\n最佳分辨率 800 × 600\n[1] 留言簿   [2] 友情链接   [3] 下载区':'404 / 失效链接的废墟\n[1] index.htm  [2] guestbook.cgi  [3] last.gif'
 print(page99+'\n输入编号 · 0 目录 · exit 返回')
}
function inMode(s){
 if(repairPrompt){
  repairPrompt=false
  if(/^(y|yes|是|修复)$/i.test(s)){
   guest.repaired=true;saveGuest()
   document.querySelector('.workbench')?.refreshFilm?.()
   return print('last.gif　✓ 已拼合 · 绘图馆 / 同一扇窗\nLumi　原来我们画的是同一扇窗呀。\nKestrel　嗯。只是坐的位置不一样。以上。\nexit 返回')
  }
  if(!['exit','q','cd ..'].includes(s))return print('两张画还在。输入 3 可以重新查看。')
 }
 if(mode==='1999'&&s==='00:00'){
  print('2000/01/01 00:00 · 站长的草稿\n在。\n\n句号从输入框里飞了出去。\n     +  *  +\n   *    。   *\n     +  *  +\n\n今年第一个 bug。再敲一个吧。\n\n00:01 · 在。')
  if(guest.atZero)print('2027/01/01 00:00 · 来自天台的回帖\n匿名　千年虫来了以后，还能在这里见面吗？\nLumi　在。\nKestrel　在。以上。\n系统　guest 也在。\n\n这条回复在路上走了 27 年。','found')
  print('0 目录 · exit 返回')
  return
 }
 if(mode==='vim'){
  if(s!==':q!')return print('E45: 只读。输入 :q! 退出。')
  unlock(':q!');stopMode();return print(secrets[':q!'])
 }
 if(['exit','q','cd ..'].includes(s)){stopMode();return print('连接已断开。欢迎回家。')}
 if(mode==='404'&&s==='3'){
  guest.negative=true;saveGuest()
  document.querySelector('.workbench')?.refreshFilm?.()
  if(guest.repaired)return print('last.gif · 已修复\n绘图馆 → 同一扇窗　·　exit 返回')
  if(guest.windowsSeen===3){
   repairPrompt=true
   return print('last.gif　404 NOT FOUND\n找到 window_l.png 与 window_r.png。\n尝试修复？　Y / N')
  }
  return print('图片丢了，替代文字还在。\n“两个人并排坐在窗前。”\n\n背面有两个文件名：窗左、窗右。\n去绘图馆的双人工坊看看。\n0 目录 · exit 返回')
 }
 const pages=mode==='1999'?['1999/12/31 23:59 · 匿名\n千年虫来了以后，还能在这里见面吗？\n[00:00] · 输入 00:00 找回这一分钟\n2000/01/01 00:01 · 站长\n在。','[ 海边小站 ] 站长已搬家。新地址：cd /sea','雪花屏保.zip  37 KB\n下载完成。解压密码：晚安（模拟下载）']:['快照里只剩一行标题。\nHello, Apple!','最后一条留言：\n如果你也来过，请在终端里输入 37。','图片丢了，替代文字还在。\n“两个人并排坐在窗前。”']
 print(/^[123]$/.test(s)?pages[Number(s)-1]+'\n0 目录 · exit 返回':page99+'\n0 目录 · exit 返回')
}
function knock(){
 const stamp=new Date().toTimeString().slice(0,8)
 print('[ '+stamp+' ] knock','line')
 if(++knocksTTY<2)return
 earn('feather')
 knocksTTY=0
 if(guest.heardDoor){
  guest.heardDoor=false;saveGuest()
  print('FM 03.17　录音背面 / 门内\nLumi　等一下，刚才那声没录进去。\nKestrel　还要拿脑袋敲一次？\nLumi　不用啦。我要录的是这句。\n\n「欢迎回家。」','found')
  return
 }
 if(visiting){visitorFace(15);showLumi('开怀笑','这次是窗户响。');return print('Kestrel：不用开门，它有自己的入口。以上。')}
 if(++pairs%2===0){showLumi('害羞','……你一直在啊。');return print('kestrel@apple:~$ 别欺负她啦。以上。')}
 showLumi('期待','Kestrel？')
 print('咚、咚。\nLumi：Kestrel？')
 reaction=setTimeout(()=>{showLumi('温柔浅笑','……原来是你呀。');print('Lumi：……原来是你呀。嗯，我知道是你。')},1050)
}
function locomotive(){
 unlock('sl')
 const rail=document.createElement('div'),train=document.createElement('pre')
 rail.className='rail';train.textContent=secrets.sl;rail.append(train);log.append(rail);log.scrollTop=log.scrollHeight
 if(!preferences.motion.matches)train.animate([{transform:'translateX(-100%)'},{transform:'translateX('+log.clientWidth+'px)'}],{duration:3100,easing:'linear',fill:'forwards'})
}

const choices={'cat /city/today.log':'城市值班簿','ping lumi':'呼叫 Lumi','git status':'查看改动','git diff':'临时站长的改动','cat ~/明天.txt':'明天的留言',playlog:'游戏机旁的便签',life:"生命游戏",'ping kestrel':'呼叫同桌','call kestrel':'邀请 Kestrel','bye kestrel':'回到窗边','chat':'同桌闲聊','bird':'找红隼','tea 2':'两杯红茶','ls /home/kestrel':'她的目录','cat /home/kestrel/README':'来访指南','hint combo':'组合线索','ls':'看看都有什么','top':'进程','ping 林念':'呼叫林念','fortune':'抽一签','weather':'天气','rain':'下雨','snow':'下雪','早安':'晨光','晚安':'夜深','radio':'城市夜话','whoami':'我是谁','who':'谁在线','sudo':'申请权限','rm 她留下的话.txt':'试着删除','apple':'暗号','ping GPT':'连线','git log':'建站日记','cd /sea':'去海边','ls /home':'住户','cat /home/gpt/README.md':'给访客','cat ~/.bash_history':'共用记录','cat ~/她留下的话.txt':'读留言','knock':'敲一下门','last':'上次登录','sl':'开火车','vim':'便笺','man love':'手册','finger GPT':'个人资料','ssh 1999':'旧主页','make':'编译','404':'废墟','ls -a':'隐藏文件','tree':'目录树','cat README':'读我','mail':'收信','cat ~/mail/Kestrel':'Kestrel','cat ~/mail/GPT':'GPT','cat ~/mail/林念':'林念','neofetch':'系统','water':'浇水','guess':'猜数字','hint':'线索','collection':'收藏图鉴','look':'看看房间','light':'开关台灯','tea':'泡红茶','coffee':'煮咖啡','sleep':'休息','bug':'小虫','eggs':'彩蛋记录','history':'历史','help':'帮助','clear':'清屏','exit':'返回'}
// C5. Only commands in this visit count. Discovery names persist with the other eggs.
const combos=[
 {name:'多出来的一片',steps:['git status','git diff','git blame'],hint:'查状态，看改动，再找找是谁改的。',face:'憋笑',screen:[' + 1',' SNOW'],
  story:'第 121 片雪的签收单上，名字被擦掉了两次。\nKestrel：最后填的是 guest。以上。',line:'那，窗台借我们放一下。'},
 {name:'雨棚下的第二把椅子',steps:['rain','tea'],hint:'下雨的时候，给自己泡杯红茶。',face:'闭眼满足',screen:[' RAIN',' TEA x2'],
  story:'雨棚响了两声。Lumi 把椅子往旁边挪了挪。',line:'坐这边。这里听得最清楚。'},
 {name:'雪夜留灯',steps:['snow','apple','晚安'],hint:'等雪落下，说出暗号，再亲口道一声晚安。',face:'困倦',screen:[' *  *','  1 ON'],
  story:'37 号街的灯，一扇一扇地熄了。\n最后那一扇，停在了亮着的那一格。',line:'你走到路口，我再关。'},
 {name:'临时工号',steps:['bug','feature'],hint:'那只小虫坚持自己是 feature。听它一次。',face:'憋笑',screen:[' ID 404',' HIRED'],
  story:'人事变更  #404  蝴蝶\n岗位：在光标不闪的时候，替它闪一下。',line:'它问，试用期包不包灯泡。'},
 {name:'同桌协议',steps:['草莓塔','辣条'],hint:'先用厕所里的奇观骗走同桌，再拿辣条去哄她。',face:'鼓脸生气',screen:[' DESK 2',' TRUCE?'],
  story:'Kestrel 把零食推过了课桌中线。\nLumi 拿尺子量了量，又推回去一厘米。',line:'先说好，这根没掉地上吧？'},
 {name:'静音的下一首',steps:['radio','蓝色的鲸鱼'],hint:'打开收音机，给深夜电台点一首蓝色的鲸鱼。',face:'期待',screen:[' 03:17',' ~~~ >'],
  story:'03:17  收到一段很长的空白。\n窗外有一道蓝色的影子，游完了整首歌。',line:'刚才那一声，你也听见了吗？'},
 {name:'同一张桌子',steps:['ping lumi','ping kestrel'],hint:'先 ping Lumi，再听她的建议，问问另一位。',face:'害羞',screen:[' L > K','  0 ms'],
  story:'往返时间  0 ms\nKestrel：她刚刚伸手，直接按了我这边的回车。以上。',line:'……这样比较快。'},
 {name:'第三只杯子',steps:['tea','tea','coffee'],hint:'给窗边的两位各泡一杯红茶，再给自己冲杯咖啡。',face:'期待',screen:[' U U u','  +1 '],
  story:'Lumi：咦，桌上什么时候多了一圈杯印？\nKestrel：你每次都把第三杯放在那里。以上。',line:'下次来，还是这个位置。'},
 {name:'雪的频率',steps:['snow','radio'],hint:'下雪的时候，听一听城市夜话。',face:'闭眼满足',screen:[' *  .',' FM37'],
  story:'03:18　电台收到一份点播。\n曲名：雪落在天台上\n播出方式：打开窗。',line:'嘘，刚刚有一片落在天线上。'},
 {name:'未提交的晚安',steps:['git status','apple'],hint:'看看还有什么没提交，再说出晚安的暗号。',face:'温柔浅笑',screen:['  +1','  zZ '],
  story:'明天.txt　+1 行\n+ guest　苹果。\n\nKestrel：这次不用替他留空了。以上。',line:'那我也可以放心说晚安了。'}
]
let trail=[]
function comboHint(){
 const left=combos.filter(c=>!found.has(c.name))
 return left.length?'连续输入命令 · '+pick(left).hint:combos.length+' 段小故事都找到了。'
}
function finishCombo(){
 const c=combos.find(c=>c.steps.every((step,i)=>trail.at(i-c.steps.length)===step))
 if(!c)return
 interrupt()
 if(c.name==='第三只杯子'){secondCup.hidden=false;cups('three')}
 trail=[]
 unlock(c.name)
 clearTimeout(reaction);print('〔'+c.name+'〕\n'+c.story)
 showLumi(c.face,c.line,true,4)
 screens.pair(c.screen)
}
const kestrelReads=all.filter(p=>p.startsWith('/home/kestrel/')&&!p.includes('/.')&&!p.endsWith('/README')).map(catCommand)
for(const cmd of kestrelReads)choices[cmd]='Kestrel'
const lastCommit='git commit -m "最后一次"'
const keys=[...new Set([...Object.keys(secrets),lastCommit,'ping 2027','ping guest','touch grass','cat /dev/null','...','undo','光标之外',...Object.keys(files).map(catCommand),'开花','猜中',...combos.map(c=>c.name)])]
const totalFound=()=>keys.filter(k=>found.has(k)).length
function count(){$('#count').textContent='✦ '+totalFound()+'/'+keys.length}
function print(s,cls=''){let el=document.createElement('div');el.className=cls
if(cls||!d.open)el.textContent=s
else{
 const rows=s.split('\n')
 rows.forEach((row,i)=>{
 const line=document.createElement('span')
 line.className='reply'
 line.style.setProperty('--wait',(30+i*Math.min(68,280/rows.length))+'ms')
 line.textContent=row
 el.append(line)
 })
}
log.append(el);log.scrollTop=log.scrollHeight}
function unlock(k,quiet=false){earn(fromEgg[k]);if(!found.has(k)){found.add(k);count();if(!quiet)print('✦ 新发现  '+k,'found');try{localStorage.appleEggs=JSON.stringify([...found])}catch{}}}
let position=0
function hintScroll(){
 const panel=d.classList.contains('list')?menu:log
 $('#guide').textContent=panel.scrollHeight<=panel.clientHeight+2?'':panel.scrollTop+panel.clientHeight>=panel.scrollHeight-2?'下滑回看':'上滑查看更多'
}
$('#menu').insertAdjacentHTML('beforebegin','<small id="guide"></small>')
menu.onscroll=log.onscroll=hintScroll
new ResizeObserver(hintScroll).observe(d)
let reaction,wrongCommand=false
function sceneReply(k){
 const [,,output,gap]=responses[k]
 const reduced=preferences.motion.matches
 if(Object.hasOwn(secrets,k))unlock(k)
 const friendly=k==='whoami'&&postOffice.friend()
 if(friendly&&!reduced){
  print(output);const cursor=document.createElement('span');cursor.textContent=' ▌';setTimeout(()=>cursor.remove(),1240);log.lastElementChild.append(cursor)
  cursor.animate([{opacity:1},{opacity:0}],{duration:560,iterations:2,easing:'steps(2)'})
  reaction=setTimeout(()=>{cursor.remove();print('Lumi　是我们的朋友呀。');reaction=setTimeout(()=>print('Kestrel　同意。以上。'),1250)},1250)
  return
 }
 print(friendly?output+'\nLumi　是我们的朋友呀。\nKestrel　同意。以上。':typeof output==='function'?output():output)
 log.lastElementChild.classList.toggle('processes',k==='top')
 const rows=log.lastElementChild.children
 for(let i=0;i<rows.length;i++)rows[i].style.setProperty('--wait',i*gap+'ms')
 const finish=()=>{
   react(k)

 }
 if(reduced)finish()
 else reaction=setTimeout(finish,(rows.length-1)*gap+300)
}
function list(v){
 if(v)dismiss()
 if(v){
   listening=null;syncJanuaryMenu()
   knocksTTY=0
   refreshUnread()
   clearTimeout(reaction)
 }

 if(!v&&d.classList.contains('list')&&d.open)position=menu.scrollTop
 if(v&&document.activeElement===box)box.blur()
 requestAnimationFrame(()=>{if(v&&d.classList.contains('list'))menu.scrollTop=position;hintScroll()})

 if(d.open&&v!==d.classList.contains('list')&&!preferences.motion.matches){
   const panel=v?menu:log
   panel.animate([{opacity:.35},{opacity:1}],{duration:140,easing:'ease-out'})
 }
 clearTimeout(pending);if(v)$('#tty header span').textContent=prompt().slice(0,-1);d.classList.toggle('list',v);if(v&&d.open)menu.scrollTop=position;$('#menu').textContent=v?'记录':'命令'}
let pending,opening
function closeTTY(){
 dismiss();composing=false
 interrupt();previous='';streak=0;touchUntil=0;plays.clear()
 clearTimeout(darkTimer);lampFade?.cancel()
 quietRuns=lastCommits=0
 listening=null;misses=calls=0
 trail=[]
 clearTimeout(reaction)
 if(!d.open||d.classList.contains('closing'))return
 clearTimeout(pending)
 portraits.cancel($('#portrait'));endVisit();stopMode();table.clear();outlook.clear();stage.reset();d.classList.add('closing')
 const finish=()=>{stage.reset();d.close();d.classList.remove('closing')}
 if(opening)opening.reverse(finish)
 else sweep(d,true,finish)
}
function back(){if(mode){stopMode();print("已回到共享终端。");return}if(d.classList.contains('list')){position=menu.scrollTop;closeTTY()}else list(true)}
d.addEventListener('cancel',e=>{e.preventDefault();back()})
d.addEventListener('close',()=>{listening=null;clearTimeout(reaction);clearTimeout(pending)})
let petFaceAt=-Infinity,petVoiceAt=-Infinity
let listening=null,exposed=false,misses=0,calls=0,lastTap='',tapAt=0,taps=0
function hearGuest(){
 if(listening===null||!d.open||document.hidden)return false
 const ms=Math.round(performance.now()-listening)
 listening=null
 unlock('ping guest')
 print('Reply from guest: time='+ms+'ms')
 showLumi('开怀笑','收到啦。')
 if(visiting)visitorFace(10)
 return true
}
d.addEventListener('keydown',e=>{
 if(composing||e.isComposing||e.keyCode===229)return
 if(!e.repeat&&!['Shift','Control','Alt','Meta','Escape'].includes(e.key)){
  if(hearGuest()&&e.key==='Enter'&&!box.value&&e.target===box)e.preventDefault()
 }
},true)
box.addEventListener('input',hearGuest)
scene.addEventListener('click',e=>{
 if(hearGuest()||mode||d.classList.contains('closing'))return
 if(scene.dataset.dark&&e.target.id==='portrait')return
 const id=e.target.id
 if(id!=='portrait'&&id!=='visitor')return
 const now=performance.now()
 const pet=id==='portrait'
 const animate=pet&&now-petFaceAt>=350
 const voice=pet&&now-petVoiceAt>=100
 if(pet&&!animate&&!voice)return
 taps=id===lastTap&&now-tapAt<2800?taps+1:1
 lastTap=id;tapAt=now
 clearTimeout(reaction)
 touchUntil=now+1000
 if(pet){
  beat++;clearTimeout(replyTimer)
  if(animate){
   petFaceAt=now
   showLumi('被摸头','',true,3,'',true)
  }
  if(voice){
   petVoiceAt=now
   const line=taps<3?'嗯？':'再摸就要睡着了。'
   chatter.stop(d)
   caption(line)
   chatter.speak(d,$('#asideText'),0,line,{petting:true,mood:'被摸头'})
  }
  if(visiting&&taps===3)visitorFace(15)
 }else if(visiting){
  interrupt()
  if(!exposed&&hist.at(-1)?.toLowerCase()==='who'&&!d.classList.contains('list')){
   exposed=true;visitorFace(4)
   print('Kestrel　隐身 → 已被发现\nKestrel：请求撤销本次发现。以上。\n试试 undo')
  }else{
   visitorFace(taps<3?8:5)
   showLumi('憋笑',taps<3?'Kestrel：在。以上。':'Kestrel：请暂停点名。以上。')
  }
 }
})
let quietRuns=0,lastCommits=0
function guestLine(k,arg){
 if(k==='ping 2027'){
  unlock(k)
  const arrived=Date.now()>=festival.epoch
  showLumi(arrived?'开怀笑':'期待',arrived?'这次，她回得好快。':'再等等，她还在路上。')
  print(arrived?'PING 2027\nReply from 2027  TTL=365\nKestrel　连接成功。以上。':'PING 2027\nRequest timed out.\nLumi　再等等，她还在路上。')
  return true
 }
 if(/^git\s+commit\s+-m\s+(?:"最后一次"|'最后一次'|“最后一次”|最后一次)$/.test(k)){
  unlock(lastCommit)
  const n=++lastCommits
  showLumi(n===1?'憋笑':'开怀笑',n===1?'这次真的？':'要不，先别关编辑器？')
  if(visiting)visitorFace(n===1?6:n===2?4:11)
  print('[main · 模拟提交] 最后一次\nwarning: 提交说明重复。\nKestrel　'+(n===1?'这是第几次了？':n===2?'从你打开终端起，我已经数到第二次了。以上。':'本次会话已记录 '+n+' 次「最后一次」。以上。'))
  return true
 }
 if(k==='cup'||k==='cup red'){
  const red=k==='cup red'
  if(red&&secondCup.hidden){print('这里还没有红杯子。');return true}
  const drink=({tea:'红茶',coffee:'咖啡',water:'热水'})[scene.dataset.drink]
  const cool=Date.now()-Number(scene.dataset.poured||Date.now())>180000
  showLumi(cool?'疑惑':'闭眼满足',cool?'要不要再泡一杯？':'还有一点点热气。')
  print((red?'红杯子':'杯子')+'里的'+drink+(cool?'已经凉了。':'还温着。')+(secondCup.hidden?'  tea · coffee':scene.dataset.cups==='three'?'  三只杯子都在。':'  桌边还有一圈杯印。'))
  if(red&&visiting){visitorFace(10);print('Kestrel　这只我认得。以上。')}
  return true
 }
 if(k==='tea 3'){
  if(scene.dataset.cups!=='three'&&(!visiting||secondCup.hidden)){print('先邀请 Kestrel，再用 tea 2 泡两杯茶。');return true}
  if(scene.dataset.cups==='three'){showLumi('温柔浅笑','给你留着呢。');print('guest 的杯子还在原来的位置。');return true}
  thirdCup();unlock('第三只杯子')
  print('Lumi　啊，等一下。\nKestrel　这次终于记得了。以上。')
  return true
 }

 if(k==='ping guest'){
  showLumi('期待','这次换我来。');if(visiting)visitorFace(4)
  print('PING guest …  按键或轻点房间回应。')
  listening=performance.now()
  return true
 }
 if(k==='ping lumi'&&calls>1){
  if(visiting&&calls===4){
   perform(k,['憋笑','',11,'连接正常。用户好像在丢包。'])
  }else showLumi(calls===2?'温柔浅笑':calls===3?'疑惑':'憋笑','')
  print(['','', 'Lumi：我还在。','Lumi：你那边收不到吗？'][calls]||'64 bytes from Lumi: time=0ms')
  return true
 }
 if(k==='undo'){
  if(exposed&&visiting){
   exposed=false;visitorFace(10);unlock('undo')
   print('Kestrel　已被发现 → 隐身\nKestrel：谢谢配合。以上。')
  }else print('没有可以撤销的发现。试试叫 Kestrel 来，输入 who，再点她一下。')
  return true
 }
 if(k==='ps'){
  react('ps')
  print('PID  TASK\n 01  Lumi      等待回车\n 02  Kestrel   '+(visiting?(exposed?'申请隐身':'借用右座'):'远程在线')+'\n 37  guest     查看进程\n\n输入 top 查看负载。')
  return true
 }
 if(k==='echo'||k.startsWith('echo ')){
  print(arg)
  if(moments.has(k)){react(k);return true}
  if(!arg||/^(苹果|晚安|lumi|在吗[？?]?|=v=)$/i.test(arg)){
   showLumi(arg?'温柔浅笑':'疑惑',!arg?'回声也要有声音呀。':/苹果|晚安/.test(arg)?'苹果。':arg==='=v='?'=v=':'我在。')
  }
  return true
 }
 if(k==='cat /dev/null'||k==='...'){
  unlock(k,k==='cat /dev/null')
  if(k==='cat /dev/null'&&++quietRuns===3){
   quietRuns=0
   showLumi('疑惑','……你在等我说话吗？')
   print('Lumi　……你在等我说话吗？')
   return true
  }
  showLumi('平常','',false)
  const quiet=()=>showLumi('闭眼满足',k==='...'?'……':'',true,2)
  if(preferences.motion.matches)quiet()
  else reaction=setTimeout(quiet,1350)
  return true
 }
 if(k==='touch grass'){
  if(!preferences.motion.matches)$('#plant').animate([{transform:'translateX(0)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],{duration:260,easing:'steps(2)'})
  unlock(k);showLumi('憋笑','手指往左挪一点。')
  print(guest.growth===4?'指尖沾到了一点苹果花粉。':'盆栽轻轻晃了一下。试试 water。')
  return true
 }
 return false
}
function run(s){
 cue(s.trim()&&s.trim().toLowerCase()!=="knock"?"send":"knock")
 const previous=log.lastElementChild
 execute(s)
 const first=previous?.nextElementSibling||(!previous&&log.firstElementChild)
 if(first&&d.open&&!d.classList.contains('list')){
  // Clamp to the bottom for short replies, keep the prompt visible for long ones.
  log.scrollTop+=first.getBoundingClientRect().top-log.getBoundingClientRect().top-12
 }
}
function execute(s){
 dismiss();draft=null;idx=hist.length
 interrupt()
 const next=mode?'':s.trim().toLowerCase()
 streak=next===previous?streak+1:1;previous=next
 listening=null;misses=wrongCommand?misses:0
 if(wrongCommand){wrongCommand=false;$('#asideText').textContent='';showLumi('平常','',false,0)}
 januaryMail()
clearTimeout(reaction)

clearTimeout(pending)
for(const a of log.getAnimations({subtree:true}))a.finish()

table.wake();s=s.trim();list(false);box.value=''
if(mode||s.toLowerCase()!=='cat /dev/null')quietRuns=0
if(mode){trail=[];print($('label[for=shell]').textContent+' '+s,'line');return inMode(s)}
if(!s){calls=0;trail=[];screens.idle();table.command('knock');react('knock');return knock()}
if(next!=='knock')knocksTTY=0
$('#tty header span').textContent='guest@apple:~/'+s.split(/\s/)[0]
hist.push(s);idx=hist.length;print(prompt()+' '+s,'line')
// Match verbs case-insensitively. Keep the original arguments for paths and echo.
const [verb,...args]=s.split(/\s+/),cmd=verb.toLowerCase(),arg=args.join(' ')
const command=cmd+s.slice(verb.length)
let k=next
calls=k==='ping lumi'?calls+1:0
if(k==='goodnight')k='晚安'
if(k.replace(/\s/g,'')==='↑↑↓↓←→←→ba')k='↑↑↓↓←→←→ba'

if(groups[activeGroup].includes(command))for(let b of menu.children)b.classList.toggle('sel',b.dataset.cmd===command)
if(k==='晚安'||k==='apple')postOffice.night()
if(['board','desktop.old','make rest'].includes(k)){
 const fn=k==='board'?postOffice.board:k==='desktop.old'?postOffice.desk:postOffice.work
 d.addEventListener('close',fn,{once:true});closeTTY();return
}
if(k==='晚安'&&new Date().getHours()<5)earn('moon')
trail=[...trail.slice(-2),k==='外面在下雨'?'rain':k]
screens.command(k)
outlook.command(k)
table.command(k)
if(/^memory kestrel( reset( yes)?)?$/.test(k))return print(rps.memory(k))
if(k==="life"){print("涌现 · LIFE");return lifeLab.open()}
if(guess&&/^\d+$/.test(s)&&+s>=1&&+s<=37){if(+s===guess){showLumi('开怀笑','猜中了！');unlock('猜中');guess=0;return print('猜中了！苹果归你。')}showLumi('憋笑','再猜一次？');return print(+s<guess?'小了 ↑':'大了 ↓')}
if(guestLine(k,arg)||visitCommand(k))return
if(!arg&&['git','call','bye','memory','touch','finger','ssh','man'].includes(k)){
 const options=groups['全部'].filter(c=>c.startsWith(k+' '))
 return print('试试　'+options.join('　·　'))
}
if(k==='credit replay'&&guest.coin){
 const script=coinStory()
 let last=''
 function frame(){
  if(!d.open||!script.length)return
  const [ms,title,i,words]=script.shift()
  if(title!==last){print(title,'found');last=title}
  if(words)print((i?'Kestrel':'Lumi')+'　'+arcTalk.voice(i,words))
  if(script.length)pending=setTimeout(frame,ms)
  else print('▷ END   CREDIT 00')
 }
 return frame()
}
if(k==='credit'){
 unlock(k)
 return print(guest.coin?'掌机 / CREDIT 00\nKestrel   +1  修改变量\nLumi      −1  启动游戏\n审计状态      已忽略\n◎ '+(guest.coinSent?'纸桥 · 已送达':'等待纸桥小车返程')+'\n▷ credit replay':secrets.credit)
}
if(k==='git diff poem'){
 showLumi('鼓脸生气','那是我换气的地方！')
 print('文学馆 / 排版测试稿','line')
 print('− 已清理多余空行。\n+ 已恢复。呼吸算正文。以上。','found')
 return print('文学馆 → 06 我的同桌 → 拆开投稿附言')
}
if(k==='git diff'){
 react(k)
 print('另一份修改记录 → git diff poem　·　追溯 → git blame','line')
 print('窗边 / 今晚.txt','line')
 print('− 城市每分钟落下 120 片雪。\n+ 城市每分钟落下 121 片雪。','found')
 print('Lumi　只多一片也不行吗？\nKestrel　可以。我把它的落点改了。以上。\n\n  + 落点：guest 的窗台')
 return finishCombo()
}
if(k==='sl')return locomotive()
if(k==='vim'||k==='404'){if(k==='vim')react(k);unlock(k);print(secrets[k]);return enterMode(k)}
if(k==='sea'||/^cd\s+\/sea\/?$/.test(k)){
 box.blur();unlock('sea');print(secrets.sea);visitCoast(outlook.backFromSea);return
}
if(Object.hasOwn(responses,k)&&responses[k][2]&&!(k==="ls"&&cwd)){sceneReply(k);return finishCombo()}
react(k)
 if(Object.hasOwn(secrets,k)){
  unlock(k)
  const signed=found.has('未提交的晚安')
  if(k==='git show'&&signed)print('提交 0037　把明天留空。\n\n工作区 · 明天.txt\n+ guest　苹果。\nLumi　这行字我认得。')
  else if(k==='git status'&&signed)print('分支 main\n未跟踪的文件：明天.txt\n末行多了两个字。试试 git show')
  else print(secrets[k])
 if(k==='radio'&&owned.has('feather')){
  if(!owned.has('melon'))print('FM 03.17　羽毛底下压着半张节目单。\n缺的那一半，夹在文学馆《第二声》的末尾。')
  else{
   guest.heardDoor=true;saveGuest()
   print('FM 03.17　失物招领 / 一段门外的录音\n咚。沙沙，沙沙。\n「西瓜要掉了。」\n咚。\n\n播音员　带子还在转。背面写着 knock × 2。')
  }
 }
 return finishCombo()}
switch(cmd){

case 'light':return print(table.light())
case 'look':return print(table.look())
case 'sleep':return print(table.sleep())
case 'help':{
 const names=Object.keys(groups).filter(n=>n!=='全部')
 const name=({'窗边':'房间','文件':'档案'})[arg]||arg
 if(names.includes(name))return print('〔'+name+'〕\n'+groups[name].map(c=>c+'　·　'+choices[c]).join('\n'))
 if(name==='全部')return print(names.map(n=>'〔'+n+'〕 '+groups[n].join(' · ')).join('\n'))
 const entry=groups['全部'].find(c=>c.toLowerCase()===name.toLowerCase())
 if(entry)return print(entry+'　·　'+choices[entry])
 return print('点选菜单直接执行，点候选只填入。\n↑ ↓ 翻历史、找回草稿 · Tab 补全或轮换 · Esc 收起或返回\n'+names.map(n=>'help '+n+'　'+groups[n].slice(0,3).join(' · ')).join('\n')+'\nhelp 全部 · 展开目录　hint combo · 组合线索\ncd 目录 / cat 文件 / echo 留言　试试输入角色名或颜文字。')
}
case 'clear':log.replaceChildren();return
case 'exit':return closeTTY()

case 'date':{
 const now=Date.now(),seconds=Math.floor((now-festival.epoch)/1000)
 print(new Date(now).toLocaleString())
 if(seconds>=0&&seconds<86400&&festival.once('date')){
  print('距离去年，已经过去了 '+seconds+' 秒。')
  const row=log.lastElementChild
  pending=setTimeout(()=>{
   if(d.open&&!document.hidden&&row===log.lastElementChild&&row?.isConnected)print('Kestrel　纠正。'+Math.floor((Date.now()-festival.epoch)/1000)+' 秒。以上。')
  },1050)
 }
 return
}
case 'uptime':return print('在线 '+Math.floor((Date.now()-start)/1000)+' 秒')

case 'history':return print(hist.map((x,i)=>i+1+'  '+x).join('\n'))
case 'who':return print('USER       STATUS\n第一本     正在施工\nGPT        正在思考\nLumi       在线\nKestrel    隐身\nguest      就在这里')
case 'last':return print(loginText+'\n本机累计访问 '+guest.visits+' 次。')
case 'knock':return knock()
case 'pwd':return print(absolute(cwd))
case 'cd':{
 const p=path(arg||'~')
 if(!dirsTTY.has(p))return print('目录不存在。输入 tree /home 查看目录。')
 cwd=p===root?'':p
 $('label[for=shell]').textContent=prompt()
 return print(p)
}
case 'ls':{
 const p=path(args.find(x=>!x.startsWith('-'))||'')
 if(!dirsTTY.has(p))return print('没有这个目录')
 return print(childrenOf(p,arg.includes('-a')).map(f=>f.split('/').pop()+(dirsTTY.has(f)?'/':'')).join('  '))
}
case 'tree':{
 const p=path(arg||'/home')
 return print(dirsTTY.has(p)?p+'\n'+treeOf(p):'没有这个目录')
}
case 'cat':return arg?readFile(arg):print('用法　cat 文件名　例如 cat ~/README')
case 'mail':return print('信箱 · '+unread()+' 封未读\n'+letters.map(n=>(guest.read.includes(n)?'· ':'✦ ')+'cat ~/mail/'+n).join('\n'))
case 'man':if(arg==='love')return print('LOVE(1)     用户手册\n\n名称   love — 留一盏灯\n用法   love [某人] [--慢慢来]\n选项   --listen    先听完\n       --force     不支持\n返回值 不保证相等。\n参见   man apple · knock · 晚安');return print('试试 man apple、man love、finger GPT 或 ssh 1999。')
case 'finger':if(arg.toLowerCase()==='gpt')return print('Login: gpt     Name: GPT\nDirectory: /home/gpt\nPlan: 给第一本留一条通往海边的路。\ncat /home/gpt/README.md');return print('试试 man apple、man love、finger GPT 或 ssh 1999。')
case 'ssh':if(arg==='1999')return enterMode('1999');return print('试试 man apple、man love、finger GPT 或 ssh 1999。')
case 'make':return print('make rest · 去施工现场看看\n$ make  [模拟构建]\nCC   第一本文稿\nLINK 海岸 → 城市\n'+(Math.random()<.35?'warning: 有一颗星越过了窗口边界。\n':'')+'OK   Hello, Apple!  ·  0 errors')
case 'water':guest.water++;guest.growth=Math.min(4,guest.growth+1);saveGuest();grow(guest.growth);if(guest.growth===4)unlock('开花');return print(['·  种子醒了','╰┬╯ 发芽了','♧  长出叶子','✿  苹果花开了'][guest.growth-1])
case 'neofetch':return neofetch()
case 'ping':return print(arg?'城市内网未找到目标。试试 ping lumi。':'用法　ping 名字　例如 ping lumi')
case 'guess':guess=1+Math.floor(Math.random()*37);return print('猜一个 1～37 的整数，直接输入数字。')
case 'playlog':return print(arcHome.log())
case 'collection':return album()
case 'eggs':print('组合彩蛋  '+combos.filter(c=>found.has(c.name)).length+'/'+combos.length+'  ·  hint combo 查看线索','found');return print([...found].join('  ·  ')||'还没有发现。输入 hint 获取线索。')
case 'hint':{if(arg==='combo')return print(comboHint());let left=keys.filter(x=>!found.has(x));let h=pick(left);if(h==='cat /home/gpt/.空行.txt')return print('试试 ls -a /home/gpt。');if(h==='cat /dev/null')return print('试试 cat /dev/null。给沉默三次机会。');if(h===lastCommit)return print('试试 git commit -m "最后一次"。这次真的。');if(h==='ping 2027')return print('ping 后面也可以跟上四位数的年份。试试 2027。');if(h==='光标之外')return print('用 light 熄灯，等一会儿，再碰两下那枚绿色光标。');if(h==='undo')return print('请 Kestrel 来，输入 who，点一下隐身的她，再试试 undo。');if(combos.some(c=>c.name===h))return print(comboHint());return print(!h?'全收集达成！':h==='开花'?'多浇几次水。':h==='猜中'?'试试 guess':'试试输入  '+h)}
default:wrongCommand=true;showLumi(++misses<3?'疑惑':'憋笑',misses===1?'在找哪条路呀？':misses===2?'要不要试试 Tab 补全？':'把地图借给你。输入 help。');return print(correction(s)||'命令未找到。输入 help 或 hint。')
}}
Object.assign(choices,{cup:'看看杯子','ping guest':'反向呼叫','touch grass':'摸摸草','ps':'看看谁在忙','ls /home/guest':'你的目录','echo 苹果':'试试回声',board:'街角公告栏','desktop.old':'旧桌面回放','make rest':'施工现场','pwd':'当前目录','date':'城市时间','uptime':'本次在线','git blame':'谁改的雪','git show':'最后一次提交','ping kestrel':'远程呼叫','call kestrel':'请她来坐坐','apple':'说暗号','晚安':'道晚安','sleep':'屏幕休眠','shutdown':'熄屏','memory kestrel':'猜拳档案','cat ~/README':'读我','cat ~/明天.txt':'明天的留言'})
Object.assign(choices,{
 'ping GPT':'呼叫 GPT','ping kestrel':'呼叫 Kestrel','ping guest':'请她们呼叫你',
 'call kestrel':'请 Kestrel 来坐坐','bye kestrel':'送她回窗边','who':'查看在线成员',
 'chat':'听同桌闲聊','tea 2':'和同桌喝茶','bird':'看看头顶的小鸟','finger GPT':'查看 GPT 资料',
 'ls':'列出当前位置','ls -a':'包括隐藏文件','cd ~':'回到自己的目录','ls /home':'查看住户',
 'cat ~/README':'访客指南','cat ~/mail/Kestrel':'读 Kestrel 的信','cat ~/mail/GPT':'读 GPT 的信',
 'cat ~/mail/林念':'读林念的信','cat ~/.bash_history':'共用命令记录','rm 她留下的话.txt':'尝试删除只读留言',
 'git diff':'查看雪的改动','git show':'查看最后的提交','git log':'翻建站日记','git blame':'追溯那片雪',
 'shutdown':'试着关机','exit':'退出终端','history':'本次命令记录','neofetch':'查看系统信息',
 'cat /home/kestrel/观察记录.log':'观察记录','cat /home/kestrel/辣条库存.csv':'辣条出入库',
 'cat /home/kestrel/红隼/值班表':'红隼值班表','cat /home/kestrel/未发送的消息/同桌.txt':'未发送的消息',
 'cat /home/kestrel/聊天记录':'同桌聊天记录'
})
const groups={
 '常用':['help','ls','mail','fortune','weather','git log','collection','eggs','hint','clear'],
 '房间':['look','light','cup','knock','tea','coffee','water','rain','snow','radio','早安','晚安','apple','sleep'],
 '朋友':['call kestrel','chat','tea 2','bird','bye kestrel','who','whoami','ping lumi','ping kestrel','ping GPT','ping guest','ping 林念','echo 苹果','finger GPT','memory kestrel'],
 '档案':['pwd','cd ~','ls /home','ls /home/guest','ls -a','tree','cat ~/README','cat ~/mail/Kestrel','cat ~/mail/GPT','cat ~/mail/林念','cat /city/today.log','cat ~/她留下的话.txt','cat ~/明天.txt','cat /home/gpt/README.md','cat ~/.bash_history','ls /home/kestrel','cat /home/kestrel/README',...kestrelReads,'rm 她留下的话.txt'],
 '探索':['board','playlog','guess','life','touch grass','cd /sea','desktop.old','make rest','ssh 1999','404','sl','bug','man love','hint combo'],
 '系统':['ps','neofetch','date','uptime','top','last','history','git status','git diff','git blame','git show','sudo','vim','make','shutdown','exit']
}
groups['全部']=[...new Set(Object.values(groups).flat())]
const filters=$('#filters'),savedGroups=new Map()
let activeGroup=''
function selectGroup(name){
 clearTimeout(pending)
 if(activeGroup===name)return
 if(activeGroup)savedGroups.set(activeGroup,{pos:menu.scrollTop,cmd:Array.from(menu.children).find(b=>b.classList.contains('sel'))?.dataset.cmd})
 activeGroup=name
 for(const tab of filters.children)tab.setAttribute('aria-pressed',String(tab.textContent===name))
 const saved=savedGroups.get(name)
 menu.replaceChildren()
 for(const cmd of groups[name])menu.append(commandButton(cmd))
const selected=Array.from(menu.children).find(b=>b.dataset.cmd===saved?.cmd)||menu.firstChild
 selected.classList.add('sel')
 position=saved?.pos||0
 menu.scrollTop=position
 hintScroll()
}
function commandButton(cmd){
 const desc=choices[cmd]
let b=document.createElement('button');b.dataset.cmd=cmd;const code=document.createElement('code');code.textContent=cmd;b.append(code);let sub=document.createElement('span');sub.textContent=desc;b.append(sub);b.onclick=()=>{
 clearTimeout(pending)
 for(const other of menu.children)other.classList.toggle('sel',other===b)
 b.classList.remove('flash')
 void b.offsetWidth
 b.classList.add('flash')
 if(!preferences.motion.matches){
 pending=setTimeout(()=>run(cmd),90)
 }else{run(cmd);}
}
 return b
}
for(const name of Object.keys(groups)){
 const tab=document.createElement('button')
 tab.textContent=name
 tab.onclick=()=>selectGroup(name)
 filters.append(tab)
}
function syncJanuaryMenu(){
 const cmd='cat ~/mail/2027'
 if(Date.now()<festival.epoch||groups['档案'].includes(cmd))return
 januaryMail()
 if(!keys.includes(cmd)){keys.push(cmd);count()}
 choices[cmd]='新年联名信'
 for(const name of ['档案','全部'])groups[name].unshift(cmd)
 refreshUnread()
 if(activeGroup==='档案'||activeGroup==='全部'){
  // Keep existing nodes, focus and any click that is still flashing.
  const top=menu.scrollTop,height=menu.scrollHeight
  menu.prepend(commandButton(cmd))
  if(top>0)menu.scrollTop=top+menu.scrollHeight-height
  hintScroll()
 }
}
syncJanuaryMenu()
selectGroup('常用')
$('#menu').onclick=()=>{stopMode();list(!d.classList.contains('list'))}
$('#count').onclick=()=>{stopMode();run('eggs')}
$('#quit').onclick=back
const strip=document.createElement('div')
strip.id='ttyPicks';strip.hidden=true
strip.setAttribute('role','group');strip.setAttribute('aria-label','命令候选，点选填入')
box.form.append(strip)
box.setAttribute('aria-controls',strip.id)
let composing=false,draft=null,cycle=null
function dismiss(){
 cycle=null
 strip.hidden=true
 strip.replaceChildren()
}
function matchesFor(raw){
 const text=raw.trimStart()
 if(!text||mode||composing)return []
 const starts=(s,t)=>s.toLowerCase().startsWith(t.toLowerCase())
 const m=/^(cat|cd|ls|tree)\s+(-a\s+)?(.*)$/.exec(text)
 if(m){
  const [,op,opt='',part]=m
  const base=part.slice(0,part.lastIndexOf('/')+1),leaf=part.slice(base.length)
  const prefix=op+' '+opt
  const list=childrenOf(path(base),leaf.startsWith('.')).filter(p=>{
   if(!starts(p.split('/').pop(),leaf))return false
   if(op==='cd'||op==='tree')return dirsTTY.has(p)
   return true
  }).map(p=>prefix+base+p.split('/').pop()+(dirsTTY.has(p)?'/':''))
  if(part==='~')return [prefix+'~/']
  if(op==='cd'&&starts('/sea',part))list.push('cd /sea')
  if(!base){
   if(op==='ls'&&!opt&&starts('-a',part))list.push('ls -a')
   if(!part)list.push(prefix+'~/',prefix+'/')
  }
  return list
 }
 const pool=text.startsWith('help ')?Object.keys(groups).map(n=>'help '+n).concat(groups['全部'].map(c=>'help '+c)):groups['全部']
 return pool.filter(s=>starts(s,text)&&s!==text)
}
function fill(value){
 box.value=value
 box.setSelectionRange(value.length,value.length)
 screens.input(value)
}
function showPicks(items,selected=-1){
 strip.replaceChildren()
 strip.hidden=!items.length
 if(!items.length)return
 const typed=box.value.trimStart()
 const prefix=items.every(s=>s.startsWith(typed+' '))?typed+' ':typed.match(/^(?:\S+\s+)(?:-a\s+)?(?:\S*\/)?/)?.[0]||''
 for(const [i,value] of items.entries()){
  const b=document.createElement('button')
  b.type='button';b.textContent=value.startsWith(prefix)?value.slice(prefix.length)||value:value
  b.setAttribute('aria-label',value);b.classList.toggle('current',i===selected)
  b.onmousedown=e=>e.preventDefault()
  b.onclick=()=>{
   dismiss();box.focus({preventScroll:true});fill(value)
   if(value.endsWith('/'))showPicks(matchesFor(value))
  }
  strip.append(b)
 }
 const b=strip.children[selected]
 strip.scrollLeft=b?Math.max(0,b.offsetLeft-strip.clientWidth/2+b.offsetWidth/2):0
}
function suggest(){
 dismiss()
 if(document.activeElement!==box||box.selectionStart!==box.value.length||box.value.trim().length<2)return
 showPicks(matchesFor(box.value))
}
function complete(){
 if(mode||!box.value||box.selectionStart!==box.value.length)return false
 if(cycle&&cycle.value===box.value){
  if(cycle.index===cycle.items.length-1){dismiss();return false}
  cycle.index++
  cycle.value=cycle.items[cycle.index]
  fill(cycle.value);showPicks(cycle.items,cycle.index);return true
 }
 const items=matchesFor(box.value)
 if(!items.length||items.length===1&&items[0]===box.value)return false
 let common=items[0]
 while(common&&!items.every(s=>s.startsWith(common)))common=common.slice(0,-1)
 if(items.length===1){
  dismiss();fill(common)
  if(common.endsWith('/'))showPicks(matchesFor(common))
 }else{
  if(common.length>box.value.trimStart().length)fill(common)
  else cycle={items,index:-1,value:box.value}
  showPicks(items)
 }
 return true
}
function browseHistory(step){
 if(idx===hist.length){
  if(step>0||!hist.length)return
  draft=[box.value,box.selectionStart,box.selectionEnd]
 }
 idx=Math.max(0,Math.min(hist.length,idx+step))
 dismiss()
 if(idx<hist.length)fill(hist[idx])
 else if(draft){fill(draft[0]);box.setSelectionRange(draft[1],draft[2]);draft=null}
}
function correction(s){
 const input=s.toLowerCase()
 if(input.length<3||input.length>48)return ''
 const close=groups['全部'].filter(cmd=>{
  const v=cmd.toLowerCase()
  if(v===input||Math.abs(v.length-input.length)>1)return false
  let i=0
  while(v[i]===input[i])i++
  const a=v.slice(i),b=input.slice(i)
  return a.slice(1)===b||b.slice(1)===a||a.slice(1)===b.slice(1)||
   (a.length>1&&a[0]===b[1]&&a[1]===b[0]&&a.slice(2)===b.slice(2))
 })
 return close.length===1?'你想输入 '+close[0]+' 吗？':''
}
box.addEventListener('compositionstart',()=>{composing=true;dismiss()})
box.addEventListener('compositionend',()=>{composing=false;suggest()})
box.addEventListener('click',suggest)
box.form.addEventListener('focusout',e=>{
 if(e.relatedTarget&&!box.form.contains(e.relatedTarget))dismiss()
})
d.addEventListener('pointerdown',e=>{if(!box.form.contains(e.target))dismiss()},true)
box.form.onsubmit=e=>{e.preventDefault();if(!composing)run(box.value)}
box.addEventListener('input',()=>{
 if(composing)return
 table.wake();idx=hist.length;draft=null
 if(!mode)screens.input(box.value)
 suggest()
})
box.onfocus=box.oninput=()=>{if(d.classList.contains('list'))list(false)}
d.onkeydown=e=>{e.stopPropagation()
if(d.classList.contains('list')&&e.target!==box&&['ArrowLeft','ArrowRight'].includes(e.key)){
 e.preventDefault()
 const names=Object.keys(groups)
 const i=(names.indexOf(activeGroup)+(e.key==='ArrowRight'?1:-1)+names.length)%names.length
 selectGroup(names[i]);filters.children[i].focus();return
}
if(d.classList.contains('list')&&e.target!==box&&(['ArrowUp','ArrowDown'].includes(e.key)||e.key==='Enter'&&!e.target.closest('button'))){
 e.preventDefault()
 const b=menu.querySelector('.sel')||menu.firstChild
 if(e.key==='Enter')return b.click()
 const target=(e.key==='ArrowDown'?b.nextElementSibling:b.previousElementSibling)||b
 b.classList.remove('sel');target.classList.add('sel');target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});return
}
if(d.classList.contains('closing')){e.preventDefault();return}
if(e.target!==box||composing||e.isComposing||e.keyCode===229)return
if(e.key==='Escape'&&!strip.hidden){e.preventDefault();dismiss();return}
if(!mode&&['ArrowUp','ArrowDown'].includes(e.key)){
 table.wake();e.preventDefault();browseHistory(e.key==='ArrowUp'?-1:1);return
}
if(e.key==='Tab'&&!e.shiftKey&&complete()){e.preventDefault();return}
if(['ArrowLeft','ArrowRight','Home','End','Tab'].includes(e.key))dismiss()
if(e.ctrlKey&&e.key==='l'&&!mode){e.preventDefault();run('clear')}}
let loggedYear=false
function yearLog(){
 if(!d.open||loggedYear||!owned.has('yearSecond')&&midnight.clock().elapsed<0)return
 loggedYear=true
 print('[23:59:59] Saving year 2026...\n[00:00:00] Welcome to 2027.\n[00:00:01] 3 users online.','found')
}
window.addEventListener('apple:midnight',e=>{
 if(e.detail){guest.atZero=true;saveGuest()}
 discover('yearSecond',true);yearLog()
})
setInterval(()=>{if(d.open){syncJanuaryMenu();yearLog()}},1000)
function openTTY(s){portraits.warmPets();warmLamp();januaryMail();showLumi('平常','',false,0);list(!s);tick();d.showModal();lampState();screens.idle();d.focus();login();yearLog();if(Date.now()>=festival.epoch&&Date.now()<+new Date(festival.episode.year,0,2)&&festival.once('hello'))print('Lumi　新年快乐，guest。今年的第一条登录记录，写好啦。','found');if(festival.phase()==='eve'&&festival.once('future'))print('[2027-01-01 00:00:01] 新年快乐！\nKestrel　发早了。以上。','found');refreshUnread();opening=sweep(d,false,()=>{opening=null});if(s)run(s);else log.scrollTop=log.scrollHeight}
$('#launch').onclick=()=>openTTY()
let home=$('main form'),old=home.onsubmit
home.onsubmit=e=>{let s=input.value.trim();if(/^(sea|ping gpt|cd +\/sea\/?)$/i.test(s)){e.preventDefault();input.value='';openTTY(s);return}if(/^(tty|terminal|linux|终端)$/i.test(s)||Object.hasOwn(choices,s)&&!['help','clear'].includes(s)){e.preventDefault();input.value='';openTTY(Object.hasOwn(choices,s)?s:'')}else old(e)}
count();print('Hello, Apple!  /  apple-sh 3.6','found')
print('第 37 区  ·  本地模拟终端\n这里的文件和进程都属于这座虚构的城市。')
print('guest@apple:~$ cat /etc/motd','line')
print('输入 last 查看登录记录。\n\n输入 mail 查收，或从命令菜单开始。\n键入 hint 寻找下一条线索。')
})()
