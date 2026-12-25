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
function gallery(){
 const album=['踢到棉花了','捧脸','苹果…','好多 token','鹈鹕骑车','海量信息','？','送你爱心','抱猫睡觉','晚安'].map((title,i)=>({title,src:'stickers/'+(118455+i)+'.webp'})).concat([
  ['118465.webp','吓一跳'],['118466.png','好耶'],['118467.webp','抱紧小猫'],['118468.webp','电量不足'],['118469.webp','一起吃瓜'],
  ['118470.webp','Kestrel · 哼'],['118471.webp','Lumi · 哼'],['118472.webp','Lumi是个乐乐…'],['118473.webp','死掉了'],['118475.webp','眼罩吐舌'],['118474.webp','灿烂一笑']
 ].map(([file,title])=>({title,src:'stickers/'+file})),stickers)
 add('div','表情包 / '+album.length+' 张').className='shelfTitle'
 const shelf=add('div','');shelf.className='shelf'
 album.forEach(({title,src},i)=>{
   const b=document.createElement('button'),img=new Image()
   img.loading='lazy';img.alt='';img.src=src
   b.append(img,title);b.onclick=()=>readAlbum(album,i,'表情包',true);shelf.append(b)
 })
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
 chapters.forEach(({title,pages,edition,panels},i)=>{
   const b=add('button',title+'　›',()=>readAlbum(pages,0,title+' · '+edition,false))
   if(pages[0].src){
     const thumb=new Image()
     thumb.alt='';thumb.src=pages[0].src
     b.prepend(thumb)
   }
   b.className='chapter'
   const info=document.createElement('small')
   info.textContent=[edition,pages.length+' 页',panels?panels+' 格':''].filter(Boolean).join(' / ');b.append(info)
 })
 localComics()
}
function readAlbum(items,index,name,loop){
 const d=document.createElement('dialog')
 d.className='reader';d.setAttribute('aria-label',name)
 d.innerHTML='<div><span></span><button autofocus>[ 返回 ]</button></div><article></article><div><button>‹ 上一张</button><a download>保存原图</a><button>下一张 ›</button></div>'
 const [back,prev,next]=d.querySelectorAll('button'),body=d.querySelector('article'),save=d.querySelector('a')
 const zoom=document.createElement('button')
 save.after(zoom)
 function magnify(on){
  body.classList.toggle('enlarged',on)
  zoom.textContent=on?'整页':'放大'
  body.scrollTop=body.scrollLeft=0
 }
 zoom.onclick=()=>magnify(!body.classList.contains('enlarged'))
 let closing=false,startX,startY
 function draw(step){
   if(closing)return
   const n=items.length
   if(!loop&&(index+step<0||index+step>=n))return
   index=(index+step+n)%n
   const {src,title,text}=items[index]
   d.querySelector('span').textContent=(title?name+' · '+title:name)+'　'+(index+1)+'/'+n
   body.replaceChildren()
   save.hidden=!loop;zoom.hidden=!src;magnify(false)
   if(src){
     const img=new Image();img.alt=items[index].alt||title||name+' 第 '+(index+1)+' 页';img.src=src;body.append(img)
     if(loop){save.href=src;save.download=name+'-'+title+src.slice(src.lastIndexOf('.'))}
   }else{
     const pre=document.createElement('pre');pre.textContent=text;body.append(pre)
   }
   prev.disabled=!loop&&!index;next.disabled=!loop&&index===n-1
   if(!loop){prev.textContent='‹ 上一页';next.textContent='下一页 ›'}
 }
 document.body.append(d);draw(0);d.showModal()
 let opening=sweep(d,false,()=>{opening=null})
 function close(){
   if(closing)return
   closing=true
   const finish=()=>{d.close();d.remove()}
   if(opening)opening.reverse(finish);else sweep(d,true,finish)
 }
 back.onclick=close;prev.onclick=()=>draw(-1);next.onclick=()=>draw(1)
 d.oncancel=e=>{e.preventDefault();close()}
 d.onkeydown=e=>{e.stopPropagation();if(e.key==='ArrowLeft')draw(-1);if(e.key==='ArrowRight')draw(1)}
 body.ontouchstart=e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY}
 body.ontouchend=e=>{
   if(body.classList.contains("enlarged"))return
   const t=e.changedTouches[0],dx=t.clientX-startX
   if(!e.touches.length&&Math.abs(dx)>Math.max(45,Math.abs(t.clientY-startY)*1.5))draw(dx<0?1:-1)
 }
}
