// Independent teaching sketches. The numbers and structures below are discussed after a student submission.
function twoPolyamide(m=5){
 const inner=m===2?'(CH₂)₂':m===3?'(CH₂)₃':'(CH₂)₅';
 let s='';
 for(const x of [26,287]){
  s+=line('M'+(x-18)+' 105h25M'+(x+48)+' 105h34M'+(x+155)+' 105h31M'+(x+197)+' 88V57M'+(x+204)+' 88V57M'+(x+216)+' 105h27',ink,2.5)+txt(x+28,112,'NH',20,teal)+txt(x+118,112,inner,21,ink)+txt(x+200,112,'C',21)+txt(x+200,47,'O',21,copper)
 }
 s+=line('M242 121V133H320V121',copper,2.2)+txt(281,161,'Peptide-type link',17,copper);
 return svg(547,177,'Two repeat units joined through a backbone amide bond, with '+m+' CH₂ groups per repeat. Both extension bonds are drawn.',s)
}
figures.nylonSix=()=>[twoPolyamide(),'One ring opens to supply –NH–(CH₂)₅–CO–. Count the carbonyl carbon once in each unit.'];
figures.polyFour=()=>[twoPolyamide(3),'Two identical –NH–(CH₂)₃–CO– units, with bonds extending beyond the segment.'];
figures.procaine=()=>{
 const s=txt(253,88,'H₂N–C₆H₄–C(=O)–O–CH₂–CH₂–N(C₂H₅)₂',22)+line('M73 60V42H116M379 106V130H314',copper,2)+txt(124,47,'Directly on the ring',17,copper,'start')+txt(305,136,'Saturated carbon neighbours',17,copper,'end');
 return [svg(510,162,'The amino nitrogen is attached directly to an aromatic ring. The tertiary nitrogen is bonded to three saturated carbon atoms.',s),'Trace the two different nitrogen environments in this condensed summary. The two ring groups are para to one another.']
};
function threeStages(e,g,sub=false,leaving='H'){
 let parts=[];
 for(let j=0;j<3;j++){
  const id='sub'+ ++serial;
  let s=marker(id,copper),y=157,r=54;
  s+=j===1?interrupted(147,y,r,g,'ok','+',leaving):j===2?aryl(147,y,r,{0:g},[],.72,19):ring(147,y,r);
  if(sub)s+=line('M100.2 130L73 114M193.8 130L221 114',ink,2.3)+txt(67,114,'H₃C',17,ink,'end')+txt(226,114,'CH₃',17,ink,'start');
  if(j===0)s+=txt(161,46,e,21,teal,'start',650)+ar('M141 126C88 83 146 75 '+(e.startsWith('⁺')?176:165)+' 52',id,copper,2.6);
  if(j===1)s+=ar('M134 87C81 63 102 115 136 126',id,copper,2.6);
  if(j===2)s+=txt(247,181,'+ '+leaving+'⁺',19);
  s+=txt(147,246,['1   Attack','2   Return of the pair','3   Substitution'][j],17);
  parts.push(svg(296,262,(sub?'The two methyl groups flank the attacked carbon. ':'')+['The first curly arrow runs from the ring to '+e,leaving+' and '+g+' share the top carbon. A C–'+leaving+' bond arrow points into the ring. The positive charge is inside the arc.',g+' replaces '+leaving+'. The π system is restored.'][j],s))
 }
 return '<div class="mechrows">'+parts.join('')+'</div>'
}
figures.dimethyl=()=>[threeStages('NO₂⁺','NO₂',true),'Orient the reacting carbon at the top. The methyl groups stay on either side throughout. NO₂ is attached through N.'];
figures.methylation=()=>[threeStages('CH₃⁺','CH₃'),'The electrophile is written in the formal exam representation. Only the ring portion of the mechanism is needed here.'];
figures.deuteratedRing=()=>[threeStages('NO₂⁺','NO₂',false,'D'),'Every unlabelled hydrogen site in these skeletal rings carries D. Five D atoms are implicit in the product. The sixth leaves as D⁺.'];
figures.methylAzo=()=>[azoArt(false,true),'Undo the cleavage by joining the two nitrogen atoms. The carbon bonds to nitrogen stay in place. Each substituent is opposite its ring’s nitrogen attachment.'];
figures.ethylation=()=>[threeStages('⁺CH₂CH₃','CH₂CH₃'),'In this formal representation the ethyl ion is drawn with the electron-deficient carbon on the left. The ring forms a bond to this CH₂ carbon.'];
figures.ethylErrors=()=>{
 const id='badEthyl'+ ++serial;
 let s=marker(id,copper)+ring(114,161,55)+txt(125,49,'CH₃–CH₂⁺',22,teal,'start',650)+ar('M108 129C54 85 111 74 134 55',id,copper,2.6);
 s+=txt(252,168,'→',24)+interrupted(363,161,55,'CH₂CH₃','full');
 s+=txt(114,252,'1   Attack',18)+txt(363,252,'2   Intermediate',18);
 return [svg(510,275,'Proposed attack arrow from the ring to CH₃ of CH₃–CH₂⁺. A circle and a positive charge appear in the intermediate, with H and CH₂CH₃ at the top carbon.',s),'A student’s proposal, drawn using the formal ethyl cation.']
};
figures.dichloro=()=>{
 let b='';
 for(const [x,indices,title] of [[116,[0,1],'Across a double bond'],[364,[1,2],'Across a single bond']]){
  b+=ring(x,124,57,'local')+txt(x,221,title,17);
  for(const j of indices){const [u,v]=ringPts(x,124,57)[j];b+=line('M'+u+' '+v+'l'+(u-x)*.53+' '+(v-124)*.53,ink,2)+txt(x+(u-x)*1.78,124+(v-124)*1.78+6,'Cl',19,teal)}
 }
 return [svg(491,237,'Two different arrangements predicted by the fixed localised model, with adjacent chlorines either side of a double bond or a single bond.',b)+orbitalPic(),'Upper drawings are predictions of a fixed model. Real adjacent sites are equivalent. Below, six carbon p orbitals overlap side by side above and below the C–C σ framework.']
};
figures.nitration=()=>[threeStages('NO₂⁺','NO₂'),'The new bond goes to nitrogen. The H remains until the C–H pair is returned to the ring.'];
figures.esterSet=()=>[table([['Structure expressed in groups','¹³C signals','CH₃ doublet?','Chiral?'],['P   CH₃CH₂CH₂COOCH₂CH₃','6','No','No'],['Q   CH₃CH₂CH(CH₃)COOCH₃','6','Yes','Yes'],['R   (CH₃)₂CHCH₂COOCH₃','5','Yes','No'],['S   CH₃CH₂COOCH(CH₃)₂','5','Yes','No']],'Compare the four ester environments'),'Trace the CH(CH₃)₂ fragment in R and S. Equivalent methyl groups share a carbon environment in an ordinary achiral solvent.'];
function gingerRow(chain,label){
 let s=aryl(92,65,39,{1:chain,3:'OCH₃',4:'HO'},[],.52,19);
 s+=txt(205,100,label,17,copper,'start');
 return svg(467,157,'4-Hydroxy-3-methoxyphenyl group bearing '+chain+'. '+label,s)
}
figures.zingerone=()=>[[['CH=CH–CHO','1   Unsaturated aldehyde'],['CH=CH–CH(OH)–CH₃','2   Secondary alcohol'],['CH₂–CH₂–CH(OH)–CH₃','3   Saturated side chain'],['CH₂–CH₂–CO–CH₃','4   Zingerone']].reduce((s,[c,t])=>s+gingerRow(c,t),''),'The OH opposite the side chain is phenolic. Each intermediate contains that group and the neighbouring methoxy group. The carbon added at the second arrow is the terminal methyl carbon.'];
figures.chlorideRatio=()=>[table([['Complex cation','Bound Cl','Free Cl⁻ per Cr','Relative AgCl mass'],['[Cr(H₂O)₆]³⁺','0','3','3'],['[Cr(H₂O)₅Cl]²⁺','1','2','2'],['[Cr(H₂O)₄Cl₂]⁺','2','1','1']],'Chloride count per chromium'),'Matched amounts of freshly prepared salt. Treat the coordinated chloride as remaining bound during the test.'];
figures.reinecke=()=>[complexArt('Cr',['NCS','SCN','NH₃','NH₃','NCS','SCN'],'oct','−'),'The NH₃ ligands are opposite. Thiocyanate is shown N-bound with the N end nearest chromium. The solid wedge comes forwards and the hashed wedge recedes. NH₄⁺ and H₂O are outside this anion.'];
figures.ammineTrans=()=>[complexArt('Co',['Cl','Cl','NH₃','NH₃','NH₃','NH₃'],'oct','+'),'The two Cl ligands lie on opposite sites. Rotate the entire octahedron without moving individual ligands.'];
figures.aspGln=()=>{
 const s=txt(66,105,'H₂N',22)+txt(138,105,'CH',22)+txt(224,105,'C(=O)',22)+txt(309,105,'NH',22)+txt(375,105,'CH',22)+txt(465,105,'COOH',22)+line('M91 97H115M161 97H188M260 97H285M332 97H352M398 97H423M131 81V49M368 114V151',ink,2)+txt(124,37,'CH₂COOH',20,teal,'start')+txt(361,174,'CH₂CH₂CONH₂',20,teal,'start')+line('M192 119V130H330V119',copper,2.5);
 return [svg(521,206,'Asp–Gln with the two α-carbons on the backbone. The Asp side chain is CH₂COOH and the glutamine side chain is CH₂CH₂CONH₂.',s),'Read from the amino end. The bracket below the main chain marks the amide link between residues. The side chains remain intact.']
};

