export default (data,{rows,unique,list,assert})=>{
 data.mixed={};
 for(const [id,raw] of rows('mixes')){
  const ids=list(raw);
  assert(ids.length===new Set(ids).size&&ids.every(i=>data.questions.some(q=>q.id===i)),id);
  const t=data.topics.find(t=>t.code===id),title=t?t.name+' · Mixed test':id==='Cell'?'Cells · Nine decisions':'Titrations · Seven decisions';
  if(t)assert(ids.every(i=>i.startsWith(id))&&['N','C','X','W'].every(k=>ids.some(i=>i[3]===k)),id);
  unique(data.mixed,id,{id,title,ids})
 }
};
