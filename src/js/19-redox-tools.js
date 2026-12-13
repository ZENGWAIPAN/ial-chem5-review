// Extension calculations. E in volts, entropy per mole of reaction as written.
const Tref=298,Faraday=96485,gasR=8.314;
function entropyData(e,n,mult=1,reverse=false){
 const volts=reverse?-e:e,charge=n*mult,S=charge*Faraday*volts/Tref,ln=S/gasR,lg=ln/Math.LN10;
 let exponent=Math.floor(lg),mantissa=10**(lg-exponent);
 if(mantissa>=9.995){mantissa=1;exponent++}
 const K=!ln?'1':Math.abs(lg)>308?'log₁₀ K = '+tidy(lg,7):mantissa.toPrecision(3)+' × 10'+Chem.up(exponent);
 return {volts,charge,S,ln,K}
}
function entropyView(x,trial){
 const v=Chem.number(x.e),n=Number(x.n),m=+x.mult;
 const controls=wrap(li('e','Base E°cell / V',x.e,'data-live'),li('n','Base electrons n',x.n,'data-live'),lb('Apply values','apply','','primary'))+
 pickLab(x,'mult',[['1','As balanced'],['2','Double'],['3','Triple']])+pickLab(x,'direction',[['f','Forward'],['r','Reverse']]);
 const presets=wrap(lb('Zn / Cu','entropy','z'),lb('At zero','entropy','0'),lb('Small negative','entropy','n'),lb('Large K','entropy','b'));
 const message1='<h3>Which quantity scales?</h3><p>Choose a base reaction at 298 K, then alter its direction or multiply every coefficient. Test the sign before calculating.</p>';
 if(v.error||v.unit&&!/^V$/i.test(v.unit)||Math.abs(v.n)>9||!Number.isInteger(n)||n<1||n>999)return message1+controls+presets+message('Use a finite potential between −9 and +9 V and a whole electron count from 1 to 999. Zero volts is allowed.','bad');
 const d=entropyData(v.n,n,m,x.direction==='r');
 const key='sign',fixed=d.volts>0?'pos':d.volts===0?'zero':'neg',ok=x.sign===fixed;
 const summary=readings([['E°cell',(v.n&&Math.abs(v.n)<.000001?asSci(d.volts):signed(d.volts,Math.max(2,Math.min(6,(String(v.n).split('.')[1]||'').length))))+' V'],['Electrons per reaction',d.charge],['Temperature',Tref+' K']]);
 const pred='<h3>Predict the signs</h3>'+pickLab(x,key,[['pos','Both positive, K > 1'],['zero','Both zero, K = 1'],['neg','Both negative, K < 1']]);
 return message1+controls+presets+summary+'<p>For the displayed direction, what are the signs of ΔS°total and ln K?</p>'+pred+
 (!x.sign?'':message((ok?'The two signs agree with E°cell. ':'Both signs follow E°cell because n, F, R and T are positive. ')+(d.volts?'A change of direction inverts K.':'K = 1 does not require equal concentrations of all species.'),ok?'good':'bad'))+
 hideUntil(!!x.sign||!trial&&x.revealed,readings([['ΔS°total / J mol⁻¹ K⁻¹',tidy(d.S)],['ln K',tidy(d.ln)],['K or its logarithm',d.K]])+
 formula('ΔS°total = nFE°cell / T = '+d.charge+' × 96485 × ('+tidy(d.volts,7)+') / 298')+
 formula('ln K = ΔS°total / R       R = 8.314 J mol⁻¹ K⁻¹')+
 '<p>'+fmt('E°cell is a potential difference. Multiplying the equation by '+m+' multiplies n, ΔS°total and ln K by '+m+' and raises K to that power. Reversal changes the signs and takes the reciprocal of K.')+'</p><p class="caption">Extension · F = 96 485 C mol⁻¹. K is dimensionless. Beyond a base-ten exponent of ±308 the logarithm is more useful than a decimal expansion. Assumes a reversible cell at the locked temperature.</p>')+
 (!trial&&!x.sign?lb('Show the model','reveal'):'')
}
lab('W02','E°, entropy and K','R05',{e:'1.10',n:'2',direction:'f',mult:'1',sign:'',revealed:false},
 (x,n)=>n%2?['Reverse the reaction. What happens to K?',['It becomes 1/K','It becomes −K','It stays fixed'],'ln K changes sign. Exponentiation gives the reciprocal.']:['Double a balanced reaction without changing its direction. Which quantity stays fixed?',['E°cell','ln K','ΔS°total'],'The charge and total driving force scale together, so the energy per unit charge is unchanged.'],
 entropyView,(x,k,v)=>{if(k==='entropy'){[x.e,x.n]=({z:['1.10','2'],'0':['0','2'],n:['−0.03','2'],b:['3.2','20']})[v];x.direction='f';x.mult='1'}
 if(k!=='apply'){x.sign='';x.revealed=k==='reveal'}},(x,k)=>{if(k!=='sign'){x.sign='';x.revealed=false}});
