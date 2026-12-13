const measurementsBase=[
 ['Burette','cm³','21.60','0.05',50],['Pipette','cm³','25.0','0.06',100],['Volumetric flask','cm³','250.0','0.15',2000],['Balance','g','0.850','0.001',1000]
];
function uncData(x){
 const items=measurementsBase.map(([name,unit,,,max],i)=>{
  const val=x['v'+i],d=x['d'+i],t=Number(val),u=Number(d);
  const n=i===0?(x.basis==='titre'?1:+x.n):i===3?+x.weigh:1;
  const err=Chem.validate(val,0,max)||Chem.validate(d,0,max,true);
  return {name,unit,i,err,abs:n*u,percent:100*n*u/t,tol:u,v:t,n}
 });
 const bad=items.find(a=>a.err);
 if(bad)return {message:bad.name+' · '+bad.err};
 const sum=items.reduce((r,a)=>r+a.percent,0);
 if(!Number.isFinite(sum)||items.some(d=>d.percent>=100))return {message:'At least one uncertainty spans the full measurement. A small-error percentage approximation is not appropriate. Increase the measurement or use a finer instrument.'};
 const biggest=Math.max(...items.map(a=>a.percent));
 return {items,sum,biggest}
}
function uncView(x,trial){
 const d=uncData(x);
 const head='<h3>Where would better equipment help most?</h3><p>Model an iron mass fraction proportional to titre × flask volume / (pipette volume × sample mass). Each tolerance is an absolute maximum. The standard solution is taken as exact here.</p>'+
 pickLab(x,'basis',[['each','Per burette reading'],['titre','For the complete titre']])+
 wrap(x.basis==='each'?ls('n','Reading count',x.n,[['1','One scale reading'],['2','Two readings for a difference']]):tag('Already a difference · count once'),ls('weigh','Balance',x.weigh,[['1','One direct mass'],['2','By difference']]))+
 '<div class="checkgrid">'+measurementsBase.map(([name,unit],i)=>li('v'+i,(i===0?'Titre':name)+' / '+unit,x['v'+i],'data-live inputmode="decimal"')+li('d'+i,'± '+(i===0?x.basis==='each'?'per reading':'whole titre':i===3?'per weighing':'tolerance')+' / '+unit,x['d'+i],'data-live inputmode="decimal"')).join('')+'</div>';
 if(d.message)return head+message(fmt(d.message),'bad');
 const a=d.items[+x.choice],b=d.biggest,s=d.sum;
 return head+'<p>Suppose one tolerance could be halved. Which change would reduce the total percentage bound most?</p>'+pickLab(x,'choice',d.items.map(r=>[String(r.i),r.name]))+
 (a?message(b===0?'Every tolerance is set to zero. The model gives no improvement.':Math.abs(a.percent-b)<1e-9?'This is a largest percentage contribution. Halving it saves '+tidy(a.percent/2,4)+' percentage points.':'Compare each absolute bound with the size of its own measurement. A larger absolute tolerance need not be a larger percentage.',Math.abs(a.percent-b)<1e-9?'good':'bad'):'')+
 (trial&&!a?'':table([['Measurement','Bound','Working','Percentage'],...d.items.map(r=>[r.name,'±'+tidy(r.abs)+' '+r.unit,tidy(r.tol)+' × '+r.n+' / '+r.v+' × 100',tidy(r.percent,3)+'%'])])+
 '<output>'+readings([['Titre bound','±'+(d.items[0].abs===.1?'0.10':tidy(d.items[0].abs))+' cm³'],['Titre percentage',tidy(d.items[0].percent,3)+'%'],['Total bound',tidy(s,4)+'%'],...(a?[['With chosen change',tidy(s-a.percent/2,4)+'%']]:[])])+'</output>'+
 '<p>'+fmt((x.basis==='titre'?'A bound for a complete titre already includes both readings.':x.n==='2'?'Opposite errors in the two readings add in the difference.':'A single-reading bound is shown for comparison. A titre normally uses two readings.')+' '+(x.weigh==='2'?'Two weighings contribute to the mass difference.':'The direct mass uses one stated balance tolerance.'))+'</p><p class="caption">Small worst-case bounds for products and quotients are added as percentages. This is a first-order estimate, not a statistical standard deviation. Correlated quantities and systematic bias need separate treatment.</p>')
}
lab('W08','Measurement uncertainty','R10',{n:'2',weigh:'1',choice:'',basis:'each',...Object.fromEntries(measurementsBase.flatMap((a,i)=>[['v'+i,a[2]],['d'+i,a[3]]]))},
 ()=>['A tolerance of ±0.10 cm³ is quoted for a whole titre. What bound belongs in the percentage calculation?',['±0.10 cm³','±0.20 cm³','±0.05 cm³'],'The stated value already applies to the difference.'],
 uncView,()=>{},(x,k)=>{if(k!=='choice')x.choice=''});
