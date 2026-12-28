// The original board and spectator panel stay mounted when the case changes.
function attachPocket(dlg,game){
 const q=s=>dlg.querySelector(s),snake=game.snake
 const phone=matchMedia('(max-width:740px) and (orientation:portrait)')
 const leaveButton=q('[data-exit],header [data-back],#exitBox,header [data-act=exit]')
 const pauseButton=q('[data-pause],[data-menu]')
 const extra=!q('.veil')
 if(extra){
  const panel=document.createElement('div')
  panel.className='veil pocketPanel';panel.hidden=true
  panel.innerHTML='<div><strong>已暂停</strong><button data-resume>继续游戏</button><button data-back>返回游戏机</button></div>'
  dlg.append(panel)
  panel.querySelector('[data-resume]').onclick=()=>{panel.hidden=true}
  panel.querySelector('[data-back]').onclick=game.exit
  game.pause=()=>{game.freeze();panel.hidden=false;panel.querySelector('button').focus()}
  dlg.addEventListener('cancel',e=>{
   if(!panel.hidden){e.preventDefault();e.stopImmediatePropagation();panel.hidden=true}
   else if(dlg.classList.contains('pocket')&&!game.blocked?.()){e.preventDefault();e.stopImmediatePropagation();game.pause()}
  },true)
  dlg.addEventListener('keydown',e=>{if(!panel.hidden)e.stopImmediatePropagation()},true)
 }
 const toggle=document.createElement('button')
 toggle.className='pocketSwitch'
 q('header strong').after(toggle)
 const menuToggle=toggle.cloneNode()
 menuToggle.className='pocketMode'
 q('.veil [data-back],.veil [data-leave]').before(menuToggle)
 const deck=document.createElement('div')
 deck.className='deck'
 deck.innerHTML=`<div class="plate"><span>APPLE POCKET</span><em>A–37</em><span class="grille"></span></div>
 <div class="hands">
 <div class="cross" role="group" aria-label="方向键">${['左','上','右','下'].map((n,i)=>'<button aria-label="向'+n+'" data-dir="'+i+'"></button>').join('')}</div>
 <div class="actions"><button data-pad="b" aria-label="${snake?'暂停':'撤销一步'}">B<span>${snake?'暂停':'撤销'}</span></button><button data-pad="a" aria-label="${snake?'按住加速':'方向提示'}">A<span>${snake?'加速':'提示'}</span></button></div>
 </div><div class="system"><button data-pad="select" aria-label="SELECT 菜单">SELECT</button><button data-pad="start" aria-label="START 开始或暂停">START</button></div>`
 if(game.labels){
  deck.querySelector('[data-pad=a] span').textContent=game.labels[0]
  deck.querySelector('[data-pad=b] span').textContent=game.labels[1]
  for(const k of ['a','b']){let el=deck.querySelector('[data-pad='+k+']');el.setAttribute('aria-label',el.textContent)}
 }
 q('section,.lifeRoot,.fwrap').after(deck)
 const cross=q('.cross'),A=q('[data-pad=a]'),B=q('[data-pad=b]'),start=q('[data-pad=start]')
 const active=()=>dlg.classList.contains('pocket')
 const locked=()=>!!dlg.querySelector('.veil:not([hidden])')||game.blocked?.()===true
 let repeat,pointer=null,boostId=null,direction=-1
 function release(){
  clearTimeout(repeat);pointer=null;direction=-1
  cross.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
  if(boostId!==null){boostId=null;game.boost(false);A.classList.remove('held')}
 }
 function hints(){
  if(!game.labels&&!snake){B.disabled=!game.undoable();A.setAttribute('aria-pressed',String(!q('.hint').hidden))}
 }
 function change(on){
  release()
  dlg.classList.toggle('pocket',on)
  toggle.textContent=on?'普通':'掌机'
  menuToggle.textContent=on?'切回普通模式':'切换到掌机模式'
  leaveButton.textContent=on?'‹ 退出':dlg.dataset.fromDesk?'‹ 书桌':'‹ 游戏机'
  game.change?.(on)
  if(pauseButton)pauseButton.textContent=on?'Ⅱ 暂停':'暂停 Ⅱ'
  hints()
 }
 function switchMode(){
  if(!locked())game.freeze()
  change(!active())
  if(phone.matches)try{localStorage.setItem('arc.pocket',active()?'1':'0')}catch{}
 }
 toggle.onclick=menuToggle.onclick=switchMode
 function adapt(){
  let pref=false
  try{pref=localStorage.getItem('arc.pocket')==='1'}catch{}
  if(active()&&!locked())game.freeze()
  change(pref&&phone.matches)
 }
 adapt()
 phone.addEventListener('change',adapt)
 function send(d){
  if(d===direction||locked())return
  direction=d
  for(const b of cross.children)b.classList.toggle('held',+b.dataset.dir===d)
  clearTimeout(repeat)
  if(d>=0){
   game.move(d);hints()
   if(game.repeat)repeat=setTimeout(function again(){
    if(pointer===null||direction!==d||locked())return
    game.move(d);repeat=setTimeout(again,game.repeat)
   },320)
  }
 }
 cross.onpointerdown=e=>{
  if(e.button||pointer!==null||locked())return
  const b=e.target.closest('[data-dir]');if(!b)return
  e.preventDefault();pointer=e.pointerId;cross.setPointerCapture(pointer);send(+b.dataset.dir)
 }
 cross.onpointermove=e=>{
  if(e.pointerId!==pointer)return
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-dir]')
  if(b&&cross.contains(b))send(+b.dataset.dir)
 }
 cross.onlostpointercapture=cross.onpointercancel=cross.onpointerup=e=>{
  if(e.pointerId===pointer){clearTimeout(repeat);pointer=null;direction=-1;for(const b of cross.children)b.classList.remove('held')}
 }
 for(const b of cross.children)b.onclick=e=>{if(e.detail===0&&!locked()){game.move(+b.dataset.dir);hints()}}
 if(game.labels){
  A.onclick=()=>{if(!locked())game.a()}
  if(game.instant)A.onpointerdown=e=>{if(!e.button&&!locked()){e.preventDefault();game.a()}}
  if(game.instant)A.onclick=e=>{if(!e.detail&&!locked())game.a()}
 }else if(snake){
  A.onpointerdown=e=>{
   if(e.button||locked()||boostId!==null)return
   e.preventDefault();boostId=e.pointerId;A.setPointerCapture(boostId);A.classList.add('held');game.boost(true)
  }
  A.onlostpointercapture=A.onpointerup=A.onpointercancel=e=>{if(e.pointerId===boostId){boostId=null;A.classList.remove('held');game.boost(false)}}
  A.onkeydown=e=>{if(e.key===' '||e.key==='Enter')game.boost(true)}
  A.onkeyup=A.onblur=()=>game.boost(false)
 }else A.onclick=()=>{if(!locked()){q('.hint').hidden=!q('.hint').hidden;hints()}}
 B.onclick=()=>{if(!locked()){if(game.labels)game.b();else if(snake)game.pause();else game.undo();hints()}}
 q('[data-pad=select]').onclick=()=>{if(!locked())game.pause()}
 start.onclick=()=>{if(!locked())(game.start||game.pause)()}
 deck.oncontextmenu=e=>e.preventDefault()
 const exit=leaveButton,leave=exit.onclick
 exit.onclick=e=>{if(active()){e.stopPropagation();if(game.blocked?.())game.back?.();else game.pause();return}leave?.(e)}
 let covered=false
 function sync(){
  if(locked())release()
  deck.inert=locked()
  const modal=!!q('.veil:not([hidden])')
  const stage=q('section,.lifeRoot,.fwrap')
  if(!game.blocked?.())stage.inert=modal
  q('header').inert=modal
  // Wait for inert to be lifted before restoring gameplay focus.
  if(dlg.open&&!modal&&!game.blocked?.()&&(covered||!dlg.contains(document.activeElement)||document.activeElement.closest('[hidden]'))){
   const target=q('.play,.board[tabindex],canvas[tabindex],.echoGrid,.tvList')||stage
   if(!target.hasAttribute('tabindex'))target.tabIndex=-1
   target.focus({preventScroll:true})
  }
  covered=modal
  hints()
 }
 const observer=new MutationObserver(sync)
 observer.observe(dlg,{subtree:true,attributes:true,attributeFilter:['hidden']})
 window.addEventListener('blur',release)
 dlg.addEventListener('close',()=>{
  release();observer.disconnect();phone.removeEventListener('change',adapt);window.removeEventListener('blur',release)
 },{once:true})
 return hints
}
function padStep(i,d,w,h){
 const x=i%w,y=Math.floor(i/w)
 return Math.max(0,Math.min(h-1,y+[0,-1,0,1][d]))*w+Math.max(0,Math.min(w-1,x+[-1,0,1,0][d]))
}
