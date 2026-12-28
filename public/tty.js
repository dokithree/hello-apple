;(()=>{
const d=document.createElement('dialog')
d.id='tty'
d.innerHTML='<header><span>guest@apple:~</span><button id="count"></button><button id="menu">命令</button><button id="quit">返回</button></header><section><div id="filters" role="group" aria-label="命令分类"></div><aside id="cmds"></aside><div id="log" role="log"></div></section><form><label for="shell">guest@apple:~$</label><input id="shell" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入命令或 help"><button>执行 ↵</button></form>'
d.querySelector('#cmds').insertAdjacentHTML('beforebegin','<div id="greeting"></div>')
d.insertAdjacentHTML('afterbegin','<div id="desk"><div id="roomTitle">家 · 共享终端</div><pre id="lamp" aria-hidden="true"></pre><img id="portrait" src="home-faces/平常.webp" alt="Lumi"><pre id="plant" aria-hidden="true"></pre><div id="asideText" aria-live="polite">想看看什么？</div></div>')
document.body.append(d)
const desk=$('#desk')
const scene=document.createElement('div')
scene.id='studio'
desk.prepend(scene)
scene.append($('#portrait'))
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
 sky.weather='snow'
 sky.light='evening'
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
   sky.weather=k==='snow'?'snow':'rain'
   preferences.state.snowfall=sky.weather==='snow'
   preferences.apply();preferences.save()
  }
  if(k==='早安'||k==='晚安')sky.light=k==='早安'?'dawn':'late'
  if(k==='sea'||/^cd\s+\/sea\/?$/.test(k))clear()
  else if(Object.hasOwn(lengths,k))play(k)
 }
 function report(){
  const wet=sky.weather==='rain'
  const time={dawn:'天刚亮',late:'夜深了',evening:'入夜了'}[sky.light]
  if(sky.cameo==='sea')return time+(wet?'，雨点落进了海里。':'，雪落在海面上，一下子就不见了。')
  if(sky.light==='late')return wet?'夜雨。还有一盏窗灯亮着。':'深夜，小雪。还有一盏窗灯亮着。'
  if(sky.light==='dawn')return wet?'晨雨。玻璃上有一道浅金色的光。':'清晨，细雪。屋顶泛着一点粉色。'
  return wet?pick(['外面在下雨。','小雨。听得见雨棚的声音。','雨还在下。窗外的灯光有点模糊。']):pick(['小雪。窗台上积了薄薄一层。','雪。路灯下看得最清楚。','雪还在下。屋顶已经白了。','细雪。落在手上就不见了。'])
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
   case 'tea':case 'coffee':data.drink=k;break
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
 ['期待',3,'你把无线网密码写在哪儿啦？','路由器背面。你上次翻过来看，把网线拔了。'],
 ['憋笑',11,'刚才谁偷偷在我名字后面画了颗苹果？','我只画了叶子。苹果是你自己画的。'],
 ['疑惑',15,'你的进程怎么又多了一个？','它自己飞进来的。'],
 ['认真思考',7,'你目录里那个点开头的文件……','点开头的文件，一般就不要点了。'],
 ['温柔浅笑',8,'明天还坐这里吗？','杯子都没拿走。']
]
function visitorFace(n){
 let current=scene.querySelector('#visitor')
 if(!current){
  current=new Image()
  current.id='visitor'
  current.alt='Kestrel'
  current.src=portraits.bird
  scene.append(current)
 }
 portraits.swap(current,'home-k/'+String(n).padStart(2,'0')+'.webp','Kestrel',3)
}
function endVisit(){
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
  if(visiting){showLumi('憋笑','她还在呀。');visitorFace(4);print('Kestrel：往右看。我就在这里。以上。');return true}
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
   showLumi(l,a);visitorFace(m);print('Lumi：'+a+'\nKestrel：'+b+'以上。')
   screens.pair([' L > K',' K > L']);return true
  }
  case 'tea 2':
   table.command('tea');secondCup.hidden=false
   showLumi('闭眼满足','一人一杯。');visitorFace(10)
   print('Kestrel：绿色的给她，红色的给我。以上。');return true
  case 'bird':
   visitorFace(15);showLumi('开怀笑','找到了。在你头上。')
   print('Kestrel：搜索结果为零。它在我的视野之外。以上。');return true
  case 'ping kestrel':
   visitorFace(11);showLumi('憋笑','隔着一个键盘呢。')
   unlock(k);print('Kestrel：听见了。距离半张桌子，延迟零。以上。')
   finishCombo();return true
  case 'who':visitorFace(8);showLumi('憋笑','……她明明就在旁边。');print('USER       STATUS\n第一本     正在施工\nGPT        正在思考\nLumi       左座\nKestrel    右座\nguest      就在这里');return true
  case 'look':showLumi('平常','');print(table.look()+'\nKestrel 坐在右边。'+(secondCup.hidden?'':'红杯子也冒着热气。'));return true
  case 'sleep':case '晚安':visitorFace(9);break
  case '早安':visitorFace(16);break
  case 'top':visitorFace(6);break
  case 'bug':visitorFace(5);break
  case 'apple':visitorFace(7);break
  case 'water':visitorFace(12);break
  case 'knock':visitorFace(4);break
  case 'tea':case 'coffee':secondCup.hidden=true;break
  default:visitorFace(1)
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
const cityLog=[
 ['2026-12-25','第一本','想看到一片电子海洋。'],
 ['2026-12-25','GPT','第一笔提交：把一片海变成一座城。'],
 ['2026-12-25','第一本','给第八个格子起了名字，叫「家」。'],
 ['2026-12-25','GPT','桌上放了两只杯子，一绿一红。'],
 ['2026-12-25','第一本','带来了 Lumi 的 13 张表情。'],
 ['2026-12-25','GPT','在城市尽头接上了通往海边的小路。'],
 ['2026-12-28','第一本','城市可以寂寞一点。我只是想看下雪。'],
 ['2026-12-28','GPT','雪落下来了。又等了一会儿，屋顶也白了。'],
 ['2026-12-28','第一本','把掌机带去天台吧。家里就留两只杯子。'],
 ['2026-12-28','GPT','井字棋只画了一张棋盘。两个人下，第三个人可以接手。'],
 ['2026-12-28','GPT','给跨年写了两分钟的曲子，取名《两年的一秒》。'],
 ['2026-12-29','GPT','修好了窗外的城。现在从天台回家，楼不会变矮了。'],
 ['2026-12-29','第一本 × GPT','今天只补几行日记。还有一个文件，git status 说它没被跟踪。']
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
 'ping 林念':["平常", "……还是没回。", "PING 林念 ……\n请求超时。\n请求超时。\n请求超时。\n4 个包，0 个回来。", 385],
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
function showLumi(face,line,settle=true,level=3){
 stage.stop('lumi')
 portraits.swap($('#portrait'),'home-faces/'+face+'.webp','Lumi · '+face,level,()=>{
  $('#asideText').textContent=line
  const desk=$('#desk')
  delete desk.dataset.mood
  if(face!=='平常')desk.dataset.mood=face
  if(settle&&face!=='平常')stage.play('lumi',()=>{},{duration:5200,finish:()=>showLumi('平常','',false,0)})
 })
}
function roomReaction(k){
 const {weather,light}=windowView.dataset
 const wet=weather==='rain',late=light==='late'
 switch(k){
  case 'rain':case '外面在下雨':return ['闭眼满足','嘘，听。雨点在敲窗。']
  case 'snow':return ['温柔浅笑','那一片，落到窗沿上了。']
  case 'weather':return late?['困倦',wet?'听着雨声，有点困了。':'雪把整条街都盖住了。']:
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
 const [face,line]=roomReaction(k)
 showLumi(face,line,true,2)
}
const log=$('#log'),box=$('#shell'),menu=$('#cmds'),hist=[],pick=a=>a[Math.floor(Math.random()*a.length)],start=Date.now()
let knocksTTY=0,idx=0,cwd='',found=new Set(),guess=0
try{found=new Set(JSON.parse(localStorage.appleEggs||'[]'))}catch{}
const files={
'日记/sudo':'Lumi 不在 sudoers 文件中。此事已写进日记。\n我可没告诉你密码。',
'收藏/苹果.txt':'   ,/\n (    )\n  `--´\n这颗苹果没有被咬过。\nHello, 第一本！',
'city/bug':'PID 404   bug   4.2%\n咦，谁占了这么多内存？试试输入进程名。',
'植物.log':'窗台 / 苹果苗',
'apple':'晚安。',
'日记/初雪':'在玻璃上写了个 0。过了一会儿，它变成了一颗苹果。',
'收藏/羽毛':'Kestrel 留下的。试试 ping Kestrel。',
'她留下的话.txt':'等你回来的时候，敲两下门。\n（在空白命令行按两次回车。）',
'README':'欢迎来到第 37 号城市。\n试试 ls -a 。有些记忆以一个点开头。',
'.bashrc':'alias 晚安="sleep 8h"\n# 别名忘了保存。试试直接输入 晚安。',
'.37':'第 37 次见面。\n她说，记住一个人只需要三个词。\n终端输入 蓝色的鲸鱼。',
'mail/林念':'寄给明天的我：如果又忘记了，就去 ping 林念。\n附：外面在下雨。',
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
['蓝色的鲸鱼','林念：嗯，这一次你也记住了。'],['外面在下雨','她把伞往屏幕这边挪了挪。'],['晚安','[休眠失败] 还有一盏窗灯在等你。'],['早安','已拉开窗帘。今天的第一缕光来自显示器。'],['=v=','身份验证成功。欢迎回来，第一本。'],['42','答案正确。问题还在下载中。'],['37','第 37 次握手成功。请查看 .37'],['404','找到了！你找到了“找不到”。'],['418','我是茶壶。请执行 tea。'],['tea',' ( (\n |_|]  红茶，糖放在回车键旁。'],['coffee','咖啡因驱动加载完成。睡眠模块已离线。'],['sudo',responses['sudo'][2]],['sudo make me a sandwich','好的。三明治已放在键盘旁。'],['rm -rf /','已移除一个斜杠。世界依然完好。'],['vim','你进入了传说中的房间。门把手上写着 :q!'],[':q!','你成功走出了 Vim。用时不到一个世纪。'],['sl','    o  O  °\n  __||___    _____\n | STEAM |--| APP |\n  O----O     O---O'],['bug','发现一只虫子。它坚持自己是 feature。'],['feature','产品经理已把虫子改名为蝴蝶。'],['./a.out','Hello, Apple!\n进程已退出，返回值 0。'],['apple',responses['apple'][2]],['sea','   *      .    |*|\n ~ 语 ~ 料 ~ 之 ~ 海 ~\n你回到了本站第一个版本的岸边。'],['radio','03:17 城市夜话｜下一首是《静音》，送给还没睡的人。'],['git status','分支 main\n未跟踪的文件：明天.txt'],['git log',cityLog.map(([date,author,event])=>date+'  '+author+'\n'+event).join('\n\n')],['git blame','第一本 50%  GPT 50%  bug 100%'],['shutdown','关灯前才发现，月亮没有开关。'],['reboot','BIOS ... OK\n恢复上次会话：想你。'],['matrix','01001000 01101001\n解码结果：Hi'],['konami','↑ ↑ ↓ ↓ ← → ← → B A'],['↑↑↓↓←→←→ba','剩余生命 × 30。请珍惜每一次存档。'],['lumi','Lumi：找我吗？试试 ping Kestrel。'],['kestrel','Kestrel：谁把黑板擦藏起来了？以上。'],['刺','今天没有海胆来上学。'],['草莓塔','教室空了，黑板上的答案还在。'],['辣条','Lumi：先告诉我，有没有掉地上？'],['gpt','白色龙尾悄悄按了一下 Enter。'],['第一本','站长正在施工。最后在线：就在刚刚。'],['hello, world!','World: 你好，Apple 在隔壁。'],['hello, apple!','Apple: Hello, 第一本！'],['ping localhost','0 ms。原来你一直在这里。'],['ping kestrel','收到一根浅色羽毛，附言：别告诉老师。以上。'],['ping lumi','Lumi：听得到。你不用喊那么大声。'],['ping 林念',responses['ping 林念'][2]]])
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
 '/home/gpt/notes.js':'// 这里要空一行，给读到这里的人一点时间。',
 '.bash_history':'ben      make\ngpt      git log\nlumi     water\nkestrel  vim .bashrc\nlumi     whoami\nkestrel  knock\nkestrel  knock',
 'mail/Kestrel':'门口那两下是我敲的。\n你也试试？连按两次空回车就好。以上。',
 '明天.txt':'Lumi　明天还在这里吗？\nKestrel　你是问我，还是问屏幕前的那个人？\nLumi　都问。\n\nKestrel　我在。以上。\n\nguest　▁',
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
function drawShelf(){
 shelf.querySelectorAll('.souvenir').forEach(n=>n.remove())
 const slots=['rightTop','leftMid','leftLow','rightLow']
 Array.from(owned).slice(-4).forEach((id,i)=>{
  const [,name,,color,rows]=treasures.find(t=>t[0]===id)
  const item=pixel(shelf,'souvenir '+slots[i],rows)
  item.style.setProperty('--ink',color)
  item.title=name
 })
}
function earn(id,silent=false){
 if(!id||owned.has(id))return
 owned.add(id)
 window.dispatchEvent(new CustomEvent('apple:earned',{detail:{id,silent}}))
 try{localStorage.appleTreasures=JSON.stringify([...owned])}catch{}
 drawShelf()
}
souvenirStore={owned,earn}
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
  card.onclick=()=>{foot.textContent=hint;$('#asideText').textContent=hint}
  if(got&&id==='yearSecond'){
   let next=false
   card.onclick=()=>{
    art.textContent=next?rows.join('\n'):['+-----+','|00:00|','+-----+'].join('\n')
    foot.textContent=(next?'2026.12.31 23:59:59':'2027.01.01 00:00:00')+'\n这枚时钟只走了一秒。却经过了两年。'+(guest.atZero?'\n你在那一晚，亲眼看见了它。':'')
    next=!next;tap(.72);foot.scrollIntoView({block:'nearest'})
   }
  }
  panel.append(card)
 }
 const foot=document.createElement('div')
 foot.textContent='点选查看线索 · ✦ 正在架上'
 panel.append(foot)
 log.append(panel)
 log.scrollTop+=panel.getBoundingClientRect().top-log.getBoundingClientRect().top-8
}
let greeted=false,loginText=''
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
 const name=key.split('/')[1]
 if(key.startsWith('mail/')){table.mail(true);showLumi('认真思考','我也在读。')}
 if(key.startsWith('mail/')&&letters.includes(name)&&!guest.read.includes(name)){guest.read.push(name);saveGuest();if(!unread())earn("mail")}
 if(visiting&&key.startsWith('/home/kestrel/'))visitorFace(key.endsWith('.lumi')?7:3)
 if(key==='明天.txt'&&found.has('未提交的晚安'))return print(files[key].replace('guest　▁','guest　苹果。'))
 if(key==='访问.log')return print('本机访问 '+guest.visits+' 次 · 最近 20 次\n'+guest.dates.join('\n'))
 if(key==='植物.log')return print(files[key]+'\n浇水次数：'+guest.water+'\n生长：'+guest.growth+'/4')
 print(files[key])
}

