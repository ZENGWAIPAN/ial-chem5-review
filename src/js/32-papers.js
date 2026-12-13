const examOffice='https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html';
const timeLabel=ms=>{const sec=Math.floor(Math.max(0,ms)/1000);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')};
function paperLinks(p,kind='all'){
 const linkNames={qp:'Question paper',ms:'Mark scheme',er:'Examiner report'};
 const sources=Object.keys(linkNames).filter(k=>kind==='all'||(kind==='paper'?k==='qp':k!=='qp')).map(k=>p.urls[k]?external(linkNames[k]+' · PDF '+p[k],p.urls[k]):'<span class="caption">No specific report entry used</span>');
 return wrap(sources)
}
const paperLabel=p=>p.series+' · Q'+p.number;
const jumpList=ids=>'<ol class="topiclist">'+ids.map(p=>'<li>'+link(tag(p.id)+'<span>'+esc(paperLabel(p))+'</span><small>'+p.marks+' mark'+(p.marks===1?'':'s')+'</small>'+arrow,'paper/'+p.id)+'</li>').join('')+'</ol>';
const partOptions=(a)=>[['','Any'],...[...new Set(a.filter(Boolean))].sort().map(x=>[String(x),String(x)])];
const commandSet=ps=>partOptions(ps.map(p=>p.command));
function paperBrowser(){
 const show=S.ui.paperDiscover,all=D.papers;
 const fk=(k,t,items)=>select('pf:'+k,t,S.ui['pf'+k]||'',items);
 const data=all.filter(p=>['series','section','marks'].every(k=>!S.ui['pf'+k]||p[k]==S.ui['pf'+k])&&(!show||['primaryTopic','lesson','command','depth','error','level','cp'].every(k=>!S.ui['pf'+k]||p[k]==S.ui['pf'+k])&&(!S.ui.pfspec||p.spec.includes(S.ui.pfspec))));
 return '<div class="reading">'+tag('WCH15/01   /   Verified question and scheme pairs')+'<h1>Past papers</h1><p class="intro">Start with the official question. Keep your own answer, then see where a different decision would have helped.</p>'+
 '<p>Official documents open online. Each entry also has a complete, independently written problem you can solve offline. The analyses here are teaching notes.</p>'+
 wrap(btn(show?'Hide topic and hints':'Show topics and filters','paperDiscover','','primary small'),btn('Clear filters','pfClear','','quiet small'),link('Source register','sources','textlink'))+
 '<div class="checkgrid">'+fk('series','Series',partOptions(all.map(p=>p.series)))+fk('section','Section',partOptions(['A','B','C']))+fk('marks','Marks',partOptions(all.map(p=>p.marks)))+
 (show?fk('primaryTopic','Topic',partOptions(all.map(p=>p.primaryTopic)))+fk('lesson','Lesson',partOptions(all.map(p=>p.lesson)))+fk('command','Command',commandSet(all))+fk('depth','Guide',[['','Any'],['deep','Extended'],['guided','Focused']])+fk('level','Difficulty',[['','Any'],...difficulty.slice(1).map((v,i)=>[i+1,v])])+fk('cp','Core practical',partOptions(all.map(p=>p.cp)))+fk('spec','Specification',partOptions(all.flatMap(p=>p.spec)))+fk('error','Decision to revisit',partOptions(all.map(p=>p.error))):'')+'</div>'+
 '<p class="caption" role="status">'+data.length+' of '+all.length+' tasks · '+new Set(all.map(p=>p.series)).size+' series'+(show?'':' · Topic filters are inactive.')+'</p><ol class="topiclist">'+data.map(p=>{
  const a=latest(p.id),status=a?a.mode==='view'?'Viewed':a.score===null?'Marking pending':a.score+' / '+p.marks+' · self-assessed':S.drafts[p.id]?.answer?'Draft':p.marks+' mark'+(p.marks===1?'':'s');
  return '<li>'+link(tag(p.id+' · '+p.section)+'<span>'+esc(paperLabel(p))+(show?'<br><small>'+esc(p.title)+' · '+p.lesson+' · '+(p.depth==='deep'?'Extended analysis':'Focused guide')+'</small>':'')+'</span><small>'+status+'</small>'+arrow,'paper/'+p.id)+'</li>'
 }).join('')+'</ol>'+(data.length?'':message('Nothing matches this combination. '+btn('Clear filters','pfClear','','small')))+'</div>'
}
actions.pfClear=()=>{for(const k in S.ui)if(k.startsWith('pf'))delete S.ui[k];refresh()};
fields.pf=(k,v)=>{S.ui['pf'+k]=v;refresh()};
actions.paperDiscover=()=>{S.ui.paperDiscover=!S.ui.paperDiscover;refresh()};
routes.past=paperBrowser;
const paperSpent=d=>(d.elapsed||0)+(d.began?Math.max(0,now()-d.began):0);
function pausePaper(d){d.elapsed=paperSpent(d);d.began=0}
setInterval(()=>{
 const e=$('#paperclock');
 if(e&&S.drafts[e.dataset.pid]?.began)e.textContent=timeLabel(paperSpent(S.drafts[e.dataset.pid]))
},1000);
const paperGrade=(_count,reason)=>[0,1,2,2,3,3,4][_count]+Number(reason||0);
// Alternative evidence earns a mark only in place of an otherwise empty group.
const schemeAlternatives={
 P18:[[0,1,2,3],'No comparisons earned, but my original answer gave all four relevant row numbers or potentials.'],
 P25:[[2,3],'I identified both bonds but gave neither valid range or value.'],
 P27:[[2,3],'For (ii) I made both corrections but earned neither justification mark.'],
 P35:[[3,4],'I contrasted localisation with delocalisation without earning either individual explanation point.'],
 P37:[[2,3],'I gave both correct fragment formulae, both masses or both uncharged fragments, without a complete ion and mass pairing.'],
 P41:[[0,1],'My diagram meets a one-mark concession below. Neither side gained a separate mark.']
};
const schemeExtra=(p,d)=>!!(d.mfallback&&schemeAlternatives[p.id]?.[0].every(i=>!d['m'+i]));
const schemeCount=(p,d)=>p.rubric.filter((r,i)=>d['m'+i]).length+Number(schemeExtra(p,d));
function paperScoreLine(p,n,reason){
 const c=paperGrade(n,0),expected=n>=5?2:n>=3?1:0;
 let note='';
 if(reason&&Number(reason)>0){
  if(n<2)note='Which two accurate ideas did you link? Check your ticks. If your answer has no link, select zero for reasoning.';
  else if(p.id!=='P02'&&Number(reason)>expected)note='This is above the usual reasoning mark for this much evidence. Check the links against the scheme before you record your judgement.'
 }
 return '<p role="status"><b>'+n+' idea'+(n===1?'':'s')+' → '+c+' content mark'+(c===1?'':'s')+'</b>'+(reason?' + '+reason+' for reasoning = <b>'+paperGrade(n,reason)+' / 6</b>':' · reasoning pending')+'</p>'+(note?message(note):'')
}
function paperMarkBox(p,d){
 const marks=p.rubric.map((r,i)=>ticking('paperRubric:'+p.id+':'+i,r,d['m'+i])).join('');
 const n=schemeCount(p,d);
 return '<section class="markbox"><h3>Mark your attempt</h3><p class="caption">Self-assessment · these are our checks against this question’s scheme. Compare your original attempt. Credit equivalent chemistry, including a valid alternative sequence.</p>'+
 (p.star?'<h4>Evidence for the chemistry</h4><p>Tick the ideas present. The content maximum is four. Six ticks earn four, four or five earn three, two or three earn two, and one earns one.</p>': '<p>Each check accounts for one mark. Apply the conditions below before saving.</p>')+
 marks+(schemeAlternatives[p.id]?'<h4>Alternative evidence</h4>'+ticking('paperRubric:'+p.id+':fallback',schemeAlternatives[p.id][1],d.mfallback)+'<p class="caption">This can replace missing evidence once. It never adds to a mark already earned in the same group.</p>':'')+'<p>'+fmt(p.marking)+'</p>'+
 (p.star?select('paperRubric:'+p.id+':reason',p.id==='P28'?'Reasoning in your comparison':'Reasoning after any deduction for incorrect chemistry',d.reason||'',[['','Select the closest description'],['0','0 · Unconnected points or no credit after deductions'],['1','1 · Some links, or a deduction from a sustained argument'],['2','2 · A coherent, sustained argument with accurate chemistry']])+
 paperScoreLine(p,n,d.reason):'')+
 (d.markIssue?message(fmt(d.markIssue),'bad'):'')+btn('Record self-assessment','pastAct',p.id+':mark','primary')+'</section>'
}
function paperTrial(p,d){
 const b=(label,a,c='quiet')=>btn(label,'pastAct',p.id+':'+a,c),timing=d.began?'Pause clock':d.elapsed?'Resume clock':'Start clock';
 return '<h2>Try the paper</h2>'+paperLinks(p,'paper')+'<p>'+fmt(p.readFirst||'Use the numbered part on the page linked above.')+'</p>'+
 '<p class="caption">If the PDF opens on its cover, go to PDF page '+p.qp+' and find Q'+p.number+'. You can also find '+p.series+' WCH15/01 at '+external('Pearson past papers',examOffice)+'.</p>'+
 wrap(icon('clock')+' <output id="paperclock" data-pid="'+p.id+'">'+timeLabel(paperSpent(d))+'</output>',b(timing,'timer','small'),'<span class="caption">Practice timer · continues until paused or submitted</span>')+
 area('pastDraft:'+p.id,'Your answer and working',d.answer,Math.min(12,4+p.marks))+ticking('paper:'+p.id,'I have also worked on paper',d.paper)+
 wrap(select('certainty:'+p.id,'Confidence',d.confidence,[['','Prefer not to say'],['sure','Confident'],['unsure','Unsure'],['guess','A guess']]),b('Save and compare','submit','primary'),b('Save draft','save','small'))+
 (d.error?message(esc(d.error),'bad'):d.saved?message(saved?'Draft saved on this device.':'Draft retained in this tab.'):'')+
 wrap(d.hint<3?b('Hint '+(d.hint+1),'hint'):'',b('Read the analysis now','show'))+
 (d.hint?'<div id="phint">'+message(p.hints.slice(0,d.hint).map((t,i)=>'<b>'+(i+1)+'</b> · '+fmt(t)).join('<br>'))+'</div>':'')+
 '<div class="divider">'+tag('Offline alternative')+'<h3>Original transfer question</h3><p>A different question using the same decision. It has its own data and marking points.</p>'+link('Try the offline question '+arrow,goQ(p.transfer),'btn')+'</div>'
}
function paperIntro(p,d,a){
 const items=shuffle(p.choice.slice(0,2).map((t,i)=>[String(i),t]),p.id);
 return '<div id="pfeedback" tabindex="-1">'+message('<b>'+(a.mode==='view'?'Guide viewed · no score':a.score===null?'Marking pending':a.score+' / '+p.marks+' · Self-assessed')+'</b> · '+(a.revealed?'Analysis opened':a.hintLevel?'Used '+a.hintLevel+' hints':'Attempt saved')+' · '+timeLabel(a.elapsed||0))+'</div>'+
 '<h2>'+fmt(p.title)+'</h2><p class="intro">'+fmt(p.why)+'</p><h3>What do you notice first?</h3><p>'+fmt(p.notice)+'</p>'+
 '<h3>Choose a route</h3>'+choices(items,'pastChoice',p.id+':',d.route)+
 (d.route!==undefined?'<div id="routeNote">'+message((d.route==='0'?'That gives you a way in. ':'Pause at this step. ')+fmt(p.choice[2]),d.route==='0'?'good':'bad')+'</div>':'')+
 (p.id==='P18'?chromiumGrid(p,d):'')+
 '<details data-keep="paperHints"><summary>Three hints to use on a fresh sheet</summary><ol>'+p.hints.map(s=>'<li>'+fmt(s)+'</li>').join('')+'</ol></details>'
}
function paperWalk(p){
 return '<h3>Work it through</h3><ol class="steps">'+p.steps.map(t=>'<li>'+fmt(t)+'</li>').join('')+'</ol>'+drawPic(p.answerFig)+
 (p.comparison?.length?'<h4>Two lines to compare</h4><blockquote>'+fmt(p.comparison[0])+'</blockquote><p>'+fmt(p.comparison[1])+'</p>':'')
}
function pastSolution(p,d,a){
 const open=(p.id==='P18'?d.gridOK:d.route!==undefined)||d.open||a.score!==null||d.revealed;
 return paperIntro(p,d,a)+(open?paperWalk(p)+'<div class="compare"><div><h3>Your answer</h3><div class="draft">'+esc(a.answer||'No text recorded')+'</div>'+(a.paper?'<p>Also attempted on paper.</p>':'')+'</div>'+
 '<div><h3>What I would write</h3><p>'+fmt(p.exam)+'</p><p class="caption">Our model answer · compare with the official scheme.</p></div></div>'+
 (a.mode==='view'?'<h3>Evidence to look for</h3><ol>'+p.rubric.map(v=>'<li>'+fmt(v)+'</li>').join('')+'</ol><p>'+fmt(p.marking)+'</p>':pendingMark(a)?paperMarkBox(p,d):message('<b>'+a.score+' / '+p.marks+' · Self-assessed</b><br>'+fmt(p.marking))+(p.star&&a.reasoning&&a.checks?paperScoreLine(p,a.checks.filter(Boolean).length+Number(!!a.alternativeCredit),a.reasoning):'')+'<details><summary>Evidence checked</summary>'+p.rubric.map((r,i)=>'<p>'+(d['m'+i]?'✓ ':'○ ')+fmt(r)+'</p>').join('')+(a.alternativeCredit?'<p>✓ '+fmt(schemeAlternatives[p.id]?.[1])+'</p>':'')+'</details>')+
 '<div class="divider"><h3>Official sources</h3>'+paperLinks(p)+'<p class="caption">'+(p.report?'Examiner report · '+fmt(p.report):'The teaching commentary here is our own. No specific examiner finding is attributed to this part.')+'</p></div>'+
 '<h3>One change, new decision</h3><p>'+fmt(p.change)+'</p>'+wrap(link('Original transfer question '+arrow,goQ(p.transfer),'btn primary'),link('Revisit '+p.lesson,goLesson(p.lesson,'model'),'btn'))+
 (p.id==='P01'?wrap(link('Then try January 2024 Q16(b)(iii)','paper/P12','textlink')):'')+
 (!pendingMark(a)?reflection(p,a):'')+wrap(!pendingMark(a)?btn('Try the paper again','pastAct',p.id+':retry','quiet'):'',btn('Attempt history','history',p.id,'quiet'),link('Print teaching notes','print/analysis/'+p.id,'textlink')):wrap(btn(p.id==='P18'?'Show the worked table now':'See the method without choosing','pastAct',p.id+':open','quiet')))
}
routes.paper=([id])=>{
 const p=Q[id];if(!p||p.source!=='past')return '';
 const d=openDraft(p),a=draftAttempt(id);
 if(!redrawing)setCursor(path,paperLabel(p));
 return '<article class="reading paper">'+link(back+' Past papers','past','textlink')+'<div class="between">'+tag('Past paper · guided analysis')+'<b>'+p.marks+' mark'+(p.marks===1?'':'s')+'</b></div><h1>'+esc(paperLabel(p))+'</h1><p class="caption">WCH15/01 · Section '+p.section+' · Paper '+p.qp+'</p>'+
 (a?pastSolution(p,d,a):paperTrial(p,d))+returnReview(p)+'</article>'
};
fields.pastDraft=(id,v)=>{const d=S.drafts[id];d.answer=v;d.saved=false;d.error='';updateQuestionCursor(Q[id])};
fields.paperRubric=(key,v)=>{
 const [id,i]=key.split(':'),d=S.drafts[id];d[i==='reason'?i:'m'+i]=v;d.markIssue='';if(Q[id].star)refresh()
};
actions.pastChoice=v=>{const [id,a]=v.split(':'),d=S.drafts[id];if(d.route!==undefined)(d.routeHistory??=[]).push(d.route);d.route=a;refresh('#routeNote')};
actions.pastAct=v=>{
 const [id,k]=v.split(':'),p=Q[id],d=openDraft(p);d.error='';
 if(k==='timer'){if(d.began)pausePaper(d);else d.began=now()}
 if(k==='save'){d.saved=true;(d.edits??=[]).push(d.answer)}
 if(k==='hint'){stashAnswer(d);d.hint=Math.min(3,d.hint+1);(d.hintLog??=[]).push(now());return refresh('#phint')}
 if(k==='open')d.open=true;
 if(k==='submit'||k==='show'){
  if(!d.answer.trim()&&!d.paper&&k!=='show'){d.error='Write an answer or mark your paper attempt first.';return refresh('.paper .bad')}
  pausePaper(d);d.revealed=k==='show';const a=commit(p,d,null,'self');
  a.elapsed=d.elapsed;a.paper=!!d.paper;updateQuestionCursor(p);refresh('#pfeedback',true);return
 }
 if(k==='mark'){
  const n=schemeCount(p,d);
  if(p.star&&!d.reason){d.markIssue='Choose a reasoning mark, including zero if appropriate.';return refresh('.markbox .bad')}
  const a=draftAttempt(id);a.reasoning=d.reason||'';a.checks=p.rubric.map((r,i)=>!!d['m'+i]);a.alternativeCredit=schemeExtra(p,d);markSelf(a,p,p.star?paperGrade(n,d.reason):n);return refresh('#pfeedback',true)
 }
 if(k==='retry'){
  retryDraft(id);updateQuestionCursor(p);return refresh('.paper')
 }
 updateQuestionCursor(p);refresh(k==='open'?'.paper .steps':null)
};
prints.analysis=id=>{
 const p=Q[id];if(!p||p.source!=='past')return '';
 return tag('Past paper · guided analysis')+'<h1>'+esc(paperLabel(p))+'</h1><p>WCH15/01 · Question paper '+p.qp+' · Mark scheme '+p.ms+' · '+p.marks+' marks</p><p>'+fmt(p.notice)+'</p>'+paperWalk(p)+'<h3>What I would write</h3><p>'+fmt(p.exam)+'</p><h3>Evidence for marking</h3><ul>'+p.rubric.map(r=>'<li>'+fmt(r)+'</li>').join('')+'</ul><p>'+fmt(p.marking)+'</p>'+(p.star?'<p>Content for 0 to 6 points earns 0, 1, 2, 2, 3, 3 or 4 marks respectively. Add up to two for accurate, sustained reasoning.</p>':'')+'<h3>Original transfer question</h3>'+paperQ(Q[p.transfer],true)
};
