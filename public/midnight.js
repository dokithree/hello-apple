// Both scenes use local time. Only archived episodes have a separate playhead.
const midnight=(()=>{
 const colors=['#ffcb80','#9edfff','#ffa4bd','#bcf396']
 const positions=[[.24,.33],[.76,.28],[.42,.24],[.62,.37]]
 function clock(ms=Date.now()){
  const year=2027
  return {year,elapsed:ms-new Date(year,0,1).getTime()}
 }
 const season=()=>{const {elapsed}=clock();return elapsed>=-7*86400000&&elapsed<7*86400000}
 const key='apple.wish.2027'
 function wish(){try{return localStorage.getItem(key)||''}catch{return ''}}
 let heard=0,dispose
 function boom(){
  if(!audible||preferences.state.muted||!preferences.state.world||document.hidden||!awake())return
  // A distant, low-passed burst of noise with a short, soft tail.
  const c=soundContext,buf=c.createBuffer(1,Math.floor(c.sampleRate*.94),c.sampleRate),data=buf.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),t=c.currentTime
  src.buffer=buf;filter.type='lowpass';filter.frequency.value=560
  filter.frequency.exponentialRampToValueAtTime(110,t+.6)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.54,t+.018)
  gain.gain.exponentialRampToValueAtTime(.001,t+.92)
  src.connect(filter);filter.connect(gain);gain.connect(channels.world);shortSounds.add(src);src.start()
  const hush=()=>{if(document.hidden)src.stop()}
  document.addEventListener('visibilitychange',hush)
  src.onended=()=>{shortSounds.delete(src);document.removeEventListener('visibilitychange',hush);gain.disconnect()}
 }
 function skyShow(host,room){
  const sky=document.createElement('div')
  sky.className='yearSky';sky.setAttribute('aria-hidden','true')
  host.append(sky)
  const shells=colors.map(color=>{
   const el=document.createElement('b');el.style.color=color;sky.append(el);return el
  })
  const still=preferences.motion
  let last=-1
  function draw(ms){
   const frame=ms<0||ms>=4300?-1:still.matches?100:Math.floor(ms/85)
   if(frame===last)return
   last=frame
   if(room){
    host.classList.toggle('litYear',frame>=0)
    host.style.setProperty('--flare',colors[frame===100?0:Math.min(3,Math.floor(frame/10))]||'transparent')
   }
   shells.forEach((el,i)=>{
    const p=frame===100?7:frame-10*i
    if(p<0||p>18){el.textContent='';return}
    const [x,y]=room?positions[i]:[[.14,.22],[.86,.19],[.83,.78],[.16,.75]][i]
    el.style.left=x*100+'%';el.style.top=y*100+'%'
    el.style.opacity=p>11?(19-p)/8:1
    const grid=Array.from({length:11},()=>Array(23).fill(' '))
    if(p<3){grid[9-p*2][11]='*';grid[10-p*2][11]='.'}
    else for(let a=0;a<24;a++){
     const angle=a*Math.PI/12+i*.3,r=(a%2?.62:1)*(1+9*(1-Math.exp(-(p-3)/4)))
     const u=Math.round(11+r*Math.cos(angle)),v=Math.round(5+.46*r*Math.sin(angle)+Math.max(0,p-10)*.27)
     if(grid[v])grid[v][u]=p>12?'.':'*+.'[(a+p)%3]
    }
    el.textContent=grid.map(r=>r.join('')).join('\n')
   })
  }
  return draw
 }
 function attach(host,render,room=false){
  const draw=skyShow(host,room)
  let manual=0,suppressed=0,active=false,played=false,timer,closed=false
  const blocked=()=>document.hidden||document.querySelector('dialog:modal')
  function tick(){
   clearTimeout(timer)
   if(closed||!host.isConnected)return
   const now=Date.now(),{year,elapsed}=clock(now)
   const live=elapsed>=-10000&&elapsed<14800
   if(live){manual=0}
   if(blocked()){manual=0;if(live)suppressed=year}

   if(manual&&now-manual>=4300)manual=0
   const show=live&&suppressed!==year
   const t=elapsed
   const phase=manual?now-manual:show?t:-1
   if(phase>=300&&phase<650&&!blocked()){
    if(manual){if(!played){played=true;boom()}}
    else if(heard!==year){heard=year;boom()}
   }
   if(room) {
    const festive=show||elapsed>=-120000&&elapsed<14800&&!blocked()
    if(holiday!==festive)window.dispatchEvent(new CustomEvent('apple:year',{detail:festive}))
   }
   draw(phase)
   render({year,elapsed,show,t,active})
   active=show
   if(!document.hidden)timer=setTimeout(tick,show||manual?65:250)
  }
  function stop(){
   if(!active)return
   suppressed=clock().year
   tick()
  }



  function visible(){
   if(document.hidden){manual=0;stop()}
   else {const {elapsed,year}=clock();if(elapsed>=0&&elapsed<14800)suppressed=year}
   tick()
  }
  document.addEventListener('visibilitychange',visible)
  dispose=()=>{if(room&&holiday)window.dispatchEvent(new CustomEvent('apple:year',{detail:false}));closed=true;clearTimeout(timer);document.removeEventListener('visibilitychange',visible)}
  tick()
  return {stop,burst(){if(!active){manual=Date.now();played=false;tick()}}}
 }
 function special(stage){
  stage.innerHTML=`<div class="sparks" aria-hidden="true"><i class="meteor"></i></div>
  <div class="roofTime"><div class="yearLine"></div><div class="digits" role="timer"></div><div class="welcome" hidden>新年快乐！</div></div>
  <div class="roofMenu"><button data-boom><b>✦</b>放一束烟花</button><button data-playroof><b>▷</b>看她们玩</button><button data-year><b>◷</b><span>聊聊明年</span></button><button data-wish><b>✉</b><span>写下愿望</span></button></div>
  <div class="turnYear" hidden><strong></strong><span></span></div>
  <div class="replayControls" hidden><button data-stop>结束回放</button></div>
  <dialog class="letter"><header>✉　寄给明年<button aria-label="关闭愿望">×</button></header><textarea rows="4" maxlength="120" aria-label="给明年的愿望" placeholder="明年的这个时候……"></textarea><div><span>只保存在本机浏览器</span><output></output></div><footer><button data-delete>删除</button><button data-send>寄给明年 ›</button></footer></dialog>
  <div class="yearPair"><button aria-label="和 Lumi 说话"><img src="home-faces/期待.webp" alt="Lumi"></button><button aria-label="和 Kestrel 说话"><img src="home-k/08.webp" alt="Kestrel"></button><i aria-hidden="true" class="miniPad"></i></div>
  <small class="roofSpeech" aria-live="polite"></small><div class="skyInk" aria-hidden="true"></div>`
  const q=s=>stage.querySelector(s)
  const stars=q('.sparks'),title=q('.yearLine'),digits=q('.digits'),welcome=q('.welcome'),pair=q('.yearPair'),label=q('.roofSpeech')
  const fire=q('[data-boom]'),play=q('[data-playroof]'),yearBtn=q('[data-year]')
  const faces=[...pair.querySelectorAll('img')]
  for(let i=1;i<=76;i++){
   const star=document.createElement('i')
   star.style.cssText='left:'+i*137.53%100+'%;top:'+i*i*1.31%100+'%;opacity:'+(i%6+1)/9
   stars.append(star)
  }
  const fields=[...'天时分秒'].map(unit=>{
   const box=document.createElement('div'),num=document.createElement('strong')
   box.append(num,unit);digits.append(box);return num
  })
  const ink=q('.skyInk')
  const apple=['             **    ','           **      ','    +++++  +++++   ','  ++     ++     ++ ',' +                +','+                  +','+                  +',' +                +','  +              + ','   ++    ++    ++  ','     ++++  ++++    ']
  let flights=[],raf,burstCount=0,lastFire=-Infinity,lastSound=-Infinity
  // Each exposure is a fixed grid, with two overprinted colours for paired bursts.
  function expose(f,frame){
   const p=frame-4
   const grids=[0,1].map(()=>Array.from({length:19},()=>Array(37).fill(' ')))
   function put(x,y,ch,layer=0){
    const row=grids[layer][9+Math.round(y)]
    const col=18+Math.round(x)
    if(row&&col>=0&&col<37)row[col]=ch
   }
   if(p<0){
    put(0,-p*2,'*');put(0,-p*2+1,'.')
   }else if(p===0)put(0,0,'+')
   else if(f.kind===4){
    const scale=[0,.25,.55,.8,1][Math.min(p,4)]
    apple.forEach((line,y)=>[...line].forEach((ch,x)=>{
     if(ch!==' '&&(p<13||(x+y+p)%3))put((x-9)*scale,(y-5)*scale,p>13?'.':ch)
    }))
   }else{
    const radii=[0,2,4,6,8,9,10,11,11,12,12,12,12,12,12,12,12,12,12]
    for(let layer=0;layer<=(f.kind>=2?1:0);layer++){
     const n=p-(f.kind===2&&layer?4:0)
     if(n<1)continue
     const twin=f.kind===3,willow=f.kind===1
     for(let i=0;i<24;i++){
      if(n>13&&(i+n)%3===0)continue
      const angle=i*Math.PI/12+layer*.14
      const radius=radii[n]*(i%2?.68:1)*(twin?.78:1)
      const x=Math.cos(angle)*radius+(twin?(layer?6:-6):0)
      const y=Math.sin(angle)*radius*.48+Math.max(0,Math.floor((n-7)/(willow?2:5)))
      put(x,y,n>12?'.':'*+.'[(i+Math.floor(n/2))%3],layer)
      if(willow&&n>5&&i%2===0)put(x,y-1,'.')
     }
    }
   }
   f.layers.forEach((el,i)=>el.textContent=grids[i].map(r=>r.join('')).join('\n'))
   f.el.style.opacity=p>=15?.38:p>=12?.7:1
  }
  function draw(){
   const now=performance.now(),still=preferences.motion.matches
   let flash=false
   flights=flights.filter(f=>{
    const age=now-f.start,frame=still?12:Math.floor(age/85)
    if(age>=1955){f.el.remove();return false}
    if(age>=510&&!f.heard){f.heard=true;if(now-lastSound>450){boom();lastSound=now}}
    if(!still&&frame>=5&&frame<7)flash=true
    if(frame!==f.frame){expose(f,frame);f.frame=frame}
    return true
   })
   stage.classList.toggle('illuminated',flash)
   if(flights.length)raf=setTimeout(draw,85)
  }
  const birds='平常 放空 思考 疑惑 惊讶 认真 害羞 浅笑 困倦 =v= 盯 好可爱 宕机 委屈 红隼落头顶 打哈欠'.split(' ')
  let reply,rest,chat=[0,0]
  function quiet(){
   clearTimeout(reply);clearTimeout(rest);chatter.stop(stage);label.textContent=''
   flights=[];clearTimeout(raf);ink.replaceChildren();stage.classList.remove('illuminated')
  }
  function say(who,mood,text,other,scripted=false){
   chatter.stop(stage)
   const k=who==='Kestrel',words=text+(k&&!scripted?'以上。':'')
   faces[0].src='home-faces/'+(k?other:mood)+'.webp'
   faces[1].src='home-k/'+String(birds.indexOf(k?mood:other)+1).padStart(2,'0')+'.webp'
   label.textContent=who+'　'+words;label.dataset.who=who
   chatter.speak(q('.booth[inert] dialog[open]')||stage,label,k?1:0,words,{face:faces[k?1:0],mood,background:true})
  }
  function reset(){
   faces[0].src='home-faces/期待.webp';faces[1].src='home-k/08.webp'
   label.textContent='';delete label.dataset.who
  }
  function exchange(k,a,b){
   clearTimeout(reply);clearTimeout(rest)
   const l=['Lumi','温柔浅笑',k?b:a,'浅笑'],r=['Kestrel','浅笑',k?a:b,'期待']
   say(...(k?r:l))
   reply=setTimeout(()=>{if(!document.hidden)say(...(k?l:r))},3200)
   rest=setTimeout(reset,8500)
  }
  pair.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   const lines=i?[['我在数楼下的灯。','刚才亮起来的那盏，是我们家吗？'],['风速，零。','那你的呆毛怎么还在动呀？']]:[['你看，雪落在那条线上了。','嗯。给你留了一小段。'],['在这里说晚安，楼下听得见吗？','发给整座城就听得见了。']]
   exchange(i,...lines[chat[i]++%lines.length])
  })
  fire.dataset.ownSound='true'
  function burst(kind,x,y,j=0){
   const now=performance.now()
   const el=document.createElement('div')
   el.style.left=x+'%';el.style.top=y+'%'
   if(kind===4)el.className='whiteApple'
   const palette=[[colors[j%4]],['#ffce76'],['#9edfff','#ffb9d4'],['#b5f495','#ffa79e'],['#fffcec']][kind]
   const layers=palette.map(color=>{
    const layer=document.createElement('b');layer.style.color=color;el.append(layer);return layer
   })
   ink.append(el);flights.push({kind,el,layers,start:now})
   clearTimeout(raf);draw()
  }
  fire.onclick=()=>{
   const now=performance.now()
   if(now-lastFire<300)return
   lastFire=now
   const j=burstCount++,kind=[0,1,2,3,4,0,2,1,3][j%9]
   burst(kind,[16,83,44,69,50][kind],[25,23,52,42,54][kind],j)
   if(j===16)exchange(1,"第十七束。","原来你真的一直在数呀！")
   else if(kind===4)exchange(0,'咦，是一颗白苹果！','收到。晚安。')
   else if(j===0)exchange(0,'刚才那束，窗边也能看见吧？','能。我们把窗帘拉开了。')
  }
  const games=rooftopGames(stage,pair,label,quiet,id=>exchange(id===5?0:1,...(id===5?['刚才那一步，你是不是故意让我？','……网络波动。']:['掌机收好了。','再坐一会儿吧。'])))
  const archive=document.createElement('dialog')
  archive.className='letter'
  archive.innerHTML='<header>往期特别篇<button aria-label="关闭往期">×</button></header><button class="episode">01　去年，明年　2026 → 2027　▷</button><div>完整回放 · 2 分钟</div>'
  stage.append(archive)
  archive.querySelector('header button').onclick=()=>archive.close()
  const letter=q('.letter'),paper=q('textarea'),write=q('[data-wish]'),del=q('[data-delete]'),send=q('[data-send]')
  const replayControls=q('.replayControls'),stop=q('[data-stop]'),card=q('.turnYear')
  function read(){write.lastChild.textContent=wish()?'我的愿望':'写下愿望'}
  read()
  paper.oninput=()=>{
   q('output').textContent=paper.value.length+' / 120'
   send.disabled=!paper.value.trim()
   del.textContent='删除'
  }
  write.onclick=()=>{
   quiet();reset()
   paper.value=wish();paper.oninput();del.hidden=!paper.value
   letter.showModal();paper.focus();sweep(letter,false,()=>{},300)
  }
  q('.letter header button').onclick=()=>letter.close()
  function save(value){
   try{if(value)localStorage.setItem(key,value);else localStorage.removeItem(key)}
   catch{q('output').textContent='无法保存，请检查浏览器权限';return false}
   read();paint();return true
  }
  del.onclick=()=>{
   if(del.textContent==='删除'){del.textContent='确认删除？';return}
   if(save('')){letter.close();paper.value=''}
  }
  let sending=false
  send.onclick=async()=>{
   if(sending||!paper.value.trim()||!save(paper.value.trim()))return
   sending=true;letter.inert=true
   if(!preferences.motion.matches)await paper.animate([{clipPath:'inset(0)'},{clipPath:'inset(100% 0 0)'}],{duration:440,easing:'steps(5)'}).finished.catch(()=>{})
   sending=false;letter.inert=false
   if(!letter.open||!stage.isConnected)return
   letter.close()
   const [x,y]=midnight.windowAt,mail=document.createElement('i')
   mail.className='mail';mail.textContent='✉';stage.append(mail)
   mail.style.left=x*100+'%';mail.style.top=y*100+'%'
   const dx=(.5-x)*stage.clientWidth,dy=(.5-y)*stage.clientHeight
   mail.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0) scale(.25)',offset:.78},{opacity:0,transform:'scale(.1)'}],{duration:preferences.motion.matches?1:1250,easing:'steps(22)'}).onfinish=()=>mail.remove()
   exchange(0,'看，中间那扇窗亮了。','嗯。给明年留着。')
  }
  const beats=[
   [-60,0,'期待','还有一分钟。','平常'],
   [-56,1,'疑惑','刚才你也是这么说的。','疑惑'],
   [-52,0,'憋笑','刚才是两分钟嘛。','浅笑'],
   [12,0,'温柔浅笑','原来跨过一年，只需要一秒钟呀。','浅笑'],
   [15,1,'认真','严格来说，还要更短。','期待'],
   [17.5,0,'疑惑','那去年这个时候，我们在做什么？','思考'],
   [20,1,'疑惑','你是说一分钟以前？','期待'],
   [22,0,'开怀笑','嗯！','浅笑'],
   [23.5,1,'浅笑','在等今年。','期待'],
   [25.5,0,'期待','那今年呢？','思考'],
   [27,1,'思考','……','期待'],
   [29,1,'害羞','和你一起。以上。','闭眼满足'],
   [32,0,'闭眼满足','还有一个人呢。','惊讶'],
   [34.5,1,'盯','……','温柔浅笑'],
   [36,1,'浅笑','修正。三个人。','温柔浅笑'],
   [38,0,'开怀笑','新年快乐呀，guest。','浅笑'],
   [40,1,'浅笑','新年快乐。以上。','开怀笑'],
   [49,0,'闭眼满足','苹果。','疑惑'],[52,1,'疑惑','现在就睡？','温柔浅笑'],[55,0,'温柔浅笑','不是啦，是说给他听的。','浅笑']
  ]
  const shells=[[-36,0,84,30],[-22,1,18,26],[.4,4,50,28],[2.7,1,23,23],[3.6,3,76,27],[5.2,2,45,18],[6.4,0,15,39],[7.4,1,84,34],[9,3,46,23],[12,0,16,23],[18,1,80,25],[25,2,21,31],[36,3,54,24],[43,4,50,20]]
  let seenZero=false,zero=null,timer,held=false,skip=false,prev=-Infinity,lastSecond,priorText='',pausedAt=null,closed=false
  const epoch=new Date(2027,0,1).getTime()
  function finish(){
   pausedAt=null;scoreYear(null);pauseScore(false)
   if(held){chatter.stop(q('.booth dialog')||stage);games.restore();held=false}
   if(!stage.classList.contains('playing')){quiet();reset()}
   if(midnight.glow){midnight.glow=false;paint()}
   stage.classList.remove('finale','dimming','illuminated')
   card.hidden=replayControls.hidden=true
   pair.inert=stage.classList.contains('playing')
   prev=-Infinity;lastSecond=null
  }
  function tick(){
   clearTimeout(timer)
   if(closed||!stage.isConnected||document.hidden)return
   const now=Date.now(),live=(now-epoch)/1000

   const blocked=!!document.querySelector('dialog:modal')
   if(zero&&blocked){
    if(pausedAt===null){pausedAt=now;pauseScore(true);chatter.stop(q('.booth[inert] dialog[open]')||stage)}
    timer=setTimeout(tick,65);return
   }
   if(pausedAt!==null){
    if(zero){zero+=now-pausedAt;if(yearOrigin!==null)scoreYear(zero)}
    pausedAt=null;pauseScore(false)
   }
   let t=zero?(now-zero)/1000:live
   if(zero&&t>=60){
    if(held)remember(false)
    finish();zero=null;t=live
   }

   const inEvent=live>=-60&&live<60
   const show=!!zero||inEvent&&!skip
   if(show&&prev===-Infinity&&!stage.classList.contains('playing')&&!blocked){quiet();reset()}
   const n=Math.ceil(-t),playing=stage.classList.contains('playing')
   const changed=n!==lastSecond
   if(blocked&&show&&!zero){
    if(held)chatter.stop(q('.booth[inert] dialog[open]')||stage)
    if(yearOrigin!==null)pauseScore(true)
    timer=setTimeout(tick,65);return
   }
   const winter=t<0&&t>=-31*86400
   const greeting=t>=0&&t<7*86400
   stage.classList.toggle('offSeason',!zero&&!show&&!winter&&!greeting)
   if(show&&(!playing||held))scoreYear(zero||epoch)
   else scoreYear(null)
   pauseScore(false)
   if(changed){
    lastSecond=n
    title.textContent=zero?'回放'+' · 去年，明年':t<0?'✦  距离 2027 年  ✦':'✦  2027  ✦'
    digits.hidden=t>=0;welcome.hidden=t<0
    const s=Math.max(0,n)
    ;[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach((v,i)=>fields[i].textContent=String(v).padStart(2,'0'))

    yearBtn.querySelector('span').textContent=zero?stop.textContent:inEvent?'正在跨年':t<0?'聊聊明年':'往期特别篇'
    yearBtn.disabled=inEvent&&!zero
   }
   replayControls.hidden=!zero
   if(show){
    if(t>=-10&&!held){
     if(!games.suspend()){
      skip=true;finish();zero=null
      if(playing){const msg=document.createElement('span');msg.className='yearHint';msg.textContent='✦ 新年快乐 · 结束后可重温跨年';stage.append(msg);setTimeout(()=>msg.remove(),4800)}
      tick();return
     }
     held=true;quiet();reset();pair.inert=true
     stage.classList.add('finale')
    }
    if(held&&!zero&&!seenZero&&prev<0&&prev>=-2&&t>=0&&t<1&&!blocked){
     seenZero=true;remember(true)
    }
    stage.classList.toggle('dimming',t>=-10&&t<.8)
    if(t>=.8&&!midnight.glow){midnight.glow=true;paint()}
    if(!blocked&&(held||!playing)){
     for(const [at,k,x,y] of shells)if(prev<at&&at<=t&&t-at<.55)burst(k,x,y,k)
     const b=beats.filter(([at])=>at<=t).pop()
     if(b&&prev<b[0]&&t-b[0]<3&&!(t>=-48&&t<12)&&!(t>=42&&t<49))say(b[1]?'Kestrel':'Lumi',b[2],b[3],b[4],true)
     if((prev< -48&&t>=-48&&t< -47)||(prev<42&&t>=42&&t<49)){chatter.stop(stage);reset()}
    }
    if(held){
     const words=t<0?[String(n),'']:t<2.5?['','']:t<12?['2027','新年快乐，guest。']:t<42?['','']:['','去年的最后一秒，和今年的第一秒。']
     if(priorText!==words.join('|')){
      priorText=words.join('|');card.hidden=!words.join('')
      card.firstChild.textContent=words[0];card.lastChild.textContent=words[1]
      card.classList.toggle('after',t>=42)
     }
     if(t<0&&changed&&!blocked){
      tap(.72)
      const scope=q('.booth[inert] dialog[open]')||stage
      chatter.speak(scope,label,n%2,'零一二三四五六七八九十'[n],{background:true,limit:540})
      faces[0].src='home-faces/'+(n%2?'期待':'温柔浅笑')+'.webp'
      faces[1].src='home-k/'+(n%2?'08':'06')+'.webp'
     }
    }
    prev=t
   }else if(held)finish()
   timer=setTimeout(tick,show?65:300)
  }
  function end(){
   if(!zero)return
   zero=null;finish();tick()
   if(!stage.classList.contains('playing'))yearBtn.focus({preventScroll:true})
  }
  // The first number marks the first speaker. No custom clock for live chat.
  const talks=[
   [0,'明年的第一句话，你想好了吗？','还没。','那一起说新年快乐吧？','……可以。以上。'],
   [1,'为什么要庆祝时间流逝？','大概是因为，有些人还在身边吧。','那确实值得庆祝。'],
   [0,'新的一年有什么目标吗？','写作榜第一。','诶？！','以上。'],
   [0,'明年，我们三个还能在这里见面吗？','取决于一个人。','谁呀？','正在看屏幕的那个。'],
   [0,'今年最后一个苹果，要留给谁呢？','分成三份。','好呀。'],
   [1,'guest，留一个字给明年。','我选「见」。你呢？','「再」。','那我俩得换个顺序读。'],
   [0,'明年第一场雪，你记得叫我。','如果这场雪一直下呢？','那就陪我看到明年吧。'],
   [1,'我给明年留了一个空文件。','叫什么名字呀？','《和你们去过的地方》。','第一页就写天台吧。'],
   [0,'想把这一年的聊天记录打个包。','压缩率应该很高。','为什么？','你说了好多次「明天见」。'],
   [1,'明年还下井字棋吗？','好呀，这次我先手。','已记录。明年第一步，防守。'],
   [0,'guest，明年也坐这里好吗？','中间的位置留着了。','那我们往两边挪一点点。'],
   [1,'今年有一件事没做完。','什么呀？','等你说晚安。','苹果。'],
   [0,'明天再见，就要说「去年见过」啦。','相隔不到一天。','听起来却好久。','所以，明天早点来。'],
   [1,'还有不到一小时。','你怎么一直在看时间？','怕你聊着聊着，错过第一秒。']
  ]
  const used=new Set()
  let lastTalk
  function chatYear(left){
   const pool=talks.slice(0,left<=3600000?14:left<=86400000?13:12)
   if(pool.every(t=>used.has(t)))used.clear()
   const fresh=pool.filter(t=>!used.has(t)&&t!==lastTalk)
   const pick=fresh[Math.floor(Math.random()*fresh.length)]
   used.add(pick);lastTalk=pick
   const [first,...lines]=pick
   clearTimeout(reply);clearTimeout(rest)
   function next(i){
    if(closed||document.hidden||Date.now()>=epoch-60000||!stage.isConnected)return
    const k=(first+i)%2
    say(k?'Kestrel':'Lumi',k?'浅笑':'温柔浅笑',lines[i],k?'期待':'浅笑',true)
    if(i+1<lines.length)reply=setTimeout(()=>next(i+1),3200)
    else rest=setTimeout(reset,4500)
   }
   next(0)
  }
  yearBtn.onclick=()=>{
   if(zero)return end()
   const left=epoch-Date.now()
   if(left>60000)return chatYear(left)
   if(left<=-60000){quiet();reset();archive.showModal()}

  }
  archive.querySelector('.episode').onclick=()=>{archive.close();if(Date.now()>=epoch+60000)startReplay()}
  function startReplay(){
   pausedAt=null
   quiet();reset();skip=false;lastSecond=null;priorText='';prev=-Infinity
   zero=Date.now()+60000;tick()
  }

  stop.onclick=end
  function visible(){
   if(document.hidden){
    if(zero&&pausedAt===null)pausedAt=Date.now()
    if(!zero)prev=-Infinity
    if(yearOrigin!==null)pauseScore(true)
    clearTimeout(timer);quiet()
   }else tick()
  }
  document.addEventListener('visibilitychange',visible)
  dispose=()=>{
   scoreYear(null);pauseScore(false);closed=true;clearTimeout(timer);document.removeEventListener('visibilitychange',visible)
   if(archive.open)archive.close()
   if(letter.open)letter.close()
   games.destroy();quiet()
   if(midnight.glow){midnight.glow=false;paint()}
  }
  tick()
 }
 function street(){
  const draw=skyShow($('#scene'),false)
  let start=0,next=Date.now()+12000
  setInterval(()=>{
   const now=Date.now(),{elapsed}=clock(now)
   if(current||document.hidden||!season()){if(start){draw(-1);start=0}return}
   if(elapsed>=0&&elapsed<4300)start=now-elapsed
   else if(now>next&&!preferences.motion.matches){start=now;next=now+47000}
   if(start){draw(now-start);if(now-start>=4300)start=0}
  },150)
  window.addEventListener('storage',e=>{if(e.key===key)paint()})
 }
 let echo=false
 function remember(real){
  echo=true
  window.dispatchEvent(new CustomEvent('apple:midnight',{detail:real}))
 }
 function afterglow(){
  if(!echo)return
  echo=false
  if(preferences.motion.matches)return
  const light=$('#windowLink')
  light?.animate([{filter:'brightness(1)'},{filter:'brightness(2.2)'},{filter:'brightness(1)'}],{duration:780,iterations:2})
  if(wish()){
   const dot=document.createElement('i')
   const [x,y]=midnight.windowAt
   dot.style.cssText='position:absolute;pointer-events:none;background:#ffe194;width:7px;height:8px;box-shadow:0 0 12px gold;left:'+x*100+'%;top:'+y*100+'%;opacity:0'
   light?.after(dot)
   dot.animate([{opacity:0},{opacity:1},{opacity:0}],{delay:1600,duration:850}).onfinish=()=>dot.remove()
  }
 }
 return {afterglow,street,season,wish,attach,special,clock,boom,leaving(){dispose?.();dispose=null},entering(){const {elapsed}=clock();return elapsed>=-10000&&elapsed<14800}}
})()
