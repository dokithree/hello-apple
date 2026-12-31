const lifeLab=(()=>{
const atlas=[
 ['方块','四颗细胞，各自恰好拥有三个邻居。','11/11'],
 ['蜂巢','空心的小屋，六颗细胞保持静止。','0110/1001/0110'],
 ['闪烁灯','每隔一代，横线变回竖线。','111'],
 ['蟾蜍','两行错开的细胞，一张一合。','0111/1110'],
 ['脉冲星','四瓣对称的星，每三代跳动一次。','0011100011100/0/1000010100001/1000010100001/1000010100001/0011100011100/0/0011100011100/1000010100001/1000010100001/1000010100001/0/0011100011100'],
 ['滑翔机','四代之后，它沿对角线走了一格。','010/001/111'],
 ['轻型飞船','四代横渡两格，船尾有一阵涟漪。','01001/1/10001/1111'],
 ['R 五连块','五个起点，漫长而难以预料的旅程。','011/11/01'],
 ['橡实','只有七颗种子。试着观察一百代。','01/0001/1100111'],
 ['高斯帕滑翔机枪','每三十代诞生一架滑翔机。建议封闭边界。','0000000000000000000000001/0000000000000000000000101/000000000000110000001100000000000011/000000000001000100001100000000000011/1100000000100000100011/1100000000100010110000101/0000000000100000100000001/0000000000010001/00000000000011']
]
const speeds=[1,2,5,10,20,30],key='arc.life.1'
function seed(n,i){
 const a=new Int8Array(n*n),rows=atlas[i][2].split('/'),w=Math.max(...rows.map(r=>r.length))
 rows.forEach((r,y)=>[...r].forEach((v,x)=>{if(v==='1')a[(y+((n-rows.length)>>1))*n+x+((n-w)>>1)]=1}))
 return a
}
function next(a,n,loop){
 const b=new Int8Array(a.length),hits=new Uint8Array(a.length)
 for(let k=0;k<a.length;k++)if(a[k]>0){
  const x=k%n,y=k/n|0
  for(let j=y-1;j<=y+1;j++)for(let i=x-1;i<=x+1;i++){
   if(i===x&&j===y)continue
   if(loop)hits[((j+n)%n)*n+(i+n)%n]++
   else if(i>=0&&j>=0&&i<n&&j<n)hits[j*n+i]++
  }
 }
 for(let k=0;k<a.length;k++){
  const m=hits[k],v=a[k]
  b[k]=m===3||m===2&&v>0?v>0?Math.min(14,v+1):1:v>0?-6:Math.min(0,v+1)
 }
 return b
}
function paint(canvas,a,n,glow){
 const ctx=canvas.getContext('2d'),w=canvas.width,r=w/n
 ctx.fillStyle='#060f16';ctx.fillRect(0,0,w,w)
 for(let i=0;i<a.length;i++){
  const v=a[i],x=i%n*r,y=(i/n|0)*r
  if(!v||v<0&&!glow){
   if(r>=12){ctx.fillStyle='#1a323a';ctx.fillRect(x+r/2,y+r/2,2,2)}
   continue
  }
  ctx.fillStyle=!glow||v===1?'#f3fff8':v<0?['','#102329','#11302e','#154136','#205743','#266c50','#33865d'][-v]:v<4?'#baffcc':v<10?'#85eb98':'#b1ef73'
  ctx.fillRect(x+1,y+1,r-2,r-2)
 }
}
function preview(el,t){
 if(!el.querySelector('.lifeDemo')){el.className='demo lifeGlass';el.innerHTML='<canvas class="lifeDemo" width="288" height="288"></canvas>'}
 let a=seed(16,5)
 for(let j=0;j<(t+44)%64;j++)a=next(a,16,true)
 paint(el.firstChild,a,16,true)
}
const read=()=>{try{return JSON.parse(localStorage.getItem(key))}catch{}}
function open(){
 if(document.querySelector('#lifeLab'))return
 const d=document.createElement('dialog');d.id='lifeLab'
 d.innerHTML=`<header><button data-act="exit">‹ 返回</button><strong>涌现 <small> / LIFE</small></strong><button data-act="rules">规则 ?</button></header>
 <div class="lifeRoot"><div class="lifeWorld"><div class="lifeData"><span></span><span></span><span></span></div>
 <canvas width="960" height="960" aria-label="生命画布"></canvas>
 <div class="lifeTools"><button data-act="back">↶ 回退</button><button data-act="run">▶ 开始</button><button data-act="step">下一代</button><button data-act="speed"></button>
 <button data-act="rand">随机</button><button data-act="book">图鉴</button><button data-act="reset">重置</button><button data-act="set">设置</button></div></div>
 <aside><div class="lifeStatus"></div><div class="lifeSeats">
 <div><picture class="actorBox"><img alt="Lumi"></picture><p><b>Lumi</b><output></output></p></div>
 <div><picture class="actorBox"><img alt="Kestrel"></picture><p><b>Kestrel</b><output></output></p></div></div>
 <div class="lifeNote"><span role="status"></span>涂抹时暂停 · 从活格起笔擦除</div></aside></div><div class="lifeSheet" hidden></div>`
 document.body.append(d)
 const q=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)],board=q('canvas'),sheet=q('.lifeSheet'),stats=all('.lifeData span'),[L,K]=all('.lifeSeats>div')
 let seat=0;try{seat=+localStorage.getItem('arc.seat')}catch{}
 L.hidden=seat===2||seat===3;K.hidden=seat===1||seat===3
 const saved=read(),ok=saved&&[24,48,96].includes(saved.n)&&saved.a?.length===saved.n**2&&saved.base?.length===saved.a.length
 let n=ok?saved.n:matchMedia('(max-width:740px)').matches?24:48,a=ok?Int8Array.from(saved.a):seed(n,5),base=ok?Int8Array.from(saved.base):a.slice(),gen=ok?saved.gen:0,loop=ok?saved.loop:true,glow=ok?saved.glow:true,speed=ok?saved.speed:1
 let hist=[],running=false,clock,anim,stroke,idx=5,event='',lastTalk=0,lastInput=Date.now(),intro=!ok||gen===0&&a.join()===seed(n,5).join(),pair=false,rewinds=0,randoms=0,edits=0,quiet=0
 function save(){
  try{localStorage.setItem(key,JSON.stringify({n,a:[...a],base:[...base],gen,loop,glow,speed}))}catch{q('.lifeNote').textContent='本次世界无法保存到浏览器'}
 }
 const talk=arcTalk.create(d,[L.querySelector('output'),K.querySelector('output')],i=>(i?K:L).querySelector('img'))
 function say(l,k,m=0){
  lastTalk=Date.now()
  const faces=[['期待','开怀笑','疑惑','温柔浅笑','认真思考'][m],['01','08','11','06','03'][m]]
  talk.sync(!sheet.hidden);talk.pair({},l,k,{seat,faces})
 }
 const pop=b=>b.reduce((s,x)=>s+(x>0),0)
 function draw(){
  paint(board,a,n,glow);marker()
  stats[0].textContent='第 '+gen+' 代';stats[1].textContent='人口 '+pop(a);stats[2].textContent=n+' × '+n
  q('.lifeStatus').textContent=(running?'● ':'Ⅱ ')+(event||(running?'演化中':'已暂停'))+' · '+(loop?'循环':'封闭')
  q('[data-act=run]').textContent=running?'Ⅱ 暂停':gen?'▶ 继续':'▶ 开始'
  q('[data-act=back]').disabled=!hist.length
  q('[data-act=speed]').textContent=speeds[speed]+' 代/s'
 }
 function showGift(){
  if(souvenirStore?.owned.has('glider'))q('.lifeNote span').textContent='✦ 五颗星的滑翔机 · 已收藏'
 }
 function pause(){talk.sync(true);running=false;clearTimeout(clock)}
 function fresh(b){
  talk.clear();pause();a=b;base=b.slice();gen=0;hist=[];event='';intro=false;pair=false;rewinds=0
  draw();save()
 }
 function tick(){
  const old=pop(a);hist.push(a);if(hist.length>32)hist.shift()
  a=next(a,n,loop);gen++
  let count=pop(a),period=0,ship=false,ago=hist.at(-4)
  if(count)for(let t=1;t<=hist.length;t++){
   const past=hist.at(-t)
   if(a.every((v,i)=>(v>0)===(past[i]>0))){period=t;break}
  }
  if(ago&&(count===5||count===9||count===12)&&count===pop(ago)){
   const live=[];ago.forEach((v,i)=>{if(v>0)live.push(i)})
   ship=[[1,1],[1,-1],[-1,1],[-1,-1],[2,0],[-2,0],[0,2],[0,-2]].some(([u,v])=>live.every(i=>a[(((i/n|0)+v+n)%n)*n+(i%n+u+n)%n]>0))
  }
  if(ship&&count===5&&gen>=16&&!souvenirStore?.owned.has('glider')){
   arcGifts.grant(8,1);showGift()
  }
  const meeting=pair&&count!==10
  if(ago&&count===10&&pop(ago)===10){
   const cells=[];ago.forEach((v,i)=>{if(v>0)cells.push(i)})
   const dirs=[[1,1],[1,-1],[-1,1],[-1,-1]]
   const moves=dirs.map(([u,v])=>cells.map(i=>(((i/n|0)+v+n)%n)*n+(i%n+u+n)%n))
   pair=moves.some((left,k)=>moves.slice(k+1).some(right=>{
    const dest=left.map((x,i)=>a[x]>0?x:right[i])
    return dest.every(x=>a[x]>0)&&new Set(dest).size===10&&dest.filter((x,i)=>x===left[i]).length===5
   }))
  }else pair=false
  const previous=event
  event=!count?'生命终止':period===1?'静止结构':period?'周期 '+period:ship?count===5?'滑翔机':'移动生命':count>=old*1.6&&count>10?'生命爆发':count<old*.45?'人口骤减':''
  const free=Date.now()-lastTalk>6000
  if(!count){pause();say('……我们再来一次吧？','存活数量，零。',2)}
  else if(intro&&ship&&gen>=16){intro=false;say('它好像在旅行。','它没有目的地。',3)}
  else if(period===1&&(!hist.at(-2)||!hist.at(-2).every((v,i)=>(v>0)===(a[i]>0))))say('它们安静下来了。','结构稳定。',3)
  else if(meeting)say('它们撞在一起了！','轨迹交汇，原来那两组光点变了。',2)
  else if(period>1&&previous!==event)say('它们在跳舞吗？','每 '+period+' 代回到原样。',1)
  else if(ship&&!intro&&free&&gen%64===4)say('它要去哪里呀？','四代完成一次位移。')
  else if(free&&event==='生命爆发')say('哇！一下子多了好多！','人口从 '+old+' 增至 '+count+'。',1)
  else if(free&&event==='人口骤减')say('刚才这里还很热闹……','只剩 '+count+' 个存活。',2)
  else if(free&&old<6&&count>old)say('有新的光点！','三个邻居，满足诞生条件。',1)
  
  draw()
 }
 function run(){
  if(running){pause();save();draw();return}
  if(!pop(a)){say('点几颗星星试试？','初始人口为零。');return}
  talk.sync(false);running=true;draw()
  const step=()=>{tick();if(running)clock=setTimeout(step,1000/speeds[speed]);else save()}
  clock=setTimeout(step,1000/speeds[speed])
 }
 function cell(e){
  const r=board.getBoundingClientRect(),c=v=>Math.max(0,Math.min(n-1,v|0))
  return [c((e.clientX-r.left)*n/r.width),c((e.clientY-r.top)*n/r.height)]
 }
 function ink(e){
  if(stroke?.id!==e.pointerId)return
  const [x,y]=cell(e),dx=x-stroke.x,dy=y-stroke.y,m=Math.max(1,Math.abs(dx),Math.abs(dy))
  for(let j=1;j<=m;j++)a[Math.round(stroke.y+dy*j/m)*n+Math.round(stroke.x+dx*j/m)]=stroke.value
  stroke.x=x;stroke.y=y;base=a.slice();draw()
 }
 board.onpointerdown=e=>{
  if(stroke||e.button!==0)return
  talk.clear();pause();lastInput=Date.now();pair=false;intro=false;event='';gen=0;hist=[];board.setPointerCapture(e.pointerId)
  const [x,y]=cell(e);cx=x;cy=y;stroke={x,y,value:a[y*n+x]>0?0:1,id:e.pointerId};ink(e)
 }
 board.onpointermove=ink
 board.onlostpointercapture=e=>{
  if(stroke?.id!==e.pointerId)return
  stroke=null;save();edits++
  if(pop(a)===1)say('再给它找两个朋友？','单个细胞无法独自延续。',2)
  else if(edits%8===0)say('你在照顾它们吗？','实验受到了外部干预。',4)
 }
 function dismiss(){talk.sync(false);clearInterval(anim);sheet.hidden=true;sheet.replaceChildren();q('.lifeRoot').inert=false;d.classList.remove('hasSheet');draw();save()}
 function panel(body){
  pause();draw();clearInterval(anim);d.scrollTop=0;sheet.hidden=false;d.classList.add('hasSheet');q('.lifeRoot').inert=true
  sheet.innerHTML='<section>'+body+'<button data-act="done">返回世界</button></section>'
  sheet.querySelector('button').focus()
 }
 function book(){
  let [name,desc]=atlas[idx],size=idx===9?48:idx===4?24:16
  panel('<div><button data-act="prev">◀</button> '+(idx+1)+' / 10　'+name+' <button data-act="next">▶</button></div><canvas width="480" height="480"></canvas><p>'+desc+'</p><button data-act="use">'+(size>n?'扩至 48 × 48 并':'')+'替换世界</button>')
  let demo=seed(size,idx);const c=sheet.querySelector('canvas');paint(c,demo,size,true)
  anim=setInterval(()=>{demo=next(demo,size,idx===5||idx===6);paint(c,demo,size,true)},230)
 }
 function config(){
  panel('<strong>世界设置</strong><p>调整尺寸会居中保留图案，重新计代。</p>'+[24,48,96].map(v=>'<button data-act="size'+v+'" aria-pressed="'+(n===v)+'">'+v+'²</button>').join('')+'<p><button data-act="edge">边界 · '+(loop?'循环':'封闭')+'</button><button data-act="glow">显示 · '+(glow?'余晖':'经典')+'</button></p><button data-act="clear">清空世界</button>')
 }
 function visibility(){if(document.hidden){pause();draw();save()}}
 const idle=setInterval(()=>{
  if(!sheet.hidden||document.hidden||!running)return
  save()
  if(Date.now()-lastInput>45000&&Date.now()-lastTalk>30000){
   if(quiet++%2===0)say('它们知道我们在看它们吗？','没有证据能证明这一点。',4)
   else say('我们坐在这里，已经过了好多代了。','对它们来说，已经是第 '+gen+' 代。',3)
   lastInput=Date.now()
  }
 },5000)
 function close(){pause();save();clearInterval(idle);clearInterval(anim);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',save);d.close();d.remove()}
 function action(id){
  if(stroke||(!sheet.hidden&&id==="rules"))return
  lastInput=Date.now()
  if(id==='exit')return close()
  if(id==='run')return run()
  if(id==='rules')return panel('<strong>生命游戏 · 八个邻居</strong><p>每一代，所有格子同时更新。<br>活细胞有 2 或 3 个活邻居就能存活。<br>太孤单或太拥挤都会消亡。<br>空格恰好有 3 个活邻居就会诞生。</p><p>余晖是死亡的残影，不参与计算。<br>循环边界让两端相接，封闭边界外始终为空。</p><p>动笔会以新图案重新计代，重置可回到第 0 代。仅在本浏览器保存一个世界。</p>')
  if(id==='book')return book()
  if(id==='set')return config()
  if(id==='done')return dismiss()
  if(id==='prev'||id==='next'){idx=(idx+(id==='next'?1:9))%10;return book()}
  if(id==='use'){if(idx===9&&n<48)n=48;fresh(seed(n,idx));intro=idx===5;say('这就是'+atlas[idx][0]+'呀。',atlas[idx][1]);dismiss()}
  if(id==='edge'){loop=!loop;hist=[];event='';config()}
  if(id==='glow'){glow=!glow;config()}
  if(id.startsWith('size')){
   const v=+id.slice(4);if(v===n)return
   const b=new Int8Array(v*v),off=(v-n)/2
   for(let i=0;i<a.length;i++)if(a[i]>0){
    const x=i%n+off,y=(i/n|0)+off
    if(x<0||x>=v||y<0||y>=v){sheet.querySelector('p').textContent='图案超出新边界，先擦除外围细胞再缩小。';return}
    b[y*v+x]=1
   }
   n=v;cx=cy=n>>1;fresh(b);dismiss()
  }
  if(id==='clear')return panel('<p>清空当前世界和回退记录？</p><button data-act="empty">确认清空</button>')
  if(id==='empty'){fresh(new Int8Array(n*n));say('等你点亮第一颗。','画布已清空。');dismiss()}
  if(id==='rand'){fresh(Int8Array.from({length:n*n},()=>Math.random()<.24?1:0));say('这一次会长成什么呢？','第 '+(++randoms)+' 次随机创世。')}
  if(id==='speed')speed=(speed+1)%speeds.length
  if(id==='step'){pause();tick()}
  if(id==='back'&&hist.length){talk.clear();pause();a=hist.pop();gen--;event='';if(++rewinds%3===0)say('如果我们也有这个按钮就好了。','……',3)}
  if(id==='reset'){fresh(base.slice());intro=a.join()===seed(n,5).join();say('再看一遍吧。','已回到第零代。')}
  draw();save()
 }
 d.onclick=e=>{const id=e.target.closest('[data-act]')?.dataset.act;if(id)action(id)}
 d.oncancel=e=>{e.preventDefault();sheet.hidden?close():dismiss()}
 d.onkeydown=e=>{e.stopPropagation();if(sheet.hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();action(e.key==='ArrowLeft'?'back':'step')}}
 document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',save)
 say(ok?'上次的世界还在哦。':'试试看，按一下开始？',ok?'存档已恢复。':'五颗细胞，准备就绪。')
 let cx=n>>1,cy=n>>1
 function marker(){
  if(!d.classList.contains('pocket'))return
  const ctx=board.getContext('2d'),r=board.width/n
  ctx.strokeStyle='#ffbc61';ctx.lineWidth=Math.max(2,r/8)
  ctx.strokeRect(cx*r,cy*r,r,r)
 }
 function markCell(v){
  if(stroke||(a[cy*n+cx]>0)===!!v)return
  const b=a.slice();b[cy*n+cx]=v;fresh(b)
 }
 attachPocket(d,{labels:['绘制','擦除'],exit:close,freeze(){pause();draw()},change:draw,blocked:()=>!sheet.hidden,back:dismiss,
  move(i){pause();const p=padStep(cy*n+cx,i,n,n);cx=p%n;cy=p/n|0;draw()},repeat:75,
  a:()=>markCell(1),b:()=>markCell(0),start:run})
 showGift();draw();d.showModal()
}
return {open,preview,next,paint}
})()
