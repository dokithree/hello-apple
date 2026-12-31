;(()=>{
 const p=preferences,s=p.state,open=document.getElementById('tune')
 const box=document.createElement('dialog')
 box.id='tuning';box.setAttribute('aria-labelledby','tuningTitle')
 const levels={song:['音乐','场景配乐','#b8f493'],ui:['按键','点击与确认','#ffda94'],voice:['角色','Lumi / Kestrel','#99d2ff'],world:['环境','风声 · 纸笔 · 烟花','#ffaba3']}
 box.innerHTML=`<div class="mixTitle"><strong id="tuningTitle">声音与动效</strong><button id="mixClose" aria-label="关闭设置" autofocus>×</button></div>
 <div class="mixPair"><button id="muted">全局静音</button><button id="night">夜间模式</button></div>
 <select id="album" aria-label="选择配乐"><option value="">随场景切换</option>${Object.entries(album).map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')}</select>
 <div class="mixPair"><button id="songSwitch">音乐</button><button id="fxSwitch">音效</button></div>
 ${Object.entries(levels).map(([id,[label,desc,color]])=>`<div class="mixRow" style="--tone:${color}">
 <label for="mix-${id}">${label}<small>${desc}</small></label><output for="mix-${id}"></output>
 <input id="mix-${id}" type="range" min="0" max="100" data-key="${id}">
 ${id==='song'?'<span>循环</span>':'<button data-test="'+id+'" aria-label="试听'+label+'">试听</button>'}</div>`).join('')}
 <div class="mixPair"><button id="still">减少动态</button><button id="haptic">按键振动</button></div>
 <div class="mixPair"><button id="snowfall">雨雪显示</button><button id="watchSnow">只看雪景</button></div>
 <div class="mixEnd"><span role="status"></span><button id="mixReset">恢复默认</button></div>`
 document.body.append(box)
 const find=q=>box.querySelector(q),buttons=['muted','night','still','haptic','snowfall'],vibrate=typeof navigator.vibrate==='function'
 const status=find('[role=status]')
 find('#album').onchange=e=>{
  pinned=e.target.value;soundtrack(true)
  if(pinned&&!wantMusic)music.click()
  sync()
 }
 function sync(){
  find('#album').value=pinned
  find('#album').options[0].textContent='随场景切换 · '+album[songId]
  chatter.stop(box)
  open.textContent=s.muted?'静音中':s.night?'夜间':'设置'
  open.title='声音与动效';open.setAttribute('aria-haspopup','dialog')
  open.setAttribute('aria-label','声音与动效设置 '+open.textContent)
  for(const key of buttons)find('#'+key).setAttribute('aria-pressed',key==='still'?p.motion.matches:s[key])
  find('#still').disabled=p.system.matches
  find('#still').textContent=p.system.matches?'系统已减少动态':'减少动态'
  find('#haptic').disabled=!vibrate
  if(!vibrate)find('#haptic').textContent='振动不可用'
  for(const [id,on] of [['songSwitch',wantMusic],['fxSwitch',audible]])find('#'+id).setAttribute('aria-pressed',on)
  for(const r of box.querySelectorAll('input')){
   const k=r.dataset.key
   r.value=s[k];r.style.setProperty('--fill',r.value+'%')
   r.setAttribute('aria-valuetext',r.value+'%')
   r.parentNode.querySelector('output').textContent=r.value+'%'
   const test=r.parentNode.querySelector('button')
   if(test)test.disabled=!audible||s.muted||!s[k]
  }
  status.textContent=!p.local?'设置仅本次有效':s.muted?'已静音，音量比例保留':!audible?'开启音效后可试听':s.night?'夜间音量 · 32%':'设置自动保存在本机'
 }
 function update(){mixAudio();p.save();sync()}
 open.onclick=()=>{chatter.stop();sync();box.showModal();cue('enter')}
 find('#mixClose').onclick=()=>box.close()
 box.onclose=()=>{cutCues();cue('back')}
 box.onclick=e=>{
  if(e.target!==box)return
  const r=box.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()
 }
 find('#songSwitch').onclick=()=>music.click()
 find('#fxSwitch').onclick=()=>{sound.click();tap()}
 for(const k of buttons)find('#'+k).onclick=()=>{
  s[k]=!s[k]
  if(k==='still'||k==='snowfall')p.apply()
  if(k==='muted')cutCues()
  update();tap()
 }
 box.oninput=e=>{const k=e.target.dataset.key;if(k){s[k]=+e.target.value;update()}}
 let nextVoice=false
 for(const btn of box.querySelectorAll('[data-test]'))btn.onclick=()=>{
  chatter.stop(box);cutCues()
  if(btn.dataset.test==='world')midnight.boom()
  else if(btn.dataset.test==='voice'){
   const name=nextVoice?'Kestrel':'Lumi'
   nextVoice=!nextVoice
   status.textContent=name==='Lumi'?'Lumi · 再来一局？':'Kestrel · 再来。以上。'
   chatter.speak(box,status,+(name==='Kestrel'),status.textContent.split(' · ')[1])
  }else cue('key')
 }
 find('#watchSnow').onclick=()=>{
  s.snowfall=true;winter.choose('小雪');p.apply();p.save();sync();box.close();citySnow.requestView();go(0)
 }
 find('#mixReset').onclick=()=>{
  cutCues();pinned='';soundtrack();Object.assign(s,p.defaults)
  if(!wantMusic)music.click()
  if(!audible)sound.click()
  p.apply();update();tap()
 }
 window.addEventListener('apple:audiochange',sync)
 p.motion.addEventListener('change',sync)
 sync()
 document.addEventListener('click',e=>{
  if(e.isTrusted&&s.haptic&&vibrate&&e.target.closest('button:enabled'))navigator.vibrate(8)
 },true)
 const nav=document.querySelector('main nav'),items=[...nav.children]
 let hover
 function follow(){
  const active=nav.querySelector('.active')
  for(const b of items)b.setAttribute('aria-current',b===active?'page':'false')
  const b=hover||items.find(el=>el===document.activeElement)||active
  if(!b)return
  for(const [key,val] of Object.entries({x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight}))nav.style.setProperty('--spot-'+key,val+'px')
  nav.style.setProperty('--spot',b.style.getPropertyValue('--t'))
 }
 nav.addEventListener('pointerover',e=>{hover=e.target.closest('button');follow()})
 for(const type of ['pointerleave','pointercancel','focusin','focusout'])nav.addEventListener(type,()=>{hover=null;queueMicrotask(follow)})
 nav.addEventListener('keydown',e=>{
  const i=items.indexOf(e.target)
  if(i<0||e.altKey||e.ctrlKey||e.metaKey)return
  const cols=items.filter(b=>b.offsetTop===items[0].offsetTop).length
  const j={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-cols,ArrowDown:i+cols,Home:0,End:items.length-1}[e.key]
  if(j!==undefined){e.preventDefault();items[(j+items.length)%items.length].focus()}
  if(e.repeat&&e.key==='Enter')e.preventDefault()
 })
 new MutationObserver(follow).observe(nav,{subtree:true,attributes:true,attributeFilter:['class']})
 if(window.ResizeObserver)new ResizeObserver(follow).observe(nav)
 window.addEventListener('resize',follow);follow()
})()
