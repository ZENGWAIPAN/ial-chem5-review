// The numerical checks remain independent of any possible diagnosis.
export default (d,{rows,assert})=>{
 for(const [id,answer,note,token,unit] of rows('near-misses')){
  const q=d.questions.find(x=>x.id===id);
  assert(q?.numeric&&answer&&Number.isFinite(+answer)&&note&&note.length>25,id);
  assert(Math.abs(q.numeric.n-Number(answer))>Math.max(q.numeric.tol*2,1e-11),id);
  const list=q.nearMisses??=[];
  assert(!list.some(x=>x.answer===+answer),id);
  assert((!token&&!unit)||(token&&unit&&Number.isFinite(+token)),id);
  list.push({answer:+answer,note,...(token?{token,unit}:{})});
 }
 for(const q of d.questions.filter(q=>q.numeric))assert(q.nearMisses?.length,q.id+' needs a numerical follow-up.')
};
