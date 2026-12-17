import type { BattleQuestion } from './campaign-practice';

const starter=['Genes & alleles','Segregation','Dominance','Test crosses'];
export type Stop={label:string; start:number; count:number; stamp?:string};

// Keep every sampled question and its original key. An untagged topic is
// not proof of a lesson number, and a sample is not the entire syllabus.
export function lessonStops(deck:BattleQuestion[]):Stop[]{
  const stops:Stop[]=[];
  let previous='';
  for(const [i,q] of deck.entries()){
    const id=q.lesson_id?.trim();
    const topic=q.topic?.trim().replace(/[_-]+/g,' ');
    const pair=Math.floor(i/2);
    const key=!q.id?'starter:'+pair:id?'lesson:'+id:'topic:'+(topic||'');
    if(key===previous){
      stops[stops.length-1].count++;
      continue;
    }
    const number=id?.match(/(?:^|-)l0*(\d+)$/i)?.[1];
    const label=!q.id?starter[pair]??'Practice':number?
      'Lesson '+number+(topic?' · '+topic:''):topic||'Module practice';
    const stamp=!q.id?'starter-'+pair:id&&/^[a-z0-9_-]{1,96}$/i.test(id)?'lesson-'+id:undefined;
    stops.push({label,start:i,count:1,stamp});
    previous=key;
  }
  return stops;
}

export function routeFrom<T>(cards:T[],start:number){
  if(!Number.isInteger(start)||start<=0||start>=cards.length)return cards;
  return [...cards.slice(start),...cards.slice(0,start)];
}

export function routeProgress(stops:Stop[],start:number,answers:boolean[]){
  const total=stops.reduce((n,stop)=>n+stop.count,0);
  return stops.map(stop=>{
    const offset=(stop.start-start+total)%total;
    const replies=answers.slice(offset,offset+stop.count);
    return {...stop,offset,seen:replies.length,correct:replies.filter(Boolean).length};
  });
}

export function reviewQueue(answers:boolean[],size:number){
  return Array.from({length:size},(_,i)=>i).filter(i=>answers[i]!==true);
}
