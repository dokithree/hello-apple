;(()=>{
const apple=document.querySelector('#apple'),img=apple.firstElementChild,caret=document.querySelector('#caret')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let count=0,flight
function assemble(){
 if(reduce.matches||!img.naturalWidth)return
 const layer=document.createElement('canvas'),p=layer.getContext('2d')
 layer.width=layer.height=120
 p.drawImage(img,0,0,12,12)
 const data=p.getImageData(0,0,12,12).data
 apple.append(layer)
 img.style.opacity='0'
 const start=performance.now()
 function frame(now){
 const t=Math.min(1,(now-start)/660)
 p.clearRect(0,0,120,120);p.font='bold 11px monospace'
 for(let i=0;i<144;i++){
 if(data[i*4+3]<90)continue
 let x=i%12*10,y=Math.floor(i/12)*10
 if(t>(i*47%143)/190+.1)p.drawImage(img,x*1.5,y*1.5,15,15,x,y,10,10)
 else{p.fillStyle=i<28||x>=100?'#ace86d':'#fff6df';p.fillText('01*+'[i%4],x,y+9)}
 }
 if(t<1)requestAnimationFrame(frame)
 else{img.style.opacity='';layer.remove()}
 }
 requestAnimationFrame(frame)
}
if(img.complete)assemble();else img.addEventListener('load',assemble,{once:true})
apple.onclick=()=>{
 count++
 if(reduce.matches){caret.style.background=count%2?'#ff917e':'';return}
 for(let i=0;i<9;i++){
 const ch=document.createElement('span')
 ch.textContent='01*+雪A><星'[i]
 ch.style.cssText='position:absolute;left:45%;top:60%;pointer-events:none;font:15px Fusion,monospace;color:'+(i%2?'#baf978':'#ffdd97')
 apple.append(ch)
 let dx=(Math.random()-.45)*100
 const a=ch.animate([{transform:'translate(0,0)'},{transform:'translate('+dx*.6+'px,-18px)',offset:.26},{transform:'translate('+dx+'px,92px)',opacity:0}],{duration:600+Math.random()*420})
 a.onfinish=()=>ch.remove()
 }
 if(flight)flight.cancel()
 const r=caret.getBoundingClientRect(),dest=(count%3===0?document.querySelector('#windowLink'):img).getBoundingClientRect()
 const x=dest.left+dest.width*(count%3===0?.5:.91)-r.left-r.width/2,y=dest.top+dest.height*(count%3===0?.5:.88)-r.top-r.height/2
 flight=caret.animate([{transform:'none',opacity:1},{transform:'translate('+x+'px,'+y+'px)',offset:.44,opacity:1},{transform:'translate('+x+'px,'+y+'px)',offset:.62,opacity:1},{transform:'none',opacity:1}],{duration:count%3===0?1500:880,easing:'ease-in-out'})
}
})()
