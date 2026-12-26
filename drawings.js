// The three elevations share the same drawing datum (y = 160). Only one runs at a time.
;(()=>{
 const frame=document.querySelector('.schematic')
 const find=selector=>frame.querySelector(selector)
 const shapes=['#coupe','#semi','#dig'].map(find)
 const lane=find('#runningLane'),shine=find('#penLight'),pause=find('.draftPause')
 const TAU=2*Math.PI, rad=TAU/360
 const fixed=n=>+n.toFixed(3)
 const set=(el,key,value)=>el.setAttribute(key,value)
 const transform=(el,value)=>set(el,'transform',value)
 const move=(x,y)=>'translate('+fixed(x)+' '+fixed(y)+')'
 const spin=a=>'rotate('+fixed(a)+')'
 const alpha=(el,n)=>set(el,'opacity',fixed(n))
 const bound=t=>Math.max(0,Math.min(1,t))
 const ease=t=>(t=bound(t),t*t*(3-2*t))
 const fade=(t,at,d)=>ease((t-at)/d)
 const groups=shapes.map(el=>Array.from(el.querySelectorAll('.tracer'),use=>{
  const path=find(use.getAttribute('href'))
  // A second hairline traces the complete silhouette over a visible underdrawing.
  const copy=path.cloneNode(false)
  copy.removeAttribute('id');set(copy,'class','tracer');set(copy,'pathLength',1)
  set(copy,'stroke-dasharray','1 1')
  use.replaceWith(copy)
  return {path,copy}
 }))
 const wheels=shapes.slice(0,2).map(g=>Array.from(g.querySelectorAll('.rim')))
 const coach=find('#coach'),lamp=find('#carBeam'),tractor=find('#tractor')
 const pallets=Array.from(find('#tractor').querySelectorAll('use[href="#boxStack"]'))
 function road(index,travel,radius){
  // No wheel slip: wheel angle and roadway displacement are coupled.
  transform(lane,move(-travel%98,0))
  const angle=spin((travel/radius/rad)%360)
  for(const wheel of wheels[index])transform(wheel,angle)
 }
 function drive(t){
  const travel=69*t+9*Math.sin(t*1.35)
  road(0,travel,32)
  const heave=.88*Math.sin(3.1*t)+.42*Math.sin(5.72*t)
  transform(coach,move(0,heave)+' rotate('+fixed(.21*Math.sin(2.24*t+.8))+' 260 125)')
  alpha(lamp,.65+.35*Math.sin(2.34*t))
 }
 // Integral of a smooth ramp. A parked truck has zero speed during transfer.
 function ramp(t,start,duration){
  const u=bound((t-start)/duration)
  return duration*u*u*u*(1-u*.5)+Math.max(t-start-duration,0)
 }
 function haul(t){
  const time=t%12,cycles=Math.floor(t/12)
  const at=x=>ramp(time,x,1.1)
  const distance=time-at(0)+at(4.3)-at(7.3)+at(10.90)
  const velocity=1-fade(time,0,1.1)+fade(time,4.3,1.1)-fade(time,7.3,1.1)+fade(time,10.90,1.1)
  road(1,-45*(distance+cycles*4.1),23)
  transform(tractor,move(0,velocity*.59*Math.sin(t*3.3)))
  for(let i=0;i<6;i++){
   const incoming=fade(time,1.24+i*.39,.66)
   const outgoing=fade(time,8.45+(5-i)*.365,.61)
   const weight=incoming-outgoing
   transform(pallets[i],move(42*(1-weight),-8*(1-weight)))
   alpha(pallets[i],ease(weight*1.5))
  }
 }
 // Pivot coordinates are in the rest pose. Child rotations are absolute to the ground.
 const turn=([x,y],angle,[ox,oy])=>{
  const c=Math.cos(angle*rad),s=Math.sin(angle*rad)
  return [ox+x*c-y*s,oy+x*s+y*c]
 }
 function place(el,xy,angle,x,y){transform(el,move(...xy)+' '+spin(angle)+' '+move(-x,-y))}
 const cut=find('#cabCut'),boom=find('#boom'),arm=find('#stick'),bucket=find('#bucket'),knuckle=find('#knuckle')
 const joints=Array.from(find('#pins').children),earth=find('#earth'),load=find('#dirt')
 const chips=Array.from({length:17},(_,i)=>{
  const p=document.createElementNS('http://www.w3.org/2000/svg','path')
  set(p,'d','M-2-1 1-2 2 1 0 2-2 1Z')
  set(p,'fill',i%3===0?'#d1ebff':'#76acdf');earth.append(p);return p
 })
 function cylinder(name,length){
  const el=find(name)
  set(el.children[1],'d','M0 0H'+length)
  set(el.children[2],'d','M0 0H'+length)
  return ([x,y],[u,v])=>{
   transform(el,move(x,y)+' '+spin(Math.atan2(v-y,u-x)/rad))
   set(el.children[0],'d','M0 0H'+fixed(Math.hypot(u-x,v-y)))
  }
 }
 const lift=cylinder('#mainRam',51),reach=cylinder('#armRam',56),curl=cylinder('#bucketRam',39)
 // Two rigid links meet at the outward intersection of two circles.
 function joint([x,y],[u,v],a,b){
  const dx=u-x,dy=v-y,d=Math.hypot(dx,dy)
  const along=(a*a-b*b+d*d)/(2*d),cross=Math.sqrt(Math.max(0,a*a-along*along))
  return [x+dx*along/d-dy*cross/d,y+dy*along/d+dx*cross/d]
 }
 // seconds, boom, stick and bucket angles. Shape-preserving tangents avoid overshoot.
 const poses=[[0,5,8,37],[1.44,-.54,0,29],[2.18,2.49,-9,6],[3.04,7.68,-21,-21],[3.76,11.7,-32,-44],[4.38,13.5,-30,-60],[5.95,14,5,-54],[6.95,11.8,10,50],[7.55,10.9,11,53],[8.9,5,8,37]]
 const period=poses.at(-1)[0]
 function slope(i,k){
  const a=poses[i?i-1:poses.length-2],p=poses[i],b=poses[i+1]||poses[1]
  const v=(p[k]-a[k])/(p[0]-a[0]+(i?0:period))
  const w=(b[k]-p[k])/(b[0]-p[0]+(i===poses.length-1?period:0))
  return v*w>0?2*v*w/(v+w):0
 }
 function angles(t){
  const i=poses.findIndex(p=>p[0]>t)-1,a=poses[i],b=poses[i+1],d=b[0]-a[0],u=(t-a[0])/d
  return [1,2,3].map(k=>a[k]+(b[k]-a[k])*ease(u)+d*u*(1-u)*((1-u)*slope(i,k)-u*slope(i+1,k)))
 }
 const release=chips.map((_,i)=>{
  const [u,v,w]=angles(6.34+i*.037)
  return turn([23,28],w,turn([-76,51],v,turn([-187,-45],u,[357,115])))
 })
 function dig(t){
  const phase=t%period,[a,b,c]=angles(phase)
  const origin=[357,115],elbow=turn([-187,-45],a,origin),wrist=turn([-76,51],b,elbow)
  place(boom,origin,a,357,115);place(arm,elbow,b,170,70);place(bucket,wrist,c,94,121)
  // Cancel the boom rotation in the occlusion mask. The cab stays stationary.
  transform(cut,'rotate('+fixed(-a)+' 357 115)')
  const base=[310,116],pad=turn([-101,-57],a,origin)
  const top=turn([-85,-78],a,origin),end=turn([21,-10],b,elbow)
  const hinge=turn([20,-14],b,wrist),lug=turn([-15,-5],c,wrist)
  const link=joint(hinge,lug,28,19),tail=turn([-24,4],b,elbow)
  lift(base,pad);reach(top,end);curl(tail,link)
  set(knuckle,'d','M'+hinge.map(fixed)+'L'+link.map(fixed)+' '+lug.map(fixed))
  ;[origin,elbow,wrist,base,pad,top,end,hinge,lug,link,tail].forEach((v,i)=>transform(joints[i],move(...v)))
  alpha(load,fade(phase,1.86,1.15)-fade(phase,6.35,.6))
  // Start each chip at the actual lip position at its release time, then let it fall.
  chips.forEach((p,i)=>{
   const start=6.34+i*.037,flight=phase-start
   if(flight<0||flight>.8){if(!p.hasAttribute('display'))set(p,'display','none');return}
   const lip=release[i]
   const height=lip[1]+flight*(18+i%4*4)+231*flight*flight
   if(height>158){set(p,'display','none');return}
   p.removeAttribute('display')
   transform(p,move(lip[0]+flight*((i%6-3)*14-8),height)+' '+spin(i*23+flight*240)+' scale('+(.5+i%5*.19)+')')
   alpha(p,fade(flight,0,.08)*bound((159-height)/8))
  })
 }
 const runs=[drive,haul,dig]
 let active=-1,seconds=0,last=0,request=0,inside=false,paused=false
 function paint(still=false){
  const t=still?[0,4.43,0][active]:seconds
  runs[active](t)
  lane.style.display=active===2?'none':''
  const rampTime=(t+.17)%5.6,light=still?-80:-80+Math.min(1,rampTime/2.42)*690
  set(shine,'gradientTransform',move(light,0))
  if(still||t<1||last===0){
   const amount=still?1:ease(t/.78)
   for(const {path,copy} of groups[active]){
    set(path,'stroke-opacity',fixed(.45+.55*amount))
    set(copy,'stroke-dashoffset',fixed(1-amount))
    alpha(copy,still?0:1-fade(t,.52,.4))
   }
  }
 }
 function tick(now){
  request=0
  if(!last||now-last>=1000/60-1){
   if(last)seconds+=Math.min(.075,(now-last)/1000)
   paint();last=now
  }
  request=requestAnimationFrame(tick)
 }
 const off=()=>document.documentElement.classList.contains('motionOff')
 function sync(){
  const next=+frame.dataset.sector
  if(active!==next){
   active=next;seconds=last=0
   paint(paused||off())
  }
  pause.hidden=off()
  const live=inside&&!paused&&!off()&&!document.hidden&&!blocked()
  if(!live){
   cancelAnimationFrame(request);request=last=0
   if(off())paint(true)
  }else if(!request){
   paint()
   last=performance.now()
   request=requestAnimationFrame(tick)
  }
 }
 pause.onclick=()=>{
  paused=!paused
  set(pause,'aria-pressed',String(paused))
  set(pause,'aria-label',paused?'Продолжить движение чертежа':'Приостановить движение чертежа')
  sync()
 }
 const observer=new MutationObserver(sync)
 for(const el of [frame,document.documentElement,document.querySelector('header'),document.querySelector('#contactToggle'),...document.querySelectorAll('dialog')]){
  if(el)observer.observe(el,{attributes:true,attributeFilter:['data-sector','class','open','aria-expanded']})
 }
 document.addEventListener('visibilitychange',sync)
 new IntersectionObserver(events=>{
  const event=events.at(-1)
  inside=event.isIntersecting&&event.intersectionRatio>0
  sync()
 },{threshold:[0,.01,.25]}).observe(frame)
 sync()
})()
