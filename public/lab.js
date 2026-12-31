;(()=>{
 const lab=document.createElement('dialog')
 lab.id='voiceLab';lab.setAttribute('aria-label','电子语音实验室')
 const presets=[
 ['平常','要不要再来一局？','平常','01'],
 ['开心','赢啦！这次只差一分！','开怀笑','08'],
 ['疑惑','咦……你刚刚出的是布？','疑惑','03'],
 ['困倦','苹果……明天见。','困倦','09']
 ]
 const duet=[[1,'……','11'],[0,'还玩吗？','憋笑'],[1,'再来一局。这是最后一局。以上。','06'],[0,'你上次也是这么说的。','开怀笑']]
 const labels={pitch:'音高',speed:'语速',grain:'颗粒',density:'密度'}
 const names=['Lumi','Kestrel']
 const path=(i,id)=>portraits.idle((i?'home-k/':'home-faces/')+id+'.webp')
 lab.innerHTML=`<div class="labHead"><div><small>APPLE / VOICE LAB &nbsp; 02</small><h2>电子语音实验室</h2></div><button id="labExit">返回 ×</button></div>
 <div id="labScenes">${presets.map(([t],n)=>'<button data-scene="'+n+'">'+t+'</button>').join('')}</div>
 <div class="labCards">${names.map((name,i)=>`<section class="labCard">
 <div class="labStage"><picture class="actorBox"><img src="${path(i,presets[0][2+i])}" alt="${name}"></picture><div><strong>${name}</strong><div class="meter" aria-hidden="true">${'<b></b>'.repeat(13)}</div><div class="labLine"></div></div></div>
 <div class="labTones">${chatter.colors[i].map(([tone],j)=>'<button data-tone="'+j+'">'+tone+'</button>').join('')}</div>
 ${Object.entries(labels).map(([k,t])=>`<label>${t}<input aria-label="${name} ${t}" type="range" data-param="${k}" min="${chatter.ranges[k][0]}" max="${chatter.ranges[k][1]}"><output></output></label>`).join('')}
 <button class="solo">▶ 试听 ${name}</button></section>`).join('')}</div>
 <div class="labBar" style="position:static;flex-wrap:wrap"><button id="originalAB">A · 旧版</button><button id="draftAB">B · 当前草稿</button><button id="calmAB">安静陪伴</button><button id="mixAB">音乐开关</button></div>
 <div class="labBar"><button id="compare">▷ 同句对比</button><button id="banter">两人拌嘴</button><button id="hush">■ 停止</button></div>
 <div class="labEnd"><span role="status"></span><button id="restoreTone">重置草稿</button><button id="acceptTone">应用到全站</button></div>`
 document.body.append(lab)
 const q=s=>lab.querySelector(s),cards=[...lab.querySelectorAll('section')],status=q('[role=status]')
 let draft,scene=0,serial=0,timer,dirty=false
 const note=()=>{status.textContent=!chatter.allowed()?'当前无声 · 请在设置开启音效、取消静音并调高角色音量':dirty?'试听草稿 · 应用后生效':'点击台词可跳过 · 仅保存在本机'}
 function sync(){
  lab.querySelectorAll('[data-scene]').forEach((b,i)=>b.setAttribute('aria-pressed',scene===i))
  cards.forEach((card,i)=>{
   card.querySelectorAll('[data-tone]').forEach((b,j)=>b.setAttribute('aria-pressed',draft[i].tone===j))
   for(const slider of card.querySelectorAll('input')){
    slider.value=draft[i][slider.dataset.param]
    slider.nextElementSibling.textContent=slider.value+'%'
    slider.style.setProperty('--pct',(slider.value-slider.min)/(slider.max-slider.min)*100+'%')
   }
  })
  note()
 }
 function clear(){
  serial++;clearTimeout(timer);chatter.stop(lab)
  cards.forEach(card=>{card.classList.remove('on');card.querySelectorAll('.meter b').forEach(b=>b.style.height='3px')})
 }
 function lines(){
  cards.forEach((card,i)=>{
   card.querySelector('.labLine').textContent=presets[scene][1]
   card.querySelector('img').src=path(i,presets[scene][i+2])
  })
 }
 function play(order,old=false){
  clear();note();lines()
  if(order.length>2)cards.forEach(card=>card.querySelector('.labLine').textContent='')
  const stamp=serial
  function next(){
   if(serial!==stamp||!lab.open||!order.length||document.hidden)return
   const [i,text,id]=order.shift(),card=cards[i],face=card.querySelector('img'),el=card.querySelector('.labLine')
   face.src=path(i,id);card.classList.add('on');el.textContent=text

   chatter.speak(lab,el,i,text,{old,profile:old?chatter.classic(i):draft[i],face,mood:id,beat:seed=>{
    card.querySelectorAll('.meter b').forEach((b,j)=>b.style.height=(preferences.motion.matches?8:3+(seed+j*7)%15)+'px')
   },done:()=>{
    card.classList.remove('on');card.querySelectorAll('.meter b').forEach(b=>b.style.height='3px')
    if(serial===stamp&&order.length&&!document.hidden)timer=setTimeout(next,330)
   }})
  }
  next()
 }
 const test=i=>[i,presets[scene][1],presets[scene][2+i]]
 cards.forEach((card,i)=>{
  card.querySelector('.solo').onclick=()=>play([test(i)])
  card.querySelectorAll('[data-tone]').forEach((b,j)=>b.onclick=()=>{draft[i].tone=j;dirty=true;sync();play([test(i)])})
  card.querySelectorAll('input').forEach(r=>{
   r.oninput=()=>{clear();draft[i][r.dataset.param]=+r.value;dirty=true;sync()}
   r.onchange=()=>play([test(i)])
  })
 })
 lab.querySelectorAll('[data-scene]').forEach((b,j)=>b.onclick=()=>{scene=j;sync();play([test(0),test(1)])})
 q('#compare').onclick=()=>play([test(0),test(1)])
 q('#originalAB').onclick=()=>play([test(0),test(1)],true)
 q('#draftAB').onclick=()=>play([test(0),test(1)])
 q('#calmAB').onclick=()=>{
  clear();draft=[0,1].map(i=>({...chatter.defaults(i),density:25,pitch:i?81:80,grain:3,speed:86}))
  dirty=true;sync();play(duet.slice())
 }
 q('#mixAB').onclick=()=>{music.click();q('#mixAB').textContent=wantMusic?'音乐 · 开':'音乐 · 关'}
 q('#banter').onclick=()=>play(duet.slice())
 q('#hush').onclick=clear
 q('#restoreTone').onclick=()=>{clear();draft=[0,1].map(chatter.defaults);dirty=true;sync();lines()}
 q('#acceptTone').onclick=()=>{
  clear();draft.forEach((p,i)=>Object.assign(chatter.profiles[i],p));dirty=false
  status.textContent=chatter.save()?'✓ 已应用到房间和游戏机':'✓ 已应用 · 本次访问有效'
 }
 const copy=()=>chatter.profiles.map(p=>({...p}))
 function open(){
  if(lab.open)return
  q('#mixAB').textContent=wantMusic?'音乐 · 开':'音乐 · 关'
  chatter.stop();draft=copy();dirty=false;sync();lines();lab.showModal()
 }
 const back=()=>{clear();lab.close()}
 q('#labExit').onclick=back
 lab.addEventListener('cancel',clear)
 lab.onclose=()=>{
  clear()
  if(location.hash==='#voice-lab')history.replaceState(null,'',location.pathname+location.search)
  if(!chatter.allowed()&&!document.hidden&&!document.querySelector('dialog[open]'))document.getElementById('tune').click()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&lab.open)clear()})
 const link=document.createElement('button')
 link.textContent='▷ 电子语音实验室';link.id='labLink'
 document.querySelector('#tuning .mixEnd').before(link)
 link.onclick=()=>{
  const panel=document.querySelector('#tuning')
  panel.addEventListener('close',()=>{history.replaceState(null,'','#voice-lab');open()},{once:true})
  panel.close()
 }
 const deepLink=()=>{if(location.hash==='#voice-lab')open()}
 window.addEventListener('hashchange',deepLink);deepLink()
})()
