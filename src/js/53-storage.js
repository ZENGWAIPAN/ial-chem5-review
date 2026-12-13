let settingsNote='',settingsIssue=false,workingFile=0,undoImport=null;
function storageStats(x){
 const pending=Object.entries(x.drafts).filter(([id,d])=>d.submitted&&pendingMark(x.attempts.find(a=>a.attemptId===d.id))).length;
 return [Object.values(x.read).filter(Boolean).length,x.attempts.length,Object.values(x.drafts).filter(d=>!d.submitted&&(d.answer||d.working||d.paper||d.hint)).length,pending,Object.keys(x.labs).length,Object.keys(x.exams).length+x.history.length]
}
function settingsReport(msg,problem=false){
 settingsNote=msg;settingsIssue=problem;
 if(parts[0]==='settings'){refresh('#settingsMessage',true);speak(msg)}
}
function backupPanel(){
 const text=broken?'Unreadable local copy':conflict?'Another tab has changed the saved copy':saved?'Local saving available':'Memory only';
 return '<section id="storageInfo"><h2>'+text+'</h2><p>'+(saved?'This browser accepted a test write and read it back. That is a check for this session. Private browsing may still clear everything when the window closes.':'Work can continue in this tab. Keep a backup before closing it or reloading the page.')+'</p>'+
 '<p>Progress stays on this device. File copies, renamed folders, private windows, different browsers and the hosted version may use separate storage. Download a backup before switching. It contains your answers and notes in plain text. Keep it private.</p>'+
 '<p class="caption">Content '+D.version+' · backup format 1 · '+S.attempts.length+' question attempts · '+Object.keys(S.exams).length+' active or latest scripts</p>'+
 wrap(btn(icon('save')+' Download progress','export','','primary'),link('View progress','review/progress','btn'),
 broken?btn('Download unreadable copy','damagedBackup','','small'):'',!saved&&!broken&&!conflict?btn('Try saving again','retrySave','','small'):'')+'</section>'
}
function importSummary(){
 if(!pendingImport)return '';
 const x=pendingImport.state,a=storageStats(S),b=storageStats(x);
 const rows=['Read ticks','Question submissions','Open drafts','Questions to mark','Models opened','Test scripts'];
 const counts=table([['Record','Here','File'],...rows.map((r,i)=>[r,a[i],b[i]])],'Backup comparison');
 const conflictRuns=Object.values(x.exams).filter(e=>S.exams[e.paper]&&e.status!=='submitted'&&S.exams[e.paper].id!==e.id).length;
 return '<section class="finishBox" id="previewFile" tabindex="-1">'+tag('Preview only')+'<h3>'+esc(pendingImport.name)+'</h3><p>Updated '+esc(new Date(x.updatedAt).toLocaleString('en-GB'))+' · content '+esc(pendingImport.version)+'</p>'+counts+
 '<p><b>Merge</b> combines attempts and reading ticks. The current tab keeps matching answers, model settings and open scripts. Different drafts for the same question are kept separately. Completed scripts can be found in earlier attempts.</p>'+
 (conflictRuns?message(conflictRuns+' incoming open scripts would conflict with a local paper. Merge keeps the local version. Use Replace to load those scripts instead.','bad'):'')+
 '<p><b>Replace</b> loads the entire file, including its study plan, drafts and current position.</p>'+
 wrap(btn('Merge records','applyImport','merge','primary'),btn('Replace from file','askReplace'),btn('Cancel preview','cancelFile','','quiet'))+'</section>'
}
function shelfPanel(){
 if(!S.shelf?.length)return '';
 return '<section><h2>Other drafts</h2><p>These were kept during a merge. Opening one puts your present draft here if it still needs work.</p>'+S.shelf.map((v,i)=>{
  const text=answerText(Q[v.qid],v.draft);
  return '<article class="finishBox">'+tag(v.qid+' · '+day(new Date(v.draft.createdAt)))+'<p class="draft">'+esc(excerpt(text,180))+'</p>'+btn('Open saved draft','switchDraft',i,'small')+'</article>'
 }).join('')+'</section>'
}
routes.settings=()=>'<div class="reading settings">'+link(back+' Review','review','textlink')+'<h1>Progress and backups</h1>'+
 '<div id="settingsMessage" tabindex="-1">'+(settingsNote?message(esc(settingsNote),settingsIssue?'bad':'good'):'')+'</div>'+backupPanel()+
 '<section><h2>Restore from a file</h2><p>Choose a Reaction Notes JSON backup to compare it first. Only compatible records can be loaded. Your file is read on this device.</p>'+
 '<label class="field filePicker">Progress file<input type="file" data-field="importFile:json" accept=".json,application/json"></label>'+
 importSummary()+(undoImport?wrap(btn('Download the session before the last import','previousBackup','','small')):'')+'</section>'+
 shelfPanel()+legacyPanel()+'<section><h2>Start again</h2><p>Reset clears reading ticks, attempts, drafts, test scripts, preferences and model notebooks in this copy of Reaction Notes. Downloads and earlier checklist data remain untouched.</p>'+
 btn('Reset this course','resetAsk','','danger')+'</section></div>';
