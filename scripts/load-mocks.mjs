// Every mark has an explicit skill. A leading + marks a Level 2+ mathematical step.
// Slots are fixed per edition. The first authored alternative is correct and moves with its ID.
export default (data,{lines,assert,list,write})=>{
 const refs=new Set([...data.points,...data.refs].map(x=>x.id));
 const listOfPapers=[],ids=new Set(),uniqueStems=new Set(data.questions.map(q=>q.prompt));
 let paper,group,q,slot;
 const point=(s,t)=>{assert(s&&t,q.id);q.points.push({id:q.id+'-m'+(q.points.length+1),skill:s.replace(/^\+/,''),math:s.startsWith('+'),evidence:t})};
 for(const line of lines('mocks')){
  const tag=line[0],t=line.slice(1),a=t.split('|');
  if(tag==='@'){
   const [id,title,key]=a;
   assert(/^[12]$/.test(id)&&title&&/^[ABCD]{20}$/.test(key)&&!listOfPapers.some(x=>x.id===id),line);
   paper={id,title,key,minutes:105,version:1,groups:[]};slot=0;listOfPapers.push(paper)
  }else if(tag==='#'){
   const [section,n,context,fig,cp]=a;
   assert('ABC'.includes(section)&&+n===paper.groups.length+1&&context,line);
   group={id:'F'+paper.id+'-'+n,section,n,context,fig,cp,parts:[]};paper.groups.push(group)
  }else if(tag==='?'||tag==='$'){
   const [part,lesson,ref,level,command,prompt,extra,fig]=a,id=group.id+part;
   assert(!ids.has(id)&&/^[a-z](?:\(i+\))?$/.test(part)&&data.lessons[lesson]&&list(ref).every(x=>refs.has(x))&&['1','2','3'].includes(level)&&command&&prompt&&extra,line);
   assert((tag==='?')===(group.section==='A')&&!uniqueStems.has(prompt),line);
   ids.add(id);uniqueStems.add(prompt);
   q={id,part,lesson,section:group.section,number:group.n+part,group:group.id,spec:list(ref),level:+level,command,prompt,cp:group.cp,source:'mock',paper:paper.id,version:1,fig,points:[],type:tag==='?'?'C':command==='Calculate'?'N':group.section==='C'?'X':'W'};
   if(tag==='?')q.skill=extra;
   else{assert(/^[1-9]\d?[dp]?$/.test(extra),line);q.lines=parseInt(extra);q.drawing=extra.includes('d');q.newPage=extra.includes('p')}
   group.parts.push(q)
  }else if(tag==='='){
   assert(a.length===4&&q.skill,line);
   q.options=a.map((s,i)=>{const [text,why]=s.split('~');assert(text&&why,s);return {id:q.id+'-'+i,text,why}});
   assert(new Set(q.options.map(x=>x.text)).size===4,q.id);
   const j='ABCD'.indexOf(paper.key[slot++]);
   q.correct=q.options[0].id;
   const right=q.options.shift();q.options.splice(j,0,right);
   point(q.skill, right.why);q.exam='ABCD'[j]+' · '+right.text+'. '+right.why
  }else if(tag==='>'){assert(a.length===2,line);point(...a)}
  else if(tag==='<')q.exam=t;
  else if(tag==='!')[q.error,q.repair,q.partial,q.alternative]=a;
  else if(tag==='^')q.answerFig=t;
  else if(tag==='%')group.table=(group.table||[]).concat([a]);
  else throw Error(line);
 }
 let report=['# Mock paper blueprints','','All material here is original. Marks are calculated from the points in the marking guides. M counts a mathematical demand at Level 2 or above. It is our classification for practice. A tick for identifying a colour, a sign alone or recalling a formula carries no mathematical credit here.','','Every line below is one mark. Equivalent correct work is creditworthy. The final columns give the skill and an example of the evidence required.'];
 for(const p of listOfPapers){
  const qs=p.groups.flatMap(g=>g.parts),score={A:0,B:0,C:0};p.maths=0;
  for(const z of qs){
   assert(z.points.length&&z.exam&&z.error&&z.repair&&z.error.startsWith('I '),z.id);
   assert(z.type==='C'?z.points.length===1&&z.options.length===4:z.lines&&z.partial&&z.alternative,z.id);
   z.rubric=z.points.map(x=>x.evidence);z.marks=z.points.length;
   z.maths=z.points.filter(m=>m.math).length;
   p.maths+=z.maths;score[z.section]+=z.marks;
  }
  for(const g of p.groups){g.marks=g.parts.reduce((n,x)=>n+x.marks,0);assert(g.marks,g.id)}
  p.score=score;p.total=Object.values(score).reduce((a,b)=>a+b,0);
  const done=score.A===20&&score.B===50&&score.C===20&&p.maths>=18;
  console.log('Mock',p.id,score,p.maths,'maths');
  if(!done&&process.env.DRAFT_MOCK==='yes')continue;
  assert(done,JSON.stringify({score,maths:p.maths}));
  assert(new Set(qs.map(x=>x.lesson[0])).size===5&&qs.some(x=>x.marks>=6)&&qs.some(x=>x.cp)&&qs.some(x=>/Data Booklet/.test(x.prompt)),p.id);
  delete p.key;data.mocks.push(p);
  report.push('','## '+p.title,'','105 minutes · '+Object.entries(score).map(([s,n])=>s+' '+n).join(' + ')+' = '+p.total+' marks · '+p.maths+' mathematical marks','','|Mark|Part|Spec|M|Skill|Evidence|','|--|--|--|--|--|--|');
  let n=0;
  for(const z of qs)for(const m of z.points)report.push('| '+[++n,z.section+' '+z.number,z.spec.join(', '),m.math?'M':'',m.skill,m.evidence].join(' | ')+' |');
 }
 write('reports/mock-blueprint.md',report.join('\n'))
};
