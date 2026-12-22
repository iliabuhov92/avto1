import {catalog} from './catalog.js'
import {sectors,activities,scenarios} from './examples.js'
import {createGestureLatch} from './player.mjs'
const $=id=>document.getElementById(id),form=$('brief-form'),f=form.elements
const entries=Object.entries(catalog),portrait=matchMedia('(max-width:860px)'),still=matchMedia('(prefers-reduced-motion: reduce)')
const events=(event,scene=id)=>document.dispatchEvent(new CustomEvent('meridiam:transport',{detail:{event,scene:scene||null}}))
const no=x=>String(x+1).padStart(2,'0')
const reduced=()=>still.matches?'instant':'smooth'
const goto=(el,instant=false)=>{el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:instant?'instant':reduced()})}
const btn=(t,cb)=>{let b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=cb;return b}
let sector='cars',id='',data,step=0,opts={},now=0,anim=0,loadVersion=0,stage,ready=false,fallback=false,screen=false,product='',sound=false,ac,noise,auto=false,autoTimer,startedAt=0
const saved=new Map()
const sceneTimes={wrap:[.78,1.94,2.56,4],brakes:[.37,1.74,2.84,4],tread:[.3,1.33,2.71,4],pallets:[.89,1.99,2.65,4],bodies:[.99,1.51,2.47,4],loader:[.11,1.29,2.7,4],lowbed:[.96,1.84,2.78,4],crane:[.92,2.02,3.04,4],hydraulic:[.15,1.51,2.59,4]}
function endpoint(){return sceneTimes[id]?.[step]||0}
function playing(value){
 auto=value;clearTimeout(autoTimer)
 $('play').textContent=value?'Остановить':'▶ Весь показ'
 $('play').setAttribute('aria-pressed',value)
}
$('play').onclick=()=>{
 if(auto){playing(false);pause();return}
 playing(true);jump(0,false,true,true)
}
function advance(){
 if(!auto)return
 if(step===3){playing(false);return}
 autoTimer=setTimeout(()=>{if(auto)jump(step+1,false,false,true)},still.matches||fallback?2300:700)
}
$('chooseChannel').onclick=()=>{
 const toggle=$('contactToggle')
 toggle.focus({preventScroll:true})
 if(toggle.getAttribute('aria-expanded')!=='true')toggle.click()
}
function briefReset(){$('brief-result').hidden=true;$('copy-status').textContent=''}
function fillExamples(key){
 const list=entries.filter(([,c])=>!f.sector.value||c.group===f.sector.value)
 f.example.replaceChildren(new Option('Своя задача',''),...list.map(([k,c])=>new Option(c.name,k)))
 f.example.value=list.some(([k])=>k===key)?key:''
}
function showIdea(){
 let s=f.sector.value||sector,a=f.activity.value||'sell'
 const item=scenarios[s][a]
 $('idea').textContent=f.example.value?catalog[f.example.value].copy:item[1]
 briefReset()
}
function context(s='',a='',key=''){
 f.sector.value=s;f.activity.value=a;fillExamples(key);showIdea()
}
for(const [key,items] of Object.entries({sector:sectors,activity:activities})){
 for(const [v,title] of Object.entries(items))f[key].add(new Option(title,v))
 f[key].onchange=()=>{fillExamples(key==='sector'?f.example.value:'');showIdea()}
}
f.example.onchange=()=>{let k=f.example.value;if(k)context(catalog[k].group,catalog[k].activity,k);else showIdea()}
$('useIdea').onclick=()=>{
 const k=f.example.value,s=f.sector.value||sector,a=f.activity.value||'sell'
 const draft=k?'Хочу обсудить пример «'+catalog[k].name+'». Меня интересует подобная презентация для моей компании.':'Хочу обсудить сайт для своей компании. Покупателю важно пройти эти шаги — '+scenarios[s][a][2].join(', ').toLowerCase()+'.'
 if(!f.task.value.trim()){f.task.value=draft;context(s,a,k)}
 f.task.focus()
}
form.oninput=briefReset
form.onsubmit=e=>{
 e.preventDefault()
 for(const field of [f.task,f.contact])if(!field.value.trim()){field.value='';field.reportValidity();return}
 const items=[['Направление',sectors[f.sector.value]],['Деятельность',activities[f.activity.value]],['Пример',catalog[f.example.value]?.name],['Формат',product],['Задача',f.task.value],['Контакт',f.contact.value],['Имя',f.name.value],['Компания',f.company.value],['Материалы',f.website.value]]
 $('brief-text').value=['Обсуждение проекта с Меридиам',...items.filter(a=>a[1]?.trim()).map(([k,v])=>k+' — '+v.trim())].join('\n')
 $('brief-result').hidden=false;$('brief-text').focus();$('copy-status').textContent='Сообщение подготовлено. Данные не отправлены.'
 $('brief-result').scrollIntoView({block:'nearest'});events('brief_ready',f.example.value)
}
f.website.oninvalid=()=>f.website.closest('details').open=true
$('copy-brief').onclick=async()=>{
 try{await navigator.clipboard.writeText($('brief-text').value);$('copy-status').textContent='Скопировано. Теперь выберите способ связи.'}
 catch{$('brief-text').select();$('copy-status').textContent='Текст выделен. Скопируйте его вручную.'}
}
document.querySelectorAll('a[href="#brief"]').forEach(el=>el.addEventListener('click',()=>{
 const text=el.closest('.products details')?.querySelector('summary')?.lastChild?.textContent||''
 if(product!==text){product=text;briefReset()}
 if(el.id==='discuss')context(sector,data.activity,id)
 events('contact')
}))
$('contactToggle').addEventListener('click',()=>{if($('contactToggle').getAttribute('aria-expanded')==='true')events('contact')})
if(location.pathname.includes('/transport/')){$('gallery').href='../#directions';$('gallery').textContent='Все направления Меридиам ↗'}
function selectSector(key,setContext=true){
 if(sector!==key&&id)clearScene()
 sector=key
 if(setContext)context(key)
 $('tabs').replaceChildren(...Object.entries(sectors).map(([k,name])=>{
  const b=btn(name,()=>{selectSector(k);history.replaceState(null,'','#'+k);$('tabs').querySelector('[aria-pressed=true]').focus({preventScroll:true})})
  b.setAttribute('aria-pressed',k===key);return b
 }))
 $('cards').replaceChildren(...entries.filter(([,c])=>c.group===key).map(([k,c],i)=>{
  const el=document.createElement('a');el.className='card';el.href='#'+k
  el.innerHTML='<span class="art"><img width="1000" height="620" alt=""><span class="idx">'+no(i)+' / 03</span></span><span class="caption"><b>'+c.name+'</b><small>'+c.question+'</small></span>'
  const img=el.querySelector('img');img.dataset.src=''+k+'.webp';lazy.observe(img)
  el.onclick=e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();start(k)}
  return el
 }))
 $('deep').hidden=sector!=='trucks'
}
const lazy=new IntersectionObserver(list=>{for(const {target,isIntersecting} of list)if(isIntersecting){target.src=target.dataset.src;lazy.unobserve(target)}},{rootMargin:'40px'})
function chooseRecord(key,i){
 opts[key]=i;events('choice');updateValues()
}
function pillList(key,labels,change){
 const div=document.createElement('div')
 for(let i=0;i<labels.length;i++){
  const b=btn(labels[i],()=>{chooseRecord(key,i);change(i)})
  b.dataset.option=key;b.dataset.pos=i;div.append(b)
 }
 $('options').append(div)
}
function drawChoices(){
 $('options').replaceChildren()
 if(id==='pallets'){
  const box=document.createElement('label');box.innerHTML='<span id="quantity"></span><input type="range" min="1" max="14" aria-label="Палеты на одну машину">'
  const input=box.lastChild;input.value=opts.count
  input.oninput=()=>{chooseRecord('count',+input.value);jump(3,true)}
  $('options').append(box)
 }else pillList('choice',data.items,()=>{opts.before=0;jump(3,true)})
 if(id==='wrap'){
  pillList('before',['После','До оклейки'],()=>jump(3,true))
  pillList('zone',['Двери','Весь кузов'],()=>{})
 }
 $('openTruck').hidden=!(id==='bodies'||id==='pallets')
 updateValues()
}
function updateValues(){
 if(!data)return
 for(const el of $('options').querySelectorAll('button'))el.setAttribute('aria-pressed',(el.dataset.option!=='before'||step===3)&&opts[el.dataset.option]===+el.dataset.pos)
 $('mass').hidden=id!=='pallets'
 if(id==='pallets'){
  $('quantity').textContent=opts.count+' из 14 мест · '+(opts.count*400).toLocaleString('ru-RU')+' кг'
  $('openTruck').href='truck.html?demo=blocks&count='+opts.count+'#config'
 }
 if(id==='bodies')$('openTruck').href='truck.html?body='+['box','cool','flat'][opts.choice]+'#config'
 let rows=data.info(opts)
 if(id!=='pallets')rows.unshift([data.label,data.items[opts.choice]])
 $('sampleRows').replaceChildren(...rows.map(([k,v])=>{const d=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;d.append(dt,dd);return d}))
}
function stopNoise(){if(noise){noise.stop();noise=null}}
function playSound(sec){
 stopNoise()
 if(!sound||document.hidden||still.matches||!ac||sec<=.05)return
 const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*sec),ac.sampleRate),samples=buf.getChannelData(0)
 for(let j=0;j<samples.length;j++)samples[j]=(Math.random()-.5)*(.2+.8*Math.sin(Math.PI*j/samples.length))
 noise=ac.createBufferSource();noise.buffer=buf
 const filter=ac.createBiquadFilter(),gain=ac.createGain(),time=ac.currentTime
 filter.type='bandpass';filter.frequency.value=id==='wrap'?3300:440;filter.frequency.exponentialRampToValueAtTime(id==='wrap'?1100:140,time+sec)
 gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(.135,time+.03);gain.gain.linearRampToValueAtTime(0,time+sec)
 noise.connect(filter).connect(gain).connect(ac.destination);noise.start()
}
$('sound').onclick=async()=>{
 if(!window.AudioContext)return
 ac??=new AudioContext();await ac.resume();sound=!sound
 $('sound').setAttribute('aria-pressed',sound);$('sound').textContent=sound?'Звук вкл.':'Звук выкл.'
 if(!sound)stopNoise();else playSound(.42)
}
function stillFrame(){
 $('poster').src=''+id+(step===0||opts.before?'-start':step<3?'':'-'+opts.choice)+'.webp'
}
function degrade(version){
 if(version!==loadVersion)return
 ready=false;fallback=true;playing(false);cancelAnimationFrame(anim);stopNoise();$('stage').hidden=true
 $('load').textContent='Статичные кадры · 3D недоступно';$('retry').hidden=false;stillFrame()
 if(id==='pallets'){$('poster').hidden=opts.count!==13;showBackupLoad()}
}
function showBackupLoad(){
 $('reserve')?.remove()
 if(opts.count===13)return
 const grid=document.createElement('div');grid.id='reserve'
 for(let i=0;i<14;i++){let cell=document.createElement('span');cell.textContent=i<opts.count?'▧':'·';grid.append(cell)}
 $('visual').append(grid)
}
function render(){
 if(!id)return
 $('meter').style.width=(25*now)+'%'
 if(id==='pallets'){
  const n=opts.count-(now<1.99?1:0)
  $('mass').textContent='На платформе · '+n+' из 14 · '+(n*400).toLocaleString('ru-RU')+' кг'
 }
 if(ready){
  try{stage.draw(now,opts)}
  catch(e){console.error(e);degrade(loadVersion)}
 }else if(fallback){
  stillFrame()
  if(id==='pallets'){$('poster').hidden=opts.count!==13;showBackupLoad()}
 }
}
function jump(index,snap=false,replay=false,continuous=false){
 if(!continuous)playing(false)
 if(!id)return
 cancelAnimationFrame(anim);stopNoise()
 step=index
 const [name,note]=data.steps[index]
 $('caption').innerHTML='<b>'+name+'</b>'+note
 for(const [i,b] of [...$('steps').children].entries()){
  if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
 }
 $('prev').disabled=index===0
 $('next').textContent=index===3?'Итог ↓':'Далее →'
 if(index<3)opts.before=0
 updateValues()
 if(!ready){now=endpoint();render();if(fallback)advance();return}
 if(snap||still.matches){now=endpoint();render();advance();return}
 if(replay)now=index?sceneTimes[id][index-1]:0
 const from=now,dist=endpoint()-from,duration=(dist<0?.59:Math.min(3.45,Math.max(.66,dist*1.93)))
 if(!screen||document.hidden){now=endpoint();render();return}
 let last=performance.now(),played=0
 playSound(duration)
 function tick(stamp){
  if(!screen||document.hidden)return
  played+=Math.min(.1,Math.max(0,(stamp-last)/1000));last=stamp
  const u=Math.min(1,played/duration)
  now=from+dist*u;render()
  if(u<1&&ready)anim=requestAnimationFrame(tick);else advance()
 }
 anim=requestAnimationFrame(tick)
}
function clearScene(){
 playing(false);loadVersion++;cancelAnimationFrame(anim);stopNoise()
 $('tour').hidden=$('summary').hidden=true
 ready=fallback=false;data=null;id='';screen=false
}
async function load(){
 $('reserve')?.remove();const ver=++loadVersion
 ready=fallback=false
 $('retry').hidden=true;$('stage').hidden=true;$('poster').hidden=false
 $('load').textContent='Подготовка 3D…'
 stillFrame()
 const timer=setTimeout(()=>degrade(ver),10000)
 try{
  const [module,model]=await Promise.all([import('./stage.js'),import('./'+data.module+'.js'),document.fonts.load('24px Meridiam')])
  if(ver!==loadVersion)return
  if(stage&&$('stage').querySelector('canvas')?.getContext('webgl2')?.isContextLost()){stage.dispose();stage=null}
  $('stage').hidden=false
  stage??=module.mount($('stage'),()=>degrade(loadVersion))
  stage.resize();stage.load(model[id],opts)
  ready=true;fallback=false;$('retry').hidden=true
  now=step;render()
  if(!ready)return
  $('poster').hidden=true;$('load').textContent=''
  screen=true;jump(step,false,true,auto)
 }catch(e){console.warn(e);degrade(ver)}
 finally{clearTimeout(timer)}
}
function start(key,historyEntry=true){
 if(!Object.hasOwn(catalog,key))return
 if(historyEntry&&location.hash!=='#'+key)history.pushState(null,'','#'+key)
 cancelAnimationFrame(anim);stopNoise()
 if(sector!==catalog[key].group)selectSector(catalog[key].group,false)
 id=key;data=catalog[key];step=0;now=0;ready=fallback=false
 if(!saved.has(key))saved.set(key,{choice:0,count:13,before:0,zone:0})
 opts=saved.get(key);opts.before=0
 context(sector,data.activity,key)
 $('tour').hidden=$('summary').hidden=false
 $('question').textContent=data.question;$('role').textContent=data.name
 $('poster').alt=data.question;$('stage').setAttribute('aria-label',data.name)
 $('countLabel').textContent=sectors[sector]+' / '+no(entries.findIndex(([k])=>k===id))+' из 09'
 for(const [k,v] of Object.entries({forwho:data.who,businessTitle:data.title,businessCopy:data.copy,follow:data.follow}))$(k).textContent=v
 $('steps').replaceChildren(...data.steps.map(([name],i)=>{
  const el=btn(name,()=>jump(i,false,i===step));el.innerHTML='<span>'+no(i)+'</span>'+name;el.setAttribute('aria-label',name);return el
 }))
 drawChoices();jump(0);goto($('tour'),true);screen=true
 events('scene_start')
 load()
}
$('retry').onclick=load
$('back').onclick=()=>{history.pushState(null,'','#'+sector);clearScene();goto($('collection'))}
$('again').onclick=()=>{history.replaceState(null,'','#'+id);goto($('tour'))}
function result(){
 jump(3,true);goto($('summary'));events('result')
}
$('skip').onclick=e=>{e.preventDefault();result()}
$('repeat').onclick=()=>{jump(0,false,true)}
$('prev').onclick=()=>jump(Math.max(0,step-1))
$('next').onclick=()=>step===3?result():jump(step+1)
const latch=createGestureLatch(),tour=$('tour')
function stepInput(delta,stamp,touch=false){
 if(!delta||!id||(step===3&&delta>0)||(step===0&&delta<0))return false
 const bounds=tour.getBoundingClientRect()
 const h=window.visualViewport?.height||innerHeight
 if(bounds.top>6||bounds.bottom<h-8)return false
 if(bounds.height>h+70&&delta>0&&bounds.bottom>h+5)return false
 if(bounds.height>h+70&&delta<0&&bounds.top<-5)return false
 const n=latch.push(delta,stamp,{freshContact:touch})
 if(n)jump(step+n)
 return true
}
tour.addEventListener('wheel',e=>{
 if(!e.cancelable||e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.target.closest('input,select,textarea'))return
 if(stepInput(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1),e.timeStamp))e.preventDefault()
},{passive:false})
let touch
tour.addEventListener('touchstart',e=>{
 touch=e.touches.length===1&&!e.target.closest('input,select,textarea')?{x:e.touches[0].clientX,y:e.touches[0].clientY,fired:false}:null
},{passive:true})
tour.addEventListener('touchmove',e=>{
 if(!touch||e.touches.length!==1||!e.cancelable)return
 if(touch.fired){e.preventDefault();return}
 const dx=e.touches[0].clientX-touch.x,dy=touch.y-e.touches[0].clientY
 if(Math.abs(dx)>Math.abs(dy))return
 if(Math.abs(dy)<6)return
 if(stepInput(Math.sign(dy)*Math.max(16,Math.abs(dy)),e.timeStamp,true)){touch.fired=true;e.preventDefault()}
},{passive:false})
for(const type of ['touchend','touchcancel'])tour.addEventListener(type,()=>touch=null)
tour.onkeydown=e=>{
 if(e.target.closest('input,textarea,select'))return
 if(e.key==='Escape')$('back').click()
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();(e.key==='ArrowLeft'?$('prev'):$('next')).click()}
}
function pause(){playing(false);cancelAnimationFrame(anim);stopNoise();if(ready){now=endpoint();render()}}
new IntersectionObserver(([entry])=>{
 screen=entry.isIntersecting;if(!screen)pause()
}).observe(tour)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
still.addEventListener('change',pause)
new ResizeObserver(()=>{if(ready&&id){stage.resize();render()}}).observe($('visual'))
function route(first){
 const key=location.hash.slice(1)
 if(Object.hasOwn(catalog,key))return start(key,false)
 if(Object.hasOwn(sectors,key)){
  clearScene();selectSector(key);goto($('collection'),first)
 }else if(key==='brief'){
  const p=new URLSearchParams(location.search)
  if(first&&p.get('from')==='truck')context('trucks',p.get('activity')==='produce'?'produce':'sell',p.get('activity')==='produce'?'bodies':'pallets')
  goto($('brief'),first)
 }else if(key==='demo'||key==='possibilities'||key==='collection'){
  if(key==='demo')selectSector('trucks')
  goto($('collection'),first)
 }else if(key==='hall'||!key)window.scrollTo({top:0,behavior:first?'instant':reduced()})
}
context();selectSector('cars',false)
window.addEventListener('hashchange',()=>route(false))
window.addEventListener('hallselect',()=>route(false))
history.scrollRestoration='manual'
route(true);events('view')