figures.pairedChlorine=()=>{
 let s=line('M49 25V219H538',ink,2)+txt(49,18,'Relative weight',14,ink,'start');
 for(let i=0;i<6;i++){
  const x=91+i*81,w=[9,.6,6,.4,1,.067][i],c=i%2?copper:teal;
  s+=line('M'+x+' 217v'+(-18*w),c,5)+txt(x,241,162+i,15)+txt(x,203-18*w,i%2?'¹³C':w,16,c,'middle',650)
 }
 return [svg(564,278,'Calculated two-chlorine isotope pattern. Peaks 162, 164 and 166 have relative weights nine, six and one. Smaller carbon-13 peaks are each one higher.',s+txt(295,268,'m/z',16)),'Calculated pattern for six carbons and two chlorine atoms. The small sticks approximate single ¹³C substitutions. Other minor contributions have been omitted.']
};

figures.polyOHthree=()=>{
 let s='';
 for(let i=0;i<6;i++){
  const x=64+i*76,y=i%2;
  s+=txt(x,106,'C',22)+line('M'+(x-10)+' 98h-56M'+x+' 85V50M'+x+' 111v35',ink,2)+txt(x,166,'H',19)+txt(x,39,y?'O':'H',20,y?teal:ink);
  if(y)s+=line('M'+(x+11)+' 32h20',teal,2)+txt(x+43,39,'H',19,teal);
 }
 s+=line('M454 98h56',ink,2);
 return [svg(536,188,'Three connected CH₂–CH(OH) units with an extension bond at each end.',s),'All three hydroxyl groups are shown in teal. Each end of this segment has a bond to the rest of the chain.']
};
function displayedEsters(vinyl){
 const atom=(x,y,c='C')=>txt(x,y+7,c,22,c==='O'?teal:ink,'middle',550);
 const p=vinyl?327:244;
 const s=atom(102,114)+atom(181,114)+atom(244,114,vinyl?'O':'C')+atom(327,114,vinyl?'C':'O')+atom(400,114)+atom(p,36,'O')+
  [[48,70],[48,158],[181,183],[400,47],[400,181],[471,114]].map(([x,y])=>atom(x,y,'H')).join('')+
  line('M58 78L93 106M58 150L93 122M114 110H169M114 118H169M181 127V168M193 114H232M256 114H315M339 114H388M400 101V62M400 127V166M412 114H458M'+(p-4)+' 101V51M'+(p+4)+' 101V51',ink,2.3);
 return svg(516,213,vinyl?'Displayed ethenyl ethanoate. The vinyl carbon bonds to the single-bonded oxygen.':'Displayed methyl propenoate. The vinyl carbon bonds to the carbonyl carbon.',s)
}
figures.vinylEthanoate=()=>[displayedEsters(true),'Ethenyl ethanoate. Check the bond between the alkene and the oxygen that will stay with the polymer.'];
figures.methylPropenoate=()=>[displayedEsters(false),'Methyl propenoate. The methyl carbon bonds to the single-bonded oxygen.'];

