// A small local scrapbook. Keep outcomes only, never boards, inputs or dialogue.
const arcHome=(()=>{
 const key='apple.arcade.home.1'
 const names=['2048','贪吃蛇','扫雷','窗灯回声','飞翔的 Kestrel','井字棋','猜拳','推箱子','小小实验室']
 const stories={
  merge:['绿杯','我把两只杯子推到一起了。','还好。没合成一只大杯子。'],
  snake:['绿杯','你有没有觉得，杯子后面少了点什么？','一颗苹果。你刚才一直在找它。'],
  mine:['红杯','我刚才差点在杯垫上插一面小旗。','这里安全。我已经喝过一口了。'],
  echo:['窗','对面要是也跟着我们亮灯呢？','那就多亮一会儿。让他们慢慢记。'],
  fly:['窗','从这里飞出去，第一座塔在哪儿？','先把窗户打开。这一步很重要。'],
  grid:['窗','窗框要是再加两笔……','不许在玻璃上抢中间那格。'],
  hands:['红杯','猜一猜，我背后藏的是哪只手？','两只。杯子快掉了。'],
  box:['绿杯','杯子再往左推一格，就到你手边了。','好。我负责把它推回来。'],
  window:['窗','你看，这扇窗像不像那两架飞船留下来的？','像。这扇窗里还多了我们两个。'],
  dark:['窗','那两架飞船都不见了。','嗯。回来一看，家里的灯还亮着。'],
  still:['窗','有些小光点找到位置，就一直待在那里了。','比如窗边这两个。'],
  cycle:['窗','要是我们家的灯也跟着那些格子眨眼……','楼下会以为我们在发消息。'],
  live:['窗','那些小光点后来会长成什么呀？','下次翻开日记，接着看。'],
  empty:['绿杯','小光点都睡着啦。','把杯子轻一点放。'],
  last:['红杯','最后一局，最后一口。你选哪个？','最后一口。可以续杯。'],
  close:['红杯','五比四。就差那么一只手。','现在这只手要用来捧热水了。'],
  streak:['绿杯','连赢三局，有没有奖品？','有。输的那个人负责倒水。'],
  challenge:['红杯','还记得咱俩都输给谁了吗？','记得。正看着我们呢。'],
  tie:['绿杯','我们三个打平的那一局，奖品怎么分？','再去拿一只杯子。']
 }
 const regular=['merge','snake','mine','echo','fly','grid','hands','box']
 const priority=k=>['window','last','challenge','tie'].includes(k)?3:['close','streak'].includes(k)?2:1
 const valid=r=>r&&Number.isInteger(r.id)&&names[r.id]&&Object.hasOwn(stories,r.kind)&&
  Number.isFinite(r.at)&&Number.isFinite(new Date(r.at).getTime())&&[-1,0,1].includes(r.win)&&[0,1,2].includes(r.read)
 let rows=[],local=true
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'[]')
  if(Array.isArray(saved))rows=saved.filter(valid).slice(0,12)
 }catch{}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(rows));local=true}catch{local=false}
 }
 function keep(id,kind,win=0){
  const row={id,kind,win,at:Date.now(),read:0}
  if(!valid(row))return
  const prior=rows.find(r=>r.id===id&&r.kind===kind)
  if(prior&&prior.win===win&&row.at-prior.at<1800000)row.read=prior.read
  rows=[row,...rows.filter(r=>r.id!==id||r.kind!==kind)].slice(0,12)
  save()
  if(kind==='window')arcGifts.grant(9,1,'一起做实验')
 }
 function match(id,win,points,streak,last){
  const kind=last?'last':win&&streak===3?'streak':id===6&&points[0]+points[1]===9?'close':regular[id]
  keep(id,kind,win)
 }
 function lab(kind){keep(8,kind)}
 function challenge(id,deltas){
  if(deltas.every(v=>v<0))keep(id,'challenge')
  else if(deltas.every(v=>v===0))keep(id,'tie')
 }
 function title(r){
  const event={last:'说好最后一局，又玩了一局',close:'五比四险胜',streak:'连赢三局',challenge:'你赢了她们两个',tie:'三个人打成平手',window:'飞船相遇，留下四格小窗',dark:'飞船相遇，一起消失',still:'光点安定下来',empty:'光点全部消失',cycle:'光点开始循环',live:'还在生长'}
  const by=r.win<0?'Lumi':r.win>0?'Kestrel':''
  return names[r.id]+' · '+(['close','streak'].includes(r.kind)?by+' ':'')+(event[r.kind]||(by?by+' 赢了':'平局'))
 }
 function log(){
  if(!rows.length)return '游戏机旁的便签还是空的。\n去看她们玩完一局，再回来看看吧。'
  return ['一起玩过的事  /  '+(local?'保存在本机':'仅本次页面可用'),...rows.map(r=>{
   const d=new Date(r.at)
   return (d.getMonth()+1)+'/'+d.getDate()+'  '+title(r)
  }),'回家后，试试点'+stories[rows[0].kind][0]+'。'].join('\n')
 }
 function next(){
  return rows.find(r=>r.read===1)||rows.filter(r=>!r.read).sort((a,b)=>priority(b.kind)-priority(a.kind))[0]
 }
 function line(r,reply){
  const [where,l,k]=stories[r.kind]
  if(reply)return ['Kestrel',r.kind==='last'?'认真':'浅笑',k,'温柔浅笑']
  return ['Lumi',where==='窗'?'期待':'憋笑',l,'思考']
 }
 function read(r){
  const name=names[r.id],won=r.win<0
  const special={
   window:['那两架飞船碰在一起，居然给我们留了四格光。','我把它放进收藏图鉴了。'],
   dark:['飞船碰头以后，一格光都没剩下。','幸好我记住了它们见面的地方。'],
   cycle:['那些小光点一闪一闪的，我跟着眨了好几下眼。','我看见了。你慢了半拍。'],
   still:['最后那一幅，我等了好久，它都没再变。','嗯。正好给你当书签。'],
   live:['我们走的时候，那片光还在变呢。','我也想知道它后来长什么样。'],
   empty:['数到最后，一颗小光点都没了。','下次多画几颗。我的那半边也借你。'],
   last:['所以，'+name+'的「最后一局」到底是哪一局？','你把游戏机关掉的那一局。'],
   close:won?['猜拳只赢了你一分。我手心都出汗了。','五比四。我记住你最后那只手了。']:['四比五！早知道最后那一手就换一个了。','还好你没换。我就赢了这一分。'],
   streak:won?[name+'连赢三局！你怎么一点也不着急？','在想第四局怎么赢回来。']:['你连赢了三局'+name+'，是不是偷偷练了？','有个很厉害的陪练。就坐在我旁边。'],
   challenge:['那局'+name+'，我们两个加起来也没拿到第一。','给第一名腾个位置。坐我们中间吧。'],
   tie:['那局'+name+'，我们三个居然一样！','嗯。这个比第一名难多了。']
  }
  const [l,k]=special[r.kind]||(!r.win?
   [name+'打成了平手，你还想再来吗？','想。等你把鞋换好。']:won?
   ['那局'+name+'是我赢啦。你回来的路上怎么都没说话？','在想下一局。刚刚想到一半。']:
   ['那局'+name+'你赢了。想好要什么奖励了吗？','明天还陪我玩。'])
  const part=r.read===1?['Kestrel',r.kind==='last'?'认真':'浅笑',k,'温柔浅笑']:
   ['Lumi',won?'开怀笑':'期待',l,'思考']
  r.read++;save()
  return part
 }
 return {match,lab,challenge,log,next,read,line,
  find:where=>rows.find(r=>stories[r.kind][0]===where)||(where==='窗'&&typeof souvenirStore!=='undefined'&&souvenirStore?.owned.has('pane')?{kind:'window'}:null)}
})()
