const types={C:'Choice',N:'Calculation',W:'Written or drawn',X:'Unfamiliar context'};
const difficulty=['','Single decision','Linked steps','Transfer'];
function openDraft(q){
 if(!S.drafts[q.id])return freshDraft(q.id);
 return S.drafts[q.id]
}
function partText(q,answers=false){
 if(!q.subparts)return answers?'<p>'+fmt(q.exam)+'</p>':q.extra?'<p>'+fmt(q.extra)+'</p>':'';
 return '<div class="subparts">'+q.subparts.map(s=>'<p data-part-ref="'+s.id+'"><strong>('+s.ref+')</strong> '+fmt(answers?s.answer:s.prompt)+(answers?'':' <b>['+s.marks+']</b>')+'</p>').join('')+'</div>'
}
function partCriterion(q,i){
 const s=q.subparts?.find(v=>i>=v.first&&i<v.first+v.marks);
 return (s?'('+s.ref+') ':'')+q.rubric[i]
}
function modelAnswer(q,withOptions=false){
 const extra=q.options&&withOptions?'<ol class="reasons">'+shuffle(q.options,q.id).map((o,i)=>'<li><b>'+String.fromCharCode(65+i)+' · '+fmt(o.text)+(o.id===q.options[0].id?' · Correct':'')+'</b><br>'+fmt(o.why)+'</li>').join('')+'</ol>':'';
 return '<section class="answer"><h3>What I would write</h3>'+partText(q,true)+drawPic(q.answerFig)+extra+
 (!q.options?'<h4>Marking points</h4><ol>'+q.rubric.map((r,i)=>'<li>'+fmt(partCriterion(q,i))+'</li>').join('')+'</ol>':'')+
 (q.partial?'<h4>Close, but incomplete</h4><blockquote>'+fmt(q.partial)+'</blockquote><p>'+fmt(q.repair)+'</p>':'')+
 (q.alternative?'<p class="caption">'+fmt(q.alternative)+'</p>':'')+'</section>'
}
const selfCheck=(q,d)=>'<div class="markbox"><h3>Mark your attempt</h3><p class="caption">Award one mark per point you can show in your original work. Equivalent chemical reasoning counts. Leave unchecked points blank.</p>'+
 q.rubric.map((r,i)=>ticking('mark:'+q.id+':'+i,partCriterion(q,i),d['m'+i])).join('')+
 btn('Record my mark','mark',q.id,'primary')+'</div>';