figures.twoSixSets=()=>{
 function map(ether){
  const pts=Array.from({length:6},(_,i)=>[108+66*Math.cos(i*Math.PI/3),111+66*Math.sin(i*Math.PI/3)]);
  let s=line('M'+pts.map(p=>p.join(' ')).join('L')+'Z',ink,2.5)+circ(108,111,36,'none',ink,2.3)+line(ether?'M174 111H221M249 111H297':'M174 111H297',ink,2.3);
  pts.forEach(([a,b],i)=>s+=circ(a,b,13,'#e1f1ea',teal,1)+txt(a,b+5,[1,2,3,4,3,2][i],16,teal,'middle',650));
  s+=txt(310,118,'C',22)+txt(325,137,'5',16,copper,'middle',700)+line('M310 96V60M310 126V162M324 111H385',ink,2.3)+txt(394,118,ether?'H':'OH',20,ink,'start');
  if(ether)s+=txt(235,118,'O',22,teal);
  for(const y of [48,186])s+=txt(303,y,'CH₃',20,ink,'start')+txt(353,y,'6',16,copper,'middle',700);
  return svg(484,224,ether?'Phenyl isopropyl ether, labels 1 to 4 on the ring, label 5 at CH, both methyl groups labelled 6.':'Tertiary alcohol, four ring environments, the carbon carrying OH labelled 5, both methyl groups 6.',s)
 }
 return [map(false)+map(true),'In each structure the numbers inside circles label ring carbons. Every ring vertex has a label. The two carbon environments outside each ring are labelled 5 and 6.']
};
figures.gasAuto=()=>[svg(540,272,'Gas volume rises slowly then quickly in A. B rises rapidly from the start. Both level off at the same volume.',line('M68 28V218H507',ink,2)+txt(68,19,'Gas volume / cm³',16,ink,'start')+txt(430,253,'Time / s',16)+line('M68 218C192 214 214 178 248 121S308 53 480 53',teal,4)+line('M68 218C104 86 155 53 465 53',copper,3.8,'stroke-dasharray="7 6"')+txt(221,202,'A',18,teal)+txt(114,98,'B',18,copper)),'Qualitative cumulative volumes. B has catalyst from the start. Both runs consume the same amount of limiting reagent.'];

