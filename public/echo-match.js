// Both seats see the same growing prefix. Each keeps a separate, replayable recall stream.
function echoCourse(seed){
 function stream(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
 const random=stream(seed),seq=Array.from({length:12},()=>Math.floor(random()*4))
 function recall(k){
  const roll=stream(seed^(k?0xa75e8d29:0x31fc7a14))
  const responses=[]
  for(let n=1;n<=seq.length;n++){
   const answer=[]
   responses.push(answer)
   for(let j=0;j<n;j++){
    const x=seq[j],repeat=j>0&&x===seq[j-1],boundary=j%3===0&&j>0
    // Lumi sometimes skips a repeated window. Kestrel can transpose adjacent groups.
    const risk=Math.max(0,n-4)*.006*(k?(boundary?2.6:.8):(repeat?2.8:.8))
    let pick=x
    if(roll()<risk){
     const nearby=k?seq[j-1]:j+1<n?seq[j+1]:null
     pick=nearby!=null&&nearby!==x?nearby:(x^(k?2:1))
    }
    answer.push(pick)
    if(pick!==x)return {responses,rounds:n-1,extra:j}
   }
  }
  return {responses,rounds:seq.length,extra:0}
 }
 return {seq,actors:[recall(0),recall(1)]}
}
function echoMatch(session){
 const d=document.createElement('dialog'),names=['Lumi','Kestrel','你'],rates=[1,1.5,2,4]
 d.id='fists';d.className='trial paired echoMatch'
 d.innerHTML=`<header><button data-exit>‹ 游戏机</button><strong>窗灯回声 · 同场挑战</strong><button data-new>换一局</button></header>
 <div class="trialPlay"><div class="trialTop"><span></span>${arcDay.button}<small></small></div>
 <div class="pairStage">${names.slice(0,2).map(name=>`<div class="pairLane"><div class="pairName"><b>${name}</b><span></span></div>
 ${echoScene()}<div class="pairMove"></div><div class="pairChat"><picture class="actorBox"><img alt=""></picture><span></span></div></div>`).join('')}</div>
 <div class="echoSolo" hidden>${echoScene()}<div class="trialNote" aria-live="polite"></div></div>
 <div class="trialKeys" data-tv><button data-run></button><button data-step>单步</button><button data-speed></button><button data-replay>重播</button></div>
 <div class="trialKeys" data-person hidden><button data-pause>暂停</button><button data-return>回到观战</button></div></div>
 <div class="trialAside"><div class="trialRank" aria-live="polite"></div><div class="trialRule">每轮多亮一扇窗，共 12 轮。先比通过轮数，再比失误前答对的步数。</div>
 <div class="trialActions"><button data-join>挑战同一局</button></div></div>`
 document.body.append(d)
 const q=s=>d.querySelector(s),lanes=[...d.querySelectorAll('.pairLane')]
 const speech=arcTalk.create(d,lanes.map(el=>el.querySelector('.pairChat span')),i=>lanes[i].querySelector('img'))
 const views=[...lanes,q('.echoSolo')].map(el=>({cells:[...el.querySelectorAll('.echoGrid button')],line:el.querySelector('.echoLine')}))
 let seq,actors,frames,index,speed=0,running,solo=false,phase,n,pos,record,timer,dim,paused=false
 const compare=(a,b)=>b.rounds-a.rounds||b.extra-a.extra
 const score=r=>r.rounds+' 轮'+(r.extra?' + '+r.extra+' 步':'')
 function podium(rows){
  const order=rows.map((_,i)=>i).sort((a,b)=>compare(rows[a],rows[b]))
  return order.map((i,j)=>(j?compare(rows[order[j-1]],rows[i])?' ＞ ':' ＝ ':'')+names[i]).join('')
 }
 function dialogue(f){
  const [a,b]=actors,done=actors.map(r=>r.rounds<f.n&&f.type==='clear'||r.rounds<f.n-1)
  if(f.end){
   if(a.rounds===12&&b.rounds===12)return ['十二轮！我们一起记住啦！','嗯。一扇都没落下。','开怀笑','08']
   if(!compare(a,b))return ['怎么连忘记的地方都一样呀？','建议下次分开忘。','憋笑','11']
   return compare(a,b)<0?['下一局我教你编个故事记吧。','好。主角我要当红隼。','温柔浅笑','08',['那我呢？','坐在窗边等我回来。']]:['你把顺序写在手心里了？','没有。手心里是你画的苹果。','疑惑','07',['你还没洗掉呀？','等它熟。'],'palm']
  }
  if(done[0]&&f.n>a.rounds+1&&f.n%2===0)return ['你连我忘的那一步都记住了！','嗯，刚才特意多看了一眼。','开怀笑','08']
  if(done[1]&&f.n>b.rounds+1&&f.n%2===0)return ['你是不是也在偷偷跟着记？','……我在给你核对。','憋笑','07']
  if(done[0])return ['我来帮你数，你继续！','那就小声一点。','温柔浅笑','06']
  if(done[1])return ['这回换你看着我啦。','嗯。我先不报答案。','期待','08']
  if(f.n===1)return ['对面有扇窗在跟我们打招呼。','那就照它的样子回一遍。','期待','08']
  if(f.n===2)return ['我把每盏灯都记成一样东西。','台灯、盆栽、电脑、热茶？','开怀笑','03']
  if(f.n===3)return ['对！然后把它们编进故事里。','我先记三个一组。','期待','06']
  if(seq[f.n-1]===seq[f.n-2]&&f.type!=='show')return ['同一扇亮了两下，差点漏掉。','我给它数了两拍。','疑惑','03']
  return [
   ['我讲到哪儿了？','我只记了灯，没记剧情。','憋笑','11'],
   ['你一直在点头诶。','……在打拍子。','开怀笑','07'],
   ['等会儿一起喝杯热茶？','好，先别让我想到四号窗。','温柔浅笑','04',['那换成热水？','……还是那只杯子。']],
   ['我现在闭眼都能看见这栋楼。','先睁开，下一盏要亮了。','闭眼满足','06'],
   ['记完这一串，故事就写完了。','结尾给我留一句。','期待','08']
  ][(f.n-4)%5]
 }
 function build(){
  frames=[]
  for(let r=1;r<=seq.length;r++){
   const answers=actors.map(a=>a.responses[r-1]||[])
   for(let j=0;j<r;j++)frames.push({type:'show',n:r,j})
   frames.push({type:'ready',n:r})
   for(let j=0;j<Math.max(...answers.map(a=>a.length));j++)frames.push({type:'answer',n:r,j})
   const end=actors.every(a=>a.rounds<r)||r===seq.length
   frames.push({type:'clear',n:r,end})
   if(end)break
  }
 }
 function stop(){clearTimeout(timer);clearTimeout(dim)}
 function resetLights(v){
  v.cells.forEach(b=>{b.classList.remove('lit','miss','correct');b.disabled=true})
 }
 function light(v,x,correct=x){
  if(x===correct)v.cells[x].classList.add('lit')
  else{v.cells[x].classList.add('miss');v.cells[correct].classList.add('correct')}
 }
 function dark(){views.forEach(v=>v.cells.forEach(b=>b.classList.remove('lit')))}
 function controls(){
  const f=frames[index]
  day.state(f.end,solo||replaying,running)
  q('[data-run]').textContent=f.end?'已结束':running?'Ⅱ 暂停':'▶ 继续'
  q('[data-run]').disabled=q('[data-step]').disabled=!!f.end
  q('[data-speed]').textContent=rates[speed]+'×'
  q('[data-join]').textContent=solo||record?'重新挑战':'挑战同一局'
 }
 function paint(sound=true){
  const f=frames[index]
  if(!replaying&&f.type==='clear')arcGifts.grant(3,Math.min(f.n,Math.max(...actors.map(a=>a.rounds))),'一起观战',seq)
  const note=replaying?null:f.end?memory.finish(compare(...actors),actors.map(a=>a.rounds)):f.n===1?memory.opening:null
  const talk=note?[note.l,note.k,...note.faces,note.follow]:dialogue(f)
  q('.trialTop span').textContent='第 '+f.n+' / 12 轮 · '+({show:'看灯',ready:'准备回应',answer:'同步回应',clear:f.end?'终局':'本轮结束'})[f.type]
  q('.trialRank').textContent=f.end?podium(record?[...actors,record]:actors):''
  lanes.forEach((el,i)=>{
   const v=views[i],a=actors[i],answer=a.responses[f.n-1],previous=a.rounds<f.n-1
   const wrong=a.rounds===f.n-1&&(f.type==='clear'||f.type==='answer'&&f.j>=a.extra)
   const find=s=>el.querySelector(s)
   resetLights(v)
   let label='',note=''
   if(previous||wrong){
    const step=a.extra,x=a.responses[a.rounds][step]
    light(v,x,seq[step])
    label='第 '+(a.rounds+1)+' 轮 · 第 '+(step+1)+' 步'
    note='点了 '+(x+1)+' 号 · 应为 '+(seq[step]+1)+' 号'
   }else if(f.type==='ready'){label='轮到她们啦';note='按顺序回应'}
   else if(f.type==='clear'){label='✦ 收到回声 ✦';note='这一轮全对'}
   else{
    const x=f.type==='show'?seq[f.j]:answer[f.j]
    light(v,x);label=(f.type==='show'?'亮灯':'回应')+' · '+(f.j+1)+' / '+f.n;note='0'+(x+1)+' 号窗'
   }
   v.line.textContent=label;find('.pairMove').textContent=note
   find('.pairName span').textContent=wrong||previous?score(a):'通过 '+(f.n-(f.type==='clear'?0:1))+' 轮'


  })
  speech.sync(!running&&!f.end)
  speech.pair(talk[0],talk[0],talk[1],{onLine:note?.onLine,instant:!running&&!f.end,follow:talk[4],faces:talk.slice(2,4),scene:talk[5],fast:speed===3&&!f.end})
  if(sound&&f.type==='show')gameFx.hit('light',seq[f.j])
  controls()
 }
 function schedule(){
  if(roofHold(d,schedule))return
  stop()
  const f=frames[index]
  if(!running||f.end||solo)return
  const t=({show:570,ready:700,answer:510,clear:1400})[f.type]/rates[speed]
  dim=setTimeout(dark,t*.65)
  timer=setTimeout(next,t)
 }
 function next(){
  if(solo||frames[index].end)return
  index++;if(frames[index].end)running=false
  paint();schedule()
 }
 function watch(starting=false){
  stop();solo=false;running=starting===true&&!document.hidden;paused=false
  q('.pairStage').hidden=q('[data-tv]').hidden=false
  q('.echoSolo').hidden=q('[data-person]').hidden=true
  paint(false)
 }
 const day=arcDay.watch(d,3,speech,()=>start(true),session)
 let memory,replaying
 function start(fresh){
  replaying=!fresh
  if(fresh)memory=arcMemory.round(3)
  if(fresh){
   const seed=Math.floor(Math.random()*4294967296)
   ;({seq,actors}=echoCourse(seed));build();record=null
   q('.trialTop small').textContent='#'+seed.toString(36).toUpperCase()
  }
  index=0;speech.clear();watch(true);schedule()
 }
 const user=views[2],hint=q('.trialNote')
 function playback(){
  stop();resetLights(user);pos=0;phase='watch'
  q('.trialTop span').textContent='第 '+n+' / 12 轮 · 看灯'
  user.line.textContent='请记住亮灯顺序';hint.textContent='等它闪完，再按顺序回应。'
  let j=0
  function pulse(){
   if(paused||!solo)return
   if(j===n){
    phase='input';user.cells.forEach(b=>b.disabled=false)
    q('.trialTop span').textContent='第 '+n+' / 12 轮 · 轮到你'
    user.line.textContent='回应 · 0 / '+n;hint.textContent='点窗户或按数字 1–4';return
   }
   const x=seq[j++]
   light(user,x);gameFx.hit('light',x)
   user.line.textContent='0'+(x+1)+' 号窗 · '+j+' / '+n
   dim=setTimeout(dark,345);timer=setTimeout(pulse,570)
  }
  const begin=()=>{timer=setTimeout(pulse,420)}
  if(!roofHold(d,begin))begin()
 }
 function pick(x){
  if(!solo||phase!=='input'||paused)return
  stop();dark();light(user,x,seq[pos])
  const ok=x===seq[pos]
  if(ok){pos++;gameFx.hit('light',x)}
  else tap(.58)
  if(ok&&pos===n)arcGifts.grant(3,n,'同场挑战',seq)
  if(!ok||pos===seq.length){
   phase='end';record={rounds:ok?n:n-1,extra:ok?0:pos}
   memory.challenge(actors.map(a=>compare(record,a)))
   user.cells.forEach(b=>b.disabled=true)
   user.line.textContent=seq.slice(0,n).map(i=>i+1).join(' › ')
   hint.textContent=ok?'十二轮全部答对！':'第 '+(pos+1)+' 步点了 '+(x+1)+' 号，应为 '+(seq[pos]+1)+' 号。'
   q('.trialTop span').textContent='你的成绩 · '+score(record)
   q('.trialRank').textContent=podium([...actors,record])+' · Lumi '+score(actors[0])+' / Kestrel '+score(actors[1])
   q('[data-pause]').hidden=true
   return
  }
  dim=setTimeout(dark,145)
  user.line.textContent='已回应 · '+pos+' / '+n
  if(pos===n){
   phase='clear';user.cells.forEach(b=>b.disabled=true)
   hint.textContent='第 '+n+' 轮完成！';n++;timer=setTimeout(playback,980)
  }
 }
 function pause(){
  day.stop();stop()
  if(!solo){running=false;speech.sync(!frames[index].end);controls();return}
  if(phase==='end')return
  paused=true;resetLights(user);q('[data-pause]').textContent='继续'
  hint.textContent='继续时重播本轮灯光';user.line.textContent='已暂停'
 }
 function hidden(){if(document.hidden&&!d.roofWaiting)pause()}
 function join(){
  pause();speech.clear();solo=true;paused=false;n=1
  q('.pairStage').hidden=q('[data-tv]').hidden=true
  q('.echoSolo').hidden=q('[data-person]').hidden=q('[data-pause]').hidden=false
  q('[data-pause]').textContent='暂停';q('.trialRank').textContent=''
  controls();playback()
 }
 user.cells.forEach((b,i)=>b.onclick=()=>pick(i))
 q('[data-join]').onclick=join
 q('[data-return]').onclick=watch
 q('[data-pause]').onclick=()=>{
  if(!paused)return pause()
  paused=false;q('[data-pause]').textContent='暂停';playback()
 }
 q('[data-exit]').onclick=()=>d.close()
 q('[data-new]').onclick=()=>start(true)
 q('[data-replay]').onclick=()=>start(false)
 q('[data-run]').onclick=()=>{if(running)day.stop();running=!running;speech.sync(!running);controls();if(running)paint(false);schedule()}
 q('[data-step]').onclick=()=>{pause();next()}
 q('[data-speed]').onclick=()=>{speed=(speed+1)%rates.length;controls();schedule()}
 d.onkeydown=e=>{
  e.stopPropagation()
  if(!e.repeat&&/^[1-4]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey)pick(+e.key-1)
 }
 document.addEventListener('visibilitychange',hidden)
 d.onclose=()=>{stop();document.removeEventListener('visibilitychange',hidden);d.remove()}
 showGameSurface(d);start(true)
}
