const B=['Hospital','Hotel','Resort','Commercial','Residential','Apartment','Governmental','Office','Mall','Industrial','School / College'].map(x=>x);
const PR=['HVAC','Elevators','Ducting','MEP','VRF','Chiller','Air Conditioners','EPF'];
const TASK=['Visit','Meet','Call','Message','Send quotation','Send profile / catalogue','Follow up','Site survey','Collect BOQ'];
const person=['person','Contact person'],phone=['phone','Contact no.','tel'],job=['designation','Profession / designation'],bt=['building','Building type',{list:B}],co=['company','Company name'],pj=['project','Project name'],site=['address','Site location'],off=['office','Company address'],pr=['product','Product',{list:PR}],fu=['follow','Task date','date'],tk=['task','Assign task',['No task assigned',...TASK]],rm=['remarks','Remarks','area'];
const TEAM=[],ADD='+ Add new person',LEAD=['lead','Lead / entered by',TEAM];
const PUR=['New lead','Follow-up','Send quotation / profile','Collect BOQ / site survey'],MET=['Visit','Call','Message / WhatsApp','Office meeting'];
const kind=r=>[r.purpose,r.method||'Visit'].filter(Boolean).join(' · ');
const V=[['date','Date','date'],LEAD,['purpose','Purpose',PUR],['method','Method',MET],person,phone,job,bt,co,pj,site,off,pr,['discussion','Discussion summary','area'],['samples','Samples / brochure'],['next','Next action'],tk,fu,rm];
const Q=[LEAD,person,phone,pj,bt,pr,['capacity','Capacity'],['qdate','Quotation date'],['value','Estimated value'],['prob','Probability'],['status','Status',['Working on QTN','Quotation sent','Waiting for result','Need to follow up','Waiting for client response','Won','Lost',"Didn't quote"]],['tender','Expected tender'],tk,fu,rm];
const P=[['next','Task name'],['task','Task type',TASK],['lead','Name',TEAM],['date','Task date','date'],person,phone,co,pj,site,rm];
const S={visit:[V,'Activity'],quote:[Q,'Quotation'],plan:[P,'Task']};
const get=(k,d)=>JSON.parse(localStorage.getItem(k))??d,put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let db=get('visits',[]).map(r=>(r.task==='No next task'&&(r.task=''),r.building||=r.work,r)),cfg=get('cfg',{name:'Vivek',url:'',key:''}),busy=false,note='';
function cap(n){return String(n||'').trim().toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase())}
function team(){const base=cfg.people?cfg.people.map(p=>p.name):(cfg.team||'').split(',');const a=cfg.admin===false?[cfg.name]:[...base,cfg.name,...db.map(r=>r.lead)];TEAM.splice(0,99,...new Set(a.map(cap).filter(Boolean)))}
function label(n){const p=(cfg.people||[]).find(x=>cap(x.name)===cap(n));return p?`${n} (${p.role})`:n}
team();let sel='';let back=()=>home();
const nice=n=>n?cap(n):'Not set';
const $=s=>document.querySelector(s),m=$('#m');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const iso=d=>d.toLocaleDateString('en-CA'),today=()=>iso(new Date());
const of=t=>db.filter(r=>!r.deleted&&(r.type||'visit')===t);
const find=id=>db.find(r=>r.id===id);
function status(){$('#st').textContent=(navigator.onLine?'Online':'Offline')+', '+db.filter(r=>r.dirty).length+' waiting to sync. '+note}
let tt;function toast(t){const x=$('#toast');x.textContent=t;x.className='show';clearTimeout(tt);tt=setTimeout(()=>x.className='',1800)}
document.querySelector('nav')?.addEventListener?.('click',e=>{if(e.target.tagName==='BUTTON')for(const b of e.currentTarget.children)b.classList.toggle('on',b===e.target)});
function commit(r){setTimeout(()=>toast('Saved'),0);r.updated=Date.now();r.dirty=true;put('visits',db);status();sync()}
const btn=(t,f)=>`<button class="b" onclick="${f}">${t}</button>`;
function card(r,view){const t=r.type||'visit',due=isDue(r),id=esc(r.id);
 const head=[r.project||r.company,r.address,r.phone].filter(Boolean).map(esc).join('<br>');
 return `<div class="c${due?' due':''}"><b>${esc((t==='plan'&&r.next)||r.person||r.company||r.project||'(No name)')}</b><br>${t==='plan'&&r.next&&r.person?esc(r.person)+'<br>':''}${head}<br><small>${esc([t==='visit'&&kind(r),r.by&&(t==='plan'||r.follow)?'':r.lead,t==='plan'&&r.task,r.date||r.qdate,r.status,r.value].filter(Boolean).join(', '))}${r.follow?`<br>${esc(r.task||'Follow up')} on ${esc(r.follow)}${due?' (due)':''}`:''}</small>${r.by&&(t==='plan'||r.follow)?`<br><small>Assigned by ${esc(r.by)} → to ${esc(r.lead)}</small>`:''}<div class="a">${r.deleted?btn('Restore',`trash('${id}')`)+(cfg.admin===false?'':btn('Delete permanently',`purge('${id}')`)):btn('Call',`dial('${id}')`)+btn('WhatsApp',`dial('${id}',1)`)+btn('Edit',`edit('${t}','${id}')`)+btn('Follow-up',`follow('${id}')`)+(t==='plan'?btn(r.done?'Not done':'Done',`done('${id}')`):btn('+ Quotation',`quoteFrom('${id}')`))+btn('Delete',`trash('${id}')`)+`<div class="two">${btn('View details',`details('${id}')`)}${btn('Share',`shareOne('${id}')`)}</div>`}</div></div>`}
