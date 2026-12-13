'use strict';
const $=id=>document.getElementById(id);
const key='ge.azure.preview.v2';
const embedded=new URLSearchParams(location.search).has('panel');
const root=document.documentElement;
root.classList.toggle('embedded',embedded);
const theme=()=>root.classList.toggle('dark',embedded
  ? new URLSearchParams(location.search).get('theme')==='dark'
  : matchMedia('(prefers-color-scheme:dark)').matches);
theme();
if(!embedded)matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
const prices={ch:{a:5.252},we:{a:4.775,t:.658},ne:{a:4.408,t:.587}};
const machines={a:'Standard_NC24ads_A100_v4',t:'Standard_NC4as_T4_v3'};
const stages=['Queued','Preparing compute','Running','Verifying outputs','Completed'];
const help=[
 'The project has accepted the request. Azure capacity may still be unavailable.',
 'The node is starting. No training progress has been reported.',
 'The example job is running. Advance to inspect the next event.',
 'The job ended. Check the returned files before showing success.',
 'The example receipt is ready. No model ran and no GPU was billed.'];
const titleFor=template=>template==='check'?'GPU compatibility check · v1':'Vision training benchmark · v2';
const places={ch:'Switzerland North',we:'West Europe',ne:'North Europe'};
const profile=k=>k==='a'?'A100':'T4';
const rateFor=record=>prices[record.region][record.sku];
const cash=amount=>'$'+(Math.round((amount+Number.EPSILON)*100)/100).toFixed(2);
const hold=job=>Math.ceil(rateFor(job)*(job.hours+.25)*100)/100;
const records=()=>s.records;
const budget=()=>{
 const spent=records().reduce((sum,j)=>sum+j.cost,0);
 const pending=s.job&&!s.job.archived?hold(s):0;
 return {spent,pending,free:Math.max(0,s.cap-spent-pending)};
};
const historyExample=(id,mins)=>({id,template:'vision',region:'ch',sku:'a',hours:1,minutes:mins,cost:5.252*mins/60,status:'Completed',input:'synthetic-images-v1'});
const initial=()=>({scenario:'ok',region:'ch',sku:'a',hours:2,template:'check',job:null,view:'runner',cap:50,paused:false,revoked:false,
 records:[historyExample('DEMO-002',36),historyExample('DEMO-001',48)],activity:['Two sample receipts recorded','Researcher access approved']});
