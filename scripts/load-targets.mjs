// One row per assessable leaf. A shared point can lead to more than one teaching passage.
export default function(d,{lines,assert,write}){
 const targets=lines('anchors'),ref=Object.fromEntries(d.refs.map(r=>[r.id,r]));
 const qs=new Set([...d.questions,...d.papers,...d.transfers].map(q=>q.id));
 const labs=new Set(Object.values(d.lessons).flatMap(l=>l.labs));
 for(const line of targets){
  const [id,places,more,tip,extra]=line.split('|');
  const c=d.checks[id],r=ref[id];assert(c&&r&&places&&more&&tip&&!extra&&!c.places,line);
  c.places=places.split(' ').map(s=>{
   const [lesson,ix]=s.split('.');
   const title=d.lessons[lesson]?.blocks.filter(([k])=>k==='#')[+ix-1]?.[1];
   assert(title&&r.lessons.includes(lesson),id+' '+s);
   return {lesson,ix:+ix,title}
  });
  assert.deepEqual(c.places.map(x=>x.lesson),r.lessons,id);
  assert(labs.has(more)||qs.has(more)||(more.startsWith('CP')&&d.cp[more.slice(2)]),line);
  Object.assign(c,{tip,more})
 }
 for(const id in d.checks)assert(d.checks[id].places,id+' needs a precise reference');
 assert.equal(targets.length,108);
 const urls=['# Finding the teaching and independent checks','',
 'Each code with Roman numerals is assessed separately. The URL fragments below follow START_HERE.html or the hosted index.html. A disclosure within the check gives a short example. Each check has its own answer field and comparison points. Its ticks are for reflection and give no marks.','','| Code | Teaching section | Check | Next activity | Evidence points |','|---|---|---|---|---:|'];
 for(const r of d.refs){
  const c=d.checks[r.id];if(!c.places)continue;
  const lesson=c.places[0].lesson;
  const link=(label,path)=>'['+label+'](../START_HERE.html#'+path+')';
  const path=l=>'lesson/'+l+'/';
  const h=c.places.map(o=>link(o.lesson+' · '+o.title,path(o.lesson)+'model/'+r.id)).join(' / ');
  const more=c.more.startsWith('CP')?'cp/'+c.more.slice(2):c.more.startsWith('W')?'lab/'+c.more:/^P\d+$/.test(c.more)?'paper/'+c.more:'q/'+c.more;
  const next=r.id.startsWith('20.5(')?link('W19','lab/W19/'+r.id)+(c.more==='W19'?'':' / '+link(c.more,more)):link(c.more,more);
  urls.push('| '+r.id+' | '+h+' | '+link('Check '+r.id,path(lesson)+'checks/'+r.id)+' | '+next+' | '+c.evidence.length+' |')
 }
 write('reports/anchors.md',urls.join('\n'))
}
