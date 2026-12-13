// Each peak is [position, height, pattern/IR width, integral, assignment, candidate A, candidate B, verdict].
// Heights of sharp ¹H lines are derived from the integral and splitting. Only a broad OH has a schematic height.
// Indices refer to labelled groups in the candidates. 'u' means that this observation alone is inconclusive.
const unknowns=[
 {
  label:'I · two esters',key:'a',formula:'C₄H₈O₂',comb:['0.880','1.760','0.720','C₂H₄O'],
  candidates:[['Ethyl ethanoate','CH₃','C(=O)','O','CH₂','CH₃'],['Methyl propanoate','CH₃','CH₂','C(=O)','O','CH₃']],
  test:['2,4-DNPH','No precipitate with a working reagent.','A simple ester carbonyl does not give this aldehyde and ketone test.','ss'],
  MS:[[43,1,'',0,'One possible assignment is CH₃CO⁺. Nominal mass alone does not fix the fragment formula.','12','','su'],[88,.17,'',0,'The assigned molecular ion has a single charge. Either isomer has nominal mass 88.','12345','12345','ss']],
  IR:[[1742,.91,27,0,'An ester C=O absorption. Both structures contain this group.','2','3','ss'],[1243,.68,44,0,'C–O stretching is consistent with ester groups in both candidates.','23','34','ss']],
  C:[[14,.9,'',0,'A non-oxygenated terminal methyl carbon is plausible in both candidates.','5','1','ss'],[21,.84,'',0,'This fits the methyl next to C=O. A single aliphatic shift needs support from the proton spectrum.','1','2','su'],[60.5,.75,'',0,'The OCH₂ carbon is consistent with this shift. Compare the integrated quartet.','4','5','su'],[171,.6,'',0,'An ester carbonyl accounts for the large shift. Both candidates have four different carbon environments.','2','3','ss']],
  H:[[1.25,null,'t',3,'A CH₃ triplet needs a neighbouring CH₂. Both candidates have such an end.','5','1','ss'],[2.05,null,'s',3,'CH₃CO has no neighbouring H on the next carbon. The other ester has a CH₂ there and its OCH₃ singlet would be further downfield.','1','2','sx'],[4.12,null,'q',2,'The 2H quartet is OCH₂, split by three H of the terminal CH₃. An oxygen-bound methyl would integrate to 3H and give a singlet.','4','5','sx']],
  finish:'The 3H triplet and 2H quartet form an ethyl pattern. The quartet lies in the oxygen-shifted region. The 3H singlet near δ 2 supplies CH₃CO.'
 },
 {
  label:'II · two carbonyls',key:'b',formula:'C₃H₆O',comb:['0.580','1.320','0.540','C₃H₆O'],
  candidates:[['Propanal','CH₃','CH₂','CHO'],['Propanone','CH₃','C(=O)','CH₃']],
  test:['Tollens’ reagent','No silver deposit on gentle warming. A known aldehyde gives a silver mirror in the control.','A positive control makes this useful evidence against the aldehyde.','xs'],
  MS:[[43,1,'',0,'A possible ion is CH₃CO⁺. There can be alternative ions and rearrangements.','','12','us'],[58,.31,'',0,'Both molecular ions have nominal m/z 58 for a charge of +1.','123','123','ss']],
  IR:[[1720,.95,30,0,'This C=O absorption is compatible with both on the supplied ranges. Only this band has been reported. Do not infer the absence of aldehydic C–H.','3','2','ss']],
  C:[[30,.97,'',0,'One resonance can represent both equivalent methyl carbons in a ketone. A CH₂ can also absorb in this region.','2','13','us'],[206,.64,'',0,'The shift fits a carbonyl. Both candidates contain one. To test the symmetry, count the complete set of carbon environments.','3','2','ss']],
  H:[[2.12,null,'s',6,'One 6H singlet accounts for the entire proton spectrum. A CHO proton would appear far downfield.','3','13','xs']],
  finish:'Two carbon environments and six equivalent H fit a symmetrical ketone. Propanal needs an aldehyde H as well as an ethyl group.'
 },
 {
  label:'III · two alcohols',key:'b',formula:'C₃H₈O',comb:['0.600','1.320','0.720','C₃H₈O'],
  candidates:[['Propan-1-ol','CH₃','CH₂','CH₂','OH'],['Propan-2-ol','CH₃','CH(OH)','CH₃']],
  test:['Iodine in alkali','A yellow precipitate of CHI₃ forms.','The secondary alcohol has the CH₃CH(OH)– group needed for this test. Propan-1-ol lacks it.','xs'],
  MS:[[45,1,'',0,'A possible fragment is CH₃CH(OH)⁺ after loss of a methyl radical. Mass alone is not a full assignment.','','12','us'],[60,.06,'',0,'A weak assigned molecular ion. Its mass is consistent with either alcohol.','1234','123','ss']],
  IR:[[3350,.7,195,0,'The broad band fits a hydrogen-bonded O–H group in either alcohol.','4','2','ss'],[2970,.46,45,0,'Alkyl C–H stretches occur in both.','123','123','ss']],
  C:[[25,.98,'',0,'The equivalent methyl groups can produce a single resonance. A shift alone does not count equivalent carbons.','2','13','us'],[64,.75,'',0,'A carbon attached to oxygen is plausible in either candidate. Compare their predicted numbers of carbon environments.','3','2','ss']],
  H:[[1.17,null,'d',6,'The two equivalent CH₃ groups have a single neighbouring CH proton, giving a 6H doublet.','1','13','xs'],[2.52,.37,'br',1,'The broad OH signal is exchangeable. Its position and area can vary. Both structures have an OH group.','4','2','ss'],[3.96,null,'sept',1,'One CH proton couples to the six equivalent neighbours to give seven lines. An OCH₂ group would need 2H.','3','2','xs']],
  finish:'The 6H doublet and 1H septet identify two equivalent methyl groups around CH. The OH resonance disappears on exchange with D₂O.'
 }
];
const channels=[['comb','Combustion'],['test','Chemical test'],['MS','MS'],['IR','IR'],['C','¹³C NMR'],['H','¹H NMR']];
const patterns={s:'singlet',d:'doublet',t:'triplet',q:'quartet',sept:'septet',br:'broad OH'};
const evidenceOptions=[['s','Supports'],['x','Excludes'],['u','Uncertain']];
const evidenceName=k=>evidenceOptions.find(a=>a[0]===k)?.[1]||'—';
function peakName(k,r){
 return k==='H'?'δ '+r[0]+' · '+r[3]+'H '+patterns[r[2]]:k==='C'?'δ '+r[0]+' ppm':k==='IR'?r[0]+' cm⁻¹':'m/z '+r[0]
}
function specLabel(k,db,i){
 if(k==='C'&&i==='all')return '¹³C · all '+db.C.length+' signals';
 return k==='comb'?'Combustion':k==='test'?db.test[0]:({H:'¹H',C:'¹³C',MS:'MS',IR:'IR'})[k]+' · '+peakName(k,db[k][i])
}
function specClue(x){
 const db=unknowns[+x.sample],k=x.channel;
 if(k==='comb')return ['The product masses give the same empirical formula, '+db.comb[3]+', for both isomers. Use the assigned molecular ion to check the multiplier.','ss','',''];
 if(k==='test')return [db.test[2],db.test[3],'',''];
 if(k==='C'&&x.peak==='all')return [
  ['Each ester has four distinct carbon environments. Counting these resonances cannot choose between them. Compare the OCH₂ and OCH₃ groups in the proton spectrum.','Propanal needs three different carbon environments. Propanone has two because its methyl groups are equivalent. The two signals exclude propanal in this resolved spectrum.','Propan-1-ol has three different carbon environments. Propan-2-ol has two, as both methyl carbons are equivalent. Only the second structure fits the two signals.'][x.sample],
  x.sample==='0'?'ss':'xs',...db.candidates.map(a=>a.map((v,i)=>i&&v.includes('C')?i:'').join(''))
 ];
 if(x.peak==='')return null;const a=db[k][+x.peak];return a?[a[4],a[7],a[5],a[6]]:null
}
function deskTrace(x){
 const db=unknowns[x.sample],k=x.channel,ir=k==='IR',mass=k==='MS',h=k==='H',data=db[k];
 const lo=ir?500:0,hi=ir?4000:mass?100:h?(x.sample==='1'?12:5):220;
 const X=a=>50+390*(mass?a:(hi-a))/(hi-lo),y0=199;
 const seen=i=>!(x.exchange&&h&&data[i][2]==='br');
 const include=i=>x.peak==='all'||x.peak===String(i);
 let s=line('M50 28V199H440',ink,1.6)+txt(49,15,ir?'Transmittance / %':mass?'Relative abundance / %':'Relative signal',14,ink,'start');
 if(mass||ir)for(const n of [0,50,100]){const y=y0-1.58*n;s+=line('M44 '+y+'H50',ink,1.4)+txt(39,y+4,n,13,ink,'end')}
 if(ir){
  let d='';
  for(let j=0;j<=780;j++){
   const v=hi-j*(hi-lo)/780,y=53+data.reduce((n,[a,t,w])=>n+t*142*Math.exp(-(((v-a)/w)**2)),0);
   d+=(j?'L':'M')+(50+j*.5)+' '+y
  }
  s+=line(d,teal,2)
 }
 const intensities=h?stickSeries(data):[];
 const tick=ir?7:k==='C'?4:mass?5:x.sample==='1'?6:5;
 for(let i=0;i<=tick;i++){const a=lo+(hi-lo)*i/tick;s+=line('M'+X(a)+' 199v6',ink,1.4)+txt(X(a),223,+a.toFixed(1),13)}
 s+=txt(244,247,ir?'Wavenumber / cm⁻¹':mass?'m/z':'Chemical shift, δ / ppm',15);
 data.forEach(([v,t,w,count],i)=>{
  if(!seen(i))return;
  const heights=h?intensities[i]:[t],amp=heights.length?Math.max(...heights):t,cx=X(v),cy=ir?53+142*t:y0-amp*158;
  if(!ir){
   heights.forEach((level,j)=>{const a=cx+(j-(heights.length-1)/2)*4.7;s+=line('M'+a+' 199V'+(199-level*158),include(i)?copper:teal,2.1)});
   if(h&&w==='br')s+=line('M'+(cx-23)+' 198C'+(cx-10)+' 198 '+(cx-9)+' '+cy+' '+cx+' '+cy+'S'+(cx+9)+' 198 '+(cx+23)+' 198',teal,2.5);
   if(h)s+=txt(cx,Math.min(cy-12,155),count+'H '+w,14,copper);
  }
  const markY=k==='C'&&i&&Math.abs(X(data[i-1][0])-cx)<30?cy+48:ir?cy-6:Math.min(181,cy+9);
  s+=hit(cx,markY,15,peakName(k,data[i]),'lab','peak/'+i,include(i))
 });
 const caption=ir?'Selected bands only. Unreported bands are unknown.':mass?'Selected ions only. The larger m/z shown here is the assigned molecular ion.':h?'First-order simulation. Line spacing is enlarged. Use the labelled integral for each complete signal.'+(x.sample==='2'&&!x.exchange?' The broad OH trace is schematic.':''):'Proton-decoupled, resolved carbon signals. Assess one shift at a time or use the complete count. Heights do not count carbon atoms.';
 return liveSVG(462,260,caption,s)+(k==='C'&&x.sample==='0'?carbonDetail(x):h&&x.sample==='2'&&x.peak==='2'?septetDetail():'')+wrap(data.map((r,i)=>seen(i)?lb(peakName(k,r),'peak',i,'small '+(x.peak===String(i)?'selected':'')):''))+
 (k==='C'?lb('Compare the complete signal count','peak','all','small '+(x.peak==='all'?'selected':'')):'')+
 '<p class="caption">'+caption+'</p>'+(h&&data.some(r=>r[2]==='br')?lb(x.exchange?'Restore original':'Exchange with D₂O','exchange','','small')+(x.exchange?'<p>Exchange has removed the broad 1H signal. The O–H has become O–D.</p>':''):'')
}
function candidateRail(d,x,clue){
 const k=x.channel;
 const guide=clue&&['MS','IR','H','C'].includes(k)?'<p class="caption">Compare the underlined sites. A site may fit this signal or give you a reason to rule the structure out.</p>':'';
 return guide+'<div class="candidateRail">'+d.candidates.map(([name,...parts],i)=>{
  const indices=clue?.[i+2]||'';
  const chain=parts.map((t,j)=>indices.includes(j+1)?'<span class="traced"><span class="sr">Compare group '+(j+1)+' </span>'+t+'</span>':'<span>'+t+'</span>').join('–');
  return '<div><h4>'+String.fromCharCode(65+i)+' · '+name+'</h4><div class="molec">'+chain+'</div>'+
  (clue?labSelect(x,i?'vb':'va','Evidence for '+(i?'B':'A'),evidenceOptions):'')+'</div>'
 }).join('')+'</div>'
}
const deskInit={sample:'0',channel:'IR',peak:'',va:'',vb:'',lastCase:'0',past:[[],[],[]],book:[],exchange:false,final:'',proved:false};
const ratedProof=x=>x.book.some(a=>a.reliable&&a.verdict.includes('x'));
function deskView(x,trial){
 const d=unknowns[x.sample],k=x.channel,[sample,co,water]=d.comb,clue=specClue(x);
 const head=ls('sample','Unknown',x.sample,unknowns.map((r,i)=>[String(i),r.label]))+'<p>One pure liquid, two possible structures. Use <b>Supports</b> for a feature you can match, <b>Excludes</b> for a contradiction and <b>Uncertain</b> for a doubtful assignment. A clue may support both.</p>'+pickLab(x,'channel',channels);
 const media=k==='comb'?readings([['Sample · C, H, O only',sample+' g'],['CO₂',co+' g'],['H₂O',water+' g']])+'<p>Complete combustion and quantitative collection. Use C = 12, H = 1 and O = 16.</p>':k==='test'?'<h3>'+d.test[0]+'</h3><p>'+d.test[1]+'</p>':deskTrace(x);
 return head+media+(!clue?'<p>Choose a peak to trace it through both structures.</p>':'')+candidateRail(d,x,clue)+
 (clue?lb('Record this observation','jot','','primary'):'')+(x.which==='clue'?lnote(x):'')+
 '<div class="divider"><h3>Evidence notebook</h3>'+(x.book.length?table([['Observation','A','B','Check'],...x.book.map(e=>[specLabel(e.k,d,e.i),evidenceName(e.verdict[0]),evidenceName(e.verdict[1]),e.reliable?'Fits':'Reconsider'])],'Your observations')+lb('Undo last observation','undo','','small quiet'):'<p>Record the evidence you want to use. Conclusions are checked against these entries only.</p>')+
 wrap(labSelect(x,'final','On this evidence, keep…',[['both','Both candidates'],['a','A alone'],['b','B alone']]),lb('Check conclusion','reason'))+(x.which==='end'?lnote(x):'')+
 (x.proved?formula(d.formula)+'<p>'+d.finish+'</p>':'')+'</div><p class="caption">All spectra and results are simulations, with ideal resolution and no impurities. No exact assignments are implied beyond the supplied model. Each unknown keeps a separate notebook until you reset this tool.</p>'
}
function resetClue(x){Object.assign(x,{peak:'',va:'',vb:'',which:'',proved:false,final:''})}
function deskAct(x,k,v){
 const d=unknowns[x.sample];
 if(k==='peak'){resetClue(x);x.peak=v}
 if(k==='exchange'){resetClue(x);x.exchange=!x.exchange}
 if(k==='jot'){
  x.which='clue';const c=specClue(x);if(!x.va||!x.vb||!c)return sayLab(x,false,'Record a view for A and B. Use Uncertain for an ambiguous assignment.');
  const verdict=x.va+x.vb,precise=verdict===c[1];
  const tentative=(x.channel==='MS'&&x.peak==='0'||x.channel==='C'&&x.peak!=='all')&&!verdict.includes('x')&&(x.channel==='C'||verdict==='uu');
  const got=precise||tentative;
  x.book.push({k:x.channel,i:x.peak,verdict,reliable:got});x.proved=false;x.final='';
  const reason=got?(precise?'That reading fits. ':'A cautious interpretation is reasonable. This observation alone cannot rule out either candidate. '):verdict.includes('x')&&!c[1].includes('x')?'Keep both for now. This observation cannot make that exclusion. ':'Compare the two sites again. The model gives A · '+evidenceName(c[1][0])+' and B · '+evidenceName(c[1][1])+'. ';
  sayLab(x,got,reason+c[0])
 }
 if(k==='undo'){x.book.pop();x.proved=false;x.final='';x.which=''}
 if(k==='reason'){
  x.which='end';x.proved=false;
  if(!x.book.length||!x.final)return sayLab(x,false,'Record one observation and choose a conclusion first.');
  const decisive=ratedProof(x);
  if(!decisive){
   const open=x.final==='both';return sayLab(x,open,(open?'Both candidates remain possible. ':'That goes beyond the evidence. ')+(x.book.some(a=>!a.reliable)?'Revisit any entry marked Reconsider. ':'')+'Collect a distinguishing signal or a test that gives different outcomes. A shared feature cannot choose an isomer.')
  }
  if(x.final!==d.key)return sayLab(x,false,'One entry you checked already rules out '+(d.key==='a'?'B.':'A.')+' Match its labelled group to the signal again.');
  x.proved=true;sayLab(x,true,'That conclusion follows from the discriminating evidence in your notebook. '+(x.book.some(e=>!e.reliable)?'Review the entries still marked Reconsider. ':'')+'Now check every observed signal against the surviving structure.')
 }
}
lab('W17','Spectrum desk','S03',deskInit,(x,n)=>n%2?['What happens to a rapidly exchanging OH resonance after thorough D₂O exchange?',['It disappears from the ordinary ¹H spectrum','It becomes a triplet','Its area doubles'],'Deuterium is not detected at the proton frequency.']:
 ['A C₃H₆O molecule has a C=O absorption at 1720 cm⁻¹. Can you identify it from that band?',['Keep propanal and propanone','Propanone only','Propanal only'],'A single carbonyl absorption can fit both. Look for evidence that would exclude one.'],
 deskView,deskAct,(x,k)=>{
  if(k==='sample'){
   const past=x.past;past[x.lastCase]=x.book;
   const book=past[x.sample];past[x.sample]=[];
   Object.assign(x,structuredClone(deskInit),{sample:x.sample,lastCase:x.sample,past,book})
  }
  if(k==='channel')resetClue(x);
  if(['final','va','vb'].includes(k))x.proved=false
 });
function carbonDetail(x){
 const d=unknowns[0].C,X=v=>30+(35-v)*402/35;
 let s=txt(30,20,'Detail    δ 35–0 ppm',16,ink,'start',600)+line('M30 105H432',ink,1.5);
 for(const t of [0,5,10,15,20,25,30,35])s+=line('M'+X(t)+' 105v5',ink,1.2)+txt(X(t),130,t,15);
 for(let i=0;i<2;i++){
  const [v,h]=d[i],on=x.peak===String(i)||x.peak==='all',a=X(v);
  s+=line('M'+a+' 104v-'+h*67,on?copper:teal,3)+txt(a,30,v,16,on?copper:teal,'middle',650)+hit(a,69,19,peakName('C',d[i]),'lab','peak/'+i,on)
 }
 return liveSVG(462,142,'Enlargement of the same two signals at 21 and 14 ppm. The axis decreases from left to right.',s)
}
