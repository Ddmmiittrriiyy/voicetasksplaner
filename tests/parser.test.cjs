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
    "19:00",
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
  ]
];
for(const [lang,phrase,date,time,activateAlarm,title] of samples){const r=parse(phrase,lang,now);assert.equal(r.date,date,phrase);assert.equal(r.time,time,phrase);assert.equal(r.activateAlarm,activateAlarm,phrase);if(title!==null)assert.equal(r.text,title,phrase);}
console.log(samples.length+' parser cases passed');
