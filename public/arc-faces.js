// Expressions are chosen by game events, never by parsing the words on screen.
// Each turn specifies Lumi and Kestrel's poses. The listener reacts a beat later.
const arcFaces=(()=>{
 const scenes={
  wall:[['疑惑','13'],['憋笑','11']],
  perch:[['疑惑','15'],['开怀笑','15'],['憋笑','15'],['温柔浅笑','15']],
  window:[['期待','03'],['温柔浅笑','08'],['闭眼满足','07'],['温柔浅笑','08']],
  palm:[['疑惑','07'],['害羞','08'],['期待','11'],['憋笑','10']],
  lesson:[['憋笑','13'],['疑惑','11'],['期待','02'],['开怀笑','07']],
  caught:[['疑惑','11'],['憋笑','06'],['开怀笑','05'],['憋笑','13']],
  share:[['开怀笑','05'],['温柔浅笑','07'],['期待','08'],['憋笑','10']],
  puzzled:[['疑惑','03'],['认真思考','06']],
  checkIn:[['鼓脸生气','11'],['憋笑','08'],['认真思考','03'],['开怀笑','10']],
  afterLoss:[['开怀笑','13'],['温柔浅笑','06'],['期待','03'],['憋笑','08']]
 }
 const names=['Lumi','Kestrel']
 const path=(i,id)=>(i?'home-k/':'home-faces/')+id+'.webp'
 function cast(dialog,find){
  const reduce=preferences.motion
  let revision=0,held=false,clock,deadline=0,left=0,action=null,poses=null,short=false,stage=0
  const moves=[null,null],wanted=[null,null],last=[-Infinity,-Infinity]
  function stop(){
   clearTimeout(clock);clock=null;revision++
   for(let i=0;i<2;i++){
    moves[i]?.cancel();moves[i]=null
    portraits.cancel(find(i))
   }
  }
  function pose(i,id,gesture='',immediate=false){
   wanted[i]=id
   const img=find(i)
   if(!img||!id||(held&&!immediate)||document.hidden)return
   const stamp=revision,src=path(i,id)
   const ready=()=>{
    if(stamp!==revision||held||wanted[i]!==id||!gesture||reduce.matches||short)return
    const el=find(i),now=performance.now()
    if(!el?.animate||now-last[i]<1350)return
    last[i]=now
    const dx=gesture==='lean'?(i?-2:2):0,dy=gesture==='nod'?2:-2
    moves[i]?.cancel()
    moves[i]=el.animate([{translate:'0 0'},{translate:dx+'px '+dy+'px',offset:.42},{translate:'0 0'}],{duration:gesture==='lean'?490:350,easing:'ease-in-out'})
   }
   if(img.getAttribute('src')===portraits.idle(src)){
    portraits.cancel(img);ready()
   }else portraits.swap(img,src,names[i],3,ready)
  }
  function arm(){
   if(!action||held||document.hidden||clock!=null)return
   const stamp=revision
   deadline=performance.now()+left
   clock=setTimeout(()=>{
    if(stamp!==revision||held||document.hidden||!dialog.open)return
    clock=null;const run=action;action=null;run?.()
   },left)
  }
  function later(ms,fn){clearTimeout(clock);clock=null;left=ms;action=fn;arm()}
  function sync(on){
   if(on===held)return
   held=on
   if(on){
    if(clock!=null)left=Math.max(80,deadline-performance.now())
    stop()
   }else{
    wanted.forEach((v,i)=>{if(v)pose(i,v)})
    arm()
   }
  }
  function clear(){
   stop();action=null;poses=null;stage=0;wanted.fill(null)
  }
  function begin(faces,scene,quick,seat){
   if(!faces||seat===3)return
   poses=scenes[scene]||[faces]
   short=quick||reduce.matches
   if(quick||seat){
    faces.forEach((id,i)=>{if(!seat||seat===i+1)pose(i,id,'',true)})
    poses=null
    later(Math.max(4250,...faces.map((v,i)=>portraits.duration(path(i,v))+200)),()=>settle(faces,seat))
   }
  }
  function settle(p,seat){
   if((!seat||seat===1)&&!portraits.calm(path(0,p[0])))pose(0,'温柔浅笑')
   if((!seat||seat===2)&&!portraits.calm(path(1,p[1])))pose(1,'01')
  }
  function turn(i,final){
   if(!poses)return
   clearTimeout(clock);clock=null;action=null
   const j=1-i,p=poses[Math.min(stage++,poses.length-1)]
   const listener=p[j],speaker=p[i]
   pose(i,speaker,stage===1&&speaker!=='13'&&speaker!=='15'?'nod':'')
   if(!find(j)?.getAttribute('src'))pose(j,j?'01':'平常')
   function respond(){
    const glance=stage===1&&listener!=='15'&&listener!=='13'
    pose(j,listener,glance?'lean':'')
    // Let intense reactions finish, then return to watching the board.
    if(final)later(Math.max(4250,portraits.duration(path(0,p[0]))+200,portraits.duration(path(1,p[1]))+200),()=>{
     settle(p)
    })
   }
   if(short)respond()
   else later(320,respond)
  }
  let habit=0
  function idle(){
   if(held||short||action)return
   const [i,id,motion]=[[0,'温柔浅笑','lean'],[1,'03','nod'],[0,'憋笑',''],[1,'08','lean']][habit++%4]
   const old=wanted[i]
   pose(i,id,motion)
   later(Math.max(2100,portraits.duration(path(i,id))+150),()=>pose(i,old||(i?'01':'平常')))
  }
  return {begin,turn,sync,clear,idle}
 }
 return {cast}
})()
