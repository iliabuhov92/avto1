// Each scenario names a concrete choice, the handoff to sales and a useful comparison.
;(()=>{
 const sectors=['Автомобили','Грузовой транспорт','Спецтехника']
 const catalog=[
 [
 ['Автосалоны','Витрина автомобилей в наличии','Покупатель сравнит комплектации и выберет машину для тест-драйва.','модель, комплектация и удобное время визита','оснащение двух версий одной модели'],
 ['Импорт автомобилей','Подбор машины под бюджет','Покупатель задаст бюджет и страну покупки, увидит состав затрат и запросит расчёт доставки.','бюджет, модель, год и город доставки','состав расходов на примере двух предложений'],
 ['Детейлинг','Сравнение покрытий','Клиент увидит сатин и глянец на одном кузове и выберет зоны оклейки.','модель, покрытие и зоны оклейки','блики на одной двери при одинаковом освещении'],
 ['Автосервисы','Интерактивная запись на сервис','Клиент укажет автомобиль и выберет на схеме узел, который его беспокоит. Мастер уточнит симптомы.','модель, узел, описание проблемы и время визита','состав работ для осмотра и для замены узла'],
 ['Тюнинг','Конфигуратор доработок','Владелец сравнит вид машины до и после установки обвеса и выберет детали.','модель автомобиля, выбранные детали и пожелания по монтажу','изменения силуэта после установки обвеса'],
 ['Автозапчасти','Подбор деталей по автомобилю','Покупатель выберет машину, найдёт деталь на схеме и запросит проверку совместимости.','автомобиль, модификация и артикул','отличия оригинальной детали и аналога по данным поставщика'],
 ['Шинные центры','Подбор шин и запись на монтаж','Клиент задаст размер и сезон, сравнит протектор и выберет время визита.','типоразмер, сезон, количество и время монтажа','рисунок протектора и назначение каждой модели'],
 ['Прокат автомобилей','Каталог с календарём аренды','Клиент укажет даты, сравнит условия и запросит бронь машины нужного класса.','даты, класс и место выдачи','лимит пробега, залог и условия выдачи']
 ],[
 ['Грузоперевозки','Планировщик загрузки','Грузоотправитель увидит заполнение кузова, укажет маршрут и запросит ставку.','число палет, масса, маршрут и способ погрузки','вместимость двух типов кузова для одной партии'],
 ['Производство прицепов','Конфигуратор полуприцепа','Заказчик выберет тип груза, размеры платформы и дополнительное оснащение.','тип груза, габариты и опции','варианты бортов и способы доступа к грузу'],
 ['Логистика','Подбор маршрута доставки','Клиент задаст пункты отправки и назначения, сроки и условия перевозки.','маршрут, даты, объём и особые условия','этапы прямой и сборной доставки'],
 ['Грузовые СТО','Запись на обслуживание автопарка','Механик отметит нужные работы, число машин и допустимое время простоя.','модели, количество машин, работы и даты','операции в разных пакетах обслуживания'],
 ['Продажа тягачей','Сравнение тягачей','Покупатель задаст тип рейсов и сравнит кабины и характеристики подходящих моделей.','тип перевозки, требования к машине и размер партии','оснащение кабин для городских и дальних рейсов'],
 ['Запчасти для грузовиков','Каталог узлов и аналогов','Механик найдёт узел по схеме и отправит номера деталей для проверки.','модель тягача, узел и номера деталей','место установки и маркировку деталей'],
 ['Аренда грузовиков','Подбор машины под груз','Клиент выберет кузов по габаритам груза и уточнит, нужен ли водитель.','тип кузова, размеры груза, даты и водитель','размеры проёма и высоту кузова'],
 ['Переоборудование','Подбор надстройки на шасси','Заказчик укажет шасси и задачу, сравнит варианты надстройки и запросит проверку инженера.','шасси, назначение, габариты и оснащение','компоновку кузова до и после переоборудования']
 ],[
 ['Аренда техники','Подбор техники по виду работ','Арендатор выберет работу, увидит подходящую оснастку и запросит технику на нужные даты.','работа, оснастка, адрес и срок аренды','работу одного погрузчика с ковшом, вилами и щёткой'],
 ['Строительство','Подбор техники для объекта','Прораб укажет вид работ, условия подъезда и объём работ для оценки подрядчиком.','объект, объём работ, ограничения и сроки','последовательность работ и роль каждой машины на объекте'],
 ['Добыча и карьеры','Подбор оборудования для карьера','Инженер задаст материал, объём и режим работы для обсуждения производительности.','материал, объём, условия и режим работы','цикл погрузки и разгрузки в условиях карьера'],
 ['Производство техники','Интерактивная линейка машин','Покупатель сравнит модификации и передаст инженеру требования к комплектации.','назначение, модификация и требования к оснащению','устройство рабочего узла и доступ к обслуживанию'],
 ['Сельхозтехника','Подбор машины под сезон','Аграрий задаст операцию, культуру и площадь, чтобы запросить подходящую комплектацию.','операция, культура, площадь и период работ','ширину захвата и назначение агрегатов'],
 ['Дорожная техника','Подбор техники под этап работ','Подрядчик выберет этап, тип покрытия и протяжённость участка.','этап, покрытие, размеры участка и сроки','задачи машин на разных этапах укладки'],
 ['Навесное оборудование','Подбор оснастки по машине','Владелец выберет базовую машину и работу, затем запросит подтверждение совместимости.','модель машины, крепление и задача','присоединительные размеры и рабочую часть оснастки'],
 ['Сервис и ремонт','Заявка на выезд механика','Клиент отметит узел на схеме, опишет проблему и укажет расположение техники.','машина, симптомы, адрес и срочность','расположение узлов и точек осмотра']
 ]]
 const goals=[
  ['Привлекать новых клиентов','Страница для рекламы','Свяжем предложение в объявлении с первым экраном и дадим перейти к подбору в один шаг.','Доля посетителей из рекламы, оставивших подходящую заявку.'],
  ['Объяснить ценность продукта','Презентация продукта','Разберём на конкретном примере ', 'Доля посетителей, которые после просмотра запрашивают расчёт или консультацию.'],
  ['Упростить выбор','Пошаговый подбор','Оставим только важные для выбора параметры. Перед обращением клиент увидит итог и сможет его исправить.','Сколько человек из тех, кто начал подбор, дошли до результата.'],
  ['Автоматизировать приём заявок','Заявка с передачей в CRM','Сверим поля с вашим процессом продаж. Если CRM поддерживает интеграцию, создадим в ней карточку обращения.','Доля заявок, по которым менеджер может ответить без уточняющего звонка.'],
  ['Выделиться среди конкурентов','Интерактивная витрина','Предложим клиенту самому изучить ', 'Сравним долю заявок с интерактивной и обычной страниц при сопоставимом трафике.']
 ]
 const assets=[
  ['Действующий сайт','Проверим, как встроить пример в ваш сайт.'],
  ['Каталог или прайс','Возьмём из каталога одну позицию и сверим её параметры с менеджером.'],
  ['Фотографии','Подберём снимки одного продукта и проверим, каких ракурсов не хватает.'],
  ['3D-модели','Проверим файлы и подготовим облегчённую сцену для телефона.'],
  ['Пока только идея','Начнём с типичного вопроса клиента и наброска экранов. Определим, какие материалы понадобятся.']
 ]
 const body=$('#fitBody'),box=$('#finder'),plate=$('.schematic')
 const narrow=matchMedia('(max-width:860px)')
 function positionDrawing(){
  const markets=body.querySelector('.markets')
  if(narrow.matches&&markets)markets.after(plate)
  else if(plate.parentElement!==$('.fitIntro'))$('.fitIntro .exampleJump').before(plate)
 }
 narrow.addEventListener('change',positionDrawing)
 let group=0,profile=null,goal=null,stock=new Set(),step=0,plan=null
 const btn=(label,attr,selected=null)=>'<button type="button" '+attr+(selected===null?'':' aria-pressed="'+selected+'"')+'>'+label+'</button>'
 const arrow='<span aria-hidden="true">↗</span>'
 const change=()=>btn('← Назад','data-prev class="prev"')
 function headline(label){return '<h3 tabindex="-1" id="fitQuestion">'+label+'</h3>'}
 function calculate(){
  const [title,format,path,fields,detail]=catalog[group][profile]
  const [objective,output,tactic,kpi]=goals[goal]
  const keys=[...stock].sort(),supplies=keys.map(i=>assets[i][0]).join(', ')
  const approach=goal===1||goal===4?tactic+detail+'.':tactic
  const requests=['Нужна страница для рекламной кампании.', 'В презентации важно показать '+detail+'.', 'Нужен пошаговый подбор с проверкой перед отправкой.', 'Нужна передача заявок в CRM.', 'Хочу, чтобы клиент мог сам изучить '+detail+'.']
  const first=keys.map(i=>assets[i][1]).join(' ')
  const context=sectors[group]+' / '+title+'. Цель — '+objective.toLowerCase()+'. '+(stock.has(4)?'Пока есть только идея.':'В наличии — '+supplies.toLowerCase()+'.')
  const idea='Предлагаю обсудить проект «'+format+'». '+requests[goal]+' '+path+' Данные для менеджера — '+fields+'.'
  return {id:['fit',group,profile,goal,...keys].join('-'),sector:group,idea,context,title,format,path,fields,objective,output,approach,kpi,first,supplies}
 }
 // Browsing demos can initialise a new selector but cannot replace answers.
 let explicit=false,preview=null
 window.studioPlan=()=>plan
 window.chosenSector=()=>explicit||step?group:preview
 window.syncExample=()=>{if((explicit||step)&&area!==group)choose(group)}
 window.previewSector=i=>{
  if(step||explicit)return
  preview=group=i;render(false)
 }
 function selectSector(i){
  explicit=true
  if(group!==i){
   group=i;step=0;profile=goal=null;stock.clear()
   render(false)
  }
  window.syncExample()
 }
 $$('[data-sector-link]').forEach(b=>b.onclick=e=>{
  e.preventDefault()
  selectSector(+b.dataset.sectorLink)
  navigate(narrow.matches?'#finder':'#solutions')
 })
 function render(focus=true){
  plan=null
  plate.dataset.sector=group
  $('#stepName').textContent=step<3?'Вопрос '+(step+1)+' из 3':'Предварительная концепция'
  $$('#meter i').forEach((el,i)=>el.classList.toggle('on',i<=step))
  const item=catalog[group][profile]
  $('#concept').innerHTML=['Получить концепцию','Продолжить подбор','Продолжить подбор','Открыть концепцию'][step]+' <i>↗</i>'
  if(step===0){
   body.innerHTML=headline('Чем занимается компания?')+
    '<div class="markets" role="group" aria-label="Отрасль">'+sectors.map((str,i)=>btn(str,'data-group-fit="'+i+'"',i===group)).join('')+'</div>'+
    '<div class="businessList" role="group" aria-label="Направление">'+catalog[group].map(([title],i)=>btn(title+arrow,'data-profile="'+i+'"',profile===i)).join('')+'</div>'+
    btn('Моего направления нет '+arrow,'class="textlink" data-other')
  }else if(step===1){
   body.innerHTML=headline('Что для вас важнее всего?')+
    '<p class="fitSummary"><b>'+item[0]+' · '+item[1]+'</b>'+item[2]+'</p>'+
    '<div class="businessList goals">'+goals.map(([title],i)=>btn(title+arrow,'data-goal="'+i+'"',goal===i)).join('')+'</div>'+change()
  }else if(step===2){
   body.innerHTML=headline('Что у вас уже есть?')+
    '<p class="fitSummary">'+item[0]+' · '+goals[goal][0]+'</p><p class="tip">Можно отметить несколько вариантов.</p>'+
    '<div class="supplies">'+assets.map(([title],i)=>btn('<i aria-hidden="true"></i>'+title,'data-stock="'+i+'"',stock.has(i))).join('')+'</div>'+
    '<div class="fitActions">'+change()+btn('Показать решение <i>→</i>','class="action" data-compute'+(stock.size?'':' disabled'))+'</div>'
  }else{
   plan=calculate()
   body.innerHTML='<p class="resultFor">'+plan.title+' · '+plan.objective+'</p>'+headline(plan.format)+
    '<p class="path">'+plan.path+'</p>'+
    '<dl>'+[[plan.output,plan.approach],['Что получит менеджер',plan.fields[0].toUpperCase()+plan.fields.slice(1)+'.'],['С чего начнём',plan.first],['Как оценим результат',plan.kpi]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'+
    '<div class="fitActions">'+btn('Обсудить решение <i>↗</i>','id="discussPlan" class="action"')+btn('Изменить ответы','class="prev" data-prev')+btn('Начать заново','class="prev" data-reset')+'</div>'
  }
  positionDrawing()
  if(focus){
   const q=$('#fitQuestion')
   q.focus({preventScroll:true})
   const bounds=box.getBoundingClientRect()
   if(bounds.top<header.offsetHeight||bounds.bottom>innerHeight-10)box.scrollIntoView({block:'start',behavior:'instant'})
  }
 }
 box.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if('groupFit' in d){
   selectSector(+d.groupFit)
   box.querySelector('[data-group-fit="'+group+'"]').focus({preventScroll:true})
   if(narrow.matches&&plate.getBoundingClientRect().bottom>innerHeight-76){
    box.querySelector('.markets').scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'})
   }
   return
  }
  if('other' in d){openBrief(b,{id:'other',sector:3,context:'',idea:''});return}
  if('stock' in d){
   const k=+d.stock
   if(stock.has(k))stock.delete(k)
   else{if(k===4)stock.clear();else stock.delete(4);stock.add(k)}
   box.querySelectorAll('[data-stock]').forEach(el=>el.setAttribute('aria-pressed',stock.has(+el.dataset.stock)))
   box.querySelector('[data-compute]').disabled=!stock.size
   return
  }
  if('profile' in d){selectSector(group);profile=+d.profile;step=1}
  else if('goal' in d){goal=+d.goal;step=2}
  else if('compute' in d&&stock.size){step=3;window.syncExample()}
  else if('prev' in d)step--
  else if('reset' in d){step=group=0;explicit=false;preview=null;profile=goal=null;stock.clear();if(area)choose(0)}
  else if(b.id==='discussPlan'){openBrief(b,plan);return}
  else return
  render()
 })
 render(false)
 $('#concept').onclick=e=>{
  e.preventDefault()
  if(step===0)navigate('#solutions')
  else navigate('#finder')
 }
 const formats=[
 ['Сайт для продаж','Привлечь клиентов на конкретную услугу','Для импорта автомобилей покажем путь от выбора страны до выдачи машины, состав затрат и форму запроса под бюджет.','M3 4h26v24H3zM3 10h26M7 7h1m3 0h1M8 16h7m-7 5h5m6 2 6-7m-6 0h6v6'],
 ['Интерактивный каталог','Помочь покупателю найти нужную позицию','В каталоге запчастей свяжем схему узла с артикулами и добавим запрос на подбор аналога или проверку совместимости.','M3 3h10v10H3zM19 3h10v10H19zM3 19h10v10H3zM24 18v12m-6-6h12'],
 ['3D-конфигуратор','Дать сравнить комплектации','Для производителя прицепов соберём на одной модели варианты бортов, осей и креплений. Передадим выбранную комплектацию инженеру.','M16 2 29 9v14l-13 7L3 23V9zM3 9l13 7 13-7m-13 7v14M9 6l13 7v6'],
 ['Цифровой шоурум','Представить технику дистанционно','Покажем рабочие узлы и кабину машины. Добавим крупные планы, пояснения специалиста и запрос на демонстрацию.','M3 12V4h8m10 0h8v8m0 8v8h-8m-10 0H3v-8M5 16q11-14 22 0Q16 30 5 16ZM16 12a4 4 0 1 0 .01 8A4 4 0 1 0 16 12'],
 ['Онлайн-калькулятор','Подготовить предварительный расчёт','Для перевозчика соберём маршрут, массу и объём. По согласованным тарифам покажем ориентир стоимости и передадим параметры диспетчеру.','M6 3h20v26H6zM10 8h12v4H10zM10 18h4m-2-2v4m6-2h4m-12 5 4 4m0-4-4 4m8-4h4m-4 3h4'],
 ['Система бронирования','Согласовать время и ресурсы','Для сервиса добавим выбор услуги и свободного времени. Сверим доступность с расписанием постов и предусмотрим подтверждение записи.','M4 6h24v23H4zM10 3v6m12-6v6M4 13h24M10 21l4 4 8-8'],
 ['Личный кабинет','Упростить повторные заказы','Для автопарка предусмотрим список машин, историю работ, документы и повторную заявку на обслуживание по выбранной машине.','M3 5h26v22H3zM18 12h7m-7 5h7m-7 5h4M10 10a3 3 0 1 0 .01 6A3 3 0 1 0 10 10M6 23q4-9 8 0'],
 ['Интеграция с CRM','Сохранить выбор клиента для отдела продаж','Согласуем поля, источник обращения и ответственного. Проверим на тестовой заявке, как выбранные параметры попадают в сделку.','M3 3h9v8H3zM20 21h9v8h-9zM8 11v14h12m-4-4 4 4-4 4M24 21V7H12m4-4-4 4 4 4']
 ]
 const outcomes=[
  ['Клиенты не указывают бюджет покупки', 'Доля обращений с бюджетом и городом доставки.'],
  ['Менеджеры тратят время на поиск артикула', 'Время от запроса до подбора детали.'],
  ['Покупателю трудно сравнить комплектации', 'Доля запросов с готовой комплектацией.'],
  ['Клиент не может приехать на осмотр', 'Сколько посетителей после обзора запрашивают показ.'],
  ['Диспетчер каждый раз уточняет маршрут', 'Время от первого обращения до расчёта.'],
  ['Запись требует нескольких звонков', 'Доля записей без уточняющего звонка.'],
  ['При каждом заказе заново собирают данные', 'Время на оформление повторной заявки.'],
  ['Обращения теряются между отделами', 'Доля обращений без назначенного менеджера.']
 ]
 $('#formats').innerHTML=formats.map(([name,purpose,example,path],i)=>'<div class="format">'+
  '<button class="formatTitle" aria-expanded="false" aria-controls="format-'+i+'"><svg aria-hidden="true" viewBox="0 0 32 32"><path d="'+path+'"/></svg><span>'+name+'<span>'+outcomes[i][0]+'</span></span><i aria-hidden="true">+</i></button>'+
  '<div class="formatText" id="format-'+i+'" hidden><p>'+example+'</p><p class="metric"><b>Что проверить</b> '+outcomes[i][1]+'</p>'+btn('Обсудить формат '+arrow,'class="textlink" data-format="'+i+'"')+'</div></div>').join('')
 $('#formats').addEventListener('click',event=>{
  const b=event.target.closest('button')
  if(!b)return
  if(b.classList.contains('formatTitle')){
   const panel=document.getElementById(b.getAttribute('aria-controls'))
   panel.hidden=!panel.hidden
   b.setAttribute('aria-expanded',!panel.hidden)
   return
  }
  const [name,purpose]=formats[+b.dataset.format]
  openBrief(b,{id:'format-'+b.dataset.format+'-'+(plan?.id??window.chosenSector()??3),sector:window.chosenSector()??3,
   context:plan?.context||'',idea:'Интересует формат «'+name+'». Задача — '+purpose.toLowerCase()+'.'})
 })
})()
