export default (d,{rows,assert})=>{
 for(const [bridge,lesson,prompt,a,b,c,why] of rows('diagnostic')){
  assert(d.bridges[bridge]&&d.lessons[lesson]&&prompt&&a&&b&&c&&why,bridge);
  d.diagnostic.push({id:'D'+String(d.diagnostic.length+1).padStart(2,'0'),version:1,lesson,bridge,prompt,options:[a,b,c],why})
 }
 assert(d.diagnostic.length===15&&new Set(d.diagnostic.map(q=>q.bridge)).size===15)
};
