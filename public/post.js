const postOffice=(()=>{
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
 const write=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}}
 const key='apple.post.',now=()=>new Date(),stamp=t=>new Date(t).toLocaleString('zh-CN',{hour12:false})
 const seen=k=>read(key+k),first=k=>seen(k)||write(key+k,String(Date.now()))
 
 const left=+seen('left'),returning=!!left
 function hello(){
 const t=+(seen('latestNight')||seen('night'))
 let pair
 if(t&&t!==+seen('answeredNight')&&now()>t&&new Date(t).toDateString()!==now().toDateString()&&now()-t<86400000&&now().getHours()<11)pair=['早呀。昨晚那句苹果收到了。','回信是早安。']
 else if(Date.now()-Number(seen('welcome'))<1800000)return
 else if(left&&Date.now()-left>3*86400000)pair=['好久不见！我们上次说到哪儿了？',seen('game')?'你说再玩最后一局。':'欢迎回来。']
 else if(read('apple.photo126')&&now().getMinutes()%2)pair=['那只红隼今天来过吗？','请检查我的头顶。']
 else if(seen('card'))pair=['上次那张明信片，寄给谁啦？','收件人也可以是明天的自己。']
 else if(returning)pair=['来啦。','嗯。']
 if(pair){
  if(pair[1]==='回信是早安。')write(key+'answeredNight',t)
  write(key+'welcome',Date.now())
 }
 if(pair)return [['Lumi','温柔浅笑',pair[0]],()=>['Kestrel','浅笑',pair[1]]]
 }
 first('first')
 const anniversary=()=>now().getFullYear()>2026&&now().getMonth()===11&&now().getDate()===29
 function record(){
 if(document.hidden)return
 if(winter.now.rate&&!winter.now.rain&&preferences.state.snowfall&&[0,4,7].includes(current))first('snow')

 }
 record();window.addEventListener('winterchange',record)
 window.addEventListener('pagehide',()=>write(key+'left',String(Date.now())))
 const d=document.createElement('dialog');d.id='post127';document.body.append(d)
 function btn(host,title,fn){
 const b=document.createElement('button');b.textContent=title;b.onclick=fn;host.append(b);return b
 }
 function open(title){
 d.classList.toggle('work127',title.startsWith('施工'));d.replaceChildren()
 const h=document.createElement('div');h.className='top127';h.textContent=title;btn(h,'关闭 ×',()=>d.close());d.append(h)
 if(!d.open)d.showModal()
 d.scrollTop=0
 if(!preferences.motion.matches)d.animate([{clipPath:'inset(49.8% 40%)'},{clipPath:'inset(49.8% 0)',offset:.33},{clipPath:'inset(0)'}],310)
 }
 function note(t){const a=document.createElement('p');a.textContent=t;d.append(a);return a}
 function bar(){const a=document.createElement('div');a.className='bar127';d.append(a);return a}
 function actors(){d.insertAdjacentHTML('beforeend','<div class="faces127"><img alt="Lumi" src="'+portraits.idle('home-faces/期待.webp')+'"><img alt="Kestrel" src="'+portraits.idle('home-k/08.webp')+'"></div>')}
 const memos=[
 ['游戏机使用条例', ['Kestrel','今日游戏机使用时间限制为两小时。'], ['Kestrel','更正　四小时。'], ['系统','此条公告已撤回。']],
 ['关于鸟类停放', ['Kestrel','即日起禁止在本人头顶停放鸟类。以上。'], ['Lumi','它好像不识字诶。'], ['Kestrel','……请识字的人转告它。以上。']],
 ['摸头次数', ['Kestrel','每人每天限摸三次头。以上。'], ['Lumi','是每个人只能摸三次，还是每个人只能被摸三次？'], ['Kestrel','本条例存在漏洞。先把手放下。以上。']],
 ['失物招领', ['Kestrel','拾到绿色发卡一枚，已物归原主。以上。'], ['Lumi','诶？什么时候还给我的？'], ['Kestrel','你睡着的时候。别摸歪了。以上。']],
 ['终端使用规范', ['Kestrel','请勿在终端内输入无意义字符。以上。'], ['Lumi','asdhjkl……'], ['Kestrel','尤其是管理员。以上。']],
 ['窗沿积雪', ['Kestrel','今日暂停清扫窗沿积雪。以上。'], ['Lumi','为什么呀？'], ['Kestrel','……有人还没看见。']],
 ['临时站长任期', ['Kestrel','本人将于今日卸任临时站长。以上。'], ['Kestrel','因暂无其他候选人，任期延长一天。'], ['Kestrel','本公告每日自动更新。以上。']],
 ['跨年值班表', ['Kestrel','今日值班至 23:59。以上。'], ['Lumi','那明年第一分钟怎么办？'], ['Kestrel','……我又没说要走。']],
 ['关于晚安', ['Kestrel','本站禁止熬夜。以上。'], ['Lumi','那现在还在看公告的人呢？'], ['Kestrel','读完这一条就去睡觉。苹果。']]
 ]
 function archive(){
  open('临时站长　/　公告存档')
  const title=document.createElement('div')
  title.className='memoTitle';title.setAttribute('aria-live','polite');d.append(title)
  const lines=[note(''),note(''),note('')]
  const nav=bar();nav.classList.add('memoNav')
  let i=Number(seen('memoIndex'))
  if(!Number.isInteger(i)||!memos[i])i=0
  function turn(step){
   i=(i+step+memos.length)%memos.length
   title.textContent=memos[i][0]
   lines.forEach((el,j)=>{
    const [author,text]=memos[i][j+1]
    const by=document.createElement('span')
    by.className='memoBy';by.textContent=author+'：'
    el.dataset.author=author
    el.replaceChildren(by)
    if(text.endsWith('以上。')){
     const tail=document.createElement('span')
     tail.className='memoEnd';tail.textContent='以上。'
     el.append(text.slice(0,-3),tail)
    }else el.append(text)
   })
   count.textContent=String(i+1).padStart(2,'0')+' / '+String(memos.length).padStart(2,'0')
   if(step)write(key+'memoIndex',String(i))
  }
  btn(nav,'‹ 上一份',()=>turn(-1))
  const count=document.createElement('span');nav.append(count)
  btn(nav,'下一份 ›',()=>turn(1))
  btn(d,'‹ 公告栏',board);turn(0)
 }
 function board(){
 record();open('街角公告栏　/　Hello, Apple!')
 const a=bar();btn(a,'写明信片',()=>card());btn(a,'相册',album);btn(a,'来访记录',visits)
 if(anniversary())btn(d,'❄ 第一片积雪 · 周年纪念',birthday)
 const [date,author,event]=window.applePostLog.at(-1)
 note(author+'　·　'+date+'\n'+event)
 const day=now(),h=day.getHours(),md=(day.getMonth()+1)*100+day.getDate()
 const pick=[2,3,4,6][Math.floor(Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/86400000)%4]
 const snow=winter.now.rate&&!winter.now.rain
 const topic=md===1231?7:md===101?9:h>=23||h<5?8:
  read('apple.bird126')&&day.getDate()%2?1:snow?5:seen('game')&&day.getDate()%2===0?0:pick
 const notes=['她说只玩一局。我去给她续了两次茶。','小家伙在她头上睡着了。小声一点哦。','呆毛按下去，松手就会弹回来。你试试？','今天醒来的时候，刘海已经别好啦。','刚刚擦键盘的时候，好像发出去了什么……','今天的雪很好看。可以多看一会儿。','昨天也是她的最后一天呢。',snow?'雪落在值班表上了。我把最后一行擦干净啦。':'天台的风把值班表吹到我这边啦。','再小声说一次，苹果。','新年的第一张便签，留给第一个路过的你。']
 note('Lumi　·　窗边便签\n'+notes[topic])
 const headline=topic===9?'新年第一班，已签到。两个人。以上。':topic===0&&h>=12?(h<18?'今日游戏机使用时间限制为四小时。':'此条公告已撤回。'):memos[topic][1][1]
 const memo=note('Kestrel　·　临时站长\n'+headline)
 const b=bar()
 btn(b,'公告存档',archive)
 if(topic===0&&h<12&&!preferences.motion.matches){
 let serial=0
 btn(b,'重看公告',playMemo)
 function playMemo(){
 const round=++serial
 memo.textContent='Kestrel　·　临时站长\n今日游戏机使用时间限制为两小时。'
 const start=memo.textContent
 setTimeout(()=>{if(round===serial&&d.open&&memo.isConnected)memo.innerHTML='Kestrel　·　临时站长<br>今日游戏机使用时间限制为 <s>二</s> <strong>四</strong> 小时。'},3500)
 setTimeout(()=>{if(round===serial&&memo.isConnected)memo.textContent='Kestrel　·　临时站长\n此条公告已撤回。'},6900)
 setTimeout(()=>{if(round===serial&&memo.isConnected)memo.textContent=start},9900)
 }
 playMemo()
 }
 btn(b,'旧书桌',desk);btn(b,'施工围栏',work)
 }
 function visits(){
 open('来访记录　/　仅此浏览器')
 note('从本版开始记录，早期经历可能缺失。')
 for(const [k,l] of Object.entries({first:'最早记录',snow:'遇见雪',game:'第一次玩'+(seen('gameName')||'游戏'),night:'第一次道晚安',latestNight:'最近一次道晚安',card:'存下明信片',left:'上次离开',flake:'❄ 第一片积雪'}))if(seen(k))note(l+'　'+stamp(+seen(k)))
 if(festival.has('witness'))note('2027　一起跨过零点')
 btn(d,'‹ 公告栏',board)
 }
 function work(){
 open('施工中　/　临时站长');d.classList.toggle('moving129',!preferences.motion.matches);actors()
 const site=d.querySelector('.faces127')
 site.insertAdjacentHTML('beforeend','<div class="build129"><span>+─┬─+<br>│ ▪ │<br>│　 │</span><b>#</b></div><i class="rail129"></i>')
 const tile=site.querySelector('b'),p=note('正在寻找站长……'),steps=[
 '正在寻找 GPT……','正在寻找上次保存的工程……','make: 今天先休息一下吧。',
 'Lumi　这里还没有做好。\nKestrel　正在施工。以上。',
 'Lumi　你已经站在这里十分钟了。\nKestrel　我负责监督。以上。',
 'Lumi　那谁负责施工？\nKestrel　……第一本。以上。',
 'Lumi　这里还缺一块。','Kestrel　等等。','Lumi　为什么呀？','Kestrel　这里是窗户。以上。','Lumi　……']
 let i=0,timer
 const next=btn(d,'继续 ›',advance)
 function queue(){if(!preferences.motion.matches)timer=setTimeout(advance,i<3?1050:2850)}
 function advance(){
 clearTimeout(timer)
 if(!d.open||!p.isConnected)return
 if(document.hidden)return queue()
 p.textContent=steps[i]
 if(i>=6){tile.style.visibility='visible';tile.classList.toggle('fit129',i!==7);living.fx(5)}
 if(++i===steps.length){tile.textContent='▪';tile.classList.add('lit129');next.remove()
 btn(d,'看看窗里',()=>{
 open('施工围栏　/　未收录的窗')
 note('404　这一层还没有楼梯。')
 btn(d,'敲两下',e=>{e.currentTarget.remove();living.fx(7);note('Lumi　你怎么找到这里的？\nKestrel　先别拆脚手架。还有人在看夜景。以上。')})
 btn(d,'‹ 公告栏',board)
 })
 return}
 queue()
 }
 queue();btn(d,'‹ 公告栏',board)
 }
 function desk(){
 first('oldDesk')
 open('desktop.old　/　旧书桌复原稿')
 const status=note('正在读取旧版本……')
 if(current!==7)go(7)
 const still=preferences.motion.matches
 let step=Number(seen('bridge'))||0,ending=false,timer
 function later(fn,ms){clearTimeout(timer);timer=setTimeout(()=>{if(d.open&&status.isConnected)fn()},still?0:ms)}
 function position(){
 const r=$('#page').getBoundingClientRect()
 for(const [k,v] of Object.entries({ox:r.left,oy:r.top,ow:r.width,oh:r.height}))d.style.setProperty('--'+k,v+'px')
 }
 const observer=new ResizeObserver(position)
 const clean=()=>{observer.disconnect();window.removeEventListener('scroll',position);clearTimeout(timer);d.classList.remove('old130','dim130');document.body.classList.remove('archive130');mixAudio();document.body.classList.remove('fadeMusic130')}
 d.addEventListener('close',clean,{once:true})
 function load(){
 if(passage)return later(load,100)
 if(current!==7)return d.close()
 if(midnight.entering()){status.textContent='先一起跨年吧。';return}
 const home=$('#inside')
 position();observer.observe($('#page'));window.addEventListener('scroll',position);document.body.classList.add('archive130','fadeMusic130');mixAudio()
 d.classList.add('old130')
 const stage=document.createElement('section');stage.className='nostalgia lamp130'
 status.before(stage)
 stage.innerHTML=`<div class="timber"></div><div class="garland">✧　·　✦　2027　✦　·　✧</div>
 <img class="pastL" src="${portraits.idle('home-faces/期待.webp')}" alt="Lumi"><img class="pastK" src="${portraits.idle('home-k/08.webp')}" alt="Kestrel">
 <button class="lamp" aria-label="台灯"></button><button class="tea" aria-label="绿色热饮"></button><button class="berry" aria-label="红色热饮"></button>
 <button class="oldPad" aria-label="旧掌机"><img src="roof-pad.svg" alt=""></button>
 <button class="paper130"><svg viewBox="0 0 340 68" role="img" aria-label="两人合画的纸桥">
 <g fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">
 <path stroke="#96b7b7" d="M4 56h333M98 62h25m64 0h41m-90-4h28"/>
 <path data-step="1" stroke="#48796b" d="M5 42h53l38-20h62M6 48h55l36-20h61M79 40v14m15-20v20"/>
 <path data-step="2" stroke="#ac534b" d="M184 22h55l40 20h55m-150-14h54l40 20h56m-112-19v25h7V29m19 6v19h7V39"/>
 <g data-step="3"><rect x="158" y="22" width="26" height="31" fill="#eb9380" stroke="#945e56"/><path stroke="#fff1ca" stroke-width="15" d="M166 34h10"/></g>
 <g data-step="4" stroke="#363348" fill="#d69c4b"><path d="M140 16V5h24v11h4V7h8l6 6v4h-42z"/><circle cx="146" cy="19" r="2"/><circle cx="175" cy="19" r="2"/><text x="142" y="14" font-size="10" stroke="none" fill="#372937">作业</text></g>
 <g data-step="5" stroke="#565066"><path d="M297 39V11h32l7 8-7 8h-32" fill="#fff1ca"/><text x="301" y="24" font-size="13" stroke="none" fill="#44364c">明天</text></g></g></svg>添一笔 ›</button><div class="board130" hidden></div>`
 const q=s=>stage.querySelector(s)
 for(const node of stage.querySelectorAll('[data-step]'))node.style.opacity=+node.dataset.step<=step?1:0
 const lines=['Lumi　这里以前有这么多按钮吗？','Kestrel　当时认为，选项越多，用户越自由。以上。','Lumi　后来呢？','Kestrel　用户选择了关闭页面。以上。']
 let index=0
 const talk=t=>{clearTimeout(timer);status.textContent=t}
 function intro(){talk(lines[index++]);if(index<lines.length&&!still)later(intro,2600)}
 intro()
 q('.paper130').onclick=()=>{step=step%5+1;write(key+'bridge',step);for(const n of stage.querySelectorAll('[data-step]'))n.style.opacity=+n.dataset.step<=step?1:0;living.fx(3);talk(step===5?'Lumi　桥的那头写着「明天」。':'Lumi　你还记得这座纸桥呀。')}
 q('.lamp').onclick=()=>{stage.classList.toggle('lamp130');living.fx(5);talk('Kestrel　开关还好用。以上。')}
 q('.tea').onclick=()=>{living.fx(1,-.4);talk('Lumi　这杯是我的。杯口还有一点点甜。')}
 q('.berry').onclick=()=>{living.fx(1,.4);talk('Kestrel　当时有十几种设置，杯子倒是一直没换。以上。')}
 const board=q('.board130')
 q('.oldPad').onclick=()=>{living.fx(5);talk('Kestrel　这个后来搬到天台去了。以上。');board.hidden=false;board.innerHTML=[1,0,2,0,1,0,2,0,1].map(v=>'<i>'+(v?'<img alt="" src="desk-pixels/'+(v===1?'x':'o')+'.png">':'')+'</i>').join('');setTimeout(()=>board.hidden=true,3200)}
 const controls=bar()
 btn(controls,'看窗外',()=>talk(winter.now.rain?'Lumi　这扇旧窗户，也听得见今天的雨。':'Kestrel　窗外是现在。以上。'))
 if(still)btn(controls,'聊聊天',()=>talk(lines[index++%lines.length]))
 const exit=btn(controls,'搬回家 ›',()=>{
 if(ending)return
 ending=true;stage.inert=true;board.hidden=true;controls.replaceChildren()
 const story=['Lumi　其实，我还挺喜欢这里的。','Kestrel　嗯。以上。','Lumi　我们后来把东西都搬去哪儿了？','Kestrel　掌机搬到了天台。','Kestrel　书留在了窗边。','Kestrel　杯子还在。以上。','Lumi　那我们呢？']
 function next(){
 if(story.length){talk(story.shift());if(!still)later(next,2350);return}
 controls.remove();stage.classList.remove('lamp130')
 const finish=()=>{
 if(!d.open||!home.isConnected||!status.isConnected)return
 stage.style.visibility='hidden';d.classList.add('dim130');status.textContent='Kestrel　也还在。以上。'
 setTimeout(()=>{if(status.isConnected&&d.open)d.close()},4200)
 }
 if(still)finish();else stage.animate([{opacity:1},{opacity:0}],{duration:1400,fill:'forwards'}).onfinish=finish
 }
 if(still)btn(controls,'下一句 ›',next)
 next()
 })
 }
 status.textContent='正在读取旧版本……\n窗户　OK　　桌面　OK　　掌机　OK\n自定义设置　SKIP　·　2026 年冬'
 later(load,1250)
 }
 function birthday(){
 open('第一片积雪　/　上线 '+(now().getFullYear()-2026)+' 周年')
 actors()
 const room=d.querySelector('.faces127')
 room.classList.add('birthday130')
 const snow=document.createElement('span');snow.textContent='❄';room.append(snow)
 const caption=note('Lumi　这是我们第一次下的雪吗？')
 let count=0
 const next=btn(d,'翻一页 ›',()=>{
 if(count++===0){
 caption.textContent='Lumi　啊，又掉下去了。'
 snow.style.top='94%'
 }else if(count===2){
 caption.textContent='Kestrel　正在修复。以上。';snow.style.transition='none';snow.style.top='0'
 }else{
 next.remove();snow.style.transition=preferences.motion.matches?'none':'top 1.5s steps(18)';snow.style.top='43%'
 const land=()=>{
 if(!caption.isConnected||!d.open)return
 caption.textContent='Kestrel　这是第一次成功落在屋顶上的雪。以上。'
 first('flake');btn(d,'盖一枚初雪邮戳',()=>card())
 btn(d,'翻建站日记',e=>{e.currentTarget.remove();for(const [date,,line] of window.applePostLog.slice(0,3))note(date+'　'+line)})
 }
 if(preferences.motion.matches)land();else setTimeout(land,1500)
 }
 })
 if(!preferences.motion.matches)snow.style.transition='top 1.6s steps(20)'
 btn(d,'‹ 公告栏',board)
 }
 function storage(op,value){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('helloapple.post',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('cards',{keyPath:'id'})
 let blocked=false
 req.onerror=()=>reject(req.error)
 req.onblocked=()=>{blocked=true;reject()}
 req.onsuccess=()=>{
 const db=req.result
 if(blocked)return db.close()
 db.onversionchange=()=>db.close()
 try{
 const tx=db.transaction('cards',op==='getAll'?'readonly':'readwrite')
 const store=tx.objectStore('cards'),job=op==='getAll'?store.getAll():store[op](value)
 tx.oncomplete=()=>{db.close();resolve(job.result)}
 tx.onabort=()=>{db.close();reject(tx.error)}
 }catch(error){db.close();reject(error)}
 }
 })
 }
 async function album(){
 open('本机相册')
 const state=note('正在整理底片…'),container=document.createElement('div');d.append(container)
 btn(d,'‹ 公告栏',board)
 const entries=new Map()
 let blocked=false
 try{for(const data of await storage('getAll'))entries.set(data.id,data)}catch{blocked=true}
 for(const id of (seen('ids')||'').split(',').filter(Boolean)){
 try{const data=JSON.parse(seen(id));if(typeof data?.img==="string"&&data.img)entries.set(id,{...data,id,legacy:true})}catch{}
 }
 if(!state.isConnected)return
 function refresh(){
 state.textContent=(entries.size?entries.size+' 张 · 图片约 '+([...entries.values()].reduce((n,v)=>n+v.img.length*.75,0)/1048576).toFixed(2)+' MB':'还没有明信片。')+(blocked?' 新相册无法读取，当前只显示旧卡。':'')
 }
 refresh()
 for(const [id,data] of [...entries].sort(([a],[b])=>b.localeCompare(a))){
 const row=document.createElement('div');row.className='row129';container.append(row)
 const b=btn(row,data.date+' · '+data.weather,()=>card(data)),im=new Image();im.src=data.img;im.width=96;b.prepend(im)
 const del=btn(row,'删除',async()=>{
 if(!confirm('删除 '+data.date+' 的这张本机明信片？删除后无法恢复。'))return
 try{
 if(data.legacy){localStorage.removeItem(key+id);write(key+'ids',(seen('ids')||'').split(',').filter(s=>s!==id).join(','))}
 else await storage('delete',id)
 entries.delete(id);row.remove();refresh()
 }catch{state.textContent='删除失败，卡片仍在。'}
 })
 }
 }
 const seals=[
 ['雪花', [8,42,28,127,28,42,8]],['雨滴',[8,8,28,62,126,62,28]],['夜月',[30,56,112,112,113,63,30]],['朝阳',[8,73,28,62,127,0,62]],
 ['红隼',[28,54,124,28,30,15,20]],['白苹果',[6,8,54,127,127,62,54]],['初雪',[8,42,28,127,28,42,127]],['软盘',[126,82,94,66,126,98,126]]]
 function ink(ctx,id,x){
 const [name,rows]=seals[id]
 ctx.fillStyle='#091c30';ctx.fillRect(x,18,94,94)
 ctx.fillStyle=['#bce7fc','#82caee','#d8caff','#ffe299','#ffa591','#fff8df','#b7ffcd','#f7bc85'][id]
 for(let i=0;i<90;i+=9)for(const k of [0,89]){ctx.fillRect(x+2+i,20+k,5,2);ctx.fillRect(x+2+k,20+i,2,5)}
 rows.forEach((v,j)=>{for(let i=0;i<7;i++)if(v&(64>>i))ctx.fillRect(x+26+i*6,31+j*6,6,6)})
 ctx.font='18px Fusion,monospace';ctx.fillText(name,x+29,97)
 }
 async function card(saved){
 open('城市明信片　/　Hello, Apple!')
 const c=document.createElement('canvas');c.width=960;c.height=540;d.append(c)
 const t=document.createElement('textarea');t.maxLength=80;t.placeholder='翻到背面，写给某一天的自己…';d.append(t)
 const a=bar(),info=note(''),data=saved||{date:stamp(Date.now()),weather:winter.now.name,star:anniversary()?'❄':festival.has('witness')?'✦':'✧'}
 data.lines??=anniversary()?['这是第一片雪的生日。','它今年终于落到邮票上了。']:read('apple.photo126')?['照片里的小家伙也想署名。','它已经踩过印泥了。']:winter.now.rain?['信封淋湿了怎么办？','电子邮件。防水。以上。']:winter.now.rate?['我在信里藏了一片雪。','已关闭自动融化。以上。']:seen('card')?['这一张也要留给明天吗？','那就明天再拆。']:['你看，连窗里的灯都寄过来了。','已签收。']
 if(!saved&&seen('card')&&!anniversary()&&Math.random()<.4)data.lines=winter.now.day?['寄到的时候，天还亮着吗？','附上此刻的光。']:['留一扇亮着的窗给你。','地址是这一页的背面。']
 if(!saved)data.place=current===7?'窗边':current===4?'天台':'街角'
 if(!saved)data.seals=[winter.now.rain?1:winter.now.rate?0:winter.now.day?3:2,...[seen('flake')?6:null,festival.has('witness')?5:null,read('apple.bird126')?4:null,seen('oldDesk')?7:null].filter(v=>v!==null)]
 const base=c.cloneNode(),g=base.getContext('2d'),ctx=c.getContext('2d')
 if(saved){const im=new Image();im.src=data.img
 try{await im.decode()}catch{
 if(c.isConnected){c.remove();t.remove();info.textContent='这张底片无法读取。原记录已保留。';btn(a,'‹ 相册',album)}
 return
 }
 if(!c.isConnected)return
 g.drawImage(im,0,0);t.value=data.words;t.readOnly=true}
 else{
 g.imageSmoothingEnabled=false
 for(const layer of document.querySelectorAll('#scene>canvas'))if(layer.width&&layer.height){
 const scale=Math.max(960/layer.width,540/layer.height),w=layer.width*scale,h=layer.height*scale
 g.drawImage(layer,(960-w)/2,(540-h)*.86,w,h)
 }
 }
 let back=false,portrait=false
 const pair=[new Image(),new Image()]
 const photo=!!read('apple.photo126')
 function draw(){
 ctx.drawImage(base,0,0)
 if(back){
 ctx.fillStyle='#fff1d4';ctx.fillRect(0,0,960,540);ctx.fillStyle='#423547';ctx.font='28px Fusion,monospace'
 let lines=[''];for(const ch of t.value){if(ch==='\n'||ctx.measureText(lines.at(-1)+ch).width>850)lines.push('');if(ch!=='\n')lines[lines.length-1]+=ch}
 const dy=Math.min(44,260/lines.length);ctx.font=Math.min(28,dy*.84)+'px Fusion,monospace'
 lines.forEach((s,i)=>ctx.fillText(s,45,104+i*dy))
 ctx.font='24px Fusion,monospace';ctx.fillText('— guest',785,370);ctx.fillText('Lumi　'+data.lines[0],45,430);ctx.fillText('Kestrel　'+arcTalk.voice(1,data.lines[1]),45,473)
 }else{
 if(!saved)data.seals.slice(0,2).forEach((id,j)=>ink(ctx,id,850-106*j))
 if(!saved&&data.place){
 ctx.save();ctx.translate(838,119);ctx.rotate(-.09);ctx.fillStyle='#101f31';ctx.fillRect(-5,-6,119,24);ctx.fillStyle='#ffe8ae';ctx.font='14px Fusion,monospace';ctx.fillText(data.place+' '+data.date.split(' ')[0],0,11,110);ctx.restore()
 }
 if(portrait&&photo){ctx.fillStyle='white';ctx.font='32px monospace';ctx.fillText('↖',680,460)}
 if(portrait)pair.forEach((im,i)=>portraits.drawAt(ctx,im,i?'kestrel':'lumi',575+i*235,485,240,240))
 ctx.fillStyle='#081526dd';ctx.fillRect(0,484,960,56);ctx.fillStyle='#ffe4a6'
 }
 ctx.font='24px Fusion,monospace';ctx.fillText('Hello, Apple!　·　'+data.date,30,back?50:520);ctx.fillText(data.star+' '+data.weather,790,back?50:520)
 }
 function turn(v){living.fx(3);back=v;draw();flip.textContent=v?'看正面':'看背面';if(!preferences.motion.matches)c.animate([{transform:'scaleX(.1)'},{transform:'none'}],230)}
 const flip=btn(a,'看背面',()=>turn(!back));t.onfocus=()=>turn(true);let lastFx=0;t.oninput=e=>{if(e.inputType?.startsWith('delete')&&Date.now()-lastFx>240){living.fx(8);lastFx=Date.now()}draw()}
 if(!saved){
 const people=btn(a,photo?'三个人和一只鸟':'加上她们',()=>{portrait=!portrait;turn(false)})
 people.disabled=true;pair[0].src='home-faces/开怀笑.webp';pair[1].src=photo?'home-k/15.webp':'home-k/08.webp'
 Promise.all(pair.map(i=>i.decode())).then(()=>people.disabled=false).catch(()=>people.remove())
 if(data.seals.length>2)btn(a,'换纪念戳',()=>{data.seals.push(data.seals.splice(1,1)[0]);turn(false)})
 const save=btn(a,'存入相册',async()=>{
 const side=back;back=false;draw();const img=c.toDataURL('image/png');back=side;draw()
 const id='pic'+Date.now()
 save.disabled=true;t.readOnly=true;people.disabled=true
 const swap=[...a.children].find(b=>b.textContent==='换纪念戳');if(swap)swap.disabled=true
 try{await storage('put',{...data,id,img,words:t.value})
 first('card');info.textContent='已存到本机相册。';people.remove();swap?.remove()
 }catch{save.disabled=false;t.readOnly=false;people.disabled=false;if(swap)swap.disabled=false;info.textContent='本机空间不足或禁止保存，请导出 PNG。'}
 })
 }
 btn(a,'导出双面 PNG',()=>{const out=c.cloneNode();out.height=1080;const side=back;for(const v of [false,true]){back=v;draw();out.getContext('2d').drawImage(c,0,v?540:0)}back=side;draw();const link=document.createElement('a');link.href=out.toDataURL();link.download='Hello-Apple.png';link.click()})
 btn(a,'‹ 公告栏',board);draw()
 }
 const b=btn($('#scene'),'▤ 公告栏',board);b.id='board127';b.setAttribute('aria-label','街角公告栏')
 function sign(){
 b.style.left=document.documentElement.style.getPropertyValue('--signX')
 b.style.top=document.documentElement.style.getPropertyValue('--signY')
 b.textContent=preferences.motion.matches?'▤ 公告栏':['▤ 公告栏',winter.now.rain?'窗外有雨':winter.now.rate?'今日有雪':'天台开放','寄明信片'][Math.floor(Date.now()/6000)%3]
 }
 sign();setInterval(sign,6000);window.addEventListener('apple:citysize',sign)
 return {hello,first,board,work,desk,
 night(){first('night');write(key+'latestNight',Date.now())},
 game(name){if(!seen('game'))write(key+'gameName',name);first('game')},
 friend(){if((returning||seen('card')||seen('night'))&&Date.now()-Number(seen('friend'))>600000){write(key+'friend',Date.now());return true}}}
})()