function dial(id,wp){const r=find(id);if(!String(r.phone||'').replace(/\D/g,'')){alert('No phone number yet. Add it and save.');return edit(r.type||'visit',id)}
 location.href=wp?'https://wa.me/'+wa(r.phone):'tel:'+String(r.phone).replace(/[^\d+]/g,'')}
const isDue=r=>r.type==='plan'?!r.done&&r.date<=today():!r.done&&!!r.follow&&r.follow<=today();
const wa=p=>{const d=String(p).replace(/\D/g,'');return d.length===10?'977'+d:d};
function done(id){const r=find(id);r.done=r.done?'':'yes';commit(r);back()}
function quoteFrom(id){const v=find(id),r={type:'quote',lead:v.lead||cfg.name};for(const k of ['person','phone','project','building','product','company','address'])r[k]=v[k];edit('quote','',r)}
const cards=a=>a.map(r=>card(r)).join('')||'<p>Nothing here yet.</p>';
function home(){back=home;const due=db.filter(r=>!r.deleted&&isDue(r)),v=of('visit');
 m.innerHTML=`<div class="s"><button onclick="list('visit')"><b>${v.length}</b>Activities</button><button onclick="list('quote')"><b>${of('quote').length}</b>Quotations</button><button onclick="$('#due').scrollIntoView({behavior:'smooth'})"><b>${due.length}</b>Due</button></div><p>${btn('+ Activity',"edit('visit')")}${btn('+ Quotation',"edit('quote')")}${btn('+ Task',"edit('plan')")}</p><h3 id="due">Tasks due</h3>${cards(due)}<h3>Upcoming tasks</h3>${cards(of('plan').filter(r=>!r.done&&r.date>today()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5))}<h3>Recent activities</h3>${cards(v.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5))}`}
const countText=(x,y,q,w)=>!q?`${y} ${w}`:x?`${x} of ${y} ${w}`:`No matches in ${y} ${w}`;
function list(t){back=()=>list(t);m.innerHTML=`${btn('+ New',`edit('${t}')`)}${t==='visit'?btn('Tasks',"list('plan')"):''}<input id="q" placeholder="Search anything"><div class="bar"><label><input type="checkbox" id="x"> Show Trash</label><b id="n"></b></div><div id="l"></div>`;
 const draw=()=>{const s=$('#q').value.toLowerCase(),all=db.filter(r=>(r.type||'visit')===t&&r.deleted!=='purged'&&!!r.deleted===!!$('#x').checked),a=all.filter(r=>Object.values(r).join(' ').toLowerCase().includes(s));
  $('#n').textContent=countText(a.length,all.length,s,t==='quote'?'quotations':t==='plan'?'tasks':'activities');$('#l').innerHTML=cards(a.sort((x,y)=>(y.date||y.qdate||'').localeCompare(x.date||x.qdate||'')))};
 $('#q').oninput=$('#x').onchange=draw;draw()}
const low=x=>String(x||'').trim().toLowerCase();
const ckey=r=>low(r.person||r.company)+'|'+low(r.project||r.company);
const people=()=>db.filter(r=>!r.deleted&&r.type!=='plan');
function customers(){back=customers;const g={},text={};people().forEach(r=>{const k=ckey(r);g[k]=r;text[k]=(text[k]||'')+' '+Object.values(r).join(' ').toLowerCase()});
 m.innerHTML='<h3>Customers</h3><input id="q" placeholder="Search name, project, location, address, phone"><div class="bar"><b id="n"></b></div><div id="l"></div>';
 const draw=()=>{const q=$('#q').value.toLowerCase();const hit=Object.keys(g).filter(k=>text[k].includes(q));$('#n').textContent=countText(hit.length,Object.keys(g).length,q,'customers');$('#l').innerHTML=hit.map(k=>g[k]).sort((a,b)=>low(a.person||a.company||a.project).localeCompare(low(b.person||b.company||b.project))).map(r=>card(r)).join('')||'<p>Nothing here yet.</p>'};
 $('#q').oninput=draw;draw()}
function details(id){const r=find(id),a=db.filter(x=>!x.deleted&&(ckey(x)===ckey(r)||(r.phone&&x.phone===r.phone)));
 m.innerHTML=btn('Back','back()')+a.map(x=>`<div class="c open"><b>${S[x.type||'visit'][1]}</b>`+[...S[x.type||'visit'][0],['by','Assigned by'],['history','Follow-up history']].filter(([k])=>x[k]).map(([k,l])=>`<div style="white-space:pre-line;margin-top:6px"><small>${l}</small><br>${esc(x[k])}</div>`).join('')+`<div class="a">${btn('Edit',`edit('${x.type||'visit'}','${esc(x.id)}')`)}${btn('Share',`shareOne('${esc(x.id)}')`)}</div></div>`).join('');scrollTo(0,0)}
