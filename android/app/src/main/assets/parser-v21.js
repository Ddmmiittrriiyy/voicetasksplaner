
(function(root){
'use strict';
const LANGS = {
  ru: {
    code: 'ru-RU', label: 'RU',
    months: {'января':1,'февраля':2,'марта':3,'апреля':4,'мая':5,'июня':6,'июля':7,'августа':8,'сентября':9,'октября':10,'ноября':11,'декабря':12},
    monthsList: 'января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря',
    weekdays: [
      {stem:'воскресень', dow:0},{stem:'понедельник', dow:1},{stem:'вторник', dow:2},
      {stem:'сред', dow:3},{stem:'четверг', dow:4},{stem:'пятниц', dow:5},{stem:'суббот', dow:6},
    ],
    weekdayCharClass: '[а-яё]',
    weekdayPrep: 'во?',
    today:'сегодня', tomorrow:'завтра', dayAfterTomorrow:'послезавтра',
    prep: '(?:во?|на)', // "в"/"во"
    meridiem: {'утра':'am','дня':'pm','вечера':'pm','ночи':'am','днем':'pm','днём':'pm'},
    meridiemWords: 'утра|дня|вечера|ночи|днем|днём',
    hourWords: {'один':1,'одну':1,'два':2,'две':2,'три':3,'четыре':4,'пять':5,'шесть':6,'семь':7,'восемь':8,'девять':9,'десять':10,'одиннадцать':11,'двенадцать':12},
    hourWordsList: 'один|одну|два|две|три|четыре|пять|шесть|семь|восемь|девять|десять|одиннадцать|двенадцать',
    hourNoun: 'час(?:а|ов)?',
  },
  uk: {
    code: 'uk-UA', label: 'UA',
    months: {'січня':1,'лютого':2,'березня':3,'квітня':4,'травня':5,'червня':6,'липня':7,'серпня':8,'вересня':9,'жовтня':10,'листопада':11,'грудня':12},
    monthsList: 'січня|лютого|березня|квітня|травня|червня|липня|серпня|вересня|жовтня|листопада|грудня',
    weekdays: [
      {stem:'неділ', dow:0},{stem:'понеділ', dow:1},{stem:'вівтор', dow:2},
      {stem:'серед', dow:3},{stem:'четвер', dow:4},{stem:"п['’]?ятниц", dow:5},{stem:'субот', dow:6},
    ],
    weekdayCharClass: "[а-яіїєґ'’]",
    weekdayPrep: '(?:у|в)',
    today:'сьогодні', tomorrow:'завтра', dayAfterTomorrow:'післязавтра',
    prep: '(?:об|о|на)',
    meridiem: {'ранку':'am','дня':'pm','вечора':'pm','ночі':'am'},
    meridiemWords: 'ранку|дня|вечора|ночі',
    hourWords: {'одна':1,'два':2,'дві':2,'три':3,'чотири':4,'п’ять':5,"п'ять":5,'шість':6,'сім':7,'вісім':8,'дев’ять':9,"дев'ять":9,'десять':10,'одинадцять':11,'дванадцять':12},
    hourWordsList: "одна|два|дві|три|чотири|п[’']ять|шість|сім|вісім|дев[’']ять|десять|одинадцять|дванадцять",
    hourNoun: 'годин(?:а|и|і|у)?',
  },
  en: {
    code: 'en-IE', label: 'EN',
    months: {'january':1,'february':2,'march':3,'april':4,'may':5,'june':6,'july':7,'august':8,'september':9,'october':10,'november':11,'december':12},
    monthsList: 'january|february|march|april|may|june|july|august|september|october|november|december',
    weekdays: [
      {stem:'sunday', dow:0},{stem:'monday', dow:1},{stem:'tuesday', dow:2},
      {stem:'wednesday', dow:3},{stem:'thursday', dow:4},{stem:'friday', dow:5},{stem:'saturday', dow:6},
    ],
    weekdayCharClass: '[a-z]',
    weekdayPrep: 'on',
    today:'today', tomorrow:'tomorrow', dayAfterTomorrow:'day after tomorrow',
    prep: 'at',
    meridiemWords: 'am|pm',
    hourWords: {'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10,'eleven':11,'twelve':12},
    hourWordsList: 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve',
    hourNoun: "(?:o(?:'|\\s*)clock|hours?)",
  }
};


// Explicit weekday forms prevent "средство" and similar nouns being mistaken for dates.
const WEEKDAY_FORMS={
ru:['воскресенье|воскресенья','понедельник|понедельника','вторник|вторника','среда|среду|среды','четверг|четверга','пятница|пятницу|пятницы','суббота|субботу|субботы'],
uk:['неділя|неділю|неділі','понеділок|понеділка','вівторок|вівторка','середа|середу|середи','четвер|четверга','п[’\\x27]ятниця|п[’\\x27]ятницю|п[’\\x27]ятниці','субота|суботу|суботи'],
en:['sunday','monday','tuesday','wednesday','thursday','friday','saturday']
};
const UK_HOUR_FORMS=['першій','другій','третій','четвертій','п’ятій','шостій','сьомій','восьмій','дев’ятій','десятій','одинадцятій','дванадцятій'];
const DAYPART={
ru:[['morning','с\\s+утра|утром|утра'],['afternoon','после\\s+обеда|днём|днем|дня'],['evening','вечером|вечера'],['night','ночью|ночи']],
uk:[['morning','зранку|вранці|ранку'],['afternoon','після\\s+обіду|вдень|дня'],['evening','увечері|ввечері|вечора'],['night','вночі|уночі|ночі']],
en:[['morning','in\\s+the\\s+morning|morning'],['afternoon','in\\s+the\\s+afternoon|afternoon'],['evening','in\\s+the\\s+evening|evening|tonight'],['night','at\\s+night|night']]
};
const WORDS={
ru:{one:1,'один':1,'одну':1,'два':2,'две':2,'три':3,'четыре':4,'пять':5,'шесть':6,'семь':7,'восемь':8,'девять':9,'десять':10,'пятнадцать':15,'двадцать':20,'тридцать':30,'пол':0.5},
uk:{'один':1,'одну':1,'одна':1,'два':2,'дві':2,'три':3,'чотири':4,'п’ять':5,"п'ять":5,'шість':6,'сім':7,'вісім':8,'дев’ять':9,"дев'ять":9,'десять':10,'п’ятнадцять':15,"п'ятнадцять":15,'двадцять':20,'тридцять':30,'пів':0.5},
en:{a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,fifteen:15,twenty:20,thirty:30,half:0.5}
};
const ORD={
ru:['первого','второго','третьего','четвёртого','пятого','шестого','седьмого','восьмого','девятого','десятого','одиннадцатого','двенадцатого','тринадцатого','четырнадцатого','пятнадцатого','шестнадцатого','семнадцатого','восемнадцатого','девятнадцатого','двадцатого','двадцать первого','двадцать второго','двадцать третьего','двадцать четвёртого','двадцать пятого','двадцать шестого','двадцать седьмого','двадцать восьмого','двадцать девятого','тридцатого','тридцать первого'],
uk:['першого','другого','третього','четвертого','п’ятого','шостого','сьомого','восьмого','дев’ятого','десятого','одинадцятого','дванадцятого','тринадцятого','чотирнадцятого','п’ятнадцятого','шістнадцятого','сімнадцятого','вісімнадцятого','дев’ятнадцятого','двадцятого','двадцять першого','двадцять другого','двадцять третього','двадцять четвертого','двадцять п’ятого','двадцять шостого','двадцять сьомого','двадцять восьмого','двадцять дев’ятого','тридцятого','тридцять першого'],
en:['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth','thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth','twentieth','twenty first','twenty second','twenty third','twenty fourth','twenty fifth','twenty sixth','twenty seventh','twenty eighth','twenty ninth','thirtieth','thirty first']
};
const norm=s=>String(s).toLowerCase().replace(/ё/g,'е').replace(/['’ʼ]/g,'’').replace(/-/g,' ').replace(/\s+/g,' ').trim();
const esc=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
function alternation(xs){return [...xs].sort((a,b)=>b.length-a.length).map(x=>esc(x).replace(/['’ʼ]/g,"['’ʼ]").replace(/ё/g,'[её]').replace(/ /g,'[\\s-]+')).join('|');}
const wb=p=>new RegExp('(?<![\\p{L}\\p{N}_])(?:'+p+')(?![\\p{L}\\p{N}_])','iu');
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hhmm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
function days(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x;}
function dateAt(y,m,d){const x=new Date(y,m-1,d);return x.getFullYear()===y&&x.getMonth()===m-1&&x.getDate()===d?x:null;}
function clean(s){return s.replace(/^[\s,.:;—-]+|[\s,.:;—-]+$/g,'').replace(/\s+/g,' ').trim();}
function remove(text,match){return match?text.slice(0,match.index)+' '+text.slice(match.index+match[0].length):text;}
function alarm(text,lang){
  const key=lang==='en'?'alarm|reminder':lang==='uk'?'будильник|сигнал|нагадування':'будильник|сигнал';
  const verbs=lang==='en'?'(?:turn\\s+on|enable|activate|set)(?:\\s+(?:the|an|a))?':lang==='uk'?'(?:увімкни|включи|активуй|постав|заведи)':'(?:включи|активируй|поставь|заведи)';
  const negative=lang==='en'?'(?:without|no)\\s+(?:'+key+')':lang==='uk'?'без\\s+(?:будильника|сигналу|нагадування)':'без\\s+(?:будильника|сигнала)';
  let m=text.match(wb(negative));if(m)return {text:remove(text,m),enabled:false};
  m=text.match(wb(verbs+'\\s+(?:'+key+')'));if(m)return {text:remove(text,m),enabled:true};
  const nounBefore=lang==='en'?/(?:buy|repair|fix|check|test|replace|the|an|a)\s*$/iu:lang==='uk'?/(?:купити|придбати|полагодити|перевірити|замінити|ремонт)\s*$/iu:/(?:купить|приобрести|починить|проверить|заменить|ремонт)\s*$/iu;
  m=text.match(wb(key));if(m&&!nounBefore.test(text.slice(0,m.index))&&!/^\s+(?:автомобиля|машины|автомобіля|машини|system|clock|signal)\b/iu.test(text.slice(m.index+m[0].length)))return {text:remove(text,m),enabled:true};
  if(lang==='en'){m=text.match(wb('remind\\s+me\\s+to'));if(m)return {text:remove(text,m),enabled:true};}
  return {text,enabled:false};
}
function number(token,lang,cfg){
  if(/^\d+(?:\.\d+)?$/.test(token))return Number(token);
  const t=norm(token);const form=lang==='uk'?UK_HOUR_FORMS.findIndex(x=>norm(x)===t)+1:0;return form|| (WORDS[lang][t]??cfg.hourWords[token.toLowerCase()]??cfg.hourWords[t]);
}
function ordinal(token,lang){
  if(/^\d/.test(token))return parseInt(token,10);
  return ORD[lang].findIndex(x=>norm(x)===norm(token))+1;
}
function relative(text,lang,cfg,now){
  const nums='(\\d{1,3}|'+alternation(Object.keys(WORDS[lang]))+')';
  let p=lang==='en'?'in\\s+'+nums+'\\s+(minutes?|mins?|hours?|hrs?|days?|weeks?|fortnights?)':lang==='uk'?'(?:через|за)\\s+'+nums+'\\s+(хвилин[аиу]?|годин[аиу]?|дн(?:і|ів|я)|день|тиж(?:день|ні|нів))':'через\\s+'+nums+'\\s+(минут[уыа]?|час(?:а|ов)?|д(?:ень|ня|ней)|недел(?:ю|и|ь))';
  let m=text.match(wb(p));
  if(!m){
    const hour=text.match(wb(lang==='ru'?'через\\s+час':lang==='uk'?'(?:через|за)\\s+годину':'in\\s+an?\\s+hour'));
    if(hour){const d=new Date(now.getTime()+3600000);return {match:hour,date:iso(d),time:hhmm(d)};}
    const special=lang==='en'?'in\\s+a\\s+fortnight|this\\s+day\\s+next\\s+week':lang==='uk'?'за\\s+півгодини|через\\s+півгодини|за\\s+тиждень|через\\s+тиждень':'через\\s+полчаса|через\\s+неделю';
    m=text.match(wb(special));if(!m)return null;
    const k=norm(m[0]);if(/полчаса|півгодини/.test(k)){const d=new Date(now.getTime()+1800000);return {match:m,date:iso(d),time:hhmm(d)};}
    return {match:m,date:iso(days(now,k.includes('fortnight')?14:7)),time:null};
  }
  const n=number(m[1],lang,cfg),unit=norm(m[2]);if(!Number.isFinite(n)||n<=0)return null;
  if(/^(?:min|мин|хв)/.test(unit)||/^(?:hour|hr|час|год)/.test(unit)){
    const factor=/^(?:min|мин|хв)/.test(unit)?60000:3600000;
    const d=new Date(now.getTime()+n*factor);return {match:m,date:iso(d),time:hhmm(d)};
  }
  return {match:m,date:iso(days(now,n*(/^(?:fortnight)/.test(unit)?14:/^(?:week|недел|тиж)/.test(unit)?7:1))),time:null};
}
function irishHolidays(y){
  const firstMonday=m=>{const d=new Date(y,m-1,1);return days(d,(8-d.getDay())%7);};
  const october=new Date(y,9,31);
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,z=Math.floor((a+11*h+22*l)/451),v=h+l-7*z+114;
  const easter=new Date(y,Math.floor(v/31)-1,v%31+1);
  const list=[new Date(y,0,1),new Date(y,2,17),days(easter,1),firstMonday(5),firstMonday(6),firstMonday(8),days(october,-((october.getDay()+6)%7)),new Date(y,11,25),new Date(y,11,26)];
  if(y>=2023){const feb=new Date(y,1,1);list.push(feb.getDay()===5?feb:firstMonday(2));}
  return list;
}
function calendar(text,lang,cfg,now){
  const today=new Date(now);today.setHours(0,0,0,0);
  const nextYear=lang==='en'?'next\\s+year':lang==='uk'?'(?:наступного\\s+року|на\\s+наступний\\s+рік)':'(?:следующего\\s+года|в\\s+следующем\\s+году|на\\s+следующий\\s+год)';
  const thisYear=lang==='en'?'this\\s+year':lang==='uk'?'цього\\s+року':'(?:этого\\s+года|в\\s+этом\\s+году)';
  const yearMatch=text.match(wb(nextYear+'|'+thisYear));
  const explicitYear=yearMatch?(wb(nextYear).test(yearMatch[0])?today.getFullYear()+1:today.getFullYear()):null;
  const make=(day,month,year,match)=>{
    let y=year||explicitYear||today.getFullYear();if(y<100)y+=2000;
    let d=dateAt(y,month,day);
    if(!year&&!explicitYear&&(!d||d<today)){
      for(let k=1;k<=8;k++){d=dateAt(y+k,month,day);if(d)break;}
    }
    if(!d)return {invalid:true,match};
    return {date:iso(d),match,yearMatch};
  };
  // Date with slashes/dots. Do not steal a decimal clock after a time preposition.
  let m=text.match(wb('(\\d{1,2})[./](\\d{1,2})(?:[./](\\d{2,4}))?'));
  if(m && (m[3] || !new RegExp('(?:^|\\s)(?:'+cfg.prep+')\\s*$','iu').test(text.slice(0,m.index))) && (m[3]||Number(m[2])<=12)){
    return make(Number(m[1]),Number(m[2]),m[3]?Number(m[3]):null,m);
  }
  const dtoken='(\\d{1,2}(?:st|nd|rd|th)?|'+alternation(ORD[lang])+')';
  const yearSuffix='(?:\\s*,?\\s*(\\d{4})(?:\\s*(?:года|год|року|рік))?)?';
  const prefix=lang==='en'?'(?:(?:on\\s+)?(?:the\\s+)?)':'';
  m=text.match(wb(prefix+dtoken+'\\s+(?:of\\s+)?('+cfg.monthsList+')'+yearSuffix));
  if(m)return make(ordinal(m[1],lang),cfg.months[m[2].toLowerCase()],m[3]?Number(m[3]):null,m);
  m=text.match(wb('(?:on\\s+)?('+cfg.monthsList+')\\s+(?:the\\s+)?'+dtoken+yearSuffix));
  if(m)return make(ordinal(m[2],lang),cfg.months[m[1].toLowerCase()],m[3]?Number(m[3]):null,m);
  if(lang==='en'){
    // Irish/British "Friday week", "a week on Friday", "tomorrow week".
    m=text.match(wb('tomorrow\\s+week'));if(m)return {date:iso(days(today,8)),match:m};
    for(let i=0;i<7;i++){
      const name=WEEKDAY_FORMS.en[i],match=text.match(wb('(?:(?:a|one)\\s+week\\s+(?:on\\s+)?'+name+'|'+name+'\\s+week)'));
      if(match)return {date:iso(days(today,((i-today.getDay()+7)%7||7)+7)),match};
    }
    // Official Irish public holiday rules, not UK substitute holidays.
    // Source: https://www.workplacerelations.ie/en/what_you_should_know/public-holidays/
    m=text.match(wb('(?:the\\s+)?(?:next\\s+)?bank\\s+holiday(?:\\s+monday)?'));
    if(m){
      const monday=/monday/i.test(m[0]);
      const dates=[...irishHolidays(today.getFullYear()),...irishHolidays(today.getFullYear()+1)]
        .filter(d=>d>=today&&(!monday||d.getDay()===1)).sort((a,b)=>a-b);
      if(dates.length)return {date:iso(dates[0]),match:m};
    }
  }
  const relativeDays=lang==='en'?[['(?:the\\s+)?day\\s+after\\s+tomorrow',2],['tomorrow',1],['today|tonight',0]]:lang==='uk'?[['післязавтра',2],['завтра',1],['сьогодні',0]]:[['послезавтра',2],['завтра',1],['сегодня',0]];
  for(const [p,n] of relativeDays){m=text.match(wb(p));if(m)return {date:iso(days(today,n)),match:m,tonight:n===0&&norm(m[0])==='tonight'};}
  const next=lang==='en'?'next':lang==='uk'?'наступн[а-яіїєґ]+':'следующ[а-яё]+';
  const coming=lang==='en'?'this\\s+coming|this|coming':lang==='uk'?'найближч[а-яіїєґ]+|цього|цієї|цю':'ближайш[а-яё]+|эт[а-яё]+';
  for(const w of cfg.weekdays){
    m=text.match(wb('(?:(?:'+cfg.weekdayPrep+')\\s+)?(?:(?:('+next+'|'+coming+'))\\s+)?('+WEEKDAY_FORMS[lang][w.dow]+')'));
    if(m){
      const offset=(w.dow-today.getDay()+7)%7;
      const isNext=m[1]&&wb(next).test(m[1]);
      const diff=isNext?(7-((today.getDay()+6)%7))+((w.dow+6)%7):(offset||7);
      return {date:iso(days(today,diff)),match:m};
    }
  }
  return null;
}
function dayPart(text,lang,tonight){
  for(const [kind,p] of DAYPART[lang]){const m=text.match(wb(p));if(m)return {kind,match:m};}
  return tonight?{kind:'evening',match:null}:null;
}
function convertHour(h,part,meridiem,raw,cfg,ambiguous){
  if(meridiem){if(h<1||h>12)return null;return h%12+(meridiem==='pm'?12:0);}
  if(part&&h>=1&&h<=12){
    if(part.kind==='night')return h>=8&&h<12?h+12:h%12;
    return h%12+(['afternoon','evening'].includes(part.kind)?12:0);
  }
  if(ambiguous&&h>=1&&h<=12)return null;
  return h;
}
function clock(text,lang,cfg,tonight){
  const part=dayPart(text,lang,tonight), tokens='(\\d{1,2}|'+cfg.hourWordsList+(lang==='uk'?'|'+alternation(UK_HOUR_FORMS):'')+')', pre='(?:'+cfg.prep+'\\s+)?';
  const ampm='(?:\\s*(am|pm|a\\.m\\.|p\\.m\\.))?';
  let m,h,min,spoken=false;
  if(lang==='en'){
    m=text.match(wb(pre+'(?:half\\s+(?:past\\s+)?|(?:a\\s+)?quarter\\s+(past|to)\\s+)'+tokens+ampm));
    if(m){h=number(m[2],lang,cfg);min=m[1]?15:30;const direction=m[1]&&m[1].toLowerCase();let mer=m[3];if(direction==='to'){if(h===12&&mer)mer=mer.replace(/\./g,'').toLowerCase()==='am'?'pm':'am';h=h===1?12:h-1;min=45;}spoken=true;return finish(m,h,min,mer,String(m[2]),spoken);}
    m=text.match(wb(pre+'(\\d{1,2}|five|ten|twenty|twenty[\\s-]+five)\\s+(past|to)\\s+'+tokens+ampm));
    if(m){min=/twenty[\s-]+five/i.test(m[1])?25:number(m[1],lang,cfg);h=number(m[3],lang,cfg);let mer=m[4];if(m[2].toLowerCase()==='to'){if(h===12&&mer)mer=mer.replace(/\./g,'').toLowerCase()==='am'?'pm':'am';h=h===1?12:h-1;min=60-min;}return finish(m,h,min,mer,String(m[3]),true);}
  }else if(lang==='ru'){
    const ord='('+alternation(ORD.ru.slice(0,12))+')';
    m=text.match(wb('(?:(?:в|на)\\s+)?пол\\s*'+ord));if(m){h=ordinal(m[1],lang)-1||12;return finish(m,h,30,null,String(h),true);}
    m=text.match(wb('(?:(?:в|на)\\s+)?без\\s+четверти\\s+'+tokens));if(m){h=number(m[1],lang,cfg)-1||12;return finish(m,h,45,null,String(h),true);}
  }else{
    const uord=['першу','другу','третю','четверту','п’яту','шосту','сьому','восьму','дев’яту','десяту','одинадцяту','дванадцяту'];
    m=text.match(wb('(?:о\\s+|об\\s+)?(пів|чверть)\\s+на\\s+('+alternation(uord)+')'));
    if(m){h=uord.findIndex(x=>norm(x)===norm(m[2]))||12;return finish(m,h,norm(m[1])==='пів'?30:15,null,String(h),true);}
    m=text.match(wb('(?:о\\s+|об\\s+)?(?:за\\s+чверть\\s+до)\\s+('+alternation(ORD.uk.slice(0,12))+')'));
    if(m){h=ordinal(m[1],lang)-1||12;return finish(m,h,45,null,String(h),true);}
  }
  const noon=lang==='en'?'(?:at\\s+)?(?:noon|midday|midnight)':lang==='uk'?'(?:о\\s+|об\\s+)?(?:полудні|опівдні|опівночі)':'(?:в\\s+)?(?:полдень|полночь)';
  m=text.match(wb(noon));if(m)return {match:m,time:/midnight|опівночі|полночь/i.test(m[0])?'00:00':'12:00',part};
  m=text.match(wb(pre+'(\\d{1,2})[:.\\-–](\\d{2})'+ampm));
  if(m)return finish(m,Number(m[1]),Number(m[2]),m[3],m[1],false);
  // Speech engines sometimes transcribe a clock as two numbers separated by a space.
  // Require a time preposition for this form to avoid stealing ordinary task numbers.
  m=text.match(wb(cfg.prep+'\\s+(\\d{1,2})\\s+(\\d{2})'+ampm));
  if(m)return finish(m,Number(m[1]),Number(m[2]),m[3],m[1],false);
  m=text.match(wb(pre+tokens+'\\s*(am|pm|a\\.m\\.|p\\.m\\.)'));if(m)return finish(m,number(m[1],lang,cfg),0,m[2],m[1],false);
  const noun=cfg.hourNoun?'(?:\\s+'+cfg.hourNoun+')?':'';
  m=text.match(wb(cfg.prep+'\\s+'+tokens+noun));
  if(!m&&part){m=text.match(wb(tokens+noun+'\\s+(?:'+DAYPART[lang].map(x=>x[1]).join('|')+')'));}
  if(m)return finish(m,number(m[1],lang,cfg),0,null,m[1],false);
  return null;
  function finish(match,h,min,meridiem,raw,spoken){
    if(!Number.isInteger(h)||h<0||h>23||min<0||min>59)return {invalid:true,match};
    const marker=meridiem?meridiem.replace(/\./g,'').toLowerCase():null;
    const actual=convertHour(h,part,marker,raw,cfg,spoken&&lang==='en');
    if(actual===null)return {ambiguous:true,match,part};
    return {match,time:pad(actual)+':'+pad(min),part};
  }
}
function parse(raw,lang='ru',now=new Date()){
  lang=LANGS[lang]?lang:'ru';const cfg=LANGS[lang];
  let cmd=alarm(String(raw).trim(),lang),text=cmd.text,date=iso(now),time=null,review=false;
  const rel=relative(text,lang,cfg,now);
  let cal=null;
  if(rel){date=rel.date;time=rel.time;text=remove(text,rel.match);}
  else {cal=calendar(text,lang,cfg,now);if(cal&&!cal.invalid){date=cal.date;text=remove(text,cal.match);if(cal.yearMatch){const again=text.match(wb(esc(cal.yearMatch[0])));text=remove(text,again);}}else if(cal?.invalid){review=true;}}
  if(!time&&!review){
    const t=clock(text,lang,cfg,cal?.tonight);
    if(t&&t.time){time=t.time;text=remove(text,t.match);if(t.part?.match){const part=dayPart(text,lang,false);if(part)text=remove(text,part.match);}}
    else if(t&&(t.ambiguous||t.invalid))review=true;
  }
  // With a vague day part preserve the user's words, never invent a time.
  let title=clean(text);if(!title)title=cmd.enabled?({ru:'Будильник',uk:'Будильник',en:'Alarm'}[lang]):({ru:'Задача',uk:'Завдання',en:'Task'}[lang]);
  title=title.charAt(0).toUpperCase()+title.slice(1);
  return {date,time,text:title,activateAlarm:cmd.enabled&&!review,needsReview:review};
}
const api={parse,LANGS};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.VoiceTaskParser=api;
})(typeof globalThis!=='undefined'?globalThis:this);
