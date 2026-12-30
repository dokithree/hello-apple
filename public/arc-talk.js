// Game events own the lines. The clock only controls when each friend speaks.
const arcTalk=(()=>{
 function voice(i,text){
  if(!i||!text)return text
  // A full turn ends once. Leave silence, unfinished clauses and interruptions open.
  const body=text.trim().replace(/(?:以上[。！!]?\s*)+$/u,'以上。')
  if(!body||/(?:以上。|[—，、：]|…+|\.{3})$/u.test(body))return body
  return body+(/[。！？～!?~]$/u.test(body)?'':'。')+'以上。'
 }
 function create(dialog,outputs,locate){
  const cast=locate?arcFaces.cast(dialog,locate):null
  let lastLine=0,listener,timer=null,remaining=0,deadline=0,token=null,queue=[],hold=false,closed=false,epoch=0
  function write(i,t){
   const el=outputs[i]
   el.textContent=voice(i,t)
   if(t)lastLine=performance.now()
   if(t&&dialog.open&&!document.hidden)listener?.(i)
   if(el.dataset)el.dataset.speaking=t?'yes':'no'
  }
  function clear(){
   chatter.stop(dialog)
   clearTimeout(timer);timer=null;epoch++;queue=[];token=null;listener=null
   cast?.clear();write(0,'');write(1,'')
  }
  function schedule(){
   if(!queue.length||closed||hold||document.hidden||timer!==null)return
   const stamp=epoch
   deadline=performance.now()+remaining
   timer=setTimeout(()=>{
    if(stamp!==epoch)return
    timer=null
    if(!dialog.open||closed)return
    if(document.hidden||hold){remaining=200;return}
    speak()
   },remaining)
  }
  function speak(){
   const [i,t]=queue.shift()
   const other=outputs[1-i]
   if(other.dataset)other.dataset.speaking='no'
   write(i,t);cast?.turn(i,!queue.length)
   remaining=Math.min(2000,900+Array.from(voice(i,t)).length*55)
   if(!hold&&t)chatter.speak(dialog,outputs[i],i,voice(i,t),{limit:queue.length?remaining-100:2300})
   schedule()
  }
  function sync(paused=hold){
   hold=paused;cast?.sync(hold||document.hidden)
   if(hold||document.hidden){
    chatter.stop(dialog)
    if(timer!==null){
     clearTimeout(timer);timer=null;epoch++
     remaining=Math.max(120,deadline-performance.now())
    }
   }else schedule()
  }
  function pair(key,l,k,{follow=[],first=0,instant=false,seat=0,faces,scene,onLine,fast=false}={}){
   if(roofHold(dialog)||closed||token===key)return
   clear();listener=onLine;token=key;cast?.begin(faces,scene,instant||fast,seat)
   if(seat===3)return
   if(instant||fast||seat){
    if(seat!==2)write(0,l)
    if(seat!==1)write(1,k)
    if(!instant&&!fast&&!hold&&seat){
     const i=seat-1
     chatter.speak(dialog,outputs[i],i,voice(i,i?k:l))
    }
    return
   }
   queue=first?[[1,k],[0,l]]:[[0,l],[1,k]]
   follow.forEach((t,j)=>queue.push([(first+j)%2,t]))
   speak()
  }
  function visibility(){sync()}
  function close(){
   closed=true;clear();document.removeEventListener('visibilitychange',visibility)
  }
  document.addEventListener('visibilitychange',visibility)
  dialog.addEventListener('close',close,{once:true})
  function silence(key,faces){
   if(closed||hold||token===key)return
   clear();token=key;lastLine=performance.now()
   cast?.begin(faces,null,false,0)
   cast?.turn(1,false)
  }
  function quiet(){
   if(!cast||closed||hold||queue.length||document.hidden||performance.now()-lastLine<7500)return false
   cast.idle()
   return true
  }
  return {pair,clear,sync,quiet,silence,get busy(){return queue.length>0}}
 }
 return {create,voice}
})()