function concentrationData(z,c){
 const a=gasR*Tref/(2*Faraday);
 return {zn:-.76+a*Math.log(z),cu:.34+a*Math.log(c),e:1.10+a*Math.log(c/z)}
}
function concGraph(zn,cu){
 let s=line('M42 16V209H504',ink,1.6)+txt(44,231,'10⁻⁴',15)+txt(269,231,'10⁻²',15)+txt(504,231,'1',15)+txt(268,256,'Concentration / mol dm⁻³  ·  log scale',15);
 for(const [n,t] of [[0,'0.00'],[-.06,'−0.06'],[-.12,'−0.12']]){const y=28-n*1400;s+=line('M42 '+y+'H504','#bdcdc7',1.2)+txt(39,y+5,t,13,ink,'end')}
 const id='c'+ ++serial;
 s+=line('M42 193.55L504 28',teal,2.4)+txt(90,60,'E − E° / V',16,ink,'start');
 const same=zn===cu;
 for(const [j,a] of [zn,cu].entries()){
  const x=504+115.5*Math.log10(a),y=28-Math.log(a)*gasR*Tref/(2*Faraday)*1400;
  s+=circ(x,y,j?5:8,j?copper:teal,'#fffefa',1);
  if(same&&j)continue;
  s+=txt(x+(x>330?-14:15),y+(j?22:-12),same?'Zn and Cu':j?'Cu':'Zn',15,j?copper:teal,x>330?'end':'start',650)
 }
 return svg(540,270,'Each reduction potential falls by the same amount for a given dilution factor. Zinc concentration '+zn+', copper '+cu+' mol dm⁻³.',s)
}
lab('W03','Concentration and potential','R05',{z:'0',c:'0',guess:'',variable:'c'},
 ()=>['Only Cu²⁺ is diluted in Zn | Zn²⁺ ‖ Cu²⁺ | Cu. What happens to Ecell?',['It falls','It rises','It stays at the standard value'],'The right-hand reduction becomes less favourable. The left potential stays fixed.'],
 (x,trial)=>{
 const z=10**+x.z,c=10**+x.c,d=concentrationData(z,c),right=x.variable==='c',v=right?'Cu²⁺':'Zn²⁺',ok=x.guess===(right?'fall':'rise');
 return '<h3>Hold the other beaker still</h3>'+formula('Zn(s) | Zn²⁺(aq) ‖ Cu²⁺(aq) | Cu(s)')+pickLab(x,'variable',[['c','Vary Cu²⁺'],['z','Vary Zn²⁺']])+
 '<p>Predict the effect on the cell voltage when you lower ['+v+'] with the other concentration fixed.</p>'+pickLab(x,'guess',[['fall','It falls'],['rise','It rises'],['same','No change']])+
 (x.guess?message((ok?'Correct direction. ':'Check which potential you subtract. ')+v+' + 2e⁻ ⇌ '+(right?'Cu':'Zn')+'. Dilution lowers this reduction potential. '+(right?'It is on the right, so Ecell falls.':'Subtracting a lower left potential makes Ecell rise.'),ok?'good':'bad'):'')+
 (trial&&!x.guess?'':slider(x.variable,'log₁₀ of numerical concentration of '+v+' in mol dm⁻³',x[x.variable],-4,0,.25)+
 wrap(lb('Dilute tenfold','dilute'),lb('Restore both to standard','standard'))+
 table([['Reduction','Concentration / mol dm⁻³','E / V','E° / V'],['Zn²⁺ to Zn',tidy(z),signed(d.zn,4),'−0.7600'],['Cu²⁺ to Cu',tidy(c),signed(d.cu,4),'+0.3400']])+
 '<output>'+readings([['Ecell',signed(d.e,4)+' V'],['E°cell','+1.1000 V'],['Change',signed(d.e-1.10,4)+' V']])+'</output>'+concGraph(z,c)+
 formula('Ecell = 1.10 V + (RT / 2F) ln([Cu²⁺] / [Zn²⁺])')+'<p class="caption">Nernst extension · 298 K. The graph shows changes in the individual reduction potentials. Concentration relative to 1 mol dm⁻³ approximates activity. This ideal model neglects ionic interactions, liquid-junction potentials and complex formation. Equal dilutions cancel in Ecell.</p>'+lnote(x))
 },(x,k)=>{if(k==='standard'){x.z=x.c='0'}if(k==='dilute'){const a=+x[x.variable];if(a<=-4)sayLab(x,false,'At the model limit of 10⁻⁴ mol dm⁻³. Zero concentration has no finite logarithm.');else{x[x.variable]=String(Math.max(-4,a-1));if(a< -3)sayLab(x,false,'Only a partial dilution is shown because the lower limit is 10⁻⁴ mol dm⁻³.')}}},(x,k)=>{if(k==='variable')x.guess=''});
