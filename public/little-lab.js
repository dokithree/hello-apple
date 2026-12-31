// Shared, closed 24 × 24 world. The ordinary Life save is never opened here.
const smallExperiments=(()=>{
 const width=24,empty=()=>new Int8Array(width*width)
 const count=a=>a.reduce((n,x)=>n+(x>0),0)
 const same=(a,b)=>a.every((v,i)=>(v>0)===(b[i]>0))
 const next=a=>lifeLab.next(a,width,false)
 const names=['画颗爱心','不动的小屋','飞船相遇','星星眨眼','自由生长','三人共绘']
 const index=(x,y)=>y*width+x
 function plan(id,variant=0){
  const left=[],right=[]
  function pair(x,y,u=23-x,v=y){left.push(index(x,y));right.push(index(u,v))}
  if(id===0){
   const half=[[11,8],[10,7],[9,6],[8,6],[7,6],[6,7],[5,8],[5,9],[5,10],[6,11],[7,12],[8,13],[9,14],[10,15],[11,16]]
   half.forEach(([x,y])=>pair(x,y+variant))
   if(variant)pair(9,10)
  }else if(id===1){
   for(const [x,y] of [[7,10],[8,10],[8,11],[7,11]])pair(x,y,23-x,y+variant*2)
   for(const [x,y] of [[7,15],[8,15],[6,16],[7,17],[8,17],[9,16]])pair(x,y,23-x,y-variant*8)
  }else if(id===2){
   for(const [x,y] of [[4,3],[5,4],[5,5],[4,5],[3,5]])pair(x,y,23-x,23-y+variant)
  }else if(id===3){
   for(const y of [7,12,17])for(let i=-1;i<=1;i++)pair(7+i,y,16+variant,y+i)
  }else{
   const pattern=variant?[[6,9],[7,9],[7,10],[7,11],[8,10]]:[[5,12],[6,12],[6,10],[8,11],[9,12],[10,12],[11,12]]
   for(const [x,y] of pattern)pair(x,y,24-x,23-y)
  }
  return [left,right]
 }
 function world(base,ships){
  let cells=base.slice(),gen=0,history=[cells],meeting=0,period=0
  let solo=ships?.map(points=>{const a=empty();points.forEach(i=>a[i]=1);return a})
  function step(){
   cells=next(cells);gen++
   if(solo&&!meeting){
    solo=solo.map(next)
    if(cells.some((v,i)=>(v>0)!==(solo[0][i]>0||solo[1][i]>0)))meeting=gen
   }
   period=history.findIndex(a=>same(a,cells))+1
   history.unshift(cells);history.length=Math.min(history.length,12)
   return {cells,gen,period,meeting,pop:count(cells)}
  }
  return {step}
 }
 return {plan,world,count,names,empty,width}
})()

