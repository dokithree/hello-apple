const stickers='平常 温柔浅笑 开怀笑 憋笑 期待 害羞 疑惑 认真思考 鼓脸生气 被戳脸 被摸头 困倦 闭眼满足'.split(' ').map(title=>({title,src:'faces/'+title+'.webp'}))
// Add chapters in reading order. Each page accepts {src, title} or {text}.
const chapters=[{
 title:'用户与Lumi',edition:'第1期',panels:8,pages:[1,2].map(n=>({
  src:'comics/user-lumi/01/'+n+'.webp',alt:'第 '+(4*n-3)+'–'+4*n+' 格'
 }))
},{
 title:'用户与Lumi',edition:'第2期',panels:12,pages:[1,2,3].map(n=>({
  src:'comics/user-lumi/02/'+n+'.webp',alt:'第 '+(4*n-3)+'–'+4*n+' 格'
 }))
},{
 title:'用户与Lumi',edition:'第3期',panels:12,pages:['1.png','2.png','3.webp'].map((file,i)=>({
  src:'comics/user-lumi/03/'+file,alt:'第 '+(4*i+1)+'–'+(4*i+4)+' 格'
 }))
},{
 title:'用户与Lumi',edition:'第4期',panels:18,pages:['1–4','5–6','7–10','11–14','15–18'].map((range,i)=>({
  src:'comics/user-lumi/04/'+(i+1)+'.webp',alt:'第 '+range+' 格'
 }))
},{
 title:'Lumi的mj校园',edition:'第1期',panels:16,pages:[1,2,3,4].map(n=>({
  src:'comics/mj/01/'+n+'.webp',alt:'第 '+(4*n-3)+'–'+4*n+' 格'
 }))
},{title:'Lumi的mj校园',edition:'第2期',panels:15,pages:['1–3','4–7','8–11','12–15'].map((range,i)=>({
 src:'comics/mj/02/'+(i+1)+'.webp',alt:'第 '+range+' 格'
 }))
},{title:'Lumi的mj校园',edition:'第3期',panels:20,pages:[1,2,3,4,5].map(n=>({
 src:'comics/mj/03/'+n+'.webp',alt:'第 '+(4*n-3)+'–'+4*n+' 格'
 }))
},{title:'跨年夜的程序员',edition:'试刊',pages:[
 {text:'( -_-)   [ 23:59 ]\n第一本：今年最后一个 bug 了。'},
 {text:'( o_o)   [ 00:00 ]\n终端：发现 1 个新问题。'},
 {text:'( ^_^）  [ 00:01 ]\n第一本：好耶，今年第一个！'}
]}]
let artStars=new Set()
try{artStars=new Set(JSON.parse(localStorage.appleArtStars||'[]'))}catch{}
function toggleStar(w){
 if(artStars.has(w.src))artStars.delete(w.src);else artStars.add(w.src)
 try{localStorage.appleArtStars=JSON.stringify([...artStars])}catch{}
}
function paintStar(b,w,full=false){
 const on=artStars.has(w.src)
 b.textContent=on?'★':'☆'
 if(full)b.textContent+=on?' 已收藏':' 收藏'
 b.setAttribute('aria-label',(on?'取消收藏':'收藏')+w.actor+' '+w.title)
 b.setAttribute('aria-pressed',on)
 b.classList.toggle('saved',on)
}
const chapterProgress=new WeakMap()
const artView={actor:'全部',kind:'不限',only:false,query:''}
function gallery(){
 const album=['踢到棉花了','捧脸','苹果…','好多 token','鹈鹕骑车','海量信息','？','送你爱心','抱猫睡觉','晚安'].map((title,i)=>({title,src:'stickers/'+(118455+i)+'.webp'})).concat([
  ['118465.webp','吓一跳'],['118466.png','好耶'],['118467.webp','抱紧小猫'],['118468.webp','电量不足'],['118469.webp','一起吃瓜'],
  ['118470.webp','Kestrel · 哼'],['118471.webp','Lumi · 哼'],['118472.webp','Lumi是个乐乐…'],['118473.webp','死掉了'],['118475.webp','眼罩吐舌'],['118474.webp','灿烂一笑']
 ].map(([file,title])=>({title,src:'stickers/'+file})),stickers)
 const birds='平常 放空 思考 疑惑 惊讶 认真 害羞 浅笑 困倦 =v= 盯 好可爱 宕机 委屈 红隼落头顶 打哈欠'.split(' ').map((title,i)=>{
  const path='kestrel/'+String(i+1).padStart(2,'0')
  return {title,src:path+'.gif',still:path+'.png'}
 })
 const works=[...birds,...album.slice(21),...album.slice(0,21)]
 for(const w of works){
  w.actor=w.still||/11847[02]/.test(w.src)?'Kestrel':'Lumi'
  w.type=w.src.startsWith('stickers/')?'聊天图':'像素动图'
  w.thumb='thumbs/'+(w.still||w.src).split('/').pop()+'.webp'
 }
 const root=add('div','');root.className='artWall'
 workshop(root,works)
 function el(parent,tag,cls,label=''){
  const n=document.createElement(tag);n.className=cls;n.textContent=label;parent.append(n);return n
 }
 const bar=el(root,'div','artBar'),tabs=el(bar,'div','artTabs')
 const search=el(bar,'input','artSearch')
 search.type='search';search.placeholder='搜索表情或角色';search.setAttribute('aria-label',search.placeholder)
 search.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){search.value='';render();search.blur()}}
 const tools=el(root,'div','artTools'),count=el(tools,'span','artCount')
 count.setAttribute('aria-live','polite')
 const grid=el(root,'div','artGrid')
 let {actor,kind,only}=artView;search.value=artView.query
 const filters=[]
 for(const [parent,labels,get,set] of [[tabs,['全部','Kestrel','Lumi'],()=>actor,x=>actor=x],[tools,['不限','像素动图','聊天图'],()=>kind,x=>kind=x]]){
  for(const label of labels){
   const b=el(parent,'button','',label)
   b.onclick=()=>{set(label);render()}
   filters.push(()=>b.setAttribute('aria-pressed',get()===label))
  }
 }
 const fav=el(tabs,'button','artStar','★ 收藏')
 fav.onclick=()=>{only=!only;render()}
 function render(){
  Object.assign(artView,{actor,kind,only,query:search.value});filters.forEach(f=>f());fav.setAttribute('aria-pressed',only)
  const q=search.value.toLowerCase().trim().split(/\s+/)
  const items=works.filter(w=>(actor==='全部'||w.actor===actor)&&(kind==='不限'||w.type===kind)&&(!only||artStars.has(w.src))&&q.every(word=>(w.actor+' '+w.title+' '+w.type).toLowerCase().includes(word)))
  count.textContent=items.length+' / '+works.length+' 组'
  grid.replaceChildren()
  if(!items.length){
   const empty=el(grid,'div','artEmpty',only&&!artStars.size?'点图片角上的星星，收藏会留在这台设备上。':'没有匹配的表情。')
   el(empty,'button','','查看全部').onclick=()=>{search.value='';actor='全部';kind='不限';only=false;render()}
  }
  const pins=new Map()
  items.forEach((w,i)=>{
   const card=el(grid,'div','artCard');card.dataset.actor=w.actor
   const b=el(card,'button','artOpen'),img=el(b,'img','')
   img.alt='';img.loading='lazy';img.src=w.thumb
   el(b,'small','',w.actor+(w.still?' · GIF + PNG':w.type==='聊天图'?' · 聊天图':' · WEBP'))
   el(b,'span','',w.title.replace(/^(Kestrel|Lumi) · /,''))
   const star=el(card,'button','artPin')
   pins.set(w,star)
   const update=()=>paintStar(star,w)
   update()
   star.onclick=()=>{toggleStar(w);if(only)render();else update()}
   b.onclick=()=>readAlbum(items,i,'表情包',true,changed=>{if(only)render();else paintStar(pins.get(changed),changed)})
  })
 }
 search.oninput=render
 render()
