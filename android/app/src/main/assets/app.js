/* Голосовые задачи — логика приложения
   Хранение: localStorage, ключ voiceTasks_v1
   Приложение не даёт советов и не принимает решений — только выполняет команды. */

const STORAGE_KEY = 'voiceTasks2_v1';
const THEME_KEY = 'voiceTasks2_theme_v1';
const PLANNER_VERSION = '2.1.0-dev1';
function getAndroidBridge(){ return (window.AndroidBridge && typeof window.AndroidBridge === 'object') ? window.AndroidBridge : null; }
function hasNativeAlarm(){ const b=getAndroidBridge(); return !!(b && (typeof b.scheduleAlarm==='function' || typeof b.setAlarm==='function')); }
function getAndroidCoreVersion(){ const b=getAndroidBridge(); if(!b) return null; try{ if(typeof b.getCoreVersion==='function') return String(b.getCoreVersion()||'').trim()||null; }catch(e){} return null; }

/* ---------- Хранилище ---------- */
function loadTasks(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){ return []; }
}
function saveTasks(tasks){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
let tasks = loadTasks();

function uid(){
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

/* ---------- Язык (RU / UK / EN) ---------- */
const LANG_KEY = 'voiceLang2_v1';
function getLang(){
  return localStorage.getItem(LANG_KEY) || 'ru';
}
function setLang(code){
  localStorage.setItem(LANG_KEY, code);
}
const UI_TRANSLATIONS={"Голосовые задачи 2":["Голосові завдання 2","Voice Tasks 2"],"Активные":["Активні","Active"],"Выполненные":["Виконані","Completed"],"Удалить все выполненные":["Видалити всі виконані","Delete all completed"],"Пока пусто. Скажите или напишите задачу ниже.":["Поки порожньо. Скажіть або напишіть завдання нижче.","No tasks yet. Say or type a task below."],"Голосовой ввод":["Голосове введення","Voice input"],"Добавить":["Додати","Add"],"Редактировать задачу":["Редагувати завдання","Edit task"],"Текст":["Текст","Text"],"Дата":["Дата","Date"],"Время (необязательно)":["Час (необов’язково)","Time (optional)"],"Будильник сработает в дату и время задачи.":["Будильник спрацює в дату й час завдання.","The alarm will ring at the task date and time."],"Отмена":["Скасувати","Cancel"],"Сохранить":["Зберегти","Save"],"Удалить все выполненные?":["Видалити всі виконані?","Delete all completed tasks?"],"Все выполненные задачи будут удалены. Действие нельзя отменить.":["Усі виконані завдання буде видалено. Цю дію не можна скасувати.","All completed tasks will be deleted. This cannot be undone."],"Удалить все":["Видалити всі","Delete all"],"Удалить задачу?":["Видалити завдання?","Delete task?"],"Действие нельзя отменить.":["Цю дію не можна скасувати.","This cannot be undone."],"Удалить":["Видалити","Delete"],"Меню":["Меню","Menu"],"Экспорт в файл":["Експорт у файл","Export to file"],"Импорт из файла":["Імпорт із файлу","Import from file"],"Версия приложения":["Версія застосунку","App version"],"Сейчас":["Зараз","Now"],"без времени":["без часу","no time"],"Редактировать":["Редагувати","Edit"],"Вернуть":["Повернути","Restore"],"Выполнено":["Виконано","Complete"],"Будильник активен — отключить":["Будильник активний — вимкнути","Alarm on — turn off"],"Будильник сработал — изменить задачу":["Будильник спрацював — змінити завдання","Alarm triggered — edit task"],"Будильник выключен — изменить просроченную задачу":["Будильник вимкнений — змінити прострочене завдання","Alarm off — edit overdue task"],"Активировать будильник":["Активувати будильник","Enable alarm"],"⏰ Будильник активен — отключить":["⏰ Будильник активний — вимкнути","⏰ Alarm on — turn off"],"⏰ Активировать будильник":["⏰ Активувати будильник","⏰ Enable alarm"],"Для будильника нужно указать будущее время. Задача сохранена.":["Для будильника вкажіть майбутній час. Завдання збережено.","An alarm needs a future time. Task saved."],"Для будильника укажите дату и время задачи":["Для будильника вкажіть дату й час завдання","Set the task date and time for an alarm"],"Без названия":["Без назви","Untitled"],"Будильник отключён: нет даты или времени":["Будильник вимкнено: немає дати або часу","Alarm disabled: date or time missing"],"Выполненные задачи удалены":["Виконані завдання видалено","Completed tasks deleted"],"Задача добавлена":["Завдання додано","Task added"],"Голос недоступен. Введите задачу текстом.":["Голос недоступний. Введіть завдання текстом.","Voice unavailable. Type your task instead."],"Не удалось распознать голос":["Не вдалося розпізнати голос","Speech recognition failed"],"Голосовой ввод не поддерживается этим браузером":["Голосове введення не підтримується цим браузером","Voice input is not supported by this browser"],"Включить светлую тему":["Увімкнути світлу тему","Switch to light theme"],"Включить тёмную тему":["Увімкнути темну тему","Switch to dark theme"],"Светлая тема":["Світла тема","Light theme"],"Тёмная тема":["Темна тема","Dark theme"],"Импорт завершён. Будильники отключены.":["Імпорт завершено. Будильники вимкнено.","Import complete. Alarms disabled."],"Не удалось прочитать файл":["Не вдалося прочитати файл","Could not read the file"],"Время прошло — срабатывание не подтверждено":["Час минув — спрацювання не підтверджено","Time passed — alarm not confirmed"],"Проверка разрешений":["Перевірка дозволів","Permissions check"],"Микрофон":["Мікрофон","Microphone"],"Уведомления":["Сповіщення","Notifications"],"Точные будильники":["Точні будильники","Exact alarms"],"Полноэкранный сигнал":["Повноекранний сигнал","Full-screen alarm"],"Без ограничений батареи":["Без обмежень батареї","Unrestricted battery"],"Приоритет уведомлений будильника":["Пріоритет сповіщень будильника","Alarm notification priority"],"Разрешено":["Дозволено","Allowed"],"Проверить настройки":["Перевірити налаштування","Check settings"],"Закрыть":["Закрити","Close"],"Некоторые разрешения ограничены":["Деякі дозволи обмежено","Some permissions are restricted"],"Настройки Android могут ограничивать сигналы.":["Налаштування Android можуть обмежувати сигнали.","Android settings may restrict alarms."]};
Object.assign(UI_TRANSLATIONS,{"Журнал будильников":["Журнал будильників","Alarm log"],"Событий пока нет":["Подій поки немає","No events yet"],"Запланирован точно":["Заплановано точно","Exact alarm scheduled"],"Запланирован приблизительно":["Заплановано приблизно","Inexact alarm scheduled"],"Не удалось запланировать будильник":["Не вдалося запланувати будильник","Could not schedule alarm"],"Сигнал получен Android":["Сигнал отримано Android","Alarm received by Android"],"Уведомление передано Android":["Сповіщення передано Android","Notification submitted to Android"],"Запуск звука подтверждён":["Запуск звуку підтверджено","Sound playback started"],"Не удалось запустить звук":["Не вдалося запустити звук","Sound playback failed"],"Не удалось запустить службу":["Не вдалося запустити службу","Alarm service could not start"],"Отменён":["Скасовано","Cancelled"],"Остановлен":["Зупинено","Stopped"],"Уточните дату или время":["Уточніть дату або час","Check the date or time"],"Будильник выключен: укажите будущее время":["Будильник вимкнено: вкажіть майбутній час","Alarm off: choose a future time"],"Текст задачи не изменён":["Текст завдання не змінено","Task text unchanged"]});
function tr(key){const v=UI_TRANSLATIONS[key];return v ? (getLang()==='uk'?v[0]:getLang()==='en'?v[1]:key) : key;}

/* ---------- Разбор фразы: дата / время / текст (RU / UK / EN) ---------- */

// В JS \b не распознаёт кириллицу как "словесный" символ, поэтому границы слов
// собираем вручную через юникодные lookaround-проверки.
function wb(pattern){
  return new RegExp('(?<![\\p{L}\\p{N}_])(?:' + pattern + ')(?![\\p{L}\\p{N}_])', 'iu');
}

function pad2(n){ return String(n).padStart(2,'0'); }
function toISODate(d){ return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`; }
function addDays(base, n){
  const d = new Date(base);
  d.setDate(d.getDate()+n);
  return d;
}

const LANGS=VoiceTaskParser.LANGS;
function currentLangCfg(){return LANGS[getLang()]||LANGS.ru;}
function parsePhrase(raw){return VoiceTaskParser.parse(raw,getLang(),new Date());}

/* ---------- Действия с задачами ---------- */

function addTask({date, time, text, activateAlarm=false}){
  const at = date && time ? new Date(date+'T'+time+':00').getTime() : NaN;
  const alarmEnabled = !!activateAlarm && hasNativeAlarm() && Number.isFinite(at) && at>Date.now();
  const task = { id: uid(), date:date || toISODate(new Date()), time, text, done: false, alarmEnabled, alarmTriggered: false, createdAt: Date.now() };
  tasks.push(task);
  saveTasks(tasks);
  if(alarmEnabled && !scheduleNativeAlarm(task)){task.alarmEnabled=false;saveTasks(tasks);}
  // Порядок задач не меняем: render() по-прежнему сортирует строго по дате/времени.
  // После добавления только прокручиваем экран к новой карточке и кратко подсвечиваем её.
  render({ focusTaskId: task.id });
  return task;
}
function updateTask(id, patch){
  const t = tasks.find(t=>t.id===id);
  if(!t) return;
  Object.assign(t, patch);
  saveTasks(tasks);
  render();
}
function deleteTask(id){
  const existing=tasks.find(t=>t.id===id); if(existing&&existing.alarmEnabled) cancelNativeAlarm(existing);
  tasks = tasks.filter(t=>t.id!==id);
  saveTasks(tasks);
  render();
}
function toggleDone(id){
  const t = tasks.find(t=>t.id===id);
  if(!t) return;
  cancelNativeAlarm(t);
  t.alarmEnabled=false;
  t.alarmTriggered=false;
  t.done = !t.done;
  saveTasks(tasks);
  render();
}

/* ---------- Android bridge: системный будильник ---------- */
function normalizeTask(t){ if(typeof t.alarmEnabled!=='boolean')t.alarmEnabled=false; if(typeof t.alarmTriggered!=='boolean')t.alarmTriggered=false; return t; }
tasks.forEach(normalizeTask);
function taskAlarmTimestamp(t){ if(!t||!t.date||!t.time)return null; const d=new Date(`${t.date}T${t.time}:00`); return Number.isNaN(d.getTime())?null:d.getTime(); }
function scheduleNativeAlarm(t){ if(!hasNativeAlarm()||!t||t.done||!t.alarmEnabled)return false; const ts=taskAlarmTimestamp(t); if(!ts||ts<=Date.now())return false; const b=getAndroidBridge(); try{ if(typeof b.scheduleAlarm==='function'){b.scheduleAlarm(String(t.id),String(t.text||''),Number(ts));return true;} if(typeof b.setAlarm==='function'){b.setAlarm(String(t.id),String(t.text||''),String(t.date),String(t.time));return true;} }catch(e){console.error(e)} return false; }
function cancelNativeAlarm(x){ if(!hasNativeAlarm())return false; const id=typeof x==='object'?x.id:x,b=getAndroidBridge(); try{ if(typeof b.cancelAlarm==='function'){b.cancelAlarm(String(id));return true;} }catch(e){console.error(e)} return false; }
function setAlarmEnabled(id,enabled){ const t=tasks.find(x=>x.id===id); if(!t||t.done)return false; normalizeTask(t); if(enabled){ if(!t.date||!t.time){showToast(tr("Для будильника укажите дату и время задачи"));return false;} const ts=taskAlarmTimestamp(t); if(!ts||ts<=Date.now()){openEdit(t);return false;} t.alarmEnabled=true;t.alarmTriggered=false;saveTasks(tasks);if(!scheduleNativeAlarm(t)){t.alarmEnabled=false;saveTasks(tasks);showToast(tr("Не удалось запланировать будильник"));} }else{ cancelNativeAlarm(t);t.alarmEnabled=false;t.alarmTriggered=false;saveTasks(tasks); } render();return true; }
window.voiceTasksAlarmTriggered=function(taskId){const t=tasks.find(x=>String(x.id)===String(taskId));if(!t||t.done||!t.alarmEnabled)return;normalizeTask(t);t.alarmEnabled=false;t.alarmTriggered=true;saveTasks(tasks);render();};
function syncNativeTriggeredAlarms(){ if(!hasNativeAlarm())return; const b=getAndroidBridge(); if(!b||typeof b.getTriggeredAlarmIds!=='function')return; try{ const ids=JSON.parse(String(b.getTriggeredAlarmIds()||'[]')); let changed=false; ids.forEach(id=>{const t=tasks.find(x=>String(x.id)===String(id));if(t&&!t.done&&t.alarmEnabled){normalizeTask(t);if(!t.alarmTriggered||t.alarmEnabled){t.alarmTriggered=true;t.alarmEnabled=false;changed=true;}}}); if(changed){saveTasks(tasks);render();} }catch(e){console.error(e)} }
window.addEventListener('focus',()=>setTimeout(syncNativeTriggeredAlarms,100));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(syncNativeTriggeredAlarms,100);});
setTimeout(syncNativeTriggeredAlarms,700);

/* ---------- Отрисовка ---------- */

let currentView = 'active';
const listEl = document.getElementById('list');
const emptyEl = document.getElementById('empty');

const DATE_LABELS = {
  ru: {
    noDate:'Без даты',
    weekdaysFull:['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'],
    monthsGenitive:['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
    order: (wd, day, month, year) => `${wd}, ${day} ${month} ${year}`,
  },
  uk: {
    noDate:'Без дати',
    weekdaysFull:['Неділя','Понеділок','Вівторок','Середа','Четвер',"П'ятниця",'Субота'],
    monthsGenitive:['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'],
    order: (wd, day, month, year) => `${wd}, ${day} ${month} ${year}`,
  },
  en: {
    noDate:'No date',
    weekdaysFull:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
    monthsGenitive:['January','February','March','April','May','June','July','August','September','October','November','December'],
    order: (wd, day, month, year) => `${wd}, ${month} ${day}, ${year}`,
  },
};

function dateLabel(iso){
  const L = DATE_LABELS[getLang()] || DATE_LABELS.ru;
  const d = new Date(iso + 'T00:00:00');
  const wd = L.weekdaysFull[d.getDay()];
  const month = L.monthsGenitive[d.getMonth()];
  return L.order(wd, d.getDate(), month, d.getFullYear());
}

function sortKey(t){
  return (t.date || '9999-99-99') + ' ' + (t.time || '99:99');
}

let initialPositionDone = false;

function render(options={}){
  const filtered = tasks.filter(t => currentView==='active' ? !t.done : t.done);
  filtered.sort((a,b)=> sortKey(a) < sortKey(b) ? -1 : sortKey(a) > sortKey(b) ? 1 : 0);

  listEl.innerHTML = '';
  emptyEl.classList.toggle('hidden', filtered.length>0);
  const doneToolbar = document.getElementById('doneToolbar');
  if(doneToolbar) doneToolbar.classList.toggle('hidden', currentView !== 'done' || filtered.length === 0);

  const groups = new Map();
  const noDate = [];
  for(const t of filtered){
    if(!t.date){ noDate.push(t); continue; }
    if(!groups.has(t.date)) groups.set(t.date, []);
    groups.get(t.date).push(t);
  }

  if(noDate.length){
    listEl.appendChild(renderGroup((DATE_LABELS[getLang()]||DATE_LABELS.ru).noDate, noDate, false, null));
  }

  // Сегодняшний пустой блок НЕ создаём. Если на сегодня задач нет,
  // линия «Сейчас» отображается отдельно между прошедшими и будущими датами.
  const todayIso = toISODate(new Date());
  const dates = Array.from(groups.keys()).sort();
  let standaloneNowInserted = false;

  for(const iso of dates){
    if(currentView === 'active' && !groups.has(todayIso) && !standaloneNowInserted && iso > todayIso){
      listEl.appendChild(renderCurrentTimeMarker());
      standaloneNowInserted = true;
    }

    const dayTasks = groups.get(iso);
    listEl.appendChild(renderGroup(dateLabel(iso), dayTasks, dayTasks.some(isOverdue), iso));
  }

  // Если все датированные задачи находятся в прошлом, линия «Сейчас» идёт после них.
  // Если датированных задач нет совсем, она всё равно остаётся ориентиром в активном списке.
  if(currentView === 'active' && !groups.has(todayIso) && !standaloneNowInserted){
    listEl.appendChild(renderCurrentTimeMarker());
  }

  // После DOM-отрисовки выполняем только визуальную навигацию.
  requestAnimationFrame(()=>{
    requestAnimationFrame(()=>{
      if(options.focusTaskId){
        focusNewTask(options.focusTaskId,options.centerEdited===true);
      }else if(!initialPositionDone && currentView === 'active'){
        initialPositionDone = true;
        focusCurrentTime();
      }
    });
  });
}

function currentTimeLabel(){
  const now = new Date();
  const lc={ru:'ru-RU',uk:'uk-UA',en:'en-GB'};
  const wd=new Intl.DateTimeFormat(lc[getLang()]||'ru-RU',{weekday:'short'}).format(now);
  return `${wd} · ${pad2(now.getDate())}.${pad2(now.getMonth()+1)} · ${tr("Сейчас")} ${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
}

function renderCurrentTimeMarker(){
  const marker = document.createElement('div');
  marker.className = 'currentTimeMarker';
  marker.id = 'currentTimeMarker';

  const lineLeft = document.createElement('span');
  lineLeft.className = 'currentTimeLine';
  const label = document.createElement('span');
  label.className = 'currentTimeText';
  label.textContent = currentTimeLabel();
  const lineRight = document.createElement('span');
  lineRight.className = 'currentTimeLine';

  marker.appendChild(lineLeft);
  marker.appendChild(label);
  marker.appendChild(lineRight);
  return marker;
}

function renderGroup(label, items, hasOverdue=false, iso=null){
  const wrap = document.createElement('div');
  wrap.className = 'dayGroup' + (iso === toISODate(new Date()) ? ' todayGroup' : '');
  if(iso) wrap.dataset.date = iso;

  const lbl = document.createElement('div');
  lbl.className = 'dayLabel' + (hasOverdue ? ' overdueDay' : '');
  lbl.textContent = label;
  wrap.appendChild(lbl);

  const todayIso = toISODate(new Date());
  const isToday = iso === todayIso && currentView === 'active';
  const now = new Date();
  const nowHHMM = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  let markerInserted = false;

  for(const t of items){
    // Ставим линию «Сейчас» между прошедшими и будущими задачами сегодняшнего дня.
    // Задачи без времени остаются в своём прежнем месте в конце дня.
    if(isToday && !markerInserted && (!t.time || t.time >= nowHHMM)){
      wrap.appendChild(renderCurrentTimeMarker());
      markerInserted = true;
    }
    wrap.appendChild(renderCard(t));
  }
  if(isToday && !markerInserted){
    wrap.appendChild(renderCurrentTimeMarker());
  }
  return wrap;
}

function scrollElementInList(el, verticalRatio=0.5, behavior='smooth'){
  if(!el) return;
  const listRect = listEl.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  const relativeTop = elRect.top - listRect.top;
  const target = listEl.scrollTop + relativeTop - (listEl.clientHeight * verticalRatio) + (elRect.height / 2);
  listEl.scrollTo({ top: Math.max(0, target), behavior });
}

function focusCurrentTime(){
  const marker = document.getElementById('currentTimeMarker');
  if(marker){
    scrollElementInList(marker, 0.50, 'auto');
    return;
  }

  // Если сегодняшнего блока нет (например, вообще нет датированных задач),
  // ориентируемся на ближайшую будущую дату, не меняя список.
  const todayIso = toISODate(new Date());
  const futureGroup = Array.from(listEl.querySelectorAll('.dayGroup[data-date]'))
    .find(el => el.dataset.date >= todayIso);
  if(futureGroup) scrollElementInList(futureGroup, 0.50, 'auto');
}

function focusNewTask(taskId,centerEdited=false){
  const card = listEl.querySelector(`[data-task-id="${taskId}"]`);
  if(!card) return;

  // Пользователь интуитивно ищет только что добавленную запись ниже середины экрана.
  // Поэтому ставим её примерно на 68% высоты рабочей области, не меняя сортировку.
  scrollElementInList(card, centerEdited ? 0.50 : 0.68, 'smooth');
  card.classList.add('justAdded');
  setTimeout(()=>card.classList.remove('justAdded'), 1900);
}

function formatTimeDisplay(hhmm){
  return hhmm.replace(':', '-');
}

function isOverdue(t){
  if(t.done || !t.date) return false;
  const now = new Date();
  const todayIso = toISODate(now);
  // Любая незавершённая задача с прошедшей датой считается просроченной,
  // даже если время для неё не было указано. Для сегодняшней даты учитываем
  // время только тогда, когда оно задано.
  if(t.date < todayIso) return true;
  if(t.date > todayIso || !t.time) return false;
  const dueAt = new Date(t.date + 'T' + t.time + ':00');
  return !Number.isNaN(dueAt.getTime()) && dueAt < now;
}

function renderCard(t){
  const card = document.createElement('div');
  card.className = 'taskCard' + (t.done ? ' done' : '') + (isOverdue(t) ? ' overdue' : '');
  card.dataset.taskId = t.id;

  const mark = document.createElement('div');
  mark.className = 'doneMark';
  mark.textContent = '✓';
  card.appendChild(mark);

  const body = document.createElement('div');
  body.className = 'taskBody';

  const time = document.createElement('div');
  time.className = 'taskTime' + (t.time ? '' : ' notime');
  time.textContent = t.time ? formatTimeDisplay(t.time) : tr("без времени");
  body.appendChild(time);

  const text = document.createElement('div');
  text.className = 'taskText';
  text.textContent = t.text;
  body.appendChild(text);

  const actions = document.createElement('div');
  actions.className = 'taskActions';

  const editBtn = document.createElement('button');
  editBtn.textContent = tr("Редактировать");
  editBtn.onclick = () => openEdit(t);
  actions.appendChild(editBtn);

  const doneBtn = document.createElement('button');
  if(t.done){
    doneBtn.textContent = tr("Вернуть");
    doneBtn.className = 'returnA';
  }else{
    doneBtn.textContent = tr("Выполнено");
    doneBtn.className = 'doneA';
  }
  doneBtn.onclick = () => toggleDone(t.id);
  actions.appendChild(doneBtn);

  const delBtn = document.createElement('button');
  delBtn.textContent = tr("Удалить");
  delBtn.className = 'deleteA';
  delBtn.onclick = () => openDeleteConfirm(t.id);
  actions.appendChild(delBtn);

  body.appendChild(actions);
  card.appendChild(body);
  if(hasNativeAlarm() && !t.done){
    normalizeTask(t);
    const alarmBtn=document.createElement('button');
    const overdue=isOverdue(t);
    // Три состояния будильника:
    // серый = выключен, зелёный = включён и ждёт, красный = реально сработал.
    // Сам факт просрочки цвет не меняет.
    let alarmState='inactive';
    if(t.alarmTriggered) alarmState='triggered';
    else if(t.alarmEnabled) alarmState=taskAlarmTimestamp(t)<=Date.now()?'missed':'active';

    alarmBtn.className='alarmIconBtn '+alarmState;
    alarmBtn.type='button';
    alarmBtn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22 5.72 17.4 1.86l-.65.76 4.6 3.86.65-.76ZM7.24 2.62l-.64-.76L2 5.71l.65.76 4.59-3.85ZM12.5 8H11v6l4.75 2.85.75-1.23-4-2.37V8ZM12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 14.5A6.5 6.5 0 1 1 12 5a6.5 6.5 0 0 1 0 13.5Z"/></svg>';

    if(alarmState==='active') alarmBtn.title=tr("Будильник активен — отключить");
    else if(alarmState==='missed') alarmBtn.title=tr('Время прошло — срабатывание не подтверждено');
    else if(alarmState==='triggered') alarmBtn.title=tr("Будильник сработал — изменить задачу");
    else if(overdue) alarmBtn.title=tr("Будильник выключен — изменить просроченную задачу");
    else alarmBtn.title=tr("Активировать будильник");

    alarmBtn.onclick=()=>{
      // У любой задачи в прошлом нажатие на будильник открывает редактирование.
      if(overdue){ openEdit(t); return; }
      setAlarmEnabled(t.id,!t.alarmEnabled);
    };
    card.appendChild(alarmBtn);
  }
  return card;
}

/* ---------- Модалка редактирования ---------- */

const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modalTitle');
const editText = document.getElementById('editText');
const editDate = document.getElementById('editDate');
const editTime = document.getElementById('editTime');
const alarmEditor=document.getElementById('alarmEditor');
const alarmToggleBtn=document.getElementById('alarmToggleBtn');
let editingId=null, editingAlarmEnabled=false;

function openEdit(t){
  editingId = t.id;
  modalTitle.textContent = tr("Редактировать задачу");
  editText.value = t.text;
  editDate.value = t.date || '';
  editTime.value = t.time || '';
  normalizeTask(t); editingAlarmEnabled=!t.done&&!!t.alarmEnabled;
  if(alarmEditor) alarmEditor.classList.toggle('hidden',!hasNativeAlarm()||t.done);
  updateAlarmEditorButton();
  modalOverlay.classList.remove('hidden');
}
function updateAlarmEditorButton(){if(!alarmToggleBtn)return;alarmToggleBtn.classList.toggle('active',editingAlarmEnabled);alarmToggleBtn.textContent=editingAlarmEnabled?tr("⏰ Будильник активен — отключить"):tr("⏰ Активировать будильник");}
if(alarmToggleBtn) alarmToggleBtn.onclick=()=>{if(!hasNativeAlarm())return;if(!editingAlarmEnabled&&(!editDate.value||!editTime.value)){showToast(tr("Для будильника укажите дату и время задачи"));return;}editingAlarmEnabled=!editingAlarmEnabled;updateAlarmEditorButton();};
document.getElementById('modalCancel').onclick = () => modalOverlay.classList.add('hidden');
document.getElementById('modalSave').onclick=()=>{
  if(!editingId)return;
  const t=tasks.find(x=>x.id===editingId);
  if(!t)return;
  normalizeTask(t);

  const wasTriggered=!!t.alarmTriggered;
  const oldDate=t.date||null;
  const oldTime=t.time||null;
  if(t.alarmEnabled)cancelNativeAlarm(t);

  t.date=editDate.value||null;
  t.time=editTime.value||null;
  t.text=editText.value.trim()||tr("Без названия");
  t.alarmEnabled=hasNativeAlarm()&&!t.done?!!editingAlarmEnabled:false;

  if(t.alarmEnabled&&(!t.date||!t.time||taskAlarmTimestamp(t)<=Date.now())){
    t.alarmEnabled=false;
    showToast(tr("Будильник выключен: укажите будущее время"));
  }

  // Красный означает исторический факт срабатывания.
  // Сохраняем его, если пользователь просто отредактировал уже прошедшую задачу.
  // Если поставлен новый будильник или задача перенесена на другое время/дату,
  // начинается новый цикл и состояние "сработал" сбрасывается.
  const scheduleChanged=(oldDate!==t.date)||(oldTime!==t.time);
  if(t.alarmEnabled || scheduleChanged) t.alarmTriggered=false;
  else t.alarmTriggered=wasTriggered;

  saveTasks(tasks);
  if(t.alarmEnabled&&!scheduleNativeAlarm(t)){t.alarmEnabled=false;saveTasks(tasks);showToast(tr('Не удалось запланировать будильник'));}
  render({focusTaskId:t.id,centerEdited:true});
  modalOverlay.classList.add('hidden');
  editingId=null;
};

/* ---------- Подтверждение удаления ---------- */
const confirmOverlay = document.getElementById('confirmOverlay');
let deletingId = null;
function openDeleteConfirm(id){
  deletingId = id;
  confirmOverlay.classList.remove('hidden');
}
document.getElementById('confirmCancel').onclick = () => { confirmOverlay.classList.add('hidden'); deletingId=null; };
document.getElementById('confirmDelete').onclick = () => {
  if(deletingId) deleteTask(deletingId);
  confirmOverlay.classList.add('hidden');
  deletingId = null;
};

/* ---------- Массовое удаление выполненных ---------- */
const deleteAllDoneBtn = document.getElementById('deleteAllDoneBtn');
const confirmAllDoneOverlay = document.getElementById('confirmAllDoneOverlay');
if(deleteAllDoneBtn){
  deleteAllDoneBtn.onclick = () => {
    if(!tasks.some(t=>t.done)) return;
    confirmAllDoneOverlay.classList.remove('hidden');
  };
}
document.getElementById('confirmAllDoneCancel').onclick = () => confirmAllDoneOverlay.classList.add('hidden');
document.getElementById('confirmAllDoneDelete').onclick = () => {
  tasks = tasks.filter(t=>!t.done);
  saveTasks(tasks);
  confirmAllDoneOverlay.classList.add('hidden');
  render();
  showToast(tr("Выполненные задачи удалены"));
};

/* ---------- Вкладки ---------- */
document.querySelectorAll('.tab').forEach(btn=>{
  btn.onclick = () => {
    document.querySelectorAll('.tab').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    currentView = btn.dataset.view;
    render();
  };
});

/* ---------- Ввод текста ---------- */
const textInput = document.getElementById('textInput');
const sendBtn = document.getElementById('sendBtn');

function submitPhrase(raw){
  if(!raw || !raw.trim()) return;
  const parsed = parsePhrase(raw);
  const task=addTask(parsed);
  if(parsed.needsReview){openEdit(task);showToast(tr("Уточните дату или время"));return;}
  if(parsed.activateAlarm&&!task.alarmEnabled){
    if(!task.time || taskAlarmTimestamp(task)<=Date.now()){openEdit(task);showToast(tr("Для будильника нужно указать будущее время. Задача сохранена."));}
    else showToast(tr("Не удалось запланировать будильник"));
    return;
  }
  showToast(tr("Задача добавлена"));
}
sendBtn.onclick = () => { submitPhrase(textInput.value); textInput.value=''; };
textInput.addEventListener('keydown', e=>{
  if(e.key === 'Enter'){ submitPhrase(textInput.value); textInput.value=''; }
});

const PLACEHOLDERS = {
  ru: 'Например: завтра в 10 утра гараж',
  uk: 'Наприклад: завтра о 10 ранку гараж',
  en: 'e.g. tomorrow at 10am garage',
};

/* ---------- Переключатель языка ---------- */
const langButtons = document.querySelectorAll('.langBtn');
function applyLangUI(){
  const lang = getLang();
  langButtons.forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  textInput.placeholder = PLACEHOLDERS[lang] || PLACEHOLDERS.ru;
  if(recognition) recognition.lang = currentLangCfg().code;
  document.documentElement.lang=lang;
  const bridge=getAndroidBridge();if(bridge && typeof bridge.setUiLanguage==='function')bridge.setUiLanguage(lang);
  document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=tr(el.dataset.i18n);});
  document.querySelectorAll('[data-i18n-title]').forEach(el=>{el.title=tr(el.dataset.i18nTitle);el.setAttribute('aria-label',el.title);});
  document.title=tr("Голосовые задачи 2");
  const theme=document.getElementById('themeBtn');
  if(theme){theme.title=tr(getTheme()==='dark'?'Светлая тема':'Тёмная тема');theme.setAttribute('aria-label',tr(getTheme()==='dark'?'Включить светлую тему':'Включить тёмную тему'));}
  updatePermissionPanel();
}
langButtons.forEach(btn=>{
  btn.onclick = () => { setLang(btn.dataset.lang); applyLangUI(); render(); };
});

/* ---------- Голосовой ввод ---------- */
const micBtn = document.getElementById('micBtn');
let recognition = null;

if(window.AndroidBridge && window.AndroidBridge.startListening){
  // Нативное распознавание речи Android (используется внутри APK, т.к. системный
  // WebView не поддерживает Web Speech API — см. MainActivity.java)
  window.startVoiceResult = function(text){
    micBtn.classList.remove('listening');
    if(text){ textInput.value = text; submitPhrase(text); textInput.value = ''; }
  };
  window.startVoiceError = function(code){
    micBtn.classList.remove('listening');
    if(typeof code === 'number'){
      showToast(tr("Голос недоступен. Введите задачу текстом.")+" ("+code+")");
      textInput.focus();
    }else{
      showToast(tr("Голос недоступен. Введите задачу текстом."));
      textInput.focus();
    }
  };
  micBtn.onclick = () => {
    micBtn.classList.add('listening');
    window.AndroidBridge.startListening(currentLangCfg().code);
  };
}else{
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(SR){
    recognition = new SR();
    recognition.lang = currentLangCfg().code;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => micBtn.classList.add('listening');
    recognition.onend = () => micBtn.classList.remove('listening');
    recognition.onerror = () => { micBtn.classList.remove('listening'); showToast(tr("Не удалось распознать голос")); };
    recognition.onresult = (e) => {
      const said = e.results[0][0].transcript;
      textInput.value = said;
      submitPhrase(said);
      textInput.value = '';
    };
    micBtn.onclick = () => {
      recognition.lang = currentLangCfg().code;
      try{ recognition.start(); }catch(e){}
    };
  }else{
    micBtn.onclick = () => showToast(tr("Голосовой ввод не поддерживается этим браузером"));
  }
}
applyLangUI();

/* ---------- Тосты ---------- */
let toastTimer = null;
function showToast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>el.classList.add('hidden'), 2200);
}

