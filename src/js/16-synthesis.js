figures.massPattern=()=>[peakPlot('MS',[[15,.14],[29,.2],[43,1],[45,.12],[61,.15],[70,.06],[88,.17],[89,.0078]],100,'Simulated mass spectrum, base peak 43 with smaller peaks at 88 and 89.'),'Fig. S01   Illustrative electron-impact spectrum. The tallest stick is the base peak. The stick at 89 is very small. Compare it with the assigned molecular ion at 88.'];
figures.isoNmr=()=>[peakPlot('¹H',[[1.17,null,'d',6],[3.96,null,'sept',1],[2.52,null,'s',1]],5,'Simulated propan-2-ol. A 6H doublet, 1H septet and variable 1H OH signal.')+septetDetail(),'Fig. S02   Simulated first-order propan-2-ol spectrum with rapid OH exchange. The doublet integrates to 6H, septet to 1H and idealised OH singlet to 1H. Splittings enlarged. Below is a magnified view of the same septet. The numbers above the lines are relative intensities, not hydrogen counts.'];
function carbonMap(left='H₃C',right='H',r='CH₃',title='New carbon–carbon bond'){
 const id='cg'+ ++serial;
 let s=marker(id,teal)+txt(105,110,'C',24,copper,'middle',650)+txt(105,42,'O',23)+line('M101 88V53M109 88V53M91 116L68 139M119 116L142 139',ink,2.3)+txt(57,159,left,17)+txt(154,159,right,17);
 s+=txt(259,69,r+'MgBr',17,teal)+ar('M192 101H314',id)+txt(252,134,'then H₃O⁺',16);
 s+=txt(425,110,'C',24,copper,'middle',650)+txt(425,42,'OH',21)+line('M425 88V51M412 114L390 138M438 114L460 138',ink,2.3)+line('M442 100H477',teal,4)+txt(486,107,r,17,teal,'start',700)+txt(375,159,left,17)+txt(472,159,right,17);
 return svg(566,186,title+'. Carbonyl C retains '+left+' and '+right+' and gains '+r+'. Oxygen becomes OH on work-up.',s)
}
figures.grignard=()=>[carbonMap(),'Fig. S04   From ethanal to propan-2-ol. Copper-coloured C is the original carbonyl carbon. The green bond is new. Addition occurs in dry ether before aqueous work-up.'];
figures.selective=()=>[svg(535,237,'CH₃COCH₂COOCH₃ with a ketone on the left and an ester on the right.',txt(45,128,'H₃C',23)+txt(142,128,'C',23,teal)+txt(142,49,'O',23,teal)+txt(228,128,'CH₂',23)+txt(315,128,'C',23,copper)+txt(315,49,'O',23,copper)+txt(394,128,'O',23,copper)+txt(481,128,'CH₃',23)+line('M76 121H126M138 103V61M146 103V61M157 121H201M255 121H300M311 103V61M319 103V61M330 121H379M409 121H453',ink,2.4)+line('M36 161V173H180V161',teal)+line('M284 161V173H506V161',copper)+txt(108,205,'Ketone',17,teal)+txt(395,205,'Ester',17,copper)),'Fig. S05   Look beyond the C=O. One carbonyl carbon has two carbon neighbours. The other has a single bond to oxygen as well. The keto form is shown.'];
figures.sequence=()=>{
 const id='syn'+ ++serial;
 let s=marker(id,teal)+txt(265,31,'Two portions of CH₃CH₂Br',20)+ar('M191 50L110 97',id)+ar('M344 50L416 97',id)+txt(108,124,'CH₃CH₂OH',19)+txt(416,124,'CH₃CH₂CN',19)+ar('M416 139V180',id)+txt(416,209,'CH₃CH₂COOH',19)+ar('M108 144V207L214 263',id)+ar('M406 226L329 263',id)+txt(265,296,'CH₃CH₂COOCH₂CH₃',21,teal)+txt(108,85,'1',18,copper)+txt(421,83,'2',18,copper)+txt(445,164,'3',18,copper)+txt(268,247,'4',18,copper);
 return [svg(530,321,'Bromoethane branches to ethanol and propanenitrile. Hydrolysis gives propanoic acid. The acid and alcohol give ethyl propanoate.',s),'Fig. S06   A branched route. Supply a reagent for each numbered transformation. Identify which arrow adds a carbon atom.']
};
function funnelArt(top='Aqueous',bottom='Organic',dark=false){
 const id='sep'+ ++serial;
 let s=marker(id,teal)+'<path d="M119 105Q95 155 176 243H194Q274 155 251 105Z" fill="'+(dark?'#efd7b3':'#d4e9ec')+'"/><path d="M129 180L177 248H193L241 180Z" fill="'+(dark?'#d4e9ec':'#efd7b3')+'"/>';
 s+=line('M156 30H166V58Q46 126 176 245V307M214 30H204V58Q324 126 194 245V307',ink,2.7)+line('M160 265H210M160 272H210M169 22H201L197 44H173Z',ink,3)+line('M119 105H251M129 180H241','#4c7972',1.7);
 s+=line('M190 144H310M190 213H310M214 268H310M204 32H310',ink,1.3)+txt(326,38,'Stopper',17,ink,'start')+txt(326,150,top,17,teal,'start',650)+txt(326,218,bottom,17,copper,'start',650)+txt(326,273,'Tap',17,ink,'start');
 return svg(531,333,'Separating funnel with stopper, tap and immiscible layers. Top '+top+'. Bottom '+bottom+'.',s)
}
figures.separate=()=>[funnelArt('Less dense','More dense'),'Fig. S07a   Different layers in a separating funnel. Identify the liquids before opening the tap. In an ordinary draining step remove the stopper to admit air.'];
figures.aspirin=()=>[svg(552,263,'2-Hydroxybenzoic acid and aspirin. The phenolic OH adjacent to the acid has become OCOCH₃. COOH is retained.',aryl(116,144,55,{0:'COOH',1:'OH'})+txt(251,151,'→',27)+aryl(370,144,55,{0:'COOH',1:'OCOCH₃'})+txt(116,242,'2-Hydroxybenzoic acid',16)+txt(370,242,'Aspirin',16)),'Fig. S08   Follow the oxygen on the upper right of each ring. The free acid group remains at the top.'];
