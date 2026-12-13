const KEY='reaction-notes:v1';
const L=D.lessons, Q=Object.fromEntries([...D.questions,...D.papers,...D.transfers].map(q=>[q.id,q]));
const order=D.topics.flatMap(t=>Object.keys(L).filter(id=>id[0]===t.code).sort());
const now=()=>Date.now(),uid=()=>now().toString(36)+'-'+Math.random().toString(36).slice(2);
const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function after(n){let d=new Date();d.setDate(d.getDate()+n);return day(d)}
const blank=()=>({schemaVersion:1,contentVersion:D.version,updatedAt:now(),cursor:null,read:{},attempts:[],drafts:{},shelf:[],ui:{},labs:{},reviews:{},exams:{},plans:{days:[1,3,7,14],minutes:15,weeks:6},history:[]});
let saved=true,warning='',pendingImport,broken=false,legacy=false;
function record(x){return !!x&&typeof x==='object'&&!Array.isArray(x)}
function validateState(x){
 const fail=()=>{throw Error('This file does not match a Reaction Notes progress backup. Your current work has been left in place.')};
 if(!record(x)||x.schemaVersion!==1||typeof x.contentVersion!=='string'||!Number.isFinite(x.updatedAt))fail();
 const prototype=blank(); if(Object.keys(x).some(k=>!Object.hasOwn(prototype,k)))fail();
 for(const k of ['ui','labs','drafts','reviews','exams','plans','read'])if(!record(x[k]))fail();
 if(!Array.isArray(x.history)||!Array.isArray(x.attempts)||!Array.isArray(x.plans.days)||x.plans.days.length!==4||x.plans.days.some(n=>!Number.isInteger(n)||n<1||n>365))fail();
 if(x.cursor&&(!record(x.cursor)||!routeOK(x.cursor.path)||typeof x.cursor.label!=='string'||!Number.isFinite(x.cursor.y)))fail();
 function safe(obj,d=0){
  if(d>18)fail();
  if(obj===null||typeof obj==='boolean')return;
  if(typeof obj==='number'){if(!Number.isFinite(obj)||Math.abs(obj)>1e18)fail();return}
  if(typeof obj==='string'){if(obj.length>100000)fail();return}
  if(!Array.isArray(obj)&&!record(obj))fail();
  for(const [k,v] of Object.entries(obj)){if(!/^[\w.():,+/-]{1,135}$/.test(k)||Object.hasOwn(Object.prototype,k)||k==='prototype')fail();safe(v,d+1)}
 }
 safe(x);
 for(const [id,d] of Object.entries(x.drafts))if(!Q[id]||!record(d)||typeof d.answer!=='string'||typeof d.id!=='string'||!Number.isInteger(d.hint)||!Array.isArray(d.edits))fail();
 for(const [id,r] of Object.entries(x.reviews))if(!Q[id]||!record(r)||!/^\d{4}-\d\d-\d\d$/.test(r.due)||!Number.isInteger(r.box)||r.box<0||r.box>3)fail();
 for(const a of x.attempts){
  if(!record(a)||!Q[a.qid]||typeof a.attemptId!=='string'||!Number.isInteger(a.hintLevel)||typeof a.firstAnswer!=='string'||typeof a.answer!=='string'||!Number.isFinite(a.createdAt)||!(a.score===null||Number.isInteger(a.score)&&a.score>=0&&a.score<=Q[a.qid].marks)||!Array.isArray(a.errorTags))fail();
 }
 for(const [k,v] of Object.entries(x.ui))if(typeof v==='object'&&v!==null&&!Array.isArray(v))fail();
 if(typeof validateExtra==='function')validateExtra(x,fail);
 x.contentVersion=D.version;x.shelf??=[];return x;
}
function routeOK(p){return typeof p==='string'&&/^[a-zA-Z][a-zA-Z0-9./_()~-]{0,130}$/.test(p)}
let lastRaw=null,conflict=false;
const memoryMessage='Changes are in memory only. Your browser could not save them. Download a backup before closing.';
function loadState(){
 try{
  lastRaw=localStorage.getItem(KEY);
  legacy=Object.keys(localStorage).some(k=>k.startsWith('ialchem5:'));
  const probe=KEY+'-probe-'+uid();localStorage.setItem(probe,'ok');
  if(localStorage.getItem(probe)!=='ok')throw Error();localStorage.removeItem(probe)
 }catch{saved=false;warning='Local storage is unavailable or full. This session is in memory only. Download a backup before closing.'}
 if(lastRaw!==null)try{return validateState(JSON.parse(lastRaw))}catch{
  broken=true;saved=false;warning='The saved copy could not be read. It is untouched. This session is in memory until you restore or reset it.'
 }
 return blank()
}
let S,saveTimer;
function checkExternal(){
 if(localStorage.getItem(KEY)===lastRaw)return true;
 saved=false;conflict=true;warning='Progress has changed in another tab or window. Your work here is in memory only. Back up before reloading.';storageNotice();return false
}
function persist(raw){
 localStorage.setItem(KEY,raw);
 if(localStorage.getItem(KEY)!==raw)throw Error('write');
 lastRaw=raw;broken=false;conflict=false;warning='';saved=true
}
function save(){
 clearTimeout(saveTimer);S.updatedAt=now();
 if(saved&&!broken)try{
  if(checkExternal())persist(JSON.stringify(S))
 }catch{saved=false;warning=memoryMessage;storageNotice()}
}
function deferSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,160)}
function download(name,body,type='application/json'){
 const url=URL.createObjectURL(new Blob([body],{type})),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500)
}
const jsonCopy=o=>JSON.parse(JSON.stringify(o));
function mergeState(a,b){
 const result=jsonCopy(a);
 const combine=(local,extra,id)=>[...new Map([...extra,...local].map(e=>[e[id],e])).values()].sort((x,y)=>(x.submittedAt||x.createdAt||0)-(y.submittedAt||y.createdAt||0));
 result.attempts=combine(a.attempts,b.attempts,'attemptId');
 result.cursor??=b.cursor;
 if(!a.cursor&&!a.attempts.length&&!Object.keys(a.read).length)result.plans=b.plans;
 for(const k of ['labs','ui','read','drafts','exams'])result[k]={...b[k],...a[k]};
 for(const [k,v] of Object.entries(b.read))if(v)result.read[k]=true;
 for(const [id,r] of Object.entries(b.reviews))if(!a.reviews[id]||a.reviews[id].at<r.at)result.reviews[id]=r;
 for(const [id,lab] of Object.entries(a.labs))if(b.labs[id])result.labs[id]={...lab,trials:combine(lab.trials,b.labs[id].trials,'at').sort((x,y)=>x.at-y.at)};
 const savedScripts=Object.values(result.exams).map(e=>e.id);
 result.history=combine(a.history,[...b.history,...Object.values(b.exams).filter(e=>e.status==='submitted')],'id').filter(e=>!savedScripts.includes(e.id));
 // Incomplete drafts for the same question remain accessible from the backup page.
 const ready=new Set(result.attempts.map(a=>a.attemptId));
 const committed=d=>result.attempts.find(a=>a.attemptId===d.id);
 const active=new Set(Object.values(result.drafts).map(d=>d.id));
 result.shelf=[];
 const setAside=(qid,draft)=>{
  if(active.has(draft.id))return;
  if(draft.submitted&&!pendingMark(committed(draft)))return;
  if(!draft.submitted&&!(draft.answer||draft.working||draft.paper||draft.hint))return;
  result.shelf.push({qid,draft});active.add(draft.id)
 };
 for(const x of [...a.shelf||[],...b.shelf||[]])setAside(x.qid,x.draft);
 for(const [id,d] of Object.entries(b.drafts))if(a.drafts[id])setAside(id,d);
 const copy=jsonCopy(result);
 for(const d of [...Object.values(copy.drafts),...copy.shelf.map(v=>v.draft)])if(!d.submitted&&ready.has(d.id))d.id=uid();
 return validateState(copy)
}
function setCursor(path,label,y=0){if(!routeOK(path))return;S.cursor={path,label,y,at:now()};deferSave()}
function attempts(id){return S.attempts.filter(a=>a.qid===id)}
function latest(id){return attempts(id).at(-1)}
function draftAttempt(id){const d=S.drafts[id];return d?.submitted?attempts(id).find(x=>x.attemptId===d.id):null}
const whenAnswered=a=>a.localDay||day(new Date(a.submittedAt||a.createdAt));
const unassisted=a=>!!a&&!a.revealed&&!a.hintLevel&&!a.guess&&!a.helped;
const missed=a=>!!a&&a.score!==null&&a.score<Q[a.qid].marks;
const needPractice=a=>!!a&&(a.mode==='view'||a.score!==null&&(missed(a)||!unassisted(a)));
const pendingMark=a=>!!a&&a.score===null&&a.mode!=='view';
function solved(a){return unassisted(a)&&a.score===Q[a.qid]?.marks}
function due(id){const r=S.reviews[id];return !!r&&r.due<=day()&&!(r.skipUntil>day())}
function lessonStatus(id){
 const a=S.attempts.filter(a=>Q[a.qid]?.lesson===id);
 const good=a.filter(solved);
 if(a.some(a=>due(a.qid)))return 'Due for review';
 const lastMiss=a.filter(missed).at(-1)?.submittedAt||0;
 if(good.some(b=>b.delayed&&b.transfer&&b.submittedAt>lastMiss&&Q[b.qid].level>=2&&good.some(c=>c.qid!==b.qid&&whenAnswered(c)<whenAnswered(b))))return 'Secure';
 if(good.length)return 'Solved independently';
 if(a.some(a=>a.hintLevel||a.revealed||a.helped))return 'Practised with help';
 if(a.length)return 'Attempted';
 return S.read[id]||S.ui['seen'+id]?'Seen':'New';
}
function freshDraft(id) {
 const d={id:uid(),answer:'',confidence:'',hint:0,revealed:false,edits:[],createdAt:now()};
 S.drafts[id]=d;return d
}
function planReview(a){
 const id=a.qid,prev=S.reviews[id];
 const originBox=a.transfer&&a.delayed?S.reviews[a.from]?.box:undefined;
 const box=solved(a)?Math.min(3,(prev?.box??originBox??0)+(a.delayed?1:0)):0;
 a.reviewDue=after(S.plans.days[box]);
 // Finishing an old script must not replace the schedule of a newer attempt.
 if(attempts(id).some(x=>x.submittedAt>a.submittedAt&&x.score!==null))return;
 S.reviews[id]={due:a.reviewDue,box,at:now()};
 const from=a.from,origin=from&&from!==id&&S.reviews[from];
 if(origin&&a.delayed&&origin.due<=day()&&origin.at<=a.createdAt){
  const stage=solved(a)?Math.min(3,origin.box+1):0;
  S.reviews[from]={due:after(S.plans.days[stage]),box:stage,at:now(),via:id,passed:solved(a)}
 }else if(origin&&origin.at<=a.createdAt){origin.via=id;origin.passed=solved(a)}
}
function relateReview(a,from){
 const q=Q[a.qid],date=whenAnswered(a);
 // A second item only counts as delayed transfer if it followed a due date
 // for a different item and was started on a later local day.
 const prior=S.attempts.filter(x=>x.score!==null&&x.submittedAt<=a.createdAt);
 if(S.attempts.some(x=>x.qid===a.qid&&(x.revealed||whenAnswered(x)===date)))a.helped=true;
 if(!from&&q.level>=2){
  const candidate=prior.filter(x=>x.qid!==q.id&&Q[x.qid].lesson===q.lesson&&solved(x)&&due(x.qid)&&whenAnswered(x)<date).at(-1);
  if(candidate)from=candidate.qid
 }
 const ref=from||q.id,base=prior.filter(x=>x.qid===ref).at(-1);
 if(from)a.from=from;
 a.localDay=date;
 a.transfer=!!(from&&from!==a.qid&&Q[from]?.lesson===q.lesson&&q.level>=2&&!S.attempts.some(x=>x.qid===q.id));
 a.delayed=!!(base&&whenAnswered(base)<day(new Date(a.createdAt))&&S.reviews[ref]?.due<=day(new Date(a.createdAt))&&S.reviews[ref]?.at<=a.createdAt);
 if(a.transfer&&a.delayed&&!solved(base)&&!prior.some(x=>Q[x.qid].lesson===q.lesson&&solved(x)&&whenAnswered(x)<date))a.transfer=false;
}
function commit(q,d,score,mode='auto',feedback=''){
 const older=attempts(q.id),first=older[0];
 const a={attemptId:d.id,questionVersion:q.version,qid:q.id,answer:d.answer,firstAnswer:first?.firstAnswer??d.answer,confidence:d.confidence,hintLevel:d.hint,revealed:d.revealed,helped:!!d.helped,guess:d.confidence==='guess',edits:d.edits,working:d.working||'',createdAt:d.createdAt,submittedAt:now(),mode,feedback,score,autoMarks:mode==='auto'?score:null,selfMarks:mode==='self'?score:null,pendingMarks:score===null?q.marks:0,errorTags:score!==null&&score<q.marks?[q.error]:[],delayed:!!d.delayed||!!due(q.id),transfer:!!d.transfer,resumeStep:score===null?'mark':'feedback'};
 a.paper=!!d.paper;
 if(d.hintLog)a.hintLog=d.hintLog;
 if(d.revealed&&!d.answer.trim()&&!d.paper){a.mode='view';a.pendingMarks=0;a.resumeStep='feedback'}
 relateReview(a,d.from);S.attempts.push(a);d.submitted=true;
 if(!pendingMark(a))planReview(a);
 save();return a
}
function markSelf(a,q,score){
 a.score=score;a.selfMarks=score;a.pendingMarks=0;a.resumeStep='feedback';a.mode='self';
 a.errorTags=score<q.marks?[q.error]:[];planReview(a);save()
}