// [highest, middle, lowest, upper couple E, lower couple E, electrons cancelled, oxidation, reduction, net, qualification]
const disCases={
 Cu:['Cu²⁺','Cu⁺','Cu',.15,.52,1,'Cu⁺ → Cu²⁺ + e⁻','Cu⁺ + e⁻ → Cu','2Cu⁺ → Cu²⁺ + Cu','Free aqueous Cu⁺. A solid iodide or a stabilising ligand changes the comparison.'],
 Fe:['Fe³⁺','Fe²⁺','Fe',.77,-.44,2,'2Fe²⁺ → 2Fe³⁺ + 2e⁻','Fe²⁺ + 2e⁻ → Fe','3Fe²⁺ → 2Fe³⁺ + Fe','Use two separate one-electron oxidations to supply the two-electron reduction.'],
 H:['O₂','H₂O₂','H₂O',.68,1.77,2,'H₂O₂ → O₂ + 2H⁺ + 2e⁻','H₂O₂ + 2H⁺ + 2e⁻ → 2H₂O','2H₂O₂ → O₂ + 2H₂O','Oxygen starts at −1. These are acidic couples. A favourable change can be slow.'],
 X:['X⁴⁺','X³⁺','X⁺',.45,.18,2,'2X³⁺ → 2X⁴⁺ + 2e⁻','X³⁺ + 2e⁻ → X⁺','3X³⁺ → 2X⁴⁺ + X⁺','Fictional data. An unequal electron count affects the ion coefficients, never the potentials.']
};
const reverseEq=eq=>eq.split(' → ').reverse().join(' → ');
function chainPlot(d){
 const id='disp'+ ++serial;
 return svg(548,145,'Reductions from '+d[0]+' to '+d[1]+' at '+signed(d[3])+' V, then to '+d[2]+' at '+signed(d[4])+' V.',marker(id,teal)+
 [0,1,2].map(i=>{const x=60+i*214;return circ(x,78,40,i===1?'#eddabf':'#d8eae6')+txt(x,86,d[i],21)}).join('')+
 [0,1].map(i=>ar('M'+(109+214*i)+' 78h116',id,teal,2.5)+txt(167+214*i,53,signed(d[i+3])+' V',18)).join(''))
}
const dispBlank={mid:'',gain:'',lose:'',electrons:'',cell:'',show:false};
lab('W04','Disproportionation','R06',{scheme:'Cu',reverse:'no',...dispBlank},
 ()=>['How many different reactant species supply and accept electrons in the disproportionation of Cu⁺?',['One species in two roles','Two different ions','A metal and its ion'],'Two separate Cu⁺ ions can transfer an electron between them.'],
 (x,trial)=>{
  const d=disCases[x.scheme],rev=x.reverse==='yes',a=d[0]+' / '+d[1],b=d[1]+' / '+d[2];
  const opts=[['a',a],['b',b]];
  const top=pickLab(x,'scheme',[['Cu','Copper'],['Fe','Iron'],['H','Peroxide in acid'],['X','An unfamiliar chain']])+chainPlot(d)+
   '<p>Both arrows are listed as reductions. Which species can be both reduced and oxidised?</p>'+pickLab(x,'mid',shuffle(d.slice(0,3).map((v,i)=>[String(i),v]),x.scheme));
  if(x.mid!=='1')return top+(x.mid?message('This particle appears at just one end. Find the species produced by one reduction and consumed in the next.','bad'):'');
  return top+pickLab(x,'reverse',[['no','Disproportionation'],['yes','Reverse the reaction']])+
   wrap(labSelect(x,'gain','Pair used as reduction',opts),labSelect(x,'lose','Pair used in reverse',opts))+
   wrap(li('electrons','Electrons cancelled in lowest ratio',x.electrons),li('cell','Signed E°cell / V',x.cell))+
   wrap(lb('Check direction and balance','verify','','primary'),!trial?lb('Show a worked balance','reveal'):'')+lnote(x)+
   (x.show?formula(rev?reverseEq(d[7]):d[6])+formula(rev?reverseEq(d[6]):d[7])+formula(rev?reverseEq(d[8]):d[8])+
    formula('E°cell = '+signed(d[rev?3:4])+' − ('+signed(d[rev?4:3])+') = '+signed((d[4]-d[3])*(rev?-1:1))+' V')+
    message(fmt(d[9]))+modelSource:'')
 },(x,k)=>{
  if(k==='reveal'){x.show=true;return}
  const d=disCases[x.scheme],rev=x.reverse==='yes',v=(rev?-1:1)*(d[4]-d[3]);
  const c=Chem.compare(x.cell,{n:v,unit:'V',implicit:true,tol:.0001});
  const why=!x.gain||!x.lose?'Choose both couples before checking the potential.':x.gain===x.lose?'The same pair twice cancels the whole reaction.':x.gain!==(rev?'a':'b')?'The reduction must consume '+d[rev?0:1]+' and produce '+d[rev?1:2]+'.':!Chem.compare(x.electrons,{n:d[5]}).ok?'Count the electrons needed for each change, then find the smallest common total.':!c.ok?(c.error||c.msg):'';
  x.show=!why;sayLab(x,!why,why||(v>0?'Positive. This direction is favoured under standard conditions.':'Negative. The opposite direction is favoured under standard conditions.'))
 },(x,k)=>{x.show=false;if(k==='scheme')Object.assign(x,dispBlank,{reverse:'no'});if(k==='reverse')Object.assign(x,dispBlank,{mid:'1'})});