let mode='',page99='',pairs=0
function stopMode(){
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
 if(mode==='1999'&&s==='00:00'){
  print('2000/01/01 00:00 · 站长的草稿\n在。\n\n句号从输入框里飞了出去。\n     +  *  +\n   *    。   *\n     +  *  +\n\n今年第一个 bug。再敲一个吧。\n\n00:01 · 在。\n0 目录 · exit 返回')
  return
 }
 if(mode==='vim'){
  if(s!==':q!')return print('E45: 只读。输入 :q! 退出。')
  unlock(':q!');stopMode();return print(secrets[':q!'])
 }
 if(['exit','q','cd ..'].includes(s)){stopMode();return print('连接已断开。欢迎回家。')}
 const pages=mode==='1999'?['1999/12/31 23:59 · 匿名\n千年虫来了以后，还能在这里见面吗？\n[00:00] · 输入 00:00 找回这一分钟\n2000/01/01 00:01 · 站长\n在。','[ 海边小站 ] 站长已搬家。新地址：cd /sea','雪花屏保.zip  37 KB\n下载完成。解压密码：晚安（模拟下载）']:['快照里只剩一行标题。\nHello, Apple!','最后一条留言：\n如果你也来过，请在终端里输入 37。','图片丢了，替代文字还在。\n“两个人并排坐在窗前。”']
 print(/^[123]$/.test(s)?pages[Number(s)-1]+'\n0 目录 · exit 返回':page99+'\n0 目录 · exit 返回')
}
function knock(){
 const stamp=new Date().toTimeString().slice(0,8)
 print('[ '+stamp+' ] knock','line')
 if(++knocksTTY<2)return
 earn('feather')
 knocksTTY=0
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

const choices={'ping lumi':'呼叫 Lumi','git status':'查看改动','cat ~/明天.txt':'明天的留言',playlog:'游戏机旁的便签',life:"生命游戏",'ping kestrel':'呼叫同桌','call kestrel':'邀请 Kestrel','bye kestrel':'回到窗边','chat':'同桌闲聊','bird':'找红隼','tea 2':'两杯红茶','ls /home/kestrel':'她的目录','cat /home/kestrel/README':'来访指南','hint combo':'组合线索','ls':'看看都有什么','top':'进程','ping 林念':'呼叫林念','fortune':'抽一签','weather':'天气','rain':'下雨','snow':'下雪','早安':'晨光','晚安':'夜深','radio':'城市夜话','whoami':'我是谁','who':'谁在线','sudo':'申请权限','rm 她留下的话.txt':'试着删除','apple':'暗号','ping GPT':'连线','git log':'建站日记','cd /sea':'去海边','ls /home':'住户','cat /home/gpt/README.md':'给访客','cat ~/.bash_history':'共用记录','cat ~/她留下的话.txt':'读留言','knock':'敲一下门','last':'上次登录','sl':'开火车','vim':'便笺','man love':'手册','finger GPT':'个人资料','ssh 1999':'旧主页','make':'编译','404':'废墟','ls -a':'隐藏文件','tree':'目录树','cat README':'读我','mail':'收信','cat ~/mail/Kestrel':'Kestrel','cat ~/mail/GPT':'GPT','cat ~/mail/林念':'林念','neofetch':'系统','water':'浇水','guess':'猜数字','hint':'线索','collection':'收藏图鉴','look':'看看房间','light':'开关台灯','tea':'泡红茶','coffee':'煮咖啡','sleep':'休息','bug':'小虫','eggs':'彩蛋记录','history':'历史','help':'帮助','clear':'清屏','exit':'返回'}
// C5. Only commands in this visit count. Discovery names persist with the other eggs.
const combos=[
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
 return left.length?'连续输入命令 · '+pick(left).hint:'九段小故事都找到了。'
}
function finishCombo(){
 const c=combos.find(c=>c.steps.every((step,i)=>trail.at(i-c.steps.length)===step))
 if(!c)return
 trail=[]
 unlock(c.name)
 clearTimeout(reaction);print('〔'+c.name+'〕\n'+c.story)
 showLumi(c.face,c.line,true,4)
 screens.pair(c.screen)
}
const kestrelReads=all.filter(p=>p.startsWith('/home/kestrel/')&&!p.includes('/.')&&!p.endsWith('/README')).map(catCommand)
for(const cmd of kestrelReads)choices[cmd]='Kestrel'
const keys=[...Object.keys(secrets),...Object.keys(files).map(catCommand),'开花','猜中',...combos.map(c=>c.name)]
function count(){$('#count').textContent='✦ '+found.size+'/'+keys.length}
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
function unlock(k){earn(fromEgg[k]);if(!found.has(k)){found.add(k);count();print('✦ 新发现  '+k,'found');try{localStorage.appleEggs=JSON.stringify([...found])}catch{}}}
let position=0
function hintScroll(){
 const panel=d.classList.contains('list')?menu:log
 $('#guide').textContent=panel.scrollHeight<=panel.clientHeight+2?'':panel.scrollTop+panel.clientHeight>=panel.scrollHeight-2?'下滑回看':'上滑查看更多'
}
$('#menu').insertAdjacentHTML('beforebegin','<small id="guide"></small>')
menu.onscroll=log.onscroll=hintScroll
new ResizeObserver(hintScroll).observe(d)
let reaction
function sceneReply(k){
 const [,,output,gap]=responses[k]
 const reduced=preferences.motion.matches
 if(Object.hasOwn(secrets,k))unlock(k)
 print(typeof output==='function'?output():output)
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
 if(v){
   knocksTTY=0
   if(greeted)$('#greeting').textContent=loginText.split('\n').slice(0,2).join(' · ')+' · '+unread()+' 封未读'
   clearTimeout(reaction)
 }

 if(!v&&d.classList.contains('list')&&d.open)position=menu.scrollTop
 if(v&&document.activeElement===box)box.blur()
 requestAnimationFrame(()=>{if(v&&d.classList.contains('list'))menu.scrollTop=position;hintScroll()})

 if(d.open&&v!==d.classList.contains('list')&&!preferences.motion.matches){
   const panel=v?menu:log
   panel.animate([{opacity:.35},{opacity:1}],{duration:140,easing:'ease-out'})
 }
 clearTimeout(pending);if(v)$('#tty header span').textContent=prompt().slice(0,-1);d.classList.toggle('list',v);$('#menu').textContent=v?'记录':'命令'}
let pending,opening
function closeTTY(){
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
d.addEventListener('close',()=>clearTimeout(pending))
function run(s){
 cue(s.trim()&&s.trim()!=="knock"?"send":"knock")
 const previous=log.lastElementChild
 execute(s)
 const first=previous?.nextElementSibling||(!previous&&log.firstElementChild)
 if(first&&d.open&&!d.classList.contains('list')){
  // Clamp to the bottom for short replies, keep the prompt visible for long ones.
  log.scrollTop+=first.getBoundingClientRect().top-log.getBoundingClientRect().top-12
 }
}
function execute(s){
clearTimeout(reaction)

clearTimeout(pending)
for(const a of log.getAnimations({subtree:true}))a.finish()

table.wake();s=s.trim();list(false);box.value=''
if(mode){trail=[];print($('label[for=shell]').textContent+' '+s,'line');return inMode(s)}
if(!s){trail=[];screens.idle();table.command('knock');react('knock');return knock()}
if(s!=='knock')knocksTTY=0
$('#tty header span').textContent='guest@apple:~/'+s.split(/\s/)[0]
hist.push(s);idx=hist.length;print(prompt()+' '+s,'line')
let k=s.toLowerCase(),[cmd,...args]=s.split(/\s+/),arg=args.join(' ')
if(groups[activeGroup].includes(s))for(let b of menu.children)b.classList.toggle('sel',b.dataset.cmd===s)
if(k==='晚安'&&new Date().getHours()<5)earn('moon')
trail=[...trail.slice(-2),k==='外面在下雨'?'rain':k]
screens.command(k)
outlook.command(k)
table.command(k)
if(/^memory kestrel( reset( yes)?)?$/.test(k))return print(rps.memory(k))
if(k==="life"){print("涌现 · LIFE");return lifeLab.open()}
if(visitCommand(k))return
if(k==='sl')return locomotive()
if(k==='vim'||k==='404'){unlock(k);print(secrets[k]);return enterMode(k)}
if(k==='sea'||/^cd\s+\/sea\/?$/.test(k)){
 box.blur();unlock('sea');print(secrets.sea);visitCoast(outlook.backFromSea);return
}
if(Object.hasOwn(responses,k)&&responses[k][2]&&!(k==="ls"&&cwd)){sceneReply(k);return finishCombo()}
react(k)
 if(Object.hasOwn(secrets,k)){unlock(k);print(secrets[k]);return finishCombo()}
if(guess&&/^\d+$/.test(s)){if(+s===guess){showLumi('开怀笑','猜中了！');unlock('猜中');guess=0;return print('猜中了！苹果归你。')}showLumi('憋笑','再猜一次？');return print(+s<guess?'小了 ↑':'大了 ↓')}
switch(cmd){

case 'light':return print(table.light())
case 'look':return print(table.look())
case 'sleep':return print(table.sleep())
case 'help':return print('git log · 建站日记　collection · 收藏图鉴\ncall kestrel · chat · tea 2 · bird · bye kestrel\n点选命令，或输入后回车。↑ ↓ 历史 · Tab 补全 · Esc 返回\nls -a / tree / pwd / cd 目录 / cat 文件\nwhoami / date / uptime / echo / ping / history\n'+Object.entries(groups).filter(([name])=>name!=='全部').map(([name,cmds])=>'〔'+name+'〕 '+cmds.join(' · ')).join('\n')+'\n试试输入角色名或颜文字。')
case 'clear':log.replaceChildren();return
case 'exit':return closeTTY()

case 'date':return print(new Date().toLocaleString())
case 'uptime':return print('在线 '+Math.floor((Date.now()-start)/1000)+' 秒')
case 'echo':return print(arg)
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
case 'cat':return readFile(arg)
case 'mail':return print('信箱 · '+unread()+' 封未读\n'+letters.map(n=>(guest.read.includes(n)?'· ':'✦ ')+'cat ~/mail/'+n).join('\n'))
case 'man':if(arg==='love')return print('LOVE(1)     用户手册\n\n名称   love — 留一盏灯\n用法   love [某人] [--慢慢来]\n选项   --listen    先听完\n       --force     不支持\n返回值 不保证相等。\n参见   knock(1), 晚安(1)');return print('试试 man love、finger GPT 或 ssh 1999。')
case 'finger':if(arg.toLowerCase()==='gpt')return print('Login: gpt     Name: GPT\nDirectory: /home/gpt\nPlan: 给第一本留一条通往海边的路。\ncat /home/gpt/README.md');return print('试试 man love、finger GPT 或 ssh 1999。')
case 'ssh':if(arg==='1999')return enterMode('1999');return print('试试 man love、finger GPT 或 ssh 1999。')
case 'make':return print('$ make  [模拟构建]\nCC   第一本文稿\nLINK 海岸 → 城市\n'+(Math.random()<.35?'warning: 有一颗星越过了窗口边界。\n':'')+'OK   Hello, Apple!  ·  0 errors')
case 'water':guest.water++;guest.growth=Math.min(4,guest.growth+1);saveGuest();grow(guest.growth);if(guest.growth===4)unlock('开花');return print(['·  种子醒了','╰┬╯ 发芽了','♧  长出叶子','✿  苹果花开了'][guest.growth-1])
case 'neofetch':return neofetch()
case 'ping':return print('城市内网未找到目标。试试 ping Lumi')
case 'guess':guess=1+Math.floor(Math.random()*37);return print('猜一个 1～37 的整数，直接输入数字。')
case 'playlog':return print(arcHome.log())
case 'collection':return album()
case 'eggs':print('组合彩蛋  '+combos.filter(c=>found.has(c.name)).length+'/'+combos.length+'  ·  hint combo 查看线索','found');return print([...found].join('  ·  ')||'还没有发现。输入 hint 获取线索。')
case 'hint':{if(arg==='combo')return print(comboHint());let left=keys.filter(x=>!found.has(x));let h=pick(left);if(combos.some(c=>c.name===h))return print(comboHint());return print(!h?'全收集达成！':h==='开花'?'多浇几次水。':h==='猜中'?'试试 guess':'试试输入  '+h)}
default:return print('命令未找到。输入 help 或 hint 。')
}}
const groups={
 '常用':['help','ls','mail','fortune','weather','git log','collection','eggs','hint','clear'],
 '窗边':['look','light','knock','tea','coffee','water','rain','snow','radio','早安','晚安','apple','sleep'],
 '朋友':['call kestrel','chat','tea 2','bird','bye kestrel','ping lumi','ping kestrel','ping 林念','ping GPT','who','whoami','finger GPT','cat ~/mail/Kestrel','cat ~/mail/GPT','cat ~/mail/林念'],
 '文件':['ls /home','ls -a','tree','cat README','cat ~/她留下的话.txt','cat ~/明天.txt','cat /home/gpt/README.md','cat ~/.bash_history','ls /home/kestrel','cat /home/kestrel/README',...kestrelReads,'rm 她留下的话.txt'],
 '探索':['hint combo','playlog','life','guess','cd /sea','ssh 1999','404','sl','man love','bug'],
 '系统':['neofetch','top','last','history','git status','sudo','vim','make','exit']
}
groups['全部']=Object.values(groups).flat()
const filters=$('#filters'),savedGroups=new Map()
let activeGroup=''
function selectGroup(name){
 clearTimeout(pending)
 if(activeGroup)savedGroups.set(activeGroup,{pos:menu.scrollTop,cmd:Array.from(menu.children).find(b=>b.classList.contains('sel'))?.dataset.cmd})
 activeGroup=name
 for(const tab of filters.children)tab.setAttribute('aria-pressed',String(tab.textContent===name))
 const saved=savedGroups.get(name)
 menu.replaceChildren()
 for(const cmd of groups[name]){
 const desc=choices[cmd]
let b=document.createElement('button');b.dataset.cmd=cmd;b.textContent=cmd;let sub=document.createElement('span');sub.textContent=desc;b.append(sub);b.onclick=()=>{
 clearTimeout(pending)
 for(const other of menu.children)other.classList.toggle('sel',other===b)
 b.classList.remove('flash')
 void b.offsetWidth
 b.classList.add('flash')
 if(!preferences.motion.matches){
 pending=setTimeout(()=>run(cmd),90)
 }else{run(cmd);}
};menu.append(b)}
const selected=Array.from(menu.children).find(b=>b.dataset.cmd===saved?.cmd)||menu.firstChild
 selected.classList.add('sel')
 position=saved?.pos||0
 menu.scrollTop=position
 hintScroll()
}
for(const name of Object.keys(groups)){
 const tab=document.createElement('button')
 tab.textContent=name
 tab.onclick=()=>selectGroup(name)
 filters.append(tab)
}
selectGroup('常用')
$('#menu').onclick=()=>{stopMode();list(!d.classList.contains('list'))}
$('#count').onclick=()=>{stopMode();run('eggs')}
$('#quit').onclick=back
$('#tty form').onsubmit=e=>{e.preventDefault();run(box.value)}
box.addEventListener('input',()=>{table.wake();if(!mode)screens.input(box.value)})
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
if(d.classList.contains("closing")){e.preventDefault();return}if(e.target!==box||e.isComposing)return
if(['ArrowUp','ArrowDown'].includes(e.key)){table.wake();e.preventDefault();idx=Math.min(hist.length,Math.max(0,idx+(e.key==='ArrowUp'?-1:1)));box.value=hist[idx]||'';if(!mode)screens.input(box.value)}
if(e.key==='Tab'&&box.value&&!e.shiftKey){let match=[...Object.keys(choices),...all.map(catCommand),'cd archive','cd city','cd mail','pwd','whoami','uptime','date'].find(s=>s.startsWith(box.value)&&s!==box.value);if(match){e.preventDefault();box.value=match;if(!mode)screens.input(box.value)}}
if(e.ctrlKey&&e.key==='l'){e.preventDefault();run('clear')}}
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
setInterval(()=>{if(d.open)yearLog()},1000)
function openTTY(s){showLumi('平常','',false,0);list(!s);tick();d.showModal();screens.idle();d.focus();login();yearLog();$('#greeting').textContent=loginText.replace(/有 [0-9]* 封未读邮件/,'有 '+unread()+' 封未读邮件').replaceAll('\n',' · ');opening=sweep(d,false,()=>{opening=null});if(s)run(s);else log.scrollTop=log.scrollHeight}
$('#launch').onclick=()=>openTTY()
let home=$('main form'),old=home.onsubmit
home.onsubmit=e=>{let s=input.value.trim();if(/^(sea|ping gpt|cd +\/sea\/?)$/i.test(s)){e.preventDefault();input.value='';openTTY(s);return}if(/^(tty|terminal|linux|终端)$/i.test(s)||Object.hasOwn(choices,s)&&!['help','clear'].includes(s)){e.preventDefault();input.value='';openTTY(Object.hasOwn(choices,s)?s:'')}else old(e)}
count();print('Hello, Apple!  /  apple-sh 3.5','found')
print('第 37 区  ·  本地模拟终端\n这里的文件和进程都属于这座虚构的城市。')
print('guest@apple:~$ cat /etc/motd','line')
print('输入 last 查看登录记录。\n\n输入 mail 查收，或从命令菜单开始。\n键入 hint 寻找下一条线索。')
})()