actions.export=()=>{
 save();download('Reaction-Notes-'+day()+'.json',JSON.stringify(S,null,2));speak('Progress file prepared. Check your downloads.')
};
actions.damagedBackup=()=>{if(broken&&lastRaw!==null)download('Reaction-Notes-unreadable-'+day()+'.txt',lastRaw,'text/plain')};
actions.previousBackup=()=>{if(undoImport)download('Reaction-Notes-before-import-'+day()+'.json',undoImport)};
actions.retrySave=()=>{
 try{
  if(checkExternal()){persist(JSON.stringify(S));settingsReport('Saving is working again. Your current work is saved here.')}
 }catch{settingsReport('The browser still cannot save changes. Download progress before closing.',true)}
};
fields.importFile=async(k,v,el)=>{
 const file=el.files?.[0];if(!file)return;
 const token=++workingFile;pendingImport=null;
 if(file.size>25000000)return settingsReport('The file exceeds the 25 MB limit. Your current work is untouched.',true);
 try{
  const text=await file.text();if(token!==workingFile)return;
  const parsed=JSON.parse(text.replace(/^\uFEFF/,''));
  const version=parsed?.contentVersion,state=validateState(parsed);
  pendingImport={name:file.name,version,state};settingsNote='File checked. Review the comparison before applying any changes.';settingsIssue=false;
  if(parts[0]==='settings'){refresh('#previewFile',true);speak(settingsNote)}
 }catch{
  if(token!==workingFile)return;
  settingsReport('This file is damaged, incomplete or from an incompatible version. No records were imported.',true)
 }
};
actions.cancelFile=()=>{workingFile++;pendingImport=null;settingsReport('Preview closed. Your current work is unchanged.')};
actions.askReplace=()=>showDialog('Replace current progress?','<p>The file will take the place of your current records. Download this session first if you need a copy.</p>'+wrap(btn('Download progress','export'),btn('Cancel','close'),btn('Replace now','applyImport','replace','danger')));
actions.applyImport=mode=>{
 if(!pendingImport||!['merge','replace'].includes(mode))return;
 if($('#dialog').open)actions.close();
 let next;
 try{
  next=mode==='merge'?mergeState(S,pendingImport.state):validateState(jsonCopy(pendingImport.state));
  next.updatedAt=now()
 }catch{return settingsReport('These records could not be combined safely. Your current session is unchanged.',true)}
 const prior=JSON.stringify(S,null,2);
 if(saved||broken){
  try{
   if(!checkExternal())return settingsReport('A different tab saved new records. Back up this session and reload to get them.',true);
   persist(JSON.stringify(next))
  }catch{return settingsReport('There is not enough local storage for that file. Your present records are unchanged. Download them before making space.',true)}
 }
 undoImport=prior;S=next;pendingImport=null;settingsNote=(mode==='merge'?'Records merged.':'Progress replaced.')+(saved?' Saved in this browser.':' This session remains in memory only.');
 settingsIssue=false;
 if(examCurrent())route(examURL(EX[examCurrent().paper],'work'));else settingsReport(settingsNote)
};
actions.switchDraft=v=>{
 const item=S.shelf[+v];if(!item)return;
 const d=S.drafts[item.qid],qid=item.qid;
 S.shelf.splice(+v,1);
 if(d&&(!d.submitted||pendingMark(draftAttempt(qid))))S.shelf.push({qid,draft:d});
 S.drafts[qid]=item.draft;save();route(goQ(qid))
};
actions.resetAsk=()=>showDialog('Reset this course?','<p>You can keep a copy of all your work before resetting. Only this platform’s saved record is affected.</p>'+wrap(btn('Download progress','export'),btn('Cancel','close'),btn('Continue to reset','resetConfirm','','danger')));
actions.resetConfirm=()=>{
 showDialog('Clear all course progress?', '<p>This clears the record used by this copy of Reaction Notes. You will need a backup to restore your answers.</p>'+wrap(btn('Keep my work','close'),btn('Clear my progress','resetNow','','danger')));
 $('#dialog [data-act="close"]:last-child')?.focus()
};
actions.resetNow=()=>{
 actions.close();clearTimeout(saveTimer);
 if(conflict)return settingsReport('A newer copy exists in another tab. Back up and reload before resetting.',true);
 try{
  if(!checkExternal())return settingsReport('A newer copy exists. Reload before resetting.',true);
  localStorage.removeItem(KEY);
  if(localStorage.getItem(KEY)!==null)throw Error();
  lastRaw=null;broken=false;saved=true;warning=''
 }catch{
  if(lastRaw!==null)return settingsReport('Your browser would not clear the saved copy. Progress has been left in place.',true);
  saved=false;warning=memoryMessage
 }
 S=blank();pendingImport=null;undoImport=null;workingFile++;settingsNote='Progress reset. Earlier chemistry records and downloaded files are untouched.';settingsIssue=false;
 if(typeof bookPick==='object')for(const key of Object.keys(bookPick))delete bookPick[key];
 save();settingsReport(settingsNote)
};
window.addEventListener('storage',e=>{
 if(e.key!==KEY&&e.key!==null||!saved||broken)return;
 try{checkExternal()}catch{saved=false;warning=memoryMessage;storageNotice()}
});
