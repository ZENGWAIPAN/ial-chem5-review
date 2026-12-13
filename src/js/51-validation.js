// Only data shapes that can be produced by this release may enter the course.
// Unknown fields fail the whole preview. No HTML or executable content is imported.
const isText=v=>typeof v==='string',isBool=v=>typeof v==='boolean',finite=Number.isFinite;
const integer=(lo,hi)=>v=>Number.isInteger(v)&&v>=lo&&v<=hi;
const member=items=>v=>items.includes(v),known=collection=>v=>isText(v)&&Object.hasOwn(collection,v);
const oneOf=(...values)=>member(values),listOf=(fn,max=20000)=>v=>Array.isArray(v)&&v.length<=max&&v.every(fn);
const distinctList=(fn,max)=>v=>listOf(fn,max)(v)&&new Set(v).size===v.length;
const shape=(x,rules,must=[])=>record(x)&&must.every(k=>Object.hasOwn(x,k))&&Object.entries(x).every(([k,v])=>Object.hasOwn(rules,k)&&rules[k](v));
const uidKey=v=>isText(v)&&/^[a-z0-9]+-[a-z0-9]+(?:-[A-Z0-9]+)?$/.test(v);
const timeValue=integer(0,8640000000000000),dateValue=v=>!!calendarDate(v);
const certain=oneOf('','sure','unsure','guess'),textList=listOf(isText);
const compatibleVersion=v=>isText(v)&&/^1\.\d+\.\d+$/.test(v)&&v.split('.').map(Number).every((n,i)=>n<=+D.version.split('.')[i]);
function validPath(v){
 return routeOK(v)&&Object.hasOwn(routes,v.split('/')[0])&&v.split('/').every(p=>!Object.hasOwn(Object.prototype,p)&&p!=='prototype')
}
function validUI(u){
 const rules=Object.create(null),batch=(s,fn)=>{for(const k of s.split(' '))rules[k]=fn};
 batch('homeFlip homeLoad showIntro focus diagDone paperDiscover bottleReplay bottleRev volOK endOK ratioOK divOK chips volumeGood',isBool);
 batch('volumeMsg halfwork micro lookup bTopic bLesson bType bLevel bCP bMarks bCmd bSeason bSpec bError bWord bWhy bState pfseries pfsection pfmarks pfprimaryTopic pflesson pfcommand pfdepth pferror pflevel pfcp pfspec',isText);
 batch('bottle0 bottle1 bottle2',oneOf('','mn','eth'));
 batch('reviewLimit searchLimit bankLimit',integer(1,100000));
 batch('backSource backTask',known(Q));
 Object.assign(rules,{preview:oneOf('cu','zn','unsure'),backY:finite,goBack:validPath,bet:oneOf('all','mock','original','transfer','past'),bMode:oneOf('study','error'),volumeAt:oneOf('endpoint','ratio','end'),mnCount:integer(0,4),ethCount:integer(0,10),bottlePrevious:oneOf('0','1','2'),bottleFrame:integer(0,3),bottleActive:oneOf('0','1','2'),
 diagIndex:integer(0,D.diagnostic.length),diag:v=>listOf(oneOf('','0','1','2','u'),D.diagnostic.length)(v)&&v.length===D.diagnostic.length});
 for(const id of order){
  rules['seen'+id]=isBool;rules['predict'+id]=oneOf('yes','no','unsure');rules['bridge'+id]=oneOf('yes','no','unsure');
  rules['example'+id]=isText;rules['step'+id]=integer(0,L[id].steps.length+1)
 }
 for(const k in D.bridges)rules['fix'+k]=oneOf('yes','no');
 for(const d of D.diagnostic)rules['skipGap'+d.id]=dateValue;
 for(const [id,c] of Object.entries(D.cp)){
  rules['cp'+id+'draft']=isText;rules['cp'+id+'show']=isBool;
  c.points.forEach((t,i)=>rules['cp'+id+'point'+i]=isBool)
 }
 for(const d of D.commands){
  rules['cmd'+d.word]=isText;d.evidence.forEach((t,i)=>rules['cmd'+d.word+i]=isBool)
 }
 for(const [id,c] of Object.entries(D.checks)){
  rules['check'+id]=isText;c.evidence.forEach((t,i)=>rules['check'+id+'-'+i]=isBool)
 }
 for(let i=1;i<=9;i++)rules['objective'+i]=isBool;
 return shape(u,rules)
}
function validPlan(p){
 const validSlot=v=>shape(v,{mode:member(planModes.map(r=>r[0])),lesson:known(L),paper:id=>known(Q)(id)&&Q[id].source==='past',target:known(Q),origin:t=>t===''||known(Q)(t),minutes:oneOf(15,30,60),date:dateValue},['mode','lesson','paper','target','origin','minutes','date']);
 return shape(p,{days:a=>a.length===4&&a.every((v,i)=>integer(1,365)(v)&&(!i||v>a[i-1])),minutes:oneOf(15,30,60),weeks:oneOf(4,5,6),topic:oneOf('',...D.topics.map(t=>t.code)),exam:v=>v===''||dateValue(v),session:validSlot},['days','weeks','minutes'])
}
const qResponse=q=>v=>isText(v)&&(!q.options||!v||q.options.some(o=>o.id===v));
const parsedChecks={parsed:finite,unitOK:isBool,precision:isBool,near:isBool,sf:integer(1,100000)};
function validDraft(id,d){
 if(!known(Q)(id))return false;
 const q=Q[id];
 const rules={id:uidKey,createdAt:timeValue,answer:qResponse(q),working:isText,paper:isBool,confidence:certain,submitted:isBool,edits:listOf(qResponse(q)),hint:integer(0,q.hints.length),hintLog:listOf(timeValue,q.hints.length),revealed:isBool,helped:isBool,from:known(Q),transfer:isBool,delayed:isBool,error:isText,saved:isBool,...parsedChecks};
 q.rubric.forEach((r,i)=>rules['m'+i]=isBool);
 if(q.source==='past')Object.assign(rules,{began:timeValue,elapsed:timeValue,route:oneOf('0','1'),routeHistory:listOf(oneOf('0','1')),open:isBool,reason:oneOf('','0','1','2'),markIssue:isText,mfallback:isBool});
 if(id==='P18'){
  Object.assign(rules,{donor:v=>isText(v)&&integer(-120,150)(+v),rowsOK:isBool,gridOK:isBool,crNote:isText});
  chromiumRows.forEach(([i])=>rules['r'+i]=isBool);
  for(let i=0;i<4;i++){rules['v'+i]=isText;rules['c'+i]=oneOf('','y','n')}
 }
 return shape(d,rules,['id','createdAt','answer','confidence','hint','edits','revealed'])
}
function validPaperScore(q,a){
 if(!a.checks||a.checks.length!==q.rubric.length||!!a.reasoning!==!!q.star)return false;
 const extra=!!a.alternativeCredit;
 if(extra&&!schemeAlternatives[q.id]?.[0].every(i=>!a.checks[i]))return false;
 const n=a.checks.filter(Boolean).length+Number(extra);
 return a.score===(q.star?paperGrade(n,a.reasoning):n)
}
function validAttempt(a){
 if(!known(Q)(a.qid))return false;
 const q=Q[a.qid],mark=v=>v===null||integer(0,q.marks)(v);
 return shape(a,{attemptId:uidKey,questionVersion:oneOf(q.version),qid:known(Q),createdAt:timeValue,submittedAt:timeValue,localDay:dateValue,mode:oneOf('auto','self','view'),score:mark,autoMarks:mark,selfMarks:mark,pendingMarks:integer(0,q.marks),answer:qResponse(q),firstAnswer:qResponse(q),edits:listOf(qResponse(q)),working:isText,paper:isBool,confidence:certain,helped:isBool,guess:isBool,hintLevel:integer(0,q.hints.length),hintLog:listOf(timeValue,q.hints.length),revealed:isBool,feedback:isText,errorTags:textList,reviewDue:dateValue,resumeStep:oneOf('mark','feedback'),delayed:isBool,transfer:isBool,from:known(Q),checks:listOf(isBool,q.rubric.length),cause:member(causes.map(c=>c[0]).concat('suggested')),note:isText,elapsed:timeValue,reasoning:oneOf('','0','1','2'),alternativeCredit:isBool,...parsedChecks},
 ['attemptId','questionVersion','qid','answer','firstAnswer','confidence','hintLevel','revealed','edits','score','mode','submittedAt','createdAt','guess','helped','errorTags','autoMarks','selfMarks','pendingMarks'])&&
 (q.source!=='past'||a.mode!=='self'||a.score===null||validPaperScore(q,a))&&
 (a.mode!=='view'||a.revealed&&a.score===null&&a.pendingMarks===0)&&
 (a.mode!=='auto'||a.score!==null&&a.autoMarks===a.score&&(!q.options||a.score===Number(a.answer===q.options[0].id)))&&
 (a.mode!=='self'||a.selfMarks===a.score&&a.pendingMarks===(a.score===null?q.marks:0))&&a.guess===(a.confidence==='guess')
}
function validExam(e,id){
 if(!record(e)||!known(EX)(e.paper)||id&&e.paper!==id)return false;
 const p=EX[e.paper],index=integer(0,p.groups.length-1);
 if(!shape(e,{id:uidKey,paper:known(EX),version:oneOf(p.version),createdAt:timeValue,timed:isBool,since:timeValue,spent:timeValue,observed:timeValue,carried:timeValue,pauses:integer(0,100000),status:oneOf('running','paused','submitted'),index,entries:record,alert:oneOf(5,1),endedAt:timeValue,expired:isBool,markIndex:index},
 ['id','paper','version','createdAt','timed','since','spent','observed','carried','pauses','status','index','entries']))return false;
 if(e.status==='submitted'&&(!timeValue(e.endedAt)||Object.keys(e.entries).length!==p.parts.length))return false;
 if(e.status==='running'&&!e.since||e.status!=='running'&&e.since)return false;
 return Object.entries(e.entries).every(([k,r])=>{
  const q=p.byId[k];if(!q)return false;
  return shape(r,{answer:qResponse(q),paper:isBool,flag:isBool,confidence:certain,checks:distinctList(integer(0,q.marks-1),q.marks),edits:listOf(qResponse(q)),score:v=>v===null||integer(0,q.marks)(v),auto:isBool,markedAt:timeValue,snapshot:isText},['answer','paper','flag','confidence','checks','edits','score','auto'])&&
   (r.auto?e.status==='submitted'&&!!q.options&&!!r.answer&&r.score===Number(r.answer===q.correct):r.score===null||e.status==='submitted'&&r.score===r.checks.length)
 })
}
function validateExtra(x,fail){
 if(!compatibleVersion(x.contentVersion)||!timeValue(x.updatedAt)||!validUI(x.ui)||!validPlan(x.plans))fail();
 if(x.cursor!==null&&!shape(x.cursor,{path:validPath,label:isText,y:finite,at:timeValue},['path','label','y','at']))fail();
 if(!Object.entries(x.read).every(([k,v])=>known(L)(k)&&isBool(v)))fail();
 if(!x.attempts.every(validAttempt))fail();
 const attemptsById=new Map(x.attempts.map(a=>[a.attemptId,a]));
 if(attemptsById.size!==x.attempts.length)fail();
 const checkDraft=(key,d)=>validDraft(key,d)&&(!d.submitted||attemptsById.get(d.id)?.qid===key);
 for(const [k,d] of Object.entries(x.drafts))if(!checkDraft(k,d))fail();
 if(x.shelf!==undefined&&!listOf(v=>shape(v,{qid:known(Q),draft:record},['qid','draft'])&&checkDraft(v.qid,v.draft))(x.shelf))fail();
 if(!Object.entries(x.reviews).every(([k,v])=>known(Q)(k)&&shape(v,{due:dateValue,box:integer(0,3),at:timeValue,via:known(Q),passed:isBool,deferred:isBool,skipUntil:dateValue},['due','box','at'])))fail();
 if(!Object.entries(x.exams).every(([id,e])=>validExam(e,id))||!x.history.every(e=>validExam(e)&&e.status==='submitted'))fail();
 const all=[...Object.values(x.exams),...x.history];
 if(new Set(all.map(e=>e.id)).size!==all.length||all.filter(e=>e.status==='running').length>1)fail();
 if(!Object.entries(x.labs).every(([id,v])=>validLab(id,v)))fail()
}