let openY=0;const shut=()=>document.querySelectorAll?.('.c.open').forEach(c=>c.classList.remove('open'));
addEventListener('click',e=>{if(e.target.closest('.a'))return;const c=e.target.closest('.c'),was=c&&c.classList.contains('open');shut();if(c&&!was){c.classList.add('open');openY=scrollY}});
addEventListener('scroll',()=>{if(Math.abs(scrollY-openY)>40)shut()},{passive:true});
const opts=(a,v,lead)=>a.map(o=>`<option value="${esc(o)}"${o===v?' selected':''}>${esc(lead?label(o):o)}</option>`).join('');
function pick(k,y,cur){const v=cur||{lead:cap(cfg.name),purpose:'New lead',method:'Visit',task:'No task assigned'}[k]||y[0];const a=[...new Set([...y,k==='lead'?cap(v):v])];return `<select name="${k}" required>${opts(a,k==='lead'?cap(v):v,k==='lead')}</select>`}
addEventListener('change',e=>{const x=e.target;if(x.value!==ADD)return;const n=cap(prompt('Name of the new lead person'));
 if(n){cfg.team=[...new Set([...TEAM,n])].join(', ');put('cfg',cfg);team();x.add(new Option(n,n),x.options[x.options.length-1]);x.value=n}else x.value=cap(cfg.name)});
function edit(t,id,seed){const r=find(id)||seed||{type:t,date:t==='quote'?'':today(),lead:cfg.name,purpose:'New lead'};
 m.innerHTML=btn('Back','back()')+`<h3>${S[t][1]}</h3><form id="f">`+S[t][0].map(([k,l,y])=>`<label>${k==='lead'&&t==='plan'?'Name':l}${y==='area'?`<textarea name="${k}">${esc(r[k])}</textarea>`:Array.isArray(y)&&t==='plan'?(k==='task'?`<select name="task">${opts(TASK,r.id?r.task:'Follow up')}<option value=""${r.id&&!TASK.includes(r.task)?' selected':''}>Empty</option></select>`:`<select name="${k}" required>${opts([...new Set([...(cfg.people?cfg.people.map(p=>cap(p.name)):y),cap(r.lead||cfg.name)])],cap(r.lead||cfg.name))}</select>`):Array.isArray(y)?pick(k,k==='lead'&&t==='plan'&&cfg.people?cfg.people.map(p=>cap(p.name)):y,k==='task'&&t==='plan'?(TASK.includes(r.task)?r.task:'Follow up'):r[k]):y&&y.list?`<input name="${k}" list="l_${k}" value="${esc(r[k])}"><datalist id="l_${k}">${y.list.map(o=>`<option value="${o}">`).join('')}</datalist>`:`<input name="${k}" type="${y||'text'}" value="${esc(r[k])}"${k==='date'||(k==='next'&&t==='plan')||(k==='person'&&t!=='plan')?' required':''}>`}</label>`).join('')+'<button class="b">Save</button><button type="button" class="b" id="clr">Clear form</button>'+btn('Cancel','back()')+'</form>';
 scrollTo(0,0);
 const f=$('#f');
 $('#clr').onclick=()=>{if(!confirm('Clear all fields?'))return;for(const i of f.elements)if(i.name&&i.name!=='date'&&i.name!=='lead')i.value=i.tagName==='SELECT'?i.options[0].value:''};
 f.onchange=e=>{if(e.target.name!=='phone'||!e.target.value)return;const o=db.find(x=>x.phone===e.target.value&&x.id!==r.id&&!x.deleted);if(!o)return;
  for(const k of ['person','designation','company','project','building','address','office']){const i=f.elements[k];if(i&&!i.value&&o[k])i.value=o[k]}};
 f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));if(v.lead===ADD)return alert('Choose a lead person');if('person' in v&&t!=='plan'&&!v.person.trim())return alert('Enter the contact person');if(t!=='plan')v.task=v.follow?(v.task==='No task assigned'?'Follow up':v.task):'';if((t==='plan'||v.follow)&&(!r.id||cap(r.lead)!==cap(v.lead)))r.by=cap(cfg.name);Object.assign(r,v);if(!r.id){r.id=crypto.randomUUID();db.push(r)}commit(r);list(t)}}
