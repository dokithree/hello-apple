// Shared by the city, terminal, room and game views. A system request always wins.
const preferences=(()=>{
 const defaults={song:70,ui:70,voice:70,world:70,muted:false,night:false,still:false,haptic:false,snowfall:true}
 const state={...defaults},key='apple.preferences.1'
 let local=true
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'{}')
  for(const [k,v] of Object.entries(defaults)){
   if(typeof v==='boolean'){if(typeof saved[k]==='boolean')state[k]=saved[k]}
   else if(Number.isInteger(saved[k])&&saved[k]>=0&&saved[k]<=100)state[k]=saved[k]
  }
 }catch{local=false}
 const system=matchMedia('(prefers-reduced-motion: reduce)')
 const motion=new EventTarget()
 Object.defineProperty(motion,'matches',{get:()=>system.matches||state.still})
 function apply(){
  document.documentElement.classList.toggle('stillUI',motion.matches)
  motion.dispatchEvent(new Event('change'))
 }
 system.addEventListener('change',apply);apply()
 function save(){
  try{localStorage.setItem(key,JSON.stringify(state));local=true}catch{local=false}
 }
 return {state,defaults,motion,system,apply,save,get local(){return local}}
})()
