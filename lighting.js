// Align SVG source coordinates with the actual object-fit crop, not the viewport.
const heroImage=document.querySelector('.hero-scene img');
const heroOverlay=document.querySelector('.vehicle-overlay');
function alignVehicleOverlay(){
 if(!heroImage.naturalWidth)return;
 const style=getComputedStyle(heroImage);
 const rect={width:parseFloat(style.width),height:parseFloat(style.height)};
 const fit=style.objectFit==='contain'?Math.min:Math.max;
 const scale=fit(rect.width/1672,rect.height/941),width=1672*scale,height=941*scale;
 const [x,y]=style.objectPosition.split(' ').map(parseFloat);
 Object.assign(heroOverlay.style,{width:width+'px',height:height+'px',left:((rect.width-width)*x/100)+'px',top:((rect.height-height)*y/100)+'px'});
 heroOverlay.dataset.ready='true';
}
heroImage.addEventListener('load',alignVehicleOverlay);new ResizeObserver(alignVehicleOverlay).observe(heroImage);
const heroScene=document.querySelector('.hero-scene');
const reducedLightMotion=matchMedia('(prefers-reduced-motion: reduce)');
function setLightFocus(preview){
 const active=preview || '';
 heroScene.dataset.spot=active;
}
function finishLighting(){
 heroScene.dataset.stage='ready';
 visibilityObserver?.disconnect();
}
function startLighting(){
 if(heroScene.dataset.stage!=='waiting'||!heroOverlay.dataset.ready||!inView||document.hidden)return;
 heroScene.dataset.stage='intro';
}
let inView=false;
const visibilityObserver=new IntersectionObserver(([entry])=>{
 inView=entry.isIntersecting;
 if(inView)startLighting();
 else if(heroScene.dataset.stage==='intro')finishLighting();
});
heroImage.addEventListener('animationend',event=>{
 if(event.animationName==='hall-on')finishLighting();
});
heroImage.addEventListener('load',startLighting);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&heroScene.dataset.stage==='intro')finishLighting();
 else startLighting();
});
reducedLightMotion.addEventListener('change',finishLighting);
alignVehicleOverlay();
if(reducedLightMotion.matches)finishLighting();
else visibilityObserver.observe(heroScene);

document.querySelectorAll('[data-vehicle]').forEach(el=>{
 const choice=el.dataset.vehicle
 el.onpointerenter=()=>setLightFocus(choice)
 el.onpointerleave=()=>setLightFocus('')
 el.onfocus=()=>{finishLighting();setLightFocus(choice)}
 el.onblur=()=>setLightFocus('')
 el.onclick=e=>{
  e.preventDefault(); finishLighting();setLightFocus(choice)
  heroScene.dataset.chosen=choice
  const main={cars:'wrap',trucks:'pallets',equipment:'loader'}[choice]; if(location.hash==='#'+main)window.dispatchEvent(new Event('hallselect'));else location.hash=main
  setTimeout(()=>{setLightFocus('');delete heroScene.dataset.chosen},750)
 }
 if(el.tagName==='path')el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.onclick(e)}}
})
