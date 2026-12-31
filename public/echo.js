// Four rooms in the same apartment block. Each silhouette stays readable without colour.
function echoWindows(){
 const things=[
  'M5 22h2v-1H6V12H2V9h1V6h1V4h6v2h1v3h1v3H8v9h3v1H5zM15 22v-3h8v3zM16 18v-2h6v2z',
  'M9 22v-2H8v-5H7v-2h5V9H8V8H6V5h4v1h2V2h2v6h2V6h5v3h-2v1h-5v3h5v2h-1v5h-1v2z',
  'M2 6h22v13H14v2h4v1H8v-1h4v-2H2zm2 2v9h18V8zM6 10h2v1h1v1H8v1H6v-1h1v-1H6zm4 3h5v1h-5z',
  'M5 11h14v1h4v6h-4v2h-2v2H7v-2H5zm14 3v2h2v-2zM8 9V6H7V3h2v3h1v3zm5 0V6h1V3h2v3h-1v3z'
 ]
 return things.map((path,i)=>`<button data-own-sound="true" aria-label="${i+1} 号窗 · ${['台灯','绿植','终端','热茶'][i]}" style="--lamp:${['#ffcb76','#96edc1','#87cfff','#fa9e91'][i]}"><span>0${i+1}</span><svg aria-hidden="true" viewBox="0 0 26 22" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="${path}"/></svg></button>`).join('')
}
function startGame(){
 const dlg=document.createElement('dialog')
 dlg.id='merge';dlg.className='echo'
 dlg.innerHTML=`<header><button data-exit>‹ 游戏机</button><strong>窗灯回声</strong><button data-pause>暂停 Ⅱ</button></header>
 <section><article><div class="scores"><span></span><b></b></div>
 ${echoScene()}
 <div class="echoBar"><span></span><button data-begin>▶ 开始</button></div></article>
 <aside><div class="seat">● 观战席</div><div class="duo"><picture class="actorBox"><img alt="Lumi" src="${portraits.idle('home-faces/期待.webp')}"></picture><picture class="actorBox"><img alt="Kestrel" src="${portraits.idle('home-k/01.webp')}"></picture></div><output></output></aside></section>
 <div class="veil" hidden><div><strong>已暂停</strong><small>继续时会重播本轮灯光</small><button data-resume>继续游戏</button><button data-new>重新开始</button><button data-back>返回游戏机</button></div></div>`
 document.body.append(dlg)
 const q=s=>dlg.querySelector(s),cells=[...q('.echoGrid').children],begin=q('[data-begin]'),line=q('.echoLine'),bar=q('.echoBar span'),veil=q('.veil')
 let seq=[],pos=0,best=0,cursor=0,state='idle',paused=false,oldBest=0
 try{best=Number(localStorage.windowBest)||0}catch{}
 const timers=new Set()
 function later(fn,t){const id=setTimeout(()=>{timers.delete(id);fn()},t);timers.add(id)}
 function clean(){timers.forEach(clearTimeout);timers.clear();for(const b of cells)b.classList.remove('lit','miss','correct')}
 function say(text,mood='期待',k='01'){
  cabinet.speak(dlg,text,[mood,k])
 }
 function stats(){
  q('.scores span').textContent='第 '+(seq.length||1)+' 轮'
  q('.scores b').textContent='最高 '+best+' 轮'
  dlg.dataset.phase=state
  begin.hidden=state!=='idle'&&state!=='end'
  begin.textContent=state==='end'?'↻ 再来':'▶ 开始'
  cells.forEach((b,i)=>{b.disabled=state!=='input';b.classList.toggle('aim',i===cursor&&state==='input')})
 }
 function flash(i,ms){
  const b=cells[i];b.classList.add('lit');gameFx.hit('light',i);gameFx.shine(b,ms,180)
  later(()=>b.classList.remove('lit'),ms)
 }
 function replay(){
  clean();state='watch';pos=0;stats();bar.textContent='看灯 · 等它闪完';line.textContent='请记住亮灯顺序'
  seq.forEach((v,i)=>later(()=>{flash(v,345);line.textContent='0'+(v+1)+' 号窗　·　'+(i+1)+' / '+seq.length},420+i*570))
  later(()=>{state='input';stats();bar.textContent='按原顺序点亮窗户';line.textContent='轮到你了　0 / '+seq.length},420+seq.length*570)
 }
 function next(){seq.push(Math.floor(Math.random()*4));replay()}
 function reset(){oldBest=best;seq=[];cursor=0;say('Lumi · 嘘，第一扇窗要亮了。');next()}
 function pick(i){
  if(paused||state!=='input')return
  cursor=i
  if(i!==seq[pos]){
   tap(.58)
   clean();state='end';stats();cells[i].classList.add('miss');cells[seq[pos]].classList.add('correct')
   bar.textContent='第 '+(pos+1)+' 步应选 0'+(seq[pos]+1)+' 号窗'
   line.textContent=seq.map(n=>n+1).join(' → ');line.scrollLeft=Math.max(0,line.scrollWidth*pos/seq.length-line.clientWidth/2)
   say(pos%2?'Lumi · 差一点！我也记混了。':'Kestrel · 第 '+(pos+1)+' 步偏离信号。以上。','疑惑','04');return
  }
  flash(i,145);pos++;stats();line.textContent='已回应　'+pos+' / '+seq.length
  if(pos!==seq.length)return
  arcGifts.grant(3,pos,'亲手获得',seq)
  state='clear';best=Math.max(best,pos);stats();try{localStorage.windowBest=best}catch{}
  line.textContent='✦ 收到回声 ✦';bar.textContent='第 '+pos+' 轮完成'
  if(pos>oldBest&&oldBest>0&&pos===oldBest+1)say('Lumi · 超过上一次的我们了！','开怀笑','08')
  else if(pos===1)say('Lumi · 它听见你啦！','开怀笑','08')
  else if(pos%2===0)say('Kestrel · 连续 '+pos+' 轮，信号一致。以上。','温柔浅笑','06')
  else say(pos%4===3?'Lumi · 你也在心里默念号码吗？':'Lumi · 好像整栋楼都醒了。','期待','08')
  later(next,980)
 }
 function confirm(){if(paused)return;if(state==='idle'||state==='end')reset();else pick(cursor)}
 function pause(){
  if(paused)return
  clean();paused=true;veil.hidden=false;q('.veil small').textContent=['input','watch'].includes(state)?'继续时会重播本轮灯光':'已完成 '+(state==='clear'?seq.length:Math.max(0,seq.length-1))+' 轮'
  q('[data-resume]').focus()
 }
 function visibility(){if(document.hidden)pause()}
 function exit(){clean();document.removeEventListener('visibilitychange',visibility);dlg.close();dlg.remove()}
 function move(d){if(state==='input'&&!paused){cursor=padStep(cursor,d,2,2);stats()}}
 cells.forEach((b,i)=>b.onclick=()=>pick(i))
 begin.onclick=confirm
 q('[data-pause]').onclick=pause
 q('[data-back]').onclick=exit;q('[data-exit]').onclick=exit
 q('[data-resume]').onclick=()=>{paused=false;veil.hidden=true;if(['input','watch'].includes(state))replay();else if(state==='clear')next()}
 q('[data-new]').onclick=()=>{paused=false;veil.hidden=true;reset()}
 dlg.oncancel=e=>{e.preventDefault();if(paused)q('[data-resume]').click();else pause()}
 dlg.onkeydown=e=>{
  e.stopPropagation();if(paused||e.repeat)return
  if(/^[1-4]$/.test(e.key))pick(+e.key-1)
  if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();confirm()}
 }
 document.addEventListener('visibilitychange',visibility)
 cabinet.setup(dlg);say('Lumi · 你看，对面还有四扇窗没睡。')
 line.textContent='记住灯光 · 按顺序回应';bar.textContent='点窗户或按数字 1–4';stats()
 attachPocket(dlg,{labels:['回应','暂停'],move,a:confirm,b:pause,pause,freeze(){if(['input','watch','clear'].includes(state))pause()},start(){if(begin.hidden)pause();else confirm()}})
 dlg.showModal();begin.focus()
}

