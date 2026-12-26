/* Scroll and idle playback share the same camera keys. Elapsed motion is in seconds. */
;(()=>{
const root=document.documentElement
$('#object').addEventListener('animationend',e=>{
 if(e.animationName==='initialApproach')root.classList.remove('arriving')
})
const canvas=document.createElement('canvas')
canvas.id='idleWheel';canvas.setAttribute('aria-hidden','true')
$('#object').append(canvas)
const ctx=canvas.getContext('2d',{alpha:true})
const toggle=$('#idleToggle')
let paused=false,mode=-1,clock=0,tickId=0,frameTime=0,drawn=false
let destination=-1,departure=-1,previous=position,prepared=-1,returning=false,lastDepart=0
const allowed=()=>!limited&&!reduce.matches
const canPlay=()=>allowed()&&!paused&&!document.hidden&&!blocked()
const sheets=new Map()
const folder=mobile?'light/':'movement/'
const starters=[['turn0'],['rim','free','caliper'],['rotor0','hub0','socket0','rotor1']]
const match=[/^turn/,/^(rim|free|caliper)$/, /^(hub|rotor|socket)/]
const edge=.082
function sheet(name){
 let item=sheets.get(name)
 if(!item){
  const first=name==='turn0'&&window.openingTurn
  const img=first?first.img:new Image()
  item={img,ready:false}
  sheets.set(name,item)
  if(!first){
   img.decoding='async'
   img.fetchPriority=starters[prepared]?.includes(name)?'auto':'low'
   img.src=window.idleImages?.[name]||folder+name+'.webp'
  }else window.openingTurn=null
  const decoded=first?first.decoded:img.decode().then(()=>true,()=>false)
  decoded.then(ok=>{
   if(sheets.get(name)!==item)return
   item.ready=ok;item.failed=!ok
   if(mode>=0&&!drawn)sync()
  })
 }
 return item.ready?item.img:null
}
function prune(){
 // Retain the visible sheets and only the opening frames of the incoming scene.
 for(const key of sheets.keys()){
  if(!match[mode]?.test(key)&&!starters[prepared]?.includes(key))sheets.delete(key)
 }
}
function prepare(index){
 if(!allowed()||document.hidden||blocked()||skipStory||index===prepared)return
 prepared=index
 prune()
 starters[index]?.forEach(sheet)
}
function toward(index){
 departure=active;destination=index
 prepare(index)
}
function phase(a,k){
 if(!allowed()||paused||skipStory)return k
 // Keep the original position and scale curve; retime only the rendered frame range.
 const left=destination===-1||destination===a||departure===a?edge:0
 const right=a<2&&(destination===-1||destination===a+1||departure===a+1)?edge:0
 return lock((k-left)/(1-left-right))
}
function tile(prefix,index,count,columns){
 const image=sheet(prefix+Math.floor(index/count))
 if(!image)return null
 const local=index%count,dim=image.naturalWidth/columns
 return [image,dim*(local%columns),dim*Math.floor(local/columns),dim,dim]
}
function sequence(prefix,t,period,count,columns){
 const n=Math.floor(t)
 const a=tile(prefix,n%period,count,columns)
 const b=tile(prefix,(n+1)%period,count,columns)
 return a&&b?[a,b,t-n]:null
}
function blend(pair,x,y,size){
 const [a,b,k]=pair
 ctx.globalAlpha=1-k
 ctx.drawImage(...a,x,y,size,size)
 if(k>.0001){
  ctx.globalCompositeOperation='lighter'
  ctx.globalAlpha=k;ctx.drawImage(...b,x,y,size,size)
  ctx.globalCompositeOperation='source-over'
 }
 ctx.globalAlpha=1
}
function sheen(t,size){
 const phase=(t+1)%9/5.3
 if(phase>1)return
 ctx.save();ctx.globalCompositeOperation='source-atop'
 const x=(1.65*phase-.50)*size
 const light=ctx.createLinearGradient(x,0,x+size*.26,-size*.083)
 light.addColorStop(0,'rgba(183,213,255,0)')
 light.addColorStop(.43,'rgba(210,230,255,.068)')
 light.addColorStop(.53,'rgba(220,237,255,.115)')
 light.addColorStop(1,'rgba(190,223,255,0)')
 ctx.fillStyle=light
 ctx.beginPath();ctx.ellipse(size*.612,size*.466,size*.31,size*.365,.015,0,2*Math.PI);ctx.fill()
 ctx.restore()
}
function orbit(t,size){
 // Start with a nonzero angular speed, then join the original cosine smoothly.
 const v=7*(1-Math.cos(t*Math.PI/5.6))+2.95*t*(1-lock(t/2.5))**2
 const pair=sequence('turn',v,15,5,5)
 if(!pair)return false
 if(v>1)sheet('turn1')
 if(v>6)sheet('turn2')
 ctx.clearRect(0,0,size,size);blend(pair,0,0,size);sheen(t,size)
 return true
}
function frontal(t,size){
 const rim=sheet('rim'),disc=sheet('free'),cal=sheet('caliper')
 if(!(rim&&disc&&cal))return false
 const rad=t*Math.PI/42
 const draw=(pic,width,spin)=>{
  ctx.save();ctx.translate(size/2,size/2);ctx.rotate(spin)
  ctx.drawImage(pic,-width/2,-width/2,width,width);ctx.restore()
 }
 ctx.clearRect(0,0,size,size)
 draw(disc,size*.625,rad)
 draw(cal,size*.625,0)
 draw(rim,size,rad)
 return true
}
const hubSurface=document.createElement('canvas'),hubCtx=hubSurface.getContext('2d')
function rotor(t,size){
 // Outer perforations and screws repeat every 30°. The hub repeats every 72°.
 const degrees=t*7.5
 const ring=sequence('rotor',degrees*2,60,6,3)
 const hub=sequence('hub',degrees,72,18,6)
 const socket=sequence('socket',degrees,60,60,10)
 if(!ring||!hub||!socket)return false
 const page=Math.floor(degrees/3)%10,inner=Math.floor(degrees/18)%4
 sheet('rotor'+(page+1)%10)
 if(degrees%18>11)sheet('hub'+(inner+1)%4)
 for(const name of sheets.keys()){
  if(name.startsWith('rotor')&&(+name.slice(5)-page+10)%10>2)sheets.delete(name)
  if(name.startsWith('hub')&&(+name.slice(3)-inner+4)%4>1)sheets.delete(name)
 }
 ctx.clearRect(0,0,size,size);blend(ring,0,0,size)
 const d=hubSurface.width
 hubCtx.clearRect(0,0,d,d)
 hubCtx.globalAlpha=1-hub[2]
 hubCtx.drawImage(...hub[0],0,0,d,d)
 hubCtx.globalCompositeOperation='lighter';hubCtx.globalAlpha=hub[2]
 hubCtx.drawImage(...hub[1],0,0,d,d)
 hubCtx.globalCompositeOperation='source-over';hubCtx.globalAlpha=1
 const edge=d*48/307,x=d*195/307,y=d*139/307
 hubCtx.drawImage(...socket[0],x,y,edge,edge)
 hubCtx.globalAlpha=socket[2]
 hubCtx.drawImage(...socket[1],x,y,edge,edge)
 hubCtx.globalAlpha=1
 ctx.drawImage(hubSurface,size*16/68,size*18/68,size*32/68,size*32/68)
 return true
}
function halt(){
 cancelAnimationFrame(tickId);tickId=0
}
function leave(){
 halt()
 if(mode<0)return
 mode=-1;drawn=false;returning=false
 canvas.classList.remove('live');photo.classList.remove('replaced')
 prune()
}
function enter(index){
 mode=index;clock=0;frameTime=performance.now();returning=false
 const crop=mode===2?.68:.88
 const res=(mobile?[516,660,410]:[808,1140,696])[mode]
 canvas.width=canvas.height=res
 canvas.style.width=100*crop+'%';canvas.style.left=canvas.style.top=(50-50*crop)+'%'
 if(mode===2)hubSurface.width=hubSurface.height=mobile?140:258
}
const draw=[orbit,frontal,rotor]
function present(time){
 if(!draw[mode](time,canvas.width))return false
 if(!drawn){
  drawn=true
  canvas.classList.add('live');photo.classList.add('replaced')
 }
 return true
}
function tick(now){
 tickId=0
 if(mode<0||!canPlay()||returning)return
 const dt=Math.min(.065,(now-frameTime)/1000)
 if(dt>=(mobile?1/46:1/75)){
  frameTime=now
  if(present(clock+dt))clock+=dt
  else if([...sheets.entries()].some(([name,s])=>s.failed&&match[mode].test(name))){
   leave();return
  }
 }
 tickId=requestAnimationFrame(tick)
}
// The hub, perforations and logo have different periods. Match the nearest spoke
// orientation first, then composite the registered exit still in the same film gate.
function depart(gap){
 const u=lock(gap/edge)
 if(mode===2){
  // Keep the disc turning until the moving scroll shot has fully taken over.
  const now=performance.now()
  const next=clock+Math.min(.065,(now-lastDepart)/1000)
  if(rotor(next,canvas.width))clock=next
  lastDepart=now
 }else{
  const period=mode===0?11.2:16.8
  const aligned=Math.round(clock/period)*period
  draw[mode](mix(clock,aligned,smooth(u)),canvas.width)
 }
 const opacity=smooth((u-(mode===2?.14:.68))/(mode===2?.86:.32))
 if(!opacity)return
 const base=ready.get(stops[mode])
 const img=mode===0?base?.querySelector('img'):base
 if(!img?.naturalWidth)return
 const [x,y,w,h]=frames[stops[mode]]
 const crop=mode===2?.68:.88,offset=(1-crop)*.5,dim=canvas.width/crop
 ctx.save()
 ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=opacity
 ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.globalCompositeOperation='lighter'
 ctx.drawImage(img,(x-offset)*dim,(y-offset)*dim,w*dim,h*dim)
 ctx.restore()
}
function sync(){
 if(!allowed()||skipStory){prepared=-1;leave();prune();return}
 const delta=position-previous
 previous=position
 if(destination===-1&&delta&&Math.abs(position-active)>.015){
  prepare(delta>0?Math.ceil(position):Math.floor(position))
 }
 const gap=Math.abs(position-active)
 if(mode!==-1&&(mode!==active||gap>edge+.0001))leave()
 if(active===3&&gap<.01&&prepared!==3){prepared=3;prune()}
 if(!canPlay()){halt();return}
 if(active>=3||gap>edge+.0001)return
 const outgoing=destination!==-1?destination!==active:gap>.001&&delta*(position-active)>0
 if(outgoing){
  if(mode===active&&drawn){
   if(!returning)lastDepart=performance.now()
   returning=true;halt()
   depart(gap)
  }
  return
 }
 if(prepared!==active)prepare(active)
 if(mode!==active)enter(active)
 if(returning){returning=false;clock=0;drawn=false}
 if(tickId)return
 frameTime=performance.now()
 if(!drawn&&!present(clock))return
 tickId=requestAnimationFrame(tick)
}
window.wheelMotion={sync,toward,phase}
function preferences(){
 root.classList.toggle('motionOff',!allowed()||paused)
 toggle.hidden=!allowed()
 toggle.setAttribute('aria-pressed',String(paused))
 toggle.setAttribute('aria-label',paused?'Продолжить анимацию':'Приостановить анимацию')
 toggle.title=toggle.getAttribute('aria-label')
 sync()
}
toggle.onclick=()=>{paused=!paused;preferences();refresh()}

addEventListener('resize',sync,{passive:true})

const stateWatch=new MutationObserver(()=>{sync();refresh()})
for(const el of [...$$('dialog'),header,$('#contactToggle')])
 stateWatch.observe(el,{attributes:true,attributeFilter:['open','class','aria-expanded']})
document.addEventListener('visibilitychange',()=>{sync();refresh()})
reduce.addEventListener('change',()=>{preferences();refresh()})

// Product demonstrations are one-shot previews. Leave a configuration alone once touched.
const visual=$('#visual'),demo=$('.demo'),closing=$('.final')
const demosSeen=new Set()
let visualIn=false,closeIn=false,preview=null
function setSeam(value){
 const car=$('#car')
 car.style.setProperty('--split',value+'%')
 car.style.setProperty('--handle','clamp(23px, '+value+'%, calc(100% - 23px))')
}
function quantityFrame(n){
 $('#range').value=n;$('#range').setAttribute('aria-valuetext',pallets(n))
 $('#count').textContent=pallets(n)
 $('#vacant').textContent='Свободно '+units(33-n,'место','места','мест')
 $('#minus').disabled=n===0;$('#plus').disabled=n===33
}
function cancelPreview(manual=false){
 if(manual)demosSeen.add(area)
 if(!preview)return
 const {index,id}=preview
 cancelAnimationFrame(id)
 preview=null;demo.classList.remove('previewing')
 if(index===0)setSeam(film.value)
 if(index===1&&area===1){
  if(manual&&loaded>=0)state[1][0]=loaded
  update()
 }
}
function previewArea(){
 if(preview||area===2||demosSeen.has(area)||!canPlay()||!visualIn)return
 const index=area
 const session={index,id:0}
 preview=session
 demosSeen.add(area)
 const start=performance.now(),end=state[1][0]
 let last=-1
 if(index===1){
  cargoJob++
  $('.statusLabel').textContent='Демонстрация загрузки'
  $('#requestText').textContent='Полуприцеп заполняется по одному месту. Измените количество палет, чтобы собрать свой запрос.'
  demo.classList.add('previewing')
 }
 function run(now){
  if(preview!==session||index!==area||!canPlay()||!visualIn){cancelPreview();return}
  const time=(now-start)/1000
  if(index===0){
   const v=+film.value
   setSeam(time<1?mix(v,15,smooth(time)):time<2.65?mix(15,85,smooth((time-1)/1.65)):mix(85,v,smooth((time-2.65)/1.25)))
   if(time>=3.90){cancelPreview();return}
  }else{
   // Decode one step ahead, never present a count without the corresponding frame.
   const n=Math.min(end,Math.floor(Math.max(0,time-.28)/.102))
   if(n!==last){
    const frame=fetchCargo(n)
    if(frame.ok){
     showCargo(n,frame.image);quantityFrame(n);last=n
     if(n<end)fetchCargo(n+1)
    }
   }
   if(last===end||time>3.2){cancelPreview();return}
  }
  session.id=requestAnimationFrame(run)
 }
 session.id=requestAnimationFrame(run)
}
function refresh(){
 const enabled=canPlay()
 visual.classList.toggle('inView',enabled&&visualIn)
 closing.classList.toggle('inView',enabled&&closeIn)
 if(!enabled||!visualIn)cancelPreview()
 else previewArea()
}
for(const ev of ['pointerdown','keydown','click'])demo.addEventListener(ev,e=>cancelPreview(!e.target.closest('#inspect')),true)
demo.addEventListener('input',event=>{
 const field=event.target,value=field.value
 cancelPreview(true)
 field.value=value
},true)
$('#like').addEventListener('click',()=>cancelPreview(true),true)
new MutationObserver(()=>{cancelPreview();refresh()}).observe(demo,{attributes:true,attributeFilter:['data-industry']})
const watch=new IntersectionObserver(entries=>{
 for(const e of entries){
  const show=e.isIntersecting&&e.intersectionRatio>.2
  if(e.target===visual)visualIn=show
  if(e.target===closing)closeIn=show
 }
 refresh()
},{threshold:[0,.21,.5]})
watch.observe(visual);watch.observe(closing)
const rows=$$('.process>div')
const track=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  const row=entry.target
  row.classList.add('traced');track.unobserve(row)
 }
},{rootMargin:'0px 0px -7% 0px',threshold:.15})
rows.forEach(row=>track.observe(row))
preferences()
window.addEventListener('meridiam-rest',()=>{destination=-1;sync()})
})()
