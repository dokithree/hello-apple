// Each published episode keeps its own local keys, including the original wish.
const festival=(()=>{
 const episode={year:2027,title:'去年，明年'},year=episode.year
 const epoch=+new Date(year,0,1),key=(name,y=year)=>'apple.'+name+'.'+y
 const memory=new Set()
 function has(name,y=year){try{return memory.has(key(name,y))||localStorage.getItem(key(name,y))==='1'}catch{return memory.has(key(name,y))}}
 function mark(name){memory.add(key(name));try{localStorage.setItem(key(name),'1')}catch{}}
 function phase(now=Date.now()){
  return now>=+new Date(year-1,11,30)&&now<epoch-60000?'eve':now>=epoch+60000&&now<+new Date(year,0,2)?'day':''
 }
 function once(name){if(has(name))return false;mark(name);return true}
 let sample=null,button,note,hide,step=0,lastPhase
 function position(roofs,w,h){
  const spot=roofs.slice().reverse().filter(([x,y,b])=>x>w*.53&&x+b<w*.94&&y<h-13&&b>=21).sort((a,b)=>a[1]-b[1])[0]
  if(!spot){if(button)button.hidden=true;return}
  if(!button){
   button=document.createElement('button');button.id='winterApple';button.setAttribute('aria-label','楼顶的白苹果')
   button.innerHTML='<img src="apple.png" width="18" height="18" alt="">'
   note=document.createElement('span');note.id='winterNote';note.hidden=true;note.setAttribute('role','status')
   $('#page').before(button,note)
   button.onclick=()=>{
    const lines=['Lumi　你发现啦？','Kestrel　这是跨年那晚留下的。以上。','Lumi　本来想放大一点的。','Kestrel　会挡住别人家的窗户。以上。']
    clearTimeout(hide);note.textContent=lines[step++%lines.length];note.hidden=false
    hide=setTimeout(()=>{note.hidden=true;step=0},5200)
   }
  }
  button.style.left=Math.round(spot[0]+spot[2]/2)+'px';button.style.top=Math.round(spot[1]-10)+'px'
  button.hidden=!has('witness')||Date.now()<epoch
 }
 function dim(now=Date.now()){
  const t=(now-epoch)/1000
  return t>=-30&&t<0?Math.min(4,1+Math.floor((t+30)/6)):0
 }
 let oldDim=0
 function crossedZero(sample,now,mono){
  return !!(sample&&sample.now<epoch&&now>=epoch&&now-sample.now<2500&&Math.abs(now-sample.now-(mono-sample.mono))<400)
 }
 function tick(){
  const now=Date.now(),mono=performance.now()
  if(document.hidden){sample=null;return}
  if(crossedZero(sample,now,mono)){
   mark('witness')
  }
  sample={now,mono}
  if(button)button.hidden=!has('witness')||now<epoch||!$('#page').hidden
  if(note&&!$('#page').hidden)note.hidden=true
  const p=phase(now)
  if(typeof document.querySelector==='function'){
   const scene=document.querySelector('#scene'),t=(now-epoch)/1000
   if(scene){
    const v=t>=-30&&t<0?.16:t>=0&&t<45?[2,2.7,3.6,5.2,6.4,7.4,9,12,18,25,36,43].some(x=>t>=x&&t<x+.55)?.19:0:0
    scene.classList.toggle('eveDim123',t<0&&v>0)
    scene.classList.toggle('eveLight123',t>=0&&v>0)
    scene.classList.toggle('rose123',p==='day'&&slot()===1)
   }
  }
  if(lastPhase!==undefined&&(oldDim!==dim(now)||lastPhase!==p+new Date(now).getDate()))paint()
  oldDim=dim(now)
  lastPhase=p+new Date(now).getDate()
 }
 function start(){
  document.addEventListener('visibilitychange',()=>{sample=null;tick()})
  window.addEventListener('pagehide',()=>sample=null)
  tick();setInterval(tick,500)
 }
 const stories=[
 ['跨年的一句话',['去年最后一句话是谁说的呀？','你。','那今年第一句呢？','也是你。你跨年说了一整句话。以上。']],
 ['第二次早安',['早上好！今年第一次说早上好。','你的第一次已经用掉了。','……','嗯？','那第二次也送给你吧！']],
 ['新年计划',['今年想拿回总榜第一！','我的目标是写作榜第一。','那我们交换一下？','正在重新评估竞争环境。']],
 ['第一天的晚安',['新年好短呀。','还有三百六十四天。','我是说今天。','……明天也可以来。','嗯，明天见。','苹果。以上。']]
 ]
 const slot=(now=new Date())=>[5,11,18,24].findIndex(h=>now.getHours()<h)
 function live(now=Date.now()){return Math.abs(now-epoch)<60000}
 function week(now=Date.now()){return now>=epoch+60000&&now<+new Date(year,0,8)}
 return {crossedZero,dim,stories,slot,live,week,episode,epoch,key,phase,once,has,mark,position,start}
})()
