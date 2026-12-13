// The same observation records drive the reference, the drawing and the two-reagent bench.
const ions={
 Cr:['Cr³⁺','green','green','dark green','green','green','Some solid can persist in ammonia. Check the stated conditions.'],
 Mn:['Mn²⁺','pale pink','pale brown',null,'off-white',null,'The solid darkens to brown in air.'],
 Fe:['Fe²⁺','pale green','green',null,'green',null,'The solid turns brown in air.'],
 Fe3:['Fe³⁺','yellow-brown','red-brown',null,'red-brown',null,''],
 Co:['Co²⁺','pink','blue',null,'blue','brown','In NaOH the blue solid can turn pink. In excess ammonia air oxidation can darken the solution.'],
 Ni:['Ni²⁺','green','green',null,'green','blue',''],
 Cu:['Cu²⁺','pale blue','pale blue',null,'pale blue','deep blue',''],
 Zn:['Zn²⁺','colourless','white','colourless','white','colourless','']
};
const hues={green:'#669768','pale green':'#96c497','dark green':'#226048',blue:'#6fa9e3','deep blue':'#2539aa','pale blue':'#a7ddee','off-white':'#e4e3d6','red-brown':'#9f4929','yellow-brown':'#bf8834',brown:'#976039','pale brown':'#d4b189',white:'#fff',colourless:'#f6faf9',pink:'#e590ae','pale pink':'#f9d6dc',purple:'#7e3785',orange:'#e87c22',yellow:'#f1ce49',violet:'#a184cd','blue-black':'#161c39','straw yellow':'#f1de73'};
function tube(x,y,hue,solid=false,scale=1){
 let colour=hues[hue]||hue;
 let out='<g transform="translate('+x+' '+y+') scale('+scale+')"><path d="M-32 54Q0 60 32 54V141A32 32 0 0 1 -32 141Z" fill="'+(solid?'#dfece9':colour)+'" stroke="#9db6b5"/>';
 if(solid){out+='<path d="M-32 123Q-19 113 -6 121T19 119L32 120V141A32 32 0 0 1-32 141Z" fill="'+colour+'" stroke="#627d80"/>';
 for(let j=0;j<24;j++)out+=circ(24*Math.cos(j*4),80+j*3.1,2+(j%3),colour,'#607376',.6)}
 out+=line('M-36 4V142A36 36 0 0 0 36 142V4M-42 3H42',ink,2.3)+line('M-25 20V140','#fff9',4)+'</g>';return out
}
figures.tubes=()=>[svg(540,245,'Copper(II), then a pale blue solid, then a transparent deep blue solution in excess ammonia.',tube(87,16,'pale blue')+tube(270,16,'pale blue',true)+tube(453,16,'deep blue')+txt(87,222,'Cu²⁺(aq)',17)+txt(270,222,'A little NH₃',17)+txt(453,222,'Excess NH₃',17)+txt(176,114,'→',36,copper)+txt(362,114,'→',36,copper)),'Fig. M08   Separate observations in time. Dots indicate suspended solid. A clear solution may still be strongly coloured.'];
const ionObservation=(k,r,e)=>{const row=ions[k],i=r==='NaOH'?2:4;
 return e?(row[i+1]?'Dissolves · '+row[i+1]+' solution':'Solid remains · '+row[i]):row[i]+' precipitate'};
