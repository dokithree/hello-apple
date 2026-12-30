// This page only. A round owns its result across redraws and seat changes.
const arcMemory=(()=>{
 const games=new Map(),challenges=new Map(),lab=new Map()
 const pair=(l,k,faces=['憋笑','11'],follow=[])=>({l,k,faces,follow})
 function outcome(id,winner,points){
  const prev=games.get(id)
  const streak=prev?.winner===winner?prev.streak+1:1
  const current={winner,streak,points}
  games.set(id,current)
  arcHome.match(id,winner,points,streak,prev?.last)
  if(prev?.last)return pair('你上一局也说是最后一局。','定义更新。',['憋笑','13'],['那这次呢？','先别关游戏机。'])
  if(streak===3&&winner<0){
   const line=pair('我连赢三局啦。还来吗？','这是最后一局。',['期待','11'])
   line.lastChance=true;line.onLine=i=>{if(i===1)current.last=true}
   return line
  }
  if(streak===3&&winner>0)return pair('三局了！你偷偷练过？','嗯。陪你玩的那几局。',['疑惑','08'])
  if(!winner&&streak===2)return pair('又平了！要不算我们都赢？','同意。这样我就连赢两局了。')
  if(winner&&prev?.winner===-winner&&prev.streak>=2)
   return winner<0?pair('终于赢回来一局！','嗯。我的连胜到此为止。',['开怀笑','06'])
    :pair('我的连胜断在这里啦。','还好你刚才又陪我玩了一局。',['温柔浅笑','08'])
  if(id===6&&prev&&points[0]+points[1]===9&&prev.points[0]+prev.points[1]===9)
   return pair('怎么又是五比四！','下次四比四的时候，先歇口气。')
  if(id===1&&points.every(x=>x===15)&&prev?.points.every(x=>x===15))
   return pair('又把苹果吃光了。','下次给你留一颗。',['温柔浅笑','08'])
  return null
 }
 function round(id){
  const opening=challenges.get(id)
  challenges.delete(id)
  let result
  return {opening,
   finish(delta,points){
    if(result===undefined)result=outcome(id,Math.sign(delta),points)
    return result
   },
   challenge(deltas){
    arcHome.challenge(id,deltas)
    if(deltas.every(x=>x<0))challenges.set(id,pair('刚才咱俩都输给你了！','申请再和你比一局。',['开怀笑','03']))
    else if(deltas.every(x=>!x))challenges.set(id,pair('刚刚我们三个居然打平了。','合影的时候都站中间。'))
    else challenges.delete(id)
   }
  }
 }
 function experiment(topic,s,commit=true){
  const last=lab.get(topic)
  const now=!s.pop?'dark':s.meeting&&s.period===1&&s.pop===4?'window':s.period===1?'still':s.period?'cycle':'live'
  if(commit){
   lab.set(topic,now)
   arcHome.lab(now==='dark'&&!s.meeting?'empty':now)
  }
  if(last==='window'&&now==='dark')return ['上次这里还有一扇窗呢。','嗯。今晚早一点关灯。',5]
  if(last==='dark'&&now==='window')return ['上回全灭了，这次亮了四格！','够装一扇小窗了。',1,['那我住窗边。','给我也留个位置。']]
  if(last==='still'&&now==='cycle')return ['上次它还一动不动的。','这次过 '+s.period+' 代又变回来了。',3]
  if(last==='cycle'&&now==='still')return ['这次不眨眼了？','嗯。上次眨累了。',4]
 }
 return {round,experiment}
})()