let comparison=[];
function audit(text){s.activity.unshift(text)}
function newEl(tag,txt,cl){const node=document.createElement(tag);node.textContent=txt;if(cl)node.className=cl;return node}
function pivot(view){s.view=view;comparison=[];render();$(view).focus({preventScroll:true});if(embedded)window.scrollTo(0,0)}
function exportJson(name,data){
 const a=document.createElement('a');a.download=name+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function compare(){
 const rows=records().filter(r=>comparison.includes(r.id));const panel=$('compare');
 panel.replaceChildren();panel.hidden=!rows.length;if(!rows.length)return;
 if(rows.length<2){panel.textContent='Choose a second completed example to compare.';return}
 const [a,b]=rows;
 const compatible=a.template===b.template&&a.input===b.input;
 panel.append(newEl('h3',compatible?'Run comparison · illustrative':'Different experiments'));
 const boxes=newEl('div','','twovalues');
 for(const r of rows){
  const box=newEl('div','');box.append(newEl('b',r.id),newEl('small',profile(r.sku)+' · '+places[r.region]),newEl('small',r.minutes+' example VM-min · '+cash(r.cost)));
  boxes.append(box);
 }
 panel.append(boxes);
 panel.append(newEl('p',compatible?'Same template and input version. The difference is '+Math.abs(a.minutes-b.minutes)+' VM-min and '+cash(Math.abs(a.cost-b.cost))+'. These times are examples only.':'Template or input versions differ. Matching runs are required for a meaningful comparison.','small'));
}
function drawTeam(access){
 const owner=s.view==='owner',history=s.view==='history';
 const {spent,pending,free}=budget();
 $('team').hidden=s.view==='runner';$('work').hidden=s.view!=='runner';
 $('runner').textContent=s.job?'Current run':'Run setup';
 for(const view of ['runner','owner','history'])$(view).setAttribute('aria-pressed',String(s.view===view));
 $('allowance').textContent=access&&!owner?'Project access required':cash(free)+' available · '+cash(s.cap)+' monthly demo budget';
 if(!owner&&!history)return;
 const intro=$('teamIntro'),rows=$('historyRows');intro.replaceChildren();rows.replaceChildren();
 $('compare').hidden=true;$('policy').hidden=!owner;rows.hidden=!history;
 if(history&&access){intro.append(newEl('h2','Run history unavailable'),newEl('p','The researcher needs project access. Switch to the approved scenario or restore access in Owner preview.','small'));return}
 intro.append(newEl('h2',owner?'Project controls · Owner simulation':'My runs'),newEl('p',owner?'Project-funded workspace · Example month · 1 active job allowed. Only owners would see these controls in production.':'Example records for this researcher. Compare two finished runs, or reuse their settings for a new review.','small'));
 if(owner){
  const stats=newEl('div','','row inset');
  for(const [label,n] of [['Example use',spent],['Reserved',pending],['Available',free]]){const metric=newEl('div','','metric');metric.append(newEl('small',label),newEl('b',cash(n)));stats.append(metric)}
  intro.append(stats);
  $('cap').value=String(s.cap);
  $('pause').textContent=s.paused?'Resume submissions':'Pause new runs';
  $('paused').textContent=s.paused?'New submissions are paused. Existing work continues.':'The app checks this allowance before accepting work. Azure billing can exceed it.';
  $('accessToggle').textContent=s.revoked?'Restore run access':'Revoke run access';
  $('audit').replaceChildren(...s.activity.slice(0,10).map(item=>newEl('div',item)));
  return;
 }
 if(s.job&&!s.job.archived){
  const current=newEl('div','','pair inset');const btn=newEl('button','View run');btn.onclick=()=>pivot('runner');current.append(newEl('b',s.job.id+' · '+statusOf(s.job)),btn);rows.append(current);
 }
 for(const j of records()){
  const row=newEl('div','','jobrow'),record=newEl('div','','record');
  record.append(newEl('strong',titleFor(j.template)),newEl('small',j.id+' · '+j.status+' · '+profile(j.sku)+' · '+places[j.region]),newEl('small',j.input+' · '+j.minutes+' example VM-min · '+cash(j.cost)));
  row.append(record);
  if(j.status==='Completed'){
    const label=newEl('label','Compare');const box=newEl('input','');box.type='checkbox';box.checked=comparison.includes(j.id);box.setAttribute('aria-label','Compare '+j.id);
    box.onchange=()=>{comparison=comparison.filter(id=>id!==j.id);if(box.checked)comparison=[...comparison,j.id].slice(-2);for(const c of rows.querySelectorAll('input'))c.checked=comparison.includes(c.value);compare()};
    box.value=j.id;label.prepend(box);row.append(label);
  }
  const reuse=newEl('button','Reuse setup');reuse.disabled=!!s.job&&!s.job.archived;
  reuse.onclick=()=>{Object.assign(s,{job:null,region:j.region,sku:j.sku,template:j.template,hours:j.hours,scenario:'ok'});pivot('runner')};
  row.append(reuse);rows.append(row);
 }
 compare();
}
for(const view of ['runner','history','owner'])$(view).onclick=()=>pivot(view);
$('cap').onchange=e=>{s.cap=Number(e.target.value);audit('Monthly example allowance set to '+cash(s.cap));render()};
$('pause').onclick=()=>{s.paused=!s.paused;audit(s.paused?'Owner paused new submissions':'Owner restored submissions');render()};
$('accessToggle').onclick=()=>{s.revoked=!s.revoked;audit(s.revoked?'Owner revoked researcher access':'Owner restored researcher access');render()};
$('export').onclick=()=>exportJson('copilot-project-demo',{simulation:true,billable:false,monthlyAllowanceUSD:s.cap,budget:budget(),activity:s.activity,examples:records()});
$('template').onchange=e=>{s.template=e.target.value;render()};
function archive(){
 const j=s.job;
 if(!j||j.archived)return;
 const minutes=j.cancelled?3:s.template==='check'?7:39;
 const receipt={id:j.id,template:s.template,input:s.template==='check'?'synthetic-check-v1':'synthetic-images-v1',region:s.region,sku:s.sku,hours:s.hours,status:statusOf(j),minutes,cost:rateFor(s)*minutes/60};
 s.records.unshift(receipt);j.archived=true;
 audit(j.id+' · '+receipt.status+' · example usage reconciled '+cash(receipt.cost));
}
function blocked(){return s.revoked||s.paused||!['ok','output'].includes(s.scenario)||hold(s)>budget().free+0.00001}
let s=initial();
try{
 const saved=JSON.parse(sessionStorage.getItem(key));
 if(saved&&prices[saved.region]?.[saved.sku]&&Number.isInteger(saved.hours)&&saved.hours>=1&&saved.hours<=8)s=saved;
}catch{}
let action='';
const statusOf=j=>j.cancelled?'Cancelled':j.cancelling?'Cancel requested':j.phase===4&&s.scenario==='output'?'Results incomplete':stages[j.phase];
function render(){
 const j=s.job,done=!!j&&(j.phase===4||j.cancelled),access=s.revoked||['login','denied'].includes(s.scenario);
 drawTeam(access);
 $('template').value=s.template;
 $('description').textContent=s.template==='check'?'Test GPU access and result delivery with synthetic input. The current campaign stays local.':'Example heavy-model job with synthetic images · input v1. No campaign documents or custom code.';
 $('reserve').textContent=cash(hold(s));
 $('scenario').value=s.scenario;$('scenario').disabled=!!j&&!done;
 $('region').value=s.region;$('t4').disabled=s.region==='ch';$('sku').value=s.sku;
 $('hours').value=s.hours;
 const region=$('region').selectedOptions[0].textContent;
 const rate=prices[s.region][s.sku],hours=s.hours;
 const money='$'+(Math.round((rate*hours+Number.EPSILON)*100)/100).toFixed(2);
 $('duration').textContent=hours+(hours===1?' hour':' hours');
 $('hours').setAttribute('aria-valuetext',$('duration').textContent);
 $('price').textContent=money;
 $('math').textContent=hours+' h × $'+rate.toFixed(3)+'/h';
 $('place').textContent=region;
 $('gpu').textContent=s.sku==='a'?'1 × A100 · 80 GB':'1 × T4 · 16 GB';
 $('regionNote').textContent=s.region==='ch'?'The Swiss example includes only the A100. Compare European rates by changing the region.':'Price comparison only. An administrator approves the production region and hardware.';
 $('rate').textContent=machines[s.sku]+' · '+region+' · $'+rate.toFixed(3)+' per VM-hour.';
 $('user').textContent=access?(s.scenario==='login'?'Signed out':'No access'):'Approved';
 $('user').className=access?'tag warn':'tag yes';
 $('decision').hidden=!!j||access;$('finished').hidden=!done||access;
 $('access').hidden=!access;$('settings').hidden=!!j||access;$('monitor').hidden=!j||access;
 $('signin').hidden=s.revoked||s.scenario!=='login';
 $('accessTitle').textContent=s.scenario==='login'&&!s.revoked?'Sign in to use project compute':'Access is limited to approved users';
 $('accessInfo').textContent=s.revoked?'The project owner revoked your run access. An owner can restore access from the simulated controls.':s.scenario==='login'?'Production would use Microsoft Entra ID. This screen uses a sample identity.':'A project administrator must grant the runner role. The browser and local options remain available. Change the preview scenario to continue.';
 $('quota').textContent=access?'Requires sign-in and access':s.scenario==='quota'?'Unavailable · example':'Available · example';
 $('review').disabled=blocked();
 $('notice').hidden=true;$('notice').className='notice';
 $('priceLabel').textContent=j?'Original estimate':'Compute estimate';
 if(!j&&!access&&(s.paused||hold(s)>budget().free+0.00001)){
   $('notice').hidden=false;
   $('notice').textContent=s.paused?'The owner paused new runs. Existing work can finish.':'Insufficient project allowance. Shorten the timeout or ask the owner to review funding.';
 }else if(s.scenario==='quota'){
   $('notice').hidden=false;
   $('notice').textContent='Submission blocked. This example needs '+(s.sku==='a'?24:4)+' free Azure ML family vCPUs. Ask the project owner to check quota. There is no automatic region switch.';
 }
 if(j){
   const status=statusOf(j);
   $('state').textContent=j.disconnected?'Connection lost':status;
   $('runId').textContent=j.id;
   $('live').textContent=j.disconnected?'Offline preview':'Simulation';
   $('explain').textContent=j.disconnected?'The job may still be running. Reconnect to the same ID without a second submission.':j.cancelling?'Waiting for Azure confirmation. Compute may still be billed.':j.cancelled?'Cancellation confirmed in the preview. A retry requires a new cost review.':status==='Results incomplete'?'The example job ended, but its manifest is missing. No measured result is available.':help[j.phase];
   $('steps').replaceChildren();
   stages.forEach((name,i)=>{
     const li=document.createElement('li'),icon=document.createElement('span');
     const past=i<j.phase||(j.phase===4&&s.scenario!=='output'&&!j.cancelled);
     icon.className='dot';icon.textContent=past?'✓':String(i+1);
     li.className=past?'past':i===j.phase&&!j.cancelled?'current':'';
     if(li.className==='current')li.setAttribute('aria-current','step');
     li.append(icon,document.createTextNode(i===j.phase&&!j.disconnected?status:name));
     $('steps').append(li);
   });
   $('events').textContent=j.events.join('\n');
   $('disconnect').hidden=done;$('disconnect').textContent=j.disconnected?'Reconnect':'Disconnect';
   $('cancel').hidden=done||j.cancelling||j.disconnected||j.phase===3;
   $('next').hidden=done||j.disconnected;
   if(done){
     $('notice').hidden=false;
     $('notice').textContent=status==='Completed'?'Example receipt only. No measured metrics, model weights or actual cost.':status==='Results incomplete'?'Results withheld. Check the artifact contract before retrying.':'No further activity. The estimate is not an invoice.';
     if(status==='Completed')$('notice').className='notice flash';
   }
 }
 try{sessionStorage.setItem(key,JSON.stringify(s))}catch{}
}
function reset(){s=initial();comparison=[];render()}
$('reset').onclick=reset;
$('scenario').onchange=e=>{s.job=null;s.scenario=e.target.value;s.view='runner';comparison=[];render()};
$('signin').onclick=()=>{s.scenario='ok';render();$('review').focus()};
$('region').onchange=e=>{s.region=e.target.value;if(!prices[s.region][s.sku])s.sku='a';render()};
$('sku').onchange=e=>{s.sku=e.target.value;render()};
$('hours').oninput=e=>{s.hours=Number(e.target.value);render()};
function showConfirm(mode){
 action=mode;const start=mode==='submit';
 $('modalTitle').textContent=start?'Review Azure run':'Cancel this run?';
 $('modalInfo').textContent=start?'The project subscription would pay for this run. This preview makes no network request.':'Closing the tab leaves a cloud job running. Request cancellation and wait for confirmation.';
 $('modalDetails').textContent=start?titleFor(s.template)+' · Synthetic input · '+$('place').textContent+' · '+$('gpu').textContent+' · '+$('duration').textContent+' · '+$('price').textContent+' estimated compute. Reserve '+cash(hold(s))+' from the project allowance. No notes or attachments.':s.job.id+' · Costs may accrue until the node stops.';
 $('accept').textContent=start?'Simulate submission':'Request cancellation';
 $('accept').className=start?'primary':'danger';
 $('confirm').showModal();$('back').focus({preventScroll:true});
}
$('review').onclick=()=>showConfirm('submit');
$('cancel').onclick=()=>showConfirm('cancel');
$('back').onclick=()=>$('confirm').close();
$('accept').onclick=()=>{
 if(!$('confirm').open)return;
 $('confirm').close();
 if(action==='submit'&&!s.job&&!blocked()){
   s.job={id:'DEMO-'+Date.now().toString(36).toUpperCase(),phase:0,events:['01  Queued'],cancelling:false,cancelled:false,disconnected:false};
   audit(s.job.id+' · example submission · '+titleFor(s.template));
 }else if(action==='cancel'&&s.job&&s.job.phase<3){
   s.job.cancelling=true;log(statusOf(s.job));
 }else return;
 render();$('next').focus({preventScroll:true});
 if(embedded)window.scrollTo(0,0);
};
function log(text){const events=s.job.events;events.push(String(events.length+1).padStart(2,'0')+'  '+text)}
$('disconnect').onclick=()=>{
 const j=s.job;j.disconnected=!j.disconnected;
 log(j.disconnected?'Client disconnected':'Reconnected to '+j.id);
 render();
};
$('next').onclick=()=>{
 const j=s.job;
 if(!j||j.disconnected||j.cancelled||j.phase===4)return;
 if(j.cancelling){j.cancelling=false;j.cancelled=true}else j.phase++;
 log(statusOf(j));if(j.cancelled||j.phase===4)archive();render();
 if(j.cancelled||j.phase===4)$('download').focus();
};
$('again').onclick=()=>{s.job=null;render();$('region').focus()};
$('download').onclick=()=>{
 const j=s.job;
 const data={simulation:true,provider:'local-preview',billable:false,measured:false,runId:j.id,template:titleFor(s.template),status:statusOf(j),region:$('place').textContent,sku:machines[s.sku],timeoutHours:s.hours,retailUsdPerHour:prices[s.region][s.sku],computeEstimateUSD:Math.round(prices[s.region][s.sku]*s.hours*1000)/1000,actualCostUSD:null,metrics:null,events:j.events};
 const a=document.createElement('a');a.download=j.id+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
render();
// A cold page can paint before this script arrives. Reveal the controls
// only after the saved state and all event handlers are ready.
$('startup').hidden=true;
$('simulation').hidden=false;
