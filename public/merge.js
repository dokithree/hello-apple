function mergeMove(board,d){
 const out=board.slice(),motion=[]
 let points=0
 for(let r=0;r<4;r++){
  const line=[0,1,2,3].map(i=>d%2?4*i+r:4*r+i)
  if(d>1)line.reverse()
  const ids=line.filter(i=>board[i])
  line.forEach(i=>out[i]=0)
  let k=0
  while(ids.length){
   const a=ids.shift(),b=line[k++]
   out[b]=board[a];motion.push([a,b])
   if(board[a]===board[ids[0]]){motion.push([ids.shift(),b]);points+=out[b]*=2}
  }
 }
 return {out,points,motion,changed:motion.some(([a,b])=>a!==b)}
}
function openMerge(){
 const dlg=document.createElement('dialog')
 dlg.id='merge'
 dlg.innerHTML=`<header><button data-exit>‹ 游戏机</button><strong>2048</strong><button data-pause>暂停 Ⅱ</button></header>
 <section><article><div class="scores">得分 <b></b>最高 <b></b></div>
 <div class="board" tabindex="0" aria-label="点按棋盘上下左右区域移动">
 <div class="tiles"></div><div class="hint"><i>←</i><i>↑</i><i>→</i><i>↓</i></div></div>
 <div class="tip">点按棋盘上下左右区域移动</div></article>
 <aside><div class="seat">● 观战席</div><div class="duo"><picture class="actorBox"><img alt="Lumi" src="${portraits.idle('home-faces/平常.webp')}"></picture><picture class="actorBox"><img alt="Kestrel" src="${portraits.idle('home-k/01.webp')}"></picture></div><output>合成两个相同的数字，试着抵达 2048。</output></aside></section>
 <div class="veil" hidden><div><strong></strong><button data-resume>继续游戏</button><button data-new>重新开始</button><button data-back>返回游戏机</button></div></div>`
 document.body.append(dlg)
 const q=s=>dlg.querySelector(s),field=q('.board'),tiles=q('.tiles'),veil=q('.veil'),key='apple.merge.1'
 let board,score,best=0,won=false,mode='',down,peak=0
 function spawn(){
  const free=board.flatMap((v,i)=>v?[]:[i])
  const i=free[Math.floor(Math.random()*free.length)]
  board[i]=Math.random()<.9?2:4;return i
 }
 function save(){try{localStorage.setItem(key,JSON.stringify({board,score,best,won}))}catch{}}
 let previous=null,refresh=()=>{}
 function reset(){previous=null;board=Array(16).fill(0);score=0;won=false;spawn();spawn();peak=Math.max(...board);save()}
 try{
  const s=JSON.parse(localStorage.getItem(key))
  if(s?.board?.length===16&&s.board.every(Number.isSafeInteger))({board,score,best,won}=s)
 }catch{}
 if(!board)reset()
 peak=Math.max(...board)
 const colors=['#34465b','#435e77','#386e70','#48794e','#91702f','#a45732','#a04249','#804d77','#675399','#446ead','#badfff','#ffda77']
 function paint(fresh=-1,motion=[]){
  tiles.replaceChildren()
  board.forEach((v,i)=>{
   const el=document.createElement('div')
   tiles.append(el)
   if(!v)return
   el.textContent=v;el.style.background=colors[Math.min(11,Math.log2(v)-1)]
   if(v>=1024)el.style.color='#111727'
   if(v>=1000)el.style.fontSize='7.5cqw'
   if(v>=10000)el.style.fontSize='6cqw'
   const from=motion.find(([a,b])=>b===i&&a!==b)?.[0]
   if(from!==undefined&&!preferences.motion.matches){
    const dx=(from%4-i%4)*106,dy=(Math.floor(from/4)-Math.floor(i/4))*106
    el.animate([{translate:dx+'% '+dy+'%'},{translate:'0 0'}],{duration:95,easing:'ease-out'})
   }
   if(i===fresh)el.className='pop'
   else if(motion.filter(m=>m[1]===i).length===2)el.className='pulse'
  })
  q('b').textContent=score;q('b:last-child').textContent=best
 }
 function over(){return [0,1,2,3].every(d=>!mergeMove(board,d).changed)}
 function menu(next){
  down=null;mode=next;veil.hidden=!mode
  if(!mode){field.focus();return}
  q('.veil strong').textContent={pause:'已暂停',end:'本局结束 · '+score,win:'✦ 达成 2048 ✦',confirm:'放弃本局进度？'}[mode]
  q('[data-resume]').hidden=mode==='end'
  q('[data-resume]').textContent=mode==='confirm'?'取消':'继续游戏'
  q('[data-new]').textContent=mode==='confirm'?'确认重开':'重新开始'
  q('.veil button:not([hidden])').focus()
 }
 function move(d){
  if(mode)return
  q('.hint').hidden=true
  const m=mergeMove(board,d)
  q('.tip').textContent='←↑→↓'[d]+(m.changed?'  ·  '+(m.points?'+'+m.points:'移动'):'  此方向无法移动')
  if(!m.changed)return
  previous={board:board.slice(),score,peak,won};refresh()
  board=m.out;score+=m.points;best=Math.max(score,best)
  const fresh=spawn(),high=Math.max(...board)
  paint(fresh,m.motion)
  if(m.points)gameFx.hit('merge',m.points)
  arcGifts.grant(0,high)
  if(high>peak&&high>=32){
   peak=high
   cabinet.speak(dlg,high===1024?'Kestrel · 再来一个就够了。以上。':high===2048?'Lumi · 哇！真的合出来了！':high%3===1?'Kestrel · '+high+'，记录在案。以上。':'Lumi · 已经有 '+high+' 了呀……',high===2048?['开怀笑','05']:['温柔浅笑','08'])
  }
  if(high>=2048&&!won){won=true;menu('win')}
  else if(over())menu('end')
  save()
 }
 function direction(e){
  const r=field.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
  if(Math.max(Math.abs(x),Math.abs(y))<.055||Math.abs(Math.abs(x)-Math.abs(y))<.022)return -1
  return Math.abs(x)>Math.abs(y)?(x<0?0:2):(y<0?1:3)
 }
 field.onpointerdown=e=>{
  down=null
  if(!e.isPrimary||e.button!==0||mode)return
  field.setPointerCapture(e.pointerId)
  down={x:e.clientX,y:e.clientY,id:e.pointerId,d:direction(e)}
 }
 field.onpointermove=e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>14)down=null}
 field.onpointercancel=()=>down=null
 field.onpointerup=e=>{
  const p=down;down=null
  if(!p||p.id!==e.pointerId||direction(e)!==p.d)return
  if(p.d<0){q('.hint').hidden=false;q('.tip').textContent='靠近四边点按，避开中心和对角线';return}
  move(p.d)
 }
 field.oncontextmenu=e=>e.preventDefault()
 function pause(){if(!mode)menu('pause')}
 function visibility(){if(document.hidden)pause()}
 function exit(){document.removeEventListener('visibilitychange',visibility);dlg.close();dlg.remove()}
 document.addEventListener('visibilitychange',visibility)
 q('[data-back]').onclick=exit
 q('[data-exit]').onclick=exit
 q('[data-pause]').onclick=pause
 q('[data-new]').onclick=()=>{
  if(mode!=='confirm'&&mode!=='end')return menu('confirm')
  reset();refresh();paint();menu('');q('.hint').hidden=false;q('.tip').textContent='点按棋盘上下左右区域移动';cabinet.speak(dlg,'Lumi · 再来一局吧！')
 }
 q('[data-resume]').onclick=()=>menu(over()?'end':'')
 dlg.oncancel=e=>{e.preventDefault();pause()}
 dlg.onkeydown=e=>{
  e.stopPropagation()
  const d=['arrowleft','arrowup','arrowright','arrowdown','a','w','d','s'].indexOf(e.key.toLowerCase())
  if(d>=0){e.preventDefault();if(!e.repeat)move(d%4)}
 }
 cabinet.setup(dlg)
 refresh=attachPocket(dlg,{move,pause,start:pause,freeze:()=>{down=null},undoable:()=>!!previous,undo(){
  if(!previous||mode)return
  down=null
  ;({board,score,peak,won}=previous);previous=null;paint();save()
  q('.tip').textContent='已撤销一步';cabinet.speak(dlg,'Lumi · 再想一想吧。',['认真思考','03'])
 }})
 dlg.showModal();paint();field.focus()
 if(over())menu('end')
}