function follow(id){const o=find(id),sel2=(n,a,v)=>`<select id="${n}">${a.map(x=>`<option${x===v?' selected':''}>${x}</option>`).join('')}</select>`;
 m.innerHTML=btn('Back','back()')+`<h3>Follow-up: ${esc(o.person||o.company||o.project)}</h3><label>Date<input type="date" id="dt" value="${today()}"></label><label>Lead / done by${`<select id="ld">${opts(TEAM,cap(cfg.name),true)}</select>`}</label><label>Purpose${sel2('pu',PUR,'Follow-up')}</label><label>Method${sel2('me',MET,'Call')}</label><label>What was discussed<textarea id="n"></textarea></label><label>Assign task${sel2('tk',TASK,'Follow up')}</label><label>Task date (leave empty if none)<input type="date" id="d"></label><button class="b save">Save</button>`+btn('Cancel','back()');
 m.querySelector('.save').onclick=()=>{const r={id:crypto.randomUUID(),type:'visit',date:$('#dt').value||today(),lead:$('#ld').value===ADD?cap(cfg.name):$('#ld').value,purpose:$('#pu').value,method:$('#me').value,discussion:$('#n').value,follow:$('#d').value};
  r.task=r.follow?$('#tk').value:'';if(r.follow)r.by=cap(cfg.name);r.next=r.task;for(const k of ['person','phone','designation','company','project','building','address','office','product'])r[k]=o[k]||'';
  db.push(r);o.done='yes';commit(o);commit(r);back()}}
function trash(id){const r=find(id);if(r.deleted){r.deleted='';commit(r);return back()}
 const d=document.createElement('div');d.className='ov';
 d.innerHTML=`<div class="c"><b>Delete this entry?</b><button class="b" data-a="t">Move to Trash</button>${cfg.admin===false?'':'<button class="b red" data-a="p">Delete permanently</button>'}<button class="b grey" data-a="c">Cancel</button></div>`;
 d.onclick=e=>{const a=e.target.dataset?.a;if(!a&&e.target!==d)return;d.remove();if(a==='t'){r.deleted='yes';commit(r);back()}if(a==='p')purge(id)};
 document.body.append(d)}
function purge(id){const r=find(id);if(!confirm('Delete permanently? This cannot be undone.'))return;
 for(const k of Object.keys(r))if(!['id','type','lead','by'].includes(k))delete r[k];r.deleted='purged';commit(r);back()}
function shareText(r){const t=r.type||'visit';return '*Emizen CRM - '+S[t][1]+'*\n'+[...S[t][0],['by','Assigned by'],['history','Follow-up history']].filter(([k])=>r[k]&&r[k]!=='No task assigned').map(([k,l])=>l+': '+r[k]).join('\n')}
async function shareOne(id){const text=shareText(find(id));
 if(!window.Android&&navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}
 location.href='https://wa.me/?text='+encodeURIComponent(text)}
