'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const stage=$('#stage'),story=$('#journey'),header=$('header'),photo=$('#photo'),parts=$('#parts')
const captions=$$('.copy'),tabs=$$('.steps button'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const compact=matchMedia('(max-aspect-ratio:1/1)'),limited=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'')
const stops=[31,1,143,180],ready=new Map([[31,photo.firstChild]]),pending=new Map()
const pack=window.wheelImages||{}
const lock=n=>Math.min(1,Math.max(0,n)),smooth=n=>(n=lock(n),n*n*(3-2*n)),mix=(a,b,k)=>a+(b-a)*k
let active=0,visible=31,position=0,w,h,stride,poses,raf=0,job=0,busy=false,rest=0,lastWheel=-Infinity,goal=31
const mobile=matchMedia('(max-width:760px)').matches
const ids=Object.keys(frames).map(Number).filter(n=>!mobile||n>=90||n===1||n===31||!(n%2))
const failures=new Map(),maxFrames=mobile?30:54
let direction=0,queue=[],skipStory=false
function showClosest(){
 let n=visible
 for(const k of ready.keys())if(Math.abs(k-goal)<Math.abs(n-goal))n=k
 if(n===visible)return
 const img=ready.get(n),[x,y,size]=frames[n]
 const target=n===31?img.querySelector('img'):img
 target.style.cssText='left:'+100*x+'%;top:'+100*y+'%;width:'+100*size+'%'
 photo.replaceChildren(img);visible=n
}
function pump(){
 while(queue.length&&pending.size<(mobile?4:6)){
  const n=queue.shift()
  if(ready.has(n)||pending.has(n)||Date.now()<(failures.get(n)||0))continue
  const image=new Image()
  image.fetchPriority=stops.includes(n)?'high':'auto'
  pending.set(n,image);image.alt='';image.decoding='async'
  image.src=pack[n]||(mobile?'small/':'wheel/')+n+'.webp'
  image.decode().then(()=>{
   ready.set(n,image)
   if(!skipStory)showClosest()
   if(ready.size>maxFrames){
    let far=-1,dist=-1
    for(const k of ready.keys())if(k!==visible&&!stops.includes(k)&&Math.abs(k-goal)>dist){far=k;dist=Math.abs(k-goal)}
    ready.delete(far)
   }
  }).catch(()=>{
   failures.set(n,Date.now()+1600)
   if(n===goal&&stops.includes(n))setTimeout(()=>{if(goal===n&&!ready.has(n))retryStill(n)},1700)
  }).finally(()=>{pending.delete(n);pump()})
 }
}
const retries=new Set()
function retryStill(n){if(!retries.has(n)){retries.add(n);queue.unshift(n);pump()}}
function planFrames(){
 queue=[goal]
 if(!reduce.matches&&!limited&&!skipStory&&direction&&!(direction<0&&goal===1)){
  const index=ids.indexOf(goal)
  for(let i=1;i<=(mobile?8:13);i++){
   const n=ids[index+i*direction]
   if(!n)break
   queue.push(n)
  }
 }
 pump()
}
function frame(n){
 if(n===goal)return
 direction=Math.sign(n-goal);goal=n
 if(skipStory){showClosest();return}
 showClosest();planFrames()
}
function warm(){
 if(!limited&&!reduce.matches){queue.push(1,143,180);pump()}
}
const navLinks=$$('header nav a'),navTargets=Array.from(navLinks,link=>$(link.hash))
let currentSection=-1
function navigation(){
 const y=scrollY+header.offsetHeight+30
 const index=navTargets.reduce((index,item,i)=>y>=item.offsetTop?i:index,0)
 if(index===currentSection)return
 currentSection=index
 navLinks.forEach((link,i)=>i===index?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'))
}
function measure(){
 w=stage.clientWidth;h=stage.clientHeight;stride=(story.offsetHeight-h)/3
 const m=compact.matches,short=h<721,tiny=h<=615
 poses=m?[[.512,tiny?.68:short?.659:.65,Math.min(w*1.075,h*(tiny?.45:short?.493:.527))],[.5,.664,Math.min(w*.98,h*(short?.457:.51))],[.5,.68,Math.min(w*1.2,h*(short?.535:.59))],[.5,.395,Math.min(w*1.09,h*.86)]]:
 [[.725,.51,Math.min(w*.57,h*.908)],[.272,.51,Math.min(w*.55,h*.855)],[.724,.512,Math.min(w*.686,h*1.08)],[.5,.466,Math.min(w*.96,h*(h<500?.88:1.02))]]
 paint()
}
function paint(){
 navigation()
 header.classList.toggle('opaque',scrollY>stride*3+5)
 const progress=Math.min(3,Math.max(0,scrollY/stride||0))
 position=reduce.matches?Math.round(progress):progress
 const a=Math.min(2,Math.floor(position)),k=position-a,idx=Math.round(position)
 stage.style.setProperty('--flash',reduce.matches?0:Math.sin(Math.PI*k)*.68)
 stage.style.setProperty('--beam',(-62+124*k)+'%')
 tabs.forEach((b,i)=>b.style.setProperty('--fill',100*lock(position-i+1)+'%'))
 const blend=a===1?smooth((k-.08)/.52):smooth(k)
 const [cx,cy,size]=poses[a].map((v,i)=>mix(v,poses[a+1][i],blend))
 stage.style.setProperty('--cx',cx*w+'px');stage.style.setProperty('--cy',cy*h+'px');stage.style.setProperty('--s',size+'px')
 // The camera keeps moving while the final turn blends into the live layers.
 const u=window.wheelMotion?.phase(a,k)??k
 let n=a===0?31-30*u:a===1? (u<.62?1+90*u/.62:91+52*(u-.62)/.38) :143+37*u
 n=Math.round(n);if(n>91&&n<101)n=n<96?91:101
 if(n===102||n===103)n=104
 if(n===105)n=106
 if(limited||skipStory)n=stops[idx]
 if(mobile&&n>1&&n<90&&n!==31&&n%2)n--
 frame(n)
 const contact=1-smooth((position-1.68)/.15)
 $('#shadow').style.opacity=contact
 $('.ground').style.opacity=.25+.75*contact
 const showParts=smooth((position-2.84)/.15)
 parts.style.opacity=showParts
 parts.inert=showParts<.92
 captions.forEach((el,i)=>{
  const delta=position-i,alpha=1-smooth((Math.abs(delta)-.08)/.31)
  el.style.opacity=alpha;el.style.translate='0 '+(-delta*32)+'px';el.inert=alpha<.67
 })
 if(idx!==active){
  active=idx;stage.dataset.step=idx
  tabs.forEach((t,i)=>i===idx?t.setAttribute('aria-current','step'):t.removeAttribute('aria-current'))
  $('#num').textContent='0'+(idx+1)
  $('#nextLabel').textContent=['Листайте вниз','К механизму','К деталям','Для бизнеса'][idx]
 }
 window.wheelMotion?.sync()
}
function requestPaint(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})}
function stop(){if(skipStory){skipStory=false;showClosest();direction=0;planFrames()}cancelAnimationFrame(job);busy=false;clearTimeout(rest);window.dispatchEvent(new Event('meridiam-rest'))}
function go(index){
 stop()
 index=Math.min(4,Math.max(0,index))
 const origin=scrollY,target=index===4?story.offsetHeight-header.offsetHeight:index*stride
 const distance=target-origin
 if(reduce.matches||Math.abs(distance)<3){scrollTo(0,target);paint();return}
 const crossing=Math.min(index,position)<1.95&&Math.max(index,position)>1.05
 const ms=index===4?660:Math.min(2200,(crossing?1610:1040)*Math.max(.29,Math.abs(distance/stride))**.65)
 if(index!==4){direction=(position<1||position===1&&distance<0?-1:1)*Math.sign(distance);planFrames()}
 let start=performance.now()
 busy=true
 window.wheelMotion?.toward(index)
 const tick=now=>{
  const k=lock((now-start)/ms)
  scrollTo(0,origin+distance*mix(k,smooth(k),.84));paint()
  if(k<1)job=requestAnimationFrame(tick)
  else {busy=false;stop()}
 }
 job=requestAnimationFrame(tick)
}
function blocked(){return !!$('dialog[open]')||header.classList.contains('open')||$('#contactToggle').getAttribute('aria-expanded')==='true'}
let holding=false,originTouch=null
function settle(){
 clearTimeout(rest)
 if(busy||blocked()||scrollY>3*stride+1||holding||skipStory)return
 rest=setTimeout(()=>{
  if(busy||holding||blocked()||scrollY>3*stride+1)return
  let dest=Math.round(scrollY/stride)
  if(originTouch!==null&&dest===originTouch&&Math.abs(scrollY/stride-dest)>.105)dest+=Math.sign(scrollY/stride-dest)
  originTouch=null
  if(Math.abs(dest*stride-scrollY)>1)go(dest)
 },155)
}
addEventListener('touchstart',()=>{
 holding=true;stop()
 originTouch=scrollY<=3*stride+1&&Math.abs(position-active)<.04?active:null
},{passive:true})
function release(){holding=false;settle()}
addEventListener('touchend',release,{passive:true})
addEventListener('touchcancel',release,{passive:true})
addEventListener('scroll',()=>{if(!busy){if(position===3&&scrollY>=stride*3){navigation();header.classList.toggle('opaque',scrollY>stride*3+5)}else requestPaint()}settle()},{passive:true})
addEventListener('wheel',e=>{
 if(blocked()||e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX)||!e.deltaY)return
 const d=Math.sign(e.deltaY),time=performance.now()
 if(scrollY>3*stride+1||(active===3&&d>0&&!busy&&scrollY>=stride*3-1))return
 if(!scrollY&&d<0&&!busy)return
 e.preventDefault()
 const gap=time-lastWheel;lastWheel=time
 if(busy||(gap<120&&(reduce.matches||Math.abs(e.deltaY)<28)))return
 go(active+d)
},{passive:false})
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&header.classList.contains('open')){menu(false);$('.menu').focus();return}
 if($('#zoom').open&&['ArrowLeft','ArrowRight'].includes(e.key))zoomAt(zoomIndex+(e.key==='ArrowLeft'?-1:1))
 if(blocked()||scrollY>3*stride+1||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,select,textarea,button,a'))return
 const dir=['ArrowDown','PageDown','ArrowRight',' '].includes(e.key)?1:['ArrowUp','ArrowLeft','PageUp'].includes(e.key)?-1:0
 if(dir){e.preventDefault();if(!e.repeat&&!busy)go(active+dir)}
})
function menu(on){
 if(on===header.classList.contains('open'))return
 header.classList.toggle('open',on)
 const toggle=$('.menu')
 toggle.setAttribute('aria-expanded',on)
 toggle.setAttribute('aria-label',on?'Закрыть меню':'Меню')
 toggle.textContent=on?'×':'☰'
 if(on)navLinks[0].focus({preventScroll:true})
}
document.addEventListener('focusin',e=>{
 if(!e.target.closest('header nav,.menu'))menu(false)
})
addEventListener('resize',()=>{if(!$('.menu').offsetWidth)menu(false)})
$('.menu').onclick=()=>menu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)})
function navigate(target){
 stop();menu(false)
 if(target==='#examples')window.syncExample?.()
 setFragment(target)
 const el=$(target);el.tabIndex=-1;el.focus({preventScroll:true})
 const from=scrollY,to=target==='#top'?0:el.getBoundingClientRect().top+scrollY-header.offsetHeight
 const jump=()=>{skipStory=true;scrollTo(0,to);paint();stop()}
 if(reduce.matches||Math.abs(to-from)<2){jump();return}
 if(Math.min(to,from)<3*stride){
  if(document.startViewTransition)document.startViewTransition(jump)
  else {jump();$('main').animate([{opacity:.22},{opacity:1}],{duration:320,easing:'ease-out'})}
 }else scrollTo({top:to,behavior:'smooth'})
}
$$('a[href^="#"]').forEach(link=>link.onclick=e=>{e.preventDefault();navigate(link.hash)})
$$('[data-go]').forEach(el=>el.onclick=()=>go(+el.dataset.go))
$('#next').onclick=()=>go(active+1);$('#back').onclick=()=>go(active-1)
const component=[
 ['Диск','Тормозной диск','Вращается вместе с колесом. Колодки прижимаются к его рабочим поверхностям.',23],
 ['Ступица','Ступица','Соединяет колесо с подвеской. На ступице закреплены колесо и тормозной диск.',49.5],
 ['Колодки','Тормозные колодки','Контактируют с диском при торможении. Со временем фрикционные накладки изнашиваются.',66.9],
 ['Суппорт','Суппорт','Внутри корпуса находятся поршни. Под давлением они прижимают колодки к диску.',85.1]]
