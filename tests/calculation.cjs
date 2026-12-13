const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const D=JSON.parse(fs.readFileSync('tmp/course.json','utf8'));
const {C,feedback,match}=vm.runInNewContext(['00-chem','55-evidence'].map(name=>fs.readFileSync('src/js/'+name+'.js','utf8')).join('\n')+'\n;({C:Chem,feedback:calculationFeedback,match:matchedWorking})');
let total=0,tokens=0;
for(const q of D.questions.filter(q=>q.numeric)){
 const {n,unit,sf}=q.numeric;
 const suffix=unit==='1'?'':' '+unit,answer=(sf?n.toPrecision(sf):String(n))+suffix;
 const trueResult=C.compare(answer,q.numeric);
 assert(trueResult.ok,q.id);
 for(const miss of q.nearMisses){
  let d={answer:String(miss.answer)+suffix,working:'Unrelated statement.'},r=C.compare(d.answer,q.numeric);
  assert(!r.ok&&!r.near&&r.unitOK,q.id);
  const msg=feedback(q,d,r);
  assert(msg.includes(miss.note)&&!msg.includes('Your working includes'),q.id+' '+msg);
  if(miss.token){
   const wrote=miss.token+' '+miss.unit;
   d.working='line 1\nn = '+wrote+' of an unknown substance';
   assert.equal(match(d.working,miss),wrote,q.id);
   assert(feedback(q,d,r).includes('Your working includes '+wrote),q.id);
   assert.equal(match(wrote+' dm⁻³',miss),'');
   assert.equal(match(wrote+'/cm3',miss),'');
   assert.equal(match('7'+wrote,miss),'');
   assert.equal(match(miss.token,miss),'');
   tokens++;
  }
  const bad=C.compare(String(miss.answer)+' kgH',q.numeric);
  assert(!feedback(q,d,bad).includes(miss.note));
  assert(!feedback(q,{answer,working:d.working},trueResult).includes(miss.note));
  total++
 }
}
const ex={token:'0.410',unit:'mmol'};
assert.equal(match('moles = 4.10 × 10⁻⁴ mol Fe(II)',ex),'4.10 × 10⁻⁴ mol');
assert.equal(match('n = 0.410 mol',ex),'');
assert.equal(match('0.410 mmol/L',ex),'');
assert.equal(match('0.410 mmol per litre',ex),'');
assert.equal(match('0.410 mmol dm-3',ex),'');
assert.equal(match('0.410 mmol, then scale by ten',ex),'0.410 mmol');
assert.equal(match('-0.410 mmol',ex),'');
assert.equal(match('14.10 × 10⁻⁴ mol',ex),'');
assert.equal(match(''.padEnd(4000,'9')+' mmol',ex),'');
for(const [a,v,u] of [['2.5×10^{−3} mol',.0025,'mol'],['1.40 × 10^(-4) dm3',.14,'cm³'],['2.5 mmol/L',.0025,'mol dm⁻³'],['12 per cent',12,'%'],['12.5 µmol per litre',.0125,'mmol dm⁻³'],['4 μg',.004,'mg'],['0.001 kV',1,'V']])assert(C.compare(a,{n:v,unit:u}).ok,a);
console.log(total,'candidate incorrect results checked across all 50 numerical problems,',tokens,'working anchors with positive and negative checks.');