const cols={visit:['date','company','person','designation','phone','project','address','discussion','product','samples','next','follow'],quote:['lead','person','project','work','product','capacity','qdate','value','prob','status','tender','remarks']};
function reports(){back=reports;team();if(cfg.admin===false)sel=cap(cfg.name);setTimeout(()=>{const w=$('#who');if(w)w.onchange=()=>sel=w.value});m.innerHTML=`<h3>Print or share</h3><label>Person<select id="who">${cfg.admin===false?'':'<option value="">Everyone</option>'}${opts(TEAM,sel,true)}</select></label><label>Date<input type="date" id="d" value="${today()}"></label><div class="g">${btn('Print Daily Report',"daily($('#d').value)")}${btn('Share Daily Report PDF',"daily($('#d').value,1)")}${btn('Print Recent Report','recent()')}${btn('Share Recent Report PDF','recent(1)')}</div><label>Month<input type="month" id="mo" value="${today().slice(0,7)}"></label><div class="g one">${btn('Print Monthly Beat Plan',"beat($('#mo').value)")}</div><h3>Performance</h3><div class="g one">${btn('Monthly summary','summary()')}</div>`}
const num=v=>/per/i.test(v||'')?0:Number((String(v||'').match(/\d[\d,]*(\.\d+)?/)||['0'])[0].replace(/,/g,''));
const stage=r=>{const x=[r.status,r.tender].join(' ');return /\blost\b/i.test(x)?'Lost':/\bwon\b/i.test(x)?'Won':/won'?t quote|did.?n.?o?t quote/i.test(x)?'Not quoted':'Open'};
const rs=n=>'Rs. '+Math.round(n).toLocaleString('en-IN'),sum=(a,f)=>a.reduce((t,r)=>t+f(r),0),amount=r=>num(r.value);
const tb=(h,rows)=>`<table style="width:100%;border-collapse:collapse;margin:6px 0 14px;background:#fff;color:#000"><tr>${h.map(x=>`<th style="border:1px solid #999;padding:5px;text-align:left">${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td style="border:1px solid #999;padding:5px;height:auto">${x}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" style="height:auto">None</td></tr>`}</table>`;
function report(mo){const inM=d=>!mo||String(d||'').startsWith(mo),v=own('visit').filter(r=>inM(r.date)),all=own('quote'),q=all.filter(r=>inM(r.qdate));
 let prev='';if(mo){const[y,n]=mo.split('-').map(Number);prev=iso(new Date(y,n-2,1)).slice(0,7)}
 const by=x=>q.filter(r=>stage(r)===x),won=by('Won'),lost=by('Lost'),open=by('Open'),decided=won.length+lost.length;
 const line=(n,a,b)=>mo?[n,a,b]:[n,a];
 const group=k=>{const g={};q.forEach(r=>(g[esc(r[k]||'Not given')]??=[]).push(r));return Object.entries(g).sort((a,b)=>b[1].length-a[1].length).map(([n,a])=>[n,a.length,a.filter(r=>stage(r)==='Won').length,rs(sum(a,amount))])};
 const undated=all.filter(r=>!/^\d{4}-/.test(r.qdate||'')).length;
 return `<h2>Emizen CRM ${mo?'monthly':'all-time'} summary</h2><p>Name: ${esc(sel||'All team')}. Period: ${mo||'All records'}</p>`+
 tb(mo?['Measure','This month','Last month']:['Measure','Total'],[line('Activities',v.length,own('visit').filter(r=>r.date?.startsWith(prev)).length),line('Quotations',q.length,all.filter(r=>r.qdate?.startsWith(prev)).length),line('Quoted value',rs(sum(q,amount)),rs(sum(all.filter(r=>r.qdate?.startsWith(prev)),amount)))])+
 tb(['Result','Count','Value'],[['Won',won],['Lost',lost],['Open',open],['Not quoted',by('Not quoted')]].map(([n,a])=>[n,a.length,rs(sum(a,amount))]))+
 `<p><b>Win rate:</b> ${decided?Math.round(won.length*100/decided)+'% of decided quotations':'no decided quotations yet'}<br><b>Expected from open quotations:</b> ${rs(sum(open,r=>amount(r)*Math.min(num(r.prob),100)/100))} (value × probability)</p><h3>Performance by person</h3>`+tb(['Person','Activities','New leads','Follow-ups','Calls','Quotations','Won','Lost','Quoted value','Won value','Tasks due'],[...new Set([...v,...q].map(r=>nice(r.lead)))].map(n=>{const mq=q.filter(r=>nice(r.lead)===n),w=mq.filter(r=>stage(r)==='Won');return [esc(label(n)),...[()=>true,r=>r.purpose==='New lead',r=>r.purpose==='Follow-up',r=>r.method==='Call'].map(f=>v.filter(r=>nice(r.lead)===n&&f(r)).length),mq.length,w.length,mq.filter(r=>stage(r)==='Lost').length,rs(sum(mq,amount)),rs(sum(w,amount)),db.filter(r=>picked(r)&&!r.deleted&&nice(r.lead)===n&&isDue(r)).length]}))+
 '<h3>Activities by purpose and method</h3>'+tb(['Purpose and method','Count'],Object.entries(v.reduce((g,r)=>(g[kind(r)]=(g[kind(r)]||0)+1,g),{})).map(([a,b])=>[esc(a),b]))+
 '<h3>Top 5 open opportunities</h3>'+
 tb(['Project','Person','Value','Probability','Status'],open.sort((a,b)=>amount(b)-amount(a)).slice(0,5).map(r=>[esc(r.project),esc(r.person),esc(r.value),esc(r.prob),esc(r.status)]))+
 '<h3>By product</h3>'+tb(['Product','Quotations','Won','Value'],group('product'))+'<h3>By building type</h3>'+tb(['Building type','Quotations','Won','Value'],group('building'))+
 '<h3>Next actions due or upcoming</h3>'+tb(['Date','Task','Project','Person'],db.filter(r=>picked(r)&&!r.deleted&&!r.done&&r.follow).sort((a,b)=>a.follow.localeCompare(b.follow)).slice(0,10).map(r=>[esc(r.follow),esc(r.task||'Follow up'),esc(r.project||r.company),esc(r.person)]))+
 `<p><small>Won and lost are counted by quotation date. Per-piece prices are not added to values.${mo&&undated?` ${undated} quotations without a date are only in the all-time summary.`:''}</small></p>`}
function full(mo){const inM=d=>!mo||String(d||'').startsWith(mo),v=own('visit').filter(r=>inM(r.date)),q=own('quote').filter(r=>inM(r.qdate));
 const open=q.filter(r=>stage(r)==='Open'),total=sum(open,amount),top=[...open].sort((a,b)=>amount(b)-amount(a))[0],noPhone=v.filter(r=>!r.phone).length,noNext=v.filter(r=>!r.follow).length,late=db.filter(r=>picked(r)&&!r.deleted&&isDue(r)).length,pc=(a,b)=>b?Math.round(a*100/b):0;
 const note=[`${v.length} activities and ${q.length} quotations in this period.`];
 if(top&&total)note.push(`The largest open quotation (${esc(top.project)}) is ${pc(amount(top),total)}% of open value${amount(top)*2>total?', so results depend heavily on it':''}.`);
 if(late)note.push(`${late} follow-ups are due or overdue. Clear these first.`);
 if(noNext)note.push(`${noNext} activities have no follow-up date.`);
 if(noPhone)note.push(`${noPhone} activities have no phone number.`);
 const bars=(title,a)=>{const max=Math.max(1,...a.map(x=>x[1]));return `<h3>${title}</h3>`+(a.map(([n,c])=>`<div style="display:flex;gap:8px;margin:3px 0;font-size:12px"><span style="width:180px">${esc(n)}</span><span style="flex:1"><span style="display:block;height:12px;width:${c*100/max}%;background:#0F766E;-webkit-print-color-adjust:exact;print-color-adjust:exact"></span></span><b>${c}</b></div>`).join('')||'<p>No data</p>')};
 const count=(a,f)=>{const g={};a.forEach(r=>{const k=f(r)||'Not given';g[k]=(g[k]||0)+1});return Object.entries(g).sort((x,y)=>y[1]-x[1]).slice(0,10)};
 const band=r=>{const p=num(r.prob);return p>=75?'High (75-100%)':p>=40?'Medium (40-74%)':'Low (under 40%)'};
 return `<div>${report(mo)}<h3>Analysis and suggested actions</h3><ul>${note.map(x=>`<li>${x}</li>`).join('')}</ul>`+
  bars('Activities by week of month',count(v,r=>r.date&&'Week '+Math.ceil(Number(r.date.slice(8))/7)).sort((a,b)=>a[0].localeCompare(b[0])))+
  bars('Activities by product',count(v,r=>r.product))+bars('Activities by location',count(v,r=>r.address))+bars('Open quotations by probability',count(open,band))+bars('Quotations by lead',count(q,r=>nice(r.lead)))+
  '<h3 style="break-before:page">All activities in this period</h3>'+tb(['Date','Type','Person','Company','Project','Location','Next action'],v.sort((a,b)=>a.date.localeCompare(b.date)).map(r=>[r.date,kind(r),r.person,r.company,r.project,r.address,r.next].map(esc)))+
  '<h3>All quotations in this period</h3>'+tb(['Date','Project','Person','Product','Value','Probability','Status'],q.map(r=>[r.qdate,r.project,r.person,r.product,r.value,r.prob,r.status].map(esc)))+'</div>'}
async function share(mo){try{
 const box=document.createElement('div');box.innerHTML=full(mo);
 const doc=new jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'});let y=12;
 const clean=t=>String(t).normalize('NFKC').replace(/\s+/g,' ').trim();
 const text=(t,size,bold)=>{doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(size);for(const l of doc.splitTextToSize(clean(t),273)){if(y>198){doc.addPage();y=12}doc.text(l,12,y);y+=size*.5}y+=1};
 for(const e of box.firstElementChild.children){const tag=e.tagName;
  if(tag==='TABLE'){doc.autoTable({html:e,startY:y,margin:12,theme:'grid',styles:{fontSize:8},headStyles:{fillColor:[11,37,69]},didParseCell:d=>d.cell.text=d.cell.text.map(x=>x.normalize('NFKC'))});y=doc.lastAutoTable.finalY+7}
  else if(tag==='H2'||tag==='H3'){if(y>180){doc.addPage();y=12}y+=2;text(e.textContent,tag==='H2'?16:12,true)}
  else if(tag==='UL')for(const li of e.children)text('- '+li.textContent,10);
  else if(tag==='DIV')text([...e.children].map(c=>c.textContent).filter(Boolean).join(':  '),10);
  else for(const part of e.innerHTML.split('<br>')){const d=document.createElement('div');d.innerHTML=part;text(d.textContent,10)}}
 await sendPdf(doc,`Emizen-CRM-summary-${mo||'all'}.pdf`)}catch(e){fail(e)}}
const fail=e=>{if(e.name!=='AbortError')alert('Could not share: '+e.message)};
async function sendPdf(doc,name){
 if(window.Android){if(!window.Android.share)return alert('Install the new APK to share from the app');window.Android.share(doc.output('datauristring').split(',')[1],name);return}
 const file=new File([doc.output('blob')],name,{type:'application/pdf'});
 if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:name});else{doc.save(name);alert('PDF downloaded. Attach it in WhatsApp.')}}
