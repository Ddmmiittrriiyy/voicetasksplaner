const assert=require('node:assert/strict');
const {parse}=require('../android/app/src/main/assets/parser-v21.js');
const now=new Date(2026,11,13,9,35,0);
const samples=[
  [
    "ru",
    "Завтра в 7 утра будильник на работу",
    "2026-12-14",
    "07:00",
    true,
    "На работу"
  ],
  [
    "ru",
    "На работу завтра в 7 сигнал",
    "2026-12-14",
    "07:00",
    true,
    "На работу"
  ],
  [
    "ru",
    "Завтра купить будильник",
    "2026-12-14",
    null,
    false,
    "Купить будильник"
  ],
  [
    "ru",
    "5 марта следующего года в 10 позвонить",
    "2027-03-05",
    "10:00",
    false,
    "Позвонить"
  ],
  [
    "ru",
    "Через полчаса сигнал проверить почту",
    "2026-12-13",
    "10:05",
    true,
    "Проверить почту"
  ],
  [
    "ru",
    "Завтра утром купить хлеб",
    "2026-12-14",
    null,
    false,
    "Утром купить хлеб"
  ],
  [
    "uk",
    "післязавтра о пів на восьму ранку будильник на роботу",
    "2026-12-15",
    "07:30",
    true,
    "На роботу"
  ],
  [
    "uk",
    "за два тижні перевірити документи",
    "2026-12-27",
    null,
    false,
    "Перевірити документи"
  ],
  [
    "uk",
    "5 березня 2028 року о 10 сигнал зустріч",
    "2028-03-05",
    "10:00",
    true,
    "Зустріч"
  ],
  [
    "en",
    "Tomorrow at half seven in the morning, alarm for work",
    "2026-12-14",
    "07:30",
    true,
    "For work"
  ],
  [
    "en",
    "Remind me to ring John at quarter past eight in the morning",
    "2026-12-13",
    "08:15",
    true,
    "Ring John"
  ],
  [
    "en",
    "Next Monday at nine in the morning call Mary",
    "2026-12-14",
    "09:00",
    false,
    "Call Mary"
  ],
  [
    "en",
    "This Friday evening meet John",
    "2026-12-18",
    null,
    false,
    "Evening meet John"
  ],
  [
    "en",
    "The day after tomorrow at 6 pm call John",
    "2026-12-15",
    "18:00",
    false,
    "Call John"
  ],
  [
    "en",
    "At quarter to six tomorrow evening call Mary",
    "2026-12-14",
    "17:45",
    false,
    "Call Mary"
  ],
  [
    "en",
    "Next year on the fifth of March call John",
    "2027-03-05",
    null,
    false,
    "Call John"
  ],
  [
    "en",
    "On the 12th of June 2028 pay tax",
    "2028-06-12",
    null,
    false,
    "Pay tax"
  ],
  [
    "en",
    "In a fortnight ring John",
    "2026-12-27",
    null,
    false,
    "Ring John"
  ],
  [
    "en",
    "This day next week call John",
    "2026-12-20",
    null,
    false,
    "Call John"
  ],
  [
    "en",
    "Tomorrow at half seven alarm work",
    "2026-12-14",
    null,
    false,
    null
  ],
  [
    "en",
    "Buy an alarm clock",
    "2026-12-13",
    null,
    false,
    "Buy an alarm clock"
  ],
  [
    "en",
    "At 07.30 tomorrow alarm work",
    "2026-12-14",
    "07:30",
    true,
    "Work"
  ],
  [
    "ru",
    "Позвонить врачу",
    "2026-12-13",
    null,
    false,
    "Позвонить врачу"
  ],
  [
    "ru",
    "Завтра в 14:30 позвонить",
    "2026-12-14",
    "14:30",
    false,
    "Позвонить"
  ],
  [
    "ru",
    "31 февраля 2027 сигнал",
    "2026-12-13",
    null,
    false,
    null
  ],
  [
    "ru",
    "Купить средство для мытья",
    "2026-12-13",
    null,
    false,
    "Купить средство для мытья"
  ],
  [
    "ru",
    "Через час позвонить",
    "2026-12-13",
    "10:35",
    false,
    "Позвонить"
  ],
  [
    "ru",
    "Позвонить завтра в 6:45 утра сигнал",
    "2026-12-14",
    "06:45",
    true,
    "Позвонить"
  ],
  [
    "ru",
    "В четверг в полвосьмого вечера записаться",
    "2026-12-17",
    "19:30",
    false,
    "Записаться"
  ],
  [
    "ru",
    "Через 2 дня встретить Олега",
    "2026-12-15",
    null,
    false,
    "Встретить Олега"
  ],
  [
    "ru",
    "В среду купить средства для мытья",
    "2026-12-16",
    null,
    false,
    "Купить средства для мытья"
  ],
  [
    "ru",
    "Сегодня в 6 часов вечера позвонить",
    "2026-12-13",
    "18:00",
    false,
    "Позвонить"
  ],
  [
    "ru",
    "Без будильника завтра в 10 врач",
    "2026-12-14",
    "10:00",
    false,
    "Врач"
  ],
  [
    "ru",
    "Проверить сигнал автомобиля завтра",
    "2026-12-14",
    null,
    false,
    "Проверить сигнал автомобиля"
  ],
  [
    "ru",
    "Через 10 минут сигнал чай",
    "2026-12-13",
    "09:45",
    true,
    "Чай"
  ],
  [
    "ru",
    "В понедельник без четверти 8 утра работа",
    "2026-12-14",
    "07:45",
    false,
    "Работа"
  ],
  [
    "uk",
    "Завтра о сьомій ранку сигнал робота",
    "2026-12-14",
    "07:00",
    true,
    "Робота"
  ],
  [
    "uk",
    "Наступної середи о 14:30 зустріч",
    "2026-12-16",
    "14:30",
    false,
    "Зустріч"
  ],
  [
    "uk",
    "Післязавтра о чверть на дев'яту ранку лікар",
    "2026-12-15",
    "08:15",
    false,
    "Лікар"
  ],
  [
    "uk",
    "За півгодини сигнал чай",
    "2026-12-13",
    "10:05",
    true,
    "Чай"
  ],
  [
    "uk",
    "Через годину нагадування",
    "2026-12-13",
    "10:35",
    true,
    "Будильник"
  ],
  [
    "uk",
    "Вранці купити хліб",
    "2026-12-13",
    null,
    false,
    "Вранці купити хліб"
  ],
  [
    "uk",
    "Першого січня наступного року о 10 зустріч",
    "2027-01-01",
    "10:00",
    false,
    "Зустріч"
  ],
  [
    "en",
    "On Monday at half past six pm alarm work",
    "2026-12-14",
    "18:30",
    true,
    "Work"
  ],
  [
    "en",
    "This coming Friday at 9am meet John",
    "2026-12-18",
    "09:00",
    false,
    "Meet John"
  ],
  [
    "en",
    "Friday week at 8 am ring John",
    "2026-12-25",
    "08:00",
    false,
    "Ring John"
  ],
  [
    "en",
    "A week on Monday ring John",
    "2026-12-21",
    null,
    false,
    "Ring John"
  ],
  [
    "en",
    "Tomorrow week call John",
    "2026-12-21",
    null,
    false,
    "Call John"
  ],
  [
    "en",
    "Tonight at 9 alarm call John",
    "2026-12-13",
    "21:00",
    true,
    "Call John"
  ],
  [
    "en",
    "At midnight alarm work",
    "2026-12-13",
    "00:00",
    true,
    "Work"
  ],
  [
    "en",
    "At quarter to twelve am alarm work",
    "2026-12-13",
    "23:45",
    true,
    "Work"
  ],
  [
    "en",
    "At quarter to twelve pm alarm work",
    "2026-12-13",
    "11:45",
    true,
    "Work"
  ],
  [
    "en",
    "At 7.30 pm tomorrow alarm work",
    "2026-12-14",
    "19:30",
    true,
    "Work"
  ],
  [
    "en",
    "In an hour alarm work",
    "2026-12-13",
    "10:35",
    true,
    "Work"
  ],
  [
    "en",
    "In two weeks at noon alarm work",
    "2026-12-27",
    "12:00",
    true,
    "Work"
  ],
  [
    "en",
    "At 10 o'clock tomorrow ring Mary",
    "2026-12-14",
    "10:00",
    false,
    "Ring Mary"
  ],
  [
    "en",
    "At twenty past seven tomorrow morning alarm work",
    "2026-12-14",
    "07:20",
    true,
    "Work"
  ],
  [
    "en",
    "The first of January next year ring Mary",
    "2027-01-01",
    null,
    false,
    "Ring Mary"
  ],
  [
    "en",
    "On January 5th 2028 ring Mary",
    "2028-01-05",
    null,
    false,
    "Ring Mary"
  ],
  [
    "en",
    "Bank holiday Monday call Mary",
    "2027-02-01",
    null,
    false,
    "Call Mary"
  ],
  [
    "en",
    "Alarm tomorrow at half seven",
    "2026-12-14",
    null,
    false,
    null
  ],
  [
    "en",
    "Buy a new alarm clock tomorrow",
    "2026-12-14",
    null,
    false,
    "Buy a new alarm clock"
  ],
  [
    "en",
    "Tomorrow morning buy two books",
    "2026-12-14",
    null,
    false,
    "Morning buy two books"
  ],
  [
    "ru",
    "Завтра на 6-30 заведи будильник",
    "2026-12-14",
    "06:30",
    true,
    "Будильник"
  ],
  [
    "ru",
    "Завтра на 6:30 заведи будильник",
    "2026-12-14",
    "06:30",
    true,
    "Будильник"
  ],
  [
    "ru",
    "Завтра в 6:30 будильник",
    "2026-12-14",
    "06:30",
    true,
    "Будильник"
  ],
  [
    "ru",
    "Завтра в 6 30 будильник",
    "2026-12-14",
    "06:30",
    true,
    "Будильник"
  ],
  [
    "ru",
    "Завтра на 18:30 будильник",
    "2026-12-14",
    "18:30",
    true,
    "Будильник"
  ],
  [
    "ru",
    "Завтра в 6:30 вечера",
    "2026-12-14",
    "18:30",
    false,
    "Задача"
  ],
  [
    "ru",
    "Завтра в 6:30 утра",
    "2026-12-14",
    "06:30",
    false,
    "Задача"
  ],
  [
    "ru",
    "Завтра вечером",
    "2026-12-14",
    null,
    false,
    "Вечером"
  ],
  [
    "ru",
    "Завтра на 6.30 сигнал на работу",
    "2026-12-14",
    "06:30",
    true,
    "На работу"
  ],
  [
    "ru",
    "Завтра на 6 30 будильник позвонить",
    "2026-12-14",
    "06:30",
    true,
    "Позвонить"
  ],
  [
    "ru",
    "Завтра на 6:05 будильник",
    "2026-12-14",
    "06:05",
    true,
    "Будильник"
  ],
  [
    "ru",
    "Завтра на 6–30 будильник",
    "2026-12-14",
    "06:30",
    true,
    "Будильник"
  ],
  [
    "ru",
    "Завтра на полвосьмого вечера сигнал",
    "2026-12-14",
    "19:30",
    true,
    "Будильник"
  ],
  [
    "ru",
    "На 05.03.2027 встреча",
    "2027-03-05",
    null,
    false,
    "На встреча"
  ],
  [
    "ru",
    "Завтра на 6:99 будильник",
    "2026-12-14",
    null,
    false,
    "На 6:99"
  ],
  [
    "uk",
    "Завтра на 6-30 постав будильник",
    "2026-12-14",
    "06:30",
    true,
    "Будильник"
  ],
  [
    "uk",
    "Завтра о 6 30 сигнал",
    "2026-12-14",
    "06:30",
    true,
    "Будильник"
  ],
  [
    "uk",
    "Завтра о 6:30 вечора сигнал",
    "2026-12-14",
    "18:30",
    true,
    "Будильник"
  ],
  [
    "uk",
    "Завтра о 6:30 ранку сигнал",
    "2026-12-14",
    "06:30",
    true,
    "Будильник"
  ],
  [
    "en",
    "Tomorrow at 6-30 alarm",
    "2026-12-14",
    "06:30",
    true,
    "Alarm"
  ],
  [
    "en",
    "Tomorrow at 6 30 alarm",
    "2026-12-14",
    "06:30",
    true,
    "Alarm"
  ],
  [
    "en",
    "Tomorrow at 6:30 pm alarm",
    "2026-12-14",
    "18:30",
    true,
    "Alarm"
  ],
  [
    "en",
    "Tomorrow at 6:30 am alarm",
    "2026-12-14",
    "06:30",
    true,
    "Alarm"
  ],
  [
    "en",
    "Tomorrow evening alarm",
    "2026-12-14",
    null,
    true,
    "Evening"
  ],
  [
    "en",
    "Tomorrow at half seven alarm work",
    "2026-12-14",
    null,
    false,
    "At half seven work"
  ],
  [
    "ru",
    "Купить 6 ламп завтра",
    "2026-12-14",
    null,
    false,
    "Купить 6 ламп"
  ],
  [
    "ru",
    "Завтра купить 6 30 ламп",
    "2026-12-14",
    null,
    false,
    "Купить 6 30 ламп"
  ]
];
for(const [lang,phrase,date,time,activateAlarm,title] of samples){const r=parse(phrase,lang,now);assert.equal(r.date,date,phrase);assert.equal(r.time,time,phrase);assert.equal(r.activateAlarm,activateAlarm,phrase);if(title!==null)assert.equal(r.text,title,phrase);}
console.log(samples.length+' parser cases passed');