/* ---------- Тема: светлая по умолчанию ---------- */
const themeBtn = document.getElementById('themeBtn');
const themeColorMeta = document.getElementById('themeColorMeta');

function getTheme(){
  // Явный выбор пользователя сохраняется. Для новых установок тема всегда светлая.
  return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme, save=true){
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  if(save) localStorage.setItem(THEME_KEY, next);
  if(themeBtn){
    // Показываем тему, на которую переключит следующее нажатие.
    themeBtn.textContent = next === 'dark' ? '☀' : '☾';
    themeBtn.setAttribute('aria-label', next === 'dark' ? tr("Включить светлую тему") : tr("Включить тёмную тему"));
    themeBtn.title = next === 'dark' ? tr("Светлая тема") : tr("Тёмная тема");
  }
  if(themeColorMeta){
    themeColorMeta.setAttribute('content', next === 'dark' ? '#14171A' : '#F5F7FA');
  }
}

applyTheme(getTheme(), false);
if(themeBtn){
  themeBtn.onclick = () => applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

/* ---------- Меню: экспорт / импорт ---------- */
const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
menuBtn.onclick = () => menu.classList.toggle('hidden');
document.addEventListener('click', (e)=>{
  if(!menu.contains(e.target) && e.target!==menuBtn) menu.classList.add('hidden');
});

function updateVersionInfo(){const el=document.getElementById('versionInfo');if(!el)return;const core=getAndroidCoreVersion();el.textContent=core?`Planner ${PLANNER_VERSION} · Android Core ${core}`:`Planner ${PLANNER_VERSION}`;} updateVersionInfo();

document.getElementById('exportBtn').onclick = () => {
  const filename = `voice-tasks-${toISODate(new Date())}.json`;
  const json = JSON.stringify(tasks, null, 2);
  const bridge = getAndroidBridge();
  if(bridge && typeof bridge.exportTasks === 'function'){
    bridge.exportTasks(json, filename);
    menu.classList.add('hidden');
    return;
  }
  const blob = new Blob([json], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  menu.classList.add('hidden');
};

function importTasksFromJson(raw){
  try{
    const imported = JSON.parse(raw);
    if(!Array.isArray(imported)) throw new Error('bad format');
    const byId = new Map(tasks.map(t=>[t.id,t]));
    for(const t of imported){
      if(t && t.id) byId.set(t.id, t);
    }
    tasks=Array.from(byId.values()).map(normalizeTask);
    tasks.forEach(t=>{cancelNativeAlarm(t);t.alarmEnabled=false;t.alarmTriggered=false;});
    if(!hasNativeAlarm()) tasks.forEach(t=>{t.alarmEnabled=false;t.alarmTriggered=false;});
    saveTasks(tasks);
    render();
    showToast(tr("Импорт завершён. Будильники отключены."));
  }catch(e){
    showToast(tr("Не удалось прочитать файл"));
  }
}
window.voiceTasksImportJson = importTasksFromJson;

const importFile = document.getElementById('importFile');
document.getElementById('importBtn').onclick = () => {
  const bridge = getAndroidBridge();
  if(bridge && typeof bridge.importTasks === 'function'){
    bridge.importTasks();
    menu.classList.add('hidden');
    return;
  }
  importFile.click();
  menu.classList.add('hidden');
};
importFile.onchange = () => {
  const file = importFile.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = () => importTasksFromJson(reader.result);
  reader.readAsText(file);
  importFile.value = '';
};

function updatePermissionPanel(){
  const bridge=getAndroidBridge();
  if(!bridge || typeof bridge.getPermissionStatus!=='function')return;
  try{
    const status=JSON.parse(bridge.getPermissionStatus());
    const rows=document.getElementById('permissionRows');
    const banner=document.getElementById('permissionBanner');
    const fields={microphone:'Микрофон',notifications:'Уведомления',exact:'Точные будильники',fullscreen:'Полноэкранный сигнал',batteryUnrestricted:'Без ограничений батареи',alarmChannel:'Приоритет уведомлений будильника'};
    banner.classList.toggle('hidden',Object.keys(fields).filter(k=>k!=='batteryUnrestricted').every(k=>status[k]===true));
    rows.replaceChildren();
    for(const [key,label] of Object.entries(fields)){
      const row=document.createElement('div');row.className='permissionRow';
      const name=document.createElement('span');name.textContent=tr(label);row.appendChild(name);
      const button=document.createElement('button');button.type='button';
      button.textContent=status[key]?'✓ '+tr('Разрешено'):tr('Проверить настройки');
      button.disabled=status[key]===true;button.onclick=()=>bridge.openPermissionSetting(key);
      row.appendChild(button);rows.appendChild(row);
    }
  }catch(e){console.error(e);}
}
function openAlarmJournal(){
  const bridge=getAndroidBridge(),rows=document.getElementById('journalRows');
  rows.replaceChildren();
  const labels={scheduled_exact:'Запланирован точно',scheduled_inexact:'Запланирован приблизительно',schedule_failed:'Не удалось запланировать будильник',received:'Сигнал получен Android',notification_started:'Уведомление передано Android',sound_started:'Запуск звука подтверждён',sound_failed:'Не удалось запустить звук',service_failed:'Не удалось запустить службу',cancelled:'Отменён',stopped:'Остановлен'};
  let events=[];
  try{if(bridge&&typeof bridge.getAlarmJournal==='function')events=JSON.parse(bridge.getAlarmJournal());}catch(e){console.error(e);}
  if(!events.length){const p=document.createElement('p');p.textContent=tr('Событий пока нет');rows.appendChild(p);}
  for(const entry of events.slice(-50).reverse()){
    const item=document.createElement('div');item.className='journalRow';
    const stamp=document.createElement('small');stamp.textContent=new Date(entry.at).toLocaleString(currentLangCfg().code);item.appendChild(stamp);
    const label=document.createElement('strong');label.textContent=tr(labels[entry.event]||entry.event);item.appendChild(label);
    const task=tasks.find(t=>String(t.id)===String(entry.id));
    if(task){const caption=document.createElement('span');caption.textContent=task.text;item.appendChild(caption);}
    rows.appendChild(item);
  }
  document.getElementById('journalOverlay').classList.remove('hidden');
  document.getElementById('menu').classList.add('hidden');
}
document.getElementById('journalBtn').onclick=openAlarmJournal;
document.getElementById('journalClose').onclick=()=>document.getElementById('journalOverlay').classList.add('hidden');
function openPermissionPanel(){updatePermissionPanel();document.getElementById('permissionOverlay').classList.remove('hidden');document.getElementById('menu').classList.add('hidden');}
document.getElementById('permissionBtn').onclick=openPermissionPanel;
document.getElementById('permissionBanner').onclick=openPermissionPanel;
document.getElementById('permissionClose').onclick=()=>document.getElementById('permissionOverlay').classList.add('hidden');
window.addEventListener('focus',updatePermissionPanel);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updatePermissionPanel();});
setTimeout(updatePermissionPanel,1000);
setInterval(()=>{
  if(document.hidden)return;
  syncNativeTriggeredAlarms();
  const marker=document.querySelector('.currentTimeText');if(marker)marker.textContent=currentTimeLabel();
  document.querySelectorAll('.alarmIconBtn.active').forEach(el=>{
    const task=tasks.find(t=>t.id===el.closest('.taskCard')?.dataset.taskId);
    if(task && taskAlarmTimestamp(task)<=Date.now()){el.classList.replace('active','missed');el.title=tr('Время прошло — срабатывание не подтверждено');}
  });
},15000);
render({ initial: true });