async function sheetPdf(h,title,per){try{
 const box=document.createElement('div');box.innerHTML=h;const doc=new jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'}),W=281;
 [...box.children].forEach((sec,p)=>{if(p)doc.addPage();const [t,info]=sec.firstElementChild.children;
  doc.rect(8,8,W,16);doc.line(8+W/2,8,8+W/2,24);doc.setFont('times','bold');doc.setFontSize(18);doc.text(t.textContent,8+W/4,18,{align:'center'});
  doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(info.innerHTML.split('<br>'),12+W/2,14);
  doc.autoTable({html:sec.querySelector('table'),startY:24,margin:{left:8,right:8},theme:'grid',styles:{fontSize:per>6?8:9,textColor:0,lineColor:0,lineWidth:.2,cellPadding:1.5},headStyles:{fillColor:255},bodyStyles:{minCellHeight:per>6?15:25},
   columnStyles:Object.fromEntries([4.5,19,13,14.5,15,15,19].map((w,i)=>[i,{cellWidth:W*w/100}])),didParseCell:d=>d.cell.text=d.cell.text.map(x=>x.normalize('NFKC'))})});
 await sendPdf(doc,`Emizen-CRM-${title.toLowerCase()}-report.pdf`)}catch(e){fail(e)}}
function summary(mo=today().slice(0,7)){back=()=>summary(mo);m.innerHTML=btn('Back','reports()')+`<p>Showing: <b>${esc(sel||'Everyone')}</b> (change Person under Reports)</p><label>Month<input type="month" id="sm" value="${mo}"></label>${btn('All time',"summary('')")}<br>${btn('Share full report PDF',`share('${mo}')`)}${btn('Print full report',`out(full('${mo}'))`)}<div style="overflow-x:auto">${report(mo)}</div>`;$('#sm').onchange=e=>summary(e.target.value)}
const out=h=>{$('#print').innerHTML=h;setTimeout(()=>print(),100)};
const table=(c,w,h,b)=>`<table class="${c}"><colgroup>${w.map(x=>`<col style="width:${x}%">`).join('')}</colgroup><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${b}</table>`;
const who=()=>sel;
const picked=r=>!sel||nice(r.lead)===nice(sel);
const own=t=>of(t).filter(picked);
const mine=()=>own('visit');
function daily(d,send){if(!d)return;sheet(mine().filter(r=>r.date===d),'DAILY',new Date(d+'T00:00').toLocaleDateString('en-GB',{weekday:'long'})+', '+d,6,'d',send)}
function recent(send){const a=mine().sort((x,y)=>y.date.localeCompare(x.date)||y.updated-x.updated).slice(0,10);if(!a.length)return alert('No activities yet');sheet(a,'Recent',a[a.length-1].date+' to '+a[0].date,10,'r',send)}
function sheet(a,title,when,per,cls,send){const name=who()||(TEAM.length>1?'All team':cfg.name);let h='';
 for(let p=0;p<Math.max(1,Math.ceil(a.length/per));p++){let b='';for(let i=p*per;i<p*per+per;i++){const r=a[i]||{};b+=`<tr><td>${i+1}</td><td>${esc(r.person)}</td><td>${esc(r.phone)}</td><td>${esc(r.designation)}</td><td>${[r.building,r.company,r.project].map(esc).join('<br>')}</td><td>${[r.address,r.office].map(esc).join('<br>')}</td><td>${[kind(r),r.remarks,r.next].filter(Boolean).map(esc).join('<br>')}</td></tr>`}
  h+=`<section><div class="t"><div>EMIZEN- ${title} REPORT</div><div>Name :- ${esc(name)}<br>Day/Date :- ${esc(when)}</div></div>${table(cls,[4.5,19,13,14.5,15,15,19],['Sn','Contact Person Name','Contact Ph. No.','Profession<br>Designation','Building Type<br>Company Name<br>Project Name','Site-Location<br>Address','Remarks'],b)}</section>`}
 send?sheetPdf(h,title,per):out(h)}
