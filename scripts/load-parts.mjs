// One shared investigation stays one bank item. Give each subpart and
// each mark a stable reference without duplicating the wording in source.
export default (data,{rows,list,assert})=>{
 const briefs=data.questions.filter(q=>q.extra);
 const keys=new Map(rows('allocations'));
 assert.equal(briefs.length,keys.size);
 for(const q of briefs){
  assert(keys.has(q.id),q.id+' needs subpart marks');
  const loads=list(keys.get(q.id)).map(Number);
  const split=s=>s.split(/ (?=\([a-d]\) )/);
  const parts=split(q.extra),solutions=split(q.exam);
  assert.equal(parts.length,loads.length,q.id);
  assert.equal(solutions.length,loads.length,q.id);
  let first=0;
  q.subparts=loads.map((marks,i)=>{
   const ref='abcdefghijklmnopqrstuvwxyz'[i],label='('+ref+') ';
   assert(Number.isInteger(marks)&&marks>0&&parts[i].startsWith(label)&&solutions[i].startsWith(label),q.id);
   const row={id:q.id+'-'+ref,ref,marks,first,prompt:parts[i].slice(4),answer:solutions[i].slice(4)};
   first+=marks;return row
  });
  assert.equal(first,q.rubric.length,q.id);
 }
};
