const cacheBox=(()=>{
const D=[-9,1,9,-1],arrows=['↑','→','↓','←']
function solve({floor,goals},p,b,limit=18000){
 const valid=new Set(goals)
 for(const x of valid)for(const d of D)if(floor.has(x+d)&&floor.has(x+d+d))valid.add(x+d)
 const queue=[[p,b,[]]],seen=new Set()
 for(let i=0;i<queue.length;i++){
  const [a,B,path]=queue[i]
  if(B.every(x=>goals.includes(x)))return path
  if(B.some(x=>!valid.has(x)))continue
  const reach=new Set([a]);let min=a
  for(const x of reach)for(const d of D){let y=x+d;if(floor.has(y)&&!B.includes(y)){reach.add(y);min=Math.min(y,min)}}
  const k=min+':'+B.slice().sort().join()
  if(seen.has(k))continue
  seen.add(k);if(seen.size>limit)return undefined
  B.forEach((x,j)=>D.forEach(d=>{
   if(reach.has(x-d)&&valid.has(x+d)&&!B.includes(x+d)){
    const next=B.slice();next[j]+=d
    queue.push([x,next,[...path,[x,d]]])
   }
  }))
 }
 return null
}
const art=['.....wwww......','....w....w.....','.....wwwwww....','...wwwwwwwww...','..wwwwwwwwgww..','.wwwwwvwwwggww.','.wwwwsfwwfwgww.','.wwwffffwfffww.','..wwdbffffdbww.','.vswdbffffdbwsv','wwsffpffffpfsww','wv..ssffffss.vw','v...wwvvvvww..v','...swwdwwdwws..','...fwwdwwdwwf..','....svvvvvvs...','.....dd..dd....']
const sprite='<svg viewBox="0 0 15 17" shape-rendering="crispEdges">'+art.map((r,y)=>[...r].map((c,x)=>c==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+({w:'#faf8ff',v:'#cbcce5',s:'#979abe',d:'#303955',f:'#ffebdc',b:'#6681ac',p:'#ff9e9c',g:'#aeff48'})[c]+'"/>').join('')).join('')+'</svg>'
const pad=n=>String(n).padStart(2,'0'),chap=['临时缓存','数据走廊','孪生索引','冷存储','深层归档']
function preview(el,t){
 el.className='demo boxDemo';let i=[0,1,2,2,2][t%5]
 el.innerHTML=Array.from({length:25},(_,j)=>'<i class="'+(j<5||j>=20||j%5===0||j===9?'rack':j===12+i?'crate'+(i===2?' stored':''):j===14?'bay':'')+'">'+(j===11+i?sprite:'')+'</i>').join('')
}
function read(){try{return JSON.parse(localStorage.getItem('box.v2'))||{}}catch{return {}}}
function open(){
 const dlg=document.createElement('dialog');dlg.id='cacheBox';document.body.append(dlg)
 dlg.innerHTML=`<header><button id="exitBox">‹ 游戏机</button><strong>缓存搬运</strong><button id="mapBox">选关 ▦</button></header>
 <section><div class="bxTitle"></div><div class="bxBoard"></div><div class="bxStats"></div>
 <div class="bxActions"><button>↶ 撤销</button><button>重开</button><button>提示</button></div>
 <div class="bxNote" aria-live="polite"></div><div class="bxWatch"><div class="bxL"><picture class="actorBox"><img alt="Lumi"></picture><div><strong>Lumi</strong><output></output></div></div><div class="bxK"><picture class="actorBox"><img alt="Kestrel"></picture><div><strong>Kestrel</strong><output></output></div></div></div>
 <small>点空地走路 · 点相邻箱子推一步 · 点远箱选方向<br>方向键 / WASD 移动　Z 撤销　R 重开</small></section><aside hidden></aside>`
 const q=s=>dlg.querySelector(s),board=q('.bxBoard'),menu=q('aside'),note=q('.bxNote'),[undo,restart,hint]=dlg.querySelectorAll('.bxActions button')
 let db=read(),n,p,b,w,h,floor,goals,par,history,steps,push,sel,won,tier,streak=0
 let seat=0;try{seat=+localStorage.getItem('arc.seat')}catch{}
 let probe
 function cancelProbe(){if(probe)probe.terminate();probe=null}
 const talk=arcTalk.create(dlg,[q('.bxL output'),q('.bxK output')],i=>q(i?'.bxK img':'.bxL img'))
 function say(l,k,mood=0,follow=[]){
  q('.bxWatch').hidden=seat===3
  q('.bxL').hidden=seat===2;q('.bxK').hidden=seat===1
  const faces=[['期待','开怀笑','疑惑','温柔浅笑'][mood],['01','08','11','06'][mood]]
  talk.sync(!menu.hidden);talk.pair({},l,k,{seat,follow,faces,scene:mood===2?'puzzled':undefined})
 }
 function checkDead(){
  if(typeof Worker==='undefined')return
  try{
   probe=new Worker('cachebox.js?v=67')
   probe.onmessage=e=>{
    if(e.data===null&&!won){
     note.textContent='当前布局已无解，可撤销'
     say('这次也卡住了吗？','此局无解。建议回退。',2)
    }
    cancelProbe()
   }
   probe.postMessage([{floor,goals},p,b])
  }catch{}
 }
 function start(i){
  cancelProbe();n=i;let f;[w,h,f,goals,p,b,par]=levels[n];floor=new Set(f);b=b.slice()
  history=[];steps=push=tier=streak=0;sel=null;won=false;menu.hidden=true;q('section').hidden=false
  note.textContent='将所有数据箱推到绿色虚线框里'
  if(i>=12&&i<18&&i%2)say('咦，多了一只箱子！','旧路线要重新评估。')
  else if(i>=18&&i<24)say('有些箱子已经亮啦。','绿箱也能推动。')
  else say('我来搬，你来指路吧~','只能推，不能拉。')
  render()
 }
 function free(x){return floor.has(x)&&!b.includes(x)}
 function route(to){
  const paths=new Map([[p,[]]])
  for(let [x,path] of paths){
   if(x===to)return path
   for(let d of D)if(free(x+d)&&!paths.has(x+d))paths.set(x+d,[...path,x+d])
  }
 }
 function options(x){return D.filter(d=>free(x+d)&&route(x-d))}
 function render(){
  q('.bxTitle').textContent=pad(n+1)+' / 30　'+chap[Math.floor(n/6)]+'　·　最优 '+par+' 推'
  board.style.setProperty('--cols',w+2);board.style.setProperty('--rows',h+2);board.replaceChildren()
  let dirs=sel==null?[]:options(sel)
  for(let y=0;y<h+2;y++)for(let x=0;x<w+2;x++){
   let a=y*9+x,e=document.createElement('button'),goal=goals.includes(a),box=b.includes(a),dir=dirs.includes(a-sel)&&sel!=null
   e.className=!floor.has(a)?'rack':box?'crate'+(goal?' stored':'')+(sel===a?' picked':''):goal?'bay':''
   if(!floor.has(a)&&![-10,-9,-8,-1,1,8,9,10].some(d=>floor.has(a+d)&&Math.abs((a+d)%9-x)<=1))e.className='void'
   e.disabled=!floor.has(a)||won
   e.setAttribute('aria-label',dir?'推动'+arrows[D.indexOf(a-sel)]:a===p?'Lumi':box?'数据箱':goal?'归档点':'走到'+(y+1)+'行'+(x+1)+'列')
   e.innerHTML=(a===p?sprite:'')+(dir?'<b>'+arrows[D.indexOf(a-sel)]+'</b>':'')
   e.onclick=()=>tap(a,dir);board.append(e)
  }
  q('.bxStats').textContent='归档 '+b.filter(x=>goals.includes(x)).length+'/'+b.length+'　推动 '+push+'　步数 '+steps
  undo.disabled=!history.length;hint.disabled=won&&n===29;hint.textContent=won?(n===29?'已完成':'下一关 ›'):'提示'
 }
 function act(to,x,d){
  let path=route(to)
  if(!path||(!path.length&&!d)||d&&!free(x+d))return
  if(d)cancelProbe();history.push([p,b.slice(),push,steps]);sel=null;tier=streak=0;steps+=path.length;p=to;note.textContent=''
  if(d){
   b[b.indexOf(x)]+=d;p=x;push++;steps++
   gameFx.hit(goals.includes(x+d)?'bay':'push')
   won=b.every(v=>goals.includes(v))
   if(won){
    arcGifts.grant(7,1)
    let old=db[n]||{}
    db[n]=[Math.min(old[0]??Infinity,push),Math.min(old[1]??Infinity,steps)]
    try{localStorage.setItem('box.v2',JSON.stringify(db))}catch{}
    note.textContent='✓ 归档完成　'+(push===par?'最优解！':'最佳 '+db[n][0]+' 推')+' · 最佳 '+db[n][1]+' 步'
    if(push===par)say('诶？一次推动也省不下啦！','最优推动次数，漂亮。',1,['那我可以歇一会儿了吗？','可以。我去拿水。'])
    else say('都放好啦！','全部就位。',1)
   }else if(!goals.includes(x+d)&&D.some((v,i)=>!floor.has(x+d+v)&&!floor.has(x+d+D[(i+1)%4]))){
    note.textContent='箱子卡在墙角了，可以撤销';say('糟了，这下推不出来了……','死角。建议撤销。',2)
   }else{
    if(goals.includes(x+d))say('又亮了一格！','还差 '+b.filter(v=>!goals.includes(v)).length+' 箱。',1)
    else if(goals.includes(x))say('诶，又推出来啦？','临时腾位置。')
    else if(push%3===1)say('我能从哪边绕过去呀？','先留好退路。')
    else if(push%3===2)say('这里有点挤……','注意推箱顺序。')
    else say('慢慢来，我跟着你。','观察下一处落脚点。')
    checkDead()
   }
  }
  render()
  if(d)gameFx.shine(board.children[Math.floor((x+d)/9)*(w+2)+(x+d)%9])
 }
 function tap(a,dir){
  if(dir)return act(sel-(a-sel),sel,a-sel)
  if(!b.includes(a)){sel=null;note.textContent='';render();return act(a)}
  if(sel!==a&&D.includes(a-p)&&free(a+a-p))return act(p,a,a-p)
  sel=sel===a?null:a;note.textContent=sel===null?'':options(a).length?'点箭头，自动绕到箱子背后推一步':'这个箱子暂时推不动';render()
 }
 undo.onclick=()=>{
  cancelProbe();if(!history.length)return
  ;[p,b,push,steps]=history.pop();won=false;sel=null;tier=0;note.textContent='已撤销'
  if(++streak>=3)say('没关系，再想想~','正在进行深度优先搜索。',3)
  else say('再试一次~','已回退。')
  render()
 }
 restart.onclick=()=>start(n)
 hint.onclick=()=>{
  if(won)return start(n+1)
  const path=solve({floor,goals},p,b)
  if(!path)return note.textContent=path===null?'当前无解，请撤销或重开':'暂时找不到路线，试试撤销'
  const [x,d]=path[0];sel=x
  note.textContent=['先看高亮的箱子','向 '+arrows[D.indexOf(d)]+' 推一步','站在第 '+(Math.floor((x-d)/9)+1)+' 行第 '+((x-d)%9+1)+' 列，推 '+arrows[D.indexOf(d)]][Math.min(tier++,2)]
  render()
 }
 function toggle(){
  menu.hidden=!menu.hidden;q('section').hidden=!menu.hidden
  talk.sync(!menu.hidden)
  if(menu.hidden)return
  menu.replaceChildren()
  let stats=Object.keys(db).length,optimal=levels.filter((l,i)=>db[i]?.[0]===l[6]).length
  for(let j=0;j<5;j++){
   let group=document.createElement('div');group.innerHTML='<p>'+chap[j]+'</p>'
   for(let i=j*6;i<j*6+6;i++){
    let e=document.createElement('button')
    e.textContent=pad(i+1)+(db[i]?db[i][0]===levels[i][6]?'★':'✓':'')
    if(i===n)e.className='here'
    e.onclick=()=>start(i);group.append(e)
   }
   menu.append(group)
  }
  let m=document.createElement('p');m.textContent='纪念品 · '+['缓存箱','索引密钥','归档磁盘','零冗余'].map((v,i)=>([stats,db[14],stats===30,optimal>=10][i]?'◆ ':'◇ ')+v).join('　');menu.append(m)
 }
 q('#mapBox').onclick=toggle
 function close(){cancelProbe();dlg.close();dlg.remove()}
 q('#exitBox').onclick=close
 dlg.oncancel=e=>{e.preventDefault();menu.hidden?close():toggle()}
 dlg.onkeydown=e=>{
  e.stopPropagation()
  if(!menu.hidden)return
  let k=e.key.toLowerCase(),d=D[['arrowup','arrowright','arrowdown','arrowleft','w','d','s','a'].indexOf(k)%4]
  if(k==='z')undo.click()
  if(k==='r')restart.click()
  if(d&&!won){e.preventDefault();if(free(p+d))act(p+d);else if(b.includes(p+d))act(p,p+d,d)}
 }
 attachPocket(dlg,{labels:['提示','撤销'],freeze(){},exit:close,blocked:()=>!menu.hidden,back:toggle,
  move(i){if(won)return;const d=[-1,-9,1,9][i];if(free(p+d))act(p+d);else if(b.includes(p+d))act(p,p+d,d)},
  a:()=>hint.click(),b:()=>undo.click(),start:toggle})
 dlg.showModal();start(Math.max(0,levels.findIndex((_,i)=>!db[i])))
}
const levels=[[3,1,[10,11,12],[12],10,[11],1],[3,3,[10,11,12,19,20,21,30],[30],19,[20],2],[4,4,[10,11,12,13,19,20,21,22,28,29,30,37,38,39],[39],37,[20],3],[4,4,[10,11,19,20,28,29,30,31,37,38,39,40],[37,38],40,[28,29],8],[5,4,[10,13,14,19,20,21,22,23,28,30,31,32,37,38,39],[10,21],10,[20,30],9],[7,4,[15,16,19,20,21,22,23,24,25,29,30,32,33,38,39],[15,19],15,[24,30],10],[6,4,[10,19,20,22,23,24,28,29,30,31,32,33,37,38,39],[10,39],10,[29,30],10],[5,4,[12,13,21,22,23,28,29,30,31,32,37,38,39,40,41],[32,38],12,[30,39],11],[5,5,[13,14,21,22,23,30,31,32,37,38,39,40,46,47,48,49],[47,48],21,[38,39],12],[5,4,[10,11,12,13,14,19,20,21,22,23,30,32,39,40,41],[11,41],13,[12,21],13],[5,4,[10,11,13,14,19,20,21,22,23,28,29,30,31,32,37,38],[14,23],10,[21,22],14],[4,6,[10,11,12,13,19,20,28,29,38,46,47,48,49,55,56,57,58],[13,55],49,[38,47],15],[5,4,[10,11,12,13,14,19,20,21,22,23,28,30,31,32,37,38,39],[31,32],10,[20,21],8],[5,4,[10,11,12,13,14,19,20,21,22,23,28,30,31,32,37,38,39],[11,31,32],10,[11,20,21],14],[7,4,[11,12,13,14,15,16,19,20,22,23,25,28,29,30,31,32,33,34,37,40,41],[33,37],16,[32,33],9],[7,4,[11,12,13,14,15,16,19,20,22,23,25,28,29,30,31,32,33,34,37,40,41],[15,33,37],16,[15,32,33],15],[7,5,[13,14,15,16,20,22,24,25,28,29,30,31,32,33,34,37,38,39,43,51,52],[34,43],13,[22,25],10],[7,5,[13,14,15,16,20,22,24,25,28,29,30,31,32,33,34,37,38,39,43,51,52],[33,34,43],13,[22,25,33],18],[5,4,[10,11,12,13,14,19,20,21,22,23,30,32,39,40,41],[12,41],13,[12,21],12],[5,6,[10,11,19,20,21,22,23,28,29,30,32,37,39,41,46,47,48,49,50,57,58,59],[41,47],10,[22,47],13],[6,4,[11,12,13,14,15,19,20,22,24,28,29,30,31,32,33,37,38,39,40],[13,20,39],11,[20,30,38],16],[7,4,[10,11,13,19,20,21,22,23,24,25,28,29,30,31,32,33,34,43],[13,33,43],25,[22,24,33],18],[6,6,[10,11,12,19,21,28,29,30,31,32,33,37,39,40,42,46,47,48,49,50,51,56,57,58],[19,46,51],33,[19,30,32],19],[7,5,[14,15,16,19,20,21,23,25,28,29,30,31,32,33,34,38,39,41,42,43,47,48,50,51,52],[33,34,50],50,[33,41,51],22],[7,4,[10,11,12,13,14,22,23,24,25,31,32,33,34,37,38,39,40,41,42,43],[10,37,39,42],37,[13,23,32,38],22],[5,5,[10,11,12,19,20,21,28,29,30,31,32,37,38,39,40,41,46,47,48],[11,20,40,46],37,[28,29,30,40],24],[6,4,[10,11,13,14,15,19,20,22,23,24,28,29,30,31,32,33,37,38,39,40,41,42],[15,23,24,41],10,[29,30,31,38],27],[7,5,[11,13,15,16,19,20,22,23,24,25,28,29,30,31,32,33,34,37,38,39,41,42,46,47,48,49,51],[19,29,38,51],11,[20,23,30,38],28],[7,6,[10,11,12,13,14,15,19,20,21,22,24,29,30,32,37,38,39,40,41,42,43,46,47,48,50,51,52,55,56,59,60,61],[10,38,42,46],32,[29,30,40,41],34],[7,6,[11,12,14,15,16,20,21,24,28,29,30,32,33,34,37,38,39,40,41,42,43,47,48,51,52,56,57,60,61],[11,16,20,56],14,[15,30,41,48],39]]
if(typeof document==='undefined'&&typeof self!=='undefined')self.onmessage=e=>self.postMessage(solve(...e.data))
return {open,preview,levels,solve,sprite}
})()