function beat(mo){if(!mo)return;const[y,n]=mo.split('-').map(Number),weeks=[];let w=[];
 for(let i=1,last=new Date(y,n,0).getDate();i<=last;i++){const d=new Date(y,n-1,i),g=d.getDay();if(g<6)w[g]=d;if((g===6||i===last)&&w.length){weeks.push(w);w=[]}}
 const names=d=>db.filter(r=>!r.deleted&&picked(r)).flatMap(r=>{const n=esc(r.company||r.person||r.project),a=[];if(r.type!=='quote'&&r.date===iso(d))a.push(r.type==='plan'?esc(r.task||'Task')+': '+(esc(r.next)||n):esc(r.method||'Visit')+': '+n);if(!r.done&&r.follow===iso(d))a.push(esc(r.task||'Follow up')+': '+n);return a}).join('<br>');
 const rows=weeks.map((w,i)=>`<tr><td>Week ${i+1}</td>${[0,1,2,3,4,5].map(g=>`<td>Date: ${w[g]?w[g].getDate()+'<br>'+names(w[g]):''}</td>`).join('')}</tr>`);
 let h='';for(let i=0;i<rows.length;i+=5)h+=`<section><h2 style="text-align:center;margin:4px">EMIZEN - MONTHLY BEAT PLAN</h2><p>Name: ${esc(sel||'All team')} &nbsp; Month: ${new Date(y,n-1).toLocaleString('en-GB',{month:'long'})} &nbsp; Year: ${y}</p>${table('p',[10,15,15,15,15,15,15],['Week','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday'],rows.slice(i,i+5).join(''))}</section>`;
 out(h)}
function bolpatra(){if(!navigator.onLine)return alert('Bolpatra needs internet');const u='https://bolpatra.gov.np/';if(window.Android)location.href=u;else window.open(u,'_blank','noopener')}
function settings(){m.innerHTML=btn('Back','back()')+`<label>Your name<input id="n" value="${esc(cfg.name)}"></label><label>Google script web address<input id="u" value="${esc(cfg.url)}"></label><label>Secret key<input id="k" type="password" value="${esc(cfg.key)}"></label><button class="b save">Save and sync</button>${cfg.admin===true?btn('Manage team','manage()'):''}<label>Import old records<input type="file" id="imp" accept=".json"></label>`;
 $('#imp').onchange=async e=>{try{const a=JSON.parse(await e.target.files[0].text());if(a.some(x=>find(x.id))&&!confirm('Replace records imported earlier? Edits made to them will be overwritten.'))return;a.forEach(x=>{const r=find(x.id),n={...x,updated:Date.now(),dirty:true};if(r)Object.assign(r,n);else db.push(n)});put('visits',db);alert(a.length+' records imported');sync();home()}catch(x){alert('Import failed: '+x.message)}};
 m.querySelector('.save').onclick=()=>{cfg={name:$('#n').value,url:$('#u').value.trim(),key:$('#k').value,people:cfg.people,admin:cfg.admin,owner:cfg.owner,team:cfg.team};team();put('cfg',cfg);sync();home()}}