const fuelPairs={
 acid:['2H₂ → 4H⁺ + 4e⁻','O₂ + 4H⁺ + 4e⁻ → 2H₂O','H⁺','right','Four protons produced at the hydrogen electrode are consumed at the oxygen electrode.'],
 alkali:['2H₂ + 4OH⁻ → 4H₂O + 4e⁻','O₂ + 2H₂O + 4e⁻ → 4OH⁻','OH⁻','left','Four hydroxides enter from the oxygen electrode. Cancel them and two of the four waters formed at the hydrogen electrode.']
};
const fuelBlank={ox:'',red:'',ion:'',way:'',answer:false};
lab('W05','Hydrogen fuel cell','R07',{medium:'acid',...fuelBlank},
 ()=>['In an alkaline hydrogen–oxygen cell, which particle travels from the oxygen side to the hydrogen side through the electrolyte?',['OH⁻','H⁺','e⁻'],'Oxygen reduction produces OH⁻. Electrons travel through the load in the other direction.'],
 (x,trial)=>{
  const alk=x.medium==='alkali',d=fuelPairs[x.medium];
  return pickLab(x,'medium',[['acid','Acidic'],['alkali','Alkaline']])+
  (trial&&!x.answer?'<p>H₂ is supplied on the left. O₂ is supplied on the right. Draw the external circuit before writing the two half-equations.</p>':fuelArt(alk))+
  wrap(labSelect(x,'ion','Electrolyte carrier in this model',['H⁺','OH⁻','e⁻']),labSelect(x,'way','Carrier direction',[['right','H₂ side to O₂ side'],['left','O₂ side to H₂ side']]))+
  lt('ox','Hydrogen electrode · oxidation',x.ox)+lt('red','Oxygen electrode · reduction',x.red)+
  '<p class="caption">Use H2, H+, OH-, e- and -> or use chemical symbols. Whole-number multiples are accepted. For a different representation keep your draft and compare by hand.</p>'+
  wrap(lb('Check both electrodes','verify','','primary'),lb('Compare with the model','show'))+lnote(x)+
  (x.answer?formula(d[0])+formula(d[1])+message(fmt(d[4]))+formula('2H₂ + O₂ → 2H₂O')+'<p>The equations are scaled to four electrons for cancellation. The net change and electron count match in both media.</p>':'')
 },(x,k,v,trial)=>{
  const d=fuelPairs[x.medium];
  if(k==='show'){if(trial&&!x.ox.trim()&&!x.red.trim())return sayLab(x,false,'Try one electrode equation first, or use Explore.');x.answer=true;return}
  if(!x.ion||!x.way)return sayLab(x,false,'Select an ion and give its direction through the electrolyte.');
  if(x.ion==='e⁻')return sayLab(x,false,'Electrons leave the hydrogen side through the external circuit. Choose an ion for the electrolyte.');
  if(x.ion!==d[2])return sayLab(x,false,'Check the medium. The carrier must be available in this electrolyte.');
  if(x.way!==d[3])return sayLab(x,false,'The carrier is right. Follow it from the electrode where it is formed to the one where it is consumed.');
  for(const [i,k] of ['ox','red'].entries()){
   const heading=i?'Oxygen electrode · ':'Hydrogen electrode · ',ans=x[k],plain=Chem.down(ans).replace(/\s/g,'');
   if(!ans.trim())return sayLab(x,false,heading+'enter a half-equation.');
   if((x.medium==='acid'&&/OH\^?-/.test(plain))||(x.medium==='alkali'&&/H\^?\+/.test(plain)))return sayLab(x,false,heading+'this ion belongs to the other medium. Balance using '+d[2]+' and H₂O.');
   const c=labEq(ans,d[i]);if(!c.ok)return sayLab(x,false,heading+c.msg)
  }
  x.answer=true;sayLab(x,true,'Both electrodes and the charge path agree. Now cancel equal amounts only.')
 },(x,k)=>{if(k==='medium')Object.assign(x,fuelBlank);x.answer=false});
