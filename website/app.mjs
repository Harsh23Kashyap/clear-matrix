import {inspect,exportRecord} from './algebra.mjs';
const $=id=>document.getElementById(id);
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let study,meta,row,formula='paper-worked',rep=0,stage=0,timer=null,certificate,custom,customOrigin='user-entered';
const notes=new Map(),undoNotes=new Map();
const instructions=[
 ['The encoded equations','Each three-literal clause receives two binary auxiliary variables. Their columns form repeated copies of an identity basis.','A · X = b','A has visible auxiliary anchors'],
 ['The transmitted equations','The user left-multiplies by a full-rank binary matrix. The provider receives these mixed coefficients and right-hand values.','R · A · X = R · b','The equations are mixed'],
 ['Read the auxiliary columns','In the assumed published layout, selecting one auxiliary column per clause gives the masking matrix itself.','Selected columns of R · A','R is exposed by the anchors'],
 ['Recover the encoded equations','Exact rational elimination reconstructs the original integer equations from the transmission, without receiving the private mask.','R⁻¹ · (R · A)','A is reconstructed'],
 ['Check the reconstruction','Re-multiplication must reproduce every transmitted coefficient and right-hand value. This is a reconstruction certificate, not a confidentiality certificate.','R · recovered A = transmitted A','Every coefficient agrees']
];
function readLocal(key){try{return localStorage.getItem(key);}catch{return null;}}
function writeLocal(key,value){try{localStorage.setItem(key,value);return true;}catch{return false;}}
function removeLocal(key){try{localStorage.removeItem(key);return true;}catch{return false;}}
function stop(){if(timer){clearInterval(timer);timer=null;}$('play').textContent='Play calculation';}
function key(){return 'clear-matrix-note-v1:'+row.id;}
function matrixTable(a,b,n,highlight){
 const m=a.length,w=a[0].length;
 $('matrix').querySelector('thead').innerHTML='<tr><th scope="col">Row</th>'+Array.from({length:w},(_,j)=>`<th scope="col" class="${highlight&&j>=n?(j-n)%2===0?'anchor':'paired':''}">${j<n?'x'+(j+1):'d'+(j-n+1)}</th>`).join('')+'<th class="rhs" scope="col">RHS</th></tr>';
 $('matrix').querySelector('tbody').innerHTML=a.map((values,i)=>'<tr><th scope="row">'+(i+1)+'</th>'+values.map((v,j)=>`<td class="${highlight&&j>=n?(j-n)%2===0?'anchor':'paired':''}">${v}</td>`).join('')+`<td class="rhs">${b[i]}</td></tr>`).join('');
 $('matrix-caption').textContent=`${m} rows and ${w} variable columns. Original variables x1–x${n}; auxiliary columns d1–d${2*m}. Scroll inside the matrix for wide cases.`;
}
function draw(){
 const [title,description,left,right]=instructions[stage];$('matrix-title').textContent=title;$('matrix-description').textContent=description;$('equation-left').textContent=left;$('equation-right').textContent=right;
 document.querySelectorAll('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.stage)===stage)));
 const a=stage===0?row.source_matrix:stage<3?row.transmitted_matrix:certificate.recovered_matrix;
 const b=stage===0?row.source_rhs:stage<3?row.transmitted_rhs:certificate.recovered_rhs;
 matrixTable(a,b,row.n,stage===2);
 $('n').textContent=row.n;$('m').textContent=row.m;$('recovered').textContent=stage>=3?`${row.m} / ${row.m}`:'Not shown yet';
 $('result-title').textContent=stage<2?'The appearance changes.':stage===2?'The mask is readable.':'The equations are recoverable.';
 $('result-copy').textContent=stage<2?'Satisfiability preservation and privacy are separate questions. Continue to inspect the auxiliary columns.':stage===2?'The selected columns are exactly the columns of R under the known-layout assumption.':'The local checker recovered every encoded coefficient. Conventional elimination gives the same answer.';
 $('mask-matrix').querySelector('tbody').innerHTML=certificate.mixing_matrix.map((values,i)=>'<tr><th scope="row">'+(i+1)+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
 $('back-step').disabled=stage===0;$('next-step').disabled=stage===4;$('play').disabled=stage===4;
 if(stage===4)stop();
 $('stage-status').textContent=`Stage ${stage+1} of 5: ${title}.`;
 $('matrix-scroll').classList.remove('stage-pulse');$('workbench').classList.remove('stage-pulse');requestAnimationFrame(()=>$('workbench').classList.add('stage-pulse'));
}
function selectCase(id,replicate=rep){
 stop();if(row)notes.set(row.id,$('note').value);
 formula=id;rep=replicate;row=study.records.find(r=>r.formula_id===formula&&r.id.endsWith('-mix'+rep));
 if(!row)throw new Error('Registered case is missing.');
 certificate=inspect(row.transmitted_matrix,row.transmitted_rhs);
 if(certificate.status!=='reconstructed'||JSON.stringify(certificate.recovered_matrix)!==JSON.stringify(row.source_matrix)||JSON.stringify(certificate.recovered_rhs)!==JSON.stringify(row.source_rhs))throw new Error('Browser certificate disagrees with the saved study.');
 stage=0;$('case').value=formula;document.querySelectorAll('[data-rep]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.rep)===rep)));
 $('case-context').textContent=(row.kind==='paper_worked_example'?'Reconstructed worked example from paper page 4':row.kind==='complete_three_variable_family'?'Complete three-variable clause-subset family':'Authored scale diagnostic')+` · ${row.n} original variables · ${row.m} clauses · replicate ${rep+1}. No actual network configuration is used.`;
 $('note').value=notes.get(row.id)??readLocal(key())??'';$('note-status').textContent='';$('undo-note').hidden=!undoNotes.has(row.id);draw();
}
async function load(){
 $('loading').hidden=false;$('loading').textContent='Loading the registered cases…';$('retry').hidden=true;$('app').hidden=true;
 try{
  const response=await fetch('index.json',{cache:'no-cache'});if(!response.ok)throw new Error(`Index HTTP ${response.status}`);meta=await response.json();
  if(!('DecompressionStream' in window))throw new Error('This browser cannot decompress the saved study. The custom checker below still works.');
  const r=await fetch('study.json.gz',{cache:'no-cache'});if(!r.ok)throw new Error(`Study HTTP ${r.status}`);const bytes=await r.arrayBuffer();
  const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('');
  if(hash!==meta.compressed_sha256)throw new Error('Saved study hash mismatch');
  const decompressed=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));study=JSON.parse(await new Response(decompressed).text());
  if(study.records?.length!==1168||meta.validation?.status!=='pass')throw new Error('Unexpected study schema');
  const formulas=[...new Map(study.records.map(r=>[r.formula_id,r])).values()];
  $('case').innerHTML=formulas.map(r=>`<option value="${escape(r.formula_id)}">${escape(r.formula_id)} (${r.n} variables, ${r.m} ${r.m===1?'clause':'clauses'})</option>`).join('');
  selectCase('paper-worked',0);$('app').hidden=false;$('loading').hidden=true;
  $('custom-json').value=JSON.stringify({matrix:row.transmitted_matrix,rhs:row.transmitted_rhs},null,2);
  const cohorts=[['Paper example',4],['Small complete family',1020],['Authored scale checks',144]];
  $('cohort-chart').innerHTML=cohorts.map(([label,count])=>`<div class="cohort-row"><span>${label}</span><div class="cohort-bar"><span style="width:${count/1020*100}%"></span></div><strong>${count}</strong></div>`).join('');
  const mutations=['auxiliary_member','zero_anchor','rhs_increment','zero_original_column'];
  $('mutations').querySelector('tbody').innerHTML=mutations.map(name=>{const rows=study.mutations.filter(r=>r.mutation===name);return '<tr><th scope="row">'+name.replaceAll('_',' ')+'</th><td>'+rows.filter(r=>r.changed).length+'</td><td>'+rows.filter(r=>r.certificate.status==='source_compatible').length+'</td><td>'+rows.filter(r=>r.certificate.status!=='source_compatible').length+'</td></tr>';}).join('');
 }catch(error){$('loading').textContent=`The registered study could not load: ${error.message}. The local custom checker remains available.`;$('retry').hidden=false;$('app').hidden=true;}
}
function download(record,name){const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
$('retry').onclick=load;$('case').onchange=e=>selectCase(e.target.value);
document.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>selectCase(formula,Number(b.dataset.rep)));
$('worked').onclick=()=>selectCase('paper-worked',0);$('unsat').onclick=()=>selectCase('census-255',0);$('scale-case').onclick=()=>selectCase('authored-n8-m12-s3',0);
document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{stop();stage=Number(b.dataset.stage);draw();});
$('back-step').onclick=()=>{stop();stage=Math.max(0,stage-1);draw();};$('next-step').onclick=()=>{stop();stage=Math.min(4,stage+1);draw();};
$('play').onclick=()=>{if(timer){stop();return;}if(stage===4)return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){stage++;draw();return;}$('play').textContent='Stop calculation';stage++;draw();if(stage<4)timer=setInterval(()=>{stage=Math.min(4,stage+1);draw();},750);};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();},{threshold:.03}).observe($('workbench'));
$('save-note').onclick=()=>{notes.set(row.id,$('note').value);$('note-status').textContent=writeLocal(key(),$('note').value)?'Note saved on this device, separate from the study.':'Browser storage is unavailable. Export the note with the evidence to keep it.';};
$('clear-note').onclick=()=>{undoNotes.set(row.id,$('note').value);$('note').value='';notes.set(row.id,'');const ok=removeLocal(key());$('undo-note').hidden=false;$('note-status').textContent=ok?'Note cleared. You can undo this.':'Note cleared here; browser storage could not be updated.';};
$('undo-note').onclick=()=>{if(!undoNotes.has(row.id))return;$('note').value=undoNotes.get(row.id);notes.set(row.id,$('note').value);undoNotes.delete(row.id);$('undo-note').hidden=true;$('note-status').textContent='Note restored. Save it to keep it on this device.';};
$('export').onclick=()=>{const record=exportRecord(row.id,row.transmitted_matrix,row.transmitted_rhs,certificate,{first_outcomes:meta.first_outcomes_sha256,formulas:meta.formulas_sha256},$('note').value);record.viewed_stage=stage;download(record,`clear-matrix-${row.id}.json`);$('note-status').textContent='Evidence export created. The recorded data and your note remain separate.';};
$('load-example').onclick=()=>{if(!study){$('custom-result').textContent='Load the registered cases first, or paste your own supported matrix.';return;}custom=null;$('custom-export').hidden=true;$('custom-certificate').hidden=true;customOrigin='paper-example-custom-replay';const example=study.records[0];$('custom-json').value=JSON.stringify({matrix:example.transmitted_matrix,rhs:example.transmitted_rhs},null,2);$('custom-result').textContent='Paper example copied into the local checker. Submit it to calculate.';};
$('custom-form').onsubmit=event=>{event.preventDefault();custom=null;$('custom-export').hidden=true;$('custom-certificate').hidden=true;try{const input=JSON.parse($('custom-json').value);const result=inspect(input.matrix,input.rhs);custom=exportRecord(customOrigin,input.matrix,input.rhs,result,{source:customOrigin==='authored-policy-planning-not-study'?'Authored illustrative planning constraints; outside the frozen study.':customOrigin==='paper-example-custom-replay'?'Paper example replay in the custom checker.':'User input; outside the frozen study.'});$('custom-result').textContent=result.status==='reconstructed'?`Exact reconstruction succeeded: ${result.n} original variables, ${result.m} ${result.m===1?'clause':'clauses'}. ${result.mask_is_binary?'The inferred mask has binary entries.':'The inferred mask is nonbinary, outside the paper’s binary-mask choice.'} This result assumes the published auxiliary-column layout.`:`Unsupported layout: ${result.reason} Confidentiality has not been assessed.`;$('custom-export').hidden=false;if(result.status==='reconstructed'){$('custom-certificate').hidden=false;$('custom-matrix').querySelector('tbody').innerHTML=result.recovered_matrix.map((r,i)=>'<tr><th scope="row">'+(i+1)+'</th>'+r.map(v=>'<td>'+v+'</td>').join('')+'<td class="rhs">'+result.recovered_rhs[i]+'</td></tr>').join('');}}catch(error){$('custom-result').textContent=error instanceof SyntaxError?'The input is not valid JSON. Use an object with matrix and rhs arrays.':error.message;}};
$('custom-json').oninput=()=>{customOrigin='user-entered';custom=null;$('custom-export').hidden=true;$('custom-certificate').hidden=true;$('custom-result').textContent='Input changed. Inspect it again to refresh the certificate.';};
$('load-policy').onclick=()=>{custom=null;customOrigin='authored-policy-planning-not-study';$('custom-json').value=JSON.stringify({matrix:[[-1,1,1,-1,1,1,1,1,1,1],[0,0,0,-1,1,1,0,0,1,1]],rhs:[4,2]},null,2);$('custom-result').textContent='Authored planning example loaded. Variables: remote access, authentication, gateway, database export, ticket, VPN. Submit to inspect its transmission.';$('custom-export').hidden=true;$('custom-certificate').hidden=true;};
$('custom-export').onclick=()=>{if(custom)download(custom,'clear-matrix-custom.json');};
let scale=1;function size(change){scale=Math.max(.8,Math.min(2,Math.round((scale+change)*10)/10));document.documentElement.style.setProperty('--font-scale',scale);$('font-size').value=Math.round(scale*100)+'%';}$('font-less').onclick=()=>size(-.1);$('font-more').onclick=()=>size(.1);
const editable=[...document.querySelectorAll('[data-editable]')],originals=editable.map(e=>e.textContent);let editing=false,before=[];
try{const saved=JSON.parse(readLocal('clear-matrix-copy-v1'));if(Array.isArray(saved)&&saved.length===editable.length)saved.forEach((v,i)=>editable[i].textContent=v);}catch{}
function finish(save){if(!editing)return;editable.forEach((e,i)=>{e.contentEditable='false';if(!save)e.textContent=before[i];});editing=false;$('ui-edit-bar').hidden=true;if(save)writeLocal('clear-matrix-copy-v1',JSON.stringify(editable.map(e=>e.textContent)));$('edit-copy').focus();}
function edit(){stop();if(editing){finish(false);return;}before=editable.map(e=>e.textContent);editable.forEach(e=>e.contentEditable='true');editing=true;$('ui-edit-bar').hidden=false;editable[0].focus();}
$('edit-copy').onclick=edit;$('copy-save').onclick=()=>finish(true);$('copy-cancel').onclick=()=>finish(false);$('copy-reset').onclick=()=>{editable.forEach((e,i)=>e.textContent=originals[i]);removeLocal('clear-matrix-copy-v1');finish(true);};
$('source-open').onclick=()=>{stop();$('source-text').value='<!doctype html>\n'+document.documentElement.outerHTML;$('source-status').textContent='';$('ui-editor-modal').showModal();};$('source-close').onclick=()=>$('ui-editor-modal').close();$('source-copy').onclick=async()=>{try{await navigator.clipboard.writeText($('source-text').value);$('source-status').textContent='Source copied.';}catch{$('source-text').focus();$('source-text').select();$('source-status').textContent='Copy permission was unavailable; source selected for manual copying.';}};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='e'){e.preventDefault();edit();}if((e.ctrlKey||e.metaKey)&&e.key==='0'){e.preventDefault();scale=1;size(0);}if(e.key==='Escape'){stop();if(editing)finish(false);}});
$('theme').onclick=()=>{const dark=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=dark?'dark':'light';$('theme').textContent=dark?'Light':'Dark';};
const grip=$('toolbar-grip'),toolbar=$('ui-toolbar');let drag;
grip.onpointerdown=e=>{const r=toolbar.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,left:r.left,top:r.top};grip.setPointerCapture(e.pointerId);};
grip.onpointermove=e=>{if(!drag)return;toolbar.style.right='auto';toolbar.style.bottom='auto';toolbar.style.left=Math.max(5,Math.min(innerWidth-toolbar.offsetWidth-5,drag.left+e.clientX-drag.x))+'px';toolbar.style.top=Math.max(5,Math.min(innerHeight-toolbar.offsetHeight-5,drag.top+e.clientY-drag.y))+'px';};grip.onpointerup=()=>drag=null;grip.onpointercancel=()=>drag=null;
grip.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();const r=toolbar.getBoundingClientRect();toolbar.style.right='auto';toolbar.style.bottom='auto';toolbar.style.left=Math.max(5,Math.min(innerWidth-toolbar.offsetWidth-5,r.left+({ArrowLeft:-12,ArrowRight:12}[e.key]||0)))+'px';toolbar.style.top=Math.max(5,Math.min(innerHeight-toolbar.offsetHeight-5,r.top+({ArrowUp:-12,ArrowDown:12}[e.key]||0)))+'px';};
load();
