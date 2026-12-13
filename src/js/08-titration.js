function glass(kind,x,y,hue){
 const fill=hues[hue]||hue,c='#486466',t='translate('+x+' '+y+')';
 let p='';
 if(kind==='flask')p='<path d="M-14 16H14V72C69 133 49 150 0 150S-69 133-14 72Z" fill="'+fill+'"/>'+line('M-14 0V72C-69 133-49 150 0 150S69 133 14 72V0M-22 16H22M-18 0H18',c,2.5);
 if(kind==='pipette')p=line('M-4 0V44C-24 52-24 98-4 106V140L0 151 4 140V106C24 98 24 52 4 44V0M-11 20H11',c,2,'fill-opacity="0"')+'<path d="M-3 21V44C-22 52-22 98-3 106V138L0 147 3 138V106C22 98 22 52 3 44V21Z" fill="'+fill+'"/>';
 if(kind==='burette')p='<rect x="-10" y="12" width="20" height="109" fill="'+fill+'"/>'+line('M-11 0V122H-4V143L0 151L4 143V122H11V0M-19 130H19',c,2.5)+Array.from({length:17},(_,i)=>line('M11 '+(5+i*6.5)+'h'+(i%4?6:12),c,1.5)).join('');
 if(kind==='conical')p='<path d="M-43 92H43L64 139Q68 150 52 150H-52Q-68 150-64 139Z" fill="'+fill+'"/>'+line('M-14 0V35L-64 139Q-68 150-52 150H52Q68 150 64 139L14 35V0M-18 0H18',c,2.5);
 return '<g transform="'+t+'">'+p+'</g>'
}
function scaleSlide(reading,dark=false,zoom=false){
 const value=Number(reading),base=Math.floor(value*10)/10,top=(value-base)*196+100,y=top-(dark?0:12);
 let ticks='',s='<path d="M80 '+y+'Q120 '+(y+24)+' 160 '+y+'V193H80Z" fill="'+(dark?'#824887':'#c3e3ef')+'"/>'+line('M80 11V193M160 11V193',ink,2.3);
 for(let j=-4;j<=4;j++){const r=Math.round((base+j/10)*10),yy=100+j*19.6;if(r>=0&&r<=500)ticks+=line('M160 '+yy+' h'+(r%5?14:22),ink,1.5)+(r%2?'':txt(191,yy+5,(r/10).toFixed(1),16,ink,'start'))}
 return svg(zoom?185:285,218,'Burette enlargement in cubic centimetres. '+(dark?'Top':'Bottom')+' of meniscus aligned at '+value.toFixed(2)+' cm³.','<g transform="translate('+(zoom?-59:0)+' 0)">'+s+ticks+line('M'+(zoom?65:28)+' '+top+'H159',copper,2.5,'stroke-dasharray="5 4"')+txt(123,213,'cm³',15)+'</g>')
}
figures.burette=()=>['<div class="twosvg">'+scaleSlide(14.25)+scaleSlide(14.25,true)+'</div>','Fig. R08   Read at eye level. Use the bottom for a clear solution. If the bottom is obscured, use the top of dark manganate(VII) consistently. The scale increases downwards. Both readings are 14.25 cm³.'];
figures.iodine=()=>[svg(600,210,'Brown iodine becomes pale yellow, starch makes the mixture blue-black and thiosulfate removes the colour.',...[''].map(()=>['brown','straw yellow','blue-black','colourless'].map((h,i)=>glass('conical',75+150*i,10,h)+txt(75+150*i,191,['Iodine','Near the end','Add starch','End point'][i],17)).join(''))),'Fig. R09   Thiosulfate enters an iodine solution with no coloured background or solid.'];
figures.ledger=()=>[svg(540,168,'Initial reagent equals the amount used by the sample plus the amount left for the titration.','<rect x="30" y="64" width="192" height="42" fill="#b9dcd1"/><rect x="222" y="64" width="288" height="42" fill="#f0ccac"/>'+line('M30 55v-12H510v12M222 62v47',ink,1.5)+txt(270,30,'Amount supplied',17)+txt(126,90,'Used by sample',17)+txt(364,90,'Remaining',17)+txt(364,135,'↑ Measured by titration',17,copper)),'Fig. R10   A material balance for the reagent supplied in excess. The width of each segment represents amount in moles.'];
const volumes=[['flask','250.0','Volumetric flask','eth'],['burette','20.00','Delivered titre','eth'],['pipette','25.0','Pipetted sample','mn']];
function matchVolumes(x){
 const chosen=[x.bottlePrevious,x.bottleActive].filter(k=>k!=null);
 if(!chosen.length)return '<p class="caption">Select two vessels or their volume labels to compare the solutions. Choose a name below each vessel.</p>';
 return '<div id="compareGlass"><h4>Read the two labels</h4><div class="bottle-pair">'+chosen.map(k=>{
  const [kind,v,label,a]=volumes[+k];
  return '<div><b>'+fmt(v+' cm³')+'</b><br>'+label+'<br><strong>'+(a==='mn'?'KMnO₄':'Na₂C₂O₄')+'</strong><p class="caption">'+['Made up to the mark','Delivered from the burette','Transferred before acid was added'][k]+'</p></div>'
 }).join('')+'</div><p class="caption">'+(chosen.length<2?'Select a second vessel to compare the contents.':volumes[chosen[0]][3]===volumes[chosen[1]][3]?'These are portions of the same solution. The titre came from the stock solution in the volumetric flask.':'Two different solutes. One volume cannot be an aliquot of the other solution.')+'</p></div>'
}
function buildCounters(x){
 const a=x.mnCount||0,b=x.ethCount||0;
 const row=(v,m,title,name,n,cap)=>{
  const val=v*m;
  return '<div class="e-row"><div class="between"><b>'+v+' '+title+'</b><span>'+val+' e⁻ '+name+'</span></div>'+
  '<div class="e-packs" aria-hidden="true">'+Array.from({length:v},()=>'<span>'+('<i></i>'.repeat(m))+'</span>').join('')+'</div>'+
  wrap(btn('− 1','electron',n+'-','small','aria-label="Remove one '+title+'"'+(!v?' disabled':'')),btn('+ 1','electron',n+'+','small','aria-label="Add one '+title+'"'+(v>=cap?' disabled':'')), '<span class="caption">'+m+' electrons per ion</span>')+'</div>'
 };
 const diff=a*5-b*2;
 const hint=!a&&!b?'Add one ion to each row. Now try to match the electron totals.':!diff?(a===2?'Ten in each row. Hide the counters and use the number of ions to form the multiplier.':'The electrons balance. Halve both rows to find the smallest whole-number ratio.'):Math.abs(diff)+' more '+(Math.abs(diff)===1?'electron is':'electrons are')+(diff>0?' accepted than supplied.':' supplied than accepted.');
 return '<section id="electronMatch"><h4>Match the electron totals</h4>'+row(a,5,'MnO₄⁻','accepted','mn',4)+row(b,2,'C₂O₄²⁻','supplied','eth',10)+'<output>'+hint+'</output>'+wrap(btn('Clear both rows','electron','zero','quiet small'),btn('Hide counters','volume','chips','small'))+'</section>'
}
actions.electron=v=>{
 const x=S.ui;
 if(v==='zero')x.mnCount=x.ethCount=0;
 else{const k=v.startsWith('mn')?'mnCount':'ethCount';x[k]=Math.max(0,Math.min(k==='mnCount'?4:10,(x[k]||0)+(v.endsWith('+')?1:-1)))}
 x.volumeMsg='';refresh();const out=$('#electronMatch output');if(out){const r=out.getBoundingClientRect();if(r.bottom>innerHeight-12)out.scrollIntoView({block:'end'});speak(out.innerText)}
};
function volumeLesson(full=false){
 let x=S.ui;
 const picture=(full?svg:liveSVG)(540,224,'Volumetric flask 250.0 cm³, burette delivery 20.00 cm³ and pipetted sample 25.0 cm³.',volumes.map(([kind,v,label,a],i)=>{
  const mid=90+i*180,chosen=String(i)===x.bottleActive||String(i)===x.bottlePrevious;
  const art=glass(kind,mid,15,x['bottle'+i]==='mn'&&!full?'purple':'#d7e8e9')+txt(mid,192,label,16)+txt(mid,214,v+' cm³',17,ink,'middle',650);
  return full?art:'<g role="button" tabindex="0" class="glass-select" data-act="vessel" data-v="'+i+'" aria-label="Compare '+label.toLowerCase()+', '+v+' cubic centimetres" aria-pressed="'+chosen+'">'+art+'<rect x="'+(mid-86)+'" y="3" width="172" height="218" rx="12"/></g>'
 }).join(''));

 if(full)return picture+formula('MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O')+formula('C₂O₄²⁻ → 2CO₂ + 2e⁻');
 const feedback=pos=>x.volumeMsg&&(x.volumeAt||'end')===pos?'<div id="vmsg">'+message(fmt(x.volumeMsg),x.volumeGood?'good':'bad')+'</div>':'';
 const opts=[['','Choose a solution'],['eth','Na₂C₂O₄'],['mn','KMnO₄']];
 return '<div class="benchbox"><h3>1 · Match each volume to its solution</h3>'+picture+matchVolumes(x)+
 '<div class="vessels">'+volumes.map(([kind,v,label,a],i)=>'<div>'+btn(v+' cm³','bottle',String(i),x.bottleActive==i||x.bottlePrevious==i?'selected':'')+select('bottle:'+i,label,x['bottle'+i],opts)+'</div>').join('')+'</div>'+

 wrap(btn('Check the bottles','volume','bottles'),btn('Scale up by ten','volume','ten','quiet'))+
 (x.volOK?'<h3>2 · Describe the end point</h3>'+wrap(btn('Pink persists','volume','pink'),btn('Pink disappears','volume','gone'),btn('Compare both directions','volume','replay','quiet')):'')+
 feedback('endpoint')+(x.bottleReplay?replayDrops(x):'')+
 (x.endOK?'<h3>3 · Rebuild the ratio</h3>'+area('ui:halfwork','Try both half-equations first',x.halfwork,3)+
 '<details><summary>Check the half-equations</summary>'+formula('MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O')+formula('C₂O₄²⁻ → 2CO₂ + 2e⁻')+'</details>'+
 feedback('ratio')+(x.chips?buildCounters(x):'')+

 '<p id="ratioChoice">From moles of ethanedioate to moles of manganate(VII), which multiplier?</p>'+wrap(btn('× 5/2','volume','wrong'),btn('× 2/5','volume','ratio'),btn(x.chips?'Hide counters':'Show electrons','volume','chips','quiet')):'')+
 (x.ratioOK?'<h3>4 · Find the original volume</h3>'+wrap(btn('Divide by 0.02000 dm³','volume','wrongV'),btn('Divide by 0.0250 dm³','volume','vol')):'')+
 (x.divOK?wrap(field('ui:micro','Concentration / mol dm⁻³ to 3 s.f.',x.micro),btn('Check value','volume','calc','primary')):'')+
 feedback('end')+
 btn('Start this example again','volume','reset','quiet')+'</div>'
}
actions.vessel=actions.bottle=v=>{
 const x=S.ui;
 if(x.bottleActive!==v){
  if(x.bottleActive!=null)x.bottlePrevious=x.bottleActive;
  x.bottleActive=v
 }
 x.volumeMsg='';refresh();
 const t=$('#compareGlass'),r=t.getBoundingClientRect();
 if(r.bottom>innerHeight-8||r.top<0)t.scrollIntoView({block:'nearest'});
 speak(t.innerText)
};

