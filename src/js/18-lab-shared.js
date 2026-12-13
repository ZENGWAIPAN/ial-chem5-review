// Shared controls for classroom models. Only the current instrument is mounted.
const labSelect=(x,k,t,choices,blank='Choose…')=>ls(k,t,x[k]||'',[['',blank],...choices]);
const slider=(k,t,value,min,max,step=1)=>'<label class="field slider">'+fmt(t)+' <input data-field="lab:'+esc(k)+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(value)+'"></label>';
const labEq=(raw,key,lowest=false)=>Chem.checkEquation(raw||'',{key,lowest});
const readings=(rows)=>'<dl class="measurements">'+rows.map(([k,v])=>'<div><dt>'+fmt(k)+'</dt><dd>'+fmt(v)+'</dd></div>').join('')+'</dl>';
const asSci=(v,sf=3)=>{if(!Number.isFinite(v))return 'Outside the supported range';if(v===0)return '0';const [m,n]=v.toExponential(sf-1).split('e');return m.replace('-','−')+' × 10'+Chem.up(Number(n))};
const tidy=(v,sf=5)=>String(Number(v.toPrecision(sf))).replace(/^-/, '−');
const hideUntil=(ready,body)=>ready?body:'<p class="caption">Record a decision to uncover the comparison.</p>';
const modelSource='<p class="caption">The comparison assumes standard conditions for the named species. It predicts thermodynamic direction. Establishing the rate needs separate evidence.</p>';
const stripUnits=(k,t,v,n)=>{const c=Chem.compare(v,{n,unit:k,implicit:true,tol:Math.max(Math.abs(n)*.0001,1e-12)});return c.ok?'':t+' · '+(c.error||c.msg)};
const markerKey=(id)=>S.labs[id]?.trials.length||0;
const labRef=id=>'<div class="row">'+link('Open '+labs[id].name+' '+arrow,'lab/'+id,'textlink')+'</div>';
routes.labs=()=>'<div class="reading">'+tag('Tools')+'<h1>Choose a practical model</h1><p class="intro">Explore a change or make a prediction before you uncover the model. Each tool keeps its own record on this device.</p><ol class="topiclist">'+Object.keys(labs).sort().map(k=>'<li>'+link(tag(k)+'<span>'+esc(labs[k].name)+'</span><small>'+labs[k].lesson+' · '+markerKey(k)+' predictions</small>'+arrow,'lab/'+k)+'</li>').join('')+'</ol></div>';
