const planModes=[['course','Full course'],['weak','Weak spots'],['past','Past papers'],['quick','Last-minute review']];
const planMode=k=>planModes.some(([v])=>k===v)?k:'course';
const timeTotal=ids=>ids.reduce((s,id)=>s+L[id].min,0);
function calendarDate(s){
 if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s))return null;
 const d=new Date(s+'T12:00:00');
 return Number.isFinite(+d)&&day(d)===s?d:null
}
function calendarGap(end){
 const n=calendarDate(end);if(!n)return null;
 // Count civil dates rather than 24-hour periods across a clock change.
 const utc=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
 return (utc(n)-utc(new Date()))/86400000
}
function selectPlan(mode){
 const {minutes,topic}=S.plans,ids=topic?lookup(topic):order,unread=ids.filter(id=>!S.read[id]);
 const entries=reviewRows().filter(r=>ids.includes(r.q.lesson)&&(r.ready||r.wasMissed));
 const gap=diagnosticNeeds().find(d=>ids.includes(d.lesson));
 let lesson=unread[0]||ids.find(id=>lessonStatus(id)!=='Secure')||ids[0];
 let entry;
 if(mode==='weak'){
  entry=entries[0];lesson=entry?.q.lesson||gap?.lesson||lesson
 }
 const papers=D.papers.filter(p=>ids.includes(p.lesson)).sort((a,b)=>Number(!!latest(a.id))-Number(!!latest(b.id))||Number(b.depth==='deep')-Number(a.depth==='deep')||a.marks-b.marks);
 const paper=papers.find(p=>p.lesson===lesson)||papers[0];
 if(mode==='past')lesson=paper.lesson;
 const options=L[lesson].practice;
 const q=entry?suggestedVariant(entry.q)||entry.q:Q[options[1]];
 return {mode,lesson,paper:paper.id,target:q.id,origin:entry?.id||'',minutes,date:day()}
}
function planItems(s){
 const l=L[s.lesson],id=l.id,q=Q[s.target],p=Q[s.paper],code=id[0],n=s.minutes;
 const tasks=[],add=(m,title,url,tip,review=false)=>tasks.push({m,title,url,tip,review});
 const prompt=m=>add(m,'Make a prediction',goLesson(id),'Write one reason before revealing the explanation.');
 const core=m=>add(m,'Follow the explanation',goLesson(id,'model'),l.title);
 const example=m=>add(m,'Cover the worked steps',goLesson(id,'example'),'Work to the next line, then compare.');
 const lab=m=>l.labs.length?add(m,'Test one change',goLesson(id,l.labs[0]),'Predict, change one variable and account for the result.'):example(m);
 const tryIt=m=>add(m,(s.origin===q.id?'Review an old question':'Test the decision')+' · '+q.id,goQ(q.id),'Use a fresh sheet. Check the reasoning as well as the answer.',true);
 const later=m=>add(m,'Set up the next attempt','review','Record one mistake or a condition you nearly missed.');
 const quick=(m,c=code)=>add(m,'Recall Topic '+topicFor(c).num,'sheet/'+c,'Write the rules you remember, then uncover the sheet and correct one omission.');
 const pp=m=>add(m,paperLabel(p),goQ(p.id),'Open the official question online. Attempt the part before comparing it with the guide.');
 const variant=m=>add(m,'Original parallel problem · '+p.transfer,goQ(p.transfer),'Close the guide. This problem includes all the data you need offline.',true);
 const check=m=>add(m,'Check the command','commands','Write two answers to the same cell diagram using different verbs.');
 if(s.mode==='course'){
  if(n===15){prompt(3);core(6);example(6)}
  else{prompt(3);core(6);lab(6);example(5);tryIt(7);later(3)}
  if(n===60){
   const next=order[order.indexOf(id)+1];
   add(7,'Try the exit question',goLesson(id,'exit'),'Explain your last step in one sentence. Only tick the lesson if you have read it.');
   add(8,'Check the specification',goLesson(id,'checks'),'Choose two short evidence checks. Answer before comparing.');
   if(next)add(10,'Preview '+next,goLesson(next),'Predict, then read the opening argument.');else quick(10);
   check(5)
  }
 }else if(s.mode==='weak'){
  if(!s.origin&&!diagnosticNeeds().length)add(4,'Sample the starting check','diagnostic','Choose a few decisions. Skip any you would prefer to revisit.');
  else core(4);
  tryIt(8);later(3);
  if(n>=30){example(7);lab(8)}
  if(n===60){pp(15);variant(10);later(5)}
 }else if(s.mode==='past'){
  if(n===15){pp(12);later(3)}
  else{pp(15);variant(12);later(3)}
  if(n===60){core(6);lab(8);example(6);tryIt(10)}
 }else{
  quick(6);tryIt(7);later(2);
  if(n>=30){check(5);add(10,'Practise one lookup','data','Use the reference table and write the sign or unit next to the value.')}
  if(n===60){const i=D.topics.findIndex(t=>t.code===code);quick(8,D.topics[(i+1)%5].code);variant(12);add(10,'Link two chapters','map/'+code,'Choose one route. Explain the connection before opening the last stop.')}
 }
 return tasks
}
function sessionPlan(s,pinned){
 let elapsed=0;
 const steps=planItems(s).map((v,i)=>{
  const start=elapsed;elapsed+=v.m;
  const button=v.review?btn(esc(v.title)+' '+arrow,'startSlot',i,'quiet'):link(esc(v.title)+' '+arrow,v.url,'textlink');
  return '<li><time>'+start+'–'+elapsed+' min</time><div>'+button+'<p>'+fmt(v.tip)+'</p></div></li>'
 }).join('');
 return '<section class="planned"><div class="between">'+tag((pinned?'Saved session · '+s.date:'Suggested session')+' · '+s.lesson)+'<strong>'+s.minutes+' min</strong></div><h2>'+fmt(L[s.lesson].title)+'</h2>'+
 (s.mode==='weak'&&!s.origin?'<p>There is no relevant marked mistake yet. Use the starting check or the next lesson as a starting point.</p>':'')+
 (s.mode==='past'?message('Working offline? Start with '+link('the parallel problem',goQ(Q[s.paper].transfer))+' and use the remaining time to check each mark.'):'')+
 '<ol class="planSteps">'+steps+'</ol>'+wrap(btn(pinned?'Release this session':'Keep this session while I work','pinPlan','','small'),link('Review my work','review','textlink'))+'</section>'
}
function studyBudget(){
 const {weeks,minutes,exam}=S.plans,ids=order.filter(id=>!S.read[id]),need=timeTotal(ids),gap=calendarGap(exam),days=gap===null?weeks*7:Math.max(0,Math.min(gap,weeks*7));
 const sessions=Math.floor(days/7)*5+Math.min(5,days%7),time=sessions*minutes;
 const windows=Math.min(weeks,Math.ceil(days/7)),buckets=Array.from({length:windows},()=>[]);
 let spent=0;
 for(const id of ids){if(windows)buckets[Math.min(windows-1,Math.floor(spent*windows/need))].push(id);spent+=L[id].min}
 return '<section id="budget"><h2>How much will fit?</h2><div class="checkgrid">'+
 select('plan:weeks','Target pace',weeks,[4,5,6].map(n=>[n,n+' weeks']))+
 field('plan:exam','Exam date (optional)',exam||'','type="date"')+'</div><div id="estimates" aria-live="polite">'+
 (gap!==null?'<p>'+(gap<0?'That date has passed. Change or clear it at any time.':gap===0?'The selected exam is today.':gap+' calendar day'+(gap===1?'':'s')+' before your exam.')+'</p>':'')+
 '<p>Across the entire course, '+ids.length+' unread lessons need about <b>'+need+' minutes</b>. With up to five '+minutes+'-minute sessions per week, there are '+time+' minutes in this window.</p>'+
 (time<need?message('That leaves a shortfall of about '+(need-time)+' minutes for the lessons alone. Prioritise weak spots and one question per chapter, or allow more time. '+link('Open the five review sheets','sheet'),'bad'):message('This leaves about '+(time-need)+' minutes beyond the reading estimate. Set aside extra time for practice, marking and each 105-minute mock.'))+
 (need&&windows?'<details data-keep="weeks"><summary>Weekly targets to cover all unread lessons</summary><p>These targets show the work required, even where it exceeds your available time. The last week may be shorter.</p>'+buckets.map((set,i)=>'<div class="week"><b>Week '+(i+1)+'</b><span>'+(set.length?set.map(id=>link(id,goLesson(id))).join(' · '):'Catch up or revisit')+'</span><b>'+timeTotal(set)+' min</b></div>').join('')+'</details>':'')+
 '<p class="caption">Times are estimates. Reading ticks change the workload. Independent performance is tracked separately. A study plan cannot predict a grade.</p></div></section>'
}
function intervalPanel(){
 return '<details data-keep="spacing" id="spacing"><summary>Review intervals · '+S.plans.days.join(', ')+' days</summary><p>Start with a short gap. After an independent success on a due review, increase the gap by one step. A missed question returns to step one. A new problem is available in the same session when possible.</p>'+
 '<div class="bankFilters">'+S.plans.days.map((n,i)=>field('interval:'+i,'Gap '+(i+1)+' (days)',n,'type="number" step="1" min="1" max="365"')).join('')+'</div>'+wrap(btn('Apply intervals','applySpacing','','small'),btn('Use 1, 3, 7, 14','applySpacing','default','quiet small'))+'<p id="spacingFeedback" class="caption" role="status">Applies to future scheduling only. Existing dates stay in place.</p></details>'
}
let shownPlan;
routes.plan=([key])=>{
 const mode=planMode(key),pinned=S.plans.session?.mode===mode;shownPlan=pinned?S.plans.session:selectPlan(mode);
 return '<div class="reading">'+link(back+' All chapters','home','textlink')+'<h1>Study plan</h1><nav class="stepsnav" aria-label="Study route">'+planModes.map(([k,t])=>link(t,'plan/'+k,k===mode?'here':'',k===mode?'aria-current="page"':'')).join('')+'</nav>'+
 '<div class="checkgrid">'+select('plan:minutes','Time for one session',S.plans.minutes,[15,30,60].map(v=>[v,v+' minutes']))+select('plan:topic','Focus for this session',S.plans.topic||'',[['','Any chapter'],...D.topics.map(t=>[t.code,t.name])])+'</div>'+
 (S.plans.session&&!pinned?wrap(link('Return to my saved session','plan/'+S.plans.session.mode,'textlink')):'')+
 '<p class="caption">Change the time or focus to generate a new session. All lessons remain available.</p>'+sessionPlan(shownPlan,pinned)+studyBudget()+intervalPanel()+
 wrap(link('Past paper index','past','btn'),link('Mixed tests','practise/mixed','btn'),link('Review sheets','sheet','btn'),link('Progress','review/progress','btn'))+'</div>'
};
fields.plan=(k,v)=>{
 if(k==='exam'){
  if(v&&!calendarDate(v))return;
  S.plans.exam=v;
  const area=document.createElement('div');area.innerHTML=studyBudget();$('#estimates').replaceWith($('#estimates',area));return
 }
 if(['minutes','topic'].includes(k))delete S.plans.session;
 S.plans[k]=k==='topic'?v:+v;refresh()
};
actions.applySpacing=k=>{
 const picked=k?[1,3,7,14]:$$('#spacing input').map(x=>Number(x.value));
 if(picked.some((n,i)=>!Number.isInteger(n)||n<1||n>365||n<=picked[i-1])){$('#spacingFeedback').textContent='Enter four increasing whole numbers between 1 and 365 days.';return}
 S.plans.days=picked;refresh('#spacing');$('#spacingFeedback').textContent='Intervals updated for new reviews. Existing dates are unchanged.'
};
actions.pinPlan=()=>{if(S.plans.session===shownPlan)delete S.plans.session;else S.plans.session=shownPlan;refresh()};
actions.startSlot=v=>{
 const s=shownPlan,task=planItems(s)[+v];S.plans.session=s;
 const target=task.url.split('/')[1];beginReview(s.origin&&target===s.target?s.origin:target,target)
};