function echoScene(){
 const blocks=Array.from({length:18},(_,i)=>{
  const x=i*8,y=91+(i*17%23)
  return '<path fill="#101e32" d="M'+x+' '+y+'h8v40h-8z"/>'+Array.from({length:7},(_,k)=>'<rect x="'+(x+1+k%2*4)+'" y="'+(y+2+Math.floor(k/2)*5)+'" width="2" height="2" fill="'+['#344862','#98724c','#253852','#3f596b','#293949'][(i*3+k)%5]+'"/>').join('')
 }).join('')
 return `<div class="echoSky">
 <svg class="nightBlock" viewBox="0 0 128 128" shape-rendering="crispEdges" aria-hidden="true">
 <path d="M108 5h7v2h-5v2h-2v6h2v2h6v-2h2v3h-2v1h-9v-2h-2v-2h-1V9h2V7h2z" fill="#ffe0a1"/>
 ${Array.from({length:58},(_,i)=>'<rect x="'+(i*47%128)+'" y="'+(1+i*i*7%91)+'" width=".65" height=".65" fill="'+(i%3?'#65829f':'#cbd8e3')+'"/>').join('')}
 ${blocks}
 <path fill="#0a1220" d="M16 30h96v98H16zM13 27h102v4H13zM24 23h12v4H24zM83 19h12v8H83z"/>
 <path fill="#4a5b73" d="M13 26h102v1H13zM23 22h14v1H23zM85 13h1v13h-1zM81 15h10v1H81zM83 12h6v1h-6zM16 72h96v1H16z"/>
 <path fill="#fa9586" d="M85 10h1v2h-1z"/></svg>
 <div class="echoAddress">37 区　/　夜间信号</div><div class="echoGrid">${echoWindows()}</div>
 <div class="echoLine" aria-live="polite"></div></div>`
}
