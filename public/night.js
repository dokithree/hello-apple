let stopGame,gameKey
const sound=$('#sound'),sample=new Audio('key.wav')
let audible=true
try{audible=localStorage.clickSound!=='off'}catch{}
function setSound(){sound.textContent=audible?'音效 开':'音效 关';sound.setAttribute('aria-pressed',audible)}
setSound()
sound.onclick=()=>{audible=!audible;setSound();try{localStorage.clickSound=audible?'on':'off'}catch{}}
function tap(rate=1){if(!audible)return;let clip=sample.cloneNode();clip.volume=.33;clip.playbackRate=rate;clip.play().catch(()=>{})}
document.addEventListener('click',e=>{if(e.target.closest('button'))tap()})
document.querySelectorAll("nav button").forEach((b,i)=>{let label=document.createElement("span");label.textContent=names[i];b.childNodes[1].replaceWith(label)})
const field=document.createElement('canvas');field.id='signal';sky.after(field)
let f=field.getContext('2d'),phase=0
function drawSignals(){
if(current||document.hidden)return
let w=sky.clientWidth,h=sky.clientHeight
if(field.width!==w*2||field.height!==h*2){field.width=w*2;field.height=h*2;f.scale(2,2)}
f.clearRect(0,0,w,h)
for(let i=0;i<6;i++){
let a=w*(.04+i*.125),b=w*(.42+i*.11),y=h*(.84-(i%3)*.055),z=h*(.68+i*.035),q=h*(i%2?.28:.48),t=(phase/(155+i*16)+i*.34)%1
f.beginPath();f.moveTo(a,y);f.quadraticCurveTo((a+b)/2,q,b,z);f.strokeStyle='#ffcf802b';f.stroke()
let x=a+(b-a)*t,r=y*(1-t)**2+2*q*t*(1-t)+z*t*t
f.fillStyle='#ffdc9c';f.fillRect(x,r,2,2);f.fillStyle='#ffdf9733';f.fillRect(x-2,r-2,6,6)
}
f.font='10px monospace';f.fillStyle='#9ab3cd80'
for(let i=0;i<9;i++)f.fillText(['STAR','星','雪','01','*'][i%5],(w*(i*.373%1)+phase*.07)%w,h*(.49+.095*Math.sin(i*12.9+phase*.005)))
phase++}
drawSignals();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(drawSignals,55)
function startGame(){
let seq=[],pos=0,ready=false,queue=[],best=0
try{best=Number(localStorage.windowBest)||0}catch{}
stopGame=()=>{gameKey=null;queue.forEach(clearTimeout)};gameKey=i=>cells[i].click()
const later=(fn,ms)=>queue.push(setTimeout(fn,ms))
let msg=add('div','窗灯回声 · 记住亮灯顺序，依次点回来。'),grid=add('div','')
grid.className='grid'
let cells=Array.from({length:4},(_,i)=>{let b=document.createElement('button');b.textContent='[0'+(i+1)+']';grid.append(b);b.onclick=()=>choose(i);return b})
let start=add('button','[ 开始 ]',()=>{queue.forEach(clearTimeout);seq=[];next()}),score=add('span','最高 '+best+' 轮')
function blink(i,ms){cells[i].classList.add('on');later(()=>cells[i].classList.remove('on'),ms)}
function next(){
ready=false;pos=0;start.hidden=true;cells.forEach(b=>{b.disabled=true;b.classList.remove('on')})
seq.push(Math.floor(Math.random()*4));msg.textContent='第 '+seq.length+' 轮 · 看窗灯'
seq.forEach((v,j)=>later(()=>{blink(v,340);tap(.87)},320+j*560))
later(()=>{ready=true;cells.forEach(b=>b.disabled=false);msg.textContent='轮到你了 · 0 / '+seq.length},320+seq.length*560)}
function choose(i){
if(!ready)return
blink(i,130)
if(i!==seq[pos]){ready=false;msg.textContent='正确顺序　'+seq.map(x=>x+1).join(' → ');start.hidden=false;start.textContent='[ 再来一次 ]';return}
msg.textContent='轮到你了 · '+(++pos)+' / '+seq.length
if(pos===seq.length){ready=false;best=Math.max(best,pos);score.textContent='最高 '+best+' 轮';try{localStorage.windowBest=best}catch{}msg.textContent='收到回声！';later(next,850)}}
}
