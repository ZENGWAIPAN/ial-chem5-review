// Paper and mixed-test sessions use the same clock, answer model and marking workflow.
// The order shown in the candidate paper and the marking guide is always identical.
const EX=Object.create(null);
for(const m of D.mocks)EX[m.id]={...m,full:true};
for(const m of Object.values(D.mixed)){
 const groups=m.ids.map((id,i)=>{
  const q=Q[id],number=String(i+1),part={...q,number,section:'Test',part:'',lines:q.marks*2+2,drawing:q.command==='Draw',correct:q.options?.[0].id,options:q.options?shuffle(q.options,id):null};
  return {id:m.id+'-'+number,n:number,parts:[part],section:'Test',marks:q.marks}
 });
 const total=groups.reduce((a,g)=>a+g.marks,0);
 EX[m.id]={id:m.id,version:1,title:m.title,full:false,groups,total,minutes:Math.ceil(total*105/90)};
}
for(const p of Object.values(EX)){
 p.parts=p.groups.flatMap(g=>g.parts);p.byId=Object.fromEntries(p.parts.map(q=>[q.id,q]));
 p.loc=Object.fromEntries(p.groups.flatMap((g,i)=>g.parts.map(q=>[q.id,i])));
}
const examURL=(p,what='')=>(p.full?'mock/':'mix/')+p.id+(what?'/'+what:'');
const runFor=id=>S.exams[id];
const otherRuns=p=>S.history.filter(e=>e.paper===p.id).slice().reverse();
const runURL=(p,e,k='report')=>examURL(p,k+(runFor(p.id)===e?'':'/'+e.id));
const examCurrent=()=>Object.values(S.exams).find(e=>e.status==='running');
const examAt=(e,q)=>e.entries[q.id]||{};
const didAnswer=r=>!!(r?.answer?.trim()||r?.paper);
const clockText=ms=>{
 const seconds=Math.ceil(Math.max(0,ms)/1000);
 return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
};
const limitOf=e=>EX[e.paper].minutes*60000;
function elapsed(e){
 const wall=e.spent+(e.status==='running'?Math.max(0,now()-e.since):0);
 return Math.min(e.timed?limitOf(e):Infinity,Math.max(wall,e.observed||0))
}
function remaining(e){return limitOf(e)-elapsed(e)}
function examGuard(){
 const e=examCurrent();if(!e)return;
 const p=EX[e.paper];if(!p)return;
 if(e.timed&&remaining(e)<=0)finishExam(e,true);
 const dest=examURL(p,e.status==='running'?'work':'report');
 if(path!==dest){path=dest;parts=path.split('/');history.replaceState({page:path,y:0},'','#'+path);restoreY=0}
 lock=e.status==='running';
}
function examEntry(e,id){
 return e.entries[id]||(e.entries[id]={answer:'',paper:false,flag:false,confidence:'',checks:[],edits:[],score:null,auto:false})
}
function examStats(p,e){
 const v={marked:0,earned:0,pending:0,answers:0,flags:0,open:0,self:0,auto:0},sections={};
 for(const q of p.parts){
  const r=examAt(e,q);
  const s=sections[q.section]??(sections[q.section]={earned:0,marked:0,pending:0});
  if(didAnswer(r))v.answers++;
  if(r.flag)v.flags++;
  if(typeof r.score==='number'){
   v.marked+=q.marks;v.earned+=r.score;s.earned+=r.score;s.marked+=q.marks;
   v[r.auto?'auto':'self']+=q.marks;
  }else{v.pending+=q.marks;v.open++;s.pending+=q.marks}
 }
 return {...v,sections}
}
function archiveMix(p,e,q,r){
 if(p.full)return;
 const attemptId=e.id+'-'+q.id;
 if(S.attempts.some(a=>a.attemptId===attemptId))return;
 const assisted=e.pauses>0||!didAnswer(r)||attempts(q.id).some(a=>day(new Date(a.submittedAt))===day(new Date(e.createdAt)));
 const a={attemptId,questionVersion:q.version,qid:q.id,answer:r.answer||'',firstAnswer:attempts(q.id)[0]?.firstAnswer??r.answer,confidence:r.confidence,hintLevel:0,revealed:false,helped:assisted,guess:r.confidence==='guess',edits:r.edits.slice(),working:r.paper?'Worked on paper':'',createdAt:e.createdAt,submittedAt:e.endedAt,mode:r.auto?'auto':'self',feedback:'From '+p.title,score:r.score,autoMarks:r.auto?r.score:null,selfMarks:r.auto?null:r.score,pendingMarks:0,errorTags:r.score<q.marks?[q.error]:[],delayed:!!due(q.id),transfer:false,resumeStep:'feedback'};
 relateReview(a);S.attempts.push(a);planReview(a);
}
function finishExam(e,expired=false){
 if(!e||e.status==='submitted')return;
 const p=EX[e.paper];e.spent=expired?limitOf(e):elapsed(e);e.observed=e.spent;
 e.endedAt=expired?Math.min(now(),e.since+limitOf(e)-(e.carried||0)):now();
 e.status='submitted';e.expired=expired;e.since=0;e.markIndex=0;
 for(const q of p.parts){
  const r=examEntry(e,q.id);
  if(q.options&&r.answer){r.score=r.answer===q.correct?1:0;r.auto=true;archiveMix(p,e,q,r)}
 }
 const i=p.groups.findIndex(g=>g.parts.some(q=>e.entries[q.id].score===null));
 e.markIndex=Math.max(i,0);setCursor(examURL(p,'report'),p.title+' · Results and marking');save()
}
function expire(e){
 if(e&&e.timed&&e.status==='running'&&remaining(e)<=0){
  finishExam(e,true);if($('#dialog').open)$('#dialog').close();
  lock=false;route(examURL(EX[e.paper],'report'));return true
 }
 return false
}
function clockPulse(){
 const e=examCurrent();if(!e||expire(e))return;
 const d=elapsed(e);e.observed=d;
 const t=$('#examClock');if(!t)return;
 const left=e.timed?remaining(e):d;
 t.textContent=clockText(left);t.classList.toggle('low',e.timed&&left<=300000);
 if(e.timed&&left<=60000&&e.alert!==1){e.alert=1;speak('One minute remaining.')}
 else if(e.timed&&left<=300000&&!e.alert){e.alert=5;speak('Five minutes remaining.')}
}
setInterval(clockPulse,500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)clockPulse()});
window.addEventListener('pageshow',clockPulse);
function startExam(p,timed){
 const old=runFor(p.id);
 if(examCurrent()||old&&old.status!=='submitted')return;
 if(old)S.history.push(old);
 const t=now(),e={paper:p.id,version:p.version,id:uid(),createdAt:t,timed,since:t,spent:0,observed:0,carried:0,pauses:0,status:'running',index:0,entries:{}};
 S.exams[p.id]=e;setCursor(examURL(p,'work'),p.title+' · In progress');save();route(examURL(p,'work'))
}
function clockInfo(e){return (e.timed?'Timed':'Untimed')+' · '+clockText(elapsed(e))+' spent'+(e.pauses?' · '+e.pauses+' practice pause'+(e.pauses===1?'':'s'):'')}
function activeInput(id){
 const e=examCurrent();if(!e||expire(e)||!EX[e.paper].byId[id])return;
 return examEntry(e,id)
}
function snapshotGroup(p,e){
 const g=p.groups[e.index];
 for(const q of g.parts){
  const r=e.entries[q.id];if(!r||q.options||!r.answer.trim()||r.answer===r.snapshot)continue;
  if(r.snapshot&&r.edits.length<24)r.edits.push(r.snapshot);
  r.snapshot=r.answer
 }
}
actions.beginTest=v=>{
 const [id,pace]=v.split(':'),p=EX[id],e=runFor(id);
 if(e?.status==='submitted')return showDialog('Start another attempt?','<p>This will move the previous script, its original answers and any unfinished marking to Earlier attempts. You can still mark it there.</p>'+wrap(btn('Start a fresh paper','freshTest',v,'primary'),btn('Cancel','close')));
 startExam(p,pace==='clock')
};
actions.freshTest=v=>{actions.close();const [id,pace]=v.split(':');startExam(EX[id],pace==='clock')};
actions.pauseAsk=()=>{
 const e=examCurrent();if(!e||expire(e))return;
 showDialog('Pause for practice?','<p>Only practice sessions allow a pause. Your answers and flags stay in place. The clock continues until you confirm.</p>'+wrap(btn('Pause and leave','pauseTest','','primary'),btn('Keep working','close')))
};
actions.pauseTest=()=>{
 const e=examCurrent();if(!e||expire(e))return;
 actions.close();const p=EX[e.paper];snapshotGroup(p,e);e.spent=elapsed(e);e.observed=e.spent;e.since=0;e.pauses++;e.status='paused';
 lock=false;setCursor(examURL(p),p.title+' · Paused');save();route(examURL(p))
};
actions.resumeTest=id=>{
 const e=runFor(id);if(!e||e.status!=='paused'||examCurrent())return;
 e.since=now();e.carried=e.spent;e.status='running';save();route(examURL(EX[id],'work'))
};
actions.submitAsk=()=>{
 const e=examCurrent();if(!e||expire(e))return;
 const p=EX[e.paper],st=examStats(p,e);
 showDialog('Submit this attempt?','<p>You have responses for <b>'+st.answers+' of '+p.parts.length+'</b> parts and '+st.flags+' flagged. You can still return to the paper.</p><p>Submission locks your script. Written work and any unanswered parts will stay pending until you mark them.</p>'+wrap(btn('Submit and finish','endTest','','primary'),btn('Return to paper','close'),btn('Check flags','testMap','','quiet')))
};
actions.endTest=()=>{
 const e=examCurrent();if(!e||expire(e))return;
 actions.close();snapshotGroup(EX[e.paper],e);finishExam(e);lock=false;route(examURL(EX[e.paper],'report'))
};
actions.testChoice=v=>{
 const [id,value]=v.split(':'),r=activeInput(id);if(!r)return;
 if(r.answer&&r.edits.length<120)r.edits.push(r.answer);
 r.answer=r.answer===value?'':value;r.paper=false;refresh()
};
actions.testFlag=id=>{const r=activeInput(id);if(!r)return;r.flag=!r.flag;refresh();speak(r.flag?'Flag set.':'Flag removed.')};
fields.testText=(id,v)=>{const r=activeInput(id);if(!r)return;r.answer=v;syncProgress()};
fields.testPaper=(id,v)=>{const r=activeInput(id);if(!r)return;r.paper=v;if(v&&r.answer&&EX[examCurrent().paper].byId[id].options){r.edits.push(r.answer);r.answer='';refresh()}else syncProgress()};
fields.testSure=(id,v)=>{const r=activeInput(id);if(r)r.confidence=v};
function syncProgress(){
 const e=examCurrent(),p=e&&EX[e.paper];if(!e)return;
 const st=examStats(p,e);
 for(const el of $$('[data-sit-count]'))el.textContent=st.answers+' / '+p.parts.length+' answered';
 for(const el of $$('[data-g-status]')){
  const g=p.groups[+el.dataset.gStatus],count=g.parts.filter(q=>didAnswer(examAt(e,q))).length;
  el.textContent=count+' / '+g.parts.length;el.closest('button')?.classList.toggle('complete',count===g.parts.length)
 }
}
actions.gotoTest=v=>{
 const e=examCurrent();if(!e||expire(e))return;
 if($('#dialog').open)actions.close();
 const [i,id]=v.split(':'),p=EX[e.paper];if(!p.groups[+i])return;
 snapshotGroup(p,e);e.index=+i;save();render(false);
 if(id){const field=document.getElementById('part-'+id);field?.focus({preventScroll:true});field?.scrollIntoView({block:'start'})}
};
actions.testMap=()=>{
 const e=examCurrent();if(!e||expire(e))return;const p=EX[e.paper];
 if($('#dialog').open)actions.close();
 const st=examStats(p,e);
 showDialog('Question map','<p>'+st.answers+' of '+p.parts.length+' answered · '+st.flags+' flagged</p>'+['A','B','C','Test'].map(k=>{
 const qs=p.parts.filter(q=>q.section===k);if(!qs.length)return '';
 return '<h3>'+(p.full?'Section '+k:'All questions')+'</h3><div class="flagMap">'+qs.map(q=>{
  const r=examAt(e,q);return btn(q.number+(r.flag?icon('flag',17):didAnswer(r)?icon('check',17):''),'gotoTest',p.loc[q.id]+':'+q.id,'small '+(r.flag?'raised':didAnswer(r)?'complete':''),'aria-label="Part '+q.number+(r.flag?', flagged':'')+(didAnswer(r)?', answered':', blank')+'"')
 }).join('')+'</div>'
 }).join('')+wrap(btn('Return to paper','close')))
};
