// Pure chemical and numerical operations. This file also runs in the Node test harness.
const Chem=(()=>{
const trans=(s,from,to)=>Array.from(s,c=>from.includes(c)?to[from.indexOf(c)]:c).join('');
const supers='⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻', subs='₀₁₂₃₄₅₆₇₈₉',plain='0123456789+-';
const down=s=>trans(trans(String(s),supers,plain),subs,plain).replace(/[−–‐]/g,'-');
const up=n=>trans(String(n),plain,supers);
const norm=s=>down(s).toLowerCase().replace(/[\s()^_·⋅]/g,'');
const ukey=s=>s==='M'?'moldm-3':s==='MV'?'megavolt':norm(s).replace(/^percent$/,'%').replace(/(per|\/)([a-z]+)(\d*)/g,(_,a,b,c)=>b+'-'+(c||1)).replaceAll('litres','l').replaceAll('litre','l').replace(/^([mμµu]?mol)l-1$/,'$1dm-3');
const groups=[
 {'mol':1,'mmol':1e-3,'μmol':1e-6,'µmol':1e-6,'umol':1e-6},
 {'g':1,'kg':1000,'mg':1e-3,'µg':1e-6,'μg':1e-6,'ug':1e-6},
 {'dm3':1,'l':1,'cm3':.001,'ml':.001,'m3':1000},
 {'moldm-3':1,'mmoldm-3':.001,'molm-3':.001,'molcm-3':1000,'μmoldm-3':1e-6,'µmoldm-3':1e-6,'umoldm-3':1e-6},
 {'gdm-3':1,'mgdm-3':.001,'kgm-3':1,'mgl-1':.001,'gl-1':1},
 {'v':1,'mv':.001,'kv':1000,'megavolt':1e6},{'kjmol-1':1,'jmol-1':.001},{'gmol-1':1,'kgmol-1':1000},
 {'kj':1,'j':.001},{'pm':1,'nm':1000,'m':1e12},{'s':1,'min':60},{'%':1,'percent':1},
 {'kpa':1,'pa':.001,'bar':100},{'°c':1,'℃':1}];
function number(raw) {
 const s=String(raw??'').trim().replace(/[−–]/g,'-').replace(/10\s*\^\s*[({]\s*([+-]?\d+)\s*[)}]/g,'10^$1').replace(/(\d)\s*[×x*]\s*10\s*\^?\s*([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻+-]*\d*)/gi,(_,a,b)=>a+'e'+down(b))
  .replace(/^([+-]?)10\^([+-]?\d+)/,'$11e$2').replace(/^([+-]?)10([⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/,(_,a,b)=>a+'1e'+down(b)).replace(/^([+-])\s+/,'$1');
 if(!s)return {error:'Enter a value first. A blank is different from zero.'};
 const m=s.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:[eE]\s*([+-]?\d+))?\s*([^\d\s.][^\n]*)?$/);
 if(!m||!Number.isFinite(Number(m[1]+'e'+(m[2]||0)))||/^[Ee]([+-]|$)/.test(m[3]||''))return {error:'Use a number such as −0.24 or 2.4 × 10⁻¹, followed by its unit.'};
 const n=Number(m[1]+'e'+(m[2]||0));
 if(n===0&&Number(m[1])!==0)return {error:'That exponent is outside the supported range.'};
 return {n,unit:(m[3]||'').trim(),sf:m[1].replace(/[.+-]/g,'').replace(/^0+/,'').length||1};
}
function compare(raw,{n,unit='1',tol=0.000001,sf=0,implicit=false}){
 const a=number(raw);
 if(a.error)return a;
 const u=ukey(a.unit||((implicit||unit==='1')?unit:'')),v=ukey(unit),g=groups.find(o=>Object.hasOwn(o,v)&&Object.hasOwn(o,u));
 const unitOK=!!u&&(u===v||!!g);
 const parsed=g?a.n*g[u]/g[v]:a.n, near=Math.abs(parsed-n)<=Math.max(tol,1e-12), precision=!sf||sf===a.sf;
 if(Math.abs(parsed)>1e18||!Number.isFinite(parsed))return {error:'Check the exponent. The converted value is outside the range used here.'};
 let msg='';
 if(!near){
  const ratio=n===0?NaN:parsed/n;
  if(Math.abs(ratio+1)<.006) msg='The size agrees. Check whether the direction or the sign was reversed.';
  else if([1000,.001].some(x=>Math.abs(ratio/x-1)<.006)) msg='Check whether cm³ and dm³ have been converted exactly once.';
  else if([10,.1].some(x=>Math.abs(ratio/x-1)<.006)) msg='Check whether the two volumes belong to the same solution before scaling.';
  else if([6.25,.16,4,.25,25,.04].some(x=>Math.abs(ratio/x-1)<.006))msg='Check whether the coefficient of the species you already know belongs in the denominator.';
  else msg='Trace the first line where the substance or unit changes.';
 }else if(!unitOK)msg='The digits match. '+(a.unit?'Check the unit or its exponent.':'Give the unit as well.');
 else if(!precision)msg='The value and unit agree. Report '+sf+' significant figures. A final zero can carry information.';
 else msg='The quantity, sign and unit agree'+(sf?' at the requested precision':'')+'.';
 if(!unitOK&&unit==='1')msg='This answer has no unit. Check whether you have given the requested number rather than an intermediate quantity.';
 else if(!unitOK&&a.unit)msg='Unrecognised or incompatible unit. Use '+unit+' or an equivalent unit. '+(near?'The numerical part agrees.':'');
 if(unitOK&&unit==='%'&&parsed>100&&n<=100)msg='This result exceeds 100%. Check the denominator, retained solvent or another reacting component. Keep the result visible while you investigate.';
 return {parsed,sf:a.sf,near,unitOK,precision,ok:near&&unitOK&&precision,msg};
}
function validate(x,lo=0,hi=Infinity,zero=false) {
 if(String(x??'').trim()==='')return 'Fill in every required measurement.';
 const n=Number(x);
 if(!Number.isFinite(n)||n<lo||(!zero&&n===lo))return zero?'Use a non-negative reading.':'Use a positive measurement.';
 if(n>hi)return 'The reading is beyond the '+hi+' division. Check the scale.';
 return '';
}
function atoms(s){
 if(s==='e')return {};
 let rest=s;
 const recur=()=>{const out={};
  while(rest.length&&!')]' .includes(rest[0])){
   let group;const token=rest.match(/^[A-Z][a-z]?/);
   if(token){group={[token[0]]:1};rest=rest.slice(token[0].length)}
   else if('(['.includes(rest[0])){
    const end=rest[0]==='('?')':']';rest=rest.slice(1);group=recur();if(rest[0]!==end)throw Error('bracket');rest=rest.slice(1);
   }else throw Error('formula');
   const digits=rest.match(/^\d+/)?.[0]||'';rest=rest.slice(digits.length);
   for(const [k,n] of Object.entries(group))out[k]=(out[k]||0)+n*Number(digits||1);
  }return out;
 };
 const out=recur();if(rest||Object.values(out).some(v=>!Number.isSafeInteger(v)||v<=0||v>1e6))throw Error('bracket');return out;
}
function equation(raw){
 let t=String(raw).trim().replace(/(?:⟶|⟹|=>|->|=)/g,'→').replace(/−/g,'-').replace(/\^?([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)/g,(_,x)=>'^'+down(x)).replace(/\s*\^\s*/g,'^').replace(/([A-Za-z₀-₉\d\]])\s+(\d+)([+-])(?=\s*(?:\(|$|\+|→))/g,'$1^$2$3').replace(/\s+/g,'');
 if(t.length>650||t.split('→').length!==2)throw Error('arrow');
 const balance={},sides=t.split('→').map((s,i)=>{
  const result={};const sign=i===0?-1:1;
  for(let term of s.split(/\+(?!\((?:aq|s|g|l)\))(?=\d*[A-Z(e\[])/)){
   if(!term)throw Error('blank');
   const state=term.match(/\((aq|s|l|g)\)$/)?.[0]||'';if(state)term=term.slice(0,-state.length);
   let mult=term.match(/^\d+/)?.[0]||'';term=term.slice(mult.length);mult=Number(mult||1);if(mult<1||mult>10000)throw Error('coefficient');
   if(!term.includes('^')) term=term.replace(/^([A-Z][a-z]?|\[.*\])(\d+)([-+])$/,'$1^$2$3').replace(/([+-])(\d+)$/,'^$2$1');
   let ch=term.match(/(?:\^(\d*)?([+-])|([+-]))$/);let z=0;
   if(ch){z=Number(ch[1]||1)*((ch[2]||ch[3])==='+'?1:-1);if(!z||Math.abs(z)>40)throw Error('charge');term=term.slice(0,-ch[0].length)}
   term=down(term);if(!term)throw Error('particle');
   const counts=atoms(term);if(term==='e'&&z!==-1)throw Error('electron');counts.charge=z;
   for(const k in counts)balance[k]=(balance[k]||0)+sign*mult*counts[k];
   const key=term+'@'+z+state;result[key]=(result[key]||0)+mult;
  }return result;
 });
 return {sides,balance};
}
function checkEquation(raw,rule){
 let got;
 try{got=equation(raw)}catch{return{manual:true,msg:'I can check a single equation with → or -> and charges such as Fe^3+. Keep your version and compare it with the model if the notation differs.'}}
 const want=equation(rule.key);
 const fmt=(s,state)=>s.map(side=>{const bag={};for(const [k,v] of Object.entries(side)){const id=state?k:k.replace(/\((?:s|aq|l|g)\)$/,'');bag[id]=(bag[id]||0)+v}return bag});
 const same=(a,b)=>JSON.stringify(Object.keys(a).sort())===JSON.stringify(Object.keys(b).sort());
 const [g,w]=[got,want].map(x=>fmt(x.sides,false));
 if(!same(g[0],w[0])||!same(g[1],w[1])){
  if(same(g[0],w[1])&&same(g[1],w[0]))return{ok:false,msg:'This is the reverse reaction. Check which reactant is gaining electrons.'};
  const missing=Object.keys(w[0]).find(k=>!g[0][k]);
  return{manual:true,msg:'Check particle identity, charge and medium'+(missing?' on the left':'')+'. A different representation needs a manual comparison, even if the totals balance.'};
 }
 const bad=Object.entries(got.balance).find(([k,v])=>v!==0&&k!=='charge');
 if(bad)return{ok:false,msg:'Count '+bad[0]+' atoms again. Your two sides differ by '+Math.abs(bad[1])+'.'};
 if(got.balance.charge)return{ok:false,msg:'Atoms balance. The total charges differ by '+Math.abs(got.balance.charge)+'. Check the electron count.'};
 if(rule.states&&!got.sides.every((s,i)=>same(s,want.sides[i])))return{ok:false,msg:'Check the state symbol on each particle against the conditions given.'};
 let factor;
 for(let i of [0,1])for(const [k,n] of Object.entries(w[i])) {
  factor??=g[i][k]/n;if(factor!==g[i][k]/n)return{manual:true,msg:'The particles match but the ratio differs. Compare the half-equations.'};
 }
 if(rule.lowest&&factor!==1)return{ok:false,msg:'The equation balances. Divide through to obtain the smallest whole-number coefficients.'};
 return{ok:true,msg:'The particles, direction, atoms, charge and coefficient ratios agree.'};
}
return {down,up,norm,number,compare,validate,equation,checkEquation};
})();
