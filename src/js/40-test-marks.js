function scoreSummary(p,e){
 const st=examStats(p,e),done=!st.open;
 return '<section class="scoreCard" role="status">'+tag(done?'Marking complete':'Marking in progress')+'<div class="testTotal"><span><b>'+st.earned+'</b> earned</span><span><b>'+st.marked+'</b> marked</span><span><b>'+st.pending+'</b> pending</span></div><p>'+
 (done?'Raw score <strong>'+st.earned+' / '+p.total+'</strong>.':'Only marked parts are counted. No final score yet.')+' '+nm(st.auto)+' checked automatically · '+nm(st.self)+' self-assessed.</p></section>'
}
function partResult(q,r){
 const marked=Number.isInteger(r.score);
 return (r.flag?'Flagged · ':'')+(marked?r.score+' / '+q.marks:'Pending · '+nm(q.marks))+(r.auto?' · Auto':marked?' · Self-assessed':'')
}
function markRef(e,i){return e.id+':'+i}
function lookupRun(id){return [...Object.values(S.exams),...S.history].find(e=>e.id===id)}
function examReport(p,e){
 const st=examStats(p,e),pending=p.parts.find(q=>examAt(e,q).score==null);
 const first=pending?p.loc[pending.id]:0;
 if(!redrawing&&pending)setCursor(runURL(p,e),p.title+' · '+st.pending+' marks pending',scrollY);
 return '<div class="reading">'+link(back+' '+esc(p.title),examURL(p),'textlink')+'<h1>Results and marking</h1><p>'+esc(p.title)+' · '+day(new Date(e.createdAt))+' · '+clockInfo(e)+'</p>'+
 (e.expired?message('<b>Time is up.</b> Your last responses were kept and the script was closed.'):message('Submitted. Your original script is locked. You can return to unfinished marking.'))+scoreSummary(p,e)+
 wrap(btn(pending?'Continue marking '+arrow:'Inspect your script '+arrow,'markGroup',markRef(e,first),'primary'),link('Print my script','print/script/'+e.id,'btn'),link('Marking guide','print/scheme/'+p.id,'btn'))+
 (p.full?table([['Section','Earned','Marked','Pending'],...Object.entries(st.sections).map(([k,s])=>[k,s.earned,s.marked,s.pending])],'Section results'):'')+
 '<h2>Return to any question</h2><p class="caption">Compare written work point by point. To mark an unanswered part as zero, leave its points clear and choose Record zero. A pending mark is different from a zero.</p>'+
 '<div class="resultList">'+p.groups.map((g,i)=>btn('<b>'+(p.full?g.section+' · ':'')+'Q'+g.n+'</b><span>'+g.parts.map(q=>'<span>'+(q.part?'('+q.part+') &nbsp; ':'')+partResult(q,examAt(e,q))+'</span>').join('')+'</span>'+arrow,'markGroup',markRef(e,i),'resultLine')).join('')+'</div>'+
 '<h2>What to work on</h2>'+examCorrections(p,e)+wrap(link('Review queue','review','btn'),link('Practice bank','practise','btn'),link('Back to paper options',examURL(p),'btn'))+'<p class="caption">Self-assessment is for learning. This independent practice score does not predict an official grade or UMS.</p></div>'
}
function examCorrections(p,e){
 const rows=p.parts.filter(q=>{const r=examAt(e,q);return r.score!=null&&(r.score<q.marks||r.flag||r.confidence==='guess')}).sort((a,b)=>Number(examAt(e,b).confidence==='sure'&&examAt(e,b).score<b.marks)-Number(examAt(e,a).confidence==='sure'&&examAt(e,a).score<a.marks));
 if(!rows.length)return '<p>No marked parts to revisit yet. You can still inspect every part of the script.</p>';
 return rows.map(q=>{
 const r=examAt(e,q),reason=r.score<q.marks?(r.confidence==='sure'?'Confident but lost marks':'Lost marks'):r.flag?'Flagged':'Correct guess';
 return '<article class="testCorrection">'+tag(reason+' · '+q.number)+'<p>'+(r.score<q.marks?fmt(q.repair):'Check whether you can explain the decision in new wording.')+'</p>'+wrap(btn('Your answer','markGroup',markRef(e,p.loc[q.id]),'small'),link('Revisit '+q.lesson,goLesson(q.lesson,'model'),'btn small'),link('Related question',goQ(L[q.lesson].practice[1]),'btn small'))+'</article>'
 }).join('')
}
function examKey(q,r,print=false){
 if(q.options){
  return '<div class="choiceKey"><p><b>'+fmt(q.exam)+'</b></p><ol class="reasons">'+q.options.map((o,i)=>'<li class="'+(o.id===q.correct?'right':r?.answer===o.id?'incorrect':'')+'"><b>'+'ABCD'[i]+' · '+fmt(o.text)+'</b>'+(r?.answer===o.id?' <em>Your choice</em>':'')+(o.id===q.correct?' · Correct':'')+'<br>'+fmt(o.why)+'</li>').join('')+'</ol></div>'+negativeGuide(q)
 }
 const points='<ol>'+q.rubric.map((s,i)=>'<li>'+fmt(partCriterion(q,i))+'</li>').join('')+'</ol>';
 return '<div class="scriptKey"><h3>Model answer</h3>'+partText(q,true)+drawPic(q.answerFig)+(print?'<h4>One mark for each point</h4>'+points:'')+
 (q.partial?'<h4>Partial response</h4><blockquote>'+fmt(q.partial)+'</blockquote><p>'+fmt(q.repair)+'</p>':'')+(q.alternative?'<p class="caption"><b>Marking note</b> · '+fmt(q.alternative)+'</p>':'')+'</div>'
}
function entryCopy(q,r){
 return '<div class="draft">'+esc(formatAnswer(q,r.answer)||(!r.paper?'No response recorded.':''))+'</div>'+(r.paper?'<p>Answered on paper.</p>':'')+
 (r.confidence?'<p class="caption">'+esc({sure:'Confident',unsure:'Unsure',guess:'A guess'}[r.confidence])+'</p>':'')
}
function examCompare(q,p,e){
 const r=examAt(e,q),mark=Number.isInteger(r.score);
 const val=e.id+':'+q.id;
 const work='<section><h3>Your script</h3>'+entryCopy(q,r)+(r.edits?.length?'<details><summary>Earlier versions</summary>'+r.edits.map(s=>'<p class="draft">'+esc(formatAnswer(q,s))+'</p>').join('')+'</details>':'')+'</section>';
 const response=q.options?work+examKey(q,r):'<div class="scriptCompare">'+work+'<section><h3>Model answer</h3>'+partText(q,true)+'</section></div>'+drawPic(q.answerFig);
 const box=r.auto?'':'<div class="markbox" id="markbox-'+q.id+'"><h3>'+(mark?'Your marking':'Mark this part')+'</h3><p class="caption">One mark per point supported by your original work. Count equivalent reasoning. Leave a blank script at zero. You can finish later.</p>'+
 q.rubric.map((s,i)=>ticking('testTick:'+val+':'+i,partCriterion(q,i),r.checks.includes(i))).join('')+
 (q.partial?'<details data-keep="partial-'+q.id+'"><summary>Partial answer and repair</summary><blockquote>'+fmt(q.partial)+'</blockquote><p>'+fmt(q.repair)+'</p></details>':'')+
 (q.alternative?'<p class="caption">'+fmt(q.alternative)+'</p>':'')+wrap(mark?btn('Revise self-assessment','testRemark',val,'quiet'):btn(r.checks.length?'Record '+nm(r.checks.length):'Record zero','testMark',val,'primary','id="record-'+q.id+'"'))+'</div>';
 const diagnose=mark?message((r.score<q.marks&&r.confidence==='sure'?'<b>Confident, but dropped marks.</b> ':r.score===q.marks&&r.confidence==='guess'?'<b>Correct guess.</b> Check the reasoning before you move on. ':'')+
 (r.score<q.marks?fmt(q.repair)+' ':'')+link('Revisit '+q.lesson,goLesson(q.lesson,'model')),r.score===q.marks?'good':'bad'):'';
 return '<section class="examPart" tabindex="-1" id="marked-'+q.id+'"><div class="between">'+tag('Part '+q.number)+'<strong>'+partResult(q,r)+'</strong></div>'+testPrompt(q,p)+response+box+diagnose+'</section>'
}
function examMark(p,e){
 const i=e.markIndex||0,g=p.groups[i];
 const next=[...p.groups.slice(i+1),...p.groups.slice(0,i+1)].find(t=>t.parts.some(q=>examAt(e,q).score===null));
 if(!redrawing)setCursor(runURL(p,e,'mark'),p.title+' · Mark question '+g.n,scrollY);
 return '<div class="reading">'+link(back+' Results and marking',runURL(p,e),'textlink')+scoreSummary(p,e)+
 select('markFind:'+e.id,'Compare another question',i,p.groups.map((g,k)=>[k,(p.full?g.section+' · ':'')+'Q'+g.n+' · '+(g.parts.some(q=>examAt(e,q).score===null)?'Pending':'Marked')]))+
 groupIntro(g,p)+g.parts.map(q=>examCompare(q,p,e)).join('')+wrap(i?btn(back+' Previous','markGroup',markRef(e,i-1)):'',i<p.groups.length-1?btn('Next question '+arrow,'markGroup',markRef(e,i+1)):'',next?btn('Next pending','findPending',e.id,'primary'):'',link('Return to results',runURL(p,e),'btn '+(next?'':'primary')))+'</div>'
}
actions.markGroup=v=>{
 const [run,j]=v.split(':'),e=lookupRun(run);if(!e||e.status!=='submitted')return;
 const p=EX[e.paper];if(!p.groups[+j])return;e.markIndex=+j;save();route(runURL(p,e,'mark'))
};
actions.findPending=run=>{
 const e=lookupRun(run),p=EX[e.paper],i=e.markIndex;
 const q=[...p.groups.slice(i),...p.groups.slice(0,i)].flatMap(g=>g.parts).find(q=>examAt(e,q).score===null);
 if(!q)return;actions.markGroup(markRef(e,p.loc[q.id]));
 const el=document.getElementById('marked-'+q.id);el?.focus({preventScroll:true});el?.scrollIntoView({block:'start'})
};
fields.markFind=(run,j)=>actions.markGroup(markRef(lookupRun(run),j));
fields.testTick=(k,v,el)=>{
 const [run,id,i]=k.split(':'),e=lookupRun(run),r=e.entries[id];
 if(e.status!=='submitted'||r.auto||r.score!==null){el.checked=r.checks.includes(+i);speak('Choose Revise self-assessment before changing recorded marks.');return}
 r.checks=r.checks.filter(n=>n!==+i);if(v)r.checks.push(+i);
 $('#record-'+id).textContent=r.checks.length?'Record '+nm(r.checks.length):'Record zero';
};
actions.testMark=v=>{
 const [run,id]=v.split(':'),e=lookupRun(run);if(!e||e.status!=='submitted')return;
 const r=e.entries[id],p=EX[e.paper],q=p.byId[id];if(r.auto||r.score!==null)return;
 r.score=r.checks.length;r.markedAt=now();
 const a=S.attempts.find(x=>x.attemptId===e.id+'-'+id);
 if(a)markSelf(a,q,r.score);else archiveMix(p,e,q,r);
 refresh('#marked-'+id,true);speak(nm(r.score)+' recorded. '+examStats(p,e).pending+' marks pending.')
};
actions.testRemark=v=>{
 const [run,id]=v.split(':'),e=lookupRun(run),r=e.entries[id];if(e.status!=='submitted'||r.auto)return;
 r.score=null;const a=S.attempts.find(x=>x.attemptId===e.id+'-'+id);if(a){a.score=null;a.selfMarks=null;a.pendingMarks=EX[e.paper].byId[id].marks;a.errorTags=[]}
 refresh('#markbox-'+id);$('#markbox-'+id+' input')?.focus()
};
