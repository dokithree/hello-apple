const rps=(()=>{
 const hands=['石头','布','剪刀'],ids=[0,1,2],zero=()=>[0,0,0],sum=a=>a.reduce((x,y)=>x+y,0)
 const norm=a=>a.map(x=>x/sum(a)),clamp=x=>Math.min(100,Math.max(0,x))
 const best=a=>a.indexOf(Math.max(...a))
 function draw(p,rng=Math.random){let u=rng();return ids.find(i=>(u-=p[i])<0)??2}
 const key='arc.kestrel.v1'
 // Each reset changes the storage address, even for tabs mid-reveal.
 function playerKey(){try{return localStorage.getItem(key+'.active')||key}catch{return key}}
 const blank=()=>({all:zero(),first:zero(),final:zero(),after:[zero(),zero(),zero()],style:Array(8).fill(0),layers:zero(),games:0,wins:0})
 function read(keyName=key){try{return JSON.parse(localStorage.getItem(keyName))||blank()}catch{return blank()}}
 const triple=a=>[0,2,1].map(i=>hands[i]+' '+a[i]).join('  ')
 function memory(cmd){
  const data=read(playerKey())
  if(cmd==='memory kestrel reset')return '仅清除本浏览器中的 Kestrel 猜拳记忆和交手统计。确认请输入 memory kestrel reset yes'
  if(cmd==='memory kestrel reset yes'){
   try{const old=playerKey();localStorage.setItem(key+'.active',key+'.'+crypto.randomUUID());localStorage.removeItem(old);return 'Kestrel · 那么，重新认识一下吧。以上。'}catch{return '无法清除本地数据。'}
  }
  return 'Kestrel · 猜拳档案\n交手 '+data.games+' 场 · 你赢了 '+data.wins+' 场\n开局  '+triple(data.first)+'\n决胜  '+triple(data.final)+'\n习惯权重  '+triple(data.all.map(n=>n.toFixed(1)))+'\n清除记忆  memory kestrel reset'
 }
 function lumi(history,rng){
  const base=[2,2,2],one=zero(),two=zero()
  history.forEach((x,i)=>{
   base[x]++
   if(i&&history[i-1]===history.at(-1))one[x]+=3
   if(i>=2&&history[i-2]===history.at(-2)&&history[i-1]===history.at(-1))two[x]+=6
  })
  const p=norm(ids.map(i=>base[i]+one[i]+two[i])),guess=draw(p,rng)
  return {base,one,two,p,guess,hand:(guess+1)%3}
 }
 const traits=['重复','顺循环','逆循环','模仿','反击','胜留','败换','偏好']
 function mind(key=playerKey(),snapshot){
  const stale=()=>key!=='arc.kestrel.vsLumi.1'&&key!==playerKey()
  const {d,recent,mood}=snapshot?structuredClone(snapshot):{d:read(key),recent:[],mood:[45,12,0]}
  function predict(first,final,rng){
   const prev=recent.at(-1),a=prev?.a,b=prev?.b
   const counts=zero();recent.forEach(r=>counts[r.a]++)
   const candidates=prev?[a,(a+1)%3,(a+2)%3,b,(b+1)%3,prev.result===1?a:null,prev.result===2?-1:null,best(counts)]:[]
   const active=candidates.map((move,i)=>{
    const fit=recent.reduce((s,r,j)=>s+(r.fits[i]||0)*.84**(recent.length-1-j),0)
    return {i,move,weight:Math.exp(Math.min(4,fit*.65+d.style[i]*.35))}
   }).filter(r=>r.move!==null)
   const short=[.3,.3,.3]
   active.forEach(r=>ids.forEach(i=>short[i]+=r.weight*(r.move===-1?(i===a?0:.5):+(i===r.move))))
   const freq=arr=>norm(arr.map(v=>v+1))
   const mix=(p,q,w)=>ids.map(i=>p[i]*(1-w)+q[i]*w)
   let long=freq(d.all)
   if(prev)long=mix(long,freq(d.after[prev.result]),.5)
   if(first)long=mix(long,freq(d.first),.85)
   if(final)long=mix(long,freq(d.final),.8)
   const [confidence,doubt,confusion]=mood
   const weights=!prev?[.8,0,.2]:confusion>65?[.2,.3,.5]:doubt>60?[.15,.7,.15]:[.35,.55,.1]
   const raw=ids.map(i=>weights[0]*long[i]+weights[1]*norm(short)[i]+weights[2]/3)
   const p=norm(raw.map(x=>x**(1+confidence/40)))
   const depth=norm([3,.25+doubt/22,.12+doubt/55].map((v,i)=>v*Math.exp(d.layers[i]*.28)))
   const layer=draw(depth,rng),forecast=ids.map(i=>p[(i+layer)%3])
   const guess=draw(forecast,rng)
   return {first,final,guess,hand:(guess+1)%3,p,layer,forecast,depth,weights,mood:mood.slice(),candidates,active:active.sort((a,b)=>b.weight-a.weight),context:(final?d.final:first?d.first:[]).slice(),games:d.games}
  }
  function learn(lock,a,result,ended){
   if(stale())return
   const prev=recent.at(-1)
   for(const arr of [d.all,...d.after])ids.forEach(i=>arr[i]*=.995)
   d.all[a]++
   if(prev)d.after[prev.result][a]++
   if(lock.first)d.first[a]++
   if(lock.final)d.final[a]++
   const fits=lock.candidates.map(m=>m===null?0:m===-1?(a!==prev.a ? .5:-1):m===a?1:-.5)
   d.style=d.style.map((v,i)=>v*.93+(fits[i]||0))
   d.layers=d.layers.map((v,i)=>v*.91+lock.p[(a+i)%3]-1/3)
   const hit=lock.guess===a
   mood[0]=clamp(mood[0]+(hit?12:-7))
   mood[1]=clamp(mood[1]+(hit?(lock.layer?9:-10):Math.max(...lock.forecast)>.52?23:8))
   mood[2]=clamp(mood[2]+(hit?-32:14))
   recent.push({a,b:lock.hand,result,fits});if(recent.length>12)recent.shift()
   if(ended){d.games++;if(result===1)d.wins++}
   if(!snapshot)try{localStorage.setItem(key,JSON.stringify(d))}catch{}
  }
  return {predict,learn,mood,stale,snapshot:()=>structuredClone({d,recent,mood})}
 }
 const icons=[
 ['00111100','01111110','11111111','11111111','01111111','00111110','00111100'],
 ['00101000','10101010','11111110','11111111','11111110','01111100','00111000'],
 ['01000010','01100110','00111100','01111110','01111111','01111110','00111100']]
 function icon(i){
  const path=icons[i].flatMap((row,y)=>[...row].map((v,x)=>v==='1'?'M'+x+' '+y+'h1v1h-1Z':'')).join('')
  return '<svg aria-hidden="true" viewBox="0 0 8 7" shape-rendering="crispEdges"><path fill="currentColor" d="'+path+'"/></svg>'
 }
 function preview(el,t){
  el.className='demo fistDemo'
  el.innerHTML='<div>'+icon(t%3)+'</div><small>VS</small><div>'+icon((t+1+t%2)%3)+'</div>'
 }
 function open(){
  const dlg=document.createElement('dialog')
  dlg.id='fists'
  dlg.innerHTML=`<header><button data-back>‹ 游戏机</button><strong>猜拳</strong><span>先得 5 分</span></header>
  <div class="fwrap"><div class="duel">
  <div class="rivals"><button>Lumi</button><button>Kestrel</button></div>
  <div class="match"><div>你<b></b></div><picture class="actorBox"><img alt=""></picture><div><span></span><b></b></div></div>
  <div class="voice"></div><div class="moves"></div>
  <div class="choices">${[0,2,1].map(i=>'<button data-m="'+i+'">'+icon(i)+hands[i]+'</button>').join('')}</div>
  <button class="again" hidden>再来一场</button>
  </div><div class="recap"><div class="rtitle">出拳记录 <button class="inspect" disabled>查看思考</button></div>
  <small class="legend">回合　 你　 对手　 胜负</small><div class="rows"></div><small></small></div></div>
  <div class="thought" hidden><button class="dismiss">收起 ×</button><div class="report"></div></div>`
  document.body.append(dlg)
  const q=s=>dlg.querySelector(s),all=s=>[...dlg.querySelectorAll(s)]
  let k=mind()
  const log=[],pct=n=>Math.round(n*100)+'%'
  let rival=0,user,opp,lock,over,busy,timer
  const name=()=>rival?'Kestrel':'Lumi'
  let faceTimer
  function face(l,id){
   clearTimeout(faceTimer)
   const img=q('img'),src=rival?'home-k/'+id+'.webp':'home-faces/'+l+'.webp'
   img.alt=name();img.src=portraits.idle(src)
   if(!portraits.calm(src))faceTimer=setTimeout(()=>{
    if(dlg.open&&img.getAttribute('src')===src)face('期待','06')
   },Math.max(5200,portraits.duration(src)+200))
  }
  function speak(t){
   const el=q('.voice'),i=+!!rival
   el.textContent=arcTalk.voice(i,t)
   if(dlg.open)chatter.speak(dlg,el,i,el.textContent,{face:q('img')})
  }
  function tally(){
   all('.match b').forEach((b,i)=>b.textContent=[user,opp][i])
   q('.match span').textContent=name()
  }
  function prepare(){
   lock=rival?k.predict(!log.length,user===4&&opp===4):lumi(log.map(x=>x.a))
   q('.moves').textContent='第 '+(log.length+1)+' 手　·　对方已锁定'
   if(rival&&lock.final){
    const n=sum(lock.context),i=best(lock.context)
    speak(n?'决胜时，你有 '+lock.context[i]+' / '+n+' 次出了'+hands[i]+'。':'决胜局。我已经选好了。')
    face('认真思考','11')
   }
  }
  function reset(i){
   if(k.stale())k=mind()
   stopRace?.();predicted=-1;dlg.querySelectorAll('.arrowB').forEach(b=>b.remove());clearTimeout(timer);rival=i;log.length=0;user=opp=0;over=busy=false
   all('.rivals button').forEach((b,j)=>{b.disabled=false;b.setAttribute('aria-pressed',i===j)})
   q('.rows').textContent='平局不计分，双方同时亮拳。'
   q('.inspect').disabled=true;q('.again').hidden=true;q('.choices').hidden=false
   q('.recap small:last-child').textContent=rival?'保留长期习惯 · 近 12 手仅本次有效':'每场重新学习 · 三层计数'
   face('期待','06');tally();prepare()
   speak(rival?(lock.games?'第 '+(lock.games+1)+' 场。我还记得你的习惯。':'让我看看你的开局。'):'石头，剪刀，布！你先猜猜我要出什么？')
  }
  function inspect(i){
   const r=log[i];if(!r)return

   const p=r.forecast||r.p
   const detail=rival?
   '<p>自信 '+r.mood[0]+'　怀疑 '+r.mood[1]+'　困惑 '+r.mood[2]+'</p><p>长期 / 近期 / 随机　'+r.weights.map(pct).join(' / ')+'</p><p>'+(!r.active.length?'参考开局偏好': '行为假设相对权重　'+r.active.slice(0,3).map(s=>traits[s.i]+' '+pct(s.weight/sum(r.active.map(t=>t.weight)))).join(' · '))+'</p><p>策略概率　'+r.depth.map(pct).join(' / ')+'<br>本手采用 '+['直接预测','反预测','再反预测'][r.layer]+'，下表为修正前后概率。</p>':
   '<p>基础分从 2 开始，同一手势每次加 1。匹配上一手加 3，匹配前两手加 6。</p>'
   q('.report').innerHTML='<strong>'+name()+' · 第 '+(i+1)+' 手</strong>'+detail+
   '<table><thead><tr><th>手势</th>'+(rival?'<th>初判</th>':'<th>基础</th><th>一阶</th><th>二阶</th>')+'<th>预测</th></tr></thead><tbody>'+
   [0,2,1].map(j=>'<tr><td>'+hands[j]+'</td>'+(rival?'<td>'+pct(r.p[j])+'</td>':[r.base,r.one,r.two].map(x=>'<td>'+x[j]+'</td>').join(''))+'<td>'+pct(p[j])+'</td></tr>').join('')+'</tbody></table>'+
   '<p>按概率抽中「'+hands[r.guess]+'」 → 出「'+hands[r.hand]+'」<br>你出了「'+hands[r.a]+'」 · '+(r.a===r.guess?'预测命中':'未命中')+'</p>'
   dlg.scrollTop=0;q('.thought').hidden=false;q('.dismiss').focus()
  }
  function cleared(){
   if(!rival||!k.stale())return false
   reset(1);all('[data-m]').forEach(b=>b.disabled=false)
   speak('记忆已清除，这场从头开始。')
   return true
  }
  let predicted=-1,stopRace
  function play(a){
   if(over||busy||!q('.thought').hidden||cleared())return
   stopRace?.();busy=true;chatter.stop(dlg);gameFx.hit('ready')
   all('.rivals button').forEach(b=>b.disabled=true)
   const r=lock,result=(a-r.hand+3)%3
   q('.moves').textContent='石头 · 剪刀 · 布！'
   timer=setTimeout(()=>{
    if(cleared())return
    gameFx.hit('hand');gameFx.shine(q('.moves'))
    if(result===1)user++
    if(result===2)opp++
    over=user===5||opp===5
    if(rival)k.learn(r,a,result,over)
    log.push({...r,a});tally()
    const i=log.length-1
    const row=document.createElement('button')
    row.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small><span>'+hands[a]+'</span><span>'+hands[r.hand]+'</span><em>'+['平','胜','负'][result]+'</em>'
    row.className='round result'+result;row.onclick=()=>inspect(i)
    if(!i)q('.rows').replaceChildren()
    q('.rows').prepend(row);q('.rows').scrollTop=0
    q('.inspect').disabled=false
    q('.moves').textContent=hands[a]+'　对　'+hands[r.hand]+'　·　'+['平局','你赢了','你输了'][result]
    const [cf,db,conf]=k.mood
    face(['疑惑','鼓脸生气','开怀笑'][result],conf>60?'13':db>60?'11':cf>70?'08':['03','05','08'][result])
    if(over){
     busy=false;q('.choices').hidden=true;q('.again').hidden=false
     all('.rivals button').forEach(b=>b.disabled=false)
     speak(user===5?(rival?'你赢了。下次我会记住的。':'你赢啦！再来一场嘛~'):(rival?'比赛结束，胜者是我。':'我先到五分啦！'))
     arcGifts.grant(6,5)
     if(user===5)try{localStorage.rpsWins=(+localStorage.rpsWins||0)+1}catch{}
     return
    }
    speak(rival?(conf>60?'我需要重新评估你的策略。':db>60?'你在故意误导我。':['平局。继续。','这次是我低估你了。','预测命中。'][result]):['咦，想到一起去了！','你是不是故意让我记住的呀？','我好像找到规律了！'][result])
    if(predicted>=0){speak(a!==predicted?(rival?'样本已被污染。以上。':'哈哈，猜错啦！'):(rival?'预测正确。以上。':'还真被她猜到了！'));predicted=-1}
    else if(i>=2&&log[i-1].a===a&&log[i-2].a===a&&log[i-3]?.a!==a){
     predicted=a;stopRace=living.race(dlg,a,()=>face('期待','06'));q('.voice').textContent='Lumi　他是不是又要出'+hands[a]+'了？'
    }
    timer=setTimeout(()=>{prepare();busy=false},490)
   },210)
  }
  all('.rivals button').forEach((b,i)=>b.onclick=()=>reset(i))
  all('[data-m]').forEach(b=>b.onclick=()=>{if(!busy){cursor=all('[data-m]').indexOf(b);highlight();play(+b.dataset.m)}})
  q('.again').onclick=()=>reset(rival)
  q('.inspect').onclick=()=>inspect(log.length-1)
  q('.dismiss').onclick=()=>{q('.thought').hidden=true;q('.inspect').focus()}
  function leave(){clearTimeout(faceTimer);clearTimeout(timer);dlg.close();dlg.remove()}
  q('[data-back]').onclick=leave
  dlg.oncancel=e=>{e.preventDefault();if(!q('.thought').hidden)q('.dismiss').click();else leave()}
  dlg.onkeydown=e=>{e.stopPropagation();if(!e.repeat&&/^[123]$/.test(e.key))play([0,2,1][e.key-1])}
  let cursor=0
  function highlight(){all('[data-m]').forEach((b,i)=>b.classList.toggle('aim',i===cursor))}
  attachPocket(dlg,{labels:['出拳','思考'],freeze(){},exit:leave,blocked:()=>!q('.thought').hidden,back:()=>q('.dismiss').click(),
   move(d){if(!busy&&!over){cursor=(cursor+(d<2?2:1))%3;highlight()}},
   a(){if(over)reset(rival);else all('[data-m]')[cursor].click()},b(){if(!busy)q('.inspect').click()}})
  dlg.showModal();reset(0);highlight()
 }
 return {open,preview,memory,lumi,icon,hands,versusLumi:snapshot=>mind('arc.kestrel.vsLumi.1',snapshot)}
})()
