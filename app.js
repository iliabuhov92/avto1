import {catalog} from './catalog.js?v=cinema2'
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
let schematic=false
const inCinema=()=>hero(id)&&!schematic
// Interactive projections. The movie only plays the physical action.
// Comparison, loading plan and rental choices have independent state.
const heroCopy={wrap:['Оклейка кузова','Сравнить покрытия','Клиент выберет плёнку и зону оклейки. Мастер увидит, что нужно оценить.'],
pallets:['Загрузка палет','Проверить загрузку','Перевозчик узнает количество мест и массу груза до первого звонка.'],
loader:['Аренда погрузчика','Подобрать оснастку','Заказчик выберет задачу, даже если не знает названия оборудования.']}
const hero=k=>Object.hasOwn(heroCopy,k)
const art=n=>'m-'+n+'.webp'
const frame=$('cinema'),cut=$('film'),print=$('plate'),split=$('split'),divider=$('divider'),cargo=$('deck')
let take=0,seq=0,watch=0,stopped=false,ending=0
function cancelTake(){
 take++;clearTimeout(seq);clearTimeout(watch);cancelAnimationFrame(anim)
 cut.pause();cut.onplaying=cut.onended=cut.onerror=cut.onwaiting=null
 stopNoise()
}
function off(){
 cancelTake();playing(false);stopped=false;frame.hidden=true;cut.hidden=true
 if(cut.hasAttribute('src')){cut.removeAttribute('src');cut.load()}
 $('load').textContent='';$('retry').hidden=true
}
function showArt(image,asset){
 const url=art(asset)
 if(image.getAttribute('src')===url&&image.complete&&image.naturalWidth){image.style.visibility='';return}
 const key=take
 image.style.visibility='hidden'
 const loaded=()=>{
  if(image.getAttribute('src')!==url)return
  image.style.visibility=''
  if(take===key&&$('load').textContent==='Загрузка изображения…'&&[print,$('finish')].every(img=>img.style.visibility!=='hidden'||img===print&&print.hidden||img!==print&&split.hidden))$('load').textContent=''
 }
 image.onload=loaded
 image.onerror=()=>{
  if(take!==key||!cut.hidden)return
  $('load').textContent='Изображение недоступно';$('retry').hidden=false
 }
 image.fetchPriority='high'
 if(image.getAttribute('src')!==url)image.removeAttribute('src')
 image.src=url
 if(image.complete&&image.naturalWidth)loaded()
 else if(!$('load').textContent&&cut.hidden)$('load').textContent='Загрузка изображения…'
}
function setStill(asset){
 print.hidden=false;print.alt=data.name
 showArt(print,asset)
}
function sweep(percent){
 divider.value=percent;split.style.setProperty('--line',percent+'%')
 divider.setAttribute('aria-valuetext','Исходный лак '+percent+'%, плёнка '+(100-percent)+'%')
}
divider.oninput=()=>{opts.line=+divider.value;sweep(opts.line)}
function compare(){
 setStill('lacquer');split.hidden=false
 showArt($('finish'),opts.choice?'gloss':'satin')
 $('finish').alt=data.items[opts.choice];$('finish').classList.toggle('panelOnly',!opts.zone)
 $('filmName').textContent=opts.choice?'Глянец':'Матовая'
 sweep(opts.line??42)
}
function plan(){
 print.hidden=true;cargo.hidden=false
 $('loadText').textContent=opts.count+' / 14'
 $('kg').textContent=(opts.count*400).toLocaleString('ru-RU')+' кг'
 $('space').textContent='Свободных мест — '+(14-opts.count)
 const cells=$('cells')
 if(!cells.children.length)for(let i=1;i<=14;i++){
  const cell=btn(String(i).padStart(2,'0'),()=>{chooseRecord('count',i);$('options').querySelector('input').value=i;jump(3,true)})
  cell.setAttribute('aria-label','Количество палет — '+i);cells.append(cell)
 }
 ;[...cells.children].forEach((c,i)=>{c.classList.toggle('full',i<opts.count);c.setAttribute('aria-pressed',i+1===opts.count)})
}
function mediaFallback(token){
 if(take!==token)return
 cancelTake();cut.hidden=true;setStill(id+'-frame')
 $('load').textContent='Показан стоп-кадр';$('retry').hidden=false
 if(auto)seq=setTimeout(()=>jump(step+1,false,false,true),2200)
}
function runMedia(token,from,end,duration){
 let timeout=0
 const valid=()=>token===take
 const wait=()=>{if(!valid())return;clearTimeout(watch);watch=setTimeout(()=>mediaFallback(token),8000)}
 wait()
 cut.onerror=()=>mediaFallback(token)
 const monitor=()=>{
  if(!valid())return
  if(cut.ended){finish();return}
  const pos=cut.currentTime
  if(pos>timeout+.01){timeout=pos;wait()}
  seq=setTimeout(monitor,450)
 }
 seq=setTimeout(monitor,450)
 cut.onwaiting=()=>{wait();$('load').textContent='Загрузка…'}
 const finish=()=>{
  if(!valid())return
  cancelTake();$('meter').style.width=(step+1)*25+'%'
  if(auto)seq=setTimeout(()=>jump(step+1,false,false,true),step===1?180:630)
  else playing(false)
 }
 const paint=()=>{
  if(!valid())return
  if(cut.currentTime>=end-.019){
   if(step===1&&auto){
    step=2;end=duration
    $('visual').dataset.phase=2
    $('caption').innerHTML='<b>'+data.steps[2][0]+'</b>'+data.steps[2][1]
    $('steps').children[1].removeAttribute('aria-current')
    $('steps').children[2].setAttribute('aria-current','step')
   }else{finish();return}
  }
  $('meter').style.width=(25*(step+Math.max(0,(cut.currentTime-(step===1?0:ending))/(end-(step===1?0:ending)))))+'%'
  anim=requestAnimationFrame(paint)
 }
 cut.onended=finish
 cut.onplaying=()=>{
  if(!valid())return
  $('play').textContent='Ⅱ  Пауза'
  wait();$('load').textContent='';cut.hidden=false
  if(id==='wrap'&&!navigator.connection?.saveData){for(const k of ['lacquer',opts.choice?'gloss':'satin']){const pic=new Image();pic.fetchPriority='low';pic.src=art(k)}}
  playSound(Math.max(.05,((auto?duration:end)-cut.currentTime)/cut.playbackRate))
  cancelAnimationFrame(anim);anim=requestAnimationFrame(paint)
 }
 const path='m-'+id+'.mp4?v=3'
 if(cut.getAttribute('src')!==path||cut.error){cut.src=path;cut.load()}
 cut.playbackRate=.84
 if(Math.abs(cut.currentTime-from)>.04)cut.currentTime=from
 cut.play().catch(()=>mediaFallback(token))
}
function cinematic(resume=false){
 cancelTake();const token=take;stopped=false
 frame.hidden=false;split.hidden=cargo.hidden=true
 $('load').textContent='';$('retry').hidden=true;$('stage').hidden=$('poster').hidden=$('mass').hidden=true
 const movie=step===1||step===2
 $('meter').style.width=(step+1)*25+'%'
 $('visual').dataset.kind=id
 $('visual').dataset.phase=step
 $('play').textContent=auto?'Ⅱ  Пауза':'▶  Весь показ'
 if(!movie||still.matches)cut.hidden=true
 if(step===0){
  setStill(id)
  if(!still.matches&&!navigator.connection?.saveData){
   
   cut.preload='auto'
   if(cut.getAttribute('src')!=='m-'+id+'.mp4?v=3')cut.src='m-'+id+'.mp4?v=3'
  }
  if(auto)seq=setTimeout(()=>jump(1,false,false,true),1800)
 }else if(movie){
  const duration=({wrap:96,pallets:92,loader:76})[id]/24
  ending=duration*({wrap:.42,pallets:.58,loader:.43})[id]
  setStill(step===1?id:id+'-frame')
  if(still.matches){if(auto)seq=setTimeout(()=>jump(step+1,false,false,true),1800);return}
  if(cut.hidden)$('load').textContent='Загрузка…'
  runMedia(token,resume?cut.currentTime:step===1?0:ending,step===1?ending:duration,duration)
 }else{
  playing(false)
  if(id==='wrap')compare()
  if(id==='pallets')plan()
  if(id==='loader'){
   setStill(['loader','fork','broom'][opts.choice])
   $('caption').innerHTML='<b>'+['Ковш','Вилы','Щётка'][opts.choice]+'</b>'+['Для перемещения сыпучего материала уточним объём и высоту разгрузки.','Для работы с палетами потребуются масса груза и ширина проезда.','Для уборки уточним тип покрытия и площадь участка.'][opts.choice]
  }
 }
}
function freeze(){
 if(!hero(id))return
 const inFlight=auto||!cut.paused
 cancelTake();playing(false)
 if(inFlight&&step<3){stopped=true;$('play').textContent='▶  Продолжить'}
}

