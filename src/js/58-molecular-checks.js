// Keep the chirality drawing separate from the sign read at a polarimeter.
function mirrorPair(kind='ala'){
 const amino=kind==='ala',tail=kind==='ester';
 let s=line('M300 36V255','#819791',2,'stroke-dasharray="5 6"')+txt(300,24,'Mirror',16,teal,'middle',650);
 for(const [x,d] of [[145,1],[455,-1]]){
  s+=txt(x,147,'C',25,ink,'middle',650);
  s+=line('M'+(x-d*13)+' 130l'+(-d*56)+' -41M'+(x+d*13)+' 130l'+(d*50)+' -41',ink,2.5);
  s+=txt(x-d*73,84,amino?(d>0?'H₂N':'NH₂'):(d>0?'HO':'OH'),23,teal,d>0?'end':'start',650)+txt(x+d*64,84,tail?'R':d>0?'COOH':'HOOC',23,copper,d>0?'start':'end',650);
  // Wide at the group nearest the eye. The hatched wedge points away.
  s+='<path d="M'+(x+d*7)+' 154l'+(d*54)+' 47l'+(-d*17)+' 12Z" fill="'+ink+'"/>';
  for(let j=1;j<=8;j++){
   const a=x-d*(5+5.6*j),b=150+7.1*j;
   s+=line('M'+(a-d*j)+' '+(b-j*.63)+'L'+(a+d*j)+' '+(b+j*.63),ink,2.05)
  }
  s+=txt(x-d*62,237,'H',23)+txt(x+d*62,237,d>0?'CH₃':'H₃C',23)
 }
 return svg(600,268,'Two mirror images of '+(amino?'neutral alanine':tail?'a hydroxy ester':'2-hydroxypropanoic acid')+'. In both drawings the methyl group points towards you and H points away. The '+(amino?'amino':'hydroxyl')+' group and '+(tail?'R':'the carboxyl group')+' exchange sides.',s)
}
figures.mirrorAla=()=>[mirrorPair(),'Fig. N06b   Alanine in its neutral drawing convention. The solid wedge points towards you and the hatched wedge points away. The mirror images cannot be superimposed by turning one molecule. Wedge directions alone do not predict the sign of rotation.'];
function peptideLink(a,b,reveal=true,ionic=false){
 const y=106;
 const alpha=(v,x)=>{
  if(v==='Gly')return txt(x,114,'CH₂',22,ink,'middle',600);
  let letter=txt(x,114,'CH',22,ink,'middle',600)+line('M'+(x-8)+' 122V151',ink,2.2);
  if(v==='Val'){
   letter+=txt(x-1,176,'CH',21)+line('M'+(x-9)+' 184l-38 24M'+(x-7)+' 184l38 24',ink,2.2);
   return letter+txt(x-50,224,'H₃C',20,ink,'end')+txt(x+34,224,'CH₃',20,ink,'start')
  }
  return letter+txt(x-16,176,'CH₃',21,ink,'start')
 };
 let s=txt(12,28,a+'–'+b,18,teal,'start',650)+txt(62,114,ionic?'H₃N⁺':'H₂N',22,teal,'end',650);
 s+=line('M68 106H'+(a==='Gly'?94:100)+'M'+(a==='Gly'?150:145)+' 106H193M306 106H'+(b==='Gly'?340:346)+'M'+(b==='Gly'?396:391)+' 106H443M470 106H503',ink,2.4);
 s+=alpha(a,122)+alpha(b,368);
 for(const cx of [207,457])s+=txt(cx,114,'C',22,ink,'middle',600)+line('M'+(cx-3)+' 92V61M'+(cx+3)+' 92V61',ink,2.1)+txt(cx,51,'O',22,copper);
 s+=txt(292,114,'N',22,teal,'middle',650)+line('M292 92V61',ink,2.15)+txt(292,51,'H',22)+txt(510,114,ionic?'O⁻':'OH',22,copper,'start',650);
 s+=line('M221 '+y+'H278',reveal?copper:ink,reveal?4:2.4);
 if(reveal)s+=line('M223 119V126H276V119M250 126V144',copper,1.6)+txt(250,170,'Peptide bond',16,copper,'middle',650);
 return svg(560,[a,b].includes('Val')?245:199,(ionic?'Zwitterionic ':'Neutral ')+a+'–'+b+'. '+(ionic?polyDescribe({poly:'peptide',a,b}).product.replace('H₂N','H₃N⁺').replace('COOH','COO⁻'):polyDescribe({poly:'peptide',a,b}).product)+(reveal?'. The single bond from carbonyl C to the next N is the peptide bond.':''),s)
}
figures.neutralPair=()=>[peptideLink('Gly','Ala')+peptideLink('Ala','Gly'),'Fig. N06c   Read from the free amino end. Locate the CH₃ branch in each structure. The two peptides have the same formula and different sequences. Only the single C–N bond marked here joins the residues.'];
figures.additionPair=()=>[polymerArt('amide')+polymerArt('alcohol'),'Addition repeats. The upper chain carries CONH₂. The lower chain carries OH. The two chain bonds that cross each pair of brackets are essential.'];
figures.specEster=()=>{
 let s=txt(69,125,'H₃C',26,teal)+txt(199,125,'C',26)+txt(199,42,'O',26,copper)+txt(320,125,'O',26,copper)+txt(460,125,'CH₃',26,teal);
 s+=line('M103 116H182M195 97V55M203 97V55M216 116H301M340 116H425',ink,2.7);
 for(const [x,shift] of [[69,'δ 2.1'],[460,'δ 3.7']])s+=line('M'+x+' 139v26',teal,1.6,'stroke-dasharray="3 4"')+txt(x,191,shift,19,ink,'middle',600)+txt(x,217,'3H singlet',17);
 s+=txt(258,194,'Three carbon sites',17,ink,'middle',600);
 return [svg(531,237,'Methyl ethanoate. The 3H singlet at 2.1 ppm is the methyl beside C=O. The other methyl attached to oxygen gives the 3H singlet at 3.7 ppm.',s),'The two methyl groups have no neighbouring hydrogen on the adjacent atom. The group attached directly to oxygen gives the higher chemical shift.']
};
function proteinSection(r='R'){
 let s=txt(121,95,'N',22)+txt(121,32,'H',22)+txt(259,95,'CH',22)+txt(401,95,'C',22)+txt(401,32,'O',22,copper);
 s+=line('M30 87H105M121 70V42M137 87H235M283 87H384M398 70V42M404 70V42M417 87H496M251 104V140',ink,2.3);
 s+=txt(244,165,r,20,teal,'start')+line('M347 158H372',teal,1.2)+txt(425,164,'Side chain',16,teal,'middle',600);
 return svg(530,194,'A section of an amino acid chain, with an NH group, the carbon bearing '+r+' and the carbonyl group in the backbone.',s)
}
figures.condensationPair=()=>[polymerArt()+proteinSection(),'The upper drawing shows the nylon-6,6 repeat. Below it is a single residue in a polypeptide. Connect its carbonyl C to the N of the next residue. R may change from one residue to the next.'];
figures.sideAddition=()=>{
 const id='add'+ ++serial;
 let s=marker(id,teal)+ring(60,119,45)+ring(339,119,45);
 for(const dx of [0,279]){
  s+=line('M'+(99+dx)+' 96.5l37 -21.5',ink,2.4)+txt(144+dx,76,'CH',22,ink,'start')+txt(225+dx,76,'CH₂',22,ink,'start')
 }
 s+=line('M182 64H217M182 72H217M461 68H496',ink,2.4);
 for(const x of [431,512])s+=line('M'+x+' 86v41',ink,2.4)+txt(x,153,'Br',22,copper,'middle',650);
 s+=ar('M252 122h33',id,teal)+txt(268,109,'Br₂',17,teal)+txt(134,201,'Phenylethene',18)+txt(419,201,'Addition at the side chain',18);
 return [svg(567,224,'The benzene ring survives. In the side chain CH=CH₂ becomes CHBr–CH₂Br.',s),'Both Br atoms are now in the side chain. All five ring H atoms and all three side-chain H atoms remain. Stereochemistry is unspecified.']
};
figures.aminoChoice=()=>{
 let s='';
 for(let k=0;k<2;k++){
  const y=108+171*k;
  s+='<g transform="rotate(30 185 '+y+')">'+ring(185,y,57)+'</g>';
  s+=txt(78,y+8,'H₂N',22,teal,'end',600)+line('M86 '+y+'H128M242 '+y+'H307',ink,2.5);
  s+=txt(334,y+8,k?'C':'CH₂',22,ink,'middle',600)+line('M'+(k?349:363)+' '+y+'H408',ink,2.5);
  s+=txt(414,y+8,k?'NH₂':'NH₃⁺',22,k?teal:copper,'start',650);
  if(k)s+=line('M331 '+(y-17)+'v-35M337 '+(y-17)+'v-35',ink,2.3)+txt(334,y-62,'O',22,copper)+circ(417,y-18,2.5,ink)+circ(425,y-18,2.5,ink)
 }
 s+=txt(30,24,'The favoured monocation',17,ink,'start',600)+txt(30,200,'An amide side chain',17,ink,'start',600);
 return [svg(520,349,'Top, the amino group joined through CH₂ is protonated. In the lower neutral molecule the side-chain nitrogen is bonded to a carbonyl carbon.',s),'Look one bond to the left of the right-hand nitrogen. A saturated carbon separates it from the ring in the first compound. The carbonyl group in the second gives its lone pair a different route for delocalisation.']
};
function carbonylAt(x,y){
 return txt(x,y+8,'C',23,ink,'middle',600)+line('M'+(x-3)+' '+(y-16)+'v-36M'+(x+3)+' '+(y-16)+'v-36',ink,2.25)+txt(x,y-62,'O',23,copper,'middle',600)
}
figures.carbonylRivals=()=>{
 let s=txt(22,28,'Propanal',18,teal,'start',650)+txt(22,181,'Propanone',18,teal,'start',650);
 for(const y of [109,262])s+=carbonylAt(306,y)+line('M222 '+y+'H291M322 '+y+'H389',ink,2.5);
 s+=txt(52,117,'H₃C',23)+line('M80 109H157',ink,2.5)+txt(190,117,'CH₂',23)+txt(394,117,'H',23,copper,'start',700);
 s+=txt(189,270,'H₃C',23)+txt(394,270,'CH₃',23,ink,'start')+line('M22 148H469','#adbbb4',1.3);
 return [svg(490,308,'Propanal has an H on the carbonyl carbon. In propanone there are two methyl groups attached to the carbonyl carbon.',s),'Fig. S03   Start at the carbonyl carbon. Follow each of its two single bonds. Which structure can have two equivalent methyl groups?']
};
function signalMap(ketone){
 const names=ketone?['H₃C','CH₂','C','CH₂','CH₃']:['H₃C','CH₂','C','O','CH₃'];
 const keys=ketone?['A','B','C','B','A']:['A','B','C','','D'];
 const xs=[53,166,280,390,502],w=[26,28,16,ketone?28:16,26];
 let s=carbonylAt(xs[2],103);
 for(const [i,x] of xs.entries()){
  if(i!==2)s+=txt(x,111,names[i],22,i===3&&!ketone?copper:ink,'middle',600);
  if(i)s+=line('M'+(xs[i-1]+w[i-1])+' 103H'+(x-w[i]),ink,2.3);
  if(keys[i])s+=txt(x,152,keys[i],18,teal,'middle',700)
 }
 s+=line('M26 172H532','#a8bbb4',1.3);
 if(ketone)s+=txt(139,206,'A    6H triplet',18)+txt(410,206,'B    4H quartet',18);
 else s+=txt(89,205,'A    3H triplet',17)+txt(275,205,'B    2H quartet',17)+txt(461,205,'D    3H singlet',17);
 return svg(557,231,ketone?'Pentan-3-one. The two ethyl groups give equivalent pairs of methyl and methylene carbons.':'Methyl propanoate. Four distinct carbon environments. The methyl on oxygen supplies the 3H singlet.',s)
}
figures.methylPropanoate=()=>[signalMap(false),'The letters label carbon environments. D is bonded to oxygen. B is next to the carbonyl and has three neighbouring H on A. The carbonyl carbon C carries no H.'];
figures.pentanThree=()=>[signalMap(true),'Read the chain from either end. Each A has a neighbouring CH₂ and each B has a neighbouring CH₃. Carbon C is the third carbon environment and has no attached H.'];
function septetDetail(){
 let s=txt(16,24,'Septet   /   enlarged detail',17,ink,'start',650)+line('M47 154H477',ink,1.5);
 firstOrder.sept.forEach((height,j)=>{
  const x=70+64*j,y=154-height*5.1;
  s+=line('M'+x+' 154V'+y,copper,3)+txt(x,y-10,height,16,copper,'middle',600)
 });
 return svg(525,201,'A magnified septet. Seven lines with relative intensities one, six, fifteen, twenty, fifteen, six and one.',s+txt(262,187,'Relative line intensities',15))
}

figures.readAmide=()=>[svg(406,205,'Skeletal formula. The carbonyl carbon joins a chain of two carbons to the left and a nitrogen to the right. Nitrogen also has a single line downwards and a bent, two-segment branch on the right.',
 line('M54 92L114 126L174 92L222 119M170 94V45M178 94V45M234 141V192M246 119L294 92L354 126',ink,2.5)+txt(174,37,'O',24,copper)+txt(234,134,'N',24,teal)),
 'Count the unlabelled ends and corners. Check which ones you can reach from C=O without going through N.'];
figures.orthoTracer=()=>[azoArt(true,false,true),'The ¹⁵N is still bonded to the ring on the right. On the left, the methyl group sits next to OH and the new C–N bond is opposite OH.'];

figures.hydroxyAcidPair=()=>[mirrorPair('acid'),'Both drawings represent C₃H₆O₃. The wedge brings CH₃ towards you. Equal amounts of the two enantiomers give equal amounts of both combustion products.'];
figures.hydroxyEsterPair=()=>[mirrorPair('ester'),'R stands for –CH₂CH₂COOCH₃. The methyl group points forwards and H points back. The two configurations are expected in equal amounts under the conditions given.'];