function showChoice(q,a){
 const original=shuffle(q.options,q.id);
 const rank=o=>o.id===a.answer?0:o.id===q.options[0].id?1:2;
 const options=original.slice().sort((u,v)=>rank(u)-rank(v));
 return '<ul class="reasons">'+options.map(o=>'<li class="'+(o.id===q.options[0].id?'right':o.id===a.answer?'incorrect':'')+'"><b>'+String.fromCharCode(65+original.indexOf(o))+' · '+fmt(o.text)+'</b> '+(o.id===a.answer?' <em>· Your answer</em> ':'')+(o.id===q.options[0].id?'<strong> · Correct</strong>':'')+'<br>'+fmt(o.why)+'</li>').join('')+'</ul>'
}
function formatAnswer(q,answer){return q?.options?.find(o=>o.id===answer)?.text??answer}
function question(q,embed=false){
 if(!q)return '';
 const exit=embed&&parts[2]==='exit',guided=embed&&parts[2]==='guide';
 const d=openDraft(q),a=d.submitted?attempts(q.id).find(x=>x.attemptId===d.id):null;
 const mode=q.options?'choice':q.numeric?'number':q.equation?'equation':'text';
 const prompt='<div class="between">'+tag((q.source==='transfer'?'Original transfer question':'Original exam-style question')+' · '+q.id)+'<span class="mark">'+q.marks+' mark'+(q.marks>1?'s':'')+'</span></div><h2 class="stem">'+fmt(q.prompt)+'</h2>'+drawPic(q.fig)+partText(q);
 let out='';
 if(a){
  const pending=pendingMark(a);
  out+='<section id="feedback" tabindex="-1">'+message('<b>'+(a.mode==='view'?'Model viewed · no score':pending?'Marking pending':a.score+' / '+q.marks+(a.mode==='self'?' · Self-assessed':''))+'</b> · '+(a.guess?'Low confidence':a.confidence==='sure'?'High confidence':'Confidence unrecorded or unsure')+(a.hintLevel||a.revealed||a.helped?' · With help':'')+(a.feedback&&(!q.options||a.revealed)?'<p>'+fmt(a.feedback)+'</p>':''),a.score===null?'':a.score===q.marks?'good':'bad');
  if(q.options)out+=showChoice(q,a)+negativeGuide(q);
  else out+='<div class="compare"><section><h3>Your answer</h3><div class="draft">'+fmt(a.answer||'No answer recorded')+'</div>'+numericBreakdown(q,a)+(a.working?'<h4>Your working</h4><div class="draft">'+esc(a.working)+'</div>':'')+'</section>'+modelAnswer(q)+'</div>';
  if(pending)out+=selfCheck(q,d);
  else{
   if(needPractice(a)){
    out+='<div class="repair"><h3>'+(missed(a)?'Where to look first':'Try the decision again')+'</h3><p>'+fmt(missed(a)?q.hints[a.helped||a.hintLevel||a.feedback?.includes(q.hints[0])?1:0]:'Hide the explanation and use the same idea in a different setting.')+'</p>'+
    wrap(btn('Revisit a prerequisite','bridge',L[q.lesson].bridge),link('Read the explanation',goLesson(q.lesson,'model'),'btn'),q.transfer?btn('Try a different question '+arrow,'transfer',q.id,'primary'):'')+'</div>'
   }
   out+=reflection(q,a)+wrap(btn('Try again','retry',q.id,'quiet'),btn('Show attempt history','history',q.id,'quiet'),link('Review queue','review','textlink'));
  }
  out+=returnReview(q)+'</section>';
 }else{
  if(mode==='choice')out+=choices(shuffle(q.options,q.id).map(o=>[o.id,o.text]),'answer',q.id+':',d.answer);
  else {
   if(q.numeric||q.equation)out+=area('work:'+q.id,'Working or first decision (optional)',d.working||'',2);
   out+=mode==='number'?field('answer:'+q.id,q.numeric.unit==='1'?'Final answer · no unit required':'Final answer, including units',d.answer,'spellcheck="false"'):area('answer:'+q.id,mode==='equation'?'Equation · use → or -> and Fe^2+ for Fe²⁺':'Your answer or a note of what you drew on paper',d.answer,mode==='text'?5:2);
   if(mode==='text')out+=ticking('paper:'+q.id,'I have worked on paper',d.paper);
  }
  out+='<div class="row controls">'+select('certainty:'+q.id,'How sure are you?',d.confidence,[['','Prefer not to say'],['sure','Confident'],['unsure','Unsure'],['guess','A guess']])+btn(mode==='text'?'Compare and mark':'Check answer','submit',q.id,'primary')+'</div>';
  if(d.error)out+=message(fmt(d.error),'bad');
  out+=wrap(!exit&&d.hint<q.hints.length?btn('Hint '+(d.hint+1),'hint',q.id,'quiet'):'',btn('Show solution','reveal',q.id,'quiet'),btn('Save draft','saveDraft',q.id,'quiet'));
  if(!exit&&d.hint>(guided?1:0))out+=message(q.hints.slice(guided?1:0,d.hint).map(fmt).join('<br>'));
  if(d.saved)out+='<p class="caption" role="status">'+(saved?'Draft saved on this device.':'Draft kept in this tab only.')+'</p>'
 }
 return '<article id="question" class="question">'+prompt+out+'</article>'
}
function submitQ(id,reveal=false){
 const q=Q[id],d=openDraft(q);
 if(d.submitted)return;
 if(!d.answer.trim()&&!d.paper&&!reveal){d.error='Try an answer first, or choose Show solution.';return refresh('#question .bad')}
 d.revealed=reveal;d.error='';
 let score=null,mode='self',fb='';
 if(reveal){mode='self';fb='You opened the model. This attempt counts as assisted.';if(q.options&&d.answer){mode='auto';score=d.answer===q.options[0].id?1:0}}
 else if(q.options){
  score=d.answer===q.options[0].id?1:0;mode='auto';
  fb=q.options.find(o=>o.id===d.answer).why
 }else if(q.numeric||q.equation){
  const r=q.numeric?Chem.compare(d.answer,q.numeric):Chem.checkEquation(d.answer,q.equation);
  if(r.error){d.error=r.error;return refresh('#question .bad')}
  fb=q.numeric?calculationFeedback(q,d,r):r.msg;d.parsed=r.parsed;d.unitOK=r.unitOK;d.precision=r.precision;d.near=r.near;d.sf=r.sf;
  if(!r.manual&&q.marks===1){score=r.ok?1:0;mode='auto'}
  else fb+=' Use the marking points below to score your working.'
 }
 const a=commit(q,d,score,mode,fb);if(d.parsed!==undefined)Object.assign(a,{parsed:d.parsed,unitOK:d.unitOK,precision:d.precision,near:d.near,sf:d.sf});
 updateQuestionCursor(q);refresh('#feedback',true);speak(fb||'Ready for self-assessment')
}
function updateQuestionCursor(q){
 setCursor(path,q.id+' · '+q.prompt.slice(0,98)+(q.prompt.length>98?'…':''),scrollY)
}
actions.answer=v=>{const [id,value]=v.split(':'),d=openDraft(Q[id]);if(d.answer)d.edits.push(d.answer);d.answer=value;d.error='';updateQuestionCursor(Q[id]);refresh()};
fields.answer=(id,v)=>{const d=openDraft(Q[id]);d.answer=v;d.saved=false;updateQuestionCursor(Q[id])};
fields.work=(id,v)=>{openDraft(Q[id]).working=v;updateQuestionCursor(Q[id])};
fields.paper=(id,v)=>{openDraft(Q[id]).paper=v};
fields.certainty=(id,v)=>{openDraft(Q[id]).confidence=v};
fields.mark=(k,v)=>{const [id,i]=k.split(':');S.drafts[id]['m'+i]=v};
actions.submit=id=>submitQ(id);
actions.reveal=id=>submitQ(id,true);
actions.hint=id=>{const d=openDraft(Q[id]);stashAnswer(d);d.hint++;(d.hintLog??=[]).push(now());updateQuestionCursor(Q[id]);refresh('#question .note');speak(Q[id].hints[d.hint-1])};
actions.saveDraft=id=>{stashAnswer(openDraft(Q[id]));openDraft(Q[id]).saved=true;updateQuestionCursor(Q[id]);refresh()};
actions.mark=id=>{const q=Q[id],d=S.drafts[id];const a=draftAttempt(id);a.checks=q.rubric.map((r,i)=>!!d['m'+i]);markSelf(a,q,a.checks.filter(Boolean).length);refresh('#feedback',true)};
actions.retry=id=>{retryDraft(id);updateQuestionCursor(Q[id]);refresh('#question')};
actions.transfer=id=>beginReview(id,Q[id].transfer);
actions.history=id=>showDialog('Attempt history · '+id,answerHistory(id));
routes.q=([id])=>{
 const q=Q[id];if(!q)return '';if(q.source==='past')return routes.paper([id]);
 if(!S.drafts[id]?.submitted)updateQuestionCursor(q);
 return '<div class="reading">'+link(back+' Question bank','practise','textlink')+question(q)+wrap(q.inspiration?link('Return to '+Q[q.inspiration].prompt,goQ(q.inspiration),'btn'):'',!draftAttempt(id)?returnReview(q):'',link('Go to '+q.lesson,goLesson(q.lesson),'btn'),link('Practice without answers','print/question/'+id,'btn'),link('Answers &amp; marking','print/key/'+id,'btn'))+'</div>'
};
function paperQ(q,answers=false){
 return '<section class="paper-q" data-copy="'+q.id+'"><div class="between">'+tag(q.id)+'<b>['+q.marks+']</b></div><p>'+fmt(q.prompt)+'</p>'+drawPic(q.fig)+partText(q)+
 (q.options?'<ol class="answerBubbles" type="A">'+shuffle(q.options,q.id).map(o=>'<li>'+fmt(o.text)+'</li>').join('')+'</ol>':'')+
 (answers?modelAnswer(q,true):q.options?'':emptyLines(q.command==='Draw'?Math.max(8,3+q.marks*2):Math.min(16,3+q.marks*2),q.command==='Draw'))+'</section>'
}
prints.question=id=>paperQ(Q[id]);
prints.key=id=>paperQ(Q[id],true);
