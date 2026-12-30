// Local fictional weather. The previous hours determine snow cover even after reload.
const winter=(()=>{
 const hour=3600000,cycle=['小雪','大雪','小雪','雪后','多云','晴朗','小雪','大雪','雪后','小雪']
 let forced='',until=0
 function at(ms){
  const date=new Date(ms),h=date.getHours()+date.getMinutes()/60
  const light=h<5||h>=23?'late':h<7?'dawn':h<16?'day':h<18?'dusk':'evening'
  const index=Math.floor(ms/hour),frac=ms/hour-index
  const natural=i=>cycle[(i%10+10)%10]
  const name=ms<until?forced:natural(index)
  const rate={'小雪':.58,'大雪':1,'小雨':.7}[name]||0
  let pack=.05
  for(let i=index-6;i<=index;i++){
   const d=i===index?frac:1
   pack=Math.max(0,Math.min(1,pack+({'小雪':.46,'大雪':.85,'雪后':-.12,'多云':-.28,'晴朗':-.52}[natural(i)])*d))
  }
  if(ms<until)pack=Math.min(1,Math.max(0,base+(name==='小雨'?-.75:.7)*(1-(until-ms)/hour)))
  else if(until&&ms<until+hour){
   const end=Math.min(1,Math.max(0,base+(forced==='小雨'?-.75:.7)))
   pack=end+(pack-end)*(ms-until)/hour
  }
  return {light,name,rate,pack,rain:name==='小雨',day:h>=5&&h<18,h}
 }
 let base=0,state=at(Date.now())
 function sync(){
  state=at(Date.now())
  document.documentElement.dataset.sky=state.light
  const depth=preferences.state.snowfall?Math.round(state.pack*5):0
  document.documentElement.style.setProperty('--burial',Math.max(0,depth-2)+'px')
  document.documentElement.style.setProperty('--ledgeDepth',depth+'px')
  document.documentElement.style.setProperty('--ledgeWord',JSON.stringify(depth>1?['雪','ゆき','snow','neige','❄','明 天 见'][Math.floor(Date.now()/60000)%6]:''))
  window.dispatchEvent(new Event('winterchange'))
 }
 function choose(name){base=at(Date.now()).pack;forced=name;until=Date.now()+hour;sync()}
 setInterval(sync,60000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
 preferences.motion.addEventListener('change',sync)
 return {at,choose,sync,get now(){return state}}
})()