figures.lastStandard=()=>{
 const x=c=>63+4.3*c,y=c=>258-2.26*c;
 let s=line('M63 22V258H511',ink,2)+txt(63,16,'Absorbance',15,ink,'start')+txt(280,312,'Content / mg kg⁻¹',16);
 for(const c of [0,25,50,75,100])s+=line('M'+x(c)+' 258v7',ink,1.4)+txt(x(c),282,c,15);
 for(const c of [0,1,1.75,2])s+=line('M56 '+y(c*42.5)+'h7',ink,1.4)+txt(49,y(c*42.5)+5,c,14,ink,'end');
 s+=line('M63 258L'+x(75)+' '+y(75),teal,3.2)+line('M'+x(75)+' '+y(75)+'L'+x(100)+' '+y(100),copper,3,'stroke-dasharray="7 5"');
 s+=line('M63 '+y(85)+'H'+x(85)+'V258',copper,1.5,'stroke-dasharray="4 4"')+circ(x(75),y(75),6,teal)+circ(x(85),y(85),6,'white',copper,2);
 s+=txt(x(75)-9,y(75)-5,'Last standard',15,teal,'end')+txt(x(85)+10,125,'85',18,copper,'start')+txt(x(85)+10,145,'estimate',14,copper,'start');
 return [svg(542,330,'Concept sketch. The solid trend ends at the last measured standard of 75. Extending the trend to absorbance 2 estimates 85.',s),'Reasoning sketch using rounded coordinates. Only the upper measured limit is marked. The dashed extension is a prediction.']
};
