const allMocks=()=>D.mocks.flatMap(m=>EX[m.id].parts).filter(q=>runFor(q.paper)?.status==='submitted');
const qTopic=q=>topicFor(q.lesson).num;
const qSeason=q=>q.series||Q[q.inspiration]?.series||(q.source==='mock'?'Mock '+q.paper:'Original');
const matchesSpec=(q,s)=>!s||q.spec.some(k=>k===s||k.startsWith(s+'('));
function bankPool(){
 const source=S.ui.bet||'original';
 return source==='original'?D.questions:source==='past'?D.papers:source==='transfer'?D.transfers:source==='mock'?allMocks():[...D.questions,...D.papers,...D.transfers,...allMocks()]
}
function bankStatus(q){
 const a=latest(q.id),d=S.drafts[q.id];
 if(q.source==='mock')return partResult(q,examAt(runFor(q.paper),q));
 if(d&&d.answer&&!d.submitted)return 'Draft';
 if(!a)return 'New';
 if(a.mode==='view')return 'Model viewed';
 if(pendingMark(a))return 'Marking pending';
 return a.score+' / '+q.marks+(a.mode==='self'?' · Self-assessed':'')+(due(q.id)?' · Due':a.guess?' · Guessed':a.hintLevel||a.revealed||a.helped?' · Assisted':'')
}
function bankResults(){
 const pool=bankPool(),u=S.ui,query=searchKey(u.bWord||''),cause=searchKey(u.bWhy||''),byError=u.bMode==='error';
 const chosen=pool.filter(q=>{
  const data={bTopic:qTopic(q),bLesson:q.lesson,bType:q.type,bLevel:q.level,bCP:q.cp,bMarks:q.marks,bCmd:q.command,bSeason:qSeason(q)};
  if(!Object.entries(data).every(([k,v])=>!u[k]||v==u[k])||!matchesSpec(q,u.bSpec))return false;
  if(byError&&((u.bError&&q.error!==u.bError)||cause&&!searchKey(q.error).includes(cause)))return false;
  if(query&&!searchKey(q.id+' '+q.prompt+' '+(q.extra||'')+' '+(q.title||'')+' '+qSeason(q)+' '+(q.number||'')).includes(query))return false;
  if(u.bState){
   if(q.source==='mock'){
    const r=examAt(runFor(q.paper),q);return u.bState==='lost'?r.score!==null&&r.score<q.marks:u.bState==='pending'?r.score===null:false
   }
   const a=latest(q.id);
   if(u.bState==='new')return !a;
   if(u.bState==='due')return due(q.id);
   if(u.bState==='pending')return pendingMark(a);
   if(u.bState==='lost')return a&&a.score!==null&&a.score<q.marks;
  }
  return true
 }).sort((a,b)=>a.lesson.localeCompare(b.lesson)||a.id.localeCompare(b.id,'en-GB',{numeric:true}));
 const limit=u.bankLimit||12;
 const items=chosen.slice(0,limit).map(q=>{
  const title=q.source==='past'?paperLabel(q)+' · '+q.title:q.prompt;
  const label=q.source==='mock'?'Mock '+q.paper+' · '+q.number:q.id;
  const desc='<div>'+tag(label+'   /   '+q.command+'   /   '+nm(q.marks))+'<p>'+fmt(excerpt(title,145))+'</p>'+
  (byError?'<p class="causeText">'+fmt(q.error)+'</p>':'')+'<small>'+fmt(q.spec.join(' · '))+' &nbsp; / &nbsp; '+esc(difficulty[q.level])+(q.cp?' &nbsp; / &nbsp; CP'+q.cp:'')+' &nbsp; / &nbsp; '+esc(bankStatus(q))+'</small></div>'+arrow;
  const dest=q.source==='mock'?btn(desc,'markGroup',markRef(runFor(q.paper),EX[q.paper].loc[q.id]),'bankTask'):link(desc,goQ(q.id),'bankTask');
  return '<li>'+dest+'</li>'
 }).join('');
 return '<div class="between"><p role="status">'+chosen.length+' of '+pool.length+' matching'+(chosen.length>limit?' · first '+limit:'')+'</p>'+btn('Clear filters','bankReset','','quiet small')+'</div>'+
 (items?'<ol class="indexList">'+items+'</ol>'+(chosen.length>limit?btn('Show more questions','bankMore'):''):message(u.bet==='mock'&&!pool.length?'Mock questions join this index only after submission. '+link('Open mock papers','mocks'):'No questions fit these filters. Broaden the search or clear the filters.'))
}
const filterKeys=['bTopic','bLesson','bType','bLevel','bCP','bMarks','bCmd','bSeason','bSpec','bError','bWord','bWhy','bState','bankLimit'];
function clearBank(){for(const k of filterKeys)delete S.ui[k]}
function bank(){
 const a=bankPool(),u=S.ui,byError=u.bMode==='error',o=(k,label,options)=>select('bank:'+k,label,u[k]||'',options);
 const uniq=(arr)=>[['','Any'],...[...new Set(arr.filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'en-GB',{numeric:true})).map(x=>[String(x),String(x)])];
 return '<section class="library" id="bank"><div class="between"><h2>Question bank</h2>'+link('How to read the command','commands','textlink')+'</div>'+
 '<p>Find a technique, or start with a mistake you recognise. Use a timed paper for an attempt without topic labels.</p>'+
 tabs([['study','By course'],['error','By mistake']],'bMode',u.bMode||'study')+
 '<div class="bankFilters">'+o('bet','Collection',[['original','Original practice ('+D.questions.length+')'],['past','Past paper guides ('+D.papers.length+')'],['transfer','Original transfers ('+D.transfers.length+')'],['mock','Submitted mock parts'],['all','All available']])+
 o('bTopic','Topic',[['','Any'],...D.topics.map(t=>[t.num,t.num+' · '+t.name])])+o('bType','Question type',[['','Any'],...Object.entries(types)])+o('bState','Last attempt',[['','Any'],['new','No attempt'],['lost','Lost marks'],['pending','Marking pending'],['due','Due']])+'</div>'+
 (byError?'<div class="errorSearch">'+field('bankLive:bWhy','Words from a mistake',u.bWhy||'','type="search" placeholder="e.g. ligand, charge or volume" maxlength="100"')+o('bError','Or choose the exact decision',uniq(a.map(q=>q.error)))+'</div>':'')+
 '<details data-keep="bankMore" '+(u.bLesson||u.bSpec||u.bSeason||u.bCmd||u.bMarks||u.bCP||u.bLevel?'open':'')+'><summary>Specification, lesson, difficulty, practical, series, marks and command</summary><div class="bankFilters">'+
 o('bSpec','Specification',uniq(a.flatMap(q=>q.spec.flatMap(s=>[s,s.split('(')[0]]))))+
 o('bLesson','Lesson',uniq(a.map(q=>q.lesson)))+o('bLevel','Difficulty',[['','Any'],...difficulty.slice(1).map((v,i)=>[i+1,v])])+o('bCP','Core practical',uniq(a.map(q=>q.cp)))+
 o('bSeason','Series or inspiration',uniq(a.map(qSeason)))+o('bMarks','Marks',uniq(a.map(q=>q.marks)))+o('bCmd','Command',uniq(a.map(q=>q.command)))+'</div><p class="caption">Single decision asks for one key idea. Linked steps need more than one decision. Transfer changes a condition or asks you to weigh competing evidence.</p></details>'+
 field('bankLive:bWord','Words in the question or ID',u.bWord||'','type="search" maxlength="120"')+'<div id="bankResults">'+bankResults()+'</div></section>'
}
fields.bank=(k,v)=>{
 if(k==='bet')clearBank();
 S.ui[k]=v;S.ui.bankLimit=12;
 if(k==='bet')refresh();else $('#bankResults').innerHTML=bankResults()
};
fields.bankLive=(k,v)=>{S.ui[k]=v;S.ui.bankLimit=12;$('#bankResults').innerHTML=bankResults()};
actions.bMode=v=>{S.ui.bMode=v;S.ui.bankLimit=12;refresh()};
actions.bankReset=()=>{clearBank();refresh('#bank')};
actions.bankMore=()=>{S.ui.bankLimit=(S.ui.bankLimit||12)+12;refresh()};
function listTests(){
 return '<ol class="topiclist">'+Object.values(EX).filter(p=>!p.full).map(p=>'<li>'+link(tag(nm(p.total))+'<span>'+esc(p.title)+'</span><small>'+p.minutes+' min · '+(S.exams[p.id]?.status||'Start when ready')+'</small>'+arrow,examURL(p))+'</li>').join('')+'</ol>'
}
routes.practise=([tab])=>'<div class="wide exerciseIndex"><div class="between"><h1>Practise</h1>'+link('Check what I remember','diagnostic','textlink')+'</div><nav class="stepsnav" aria-label="Practice tools">'+
 [['','Question bank'],['mixed','Mixed tests'],['exam','Mock papers']].map(([key,label])=>link(label,'practise'+(key?'/'+key:''),(tab||'')===key?'here':'',(tab||'')===key?'aria-current="page"':'')).join('')+link('Past papers','past')+'</nav>'+
 (tab==='mixed'?'<div class="reading"><h2>Try a mixed set</h2><p>Each chapter has a timed or untimed test. Two shorter sets revisit cells and titrations. Each reuses questions from the bank.</p>'+listTests()+'</div>':
 tab==='exam'?'<div class="paperGrid">'+D.mocks.map(m=>mockCard(EX[m.id])).join('')+'</div>':bank())+'</div>';