function rename(p,names){const n=cap(prompt('Correct spelling for '+p.name,p.name));
 if(!n||n===cap(p.name))return;if(names.some(x=>cap(x)===n))return alert('That name is already in the list');
 if(!confirm('Rename '+p.name+' to '+n+'? Their entries move to the new name.'))return;
 if(p.role==='Owner'){cfg.name=n;put('cfg',cfg)}manage('merge',p.name,n)}
async function manage(op='list',name='',role=''){
 m.innerHTML=btn('Back','settings()')+'<h3>Team</h3><p>Loading…</p>';
 try{const res=await(await fetch(cfg.url,{method:'POST',body:JSON.stringify({key:cfg.key,rows:[],action:'team',op,name,role})})).json();
  if(res.error){alert(res.error);return op==='list'?settings():manage()}
  if(!res.people)throw Error('Update the Google script');
  if(op!=='list'){cfg.people=res.people;put('cfg',cfg);await sync();team()}
  const ps=res.people,names=ps.map(p=>p.name),access=cfg.owner?'<option value="admin">Admin (sees everything)</option>':'';
  const b=(i,o,t)=>`<button class="b" data-i="${i}" data-op="${o}">${t}</button>`;
  m.innerHTML=btn('Back','settings()')+'<h3>Team</h3>'+(res.made?`<div class="c"><b>New key for ${esc(name)}</b><input id="mk" readonly value="${res.made}"><p>Send it privately now. It is not shown again.</p><button class="b" id="cp">Copy key</button></div>`:'')+
  `<label>Name<input id="pn"></label><label>Role<select id="pr"><option value="none">Name only (no app access)</option><option value="member">Member (own records)</option>${access}</select></label><button class="b" id="ad">Add</button>`+
  ps.map((p,i)=>{const can=p.role!=='Owner'&&(cfg.owner||p.role!=='Admin');let x='';if(can){if(p.role==='Name only')x=b(i,'add','Give access')+b(i,'remove','Remove');else x=(cfg.owner?b(i,'role','Make '+(p.role==='Admin'?'member':'admin')):'')+b(i,'newkey','New key')+b(i,'remove','Remove')}
   if(cfg.owner)x=b(i,'ren','Rename')+x;
   return `<div class="c"><b>${esc(p.name)}</b><br>${p.role}${x?`<div class="a">${x}</div>`:''}</div>`}).join('');
  $('#ad').onclick=()=>manage('add',$('#pn').value,$('#pr').value);
  if(res.made)$('#cp').onclick=()=>{$('#mk').select();document.execCommand('copy');toast('Copied')};
  for(const x of m.querySelectorAll('[data-op]'))x.onclick=()=>{const p=ps[x.dataset.i],o=x.dataset.op;if(o==='ren')return rename(p,names);if(confirm(x.textContent+': '+p.name+'?'))manage(o,p.name,o==='add'?'member':p.role==='Admin'?'member':'admin')};
 }catch(e){m.innerHTML=btn('Back','settings()')+`<p>Could not load the team: ${esc(e.message)}. Check your internet.</p>`}}
async function sync(){if(busy||!cfg.url||!navigator.onLine)return status();busy=true;
 try{const res=await(await fetch(cfg.url,{method:'POST',body:JSON.stringify({key:cfg.key,rows:db.filter(r=>r.dirty),ownerName:cfg.name,names:cfg.people?[]:(cfg.team||'').split(',')})})).json();
  if(res.error)throw Error(res.error);if(res.v!==8)throw Error('Update the Google script');cfg.name=res.user||cfg.name;cfg.admin=res.admin;cfg.owner=res.owner;cfg.people=res.people;delete cfg.team;delete cfg.names;if(!res.admin){const keep=new Set(res.rows.map(r=>r.id));db=db.filter(r=>r.dirty||keep.has(r.id))}put('cfg',cfg);
  for(const s of res.rows){s.updated=Number(s.updated);const i=db.findIndex(r=>r.id===s.id);if(i<0)db.push(s);else if(s.deleted==='purged'||!db[i].dirty||s.updated>=db[i].updated)db[i]=s}
  let fixed=0;if(res.owner)for(const r of db)if(!String(r.lead||'').trim()){r.lead=cap(cfg.name);r.updated=Date.now();r.dirty=true;fixed++}
  if(fixed)setTimeout(sync,500);put('visits',db);team();note='Synced '+new Date().toLocaleTimeString()}catch(e){note='Sync failed: '+e.message}
 busy=false;status()}
addEventListener('online',sync);addEventListener('offline',status);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
home();status();sync();
