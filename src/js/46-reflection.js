// A hint, a saved version and the answer submitted for marking are different events.
function stashAnswer(d){
 if(d.answer.trim()&&d.edits.at(-1)!==d.answer)d.edits.push(d.answer)
}
function retryDraft(id){
 const d=freshDraft(id);
 d.helped=attempts(id).some(a=>a.revealed||whenAnswered(a)===day());
 return d
}
function negativeGuide(q){
 if(!/\b(which|all|one)\b.*\b(not|except)\b/i.test(q.prompt))return '';
 return message(/\bexcept\b/i.test(q.prompt)?'Circle “except”. Test each claim and keep the exception.':'Underline “not”. Read each option against the positive claim first. Which one fails that test?')
}
function numericBreakdown(q,a){
 if(a.parsed===undefined)return '';
 const unit=q.numeric.unit,unitless=unit==='1';
 return '<p class="caption">Read as '+esc(Number(a.parsed.toPrecision(12)))+(unitless||!a.unitOK?'':' '+fmt(unit))+'</p><ul class="checksList">'+
 '<li>Value · '+(a.near?'within tolerance':'check the size or sign')+'</li><li>Unit · '+(a.unitOK?unitless?'none needed':'accepted':'missing or incompatible')+'</li>'+
 '<li>Precision · '+(a.sf||'–')+' significant figure'+(a.sf===1?'':'s')+(q.numeric.sf?(a.precision?' · accepted':' · use '+q.numeric.sf):' · no fixed target')+'</li></ul>'
}
const causes=[
 ['','Choose if helpful'],['reading','Missed a condition or command'],['identity','Chose the wrong species or structure'],['direction','Reversed the direction or sign'],['balance','Lost an atom, charge or electron'],['ratio','Used the wrong mole ratio'],['unit','Units or precision'],['scale','Scaled the wrong quantity'],['evidence','Claim went further than the evidence'],['reason','Gave a fact without the link'],['drawing','Bond, shape or arrow'],['practical','Observation or practical decision'],['recall','Needed to recall a fact'],['other','Something else']
];
const namedCause=a=>a?.cause==='suggested'?Q[a.qid].error:causes.find(x=>x[0]===a?.cause)?.[1]||'';
const attemptScore=a=>a.mode==='view'?'Viewed · no mark':pendingMark(a)?'Marking pending':a.score+' / '+Q[a.qid].marks+(a.mode==='self'?' · Self-assessed':' · Automatic');
const confidenceText=a=>a.guess?'A guess':a.confidence==='sure'?'Confident':a.confidence==='unsure'?'Unsure':'No confidence given';
const attemptLabel=a=>a.mode==='view'?'Model viewed':pendingMark(a)?'Marking pending':missed(a)?a.confidence==='sure'?'Confident but lost marks':'Lost marks':a.guess?'Correct guess':a.revealed||a.hintLevel||a.helped?'Practised with help':'Solved independently';
const answerText=(q,a)=>formatAnswer(q,a.answer)||(a.paper?'On paper':'No response');
function reflection(q,a){
 if(pendingMark(a))return '';
 const relevant=needPractice(a),explain=a.mode==='view'?'You read the model before answering.':a.guess?'Can you defend the choice without the options?':a.revealed||a.hintLevel||a.helped?'Try a fresh question before counting this as independent.':'';
 return '<div class="reflect">'+tag(attemptLabel(a))+(explain?'<p>'+esc(explain)+'</p>':'')+
 (relevant?'<details data-keep="reflect-'+a.attemptId+'"><summary>What was the sticking point?</summary><p>One possibility to check against your working</p><blockquote>'+fmt(q.error)+'</blockquote>'+
 select('reflect:'+a.attemptId+':cause','My diagnosis',a.cause||'',[causes[0],['suggested','The suggestion fits my answer'],...causes.slice(1)])+
 area('reflect:'+a.attemptId+':note','One thing I will do differently',a.note||'',2,'maxlength="1800"')+'<p class="caption">Your selection helps group repeated mistakes. Leave it blank if you are unsure.</p></details>':'')+
 (S.reviews[q.id]?'<p class="caption">Next review · '+prettyDay(S.reviews[q.id].due)+'</p>':'')+'</div>'
}
fields.reflect=(k,v)=>{const [id,key]=k.split(':'),a=S.attempts.find(a=>a.attemptId===id);if(a&&['cause','note'].includes(key))a[key]=v};
function answerHistory(id){
 const q=Q[id];
 return attempts(id).map((a,i)=>'<article class="historyItem">'+tag((i?'Attempt '+(i+1):'First submission')+' · v'+a.questionVersion+' · '+whenAnswered(a))+'<h3>'+esc(attemptScore(a))+'</h3>'+
 '<p class="draft">'+esc(answerText(q,a))+'</p>'+(a.working?'<p class="draft">'+esc(a.working)+'</p>':'')+
 (a.edits.length?'<details><summary>Earlier choices or saved drafts</summary>'+a.edits.map(v=>'<p class="draft">'+esc(formatAnswer(q,v))+'</p>').join('')+'</details>':'')+
 '<p>'+esc(confidenceText(a))+' · '+esc(attemptLabel(a))+'</p>'+
 '<p class="caption">'+a.hintLevel+' hint'+(a.hintLevel===1?'':'s')+' · '+(a.revealed?'Model opened first':'Submitted before the model')+(a.helped?' · Guided, previously revealed or repeated today':'')+(a.delayed?' · Delayed':'')+(a.transfer?' · New transfer from '+esc(a.from):'')+'</p>'+
 (a.hintLevel?'<ol>'+q.hints.slice(0,a.hintLevel).map((h,n)=>'<li>'+fmt(h)+(a.hintLog?.[n]?' <small>'+new Date(a.hintLog[n]).toLocaleTimeString('en-GB')+'</small>':'')+'</li>').join('')+'</ol>':'')+
 (a.feedback?'<p>'+fmt(a.feedback)+'</p>':'')+numericBreakdown(q,a)+
 (a.checks?.length?'<details><summary>Evidence on the original script</summary>'+q.rubric.map((s,j)=>'<p>'+(a.checks[j]?'✓ ':'○ ')+fmt(s)+'</p>').join('')+'</details>':'')+
 (a.cause?'<p>'+fmt(namedCause(a))+'</p>':'')+(a.note?'<p class="draft">'+esc(a.note)+'</p>':'')+'</article>').join('')
}
function prettyDay(date){
 const d=new Date(date+'T12:00:00');
 return date===day()?'Today':date===after(1)?'Tomorrow':d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
}
function beginReview(id,target){
 const q=Q[target];if(!q)return;
 const open=draftAttempt(target);
 let d=S.drafts[target];
 if(!d||d.submitted&&!pendingMark(open))d=retryDraft(target);
 // A draft already in progress always takes precedence over a recommendation.
 if(!d.submitted&&!d.answer&&!d.working&&!d.hint&&!d.paper&&!d.helped&&!d.from){
  d.from=id;d.createdAt=now()
 }
 if(path!==goQ(target)){
  S.ui.goBack=path;S.ui.backY=scrollY;S.ui.backTask=target;S.ui.backSource=id
 }
 save();route(goQ(target))
}
function returnReview(q){
 if(S.ui.backTask!==q.id||!routeOK(S.ui.goBack)||S.ui.goBack===path)return '';
 return wrap(btn(back+(S.ui.goBack.startsWith('review')?' Return to review':' Return to previous task'),'reviewReturn','','primary'))
}
actions.reviewReturn=()=>{
 const to=S.ui.goBack;if(!routeOK(to))return;
 restoreY=S.ui.backY||0;
 for(const k of ['backTask','backSource','backY','goBack'])delete S.ui[k];
 save();route(to)
};
