let souvenirStore
const keepsakes=[
 ['chalk','半截粉笔','翻到任一期 mj 校园的末页。','#e8ecf3',['   __','  / /',' / /','/_/'],['疑惑','谁把粉笔放进我口袋啦？','认真','你说下次被叫上黑板，要有备无患。']],
 ['melon','西瓜','在文学馆读完《第二声》。','#bded91',['. . .',' . . ','(---)',' `-´ '],['憋笑','所以那天，真是拿脑袋敲的门？','盯','西瓜比我贵。']],
 ['frame','合照','在绘图馆打开双人对照。','#ffc78b',['.---.','|o o|','|^-^|',"'---'"],['期待','重拍一张好不好？你眨眼啦。','浅笑','上一张也留着。那张你笑得最开心。']],
 ['stamp','邮票','从工坊导出一张 PNG。','#efabac',['+---+','| * |','| / |','+---+'],['温柔浅笑','第一张寄给谁呀？','害羞','寄给明天坐在这里的我们。']],
 ['book','同桌纪念册','集齐粉笔、西瓜、合照和邮票。','#a2dcee',['__ __','| V |','| | |','|_^_|'],['平常','最后一页怎么是空的？','浅笑','留给下学期的第一天。']],
 ['glider','五颗星的滑翔机','在生命游戏中，让一架滑翔机飞到第 16 代。','#9ff1c2',['  *','    *','* * *'],['温柔浅笑','我把那五颗星放在架子上了。它们会不会飞走呀？','浅笑','放心，架子上的时间是暂停的。']],
 ['pane','四格小窗','在小小实验室看完两架飞船相遇，留下四格稳定的光。','#ffd88c',['** **','** **','     ','** **','** **'],['期待','我们的小窗亮了。','浅笑','给你留着。']],
 ...arcGifts.extra,
 ['firstDay','第一天','拆开新年联名信 · cat ~/mail/2027','#ffc99e',['+-----+','|01.01|','+-----+'],['温柔浅笑','背面也写了字哦。','浅笑','留给明天看。以上。']],
 ['yearSecond','两年的一秒','在天台见证零点，或完整看完往期跨年。','#ffdb91',['+-----+','|23:59|','+-----+'],['期待','这个可以一直留着吗？','浅笑','已经保存了。']]
]
const memories=new Map(keepsakes.map(row=>[row[0],row]))
let pending=[]
try{pending=JSON.parse(localStorage.applePending||'[]').filter(id=>memories.has(id.split(':')[0]))}catch{}
function rememberQueue(){try{localStorage.applePending=JSON.stringify(pending)}catch{}}
function discover(id,silent=false){
 const {owned,earn}=souvenirStore
 if(owned.has(id))return
 earn(id,silent)
 pending.push(id);rememberQueue()
 if(id!=='book'&&keepsakes.slice(0,4).every(([k])=>owned.has(k)))discover('book',silent)
}
function homeEcho(){
 if(!pending.length&&!arcHome.next())return
 const b=document.createElement('button')
 b.textContent=!pending.length?'✦ 游戏机收好了 · 回家听听她们怎么说 ›':'✦ '+memories.get(pending[0].split(':')[0])[1]+'已上架 · 回家听听她们怎么说 ›'
 b.onclick=()=>go(7)
 $('#notice').append(b)
}
function workshop(root,works){
 const box=document.createElement('details')
 box.className='workbench'
 box.innerHTML=`<summary>＋ 双人对照 · 表情包工坊</summary>
 <div class="bench"><canvas width="960" height="580" aria-label="表情包预览"></canvas>
 <div class="edits"><div class="modes"><button>双人</button><button>Lumi</button><button>Kestrel</button></div>
 <label>Lumi<select></select><input maxlength="24" value="你还在吗？" placeholder="上方配字（可留空）"></label>
 <label>Kestrel<select></select><input maxlength="24" value="一直在。以上。" placeholder="上方配字（可留空）"></label>
 <div class="modes"><button>换一组</button><button>背景 · 雪夜</button></div>
 <button class="export" disabled>保存 PNG ↓</button><small role="status"></small></div></div>`
 root.prepend(box)
 const canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d'),fields=[...box.querySelectorAll('label')]
 const [duo,lumi,kestrel,random,bg,save]=box.querySelectorAll('button'),status=box.querySelector('small')
 let mode=0,light=false,revision=0
 const cache=new Map()
 fields.forEach((field,i)=>{
  const select=field.querySelector('select')
  for(const w of works.filter(w=>w.actor===(i?'Kestrel':'Lumi')))select.add(new Option(w.title,w.still||w.src))
  select.selectedIndex=i?7:4
  field.querySelector('input').setAttribute('aria-label',(i?'Kestrel':'Lumi')+' 配字')
 })
 const film=document.createElement('div');film.className='modes filmStrip'
 save.before(film)
 const frames=[
  ['快门前','疑惑','盯','定时器怎么还没响？','你按的是录像。'],
  ['咔嚓','开怀笑','惊讶','那就现在！','等一下——'],
  ['快门后','憋笑','浅笑','这张要删掉吗？','发给我。原图。以上。']
 ]
 const windows=[];windows.push(['窗左','认真思考','浅笑','我画了窗外的雪。','那你自己呢？'],['窗右','温柔浅笑','认真','你怎么只画了我？','雪在你那张里。'])
 let draft=null,windowSide=0
 function applyFrame(values){
  fields.forEach((f,j)=>{
   f.querySelector('select').selectedIndex=values[j]
   f.querySelector('input').value=values[j+2]
  })
  ;[duo,lumi,kestrel][values[4]].click()
 }
 function frameButton(title,fn){
  const b=document.createElement('button');b.textContent=title;b.onclick=fn;film.append(b);return b
 }
 function addFrame([title,l,k,a,b]){frameButton(title,()=>{
  living.fx(title==='咔嚓'?4:3);if(!draft)draft=[...fields.map(f=>f.querySelector('select').selectedIndex),...fields.map(f=>f.querySelector('input').value),mode]
  restore.hidden=false
  windowSide=title==='窗左'?1:title==='窗右'?2:title==='同一扇窗'?3:0
  applyFrame([l,k].map((v,j)=>Array.from(fields[j].querySelector('select').options).findIndex(o=>o.text===v)).concat(a,b,0))
 })}
 frames.forEach(addFrame)
 living.gallery(film)
 const streetB=frameButton('沿窗景回到街上',()=>living.street(canvas));streetB.hidden=true
 let unlocked=0
 box.refreshFilm=()=>{
  if(!unlocked&&souvenirStore.negative){windows.forEach(addFrame);unlocked=1}
  if(unlocked===1&&souvenirStore.repaired){addFrame(['同一扇窗','温柔浅笑','浅笑','原来是同一扇窗呀。','只是坐的位置不一样。']);unlocked=2}
 }
 box.refreshFilm()
 const restore=frameButton('还原草稿',()=>{windowSide=0;applyFrame(draft);draft=null;restore.hidden=true})
 restore.hidden=true
 function load(src){
  if(!cache.has(src)){
   const img=new Image();img.src=src
   cache.set(src,img.decode().then(()=>img))
  }
  return cache.get(src)
 }
 async function paintCard(){
  box.querySelector("img")?.remove();canvas.hidden=false
  const n=++revision,shown=fields.filter(f=>!f.hidden)
  save.disabled=true;status.textContent=''
  try{
   const imgs=await Promise.all(shown.map(f=>load(f.querySelector('select').value)))
   if(n!==revision||!box.isConnected)return
   canvas.width=480*shown.length
   ctx.fillStyle=light?'#fffaf2':'#101c2b';ctx.fillRect(0,0,canvas.width,580)
   ctx.imageSmoothingEnabled=false
   if(windowSide&&!mode){
    const left=windowSide===1
    const joined=windowSide===3
    ctx.fillStyle=left||joined?'#243853':'#53394b';ctx.fillRect(22,112,916,456)
    if(joined){ctx.fillStyle='#53394b';ctx.fillRect(480,112,458,456)}
    for(let i=0;i<38;i++){
     const y=357-(i*73%115),x=24+i*24
     ctx.fillStyle='#161e32';ctx.fillRect(x,y,24,568-y)
     ctx.fillStyle=i%3?'#f8d990':'#92cfdd';ctx.fillRect(x+6,y+15,6,8)
    }
    ctx.fillStyle=left?'#cceafa':'#ffda98'
    for(let i=0;i<70;i++)ctx.fillRect(32+i*173%895,121+i*43%310,4,4)
    ctx.fillStyle='#111729';ctx.fillRect(joined?474:left?700:246,112,12,456)
    ctx.fillRect(22,552,916,16)
   }
   shown.forEach((f,i)=>{
    const x=i*480,img=imgs[i],scale=Math.min(456/img.naturalWidth,456/img.naturalHeight)
    const w=Math.round(img.naturalWidth*scale),h=Math.round(img.naturalHeight*scale)
    ctx.drawImage(img,x+Math.round((480-w)/2),580-h,w,h)
    ctx.fillStyle=light?'#29354d':f===fields[0]?'#c5e7ff':'#ffb49d'
    ctx.textAlign='center';ctx.font='32px Fusion, sans-serif'
    const chars=Array.from(f.querySelector('input').value.trim()),mid=chars.length>12?Math.ceil(chars.length/2):chars.length
    ctx.fillText(chars.slice(0,mid).join(''),x+240,mid===chars.length?74:52,440)
    ctx.fillText(chars.slice(mid).join(''),x+240,94,440)
   })
   if(!mode&&box.open&&windowSide&&windowSide<3)souvenirStore.seeWindow(windowSide)
   streetB.hidden=!windowSide||!!mode;save.disabled=false
   if(!mode&&box.open)discover('frame')
  }catch{if(n===revision)status.textContent='图片加载失败，请换一张。'}
 }
 ;[duo,lumi,kestrel].forEach((b,i)=>b.onclick=()=>{
  mode=i;fields.forEach((f,j)=>f.hidden=!!i&&i!==j+1)
  ;[duo,lumi,kestrel].forEach(t=>t.setAttribute('aria-pressed',t===b))
  paintCard()
 })
 random.onclick=()=>{for(const s of box.querySelectorAll('select'))s.selectedIndex=(s.selectedIndex+1+Math.floor(Math.random()*(s.length-1)))%s.length;paintCard()}
 bg.onclick=()=>{light=!light;bg.textContent='背景 · '+(light?'暖白':'雪夜');paintCard()}
 save.onclick=()=>{
  const a=document.createElement('a')
  a.href=canvas.toDataURL();a.download=['同桌','Lumi','Kestrel'][mode]+'.png';a.click()
  discover('stamp');status.textContent='已生成 PNG · 也可以长按预览图保存'
  let img=box.querySelector('img')
  if(!img){img=new Image();img.alt='可长按保存的表情包';canvas.after(img)}
  img.src=a.href;canvas.hidden=true
 }
 box.onkeydown=e=>e.stopPropagation()
 box.oninput=paintCard
 box.ontoggle=()=>{if(box.open){if(!duo.hasAttribute('aria-pressed'))duo.click();else paintCard()}}
}