function toolbar(){
 if(portrait.matches&&inCinema())$('visual').after($('tools'))
 else $('visual').append($('tools'))
}
portrait.addEventListener('change',toolbar)
$('mode').onclick=()=>{
 if(!hero(id))return
 const key=id
 start(key,false,!schematic)
}
const saved=new Map()
const sceneTimes={wrap:[.78,1.94,2.56,4],brakes:[.37,1.74,2.84,4],tread:[.3,1.33,2.71,4],pallets:[.89,1.99,2.65,4],bodies:[.99,1.51,2.47,4],loader:[.11,1.29,2.7,4],lowbed:[.96,1.84,2.78,4],crane:[.92,2.02,3.04,4],hydraulic:[.15,1.51,2.59,4]}
function endpoint(){return sceneTimes[id]?.[step]||0}
function playing(value){
 auto=value;clearTimeout(autoTimer)
 $('play').textContent=value?'Остановить':'▶ Весь показ'
 $('play').setAttribute('aria-pressed',value)
}
$('play').onclick=()=>{
 if(inCinema()){
  if(auto||!cut.paused){freeze();return}
  playing(true)
  if(stopped){cinematic(true);return}
  jump(0,false,true,true);return
 }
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
  const img=el.querySelector('img');img.dataset.src=hero(k)?art(k):''+k+'.webp'
  if(hero(k)){
   el.querySelector('.idx').textContent='▶　Смотреть показ'
   el.querySelector('.caption b').textContent=heroCopy[k][1]
   el.querySelector('.caption small').textContent=heroCopy[k][2]
  }
  lazy.observe(img)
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
  if(!inCinema())pillList('before',['После','До оклейки'],()=>jump(3,true))
  const label=document.createElement('span');label.className='micro';label.textContent='Зона оклейки';$('options').append(label)
  pillList('zone',['Двери','Весь кузов'],()=>jump(3,true))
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
 const more=hero(id)?[]:rows.splice(0)
 $('exampleInfo').textContent=more.length?'Условные данные примера · '+more.map(([k,v])=>k+' — '+v).join(' · '):id==='pallets'?'В примере используются строительные блоки по 400 кг на палете.':''
 $('exampleInfo').hidden=!$('exampleInfo').textContent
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
 if(inCinema()){cinematic();return}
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
 off();schematic=false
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
function start(key,historyEntry=true,wire=false){
 if(!Object.hasOwn(catalog,key))return
 if(historyEntry&&location.hash!=='#'+key)history.pushState(null,'','#'+key)
 cancelAnimationFrame(anim);stopNoise()
 if(sector!==catalog[key].group)selectSector(catalog[key].group,false)
 off();loadVersion++;schematic=wire
 id=key;data=catalog[key];step=0;now=0;ready=fallback=false
 if(!saved.has(key))saved.set(key,{choice:0,count:13,before:0,zone:0})
 opts=saved.get(key);opts.before=0
 $('tour').classList.toggle('lead',inCinema())
 $('tour').dataset.scene=id
 $('mode').hidden=!hero(id)
 $('mode').textContent=schematic?'Вернуться к показу ↗':'Схема 3D ↗'
 $('visual').dataset.kind='';$('visual').dataset.phase=''
 $('reserve')?.remove()
 toolbar()
 if(schematic){
  const text={
   wrap:['Исходная поверхность','Укладка плёнки на дверь','Условная схема движения инструмента','Сравните фактуры на одной двери. Зона указывается в заявке.'],
   loader:['Погрузчик и оснастка','Место крепления оснастки','Схема работы выбранного инструмента','Выберите вид работ.']
  }
  if(text[id])data={...data,steps:data.steps.map(([name],i)=>[name,text[id][i]])}
 }
 $('film').setAttribute('aria-label',data.name)
 $('tour').querySelector('.hint').textContent=inCinema()?'Листайте по шагам или используйте кнопки. Визуализации и данные демонстрационные.':'Условная 3D-схема. Пролистайте этапы или выберите нужный вариант.'
 context(sector,data.activity,key)
 $('tour').hidden=$('summary').hidden=false
 $('question').textContent=data.question;$('role').textContent=data.name
 $('poster').alt=data.question;$('stage').setAttribute('aria-label',data.name)
 $('countLabel').textContent=sectors[sector]+' / '+no(entries.findIndex(([k])=>k===id))+' из 09'
 for(const [k,v] of Object.entries({forwho:data.who,businessTitle:data.title,businessCopy:data.copy,follow:data.follow}))$(k).textContent=v
 $('steps').replaceChildren(...data.steps.map(([name],i)=>{
  const el=btn(name,()=>jump(i,false,i===step));el.innerHTML='<span>'+no(i)+'</span>'+name;el.setAttribute('aria-label',name);return el
 }))
 drawChoices();screen=true
 const autoStart=inCinema()&&!still.matches&&!document.hidden&&!navigator.connection?.saveData&&!wire
 if(autoStart)playing(true)
 jump(0,false,false,autoStart);goto($('tour'),true)
 events('scene_start')
 if(!inCinema())load()
}
$('retry').onclick=()=>inCinema()?jump(step,false,true):load()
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
function pause(){if(inCinema()){freeze();return}playing(false);cancelAnimationFrame(anim);stopNoise();if(ready){now=endpoint();render()}}
new IntersectionObserver(([entry])=>{
 screen=entry.isIntersecting;if(!screen)pause()
}).observe(tour)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
still.addEventListener('change',()=>{pause();if(inCinema())jump(step,true)})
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
