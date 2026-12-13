function suggestedVariant(q){
 const pristine=x=>!latest(x.id)&&!S.drafts[x.id]?.answer&&!S.drafts[x.id]?.hint&&!S.drafts[x.id]?.helped;
 const candidates=D.questions.filter(x=>x.lesson===q.lesson&&x.id!==q.id&&x.level>=2&&pristine(x));
 if(q.source==='past'&&pristine(Q[q.transfer]))return Q[q.transfer];
 const rank=x=>5*Number(x.spec.some(s=>q.spec.includes(s)))+3*Number(x.id===q.transfer)+Number(x.type!==q.type);
 return candidates.sort((a,b)=>rank(b)-rank(a))[0]||null
}
function reviewRows(){
 const history=new Map(),count=new Map(),gaps=diagnosticNeeds().map(x=>x.bridge);
 for(const a of S.attempts){
  if(!history.has(a.qid))history.set(a.qid,[]);
  history.get(a.qid).push(a);
  if(missed(a)){
   const k=a.cause?namedCause(a):a.qid;
   count.set(k,(count.get(k)||0)+1)
  }
 }
 const rows=[];
 for(const [id,series] of history){
  const q=Q[id],a=series.filter(x=>!pendingMark(x)).at(-1),r=S.reviews[id];if(!a||!r)continue;
  const early=needPractice(a)&&!r.via&&!r.deferred,ready=due(id)||(early&&!(r.skipUntil>day()));
  const high=missed(a)&&a.confidence==='sure',again=missed(a)&&(count.get(a.cause?namedCause(a):id)||0)>1;
  const gap=gaps.includes(L[q.lesson].bridge)||S.ui['bridge'+q.lesson]==='no',reasons=[];
  if(high)reasons.push('You were confident but lost marks. Check the first decision you made.');
  if(again)reasons.push(a.cause?'You recorded the same cause more than once.':'You have lost marks on this question more than once.');
  if(gap)reasons.push('A starting check flagged '+D.bridges[L[q.lesson].bridge].title.toLowerCase()+'.');
  if(due(id))reasons.push('The spaced review is due. Try a different question before reading any notes.');
  if(a.guess)reasons.push('You marked your answer as a guess.');
  if(a.revealed||a.helped||a.hintLevel)reasons.push('You used help, opened the model early or repeated the question on the same day.');
  if(!reasons.length)reasons.push(missed(a)?'There were marks left to collect.':'Keep this decision available after a gap.');
  const score=12*Number(high)+8*Number(again)+5*Number(gap)+4*Number(due(id))+3*Number(missed(a))+Number(a.guess);
  rows.push({id,q,a,r,ready,score,reasons,first:series[0],independent:series.filter(x=>unassisted(x)&&!pendingMark(x)).at(-1),wasMissed:series.some(missed)})
 }
 return rows.sort((a,b)=>Number(b.ready)-Number(a.ready)||b.score-a.score||a.r.due.localeCompare(b.r.due)||a.id.localeCompare(b.id))
}
const reviewTabs=[['now','Up next'],['errors','Mistakes'],['calendar','All reviews'],['progress','Progress'],['papers','Tests & marking']];
function reviewEntry(row){
 const {q,a,r,id,first,independent:ind,reasons}=row,next=suggestedVariant(q);
 const trial=S.drafts[id],unfinished=trial&&!trial.submitted&&(trial.answer||trial.paper||trial.working||trial.hint);
 const dest=next?.id||id,waiting=pendingMark(draftAttempt(id)),deferUntil=r.skipUntil>day()?r.skipUntil:r.due;
 return '<article class="reviewItem" data-question="'+id+'"><div class="between">'+tag(id+' · '+attemptLabel(a))+'<small>'+prettyDay(deferUntil)+'</small></div>'+
 '<h3>'+fmt(q.source==='past'?paperLabel(q):L[q.lesson].title)+'</h3><p>'+fmt(q.source==='past'?q.title:excerpt(q.prompt,154))+'</p>'+
 '<p class="caption">'+esc(attemptScore(a))+(a.cause?' · '+fmt(namedCause(a)):'')+(r.via?' · '+esc(r.via)+(r.passed?' solved independently':' attempted'):'')+'</p>'+
 wrap(waiting?link('Finish marking',goQ(id),'btn primary'):btn(next?(due(id)?'Delayed transfer':'Try a new question')+' · '+dest:unfinished?'Continue draft':'Review old question','reviewStart',id+':'+dest,'primary small'),
 next&&!waiting?btn(unfinished?'Continue draft':'Retry original','reviewStart',id+':'+id,'small'):'',btn('Why this question?','reviewWhy',id,'quiet small'))+
 (!next?'<p class="caption">No unused linked variant remains in this lesson. This is a repeat.</p>':'')+
 '<details data-keep="mist-'+id+'"><summary>Original answer, diagnosis and help</summary><div class="compare"><div><h4>First submission · v'+first.questionVersion+'</h4><p class="draft">'+esc(answerText(q,first))+'</p><small>'+esc(attemptScore(first))+' · '+first.hintLevel+' hints</small></div><div><h4>Latest independent attempt</h4>'+
 (ind?'<p class="draft">'+esc(answerText(q,ind))+'</p><small>'+esc(attemptScore(ind))+' · '+whenAnswered(ind)+'</small>':'<p>None yet.</p>')+'</div></div>'+
 (a.note?'<blockquote>'+esc(a.note)+'</blockquote>':'')+(missed(a)?'<h4>One possibility to check</h4><p>'+fmt(a.feedback&&q.options?a.feedback:q.error)+'</p>':'')+
 (a.hintLevel?'<h4>Hints used</h4><ol>'+q.hints.slice(0,a.hintLevel).map(h=>'<li>'+fmt(h)+'</li>').join('')+'</ol>':'')+
 wrap(btn('Attempt history','history',id,'small'),btn('Revisit a prerequisite','bridge',L[q.lesson].bridge,'small'),link('Explanation · '+q.lesson,goLesson(q.lesson,'model'),'textlink'),link('Saved answer',goQ(id),'textlink'))+'</details>'+
 '<details data-keep="later-'+id+'"><summary>Change the review date</summary>'+wrap(btn('Skip today','reviewLater',id+':skip','quiet small'),[1,3,7,14].map(n=>btn('In '+n+(n===1?' day':' days'),'reviewLater',id+':'+n,'small')).join(''),btn('Bring forward to today','reviewLater',id+':0','quiet small'))+'</details></article>'
}
function workToFinish(){
 const pending=Object.keys(S.drafts).filter(id=>pendingMark(draftAttempt(id)));
 const other=Object.keys(S.drafts).filter(id=>{const d=S.drafts[id];return !d.submitted&&(d.answer||d.working||d.paper||d.hint)});
 const runs=[...Object.values(S.exams),...S.history].filter(e=>e.status==='paused'||examStats(EX[e.paper],e).pending);
 if(!pending.length&&!runs.length&&!other.length)return '';
 return '<section class="finishBox">'+tag('Continue your work')+wrap(pending.map(id=>link(id+' · mark now',goQ(id),'btn small')).join(''),runs.map(e=>link(esc(EX[e.paper].title)+' · '+(e.status==='paused'?'paused':examStats(EX[e.paper],e).pending+' marks pending'),e.status==='paused'?examURL(EX[e.paper]):runURL(EX[e.paper],e),'btn small')).join(''))+
 (other.length?'<details><summary>'+other.length+' unfinished drafts</summary>'+wrap(other.map(id=>link(id,goQ(id),'btn small')) )+'</details>':'')+'</section>'
}
function progressStatus(){
 const tally=order.map(lessonStatus);
 return '<section><h2>Reading and recall</h2><p>'+order.filter(id=>S.read[id]).length+' / '+order.length+' lessons ticked as read · '+tally.filter(v=>v==='Secure').length+' currently secure.</p>'+
 message('Secure needs independent full marks on different questions. At least one must be an unseen linked problem, started when a review was due on a later day. A guess, help, opening a model or repeating one item cannot do this. A due review or a new mistake takes priority.')+
 '<p class="caption">Written answers use your own assessment. The lesson ticks only record reading.</p>'+recallChecklist()+
 D.topics.map(t=>'<details data-keep="progress-'+t.code+'"><summary>'+t.num+' · '+esc(t.name)+' · '+lookup(t.code).filter(id=>S.read[id]).length+' / '+lookup(t.code).length+' read</summary>'+lookup(t.code).map(id=>'<div class="statusLine">'+ticking('read:'+id,id,S.read[id])+'<div>'+link(fmt(L[id].title),goLesson(id))+'<br><small>'+lessonStatus(id)+'</small></div></div>').join('')+'</details>').join('')+'</section>'
}
function reviewScripts(){
 const list=[...Object.values(S.exams),...S.history].filter(e=>e.status==='submitted').sort((x,y)=>y.endedAt-x.endedAt);
 return '<h2>Submitted scripts</h2>'+(list.length?list.map(e=>{
  const p=EX[e.paper],st=examStats(p,e);
  return '<details data-keep="run-'+e.id+'"><summary>'+esc(p.title)+' · '+day(new Date(e.endedAt))+' · '+(st.pending?st.pending+' marks pending':st.earned+' / '+p.total)+'</summary>'+wrap(link('See script and marking',runURL(p,e),'btn small'))+examCorrections(p,e)+'</details>'
 }).join(''):'<p>You have no submitted tests yet.</p>')+wrap(link('Mixed tests','practise/mixed','btn'),link('Mock papers','mocks','btn'))
}
function reviewList(tab,rows){
 const use=tab==='errors'?rows.filter(x=>x.wasMissed):tab==='calendar'?rows.slice().sort((a,b)=>a.r.due.localeCompare(b.r.due)):rows.filter(x=>x.ready);
 const limit=S.ui.reviewLimit||6;
 const needs=diagnosticNeeds().filter(d=>!S.ui['skipGap'+d.id]||S.ui['skipGap'+d.id]<=day());
 return (tab==='now'&&workToFinish()||'')+(tab==='now'&&needs.length?'<div class="finishBox">'+tag('From your starting check')+'<h3>'+esc(D.bridges[needs[0].bridge].title)+'</h3>'+wrap(diagnosticLink(needs[0]),btn('Skip today','skipGap',needs[0].id,'quiet small'))+'</div>':'')+
 '<div class="between"><h2>'+esc(reviewTabs.find(t=>t[0]===tab)[1])+' · '+use.length+'</h2>'+link(icon('print')+' Print my mistakes','print/mistakes','textlink')+'</div>'+
 (use.length?use.slice(0,limit).map(reviewEntry).join('')+(limit<use.length?btn('Show six more','moreReview'):''):message(tab==='now'?'Nothing is waiting today. Choose a question, or check what you remember.':'No entries here yet. You can start with a short question from any chapter.'))+
 wrap(link('Choose a question','practise','btn'),link('Starting check','diagnostic','textlink'))
}
routes.review=([tab='now'])=>{
 if(!reviewTabs.some(t=>t[0]===tab))return '';
 return '<div class="reading"><div class="between">'+tag('Your work   /   '+day())+link('Adjust intervals','plan','textlink')+'</div><h1>Review</h1>'+
 '<nav class="stepsnav" aria-label="Review tools">'+reviewTabs.map(([id,title])=>link(esc(title),'review'+(id==='now'?'':'/'+id),tab===id?'here':'',tab===id?'aria-current="page"':'')).join('')+'</nav>'+
 (tab==='progress'?progressStatus():tab==='papers'?workToFinish()+reviewScripts():reviewList(tab,reviewRows()))+
 wrap(link('Study plan','plan','btn'),link('Back up progress','settings','btn'))+'</div>'
};
actions.reviewWhy=id=>{
 const r=reviewRows().find(x=>x.id===id);if(!r)return;
 showDialog('Why this question?', '<ul>'+r.reasons.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><p>Saved interval · '+S.plans.days[r.r.box]+' day'+(S.plans.days[r.r.box]===1?'':'s')+'. Scheduled for '+r.r.due+' on your device.</p><p>Confident errors, repeated difficulties and prerequisite gaps move up the list. You can skip, reschedule or choose another question.</p>')
};
actions.reviewStart=v=>beginReview(...v.split(':'));
actions.reviewLater=v=>{
 const [id,n]=v.split(':'),r=S.reviews[id];if(!r)return;
 if(n==='skip')r.skipUntil=after(1);else{r.due=after(+n);r.deferred=+n>0;delete r.skipUntil}
 r.at=now();refresh();speak('Review date changed. Find the question in All reviews.')
};
actions.moreReview=()=>{S.ui.reviewLimit=(S.ui.reviewLimit||6)+6;refresh()};
actions.skipGap=id=>{S.ui['skipGap'+id]=after(1);refresh()};
prints.mistakes=()=>{
 const items=reviewRows().filter(r=>r.wasMissed).map(({q})=>q.source==='past'?'<section class="paper-q">'+tag(q.id+' · WCH15/01')+'<h3>'+esc(paperLabel(q))+' · '+nm(q.marks)+'</h3><p>Use the question on PDF page '+q.qp+' of the Pearson paper. Write your reasoning here.</p>'+emptyLines(3+q.marks*2)+'</section>':paperQ(q));
 const extra=[];
 for(const p of Object.values(EX).filter(p=>p.full)){
  const runs=[runFor(p.id),...otherRuns(p)].filter(e=>e?.status==='submitted');
  for(const g of p.groups){
   const missed=g.parts.filter(q=>runs.some(e=>{const a=examAt(e,q);return a.score!=null&&a.score<q.marks}));
   if(missed.length)extra.push('<section class="repeatMock">'+pageHeading(p,'Try again')+groupIntro(g,p,true)+g.parts.map(q=>candidateItem(q,p)).join('')+'</section>')
  }
 }
 return tag('Reaction Notes   /   '+day())+'<h1>My mistakes</h1>'+(items.length||extra.length?'<p>Start again on a clean page. For a linked mock question, all its parts are included.</p>'+items.join('')+extra.join(''):'<p>No marked mistakes to print yet.</p>')
};
