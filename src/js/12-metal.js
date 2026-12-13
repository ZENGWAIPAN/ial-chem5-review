function orbitBoxes(d,s,ion=''){
 let z=txt(224,33,'3d',19)+txt(477,33,'4s',19);
 for(let i=0;i<6;i++){
  let x=i===5?477:82+71*i;
  const v=i===5?s:(d>i?1:0)+(d>5+i?1:0);
  z+='<rect x="'+(x-30)+'" y="50" width="60" height="58" fill="#e7efea" stroke="#54716f"/>'+txt(x,90,['','↑','↑↓'][v],30,teal);
 }
 z+=txt(275,147,ion+'   [Ar] 3d'+Chem.up(d)+' 4s'+Chem.up(s),21);
 return svg(550,170,ion+' with '+d+' electrons in 3d and '+s+' in 4s. Equal-energy orbital model.',z)
}
figures.orbital=()=>[orbitBoxes(9,0,'Cu²⁺'),'Fig. M01   One box per orbital. These boxes count electrons before considering any splitting due to ligands.'];
figures.donor=()=>{
 let id='pair'+ ++serial,s=marker(id,teal);
 for(let i=0;i<2;i++){
  let x=i?384:136;
  s+=txt(x,101,'N',24,ink,'middle',650)+txt(x+(i?30:-30),101,'H₂',20)+circ(x-4,118,3,copper)+circ(x+4,118,3,copper)+ar('M'+x+' 126Q'+x+' 185 '+(i?290:230)+' 200',id,teal,2.5)
 }
 s+=txt(195,55,'CH₂',20)+txt(325,55,'CH₂',20)+line('M148 82L173 59M219 48H300M348 59L373 82',ink,2.3)+circ(260,204,23,'#dae9e3',teal,2)+txt(260,210,'M',18);
 return [svg(520,255,'Each N atom in 1,2-diaminoethane supplies a lone pair to the same metal.',s),'Fig. M02   One en ligand and two metal–nitrogen bonds. Each arrow begins at a different nitrogen lone pair.']
};
figures.oxalate=()=>{
 const id='oxa'+ ++serial;return [svg(430,242,'Ethanedioate uses both negatively charged oxygens to coordinate to M.',marker(id,teal)+txt(160,64,'C',22)+txt(270,64,'C',22)+line('M175 57H255M150 43L120 21M143 50L113 28M280 43L310 21M287 50L317 28M151 75L132 113M279 75L298 113')+txt(101,23,'O',20)+txt(329,23,'O',20)+txt(124,135,'O⁻',22)+txt(306,135,'O⁻',22)+ar('M137 148L195 185',id)+ar('M293 148L235 185',id)+txt(215,201,'M',24)),'Two O donors, one at each end. Other ligands are omitted.']
};
function wedge(x,y,u,v,hash=false){
 const d=Math.hypot(v-y,u-x),dx=7*(v-y)/d,dy=7*(x-u)/d;
 if(!hash)return '<path d="M'+x+' '+y+'L'+(u+dx)+' '+(v+dy)+'L'+(u-dx)+' '+(v-dy)+'Z" fill="'+ink+'"/>';
 let s='';
 for(let i=1;i<=8;i++){const f=i/8,a=x+(u-x)*f,b=y+(v-y)*f;s+=line('M'+(a-dx*f)+' '+(b-dy*f)+'L'+(a+dx*f)+' '+(b+dy*f),ink,1.5)}
 return s
}
function complexArt(metal,ligands,shape,charge='',rotation=0){
 const vectors={oct:[[57,0],[-57,0],[0,-57],[0,57],[44,43],[-44,-43]],sq:[[0,-58],[58,0],[0,58],[-58,0]],tet:[[-44,-43],[44,-43],[-49,34],[30,51]]};
 const tilt=rotation*Math.PI/2;
 let body='';
 vectors[shape].forEach(([x,y],i)=>{
  const a=x*Math.cos(tilt)-y*Math.sin(tilt),b=x*Math.sin(tilt)+y*Math.cos(tilt);
  const x1=135+a,y1=115+b;
  body+=shape!=='sq'&&i>=vectors[shape].length-2?wedge(135,115,x1,y1,i===vectors[shape].length-1):line('M135 115L'+x1+' '+y1,ink,2.4);
  const ligand=ligands[i]||'L',lab=a< -18?({'NH₃':'H₃N','H₂O':'H₂O','OH':'HO'}[ligand]||ligand):({'H₂O':'OH₂'}[ligand]||ligand);
  body+=txt(135+a*1.42,121+b*1.38,lab,18,ligand==='Cl'?copper:teal,'middle',650)
 });
 body+=circ(135,115,17,'#f9f8f3')+txt(135,121,metal,19,ink,'middle',700);
 if(charge)body+=line('M24 15H14V218H24M242 15H252V218H242',ink,2)+txt(256,18,charge,17,ink,'start');
 return svg(285,235,metal+' · '+({tet:'tetrahedral',sq:'square planar',oct:'octahedral'})[shape]+' · '+ligands.join(', ')+' '+charge,body)
}
figures.geometry=()=>['<div class="twosvg">'+complexArt('Ni',Array(6).fill('H₂O'),'oct','2+')+complexArt('Cu',Array(4).fill('Cl'),'tet','2−')+complexArt('Pt',['Cl','Cl','NH₃','NH₃'],'sq')+complexArt('Pt',['Cl','NH₃','Cl','NH₃'],'sq')+'</div>','Fig. M03   Top row, octahedral and tetrahedral. A solid wedge points forwards, a hashed bond backwards. Bottom row, cisplatin and the trans isomer.'];
function gapArt(wave=600,d=1){
 let id='gap'+ ++serial,gap=123*500/wave;
 let s=marker(id,copper)+txt(125,25,'Free-ion model',16)+txt(391,25,'Octahedral field',16);
 for(let j=0;j<5;j++)s+=line('M'+(26+j*41)+' 144h30',ink,2.5);
 for(let j=0;j<3;j++)s+=line('M'+(301+j*53)+' 224h42',ink,2.6);
 for(let j=0;j<2;j++)s+=line('M'+(328+j*53)+' '+(224-gap)+'h42',ink,2.6);
 s+=line('M235 144L310 224M235 144L324 '+(224-gap),'#8c9d95',1.6,'stroke-dasharray="4 5"');
 if(d>0&&d<10)s+=txt(319,214,'↑',25,teal)+ar('M346 213V'+(235-gap),id,copper,2.5)+txt(365,226-gap/2,'ΔE',18,copper,'start');
 s+=txt(258,265,'Higher energy ↑',16);
 return svg(520,280,'Five equal d levels split into three lower and two higher levels. '+(d>0&&d<10?'An example transition absorbs light.':'No ordinary d–d excitation.'),s)
}
figures.colour=()=>[gapArt(),'Fig. M04   A single example electron in an octahedral field. The upward arrow between levels represents absorption.'];
figures.chelate=()=>{
 const z=complexArt('Fe',['N','N','N','N','O₂','N'],'oct');
 return [z,'Fig. M05   A simplified oxygenated Fe(II) site. The four in-plane N donors belong to one polydentate ligand. The rear N belongs to the protein and the forward site holds oxygen.']
};
function stateRow(rows){
 const w=150*rows.length;return svg(w,256,rows.map(row=>row.join(' ')).join('. '),rows.map(([label,hue,lower],i)=>tube(75+150*i,10,hue)+txt(75+150*i,218,label,20,ink,'middle',650)+txt(75+150*i,244,lower||hue,17)).join(''))
}
figures.vanadium=()=>[stateRow([['VO₂⁺','yellow'],['VO²⁺','blue'],['V³⁺','green'],['V²⁺','violet']]),'Fig. M06   The predominant acidic species at +5, +4, +3 and +2. A real sample can contain a mixture.'];
figures.chromium=()=>[stateRow([['Cr₂O₇²⁻','orange'],['CrO₄²⁻','yellow'],['Cr³⁺','green'],['Cr²⁺','blue']]),'Fig. M07   The first two contain Cr(VI). Green and blue represent typical observations during reduction in acid.'];
figures.ligands=()=>['<div class="twosvg">'+complexArt('Co',Array(6).fill('H₂O'),'oct','2+')+complexArt('Co',Array(4).fill('Cl'),'tet','2−')+'</div>','Fig. M09   Pink aqueous cobalt(II) and blue chlorido complex. Oxygen or chlorine binds directly to the metal.'];
figures.rate=()=>[svg(540,280,'Reactant concentration falls slowly at first without initial Mn²⁺, then faster and finally more slowly. Added catalyst shortens the delay.',line('M56 30V235H510')+txt(55,18,'[MnO₄⁻]',16,ink,'start')+txt(462,263,'Time',17)+line('M57 57C200 57 223 82 282 156S412 216 498 216',copper,3)+line('M57 57C106 182 203 216 498 216',teal,3,'stroke-dasharray="8 5"')+txt(350,73,'No added Mn²⁺',16,copper)+txt(137,213,'Seeded',16,teal)),'Fig. M10   Illustrative concentration curves at the same temperature. The dashed trace starts with Mn²⁺ already present. Compare slopes at the start.'];