figures.matrix=()=>[table([['Ion','A little NaOH','Excess NaOH','A little NH₃','Excess NH₃'],...Object.keys(ions).map(k=>[ions[k][0],...['NaOH','NH₃'].flatMap(r=>[false,true].map(e=>ionObservation(k,r,e)))])],'Observation matrix · scroll across for ammonia','matrix'),'Table M08   Fresh samples, then excess in the same tube. Read the final state as well as the colour.'];
function lonePic(side='both'){
 let s=ring(100,100,50)+line('M143.3 75L186 50')+txt(192,54,'NH₂',20,ink,'start',600)+circ(194,30,2.7,copper)+circ(202,30,2.7,copper)+line('M187 32Q138 19 104 73',copper,2.2,'stroke-dasharray="5 5"');
 s+=line('M268 15V210','#c7cec6',1)+ring(339,100,50)+line('M382.3 75L416 55')+txt(435,58,'CH₂',19,copper)+line('M454 55L481 72')+txt(489,81,'NH₂',20,ink,'start',600)+circ(493,58,2.7,copper)+circ(501,58,2.7,copper);
 s+=txt(133,190,'Direct attachment',17)+txt(407,190,'CH₂ between N and ring',17);
 if(side!=='both')s+=circ(side==='direct'?211:507,side==='direct'?45:71,30,'none',teal,2.6);
 return svg(550,216,'Phenylamine has direct N to ring attachment. In phenylmethanamine a saturated carbon separates them.',s)
}
figures.lone=()=>[lonePic(),'Fig. N02   The dots are a lone pair. The dashed trace marks a possible region of overlap. It is not a curly arrow.'];
// Pascal intensities for one set of equivalent spin-1/2 neighbours.
// The sum of the ideal stick intensities is proportional to the integral.
const firstOrder={s:[1],d:[1,1],t:[1,2,1],q:[1,3,3,1],sept:[1,6,15,20,15,6,1]};
function stickSeries(signals){
 const strengths=signals.map(([position,amp,pattern,count])=>{
  const row=firstOrder[pattern];if(!row||!count)return [];
  const sum=row.reduce((a,b)=>a+b);
  return row.map(h=>count*h/sum)
 });
 const top=Math.max(...strengths.flat(),Number.EPSILON);
 return strengths.map(row=>row.map(h=>h/top))
}
function peakPlot(kind,peaks,max,label){
 const n=++serial,ir=kind==='IR',h=kind==='¹H',carbon=kind==='¹³C',mass=kind==='MS',min=ir?500:0;
 const x=val=>55+502*(mass?val:(max-val))/(max-min);
 let s=line('M55 22V215H557',ink,1.7)+txt(56,15,ir?'Transmittance / %':mass?'Relative abundance / %':'Relative signal',14,ink,'start');
 if(ir||mass)for(const a of [0,50,100]){const y=ir?215-a*1.9:214-a*1.54;s+=txt(43,y+4,a,13,ink,'end')+line('M49 '+y+'H55',ink,1.2)}
 if(ir){
  let d='M55 47';
  for(let j=0;j<=502;j++){const v=max-j*(max-min)/502;let y=46+Math.sin(j*.55)*1.2;
   for(const [at,amp,w] of peaks)y+=amp*155*Math.exp(-(((v-at)/(w||25))**2));
   d+='L'+(55+j)+' '+y.toFixed(1)}
  s+=line(d,teal,2.2);
  for(const [at,amp,w,title] of peaks)if(title){
   const y=46+amp*155;
   s+=line('M'+(x(at)+6)+' '+(y+4)+'l14 14h12',copper,1.4)+txt(x(at)+36,y+23,title,17,copper,'start',600)
  }
 }else {
  const signals=h?stickSeries(peaks):[];
  peaks.forEach(([at,amp,m,count],j)=>{
   const co=h?signals[j]:[amp];
   co.forEach((a,i)=>{const ax=x(at)+(i-(co.length-1)/2)*4.5;s+=line('M'+ax+' 214V'+(214-154*a),teal,2)});
   if(h)s+=txt(x(at),203-Math.max(...co)*154,count+'H '+m,16,copper);
   if(mass&&at===43)s+=txt(x(at),47,'43',16,ink);
   if(mass&&at===88)s+=line('M'+x(at)+' 180v-35',copper,1.4)+txt(x(at),135,'88',16,copper);
   if(mass&&at===89)s+=line('M'+(x(at)+2)+' 207l18 -29',ink,1.25)+txt(x(at)+24,171,'89',15,ink)
  })
 }
 for(let i=0;i<=5;i++){const a=min+(max-min)*i/5;s+=line('M'+x(a)+' 215v6',ink,1.4)+txt(x(a),240,+a.toFixed(1),14)}
 s+=txt(308,268,ir?'Wavenumber / cm⁻¹':mass?'m/z':'Chemical shift, δ / ppm',16);
 return svg(590,280,label,s)
}
figures.peaks=()=>[peakPlot('¹H',[[1.25,null,'t',3],[2.05,null,'s',3],[4.12,null,'q',2]],5,'Simulated ester spectrum, triplet at 1.25, singlet at 2.05 and quartet at 4.12 ppm.'),'Fig. S03b   Simulated ester in the worked example. t, s and q mean triplet, singlet and quartet. Multiplet spacing is enlarged. Use integrals, not peak heights, to count H.'];
figures.acidIR=()=>[peakPlot('IR',[[2940,.57,376,'O–H'],[1717,.86,36,'C=O']],4000,'Illustrative carboxylic acid. A broad depression around 2940 and a much narrower, deeper trough at 1717 inverse centimetres.'),'Fig. S02b   Selected absorptions of a carboxylic acid. Trace the curve from left to right. The O–H band extends over several hundred cm⁻¹. The C=O stretch gives a much narrower trough. Other bands are omitted.'];
