const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const code=f=>fs.readFileSync('src/js/'+f+'.js','utf8');
const C=vm.runInNewContext(code('00-chem')+'\nChem');
const D=JSON.parse(fs.readFileSync('tmp/course.json'));
const valid=[
 ['  − 1.10 V',-1.1,'V',3],['+1100 mV',1.1,'V',4],['2.50 x 10^-3 mol',.0025,'mol',3],
 ['0.0160 mol dm⁻³',.016,'mol dm^-3',3],['1.60 × 10⁻² mol/dm³',.016,'mol dm⁻³',3],
 ['1.60e-2 mol/L',.016,'mol dm⁻³',3],['1.60E-2 M',.016,'mol dm⁻³',3],
 ['16.0 mol m-3',.016,'mol dm⁻³',3],['10^3 mL',1,'dm³',1],['−10⁻²',-.01,'1',1],
 ['1.4 × 10³ J mol⁻¹',1.4,'kJ mol⁻¹',2],['0',0,'1',0],['10.0 µmol',.00001,'mol',3],
 ['0.330 dm3',330,'cm³',3],['0.45 nm',450,'pm',2],['9.16 mg/L',.00916,'g dm⁻³',3],
 ['5.3×10⁻⁷ m',530,'nm',2],['14.2 %',14.2,'%',3],['1.00 bar',100,'kPa',3]
];
for(const [s,n,unit,sf] of valid)assert(C.compare(s,{n,unit,sf,tol:1e-10}).ok,s);
for(const v of ['','   ','1/0','1e500','1e-999','-5.3 V','0.10 V','1.10 A','1.10 MV','1.10 oranges','1.10 * 1.0','1.10','1e+','Infinity','1.1 V<script>','1.10 V()='])assert(!C.compare(v,{n:1.1,unit:'V',sf:3}).ok,v);
assert(!C.compare('1.10 mol dm³',{n:1.1,unit:'mol dm⁻³'}).unitOK);
assert(!C.compare('1.1 V',{n:1.1,unit:'V',sf:3}).precision);
assert(!C.compare('0.000001 V',{n:0,unit:'V',tol:1e-8}).ok);
assert(C.compare('0.000000001 V',{n:0,unit:'V',tol:1e-8}).ok);
const red='MnO₄⁻(aq) + 8H⁺(aq) + 5Fe²⁺(aq) → Mn²⁺(aq) + 4H₂O(l) + 5Fe³⁺(aq)';
const cr='2Cr(OH)₃ + 4OH⁻ + 3H₂O₂ → 2CrO₄²⁻ + 8H₂O';
const good=[
 [red,'8H+(aq) + 5Fe2+(aq) + MnO4-(aq) -> 4H2O(l) + 5Fe^3+(aq) + Mn^2+(aq)',true],
 [red,'5Fe²⁺+MnO4-+8H+→4H₂O+Mn²⁺+5Fe³⁺'],
 [cr,'2Cr(OH)3+4OH-+3H2O2->2CrO4^2-+8H2O'],
 [cr,'4OH⁻ + 3H₂O₂ + 2Cr(OH)₃ → 8H₂O + 2CrO₄²⁻'],
 [cr,'2Cr(OH)3 + 4OH- + 3H2O2 = 2CrO4 2- + 8H2O'],
 ['Cu²⁺ + 2e⁻ → Cu','2Cu2++4e- -> 2Cu'],
 ['S₂O₈²⁻ + 2I⁻ → 2SO₄²⁻ + I₂','S2O8^2- + 2I- -> 2SO4^2- + I2'],
 ['[Cu(NH₃)₄]²⁺ + 2OH⁻ → Cu(OH)₂ + 4NH₃','[Cu(NH3)4]2+ + 2OH- -> Cu(OH)2 + 4NH3'],
 ['2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂','2Fe3+ + 2I- -> 2Fe2+ + I2'],
 ['2H⁺(aq) + 2e⁻ → H₂(g)','2H+(aq) + 2e- -> H2(g)',true]
];
for(const [key,s,states] of good){const r=C.checkEquation(s,{key,states});assert(r.ok,s+' '+r.msg)}
// Equal totals do not guarantee identical coordination spheres. Stripping a state
// must preserve parentheses round ligands, including different hydrations.
const aqAlt='[Cu(NH₃)₄(H₂O)₂]²⁺ + 2OH⁻ → Cu(OH)₂(H₂O)₂ + 4NH₃';
assert(Object.values(C.equation(aqAlt).balance).every(n=>n===0));
assert(C.checkEquation(aqAlt,{key:'[Cu(NH₃)₄]²⁺ + 2OH⁻ → Cu(OH)₂ + 4NH₃'}).manual);
const wrong=[
 [red,red.replace('Mn²⁺(aq)','Mn²⁺(s)'),true,'state'],[red,red.replace('8H⁺','7H⁺'),false,'Count H'],
 [red,red.replace('Fe³⁺','Fe²⁺'),false,'identity'],[red,red.split('→').reverse().join('→'),false,'reverse'],
 ['Cu²⁺ + 2e⁻ → Cu','Cu2+ + e- -> Cu',false,'charges'],
 ['Cu²⁺ + 2e⁻ → Cu','2Cu2+ + 4e- -> 2Cu',false,'smallest',true],
 [cr,'2H2 + O2 -> 2H2O',false,'identity'],[cr,'Fe2+ ???',false,'single equation']
];
for(const [key,s,states,part,lowest] of wrong){let r=C.checkEquation(s,{key,states,lowest});assert(!r.ok&&r.msg.includes(part),s+' '+r.msg)}
for(const q of D.questions.filter(q=>q.equation)){
 const x=C.equation(q.equation.key);
 assert(Object.values(x.balance).every(n=>n===0),q.id);
 assert(C.checkEquation(q.equation.key,q.equation).ok,q.id);
}
const picked=code('32-papers').split('const paperGrade=')[1].split('function paperMarkBox')[0];
const score=vm.runInNewContext('const paperGrade='+picked+'\n;({schemeCount,paperGrade,schemeAlternatives})');
assert.deepEqual(Array.from({length:7},(_,i)=>score.paperGrade(i,0)),[0,1,2,2,3,3,4]);
for(const [id,[ns]] of Object.entries(score.schemeAlternatives)){
 const p=D.papers.find(x=>x.id===id);
 for(let bits=0;bits<(1<<p.marks);bits++){
  let d={mfallback:true},n=0;
  for(let i=0;i<p.marks;i++){d['m'+i]=!!(bits & (1<<i));n+=Number(d['m'+i])}
  assert.equal(score.schemeCount(p,d),n+Number(!ns.some(i=>d['m'+i])),id);
  assert(score.schemeCount(p,d)<=p.marks)
 }
}
console.log('Quantities, significant figures, near-zero bounds, units and invalid inputs. Unicode, ASCII, oxidation, charge, states, order, scale, reaction identity, rubric exceptions passed.');
