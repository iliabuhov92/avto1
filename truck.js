const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const bodies={
 box:{name:'Промтоварный фургон',short:'Фургон',limit:7000,reason:'Закрытый кузов защищает упаковку от осадков и дорожной пыли.'},
 cool:{name:'Рефрижератор',short:'Рефрижератор',limit:6000,reason:'Изолированный кузов с холодильной установкой для перевозок при заданной температуре.'},
 flat:{name:'Бортовая платформа',short:'Бортовой',limit:8000,reason:'Открытый верх и откидные борта дают доступ для погрузки краном.'}
};
const recommendation={goods:'box',food:'cool',blocks:'flat'};
const colors={'#c6cfd7':'Серебро','#235781':'Океан','#be5622':'Медь','#263441':'Графит'};
const formats=new Intl.NumberFormat('ru-RU');
const kg=n=>formats.format(n)+' кг';
const slots=[
 {kind:'goods',body:'box',color:'#c6cfd7',count:8,weight:350},
 {kind:'food',body:'cool',color:'#235781',count:10,weight:400}
];
// The studio example compares two bodies with the same load.
const params=new URLSearchParams(location.search);
const blocksDemo=params.get('demo')==='blocks';
const briefURL=new URL('./?from=truck#brief',location.href);
for(const key of ['sector','activity']){
 if(params.has(key))briefURL.searchParams.set(key,params.get(key));
}
$('.discuss').href=briefURL.href;
if(blocksDemo){
 slots.forEach((slot,i)=>Object.assign(slot,{
   kind:'blocks',body:i?'box':'flat',color:'#be5622',count:13,weight:400
 }));
}
if(blocksDemo&&params.has('count')){
 const n=Number(params.get('count'))
 if(Number.isInteger(n)&&n>=1&&n<=14)slots.forEach(s=>s.count=n)
}
if(['box','cool','flat'].includes(params.get('body'))){
 const body=params.get('body')
 Object.assign(slots[0],{body,kind:{box:'goods',cool:'food',flat:'blocks'}[body]})
 briefURL.searchParams.set('activity','produce')
 $('.discuss').href=briefURL.href
}
let active=0,cut=false,view='hero',scene;
const current=()=>slots[active];
const weight=c=>c.count*c.weight;
const variant=i=>'Вариант '+(i?'B':'A');
const press=(el,value)=>el.setAttribute('aria-pressed',String(value));
for(const [color,name] of Object.entries(colors)){
 const button=document.createElement('button');button.title=name;button.setAttribute('aria-label',name);
 button.style.setProperty('--swatch',color);button.dataset.color=color;
 button.onclick=()=>{current().color=color;update()};
 $('#colors').append(button);
}
function selectView(key){
 view=key;
 for(const b of all('[data-view]'))press(b,key===b.dataset.view);
 if(key)scene?.angle(key);
}
function update(){
 $('#quote').disabled=$('#compare').disabled=false;
 const c=current(),body=bodies[c.body],recommended=recommendation[c.kind];
 $('#title').textContent=cut?'Загрузка кузова':body.name;
 $('#cut span').textContent=cut?'Вернуть кузов':'Показать груз';
 $('#hint').textContent=cut?body.short+' · '+c.count+' из 14 мест · '+kg(weight(c)):'Потяните, чтобы повернуть грузовик';
 press($('#cut'),cut);
 for(const b of all('[data-slot]'))press(b,+b.dataset.slot===active);
 for(const b of all('[data-body]'))press(b,b.dataset.body===c.body);
 for(const b of all('[data-color]'))press(b,b.dataset.color===c.color);
 $('#kind').value=c.kind;$('#count').value=c.count;$('#weight').value=c.weight;
 $('#advice').hidden=c.body===recommended;
 $('#advice').textContent=({flat:'Выбрать платформу',cool:'Выбрать рефрижератор',box:'Выбрать фургон'})[recommended];
 $('#reason').textContent=c.body===recommended?body.reason:'Для этого груза предлагаем другой кузов. '+bodies[recommended].reason;
 $('#reason').classList.toggle('alternative',c.body!==recommended);
 $('#places').textContent=c.count+' из 14 мест';
 $('#mass').textContent=kg(weight(c))+' / '+kg(body.limit);
 const diff=body.limit-weight(c);
 $('.summary').dataset.warn=diff<0;
 $('.meter i').style.width=Math.min(100,100*weight(c)/body.limit)+'%';
 $('#limit').textContent=diff<0?'Превышение на '+kg(-diff)+'. Уменьшите вес или количество палет.':'Запас по массе в примере — '+kg(diff);
 for(const b of all('[data-step]'))b.disabled=+b.dataset.step<0?c.count===1:c.count===14;
 $('#alert').hidden=diff>=0;
 $('#alert').textContent=diff<0?'Проверьте вес. Превышение на '+kg(-diff):'';

 scene?.update(c,cut);
}
update();
function revealLoad(show){
 const panel=$('.controls');
 if(panel.scrollHeight===panel.clientHeight)return;
 panel.scrollTo({top:show?panel.scrollHeight:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
function toggleCargo(show){
 cut=show;
 selectView(cut?'load':'hero');
 update();
}
$('#cut').onclick=()=>{toggleCargo(!cut);revealLoad(cut)};
for(const b of all('[data-view]'))b.onclick=()=>{
 const key=b.dataset.view;
 const wasCut=cut;cut=key==='top';selectView(key);update();
 if(cut||wasCut)revealLoad(cut);
};
$('#plus').onclick=()=>scene?.scale(-.1);
$('#minus').onclick=()=>scene?.scale(.1);
for(const b of all('[data-slot]'))b.onclick=()=>{active=+b.dataset.slot;update()};
function bodyChoice(key){
 current().body=key;
 if(cut){cut=false;selectView('hero')}
 update();
}
for(const b of all('[data-body]'))b.onclick=()=>bodyChoice(b.dataset.body);
$('#advice').onclick=()=>bodyChoice(recommendation[current().kind]);
$('#kind').onchange=e=>{
 const c=current();c.kind=e.target.value;
 bodyChoice(recommendation[c.kind]);
};
function quantity(n){
 current().count=Math.min(14,Math.max(1,n));
 if(!cut)toggleCargo(true);else update();
}
for(const btn of all('[data-step]'))btn.onclick=()=>quantity(current().count+Number(btn.dataset.step));
for(const key of ['count','weight']){
 const input=$('#'+key);
 input.oninput=()=>{
  if(!input.validity.valid){

   $('#limit').textContent=key==='count'?'Введите от 1 до 14 палет.':'Введите вес от 1 до 9 999 кг.';
   $('.summary').dataset.warn='true';
   $('#quote').disabled=$('#compare').disabled=true;
   return;
  }
  if(key==='count')quantity(input.valueAsNumber);
  else{current().weight=input.valueAsNumber;update()}
 };
 input.onblur=()=>{if(!input.validity.valid){input.value=current()[key];update()}};
}
const dialog=$('dialog');
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{
 const r=dialog.getBoundingClientRect();
 if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
};
function show(step,title,content){
 $('#step').textContent=step;$('#modalTitle').textContent=title;
 $('#content').innerHTML=content;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;$('#close').focus({preventScroll:true});
}
function details(c){
 const reason=[];
 if(c.body!==recommendation[c.kind])reason.push('Уточнить тип кузова');
 if(weight(c)>bodies[c.body].limit)reason.push('Превышение на '+kg(weight(c)-bodies[c.body].limit));
 return {
  'Груз':$('#kind option[value='+c.kind+']').textContent,
  'Кузов':bodies[c.body].short,
  'Кабина':colors[c.color],
  'Палеты':c.count+' × '+kg(c.weight),
  'Общий вес':kg(weight(c)),
  'Лимит в демо':kg(bodies[c.body].limit),
  'Проверка':reason.join('. ')||'В пределах примера'
 };
}
function table(columns,heads){
 const heading=heads?'<thead><tr><th>Параметр</th>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead>':'';
 return '<table>'+heading+'<tbody>'+Object.keys(columns[0]).map(key=>{
  const diff=columns.length===2&&columns[0][key]!==columns[1][key];
  return '<tr class="'+(diff?'diff':'')+'"><th scope="row">'+key+'</th>'+columns.map(col=>'<td>'+col[key]+'</td>').join('')+'</tr>';
 }).join('')+'</tbody></table>';
}
$('#compare').onclick=()=>{
 show('Грузовой транспорт','Сравнение вариантов',
  table(slots.map(details),['Вариант A','Вариант B'])+
  '<div class="versions"><button data-pick="0">Выбрать A</button><button data-pick="1">Выбрать B</button></div>'+
  '<p>Указаны условные ограничения для демонстрации подбора. Параметры конкретного шасси проверяет специалист.</p>');
 for(const b of all('[data-pick]'))b.onclick=()=>{
  active=+b.dataset.pick;dialog.close();update();
 };
};
let units=blocksDemo?3:1,period=blocksDemo?'По согласованию':'В течение месяца';
function request(){
 show('Демо · Покупатель', 'Запрос предложения',
  '<p>'+variant(active)+' · '+bodies[current().body].short+' · '+kg(weight(current()))+'. Посмотрите, какие данные получит отдел продаж.</p>'+
  '<form><label>Количество машин<input type="number" min="1" max="999" required value="'+units+'" inputmode="numeric"></label>'+
  '<label>Желаемый срок поставки<select><option>В течение месяца</option><option>В течение квартала</option><option>По согласованию</option></select></label>'+
  '<button class="primary">Что увидит менеджер? <span>→</span></button></form><p>Это демонстрация. Данные продавцу не отправляются.</p>');
 $('form select').value=period;
 $('form').onsubmit=e=>{
  e.preventDefault();
  units=$('form input').valueAsNumber;period=$('form select').value;
  const summary={'Количество':units+' шт.','Срок':period,...details(current())};
  show('Демо · Отдел продаж','Что получит ваш менеджер',
   table([summary])+'<p>'+nextQuestion()+' Данные не отправлены.</p>'+
   '<a href="./?from=truck#brief" class="primary discuss">Обсудить сайт для моей компании <span>↗</span></a>'+
   '<div class="actions"><button id="edit" class="link">Изменить</button><button id="copy" class="link">Скопировать заявку</button></div><div role="status" id="result"></div>');
  $('#content .discuss').href=briefURL.href;
  $('#edit').onclick=request;

  $('#copy').onclick=async()=>{
   const text='Демонстрационная заявка на подбор грузовика\n'+describe(summary);
   try{await navigator.clipboard.writeText(text);$('#result').textContent='Заявка скопирована'}
   catch{
    const field=document.createElement('textarea');field.readOnly=true;field.value=text;
    field.setAttribute('aria-label','Текст заявки для копирования');
    $('#result').replaceChildren(field);field.select();
   }
  };
 };
}
function describe(obj){return Object.entries(obj).map(([k,v])=>k+' — '+v).join('\n')}
function nextQuestion(){
 const c=current();
 if(weight(c)>bodies[c.body].limit)return 'До расчёта нужно уточнить массу груза и подобрать шасси с подходящей грузоподъёмностью.';
 if(c.body!==recommendation[c.kind])return 'Выбран другой кузов. Менеджер уточнит, почему он нужен и подходит ли он под условия перевозки.';
 return {
  food:'Менеджер уже знает объём заказа. Осталось уточнить температуру и длительность перевозки.',
  goods:'Менеджер уже знает объём заказа. Теперь можно уточнить габариты коробок и условия разгрузки.',
  blocks:'Менеджер уже знает объём заказа. Теперь можно уточнить условия разгрузки и проверить характеристики шасси.'
 }[c.kind];
}
$('#quote').onclick=request;

const body=document.body,stage=$('#stage');
const prefersStill=matchMedia('(prefers-reduced-motion: reduce)');
const descriptions={
 overview:['Устройство фургона','Поверните модель или выберите узел.','Как устроен грузовик','Выберите номер на схеме. Размеры и устройство показаны условно.'],
 motor:['Силовой агрегат','Кабина наклонена для доступа к двигателю.','Что находится под кабиной','Золотым выделены блок двигателя, радиатор и выпускной коллектор.'],
 drive:['Привод','Поверните модель, чтобы проследить путь от двигателя до осей.','Передача крутящего момента','В этом примере коробка передач связана карданным валом с двумя задними мостами.'],
 cargo:['Грузовой отсек','В примере занято 8 из 14 мест.','Два ряда по семь мест','Измените количество палет и их вес в подборе грузовика.']
};
function dimension(index,a,b,label){
 const el=all('#dimensions g')[index];
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
 el.style.display=len<115?'none':'';
 if(len<115)return;
 const dx=10*(b[1]-a[1])/len,dy=10*(a[0]-b[0])/len;
 const tick=([x,y])=>'M'+(x-dx)+' '+(y-dy)+'l'+(dx*2)+' '+(dy*2);
 el.querySelector('path').setAttribute('d','M'+a.join(' ')+'L'+b.join(' ')+tick(a)+tick(b));
 const text=el.querySelector('text');
 text.setAttribute('transform','translate('+((a[0]+b[0])/2)+' '+((a[1]+b[1])/2+6)+')');
 text.textContent=label;
}
function project(key,screen,points){
 for(const pin of all('[data-pin]')){
  const [x,y]=screen(points[pin.dataset.pin]);
  pin.style.left=x/15.36+'%';pin.style.top=y/10.24+'%';
 }
 const load=key==='cargo';
 if(key==='overview'||load){
  dimension(0,screen([-1.86,4.19,1.24]),screen([4.38,4.19,1.24]),'6,24 м');
  dimension(1,screen([4.67,1.24,1.24]),screen([4.67,3.82,1.24]),'≈ 2,6 м');
 }
}
function part(key,snap=false){
 for(const b of all('[data-part]'))press(b,b.dataset.part===key);
 $('.pins').hidden=key!=='overview';
 $('#dimensions').toggleAttribute('hidden',!['overview','cargo'].includes(key));
 const [title,sub,caption,description]=descriptions[key];
 $('#headline').textContent=title;$('#subhead').textContent=sub;
 $('#caption-title').textContent=caption;$('#caption-body').textContent=description;
 scene.inspect(key,project,snap);
}
let loading,working=false;
function failure(){
 $('#loading').hidden=false;
 $('#loading').innerHTML='Для осмотра нужен WebGL 2. Подбор и сравнение доступны без 3D.<button onclick="location.reload()">Повторить</button>';
 $('#notice').textContent='3D недоступно. Можно перейти в подбор.';
}
async function init(){
 const [,engine]=await Promise.all([document.fonts.load('32px Meridiam','МЕРИДИАМ').catch(()=>{}),import('./studio.min.js')]);
 scene=engine.mount(stage,()=>selectView(''));
 scene.update(current(),cut);
 if(view)scene.angle(view);
 $('#loading').hidden=true;
 $('#stage canvas').addEventListener('webglcontextlost',()=>{scene=null;failure()});
}
function sweep(reverse){
 if(prefersStill.matches)return;
 const lens=$('.lens');
 return new Promise(resolve=>{
  let start;
  const frame=t=>{
   start??=t;
   const f=prefersStill.matches?1:Math.min(1,(t-start)/1550);
   const amount=(1-Math.cos(f*Math.PI))/2;
   lens.style.setProperty('--p',(-6+112*(reverse?1-amount:amount))+'%');
   if(f<1)requestAnimationFrame(frame);else resolve();
  };
  requestAnimationFrame(frame);
 });
}
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const intro=['Промтоварный фургон','Три оси. До 14 палет.','От внешнего вида к устройству','Загляните под кабину и изучите схему загрузки.'];
async function changeMode(next){
 const was=body.dataset.mode;
 if(working||next===was)return;
 working=true;
 $('#notice').textContent='';
 try{
  if(next!=='photo'){
   $('#notice').textContent='Подготовка 3D…';
   try{await (loading??=init())}catch(error){console.error(error);failure()}
   if(!scene&&next==='tech'){failure();return}
   $('#notice').textContent='';
  }
  const scan=scene&&((was==='photo'&&next==='tech')||(was==='tech'&&next==='photo'));
  stage.inert=true;
  if(scan){
   const reverse=next==='photo';
   body.classList.add('aligning');
   part('overview',true);
   await nextFrame();
   body.classList.remove('aligning');
   $('.lens').style.setProperty('--p',reverse?'106%':'-6%');
   body.classList.add('scanning');
   await sweep(reverse);
  }
  body.dataset.mode=next;
  body.classList.remove('scanning');
  if(next==='config'){
   scene?.inspect(null,null);
   update();
  }else if(next==='tech'){
   if(!scan)part('overview',true);
   $('#overline').textContent='Инженерная схема';
   $('#explore').innerHTML='Собрать грузовик <span>→</span>';
  }else{
   ['headline','subhead','caption-title','caption-body'].forEach((id,i)=>$('#'+id).textContent=intro[i]);
   $('#overline').textContent='Грузовой транспорт   /   Концепт';
   $('#explore').innerHTML='Изучить устройство <span>→</span>';
  }
  stage.inert=next==='photo';
  for(const button of all('[data-mode-switch]'))press(button,button.dataset.modeSwitch===next);
 }finally{working=false}
}
for(const b of all('[data-mode-switch]'))b.onclick=()=>changeMode(b.dataset.modeSwitch);
for(const b of all('[data-pin],[data-part]'))b.onclick=()=>{
 if(working||!scene)return;
 const key=b.dataset.pin||b.dataset.part;
 part(key);if(b.dataset.pin)$('[data-part='+key+']').focus({preventScroll:true});
};
$('#explore').onclick=()=>changeMode(body.dataset.mode==='photo'?'tech':'config');
if(location.hash==='#config')changeMode('config');