let selected=0
function pick(i){
 selected=i;$('#partTitle').textContent=component[i][1];$('#partNote').textContent=component[i][2]
 $$('#hotspots button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
component.forEach(([name,,,x],i)=>{const b=document.createElement('button');b.style.left=x+'%';b.innerHTML='<span>'+name+'</span>';b.onclick=()=>pick(i);$('#hotspots').append(b)})
pick(0)
const macros=[['arch-angle','Колесо на автомобиле'],['centre','Ступица и крепёж'],['tread','Протектор шины'],['lettering','Покрытие суппорта'],['detail','Тормозной механизм'],['rotor','Рабочая поверхность диска'],['pads','Тормозные колодки']]

const viewer=$('.zoomStage'),macro=$('#macro'),magnify=$('#magnify')
let zoomIndex=0,large=false,dx=0,dy=0,drag
function pan(x,y){
 const {clientWidth:w,clientHeight:h}=viewer
 const ratio=Math.min(w/macro.naturalWidth,h/macro.naturalHeight)
 const bound=(a,b)=>Math.sign(a)*Math.min(Math.abs(a),Math.max(0,b/2))
 dx=bound(x,2.3*macro.naturalWidth*ratio-w);dy=bound(y,2.3*macro.naturalHeight*ratio-h)
 macro.style.setProperty('--mx',dx+'px');macro.style.setProperty('--my',dy+'px')
}
function enlarge(on,x=0,y=0){
 large=on;viewer.classList.toggle('large',on)
 macro.style.setProperty('--mag',on?2.3:1)
 magnify.textContent=on?'−':'＋';magnify.setAttribute('aria-pressed',on)
 magnify.setAttribute('aria-label',on?'Уменьшить':'Увеличить')
 if(macro.naturalWidth)pan(x,y)
}
magnify.onclick=()=>enlarge(!large)
viewer.onpointerdown=e=>{
 if(e.target===magnify||!e.isPrimary||e.button)return
 viewer.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,dx,dy}
}
viewer.onpointermove=e=>{
 if(!drag||!e.isPrimary||!large)return
 viewer.classList.add('panning');pan(drag.dx+e.clientX-drag.x,drag.dy+e.clientY-drag.y)
}
viewer.onpointercancel=()=>{viewer.classList.remove('panning');drag=null}
viewer.onpointerup=e=>{
 if(!drag||!e.isPrimary)return
 const x=e.clientX-drag.x,y=e.clientY-drag.y,r=viewer.getBoundingClientRect()
 viewer.onpointercancel()
 if(Math.hypot(x,y)<8){
  if(large)enlarge(false);else enlarge(true,(r.x+r.width/2-e.clientX)*1.3,(r.y+r.height/2-e.clientY)*1.3)
 }else if(!large&&Math.abs(x)>45&&Math.abs(x)>Math.abs(y))zoomAt(zoomIndex-Math.sign(x))
}
function zoomAt(i){
 enlarge(false)
 zoomIndex=(i+macros.length)%macros.length
 const [url,label]=macros[zoomIndex]
 macro.src=asset(url);macro.alt=label;$('#caption').textContent=label+' · '+(zoomIndex+1)+' / '+macros.length
}
$('#partOpen').onclick=()=>{zoomAt([5,1,6,3][selected]);modal('#zoom')}
function asset(key){return window.mediaImages?.[key]||'assets/'+key+'.webp'}
function modal(id){stop();menu(false);$(id).showModal()}
$('[data-zoom]').onclick=()=>{zoomAt(0);modal('#zoom')}
$('#left').onclick=()=>zoomAt(zoomIndex-1);$('#right').onclick=()=>zoomAt(zoomIndex+1)
$$('dialog').forEach(el=>{el.querySelector('.close').onclick=()=>el.close();el.onclick=e=>{const r=el.getBoundingClientRect();if(e.target===el&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))el.close()}})
measure();new ResizeObserver(measure).observe(stage)
reduce.addEventListener('change',()=>{stop();measure();warm()})
const firstPhoto=ready.get(31).querySelector('img')
if(firstPhoto.complete)warm();else firstPhoto.addEventListener('load',warm,{once:true})

