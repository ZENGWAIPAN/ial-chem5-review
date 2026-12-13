// A suggested line to inspect is separate from the award of marks.
// Only mention a value in the working when a number AND compatible units match.
function matchedWorking(raw,item){
 if(!raw||!item.token)return '';
 const pair=/(?:^|[^\w.⁻⁺−-])([+]?(?:\d{1,12}(?:\.\d{0,12})?|\.\d{1,12})(?:\s{0,3}(?:[eE]|[x×*]\s{0,3}10\s{0,3}\^?)\s{0,3}[+\-−⁻⁺]?[\d⁰¹²³⁴⁵⁶⁷⁸⁹]{1,3})?\s{0,3}(?:[mµμu]?mol|[kmµμu]?g|[cd]m[³3]|mL|L))(?!\s{0,3}(?:[/·⋅]|\b(?:dm|cm|m|L|mol|per)(?:[-^⁻\d³]|\b))|[A-Za-z0-9])/g;
 for(const m of raw.slice(0,6000).matchAll(pair)){
  if(Chem.compare(m[1],{n:+item.token,unit:item.unit,tol:Math.abs(Number(item.token))*1e-8}).ok)return m[1].replace(/\s+/g,' ')
 }
 return ''
}
function calculationFeedback(q,d,r){
 if(r.error||!r.unitOK)return r.error||r.msg;
 if(r.near){
  if(q.id==='M02N1'&&!/^\s*\+/.test(d.answer))return 'The numerical value agrees. The question asks for the sign as well. Show the plus sign before the oxidation number.';
  if(q.id==='R04N2'&&!/^\s*\+/.test(d.answer))return 'The voltage is right. Put a plus sign before the reading to show which lead has the higher potential.';
  if(!r.precision)return r.msg;
  return q.numeric.unit==='1'?'The numerical value agrees.':r.msg
 }
 const candidates=q.nearMisses||[],target=q.numeric.n;
 let closest=null,least=Infinity;
 for(const item of candidates){
  const distance=Math.abs(r.parsed-item.answer);
  const slack=Math.min(.24*Math.abs(item.answer-target),Math.max(1e-10,.005*Math.abs(item.answer)));
  if(distance<=slack&&distance<least){least=distance;closest=item}
 }
 if(closest){
  const shown=matchedWorking(d.working,closest);
  const link=shown?'Your working includes '+shown+'. Now look at your final value of '+Number(r.parsed.toPrecision(7))+(q.numeric.unit==='1'?'':' '+q.numeric.unit)+'. ':'';
  return (r.parsed>100&&q.numeric.unit==='%'?'The result is above 100%. ':'')+link+closest.note
 }
 const f=r.parsed/target;
 if(target!==0&&Math.abs(f+1)<.006)return 'The magnitude agrees. Check the direction and sign of the change.';
 if(target!==0&&[.001,1000].some(v=>Math.abs(f/v-1)<.006))
  return 'The answers differ by a factor of 1000. Check the prefixes on your units and whether you converted a quantity twice.';
 if(target!==0&&[.1,10].some(v=>Math.abs(f/v-1)<.006))
  return 'The answers differ by a factor of ten. Check each power of ten and any scale factor in your working.';
 if(q.numeric.unit==='%'&&r.parsed>100)return r.msg;
 return (r.parsed===0&&target!==0?'Your result is zero. ':'')+q.hints[0]
}
