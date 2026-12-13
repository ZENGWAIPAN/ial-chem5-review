// The register points to Pearson's public copies. The source PDFs are not distributed.
export default (data,{read,write,lines,rows,unique,list,assert})=>{
 const years=JSON.parse(read('src/content/editions.json'));data.editions=years;
 const registry={};data.transfers=[];
 const refs=new Set([...data.points,...data.refs].map(x=>x.id));
 for(const [id,key,number,marks,topic,depth,qp,ms,er] of rows('paper-index')){
  const season=years[key];assert(season,key);
  const urls={};
  for(const [k,p] of Object.entries({qp,ms,er})){
   if(p==='—'&&k==='er')continue;
   const pp=p.split('–').map(Number);
   assert(pp.length<=2&&pp[0]>0&&pp.at(-1)<=season[k].pages&&pp.at(-1)>=pp[0],id+' page '+p);
   urls[k]=season[k].url+'#page='+pp[0]
  }
  unique(registry,id,{id,key,number,marks:+marks,primaryTopic:+topic,depth,qp,ms,er,urls,series:season.name,paper:'WCH15/01',version:1,source:'past',steps:[],rubric:[],transfer:id+'T'})
 }
 let p,q;
 for(const line of lines('papers')){
  const tag=line[0],v=line.slice(1),a=v.split('|');
  if(tag==='@'){
   const [id,section,lesson,spec,command,title,error,why,cp,level]=a;
   p=registry[id];assert(p&&data.lessons[lesson]&&why&&!p.title&&'ABC'.includes(section),line);
   Object.assign(p,{section,lesson,spec:list(spec),command,title,error,why,cp,level:Number(level)||(p.depth==='deep'?3:2),type:section==='A'?'C':command==='Calculate'?'N':p.depth==='deep'?'X':'W'});
   p.prompt=p.series+' · Q'+p.number;p.checked='2026-12-12';p.status='verified';
   data.papers.push(p);
   q={id:p.transfer,lesson,version:1,spec:p.spec,level:p.level,source:'transfer',inspiration:id,type:'W',cp};
   data.transfers.push(q)
  }else if(tag==='!')p.notice=v;
  else if(tag==='-')p.readFirst=v;
  else if(tag==='?')p.choice=a;
  else if(tag===':')p.hints=a;
  else if(tag==='>')p.steps.push(v);
  else if(tag==='<')p.exam=v;
  else if(tag==='^')p.answerFig=v;
  else if(tag==='=')p.rubric.push(...a);
  else if(tag==='+')p.marking=v;
  else if(tag==='*')p.report=v;
  else if(tag==='%'){p.star=a[0]==='star';p.comparison=a.slice(1)}
  else if(tag==='~'){[q.command,q.prompt,p.change,q.fig]=a}
  else if(tag==='}')q.exam=v;
  else if(tag==='#'){q.rubric=a;q.marks=a.length}
  else if(tag==='$')[q.partial,q.repair,q.alternative]=a;
  else if(tag==='/'){q.error=a[0];q.hints=a.slice(1)}
  else if(tag==='&')q.answerFig=v;
  else throw Error(line)
 }
 const duplicates=new Set(),series=new Set();
 for(const p of data.papers){
  const q=data.transfers.find(q=>q.inspiration===p.id);
  const key=p.series+p.number;assert(!duplicates.has(key),key);duplicates.add(key);series.add(p.series);
  assert(p.notice&&p.choice?.length===3&&p.hints?.length===3&&p.steps.length>=2&&p.exam&&p.marking&&p.rubric.length===p.marks,p.id+' review');
  assert(p.spec.length&&p.spec.every(v=>refs.has(v))&&p.spec.some(v=>v.startsWith(p.primaryTopic+'.')),p.id+' syllabus');
  assert(!p.star||p.marks===6&&p.comparison.length===2,p.id+' levels');
  assert(p.depth!=='deep'||p.steps.length>=3,p.id+' depth');
  assert(q.prompt&&q.rubric?.length&&q.exam&&q.partial&&q.repair&&q.alternative&&q.error&&q.hints.length===2&&p.change,p.id+' transfer');
  q.transfer=data.questions.find(x=>x.lesson===p.lesson&&x.level>=2&&x.spec.some(s=>p.spec.includes(s)))?.id||data.lessons[p.lesson].practice[1];
  data.sources[p.id]={series:p.series,question:p.number,marks:p.marks,qp:p.qp,ms:p.ms,er:p.er,urls:p.urls,checked:p.checked,status:p.status};
 }
 data.papers.sort((a,b)=>a.id.localeCompare(b.id));
 const h=['# WCH15/01 · verified task register','',data.papers.length+' distinct tasks across '+series.size+' series. '+data.papers.filter(p=>p.depth==='deep').length+' extended analyses. Each row links to the original PDF location. The printed question-paper number is the same unless indicated. Use PDF pages for mark schemes and reports, which do not always carry printed page numbers. A dash means no relevant question-specific commentary was used. All solutions, decisions and variants are independently written.','', '| ID | Series | Section & question | Marks | Topic | Primary lesson | Depth | Paper | Scheme | Report | Checked | Status | Why selected |','|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
 for(const p of data.papers)h.push('| '+[p.id,p.series,p.section+' · '+p.number,p.marks,p.primaryTopic,p.lesson,p.depth,...['qp','ms','er'].map(k=>p.urls[k]?'['+p[k]+']('+p.urls[k]+')':'—'),p.checked,p.status,p.why].join(' | ')+' |');
 write('reports/past-papers.md',h.join('\n')+'\n')
};
