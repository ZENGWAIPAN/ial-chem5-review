// A stale bookmark must never index a missing lesson, question or printable record.
// Keep the parsing check separate from the study record. A retired link can still
// be shown in a history entry without preventing the rest of the backup loading.
function reachablePage(candidate){
 if(!validPath(candidate))return false;
 const parts=candidate.split('/'),[root,id,step,anchor]=parts;
 if(parts.length>4||parts.some(s=>!s))return false;
 const topic=Object.hasOwn(D.sheets,id);
 switch(root){
 case 'chapter':case 'read':return parts.length===2&&topic;
 case 'map':case 'sheet':return !id||parts.length===2&&topic;
 case 'cp':return parts.length===2&&Object.hasOwn(D.cp,id);
 case 'lesson':{
  const l=L[id];if(!l)return false;
  if(!step)return true;
  if(anchor)return ['model','checks'].includes(step)&&l.refs.includes(anchor);
  return step==='checks'||lessonParts(l).some(([k])=>k===step)
 }
 case 'lab':return Object.hasOwn(labs,id)&&(!step||id==='W19'&&!anchor&&scenes.some(v=>v[0]===step));
 case 'q':return !step&&Object.hasOwn(Q,id);
 case 'paper':return !step&&Q[id]?.source==='past';
 case 'spec':return !id||!step&&D.points.some(p=>p.id===id);
 case 'data':return !id||!step&&Object.hasOwn(bookInfo,id);
 case 'commands':return !id||!step&&D.commands.some(c=>c.word===id);
 case 'plan':return !id||!step&&planModes.some(([k])=>k===id);
 case 'practise':return !id||!step&&['mixed','exam'].includes(id);
 case 'review':return !id||!step&&reviewTabs.some(([k])=>k===id);
 case 'mix':case 'mock':return !!EX[id]&&EX[id].full===(root==='mock')&&(!step||['work','mark','report'].includes(step))&&(!anchor||uidKey(anchor));
 case 'print':{
  if(!Object.hasOwn(prints,id))return false;
  if(id==='cp')return Object.hasOwn(D.cp,step)&&(!anchor||anchor==='answers');
  if(anchor)return false;
  switch(id){
   case 'lesson':case 'practice':case 'marking':return Object.hasOwn(L,step);
   case 'key':case 'question':return !!Q[step]&&Q[step].source!=='past';
   case 'analysis':return Q[step]?.source==='past';
   case 'test':case 'scheme':return !!EX[step];
   case 'script':return uidKey(step)&&lookupRun(step)?.status==='submitted';
   case 'mechanism':return Object.hasOwn(mechSet,step);
   case 'sheet':return Object.hasOwn(D.sheets,step);
   case 'data':case 'mistakes':return !step;
   default:return false
  }
 }
 default:return parts.length===1
 }
}
function normalPage(hash){
 try{
  const path=decodeURIComponent(hash).replace(/\/+$/,'')||'home';
  return reachablePage(path)?path:'missing'
 }catch{return 'missing'}
}
