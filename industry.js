// In-frame inspection preserves the slider, current attachment and the order.
;(()=>{
 const view=$('#visual'),inspect=$('#inspect'),rig=$('.cameraRig')
 inspect.onclick=()=>{
  const detail=view.classList.toggle('detail')
  inspect.setAttribute('aria-pressed',String(detail))
  inspect.querySelector('span').textContent=detail?'Общий план':'Крупнее'
 }
 const canvas=$('#particles'),ctx=canvas.getContext('2d')
 if(!ctx)return
 ctx.scale(2,2)
 const random=Math.random
 const particles=Array.from({length:42},(_,i)=>({
  x:random(),y:random(),r:random(),phase:random(),tone:Math.floor(random()*4),v:random()
 }))
 const cloud=document.createElement('canvas');cloud.width=cloud.height=96
 const brush=cloud.getContext('2d'),g=brush.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,'#cad5db');g.addColorStop(.4,'#b5c0ca90');g.addColorStop(1,'#96a1b200')
 brush.fillStyle=g;brush.fillRect(0,0,96,96)
 function dust(t,sweep){
  for(const p of particles){
   const a=(t*(.35+.53*p.v)+p.phase)%1
   const x=sweep?315+132*p.x+74*a:444+26*p.x+25*a
   const y=sweep?254-(x-310)*.099+6*p.y-a*(12+32*p.r):256+6*p.y-13*a
   const size=(sweep?22:9)*(1+1.5*a)*(.6+p.r)
   ctx.globalAlpha=Math.sin(Math.PI*a)*(sweep?.22:.13)
   ctx.drawImage(cloud,x-size,y-size*.52,size*2,size)
   ctx.fillStyle='#fff';ctx.fillRect(x-11,y-6,p.r+1,.9)
  }
 }
 // A static exposure has suspended chips under the lip. When the scene is live,
 // extend its own dust behind a stream of independently tumbling solid chips.
 const bed=document.createElement('canvas')
 bed.width=434;bed.height=316;bed.className='dustBed';bed.hidden=true
 canvas.before(bed)
 const air=bed.getContext('2d')
 function backplate(source){
  if(source.naturalWidth!==1672||!air)return
  air.clearRect(0,0,434,316)
  air.drawImage(source,1247,747,201,75,176,69,201,75)
  const blend=air.createLinearGradient(0,118,0,143)
  blend.addColorStop(0,'#fff');blend.addColorStop(1,'#fff0')
  air.globalCompositeOperation='destination-in'
  air.fillStyle=blend;air.fillRect(0,0,434,316)
  air.globalCompositeOperation='destination-over'
  air.drawImage(source,1244,742,201,136,176,117,201,136)
  air.globalCompositeOperation='destination-in'
  const g=air.createLinearGradient(0,75,0,249)
  for(const [p,a] of [[0,0],[.08,1],[.84,1],[.95,.8],[1,0]])g.addColorStop(p,'rgba(0,0,0,'+a+')')
  air.fillStyle=g;air.fillRect(0,0,434,316)
  const h=air.createLinearGradient(176,0,377,0)
  for(const [p,a] of [[0,0],[.3,1],[.78,1],[1,0]])h.addColorStop(p,'rgba(0,0,0,'+a+')')
  air.fillStyle=h;air.fillRect(0,0,434,316)
  air.globalCompositeOperation='source-over'
  const haze=air.createRadialGradient(320,150,0,320,150,108)
  haze.addColorStop(0,'#f0e0c447');haze.addColorStop(1,'#f0e0c400')
  air.globalCompositeOperation='source-atop'
  air.fillStyle=haze;air.fillRect(0,0,434,316)
  air.globalCompositeOperation='source-over'
  bed.hidden=false
 }
 const rocks=particles.map(p=>{
  const mesh=[[0,-.1,1],[.15,0,-.85]]
  for(let i=0;i<6;i++){
   const a=Math.PI*i/3,r=.69+random()*.49
   mesh.push([Math.cos(a)*r,Math.sin(a)*r,.54*random()-.28])
  }
  return {...p,mesh}
 })
 function rock(p,a,x,y,r){
  const cx=Math.cos(a),sx=Math.sin(a),cy=Math.cos(a*1.6),sy=Math.sin(a*1.6)
  const v=p.mesh.map(([i,j,k])=>{
   const z=j*sx+k*cx
   return [i*cy+z*sy,j*cx-k*sx,-i*sy+z*cy]
  })
  for(let i=0;i<6;i++)for(let k=0;k<2;k++){
   const u=v[k],w=v[2+(i+k)%6],t=v[2+(i+1-k)%6]
   const l=w[0]-u[0],m=w[1]-u[1],n=w[2]-u[2],b=t[0]-u[0],c=t[1]-u[1],d=t[2]-u[2]
   const nz=l*c-m*b
   if(nz<=0)continue
   const nx=m*d-c*n,ny=b*n-l*d
   const light=Math.max(0,(.7*nx-.68*ny+.17*nz)/Math.hypot(nx,ny,nz))
   const f=Math.round(24+p.tone*6+light*88)
   ctx.fillStyle=ctx.strokeStyle='rgb('+f+','+(f+5)+','+(f+12)+')'
   ctx.beginPath();ctx.moveTo(x+u[0]*r,y+u[1]*r)
   ctx.lineTo(x+w[0]*r,y+w[1]*r);ctx.lineTo(x+t[0]*r,y+t[1]*r)
   ctx.closePath();ctx.fill();ctx.stroke()
  }
 }
 function gravel(t){
  ctx.lineWidth=.24
  dust(t,false)
  for(const p of rocks){
   // Time in seconds, distances at the focal plane in pixels per metre.
   const a=(t+p.phase*.82)%.82
   const g=9.81*75,impact=.368,bounce=a-impact
   const x=440+21*p.x+(2+33*p.y)*a
   const y=207+(a<impact?4*a+g*a*a*.5:51.3+Math.min(0,-77*bounce+g*bounce*bounce*.5))
   const radius=.69+3.35*p.r**3
   ctx.globalAlpha=Math.min(1,a*23,Math.max(0,(.65-a)*12))
   if(ctx.globalAlpha===0)continue
   rock(p,p.phase*8+a*(4+7*p.v),x,y+p.y*3,radius)
  }
  ctx.globalAlpha=1
 }
 function wrap(t){
  const a=(1-Math.cos(t*1.16))*.5,x=286+a*204
  const gloss=ctx.createLinearGradient(x-19,0,x+21,0)
  gloss.addColorStop(0,'#d9edff00');gloss.addColorStop(.5,'#f0fbffdc');gloss.addColorStop(1,'#d9edff00')
  ctx.globalAlpha=.7;ctx.strokeStyle=gloss
  for(const p of particles){
   const y=132+60*p.x
   ctx.lineWidth=.25+.6*p.y
   ctx.beginPath();ctx.moveTo(315,y);ctx.lineTo(407,y-11*p.v);ctx.lineTo(462,y-7*p.v);ctx.stroke()
  }
 }
 let id=0,elapsed=0,last=0
 function animate(now){
  id=0
  if(!playing())return
  if(now-last>=32){
   elapsed+=Math.min(50,now-last)/1000;last=now
   ctx.clearRect(0,0,500,281);ctx.globalAlpha=1
   if(rig.dataset.tool==='loader')gravel(elapsed)
   if(rig.dataset.tool==='broom')dust(elapsed,true)
   if(rig.dataset.tool==='fork')wrap(elapsed)
  }
  id=requestAnimationFrame(animate)
 }
 const playing=()=>!$('#loader').hidden&&view.classList.contains('inView')&&!!rig.dataset.tool&&!document.hidden
 const sync=()=>{
  if(id)cancelAnimationFrame(id)
  id=0;ctx.clearRect(0,0,500,281)
  bed.hidden=true
  if(playing()&&rig.dataset.tool==='loader')backplate(rig.querySelector('.machine'))
  if(playing()){last=performance.now()-35;animate(performance.now())}
 }
 const observer=new MutationObserver(sync)
 for(const target of [rig,$('#loader'),view])observer.observe(target,{attributes:true,attributeFilter:['hidden','class','data-tool']})
 document.addEventListener('visibilitychange',sync)
 sync()
})()