add('div','终端表情包 · 点选复制');for(let face of ['(=v=)  已上线','( •̀ ω •́ )✧  编译通过','(╥﹏╥)  忘记保存']){add('button',face,async()=>{try{await navigator.clipboard.writeText(face);status.textContent='已复制 '+face}catch{status.textContent='长按选取文字复制：'+face}});add('br','')}let status=add('div','')
}
const draftPages=[]
function localComics(){
 const picker=add('input','')
 picker.type='file';picker.accept='image/png,image/jpeg,image/webp,image/gif,image/avif';picker.multiple=true;picker.hidden=true
 const tools=add('div','');tools.className='proofTools'
 function button(parent,label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b
 }
 button(tools,'[ + 导入漫画 ]',()=>picker.click())
 const preview=button(tools,'试读 ›',()=>readAlbum(draftPages,0,'本机试读',false))
 const clear=button(tools,'清空预览',()=>{for(const p of draftPages)URL.revokeObjectURL(p.src);draftPages.length=0;render()})
 const note=add('div','');note.className='shelfTitle'
 const rows=add('div','');rows.className='proofRows'
 function render(){
  preview.hidden=clear.hidden=!draftPages.length
  note.textContent=(draftPages.length?draftPages.length+' 页 · ':'')+'仅本机试读，刷新即清空。可多选图片。'
  rows.replaceChildren()
  draftPages.forEach((p,i)=>{
   const row=document.createElement('div'),img=new Image(),name=document.createElement('span')
   img.alt='第 '+(i+1)+' 页';img.src=p.src;img.loading='lazy'
   name.textContent=(i+1)+'  '+p.file
   const open=button(row,'',()=>readAlbum(draftPages,i,'本机试读',false))
   open.append(img,name)
   for(const step of [-1,1]){
    const b=button(row,step<0?'↑':'↓',()=>{
     draftPages.splice(i,1);draftPages.splice(i+step,0,p);render()
    })
    b.disabled=!draftPages[i+step];b.setAttribute('aria-label',step<0?'上移':'下移')
   }
   button(row,'×',()=>{URL.revokeObjectURL(p.src);draftPages.splice(i,1);render()}).setAttribute('aria-label','移除此页')
   rows.append(row)
  })
 }
 picker.onchange=async()=>{
  const batch=Array.from(picker.files).sort((a,b)=>a.name.localeCompare(b.name,'zh',{numeric:true}))
  picker.value=''
  let errors=0
  for(const file of batch){
   const src=URL.createObjectURL(file),img=new Image()
   try{img.src=src;await img.decode();draftPages.push({src,file:file.name})}
   catch{URL.revokeObjectURL(src);errors++}
  }
  render()
  if(errors)note.textContent+=' 有 '+errors+' 张图片无法读取。'
 }
 render()
}
function comics(){
 const wall=add('div','')
 wall.className='comicWall'
 chapters.forEach(({title,pages,edition,panels},i)=>{
   const b=add('button',title+'　›',()=>readAlbum(pages,chapterProgress.get(pages)||0,title+' · '+edition,false))
   if(pages[0].src){
     const thumb=new Image()
     thumb.alt='';thumb.src=pages[0].src
     b.prepend(thumb)
   }
   b.className='chapter';wall.append(b)
   const info=document.createElement('small')
   info.textContent=[edition,pages.length+' 页',panels?panels+' 格':''].filter(Boolean).join(' / ');b.append(info)
 })
 localComics()
}
function readAlbum(items,index,name,loop,onChange){
 const d=document.createElement('dialog')
 d.className=loop?'reader':'reader comicReader';d.setAttribute('aria-label',name)
 d.innerHTML='<div><span></span><button autofocus>[ 返回 ]</button></div><article></article><div><button>‹ 上一张</button><a download>保存原图</a><button>下一张 ›</button></div>'
 const [back,prev,next]=d.querySelectorAll('button'),body=d.querySelector('article'),save=d.querySelector('a')
 const zoom=document.createElement('button')
 save.after(zoom)
 let still=preferences.motion.matches
 const actions=document.createElement('div'),pin=document.createElement('button'),swap=document.createElement('button')
 if(loop){
  d.classList.add('artReader')
  actions.className='artActions'
  actions.append(pin,swap);body.after(actions)
  pin.onclick=()=>{toggleStar(items[index]);paintStar(pin,items[index],true);onChange?.(items[index])}
  swap.onclick=()=>{still=!still;draw(0)}
 }
 const replyBar=document.createElement('aside')
 replyBar.className='afterClass';replyBar.hidden=true
 const asideButton=document.createElement('button')
 replyBar.append(asideButton);body.after(replyBar)
 const jokes=[
  ['这段对话也发出来了？','已经翻到最后啦。','……申请撤回。以上。'],
  ['这一页我没看懂。','你把自己代进去试试？','看懂了。拒绝代入。以上。'],
  ['可以把我画进去吗？','你刚才不是在旁边看吗？','所以我知道哪里该打码。'],
  ['这次总该结束了吧。','下面还有附言。','我就知道。'],
  ['我对本期漫画的真实性提出异议。','哪一部分？','……选材。以上。'],
  ['我申请删除那条动态。','可是有人截屏了。','申请删除那个人的截屏。以上。'],
  ['这次可以不叫家长吗？','晚了。我找到名单了。','……请把夹页也收好。']
 ]
 const joke=jokes[chapters.findIndex(c=>c.pages===items)]
 let turn=0
 function comment(){
  const left=turn===1
  const icon=new Image()
  icon.alt='';icon.src=left?'home-faces/憋笑.webp':turn===0?'home-k/06.webp':'home-k/02.webp'
  const name=left?'Lumi':'Kestrel'
  asideButton.replaceChildren(icon,name+'　'+joke[turn]+(turn<2?'  ›':'  ×'))
  asideButton.dataset.actor=name
 }
 function showComment(on){
  replyBar.hidden=!on
  d.classList.toggle('withComment',on)
  if(on)comment()
 }
 asideButton.onclick=()=>{
  if(++turn===3){showComment(false);prev.focus();return}
  comment()
 }
 function magnify(on){
  showComment(!!joke&&!loop&&!on&&!readingSlip&&index===items.length-1&&turn<3)
  body.classList.toggle('enlarged',on)
  zoom.textContent=on?'整页':'放大'
  body.scrollTop=0;body.scrollLeft=on?(body.scrollWidth-body.clientWidth)/2:0
 }
 zoom.onclick=()=>magnify(!body.classList.contains('enlarged'))
 let closing=false,startX,startY
 const slip=document.createElement('button')
 slip.className='slipTab';slip.textContent='夹页 ›';slip.setAttribute('aria-label','翻开夹页 · 两份检讨')
 back.before(slip)
 let readingSlip=false
 function foldSlip(){
  readingSlip=false;draw(0);slip.focus()
 }
 slip.onclick=()=>{
  if(readingSlip)return foldSlip()
  readingSlip=true;magnify(false);zoom.hidden=true;next.disabled=prev.disabled=true
  slip.textContent='‹ 漫画';slip.setAttribute('aria-label','收好夹页，回到漫画')
  const paper=document.createElement('section')
  paper.className='schoolNote'
  paper.innerHTML='<header>值日记录　／　附页</header><h3>检讨书</h3><p>我不该把值日的事睡过去。下次就算再困，我也会先擦完黑板，再趴下。</p><aside>—— Lumi</aside><hr><p>同上。<br>以上。</p><aside>—— Kestrel</aside><button>翻看背面的红字 ›</button>'
  const ink=paper.querySelector('button')
  ink.onclick=()=>{ink.textContent='两份都重写。　—— 沐雪校长';ink.disabled=true}
  const draft=document.createElement('details')
  draft.className='inkDraft'
  draft.innerHTML='<summary>纸缝里还有两份初稿</summary><p>Lumi　黑板像夜空，粉笔灰落下来，我梦见下雪了。</p><p>Kestrel　07:42:03　叫醒同桌。<br>07:42:08　同桌再次入睡。</p><div class="inkPair" aria-hidden="true"><i></i><i></i></div><button aria-pressed="false">对光看 ›</button><output aria-live="polite"></output>'
  const light=draft.querySelector('button')
  draft.ontoggle=()=>{if(draft.open&&draft.isConnected){rustle();paper.scrollTop=paper.scrollHeight}}
  light.onclick=()=>{
   const on=draft.classList.toggle('together')
   light.setAttribute('aria-pressed',String(on))
   light.textContent=on?'‹ 分开看':'对光看 ›'
   draft.querySelector('output').textContent=on?'两张纸的墨点完全重合。\n「既然能一起打草稿，下周一起值日。」\n—— 沐雪校长':''
   rustle();paper.scrollTop=paper.scrollHeight
  }
  paper.append(draft);showComment(false)
  body.replaceChildren(paper)
 }
 function draw(step){
   if(closing||readingSlip)return
   const n=items.length
   if(!loop&&(index+step<0||index+step>=n))return
   index=(index+step+n)%n
   if(!loop&&items!==draftPages)chapterProgress.set(items,index)
   const w=items[index],text=w.text,title=loop?w.title.replace(/^(Kestrel|Lumi) · /,''):w.title
   if(!loop&&items[0]?.src?.startsWith("comics/mj/")&&index===n-1)discover("chalk")
   const src=still&&w.still?w.still:w.src
   if(loop){
    paintStar(pin,w,true)
    swap.hidden=!w.still
    swap.textContent=still?'播放 GIF':'查看 PNG'
    name=w.actor
   }
   d.querySelector('span').textContent=(title?name+' · '+title:name)+'　'+(index+1)+'/'+n
   slip.hidden=loop||!items[0]?.src?.startsWith('comics/mj/03/')||index!==n-1
   slip.textContent='夹页 ›';slip.setAttribute('aria-label','翻开夹页 · 两份检讨')
   body.replaceChildren()
   save.hidden=!loop;zoom.hidden=!src;magnify(false)
   if(src){
     const img=new Image();img.alt=items[index].alt||title||name+' 第 '+(index+1)+' 页';img.src=src;body.append(img)
     if(loop){save.textContent='保存 '+src.split('.').pop().toUpperCase();save.href=src;save.download=name+'-'+title+src.slice(src.lastIndexOf('.'))}
   }else{
     const pre=document.createElement('pre');pre.textContent=text;body.append(pre)
   }
   prev.disabled=!loop&&!index;next.disabled=!loop&&index===n-1
   if(!loop){prev.textContent='‹ 上一页';next.textContent='下一页 ›'}
 }
 document.body.append(d);draw(0);d.showModal()
 let opening;opening=sweep(d,false,()=>{opening=null})
 function close(){
   if(closing)return
   closing=true
   const finish=()=>{d.close();d.remove()}
   if(opening)opening.reverse(finish);else sweep(d,true,finish)
 }
 back.onclick=close;prev.onclick=()=>draw(-1);next.onclick=()=>draw(1)
 d.oncancel=e=>{e.preventDefault();readingSlip?foldSlip():close()}
 d.onkeydown=e=>{e.stopPropagation();if(e.key==='ArrowLeft')draw(-1);if(e.key==='ArrowRight')draw(1)}
 body.ontouchstart=e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY}
 body.ontouchend=e=>{
   if(body.classList.contains("enlarged"))return
   const t=e.changedTouches[0],dx=t.clientX-startX
   if(!e.touches.length&&Math.abs(dx)>Math.max(45,Math.abs(t.clientY-startY)*1.5))draw(dx<0?1:-1)
 }
}
