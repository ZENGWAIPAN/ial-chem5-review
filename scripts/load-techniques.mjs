// Timed observations are sample data, never laboratory instructions.
export default (d,{rows,assert})=>{
 let scene;d.techniques=[];
 for(const [tag,...a] of rows('techniques')){
  if(tag.startsWith('@')){
   const [title,task,claim]=a;
   assert.equal(a.length,3);
   scene=[tag.slice(1),title,'W19',task,claim,[]];
   d.techniques.push(scene)
  }else{
   const [result,why]=a;
   assert(scene&&['+','-'].includes(tag[0])&&a.length===2&&result&&why,tag);
   scene[5].push([tag.slice(1),result,tag[0]==='+'?'yes':'no',why])
  }
 }
 assert.deepEqual(d.techniques.map(row=>row[0]),d.points.find(s=>s.id==='20.5').parts.map(c=>c.id));
 for(const [id,title,,task,claim,opts] of d.techniques){
  assert(title&&task&&claim&&opts.length===3&&opts.some(o=>o[2]==='yes')&&opts.some(o=>o[2]==='no'),id);
  assert.equal(new Set(opts.map(o=>o[1])).size,3)
 }
}