function littleLab(session){
 if(document.querySelector('#lifeLab'))return
 const {plan,world,count,names,empty,width}=smallExperiments
 const d=document.createElement('dialog')
 d.id='lifeLab';d.className='littleLab'
 d.innerHTML=`<header><button data-exit>‹ 游戏机</button><strong>小小实验室</strong>${arcDay.button}<button data-book>实验日记</button></header>
 <div class="lifeRoot"><div class="lifeWorld">
 <div class="lifeData"><span data-title></span><span data-gen></span><span data-count></span></div>
 <canvas width="720" height="720" tabindex="0" aria-label="共绘棋盘，方向键移动，空格绘制或擦除"></canvas>
 <div class="lifeTools"><button data-run></button><button data-step>下一代</button><button data-rate></button><button data-save>记一笔</button></div>
 <div class="labTopics">${['画爱心','不动的小屋','飞船相遇','随便玩玩'].map((t,i)=>`<button data-task="${i}">${t}</button>`).join('')}</div>
 </div><aside><div class="lifeStatus"></div><div class="lifeSeats">${['Lumi','Kestrel'].map(n=>`<div><picture class="actorBox"><img alt="${n}"></picture><p><b>${n}</b><output></output></p></div>`).join('')}</div>
 <div class="lifeNote"><span role="status"></span>点按或涂抹加入共绘，自动暂停。<br>从活格起笔可擦除。</div></aside></div>
 <div class="lifeSheet" hidden><section><strong>实验日记</strong><p>保存在本机 · 最近 6 次观察与 12 篇手记</p><div class="labPages"></div><button data-close>收起日记</button></section></div>`
 document.body.append(d)
 const q=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)],canvas=q('canvas'),sheet=q('.lifeSheet')
 const seats=all('.lifeSeats>div'),speeds=[1,2,4,8],key='apple.lab.notes.1'
 let cells=empty(),base,model,gen,topic,variant,phase,paths,cursors,turn,clock,playing,auto,limit,ending,report,archive
 let stepping=false,speed=1,historyMode=false,stroke=null,focus=-1,lastVariant=[0,0,0,0,0],bag=[]
 const notice=t=>q('.lifeNote span').textContent=t
 const talk=arcTalk.create(d,seats.map(s=>s.querySelector('output')),i=>seats[i].querySelector('img'))
 const day=arcDay.watch(d,8,talk,randomNext,session,()=>{
  if(!day.enabled){auto=false;if(phase==='end')pause();draw()}
  schedule()
 })
 function say(l,k,m=0,follow=[],scene){
  const faces=[['期待','开怀笑','疑惑','认真思考','憋笑','温柔浅笑'][m],['06','08','04','03','11','07'][m]]
  talk.sync(!sheet.hidden);talk.pair({},l,k,{follow,faces,scene,instant:stepping})
 }
 function read(){
  try{
   const data=JSON.parse(localStorage.getItem(key)||'[]')
   return data.filter(r=>Array.isArray(r.seed)&&r.seed.every(x=>Number.isInteger(x)&&x>=0&&x<576)&&names[r.id]&&Number.isInteger(r.gen)&&r.gen>=0&&r.gen<=512)
  }catch{return []}
 }
 function save(manual){
  const source=phase==='draw'?cells:base
  const seed=Array.from(source.keys()).filter(i=>source[i]>0)
  if(!seed.length){notice('先在棋盘上点亮几格吧。');return}
  const rows=read(),entry={id:phase==='draw'?5:topic,v:variant,gen,seed,manual,date:Date.now(),label:report||'观察中'}
  const matches=r=>r.seed.join()===seed.join()&&r.gen===gen
  if(!manual&&rows.some(matches))return
  if(manual&&rows.filter(r=>r.manual&&!matches(r)).length>=12){notice('手记已满，请先在日记里移除一篇。');return}
  const keep=rows.filter(r=>!matches(r));let free=manual?6:5
  try{
   localStorage.setItem(key,JSON.stringify([entry,...keep.filter(r=>r.manual||free-- > 0)]))
   notice(manual?'已写入实验日记。':'这次观察已自动记下。')
  }catch{notice('本机保存失败，当前棋盘仍可操作。')}
 }
 function draw(){
  day.state(phase==='end',historyMode||topic===5||repeated,playing)
  lifeLab.paint(canvas,cells,width,true)
  const ctx=canvas.getContext('2d')
  function mark(p,color,label){
   const x=p%24*30,y=Math.floor(p/24)*30
   ctx.strokeStyle=color;ctx.lineWidth=4;ctx.strokeRect(x+2,y+2,26,26)
   if(label){
    const a=x>650?x-42:x+25,b=y<35?y+29:y-28
    ctx.fillStyle=color;ctx.fillRect(a,b,38,30)
    ctx.font='bold 24px monospace';ctx.fillStyle='#0a1523';ctx.fillText(label,a+11,b+23)
   }
  }
  if(phase==='draw')cursors.forEach((p,i)=>mark(p,i?'#ff9e91':'#9bdeff',i?'K':'L'))
  if(focus>=0)mark(focus,'#ffd579','')
  q('[data-title]').textContent=names[topic]
  q('[data-count]').textContent=count(cells)+' 格'
  q('[data-gen]').textContent='第 '+gen+' 代'
  q('.lifeStatus').textContent=(playing?'● ':'Ⅱ ')+(report||'观察中')+(historyMode?' · 回放':auto?' · 自由实验':'')
  q('[data-run]').textContent=playing?'暂停':phase==='end'&&auto?'继续轮换':phase==='end'?'重播':'继续'
  q('[data-step]').disabled=gen>=512
  q('[data-step]').textContent=phase==='draw'?'下一笔':'下一代'
  q('[data-rate]').textContent=speeds[speed]+'×'
  all('[data-task]').forEach((b,i)=>b.setAttribute('aria-pressed',!historyMode&&(i===3?auto:!auto&&i===topic)))
 }
 function pause(){clearTimeout(clock);playing=false}
 function schedule(){
  if(roofHold(d,schedule))return
  clearTimeout(clock)
  if(day.enabled&&phase==='end')return
  if(playing&&!document.hidden&&sheet.hidden)clock=setTimeout(tick,phase==='end'?5200:phase==='look'?2300:phase==='draw'?300/speeds[speed]:1000/speeds[speed])
 }
 let remembered=false,repeated=false
 function reset(){
  repeated=false
  remembered=false
  talk.clear();pause();historyMode=false;limit=null;archive=false;gen=turn=0;ending=0;focus=-1;stroke=null;report='';model=null
 }
 function start(id,free){
  reset();notice('');auto=free;topic=id;variant=lastVariant[id]++%2
  paths=plan(id,variant);cells=empty();cursors=[24*11+3,24*11+20];phase='draw';report='两人正在布置'
  if(id===0)say('我画左半颗心，你来补右边？','好。中间给你留一个位置。')
  if(id===1)say('想给这些光点盖座小房子。','试试方块和蜂巢。')
  if(id===2)say('这次让它们在中间碰头吧。',variant?'我把起点挪了一格。':'我从右下角出发。')
  if(id===3)say('我画横的，你画竖的。','猜猜下一秒谁会眨眼。',4)
  if(id===4)say('就从这么几颗开始？','嗯。看看能长多大。',3)
  playing=!document.hidden;draw();schedule()
 }
 function randomNext(){
  if(!bag.length)bag=[0,1,2,3,4]
  const options=bag.filter(i=>i!==topic),pool=options.length?options:bag
  const id=pool[Math.floor(Math.random()*pool.length)]
  bag.splice(bag.indexOf(id),1)
  if(d.roofNext){pause();d.roofNext(()=>start(id,true))}else start(id,true)
 }
 function prepare(){
  base=cells.slice();model=world(base,topic===2?paths:null);phase='look';report='初始图案'
 }
 function build(){
  paths.forEach((list,i)=>{
   const to=list[turn],p=cursors[i]
   if(p===to)return
   const dx=to%24-p%24,dy=Math.floor(to/24)-Math.floor(p/24)
   cursors[i]+=Math.sign(dx)+24*Math.sign(dy)
   if(cursors[i]===to)cells[to]=1
  })
  if(cursors.every((p,i)=>p===paths[i][turn])){
   paths.forEach(list=>cells[list[turn]]=1);turn++
   if(topic===0&&turn===7)say('你的那半边比我的圆。','我们是镜像。你再看看。',4)
   if(topic===1&&turn===4)say('方块有点小，能住下吗？','那就再搭两间。',1)
   if(turn===paths[0].length){
    prepare()
    if(topic===0)say('好啦！先让我多看一眼。','要不要猜猜，几代后它还像心吗？',5)
    if(topic===1)say('窗户都亮了！','预测，下一代不会变。',3)
    if(topic===2)say('它们见面后会一起走吗？','先看看它们能不能相遇。',3)
    if(topic===3)say('数到三就一起眨眼。','一，二……',4)
    if(topic===4)say('这两团小家伙会长到一起吗？','我来记下每一代。',3)
   }
  }
 }
 function evolve(){
  const before=count(cells),s=model.step()
  gen=s.gen;cells=s.cells
  report=!s.pop?'全部消失':s.period===1?'稳定结构':s.period?'周期 '+s.period:s.meeting===gen?'轨迹交汇':'演化中'
  // Let the callback occupy the original discovery beat, even if the
  // pattern has a few generations left to run before it is archived.
  const recall=!historyMode&&!remembered&&!ending&&(!s.pop||s.period)&&arcMemory.experiment(topic,s,false)
  if(recall)say(...recall)
  else if(!s.pop){
   if(s.meeting)say('两架都不见了……','下次把起点挪一格试试。',2,['这回换我从右边飞。','好，左边交给我。'])
   else say('小光点都睡了。','我们可以从头再画一次。',5)
  }else if(s.meeting===gen){
   say('碰到了！你看中间！','两条轨迹已经互相影响了。',2)
  }else if(s.period===1&&!ending){
   if(s.meeting&&s.pop===4)say('它们给我们留下了一扇窗！','四个格子。可以一直亮着。',5,['那就当我们家的窗户吧。','嗯。今晚不关灯。'],'window')
   else if(topic===1)say('房子真的没动！','嗯。给你留了一间。',1,['你住哪间？','隔壁。'])
   else say('它们好像找到舒服的位置了。','这一代和上一代完全一样。',5)
  }else if(s.period>1&&!ending){
   say(topic===3?'原来我们是轮流眨眼！':'你看，它又变回去了！','每 '+s.period+' 代重复一次。',1)
  }else if(!ending){
   if(gen===4&&topic===2)say('它们都往中间走了一格。','照这个方向，再等等。')
   else if(gen===14&&topic===2)say('万一它们撞上了呢？','那就把这一幕记下来。',3)
   else if(gen===3&&topic===0)say('我的爱心好像变样了。','第一张图我还留着。',5)
   else if(gen%12===0&&before!==s.pop)say(s.pop>before?'又冒出好多小光点！':'这里刚才还挺热闹的。','从 '+before+' 格变成了 '+s.pop+' 格。',3)
  }
  if(s.period&&!ending)ending=gen+(s.period===1?1:s.period*3)
  const finish=limit!==null?gen>=limit:!s.pop||ending&&gen>=ending||gen>=96
  if(finish){
   if(!historyMode&&!remembered){
    remembered=true
    arcMemory.experiment(topic,s)
   }
   phase='end'
   if(report==='演化中')report='观察结束'
   if(!historyMode&&!archive){save(false);archive=true}
   if(!auto)pause()
  }else phase='live'
 }
 function tick(){
  if(phase==='end'){if(auto)randomNext();return}
  if(phase==='draw')build()
  else evolve()
  draw();schedule()
 }
 function replay(){
  repeated=true
  remembered=true
  cells=base.slice();model=world(base,topic===2?paths:null);gen=ending=0;phase='look';report='初始图案'
  say('再从开头看一次吧。','初始位置已还原。')
  if(limit===0){phase='end';pause()}
 }
 function run(){
  if(playing)day.stop()
  talk.sync(playing)
  if(playing)pause()
  else{
   playing=true
   if(phase==='end'&&auto)return randomNext()
   if(phase==='end')replay()
  }
  draw();schedule()
 }
 d.roofGuest=()=>topic===5
 function branch(){
  remembered=false
  pause();auto=historyMode=false;archive=false;limit=null;topic=5;gen=ending=0;paths=null;variant=0
  say('给你留支笔，一起画吧！','改好以后，按继续。',5)
  notice('已从当前画面开始新实验。')
 }
 function edit(p,v){
  cells[p]=v
  prepare();report='共绘中';draw()
 }
 function point(e){
  const r=canvas.getBoundingClientRect()
  const x=Math.floor((e.clientX-r.left)*24/r.width),y=Math.floor((e.clientY-r.top)*24/r.height)
  return x<0||y<0||x>=24||y>=24?-1:y*24+x
 }
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  const p=point(e);if(p<0)return
  canvas.setPointerCapture(e.pointerId);focus=-1
  if(topic!==5||gen||playing||historyMode||phase==='end')branch()
  stroke={id:e.pointerId,p,v:cells[p]>0?0:1};edit(p,stroke.v)
 }
 canvas.onpointermove=e=>{
  if(stroke?.id!==e.pointerId)return
  const p=point(e);if(p<0||p===stroke.p)return
  const a=stroke.p,dx=p%24-a%24,dy=Math.floor(p/24)-Math.floor(a/24),length=Math.max(Math.abs(dx),Math.abs(dy))
  for(let i=1;i<length;i++)cells[a+Math.round(i*dx/length)+24*Math.round(i*dy/length)]=stroke.v
  stroke.p=p;edit(p,stroke.v)
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>stroke=null
 canvas.onkeydown=e=>{
  const dir=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key)
  if(dir<0&&e.key!==' ')return
  e.preventDefault();pause()
  if(focus<0)focus=300
  if(dir>=0){focus=padStep(focus,dir,24,24);draw()}
  else if(!e.repeat){if(topic!==5||gen||historyMode||phase==='end')branch();edit(focus,cells[focus]>0?0:1)}
 }
 function dismiss(){
  talk.sync(false);sheet.hidden=true;q('.lifeRoot').inert=false;d.classList.remove('hasSheet');q('[data-book]').focus()
 }
 function load(r,play,initial=false){
  dismiss();reset();auto=false;historyMode=true;remembered=true;archive=true
  variant=r.v;topic=r.id;limit=r.gen;paths=topic===2?plan(2,variant):null
  base=empty();r.seed.forEach(i=>base[i]=1)
  replay();notice('日记回放 · 点棋盘可另起共绘。')
  if(!play){
   if(!initial)while(gen<limit)evolve()
   branch();prepare();report='共绘中'
  }else playing=limit>0
  draw();schedule()
 }
 function book(){
  day.stop()
  talk.sync(true);pause();draw();q('.lifeRoot').inert=true;sheet.hidden=false;d.classList.add('hasSheet')
  const pages=q('.labPages'),rows=read()
  pages.replaceChildren()
  if(!rows.length)pages.textContent='第一篇还在等你。观察结束会自动记录，也可以随时点「记一笔」。'
  for(const r of rows){
   const row=document.createElement('article')
   row.innerHTML='<canvas width="144" height="144"></canvas><div><b></b><small></small><div><button>回放</button><button>改起点</button><button>接着画</button><button>移除</button></div></div>'
   const a=empty();r.seed.forEach(i=>a[i]=1)
   lifeLab.paint(row.querySelector('canvas'),a,24,false)
   row.querySelector('b').textContent=(r.manual?'★ ':'')+names[r.id]+' · 第 '+r.gen+' 代'
   row.querySelector('small').textContent=new Date(r.date).toLocaleDateString()+' · '+r.label
   const [play,initial,edit,remove]=row.querySelectorAll('button')
   play.onclick=()=>load(r,true);initial.onclick=()=>load(r,false,true);edit.onclick=()=>load(r,false)
   remove.onclick=()=>{
    if(remove.textContent==='移除'){remove.textContent='确认移除';return}
    try{localStorage.setItem(key,JSON.stringify(read().filter(x=>x.date!==r.date)));book()}catch{remove.textContent='未移除'}
   }
   pages.append(row)
  }
  sheet.scrollTop=0;q('[data-close]').focus({preventScroll:true})
 }
 all('[data-task]').forEach((b,i)=>b.onclick=()=>i===3?randomNext():start(i,false))
 q('[data-run]').onclick=run
 q('[data-step]').onclick=()=>{
  day.stop()
  pause()
  if(phase==='end'){historyMode=auto=false;limit=null;ending=0;phase='live';archive=false}
  stepping=true
  try{tick()}finally{stepping=false}
 }
 q('[data-rate]').onclick=()=>{speed=(speed+1)%speeds.length;draw();schedule()}
 q('[data-save]').onclick=()=>save(true)
 q('[data-book]').onclick=book;q('[data-close]').onclick=dismiss
 q('[data-exit]').onclick=()=>d.close()
 function hide(){if(document.hidden&&!d.roofWaiting){if(playing&&phase!=='end')talk.sync(true);pause();draw()}}
 d.onkeydown=e=>e.stopPropagation()
 d.oncancel=e=>{if(!sheet.hidden){e.preventDefault();dismiss()}}
 d.onclose=()=>{pause();document.removeEventListener('visibilitychange',hide);d.remove()}
 document.addEventListener('visibilitychange',hide)
 showGameSurface(d);start(0,true)
}