fields.bottle=(k,v)=>{S.ui['bottle'+k]=v;Object.assign(S.ui,{bottleReplay:false,volOK:false,endOK:false,ratioOK:false,divOK:false,volumeMsg:''});refresh()};
actions.volume=k=>{
 const x=S.ui;
 let ok=false,msg='';
 if(k==='bottles'){
  ok=x.volOK=volumes.every((r,i)=>x['bottle'+i]===r[3]);
  msg=ok?'The burette and volumetric flask share a solution. The pipette holds the other one.':'Follow the sodium salt from the balance to its bottle, then from that bottle to the burette.'
 }
 if(k==='ten')msg='The units cancel. Do the names on the bottles match? Select the 250.0 and 25.0 cm³ labels and compare them.';
 if(k==='pink'){x.endOK=x.ratioOK=x.divOK=false;x.bottleReplay=true;x.bottleRev=false;x.bottleFrame=0;msg='That would work if the purple solution were arriving drop by drop. Look at the burette again.'}
 if(k==='replay'){x.bottleReplay=true;x.bottleRev=false;x.bottleFrame=0;ok=true}
 if(k==='gone'){x.bottleReplay=false;ok=x.endOK=true;msg='The coloured ions started in the conical flask. The last trace of pink disappears.'}
 if(k==='wrong'){x.ratioOK=x.divOK=false;x.chips=true;msg='You’ve found moles of ethanedioate. Which coefficient belongs underneath that amount? Try again with the counters hidden.'}
 if(k==='ratio'){ok=x.ratioOK=true;msg='Two manganate(VII) ions accept the ten electrons from five ethanedioate ions.'}
 if(k==='chips')x.chips=!x.chips;
 if(k==='wrongV')x.divOK=false;
 if(k==='wrongV')msg='That was the volume you delivered. Which sample are you reporting a concentration for?';
 if(k==='vol'){ok=x.divOK=true;msg='Use the volume of the sample before adding acid.'}
 if(k==='calc'){const r=Chem.compare(x.micro,{n:.016,unit:'mol dm⁻³',sf:3,tol:.0000001,implicit:true});ok=r.ok||false;msg=r.error||(r.near&&r.unitOK&&!r.precision?'Your chemistry works. The final zero tells the reader how precisely you are reporting the result.':r.msg)}
 if(k==='reset'){for(const key of Object.keys(x))if(/^(bottle|volOK|endOK|ratioOK|divOK|chips|mnCount|ethCount|micro|halfwork|stepR08)/.test(key))delete x[key]}
 x.volumeAt=k==='pink'?'endpoint':k==='wrong'?'ratio':'end';
 x.volumeGood=ok;x.volumeMsg=msg;refresh(k==='reset'?'.benchbox':k==='replay'?'#replay':k==='chips'&&x.chips?'#electronMatch':k==='chips'?'#ratioChoice':'#vmsg');speak(msg||$('#electronMatch output')?.innerText||'')
};
function replayDrops(ui){
 const rev=ui.bottleRev,system=rev?'back':'ox',q=rev?{...systems.back,c:.016,setting:'20.00 cm³ acidified ethanedioate'}:systems.ox;
 const i=ui.bottleFrame||0,zero={system,drops:0,mixed:0,records:[]},n=benchData(zero,q).end-3+i,state={...zero,drops:n,mixed:n},d=benchData(state,q);
 const labelling=rev?'Purple manganate(VII) into colourless ethanedioate':'Colourless ethanedioate into purple manganate(VII)';
 return '<div id="replay"><h4>Replay the final three drops</h4><p>'+labelling+'</p>'+
 svg(330,194,'After mixing '+i+' of three drops, the flask is '+d.hue+'.',glass('burette',66,12,rev?'purple':'#cee8ee')+glass('conical',229,12,d.hue)+txt(66,187,'Burette',15)+txt(229,187,d.hue,15))+
 '<output>Drop '+i+' / 3 · '+d.hue+' after mixing</output>'+
 wrap(btn('Swap roles','replay','switch'),i>0&&btn('Back a drop','replay','back'),i<3?btn('Add and mix','replay','next','primary'):btn('Replay','replay','reset'))+
 (i===3?message(q.end+' Say what you would see with the solutions exchanged, then try it.'):'')+
 '<p class="caption">Qualitative comparison with the same reacting amounts. A drop of excess manganate(VII) is needed for a persistent tinge when that solution is delivered.</p></div>'
}
actions.replay=v=>{
 const x=S.ui;
 if(v==='switch')x.bottleRev=!x.bottleRev;
 x.bottleFrame=['switch','reset'].includes(v)?0:Math.max(0,Math.min(3,(x.bottleFrame||0)+(v==='back'?-1:1)));
 refresh('#replay');speak($('#replay output')?.innerText||'')
};
function followTitre(){
 return '<div class="divider"><h3>Carry that decision to a paper</h3><p>Does this titre tell you how much reacted with the sample, or how much was left?</p>'+wrap(link('June 2023 · Q22 '+arrow,'paper/P01','btn'),link('January 2024 · Q16(b)(iii) '+arrow,'paper/P12','btn'))+'</div>'
}
