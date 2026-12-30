// The terminal shelf, home conversations and cabinet share the same ownership set.
const arcGifts=(()=>{
 const extra=[
  ['tile128','128 方块','在 2048 中合出 128。','#b9ef91',['+---+','|128|','+---+'],['疑惑','架子上要是再放一个 128 呢？','认真','我量过了。中间隔着一本书。']],
  ['whiteApple','白苹果','贪吃蛇一局吃到 5 颗苹果。','#e6f5ff',['   / ',' (v) ','(   )',' (_) '],['期待','你说白苹果是什么味道的？','思考','先闻闻。上次你一口就吃完了。']],
  ['mineFlag','小红旗','扫雷排除所有危险，打开全部安全格。','#ff8f84',['|>>>','|>> ','|   ','=== '],['憋笑','谁把小红旗插到我枕头上了？','盯','那下面有你藏的辣条。']],
  ['echoGlass','回声窗片','窗灯回声连续答对 5 轮。','#ffcd86',['+---+','|* .|','|. *|','+---+'],['温柔浅笑','我想把那五下灯光带回来。','浅笑','带回来了。点开窗片看看。']],
  ['wing','红隼羽翼','飞翔的 Kestrel 一局飞过 5 座信号塔。','#ffad96',['   //',' /// ','///> ',' /   '],['期待','可以借我一边翅膀吗？','浅笑','好。起飞的时候记得牵紧我。']],
  ['xoNote','井字棋便签','下完一盘井字棋，平局也算。','#c4baff',['X|O| ','-+-+-',' |X|O','-+-+-',' | |X'],['疑惑','这张便签背面怎么还有棋盘？','认真','正面下完，你肯定还要再来。']],
  ['handNote','猜拳纸条','完成一场抢五猜拳，任一方先到 5 分。','#ffd59e',['.---.','| ? |','|  / ',"'--  "],['憋笑','打开之前猜一下，我写了什么？','盯','剪刀。你刚才一直在找胶带。']],
  ['crate','迷你数据箱','推箱子完成任意一关归档。','#e8af80',['+---+','|x x|','| x |','|x x|','+---+'],['开怀笑','最后一个箱子，总算推进去了！','思考','等一下。搬家时怎么推出来？']]
 ]
 const games=['2048','贪吃蛇','扫雷','窗灯回声','飞翔的 Kestrel','井字棋','猜拳','推箱子','生命游戏','小小实验室']
 const keys=[...extra.map(r=>r[0]),'glider','pane']
 const goals=[128,5,71,5,5,1,5,1,1,1]
 const storage='apple.arcade.gifts.1'
 let notes={}
 try{
  const saved=JSON.parse(localStorage.getItem(storage))
  if(saved&&typeof saved==='object'&&!Array.isArray(saved))notes=saved
 }catch{}
 const owned=i=>souvenirStore.owned.has(keys[i])
 const count=()=>keys.filter((_,i)=>owned(i)).length
 const trace=seq=>Array.isArray(seq)&&seq.length>=5&&seq.slice(0,5).every(n=>Number.isInteger(n)&&n>=0&&n<4)?seq.slice(0,5):null
 function write(){try{localStorage.setItem(storage,JSON.stringify(notes))}catch{}}
 function grant(i,value,source='亲手获得',seq){
  if(!Number.isFinite(value)||value<goals[i])return
  const key=keys[i],lights=i===3&&trace(seq)
  if(owned(i)){
   if(lights&&!trace(notes[key]?.lights)){notes[key]={...notes[key],lights};write()}
   return
  }
  notes[key]={source,lights:lights||null};write()
  discover(key,source==='旧记录')
  if(source==='旧记录')return
  const dialog=document.querySelector('dialog[open]')
  if(!dialog)return
  const tag=document.createElement('div')
  tag.className='giftToast';tag.setAttribute('role','status')
  tag.textContent='✦ 收进纪念册  ·  '+memories.get(key)[1]
  dialog.append(tag)
  const timer=setTimeout(()=>tag.remove(),2700)
  dialog.addEventListener('close',()=>{clearTimeout(timer);tag.remove()},{once:true})
 }
 function trial(id,actors,personal){
  if(owned(id))return
  const value=Math.max(...actors.map(a=>id===0?Math.max(...a.cells().map(c=>Number(c[0]))):a.rank()[0]))
  grant(id,value,personal?'同场挑战':'一起观战')
 }
 function restore(read){
  const old=(id,v)=>grant(id,v,'旧记录')
  const merge=read('apple.merge.1',null)
  if(Array.isArray(merge?.board)&&merge.board.length===16&&merge.board.every(Number.isSafeInteger))
   old(0,Math.max(...merge.board))
  for(let n=0;n<3;n++){
   old(1,read('arc.snake'+n,0))
   const sec=read('arc.record'+n,0)
   if(Number.isFinite(sec)&&sec>0)old(2,71)
  }
  old(3,read('windowBest',0));old(4,read('flightBest',0))
  old(5,read('xoWins',0))
  const wins=read('rpsWins',0)
  if(Number.isInteger(wins)&&wins>0)old(6,5)
  const db=read('box.v2',{})
  if(db&&Object.entries(db).some(([k,v])=>/^(?:[0-9]|[12][0-9])$/.test(k)&&Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>0)))old(7,1)
 }
 // Each sprite is drawn on a nine-pixel grid. + marks highlights, o marks trim.
 const sprites=[
  ['.#######.','#+++++++#','#.......#','#.......#','#.......#','#.......#','#.......#','#ooooooo#','.#######.'],
  ['.....oo..','....oo...','..##.##..','.#######.','.+######.','.+######.','.#######.','..#####..','..##.##..'],
  ['.o.......','.o####...','.o######.','.o######.','.o####...','.o.......','.o.......','ooo......','ooooo....'],
  ['ooooooooo','o###o+++o','o###o+++o','o###o+++o','ooooooooo','o+++o###o','o+++o###o','o+++o###o','ooooooooo'],
  ['.......##','.....###.','...####..','..#######','.######..','.#######.','.+###....','.+.###...','+........'],
  ['#.#o...o.','.#.o.o.o.','#.#o...o.','ooooooooo','...o#.#o.','.o.o.#.o.','...o#.#o.','ooooooooo','...o...o#'],
  ['..#######','..#+++++#','..#oooo+#','..#+++++#','..#ooo++#','..#+++++#','###+++++#','#++++++#.','.######..'],
  ['#########','#ooooooo#','#o+ooo+o#','#oo+o+oo#','#ooo+ooo#','#oo+o+oo#','#o+ooo+o#','#ooooooo#','#########'],
  ['.........','....##...','....##...','......##.','......##.','..######.','..######.','.........','.........'],
  ['.........','.###.###.','.###.###.','.###.###.','.........','.###.###.','.###.###.','.###.###.','.........']
 ]
 function sprite(i){
  const art=document.createElement('span')
  art.className='giftArt';art.setAttribute('aria-hidden','true')
  sprites[i].forEach((line,y)=>[...line].forEach((v,x)=>{
   if(v==='.')return
   const dot=document.createElement('i')
   dot.style.gridArea=(y+1)+' / '+(x+1)
   dot.style.background=v==='+'?'#fff4dc':v==='o'?(i===1?'#95d981':'#765443'):'var(--tint)'
   art.append(dot)
  }))
  if(i===0)art.classList.add('numberBlock')
  return art
 }
 function open(selected){
  const d=document.createElement('dialog')
  d.id='giftBook';d.setAttribute('aria-label','游戏纪念册')
  d.innerHTML='<header><b>游戏纪念册</b><small></small><button>收起 ×</button></header><div class="giftGrid"></div><section aria-live="polite"></section>'
  const q=s=>d.querySelector(s),panel=q('section')
  q('small').textContent=count()+' / '+keys.length
  let blink
  function select(i){
   d.querySelectorAll(".giftArt .lit").forEach(el=>el.classList.remove("lit"))
   clearInterval(blink)
   const row=memories.get(keys[i]),have=owned(i),note=notes[keys[i]]
   cards.forEach((el,n)=>el.setAttribute('aria-pressed',String(i===n)))
   panel.replaceChildren()
   const line=(tag,txt)=>{
    const el=document.createElement(tag);el.textContent=txt;panel.append(el);return el
   }
   line('strong',games[i]+'  /  '+(have?row[1]:'未收藏')).style.color=row[3]
   line('small',row[2]+(have?'  ✓ '+(note?.source||'已收藏'):''))
   if(!have){
    line('p',i<8?'自己玩或看她们完成都算。重播和接管练习不计入。':'在游戏机的「生命游戏」中打开'+(i===8?'普通棋盘。':'小小实验室。'))
    return
   }
   if(i===3){
    const lights=trace(note?.lights)
    if(lights){
     const replay=line('button','▷ 重温灯光  '+lights.map(n=>n+1).join(' · '))
     replay.dataset.ownSound='true'
     const answer=line('small','')
     replay.onclick=()=>{
      answer.textContent=''
      clearInterval(blink)
      const dots=cards[i].querySelectorAll('.giftArt i')
      const reset=()=>dots.forEach(el=>el.classList.remove('lit'))
      let t=0
      function pulse(){
       if(t<=15)reset()
       if(!d.open||document.hidden||t===18){reset();clearInterval(blink);return}
       if(t>=10){
        if(t===15){
         dots[1*9+7].classList.add('lit');tap(.66)
         answer.textContent='……对街亮了一下。回家看看窗台吧。'
         souvenirStore.rememberSixth()
        }
        t++;return
       }
       if(!(t%2)){
        const n=lights[t/2]
        dots.forEach((el,z)=>{if(Math.abs(z%9-(n%2?6:2))<2&&Math.abs(Math.floor(z/9)-(n>=2?6:2))<2)el.classList.add('lit')})
        tap([.78,.96,1.12,1.36][n])
       }
       t++
      }
      pulse();blink=setInterval(pulse,310)
     }
    }else line('p','再答对第 5 轮，就能把那五下灯光也收进来。')
   }
   const [,l,,k]=row[5]
   line('p','Lumi　'+l);line('p','Kestrel　'+arcTalk.voice(1,k))
  }
  const cards=keys.map((key,i)=>{
   const el=document.createElement('button'),row=memories.get(key)
   el.style.setProperty('--tint',row[3]);el.className=owned(i)?'found':'locked'
   el.append(sprite(i),owned(i)?row[1]:games[i])
   el.onclick=()=>{select(i);panel.scrollIntoView({block:'nearest'})};q('.giftGrid').append(el);return el
  })
  q('header button').onclick=()=>d.close()
  d.onclose=()=>{clearInterval(blink);d.remove()}
  document.body.append(d);select(selected);d.showModal()
 }
 return {extra,grant,trial,restore,open,count,streetTrace:()=>owned(3)?trace(notes.echoGlass?.lights):null}
})()
