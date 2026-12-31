// A trial never touches the regular save slots. Every seat owns its random stream.
let lastRoofBox=-1
function pickRoofBox(){
 const pool=cacheBox.levels.map((v,i)=>v[6]>=9&&v[6]<=15&&i!==lastRoofBox?i:-1).filter(i=>i>=0)
 return lastRoofBox=pool[Math.floor(Math.random()*pool.length)]
}
const trials=(()=>{
 const dirs=['←','↑','→','↓']
 function stream(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
 function merge(seed){
  const rng=stream(seed)
  let board=Array(16).fill(0),moves=0,points=0
  function add(){
   const free=board.flatMap((v,i)=>v?[]:[i])
   board[free[Math.floor(rng()*free.length)]]=rng()<.9?2:4
  }
  add();add()
  function choose(k){
   let best=-Infinity,dir
   for(const d of (k?[0,1,2,3]:[3,0,2,1])){
    const {out,points:p,changed}=mergeMove(board,d)
    if(!changed)continue
    const free=out.filter(v=>!v).length
    const corner=out[k?0:12]===Math.max(...out)
    const pairs=out.reduce((n,v,i)=>n+(v&&i%4<3&&v===out[i+1]?1:0)+(v&&v===out[i+4]?1:0),0)
    const value=k?free*18+p*.3+corner*38+pairs*5:free*8+p+corner*8+pairs*3
    if(value>best){best=value;dir=d}
   }
   return dir
  }
  return {width:4,cells:()=>board.map(v=>[v||'',v?'n'+Math.min(8,Math.log2(v)):'']),
   score:()=>points+' 分 · '+moves+'/100',rank:()=>[points],
   play(d,k){
    if(k!=null)d=choose(k)
    const r=mergeMove(board,d)
    if(!r.changed)return '这个方向移不动，换一边吧。'
    board=r.out;points+=r.points;moves++;add()
    this.done=moves===100||!dirs.some((_,i)=>mergeMove(board,i).changed)
    return dirs[d]+(r.points?' 合并 +'+r.points:' 移动')+(this.done?' · 本局结束':'')
   }}
 }
 function mines(seed){
  const near=mineGrid(9,9),bomb=plantMines(near,40,10,stream(seed)),shown=new Set(),flags=new Set()
  let moves=0,hit=-1
  function reveal(i){
   if(shown.has(i)||flags.has(i))return
   shown.add(i)
   if(!near[i].some(j=>bomb[j]))near[i].forEach(reveal)
  }
  const number=i=>near[i].filter(j=>bomb[j]).length
  // Only revealed clues and inferred flags enter the decision.
  function pick(k){
   if(!shown.size&&!flags.size)return [40,false,'从中央开始']
   const risk=new Map(),safe=new Set()
   for(const i of shown){
    const closed=near[i].filter(j=>!shown.has(j)&&!flags.has(j))
    const left=number(i)-near[i].filter(j=>flags.has(j)).length
    if(!closed.length)continue
    if(left===closed.length)return [closed[0],true,'数字已确定雷位']
    for(const j of closed){
     if(!left)safe.add(j)
     risk.set(j,Math.max(risk.get(j)||0,left/closed.length))
    }
   }
   if(safe.size)return [k?[...safe].at(-1):[...safe][0],false,'数字旁的雷已标完']
   const rest=near.map((_,i)=>i).filter(i=>!shown.has(i)&&!flags.has(i))
   const estimate=i=>risk.get(i)??(10-flags.size)/rest.length
   rest.sort((a,b)=>k?estimate(a)-estimate(b)||b-a:near[a].length-near[b].length||a-b)
   return [rest[0],false,k?'尝试低风险格':'试试靠边的格子']
  }
  return {width:9,done:shown.size===71,score:()=>shown.size+'/71 格 · '+moves+' 次',rank:()=>[shown.size,-moves],
   cells:()=>near.map((_,i)=>i===hit?['✹','hit']:shown.has(i)?[number(i)||'','open n'+number(i)]:flags.has(i)?['⚑','flag']:['','closed']),
   play(i,k,mark){
    let why=''
    if(k!=null)[i,mark,why]=pick(k)
    if(shown.has(i))return '这里已经打开了。'
    const pos=String.fromCharCode(65+i%9)+(1+Math.floor(i/9))
    if(mark){if(flags.has(i)){flags.delete(i);return pos+' 取消标记'}flags.add(i);return pos+' 标雷 · '+(why||'再次点按可取消')}
    if(flags.has(i))return '请先取消标记。'
    moves++
    if(bomb[i])hit=i
    else reveal(i)
    this.done=hit>=0||shown.size===71
    return pos+' · '+(hit>=0?'踩雷了':this.done?'排雷成功':why||'安全')
   }}
 }
 function box(n,k){
  const [w,h,f,goals,start,boxes]=cacheBox.levels[n],floor=new Set(f),delta=[-1,-9,1,9]
  let p=start,b=boxes.slice(),moves=0,push=0,walk=[]
  const plan=k==null?null:cacheBox.solve({floor,goals},p,k?b.slice().reverse():b)
  function free(x){return floor.has(x)&&!b.includes(x)}
  function route(to){
   const paths=new Map([[p,[]]])
   for(const [x,path] of paths){
    if(x===to)return path
    for(const d of (k?[1,0,3,2]:[3,2,0,1])){
     const y=x+delta[d]
     if(free(y)&&!paths.has(y))paths.set(y,[...path,d])
    }
   }
  }
  return {width:w,height:h,score:()=>push+' 推 · '+moves+' 步',rank:()=>[+!!(b.every(x=>goals.includes(x))),-push,-moves],
   cells:()=>Array.from({length:w*h},(_,j)=>{
    const i=10+j%w+9*Math.floor(j/w),g=goals.includes(i)
    return [p===i?cacheBox.sprite:b.includes(i)?'▣':g?'◇':'',!floor.has(i)?'wall':b.includes(i)?g?'stored':'crate':g?'goal':'floor']
   }),
   play(d,who){
    if(who!=null){
     if(!walk.length){
      const [x,step]=plan.shift()
      walk=[...route(x-step),delta.indexOf(step)]
     }
     d=walk.shift()
    }
    const y=p+delta[d],i=b.indexOf(y)
    if(i>=0&&free(y+delta[d])){b[i]+=delta[d];push++}
    else if(!free(y))return '这里过不去。'
    p=y;moves++
    this.done=b.every(x=>goals.includes(x))
    return dirs[d]+(this.done?' 全部归档！':i>=0?' 推箱':' 走向箱子')
   }}
 }
 function snake(seed){
  const body=[180,179,178,177],queue=[],rng=stream(seed)
  let food=185,dir=2,steps=0,reason='',bite=-10
  function steer(d){
   const prev=queue.at(-1)??dir
   if(queue.length<2&&d!==prev&&(prev+2)%4!==d)queue.push(d)
  }
  function route(k){
   const seen=new Set(body.slice(0,-1)),paths=[[body[0],-1]]
   const order=k?[dir,(dir+1)%4,(dir+3)%4,(dir+2)%4]:[1,3,0,2]
   // Prefer a straight run for Kestrel. Lumi tries the vertical axis first.
   for(const [p,first] of paths){
    for(const d of order){
     const to=snakeNext(p,d,19)
     if(to<0||seen.has(to))continue
     const next=first<0?d:first
     if(to===food)return next
     seen.add(to);paths.push([to,next])
    }
   }
   return paths[1]?.[1]??dir
  }
  return {steer,delay:()=>205-(body.length-4)*3,score:()=>body.length-4+' 颗 · '+steps+' 步',rank:()=>[body.length-4,body.length===19?-steps:steps],
   play(_,k){
    dir=k==null?queue.shift()??dir:route(k)
    const head=snakeNext(body[0],dir,19)
    steps++
    if(head<0||body.slice(0,-1).includes(head)){
     this.done=true;return reason=head<0?'撞墙了':'碰到自己了'
    }
    body.unshift(head)
    if(head!==food)body.pop()
    else{
     bite=steps
     food=Math.floor(rng()*361)
     while(body.includes(food))food=(food+1)%361
    }
    if(body.length===19||steps===240){this.done=true;return body.length===19?'收齐 15 颗！':'步数用完啦'}
    return steps-bite<3?'苹果 +1':dirs[dir]+' 寻找第 '+(body.length-3)+' 颗'
   },
   paint(c,k){
    const ctx=c.getContext('2d'),tone=k===1?'#ffa99d':'#baf592'
    ctx.fillStyle='#08121e';ctx.fillRect(0,0,304,304)
    ctx.fillStyle='#24394c'
    for(let i=0;i<361;i++)ctx.fillRect(i%19*16+7,Math.floor(i/19)*16+7,2,2)
    const x=food%19*16,y=Math.floor(food/19)*16
    ctx.fillStyle='#ffefcf';ctx.fillRect(x+2,y+5,12,8);ctx.fillRect(x+4,y+3,8,12)
    ctx.fillStyle='#98eb7c';ctx.fillRect(x+8,y,5,3)
    body.forEach((p,i)=>{
     const a=p%19*16,b=Math.floor(p/19)*16
     ctx.fillStyle=!i&&reason?'#ef6470':tone;ctx.globalAlpha=i ? .65 : 1
     ctx.fillRect(a+1,b+1,14,14);ctx.globalAlpha=1
     if(!i){ctx.fillStyle='#08121e';for(const t of [3,10])ctx.fillRect(a+(dir%2?t:dir?10:3),b+(dir%2?dir===1?3:10:t),3,3)}
    })
   }}
 }
 function flight(seed){
  const rng=stream(seed),gates=[128,100,148].map((y,i)=>({x:192+i*122,y,gap:46}))
  let x=0,y=128,v=0,score=0,frame=0,crash=false,last=-100
  function flap(){v=-118;last=frame}
  return {steer:flap,delay:()=>1000/30,score:()=>score+' 座 · '+(frame/60).toFixed(1)+' 秒',rank:()=>[score,frame],
   play(_,k){
    for(let i=0;i<2&&!this.done;i++){
     const g=gates.find(g=>!g.passed)
     if(k!=null){
      const target=g.y+(k?8:10)
      const look=k ? .065 : .025
      if(!frame||(frame%(k?12:11)===0&&frame-last>(k?10:13)&&y+v*look>=target&&v>0))flap()
     }
     frame++;x+=Math.min(110,74+score*1.3)/60;v+=365/60;y+=v/60
     if(gates[0].x<x-24){
      gates.shift();const prev=gates.at(-1)
      gates.push({x:prev.x+122,y:Math.min(183,Math.max(73,prev.y+rng()*114-57)),gap:Math.max(32,46-score*.6)})
     }
     if(y<10||y>246||gates.some(a=>a.x-x<73&&a.x-x+20>53&&Math.abs(y-a.y)>a.gap-10)){
      this.done=crash=true;return '迫降 · 通过 '+score+' 座'
     }
     if(g.x-x+20<53){g.passed=true;score++}
     if(score===20){this.done=true;return '飞抵终点！'}
    }
    return '飞向第 '+(score+1)+' 座信号塔'
   },
   paint(c){duoGames.sky(c,x,y,gates,Math.floor(frame/6),crash?12:0)}}
 }
 return {merge,mines,box,snake,flight}
})()

let arcPerchReady=true
function openTrial(id,session){
 const snake=id===1,fly=id===4,sport=snake||fly
 const mine=id===2,box=id===7,title=snake?'贪吃蛇':fly?'飞翔的 Kestrel':mine?'扫雷':box?'推箱子':'2048'
 const rule=snake?'同序苹果，蛇身占位时顺延。240 步内最多收集 15 颗，集齐比谁步数少，否则同分比谁坚持得久。':fly?'同一条航线，最多 20 座。先比通过数，同分比飞行时长。':mine?'同图 · 中心起开。先比安全格数，再比开格次数，标雷不计。':box?'同关 · 全部归档后，先比推数，再比总步数。':'同起局 · 100 次有效移动比得分。每手用相同随机数在各自空格中落块。'
 const names=['Lumi','Kestrel','你'],rates=[1,2,4,8]
 const dlg=document.createElement('dialog')
 dlg.id='fists';dlg.className='trial'
 dlg.innerHTML=`<header><button data-exit>‹ 游戏机</button><strong>${title} · 同场挑战</strong><button data-fresh>${box?'下一关':'换一局'}</button></header>
 <div class="trialBody">
 <div class="trialPlay">
 <div class="trialTop"><span></span>${arcDay.button}${box?'<select aria-label="推箱子关卡">'+cacheBox.levels.map((_,i)=>'<option value="'+i+'">第 '+(i+1)+' 关</option>').join('')+'</select>':'<small></small>'}</div>
 <div class="trialBoard" data-solo tabindex="0" aria-label="${title}挑战棋盘"></div>
 <div class="pairStage">${names.slice(0,2).map((name,i)=>`<div class="pairLane">
 <div class="pairName"><b>${name}</b><span></span></div>
 <div class="trialBoard" role="img" aria-label="${name} 的${title}棋盘"></div>
 <div class="pairMove"></div>
 <div class="pairChat"><picture class="actorBox"><img alt=""></picture><span></span></div>
 </div>`).join('')}</div>
 <div class="trialNote"></div>
 <div class="trialKeys" data-watch><button data-run></button><button data-step>单步</button><button data-rate></button><button data-replay>重播</button></div>
 <div class="trialKeys" data-play hidden>${fly?'<button data-flap>轻点振翅</button>':mine?'<button data-flag>⚑ 标雷</button>':['左','上','右','下'].map((v,i)=>'<button aria-label="向'+v+'" data-dir="'+i+'">'+'←↑→↓'[i]+'</button>').join('')}</div>
 <button data-rest hidden>暂停</button>
 </div>
 <div class="trialAside">
 <div class="trialSeats">${names.slice(0,2).map((name,i)=>`<button data-seat="${i}"><img alt="" src="${portraits.idle(i?'home-k/06.webp':'home-faces/期待.webp')}"><span>${name}<small></small></span></button>`).join('')}</div>
 <div class="trialLine"></div><div class="trialRank" aria-live="polite"></div>
 <div class="trialRule">${rule}</div>
 <div class="trialActions"><button data-join>挑战同一局</button><button data-return hidden>回到观战</button></div>
 </div></div>`
 document.body.append(dlg)
 const q=s=>dlg.querySelector(s),board=q('[data-solo]'),lanes=[...dlg.querySelectorAll('.pairLane')],seats=[...dlg.querySelectorAll('[data-seat]')]
 let seed,level=0,actors,player,seat=0,playing=false,rate=0,timer,mark=false,record=null,round=0,touch
 const create=k=>snake?trials.snake(seed):fly?trials.flight(seed):box?trials.box(level,k):mine?trials.mines(seed):trials.merge(seed)
 const active=()=>seat===2?player:actors[seat]
 const over=()=>actors.every(g=>g.done)
 function compare(a,b){
  const x=a.rank(),y=b.rank()
  for(let j=0;j<x.length;j++)if(x[j]!==y[j])return y[j]-x[j]
  return 0
 }
 const talk=arcTalk.create(dlg,lanes.map(l=>l.querySelector('.pairChat span')),i=>lanes[i].querySelector('img'))
 const day=arcDay.watch(dlg,id,talk,()=>q('[data-fresh]').onclick(),session)
 let memory,replaying,simulated,chat,said,lastLead,seen
 function say(l,k,face='期待',bird='06',follow=[],scene){
  chat={l,k,faces:[face,bird],follow,scene}
  said=round
 }
 function banter(){
  const [l,k]=actors,a=l.rank()[0],b=k.rank()[0]
  if(over()){
   const winner=compare(l,k)
   if(!winner&&fly&&a<20)return say('居然一起掉下来了！','同步飞行。包括降落。','憋笑','13')
   if(!winner)return fly?say('我们一起降落吧！','收到。并排停好。','开怀笑','08'):say('连步数都一样！','这颗苹果，一人一半。','温柔浅笑','08')
   if(fly&&a===b)return say('同一座塔，咱俩都没飞过去！','我申请把那座塔挪开。','憋笑','11')
   if(fly)return winner<0?say('明明是你的游戏，怎么我飞得更远？','角色授权，不包含操作技术。','憋笑','11',['那要不要我教你？','……先教我怎么降落。'],'lesson'):say('飞这么远，你还回得来吗？','回得来。你在这里。','期待','08')
   return winner<0?say('赢啦！要不要分你一颗？','要。再来一局也要。','开怀笑','07',['你先挑一颗。','那颗最大的。'],'share'):say('你怎么绕得这么快呀？','少拐弯。还有，别光看我。','疑惑','08')
  }
  if(!round)return fly?say('两只 Kestrel，哪只才是你？','右边。左边那只归你。','憋笑','11'):say('第一颗就在前面，冲！','先说好，不许抢我的。')
  if((l.done||k.done)&&!seen.has('first')){
   seen.add('first')
   const a=l.done?l:k
   if(a.note==='撞墙了')return l.done?say('墙怎么这么近！','刚才它也在那儿。','鼓脸生气','08'):say('你怎么撞墙啦？','墙的问题。','憋笑','11',[],'wall')
   if(a.note.startsWith('迫降'))return l.done?say('我先在这里等你。','好，落地了来找你。','温柔浅笑','06'):say('你还好吧？','没事。你看前面！','疑惑','05')
   return l.done?say('我在这边看你玩！','那你帮我数着。','期待','08'):say('你帮我看着点儿！','好。我给你指路。','认真思考','06')
  }
  if(talk.busy||l.done||k.done||round-said<(fly?90:15)*rates[rate])return
  function event(tag,...lines){if(seen.has(tag))return false;seen.add(tag);say(...lines);return true}
  if(fly){
   if(a>=17&&event('home','最后几座啦，别松手！','你也是。','期待','06'))return
   if(a>=12&&event('gap','塔缝是不是变窄了？','嗯。收好翅膀。','疑惑','06'))return
   if(a>=8&&event('race','要不要比谁先到？','我们飞得一样快。','开怀笑','11'))return
   if(a>=5&&a<8&&rate===0&&!seen.has('sky')&&arcPerchReady){
    arcPerchReady=false
    event('sky','等一下，怎么多了一只？','它刚刚落在我头上。','疑惑','15',['它也想学飞吗？','它想搭便车。'],'perch');return
   }
   if(a>=5&&event('sky','下面那盏灯像不像家里那盏？','像。先看塔。','温柔浅笑','03'))return
   if(a>=2)event('bird','你拍一下，我也拍一下～','别跟我拍，看高度。','憋笑','04')
  }else{
   if(a===b&&a>=12&&event('last','就剩 '+(15-a)+' 颗了！','别让尾巴挡住路。','期待','06'))return
   if(a>b&&event('ahead','我多一颗！','等我拐过这个弯。','开怀笑','06'))return
   if(b>a&&event('behind','留一颗给我呀。','看你自己那块屏幕。','疑惑','08'))return
   if(a===b&&a>=6&&event('even','数一数，咱俩一样长了！','嗯。都是 '+(a+4)+' 格。','开怀笑','08'))return
   if(a>=3&&event('tail','尾巴越来越长了。','别回头找它。','疑惑','03'))return
   event('turn','你喜欢走直线呀？','拐弯的时候容易分心。','期待','03')
  }
 }
 function react(){
  if(over()&&seat!==2&&!replaying){
   const note=memory.finish(compare(...actors),actors.map(a=>a.rank()[0]))
   if(note){chat=note;return}
  }
  if(sport)return banter()
  const [l,k]=actors,lead=Math.sign(compare(l,k)),gap=Math.ceil(3*rates[rate])
  if(over()){
   if(mine&&l.rank()[0]<71&&k.rank()[0]<71)return say('你也踩到了？','……一起重来。以上。','憋笑','13')
   if(!lead)return say(box?'连步数都一样！':'咦，打平了！','那就再比一局。','开怀笑','08')
   if(lead<0)return say(box?'我好像抄了条近路！':'这回是我赢啦～', '再来一局。这次换我赢。以上。','开怀笑','11')
   return say('等一下，再来一局嘛！','这次又要比什么？','鼓脸生气','08',['比谁先说不玩了。','那我认输。再来。'])
  }
  if(!round){
   if(mine)return say('先从中间开，好不好？','嗯。你看左边，我看右边。','期待','08',['那中间归谁？','我们一起。'])
   if(box)return say('这次一起搬呀～','好。顺便比比谁走得少。')
   return say('你又要守着左上角呀？','留给最大的那块。你呢？','憋笑','03')
  }
  if((l.done||k.done)&&!seen.has('finish')){
   seen.add('finish')
   if(mine&&l.done&&l.rank()[0]<71)return say('呜，踩到雷了……','别急，我替你探探路。','疑惑','06')
   if(mine&&k.done&&k.rank()[0]<71)return say('你那边怎么没动静啦？','……踩雷了。以上。','疑惑','13')
   return l.done?say('我好啦，在这儿等你。','还差一点，别催。','闭眼满足','06'):say('等等我呀！','好，我看着你走。','认真思考','08')
  }
  if(talk.busy||round-said<gap||l.done||k.done)return
  function once(key,...args){if(seen.has(key))return false;seen.add(key);say(...args);return true}
  if(!lead&&lastLead&&once('tie','咦，又齐了！','嗯，暂时。','期待','11'))return
  if(lead&&lastLead&&lead!==lastLead){
   lastLead=lead
   if(lead>0&&once('passK','欸，你什么时候超过我的？','就在刚才。','疑惑','08'))return
   if(lead<0&&once('passL','追上你啦，还多一点！','……看到了。','开怀笑','05'))return
  }
  lastLead=lead
  if(!mine&&!box){
   for(const target of [128,64,32]){
    const got=actors.map(a=>a.cells().some(([v])=>v===target))
    if(!got.some(Boolean)||seen.has(target))continue
    if(got.every(Boolean))once(target,'咱俩都有 '+target+' 啦！','那就比谁先翻倍。','开怀笑','08')
    else if(got[0])once(target,'看，我合出 '+target+' 啦！','看见了。别把它堵住。','开怀笑','06')
    else once(target,'哇，你的 '+target+' 藏在哪儿？','就在我这边，找找看。','疑惑','08')
    return
   }
  }
  if(mine){
   if((l.note.includes('标雷')||k.note.includes('标雷'))&&once('flag','你也在数旁边的旗子吗？','嗯，数够了就能开旁边。','认真思考','03'))return
   if(l.note.slice(0,2)===k.note.slice(0,2)&&once('same','你也选了'+l.note.slice(0,2)+'？','这叫意见一致。','开怀笑','08'))return
   once('care','下一格，你有把握吗？','先把能确定的找完。','认真思考','06')
  }else if(box){
   if(l.note[0]!==k.note[0]&&once('path','咦，我们怎么走岔了？','终点一样就行。','疑惑','08',['到了要等我呀。','我就站在终点。']))return
   if(l.note.includes('推箱')&&k.note.includes('推箱')&&once('push','一、二，推！','……配合得还不错。','开怀笑','07'))return
   if(l.rank()[1]===k.rank()[1]&&once('steps','现在推的次数一样诶。','所以我在找近路。','期待','03'))return
   if(round>=40&&once('long','搬完一起回家吧？','嗯。最后记得关灯。','温柔浅笑','08'))return
   once('route','这里能把箱子拉回来吗？','不能。想好再推。','疑惑','11')
  }else{
   if(l.note.includes('+')&&k.note.includes('+')&&once('combo','刚才我们一起合上啦！','嗯，听起来像一声。','开怀笑','08'))return
   if(l.note[0]===k.note[0]&&once('dir','你也往这边滑呀？','巧合。没偷看你。','憋笑','11',['我还没问你有没有偷看呢。','……'],'caught'))return
   if(k.rank()[0]>=500&&once('points','你已经拿到五百分了？','嗯，左上角还给它留着。','疑惑','08'))return
   once('corner','那我就守左下角好啦。','一人一边，挺好。','闭眼满足','08')
  }
 }
 function drawBoard(board,g,me,k){
  if(sport){
   board.className='trialBoard sportBoard'
   const size=fly?256:304
   if(!board.querySelector('canvas'))board.innerHTML='<canvas width="'+size+'" height="'+size+'"></canvas>'
   g.paint(board.querySelector('canvas'),k)
   return
  }
  board.style.setProperty('--cols',g.width)
  if(box){
   board.style.setProperty('--rows',g.height)
   board.style.setProperty('--size',Math.max(g.width,g.height))
  }
  board.className='trialBoard '+(mine?'trialMine':box?'trialBox':'trialMerge')
  const tag=mine&&me&&!g.done?'button':'div'
  board.innerHTML=g.cells().map(([v,c],i)=>'<'+tag+' class="'+c+'" data-i="'+i+'"'+(tag==='button'?' aria-label="'+String.fromCharCode(65+i%9)+(1+Math.floor(i/9))+' '+(v||c==='closed'&&'未开'||'空白')+'"':'')+'>'+v+'</'+tag+'>').join('')
 }
 function render(){
  const g=active(),me=seat===2
  dlg.classList.toggle('paired',!me)
  board.hidden=q('.trialNote').hidden=!me
  q('.pairStage').hidden=me
  q('.trialSeats').hidden=!me
  q('.trialTop span').textContent=me?'你 · '+g.score():(over()?'■ 终局':playing?'● 同步观战':'Ⅱ 暂停')+(fly?' · '+(round/30).toFixed(1)+' 秒':' · 第 '+round+' 步')
  if(!box)q('.trialTop small').textContent='#'+seed.toString(36).toUpperCase()
  if(me){
   drawBoard(board,g,true)
   q('.trialNote').textContent=(sport&&waiting&&!g.done?'已暂停，继续后再出发。':g.note)||(fly?'点画面或按空格起飞。':snake?'滑动或按方向键出发。':mine?'点格子打开，右键或切换标雷。':'方向键、WASD 或滑动棋盘。')
  }else lanes.forEach((lane,i)=>{
   const find=s=>lane.querySelector(s),a=actors[i]
   drawBoard(find('.trialBoard'),a,false,i)
   find('.pairName span').textContent=a.score()
   find('.pairMove').textContent=a.note||'准备就绪'


  })
  talk.sync(me||(!playing&&!over()))
  if(!me)talk.pair(chat,chat.l,chat.k,{...chat,fast:rates[rate]>=4&&!over(),instant:!playing&&!over()})
  if(me||(!replaying&&!simulated))arcGifts.trial(id,me?[player]:actors,me)
  day.state(over(),me||replaying,playing)
  seats.forEach((b,i)=>{
   b.setAttribute('aria-pressed',seat===i)
   b.disabled=me&&!g.done
   b.querySelector('small').textContent=actors[i].score()+(actors[i].done?' ✓':'')
  })
  q('[data-rest]').hidden=!sport||!me||!!g.done||!started
  q('[data-rest]').textContent=waiting?'继续挑战':'暂停挑战'
  q('[data-watch]').hidden=me
  q('[data-play]').hidden=!me||!!g.done
  q('[data-return]').hidden=!me
  q('[data-return]').textContent=g.done?'回到观战':'放弃并返回'
  q('[data-join]').textContent=me?'重新挑战':record?'再挑战一次':'挑战同一局'
  q('[data-run]').textContent=over()?'已结束':playing?'Ⅱ 暂停':'▶ 继续'
  q('[data-run]').disabled=q('[data-step]').disabled=over()
  q('[data-rate]').textContent=rates[rate]+'×'
  if(mine)q('[data-flag]').textContent=mark?'⚑ 标雷中 · 切回开格':'切换为标雷'
  q('.trialLine').textContent=record?(me&&g.done?'你的成绩 · ':'你的上次成绩 · ')+record.score():me?'个人挑战 · 独立计分':'双人观战 · 不影响存档'
  let summary=''
  if(over()&&(!me||g.done)){
   const scores=record?[...actors,record]:actors
   const order=scores.map((_,i)=>i).sort((a,b)=>compare(scores[a],scores[b]))
   summary=order.map((i,j)=>(j?compare(scores[i],scores[order[j-1]])?' ＞ ':' ＝ ':'')+names[i]).join('')
  }
  q('.trialRank').textContent=summary
 }
 let started=false,waiting=false,raf=0,stamp=0,elapsed=0
 function playWithFx(g,input,who,flag){
  const before=g.rank(),note=g.play(input,who,flag),after=g.rank()
  if(who===null||rates[rate]<=2){
   if(box&&after[1]<before[1])gameFx.hit(g.done?'bay':'push')
   else if(!box&&after[0]>before[0])gameFx.hit(snake?'bite':fly?'gate':mine?'mine':'merge',after[0]-before[0])
  }
  return note
 }
 function animate(now){
  const me=seat===2
  if(!dlg.open||(me?waiting||!started||player.done:!playing||over()))return
  elapsed+=Math.min(100,now-stamp)*(me?1:rates[rate]);stamp=now
  let changed=false
  while(elapsed>=active().delay()){
   elapsed-=active().delay()
   if(me){
    player.note=playWithFx(player,null,null)
    if(player.done){settle();render();return}
   }else{
    advance();react()
    if(over()){playing=false;render();return}
   }
   changed=true
  }
  if(changed)render()
  raf=requestAnimationFrame(animate)
 }
 function schedule(){
  if(roofHold(dlg,schedule))return
  cancelAnimationFrame(raf)
  if(sport){
   stamp=performance.now();elapsed=0
   if(seat===2?started&&!waiting&&!player.done:playing&&!over())raf=requestAnimationFrame(animate)
   return
  }
  clearTimeout(timer)
  if(playing&&!over()&&seat!==2)timer=setTimeout(tick,850/rates[rate])
 }
 function tick(){
  if(seat===2||!dlg.open)return
  advance();react()
  if(over())playing=false
  render();schedule()
 }
 function advance(){
  round++
  actors.forEach((g,i)=>{if(!g.done)g.note=playWithFx(g,null,i)})
 }
 function pause(){playing=false;clearTimeout(timer);cancelAnimationFrame(raf)}
 function start(fresh){
  if(box&&fresh&&(dlg.classList.contains('docked')||document.querySelector('.roofSlot[data-loading]')))level=pickRoofBox()
  talk.clear();pause()
  replaying=!fresh;simulated=false
  if(fresh){memory=arcMemory.round(id);seed=Math.floor(Math.random()*4294967296);record=null}
  seat=round=0;player=null;actors=[create(0),create(1)];playing=!over()&&!document.hidden
  seen=new Set();lastLead=0;react()
  if(fresh&&memory.opening&&!over())chat=memory.opening
  if(box)q('select').value=level
  render();schedule()
 }
 function watch(i){
  pause();seat=i;player=null;started=waiting=false;render()
 }
 function move(i,flag=mark){
  if(seat!==2||player.done)return
  if(sport){
   if(waiting||document.hidden||snake&&!started&&i===0)return
   if(fly)gameFx.hit('flap')
   player.steer(i)
   if(!started){started=true;player.note=fly?'飞向第一座信号塔':'出发！';render();schedule()}
   return
  }
  player.note=playWithFx(player,i,null,flag)
  if(player.done)settle()
  render()
 }
 function settle(){
   record=player
   // Resolve any remaining turns from the live states, without playback delays.
   if(!over())simulated=true
   while(!over())advance()
   memory.challenge(actors.map(a=>compare(player,a)))
   react()
 }
 function exit(){pause();dlg.close()}
 q('[data-exit]').onclick=exit
 q('[data-fresh]').onclick=()=>{if(box)level=(level+1)%cacheBox.levels.length;start(true)}
 if(box)q('select').onchange=e=>{level=+e.target.value;start(true)}
 q('[data-replay]').onclick=()=>start(false)
 q('[data-run]').onclick=()=>{if(playing)day.stop();playing=!playing;render();schedule()}
 q('[data-step]').onclick=()=>{day.stop();pause();tick()}
 q('[data-rate]').onclick=()=>{rate=(rate+1)%rates.length;render();schedule()}
 seats.forEach((b,i)=>b.onclick=()=>watch(i))
 q('[data-join]').onclick=()=>{
  pause();talk.clear();seat=2;mark=false;started=waiting=false;player=create(null)
  render();board.focus({preventScroll:true})
 }
 q('[data-return]').onclick=()=>watch(0)
 q('[data-rest]').onclick=()=>{waiting=!waiting;render();schedule();board.focus({preventScroll:true})}
 if(fly){
  board.onpointerdown=e=>{if(e.isPrimary&&e.button===0)move(1)}
  q('[data-flap]').onclick=()=>move(1)
 }else if(mine){
  q('[data-flag]').onclick=()=>{mark=!mark;render()}
  board.onclick=e=>{const btn=e.target.closest('button');if(btn)move(+btn.dataset.i)}
  board.oncontextmenu=e=>{e.preventDefault();const btn=e.target.closest('button');if(btn)move(+btn.dataset.i,true)}
 }else{
  q('[data-play]').onclick=e=>{const b=e.target.closest('button');if(b)move(+b.dataset.dir)}
  board.onpointerdown=e=>{if(seat===2){board.setPointerCapture(e.pointerId);touch=[e.clientX,e.clientY]}}
  board.onpointercancel=()=>touch=null
  board.onpointerup=e=>{
   if(!touch)return
   const x=e.clientX-touch[0],y=e.clientY-touch[1];touch=null
   if(Math.max(Math.abs(x),Math.abs(y))>=16)move(Math.abs(x)>Math.abs(y)?x>0?2:0:y>0?3:1)
  }
 }
 dlg.onkeydown=e=>{
  e.stopPropagation()
  if(e.target.tagName==='SELECT'||seat!==2||mine||e.ctrlKey||e.altKey||e.metaKey)return
  if(fly){
   if(['Space','ArrowUp','KeyW'].includes(e.code)&&!(e.code==='Space'&&e.target.tagName==='BUTTON')){e.preventDefault();if(!e.repeat)move(1)}
   return
  }
  const d=['arrowleft','arrowup','arrowright','arrowdown','a','w','d','s'].indexOf(e.key.toLowerCase())
  if(d>=0){e.preventDefault();move(d%4)}
 }
 function hide(){if(document.hidden&&!dlg.roofWaiting){pause();if(sport&&seat===2&&started)waiting=true;render()}}
 document.addEventListener('visibilitychange',hide)
 dlg.onclose=()=>{pause();document.removeEventListener('visibilitychange',hide);dlg.remove()}
 start(true);showGameSurface(dlg)
}