const demos=[
 ['Детейлинг','Как изменится покрытие?','Сдвиньте границу по двери и сравните блики. Выберите покрытие и зону оклейки для расчёта.',
 'Сравнение двух покрытий на одной двери. Итоговый оттенок лучше проверить на образце плёнки.',
 'Помочь выбрать плёнку до визита',
 'Покажем ваши покрытия на одной двери при одинаковом освещении. Добавим выбор зон оклейки.',
 'Видит разницу в отражениях и выбирает, что оклеить.',
 'Знает, какие образцы подготовить и для каких зон считать стоимость.'],
 ['Транспортная компания','Сколько места займёт груз?','Меняйте число палет и следите за заполнением кузова. Диспетчер увидит размер партии и способ погрузки.',
 '33 места под палеты 1 200 × 800 мм в один ярус. Размеры, массу, распределение нагрузки и крепление проверяет перевозчик.',
 'Уточнить объём партии до звонка',
 'Настроим схему под ваш автопарк. Для расчёта добавим вопросы о маршруте, массе и габаритах.',
 'Видит, сколько мест займёт партия, и указывает способ погрузки.',
 'Получает число палет и способ погрузки. Может уточнить ограничения для подбора машины.'],
 ['Аренда спецтехники','Что нужно сделать на объекте?','Выберите работу и срок аренды. Сайт покажет оснастку и добавит её в запрос менеджеру.',
 'Пример подбора. Совместимость оборудования, грузоподъёмность и условия на площадке уточняет специалист по аренде.',
 'Подобрать оснастку по виду работ',
 'Свяжем типовые задачи с техникой из вашего парка. Добавим даты аренды и адрес объекта.',
 'Выбирает работу, даже если не знает названия оснастки.',
 'Видит задачу, оснастку и срок. Может проверить совместимость и наличие техники.']
]
const equipment=[['loader','Ковш'],['fork','Палетные вилы'],['broom','Щётка']]
const config=[
 [['Покрытие','Сатин','Глянец'],['Зона оклейки','Весь кузов','Капот и зеркала','Крыша']],
 [null,['Погрузка','Задняя','Боковая','Верхняя']],
 [['Работа','Погрузить щебень','Переместить палеты','Подмести площадку'],['Срок аренды','1 смена','3 смены','7 смен']]
]
const state=[[0,0],[18,0],[0,0]],film=$('#car input'),choices=$('#choices')
let area=0
function units(n,a,b,c){return n+' '+(n>=11&&n<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c)}
const pallets=n=>units(n,'палета','палеты','палет')
const option=(i,k)=>config[i][k][state[i][k]+1].toLowerCase()
function details(i){
 if(i===0)return 'Покрытие — '+option(0,0)+'. Зона оклейки — '+option(0,1)+'.'
 if(i===1)return state[1][0]?'Груз — '+pallets(state[1][0])+'. Погрузка — '+option(1,1)+'.':'Полуприцеп пуст. Укажите количество палет.'
 if(i===2)return 'Нужно '+option(2,0)+'. Оснастка — '+equipment[state[2][0]][1].toLowerCase()+'. Срок — '+option(2,1)+'.'
 if(i===3)return 'Выбранная деталь — '+component[selected][1].toLowerCase()+'.'
 return ''
}
const freight=$('#cargo'),freightNote=$('#cargoStatus')
let loaded=-1,cargoJob=0
function cargoPath(n){return window.cargoImages?.[n]||'cargo/'+n+'.webp'}
// Fetch the requested state first. Intermediate views must never delay it on a slow connection.
const cargoCache=new Map()
function fetchCargo(n){
 if(!cargoCache.has(n)){
  const image=new Image();image.src=cargoPath(n)
  const entry={image,ok:false}
  entry.wait=image.decode().then(()=>entry.ok=true,()=>{cargoCache.delete(n);return false})
  cargoCache.set(n,entry)
  if(cargoCache.size>(innerWidth<=760?5:9))cargoCache.delete(cargoCache.keys().next().value)
 }
 return cargoCache.get(n)
}
function showCargo(i,img){
 freight.src=img.src;freight.hidden=false
 freight.alt='Полуприцеп. Занято '+i+' из 33 мест'
 $('#truck').style.setProperty('--pivot',Math.min(100,Math.max(0,19+i*2.61))+'% '+Math.max(12,81-i*2.19)+'%')
 $('#capacity').textContent=i+' / 33';loaded=i
}
async function drawCargo(n){
 const job=++cargoJob
 freightNote.textContent=''
 if(n===loaded)return
 if(!freight.style.backgroundImage){
  const base=fetchCargo(0)
  if(!await base.wait){freightNote.textContent='Не удалось загрузить площадку';return}
  if(job!==cargoJob||area!==1)return
  freight.style.backgroundImage='url("'+base.image.src+'")'
 }
 const start=performance.now(),target=fetchCargo(n),origin=loaded
 const gap=Math.abs(n-origin),sign=Math.sign(n-origin)
 if(!limited&&!reduce.matches&&origin>=0&&gap>1){
  const steps=Math.min(gap,10),duration=Math.min(395,32*gap)
  for(let i=1;i<steps;i++){
   if(job!==cargoJob||area!==1)return
   const j=origin+sign*Math.round(gap*i/steps)
   const next=fetchCargo(j)
   await new Promise(resolve=>setTimeout(resolve,Math.max(0,start+duration*i/steps-performance.now())))
   if(job!==cargoJob||area!==1)return
   if(next.ok)showCargo(j,next.image)
   else if(i>=2)break
  }
 }
 const ok=await target.wait
 if(job!==cargoJob||area!==1)return
 if(ok)showCargo(n,target.image)
 else{
  freightNote.textContent='Не удалось загрузить схему'
  $('#capacity').textContent='— / 33'
  freight.hidden=true;loaded=-1
 }
}
// Keep the last decoded implement visible until the requested one can replace it.
let toolJob=0
async function showTool(index){
 const job=++toolJob
 const [key,name]=equipment[index],rig=$('.cameraRig'),current=rig.querySelector('.machine')
 if(current.dataset.key===key){$('.toolName').textContent=name;return}
 const image=new Image()
 image.alt='Мини-погрузчик. '+name;image.className='machine';image.dataset.key=key
 image.src=asset(key)
 $('.toolName').textContent='Загрузка…'
 try{await image.decode()}catch{
  if(job===toolJob){$('.toolName').textContent='Изображение недоступно';current.hidden=true;delete current.dataset.key;delete rig.dataset.tool}
  return
 }
 if(job!==toolJob)return
 rig.querySelector('.previous')?.remove()
 current.replaceWith(image)
 rig.dataset.tool=key
 rig.style.setProperty('--pivot',['100% 81%','100% 68%','98% 100%'][index])
 $('.toolName').textContent=name
 if(current.naturalWidth&&!reduce.matches&&!limited&&!document.documentElement.classList.contains('motionOff')){
  current.alt='';current.className='previous';image.after(current)
  const fade=current.animate([{opacity:1},{opacity:0}],{duration:290,easing:'ease-out',fill:'forwards'})
  fade.onfinish=()=>current.remove()
 }
}
function update(){
 const v=state[area][0]
 choices.querySelectorAll('button[data-index]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.index===state[area][b.dataset.group]))
 if(area===1){
  $('#count').textContent=pallets(v)
  $('#vacant').textContent='Свободно '+units(33-v,'место','места','мест')
  $('#range').value=v;$('#range').setAttribute('aria-valuetext',pallets(v))
  $('#minus').disabled=!v;$('#plus').disabled=v===33
  drawCargo(v)
 }else if(area===2){
  showTool(v)

 }
 $('.statusLabel').textContent=area===1&&!v?'Схема загрузки':'Пример заявки менеджеру'
 $('#requestText').textContent=[ 'Прошу рассчитать оклейку. ',v?'Нужен расчёт перевозки. ':'','Прошу рассчитать аренду мини-погрузчика. '][area]+details(area)
}
function split(value,animate){
 $('#car').style.setProperty('--handle','clamp(23px, '+value+'%, calc(100% - 23px))')
 $('#car').classList.toggle('glide',animate)
 film.value=value;film.setAttribute('aria-valuetext','Сатин '+value+'%, глянец '+(100-value)+'%')
 $('#car').style.setProperty('--split',value+'%')
 const chosen=value>=50?0:1
 if(chosen!==state[0][0]){state[0][0]=chosen;update()}
}
film.oninput=()=>{split(+film.value,false)}
function quantity(){
 const block=document.createElement('div')
 block.className='quantity'
 block.innerHTML='<div class="adjust"><button id="minus" aria-label="Убрать палету">−</button><output id="count" for="range"></output><button id="plus" aria-label="Добавить палету">+</button><span id="vacant"></span></div><input type="range" min="0" max="33" id="range" aria-label="Количество палет">'
 choices.append(block)
 const change=n=>{state[1][0]=n;update()}
 $('#range').oninput=e=>change(+e.target.value)
 $('#minus').onclick=()=>change(state[1][0]-1)
 $('#plus').onclick=()=>change(state[1][0]+1)
}
function choose(i){
 if(i!==area){$('#visual').classList.remove('detail');$('#inspect').setAttribute('aria-pressed','false');$('#inspect span').textContent='Крупнее'}
 area=i;cargoJob++
 $('.demo').dataset.industry=i
 $$('.tabs button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $$('.picture').forEach((el,j)=>el.hidden=i!==j)
 ;['sector','task','explain','limit','benefit','deliverable','buyerGain','sellerGain'].forEach((key,j)=>$('#'+key).textContent=demos[i][j])
 $('#measureGain').textContent=[
  'Доля запросов, в которых уже указаны покрытие и зоны оклейки.',
  'Среднее время от обращения до предварительной ставки.',
  'Сколько заявок менеджер обрабатывает без звонка для уточнения задачи.'
 ][i]
 choices.replaceChildren()
 config[i].forEach((row,k)=>{
  if(!row){quantity();return}
  const group=document.createElement('fieldset');group.className='opts'
  const legend=document.createElement('legend');legend.textContent=row[0];group.append(legend)
  row.slice(1).forEach((title,j)=>{
   const b=document.createElement('button')
   b.textContent=title;b.dataset.index=j;b.dataset.group=k
   b.onclick=()=>{state[i][k]=j;if(!i&&!k)split(j?12:88,true);update()}
   group.append(b)
  })
  choices.append(group)
 })
 update()
}
const segments=['#detailing','#freight','#equipment']
function setFragment(hash){
 try{history.replaceState(null,'',hash)}catch{/* A local preview may block history updates. */}
}
function visitSegment(i){
 choose(i)
 window.previewSector?.(i)
 if(location.hash!==segments[i])setFragment(segments[i])
}
$$('[data-area]').forEach((b,i)=>b.onclick=()=>visitSegment(i))
choose(0);split(52,false)
const idea=$('#idea'),industry=$('#industry'),who=$('#contact'),notice=$('#notice'),result=$('#result')
const context=$('#context'),drafts=new Map(),brief=$('#brief')
let revision=0
function clearResult(){
 revision++
 notice.textContent='Скопируйте текст и отправьте его студии сами. Автоматической отправки нет.'
 result.hidden=true;result.value=''
 $('.send').hidden=true;$('#mail').removeAttribute('href')
}
brief.addEventListener('close',clearResult)
const samples=[
 'Хочу добавить на сайт сравнение плёнок и выбор зон оклейки.',
 'Хочу показать загрузку полуприцепа и собирать запросы на расчёт перевозки.',
 'Хочу помочь клиенту выбрать погрузчик и оснастку под задачу.',
 'Хочу интерактивный каталог с разборкой узла и крупными планами деталей.',
 ''
]
// Keep typed text and exclusions in this tab, separately for each concept or example.
let draft,source
function fillBrief(){
 const matches=draft.sector===source.sector
 industry.selectedIndex=draft.sector
 const attached=matches&&source.context&&!draft.omit.has(source.context)
 context.hidden=!attached
 $('#restoreContext').hidden=!matches||!source.context||!!attached
 $('#context b').textContent=source.label
 $('#context p').textContent=attached?source.context:''
 idea.value=draft.text??(matches?source.idea:'')
 idea.placeholder=['Например, сравнить покрытия и выбрать зоны оклейки','Например, собрать данные для расчёта перевозки','Например, подобрать технику под задачу клиента','Например, помочь клиенту сравнить варианты и запросить расчёт'][draft.sector]
 idea.setCustomValidity('');who.setCustomValidity('');clearResult()
}
function openBrief(from,proposal=null){
 // Only an explicit example button can replace a personal recommendation.
 const next=from.id==='catalog'?3:from.id==='like'?area:4
 if(next===4&&!proposal)proposal=window.studioPlan?.()
 const sector=proposal?.sector??(next===4?window.chosenSector?.()??3:[0,1,2,0][next])
 const key=proposal?.id??(next===4?'general-'+sector:next)
 source={sector,idea:proposal?.idea??samples[next],
  label:proposal?'Ваша задача':'Пример со страницы',
  context:proposal?.context??(next===1&&!state[1][0]?'':details(next))}
 draft=drafts.get(key)??{sector,omit:new Set()}
 drafts.set(key,draft)
 fillBrief()
 modal('#brief');brief.scrollTop=0
}
$$('[data-ask]').forEach(b=>b.onclick=()=>openBrief(b))
$('#removeContext').onclick=()=>{draft.omit.add(source.context);fillBrief();idea.focus()}
$('#restoreContext').onclick=()=>{draft.omit.delete(source.context);fillBrief();$('#removeContext').focus()}
industry.onchange=()=>{
 draft.sector=industry.selectedIndex
 fillBrief()
}
idea.oninput=()=>{draft.text=idea.value;idea.setCustomValidity('');clearResult()}
who.oninput=()=>{who.setCustomValidity('');clearResult()}
$('form').onsubmit=async e=>{
 e.preventDefault()
 for(const field of [idea,who])if(!field.value.trim()){field.setCustomValidity('Заполните поле');field.reportValidity();return}
 const summary=['Здравствуйте, Меридиам! Хочу обсудить сайт.',industry.value,idea.value.trim(),context.hidden?'':$('#context b').textContent+'. '+$('#context p').textContent,'Мой контакт — '+who.value.trim()].filter(Boolean).join('\n')
 const token=++revision
 let copied=false
 try{await navigator.clipboard.writeText(summary);copied=true}catch{/* Manual copy below. */}
 if(token!==revision||!brief.open)return
 result.value=summary;result.hidden=false
 $('#mail').href='mailto:meridiamstudio@mail.ru?subject='+encodeURIComponent('Обсудить проект сайта')+'&body='+encodeURIComponent(summary)
 $('.send').hidden=false
 notice.textContent=copied?'Скопировано. Вставьте текст в Telegram или откройте письмо. Отправку подтверждаете вы.':'Скопируйте выделенный текст вручную или откройте письмо. Отправку подтверждаете вы.'
 if(!copied){result.focus({preventScroll:true});result.select()}
 // Scroll inside the dialog only, including on short landscape screens.
 brief.scrollTop+=notice.getBoundingClientRect().top-$('.briefBar').getBoundingClientRect().bottom-8
}

// Marketing links can open the relevant industry immediately, without playing the intro.
function entry(){
 const i=segments.indexOf(location.hash)
 if(i<0)return
 visitSegment(i)
 const target=$('#industries')
 const y=target.getBoundingClientRect().top+scrollY-header.offsetHeight-12
 skipStory=true;scrollTo(0,y);paint();stop()
}
addEventListener('hashchange',entry)
// The selector above the examples must have its final height before positioning the viewport.
document.addEventListener('DOMContentLoaded',()=>{
 if(segments.includes(location.hash))entry()
},{once:true})
