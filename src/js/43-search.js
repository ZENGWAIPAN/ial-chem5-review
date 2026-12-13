// Search the wording a learner saw, never hidden model answers or distractor keys.
const searchKey=s=>Chem.norm(s).replace(/[“”"'’·,;:./_–—]/g,'').replaceAll('sulph','sulf');
const searchable=[];
function buildIndex(){
 if(searchable.length)return;
 const add=(group,title,href,body='',kind='',spec=[],priority=0)=>searchable.push({group,title,href,kind,spec,priority,key:searchKey(group+' '+title+' '+body),head:searchKey(group+' '+title)});
 for(const p of D.points){
  add('Spec '+p.id,p.title,'spec/'+p.id,'','Point',[p.id],8);
  for(const r of p.parts)add('Spec '+r.id,r.title,goLesson(r.lessons[0],'checks')+'/'+r.id,'','Check',[r.id,p.id],7)
 }
 for(const id of order){
  const l=L[id];
  add(id+' · Lesson',l.title,goLesson(id,'model'),[l.ask,...l.blocks.map(b=>b[1]),l.example].join(' '),'Lesson',[...l.spec,...l.refs],5)
 }
 for(const d of Object.values(D.cp))add('CP'+d.id,d.title,'cp/'+d.id,d.aim+' '+d.blocks.flat().join(' '),'Practical',L[d.lesson].refs,4);
 for(const d of Object.values(labs))add(d.id+' · Lab',d.name,'lab/'+d.id,L[d.lesson].title,'Interactive',L[d.lesson].refs,4);
 for(const p of D.papers){
  add(p.id+' · '+paperLabel(p),p.title,'paper/'+p.id,[p.series+' '+p.number,p.key+' '+p.number,'WCH15/01 '+p.series,p.key+' Q'+p.number].join(' '),'Past paper',p.spec,4)
 }
 for(const q of [...D.questions,...D.transfers])add(q.id+' · '+q.command,q.prompt,goQ(q.id),q.extra||'','Practice',q.spec,1);
 for(const [k,[s]] of Object.entries(bookInfo))add('Data Booklet',s,'data/'+k,D.reference[k].flat().join(' '),'Reference',[],4);
 for(const t of D.topics)add('Topic '+t.num+' · Quick review',t.name,'sheet/'+t.code,t.goal,'Review');
 for(const [k,s,t] of [['map','Earlier units and links','prerequisites path synthesis chromium'],['mocks','Mock papers','exam timed'],['sources','Sources and editions','Pearson sources data booklet specification'],['settings','Back up or restore','import export backup save data reset'],['commands','Command words','explain compare justify calculate'],['review','My review queue','mistakes wrong answers return'],['diagnostic','Check what I remember','refresher'],['plan','Plan a session','revision plan exam date']])add('Study tools',s,k,t,'Course',[],3)
}
const excerpt=(s,n=128)=>{s=String(s).replaceAll('**','').replaceAll('\\n',' ');return s.length<=n?s:s.slice(0,n).replace(/\s+\S*$/,'')+'…'};
function findMatches(raw){
 buildIndex();
 const input=raw.trim(),norm=searchKey(input),terms=input.split(/\s+/).map(searchKey).filter(Boolean),code=input.match(/^(?:spec\s*)?((?:16|17|18|19|20)\.\d+(?:\([ivx]+\))?)$/i)?.[1]?.toLowerCase();
 if(!norm)return [];
 const match=r=>code?r.spec.includes(code)?r.priority*10+Number(r.spec[0]===code):0:
 r.head===norm?110:r.head.startsWith(norm)?90:r.head.includes(norm)?70+r.priority:r.key.includes(norm)?50+r.priority:terms.every(t=>r.key.includes(t))?10+r.priority:0;
 return searchable.map(r=>[match(r),r]).filter(([score])=>score).sort((a,b)=>b[0]-a[0]).map(r=>r[1])
}
function searchResult(){
 const s=S.ui.lookup||'';
 if(!s.trim())return '<h2>Ways to search</h2>'+wrap(['Fe3+','16.10','June 2024 14c','Grignard','CP13b','W17'].map(v=>btn(v,'searchTry',v,'small')))+'<p>Search by name, lesson code, ion, practical number or paper reference. Both Fe3+ and Fe³⁺ work.</p>';
 const all=findMatches(s),limit=Number(S.ui.searchLimit||25);
 return '<p class="caption" role="status">'+all.length+' result'+(all.length===1?'':'s')+(all.length>limit?' · first '+limit:'')+'</p>'+
 (!all.length?message('Check the spelling or shorten the phrase. You can also open the '+link('specification index','spec')+'.'):
 '<ol class="indexList">'+all.slice(0,limit).map(r=>'<li>'+link('<div>'+tag(r.group)+'<p>'+fmt(excerpt(r.title))+'</p></div>'+arrow,r.href)+'</li>').join('')+'</ol>'+
 (all.length>limit?btn('More results','moreResults'):''))
}
routes.search=()=>'<div class="reading"><div class="between"><h1>Search</h1>'+btn(back+' Return','goBack','','quiet')+'</div>'+field('search:q','Find a lesson, question or reference',S.ui.lookup||'','type="search" maxlength="125" placeholder="Try Fe3+, 16.10 or June 2024 14c"')+
 '<div id="results">'+searchResult()+'</div></div>';
fields.search=(k,v)=>{S.ui.lookup=v;S.ui.searchLimit=25;$('#results').innerHTML=searchResult()};
actions.searchTry=v=>{fields.search('q',v);const el=$('[data-field="search:q"]');el.value=v;el.focus()};
actions.moreResults=()=>{S.ui.searchLimit=(S.ui.searchLimit||25)+25;refresh()};
