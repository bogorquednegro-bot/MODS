const P=[{id:'lvteam',n:'Panel Lv Team',i:'⚡',p:[['7 días',10],['15 días',15],['30 días',20],['Permanente',30]]},
{id:'esp',n:'Panel ESP',i:'👁️',p:[['7 días',10],['15 días',20],['30 días',25]]},
{id:'basico',n:'Panel Básico',i:'🔥',p:[['7 días',15],['15 días',18],['30 días',23]]},
{id:'supreme',n:'Panel Supreme',i:'👑',p:[['7 días',10],['15 días',18],['30 días',25],['Permanente',40]]},
{id:'bypass',n:'Bypass UID',i:'🛡️',p:[['15 días',15],['30 días',25]]}];
const $=s=>document.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let myMail='',bal=0,vis=[],cre={},db=null,myId=null,inbox=[],dl={},isAdmin=false,orders=[],keys=[],subbed=false,tab='ped';
let cfg={email:'soporte@marcial.com',pay:'Binance (ID): 1210953275\nMercado Pago (solo transferencia): 722969010937047147\nTitular: Ángel Valdez'};
const toast=m=>{const t=$('#t');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)};
const copy=(txt,msg)=>{const ok=()=>toast(msg||'Copiado');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,()=>toast(txt));else{const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){toast(txt)}a.remove()}};
// Descarga de la llave como .txt
function download(code,d){const t=`MARCIAL\nPedido: ${code}\nProducto: ${d.product} · ${d.plan}\nLlave: ${d.key}\n\nNo compartas tu llave.`;const u=URL.createObjectURL(new Blob([t],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='MARCIAL-'+code+'.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}
const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');
const vars=[];P.forEach(p=>p.p.forEach(x=>vars.push({v:p.id+'|'+x[0],l:p.n+' · '+x[0]})));
$('#cat').innerHTML=P.map((p,i)=>`<div class="card" style="--d:${i*.09}s"><span class="ic">${p.i}</span><h3>${p.n}</h3>${p.p.map(x=>`<button class="plan" data-b="${p.id}|${x[0]}"><span>${x[0]}</span><b>${x[1]} USD</b></button>`).join('')}</div>`).join('');
function openM(h){$('#mb').innerHTML=h;$('#m').classList.add('on')}function closeM(){$('#m').classList.remove('on')}
function payBox(pr){const rows=String(cfg.pay).split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const i=l.indexOf(':'),k=i>0?l.slice(0,i):'Dato',v=i>0?l.slice(i+1).trim():l,own=/titular/i.test(k);return `<div class="prow"><div><small>${esc(k)}</small><code>${esc(v)}</code></div>${own?'':`<button class="btn s g" data-c="${esc(v)}">Copiar</button>`}</div>`}).join('');
return `<div class="paybox"><div class="phead"><span>🔒 Datos de pago</span>${pr?`<b>${esc(pr)} USD</b>`:''}</div>${rows}<p class="pnote">Envía el monto exacto y conserva tu comprobante. El pedido se confirma tras verificar el pago.</p></div>`}
async function upProof(f){try{if(!f)return '';const a=await claude.use('assets');if(!a)return '';return (await a.upload(f)).id}catch(e){return ''}}
async function saveOrder(id,o){const ref=db.doc('inbox/'+myId),sn=await ref.get(),ex=sn.exists?(sn.data().orders||{}):{};ex[id]=o;await ref.set({orders:ex})}
function mailto(id,sub,body){return `mailto:${esc(cfg.email)}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`}

function buy(v){const[pid,plan]=v.split('|'),p=P.find(x=>x.id===pid),pr=p.p.find(x=>x[0]===plan)[1];
openM(`<h3 style="margin-top:0">${p.n} · ${plan}</h3><p class="mut">Total: <b style="color:var(--or2)">${pr} USD</b></p>
${payBox(pr)}<label>Nombre</label><input id="f1"><label>Correo (aquí recibirás tu llave)</label><input id="f2" type="email" value="${esc(myMail)}"><label>Método de pago</label><select id="f4"><option>Binance</option><option>Mercado Pago</option><option>Transferencia</option><option>Otro</option><option>Créditos</option></select>
<label>Referencia o ID de la transacción</label><input id="f5"><label>Comprobante de pago (captura o foto)</label><input id="f7" type="file" accept="image/*,application/pdf"><label class="mut"><input type="checkbox" id="f6" style="width:auto;margin-right:8px">Acepto las <a href="#terminos" style="color:var(--or2)" id="lt">reglas y condiciones</a></label>
<div class="row" style="margin-top:12px"><button class="btn" id="go">Crear pedido</button><button class="btn g" id="cn">Cancelar</button></div>`);
$('#cn').onclick=closeM;$('#lt').onclick=closeM;
$('#go').onclick=async()=>{const btn=$('#go'),n=$('#f1').value.trim(),em=$('#f2').value.trim().toLowerCase();
if(!n||!/^\S+@\S+\.\S+$/.test(em))return toast('Completa nombre y correo válido');if(!$('#f6').checked)return toast('Debes aceptar las condiciones');
if($('#f4').value==='Créditos'&&bal<pr)return toast('Saldo insuficiente: tienes '+bal+' créditos');
if(!db||!myId)return toast('Pedidos no disponibles: inicia sesión o intenta más tarde');
btn.disabled=true;btn.textContent='Creando…';
const id=newId(),o={product:pid,productName:p.n,plan,variant:v,price:pr,name:n,email:em,method:$('#f4').value,ref:$('#f5').value.trim(),proof:await upProof($('#f7').files[0]),status:'pending',ts:Date.now()};
try{await saveOrder(id,o)}catch(e){btn.disabled=false;btn.textContent='Crear pedido';return toast('No se pudo crear el pedido')}
openM(`<h3 style="margin-top:0">Pedido creado ✅</h3><p class="mut">Tu código:</p><div class="key">${id}</div><p class="mut">Guárdalo. Realiza el pago de <b>${pr} USD</b>:</p>${payBox(pr)}<p class="mut">Cuando verifiquemos tu pago, tu llave aparecerá en “Mi pedido”.</p>
<div class="row"><a class="btn" href="${mailto(id,'Pedido '+id+' · MARCIAL','Hola, realicé el pago del pedido '+id+' ('+p.n+' '+plan+', '+pr+' USD). Adjunto mi comprobante.')}">Enviar comprobante</a><button class="btn g" id="cp">Copiar código</button><button class="btn g" id="cx">Cerrar</button></div>`);
$('#cx').onclick=closeM;$('#cp').onclick=()=>copy(id,'Código copiado')}}

$('#chk').onclick=async()=>{const c=$('#code').value.trim().toUpperCase(),r=$('#res');if(!c)return toast('Escribe tu código');if(!db)return r.innerHTML='<p class="mut">Servicio no disponible.</p>';
if(/[\/.#\s]/.test(c))return toast('Código inválido');
try{const s=await db.doc('deliveries/'+c).get(),d=s.exists?s.data():null;
if(!d)r.innerHTML='<p class="mut"><span class="tag">En verificación</span><br>Aún no se confirma tu pago. Vuelve a consultar en unos minutos.</p>';
else if(d.status==='rejected')r.innerHTML='<p class="mut"><span class="tag no">Rechazado</span><br>No pudimos verificar el pago. Escríbenos con tu comprobante.</p>';
else if(!d.key)r.innerHTML=`<p><span class="tag ok">Acreditado</span> ${esc(d.product)} · ${esc(d.plan)}</p>`;
else{r.innerHTML=`<p><span class="tag ok">Entregado</span> ${esc(d.product)} · ${esc(d.plan)}</p><div class="key">${esc(d.key)}</div><div class="row"><button class="btn s" id="ck">Copiar llave</button><button class="btn s g" id="dk">⬇ Descargar (.txt)</button></div>`;
$('#ck').onclick=()=>copy(d.key,'Llave copiada');$('#dk').onclick=()=>download(c,d)}}catch(e){r.innerHTML='<p class="mut">Error al consultar.</p>'}};
$('#code').onkeydown=e=>{if(e.key==='Enter')$('#chk').click()};

// Enrutado: Inicio / Productos / etc.
function route(){const h=(location.hash||'#inicio').slice(1),r=['seguimiento','creditos','terminos','admin'].includes(h)?h:'inicio';
document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id==='s-'+r));
document.querySelectorAll('nav div a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+(h==='productos'?'productos':r)));
if(r==='admin')adm();else if(h==='productos')setTimeout(()=>$('#productos').scrollIntoView(),60);else scrollTo(0,0)}
addEventListener('hashchange',route);

function adm(){const a=$('#adm');if(!db||!isAdmin){a.innerHTML='<div class="card"><p class="mut">Acceso restringido. Abre esta página con tu cuenta de administrador.</p></div>';return}
if(!subbed){subbed=true;db.collection('inbox').onSnapshot(s=>{inbox=s.docs;rb()});db.collection('deliveries').onSnapshot(s=>{dl={};s.docs.forEach(d=>dl[d.id]=d.data());rb()});db.collection('keys').onSnapshot(s=>{keys=s.docs.map(d=>({id:d.id,...d.data()}));rAdm()});db.collection('visitors').onSnapshot(s=>{vis=s.docs.map(d=>d.data());rAdm()});db.collection('credits').onSnapshot(s=>{cre={};s.docs.forEach(d=>cre[d.id]=d.data().bal);rAdm()})}rAdm(true)}
function rb(){orders=[];inbox.forEach(d=>{const m=d.data().orders||{};Object.keys(m).forEach(k=>orders.push({id:k,...m[k],status:dl[k]?dl[k].status:'pending'}))});orders.sort((a,b)=>b.ts-a.ts);rAdm()}
function rAdm(force){const a=$('#adm');if(!isAdmin||!$('#s-admin').classList.contains('on'))return;
// No borrar lo que el admin está escribiendo cuando llega una actualización
if(!force&&a.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
const pend=orders.filter(o=>o.status==='pending').length;
let h=`<div class="grid" style="margin-bottom:16px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="card"><small class="mut">Pendientes</small><h3>${pend}</h3></div><div class="card"><small class="mut">Llaves disponibles</small><h3>${keys.filter(k=>!k.sold).length}</h3></div><div class="card"><small class="mut">Entregados</small><h3>${orders.filter(o=>o.status==='delivered').length}</h3></div></div><div class="tabs">${[['ped','Pedidos ('+pend+')'],['stk','🔑 Llaves'],['cli','Clientes y créditos'],['cfg','Ajustes']].map(t=>`<button class="btn s ${tab===t[0]?'':'g'}" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>`;
if(tab==='ped')h+=orders.length?orders.map(o=>`<div class="item"><div class="row"><b>${esc(o.id)}</b><span class="tag ${o.status==='delivered'?'ok':o.status==='rejected'?'no':''}">${o.status==='pending'?'Pendiente':o.status==='delivered'?'Entregado':'Rechazado'}</span></div>
<p class="mut">${esc(o.productName)} · ${esc(o.plan)} · <b>${esc(o.price)} USD</b><br>${esc(o.name)} · ${esc(o.email)}<br>${esc(o.method)} · Ref: ${esc(o.ref)||'—'}</p>${o.proof?`<a class="btn s g" href="/_blob/${esc(o.proof)}" target="_blank" rel="noopener" style="margin-bottom:10px">Ver comprobante</a>`:''}
${o.status==='pending'?`<div class="row"><button class="btn s" data-d="${esc(o.id)}">Pago verificado · entregar</button><button class="btn s r" data-x="${esc(o.id)}">Rechazar</button></div>`:''}
${o.status==='delivered'&&o.product!=='cred'?`<button class="btn s g" data-m="${esc(o.id)}">Enviar llave por correo</button>`:''}</div>`).join(''):'<p class="mut">Sin pedidos todavía.</p>';
if(tab==='stk'){h+=`<div class="card"><h3>Agregar llaves</h3><label>Producto y plan</label><select id="sv">${vars.map(x=>`<option value="${x.v}">${x.l}</option>`).join('')}</select><label>Una llave por línea</label><textarea id="sk" rows="5"></textarea><button class="btn" id="sa">Guardar llaves</button></div><h2 style="font-size:1.2rem">Stock disponible</h2>`;
h+=vars.map(x=>{const n=keys.filter(k=>k.variant===x.v&&!k.sold).length;return `<div class="item row" style="justify-content:space-between"><span>${x.l}</span><span class="tag ${n?'ok':'no'}">${n?n+' disponibles':'AGOTADO'}</span></div>`}).join('')}
if(tab==='cli'){h+=`<div class="card"><h3>Aplicar créditos</h3><label>Correo del cliente</label><input id="ke" type="email"><label>Créditos (negativo para restar)</label><input id="kn" type="number"><button class="btn" id="kb">Aplicar</button></div><h2 style="font-size:1.2rem">Clientes</h2>`;const sn={};vis.forEach(v=>sn[v.email]=1);Object.keys(cre).forEach(e=>sn[e]=1);h+=Object.keys(sn).map(e=>`<div class="item row" style="justify-content:space-between"><span>${esc(e)}</span><span class="tag">${cre[e]||0} créditos</span></div>`).join('')||'<p class="mut">Sin clientes todavía.</p>'}
if(tab==='cfg')h+=`<div class="card"><h3>Ajustes</h3><label>Correo de soporte / contacto</label><input id="ce" value="${esc(cfg.email)}"><label>Instrucciones de pago (formato “Nombre: dato”, una por línea)</label><textarea id="cp2" rows="5">${esc(cfg.pay)}</textarea><button class="btn" id="cs">Guardar</button></div>`;
a.innerHTML=h;
a.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;rAdm(true)});
a.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{b.disabled=true;deliver(b.dataset.d)});
a.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{if(!confirm('¿Rechazar este pedido?'))return;await db.doc('deliveries/'+b.dataset.x).set({status:'rejected'});toast('Pedido rechazado')});
a.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>mail(b.dataset.m));
const kb=$('#kb');if(kb)kb.onclick=async()=>{const e=$('#ke').value.trim().toLowerCase(),n=parseFloat($('#kn').value);if(!e||!n)return toast('Escribe correo y monto');try{toast('Saldo nuevo: '+await addCred(e,n))}catch(x){toast('Error')}};
const sa=$('#sa');if(sa)sa.onclick=async()=>{const L=[...new Set($('#sk').value.split('\n').map(s=>s.trim()).filter(Boolean))];if(!L.length)return toast('Escribe al menos una llave');const v=$('#sv').value;sa.disabled=true;try{await Promise.all(L.map(k=>db.collection('keys').add({variant:v,key:k,sold:false})));$('#sk').value='';toast(L.length+' llaves agregadas')}catch(e){toast('Error al guardar')}sa.disabled=false};
const cs=$('#cs');if(cs)cs.onclick=async()=>{cfg={email:$('#ce').value.trim()||cfg.email,pay:$('#cp2').value.trim()||cfg.pay};await db.doc('config/main').set(cfg);fm();toast('Ajustes guardados')}}
async function addCred(e,n){const k=e.toLowerCase(),d=db.doc('credits/'+k),s=await d.get(),b=(s.exists?s.data().bal:0)+n;await d.set({email:k,bal:b});return b}
async function deliver(id){const o=orders.find(x=>x.id===id);if(!o)return;
if(o.product==='cred'){try{await addCred(o.email,o.price);await db.doc('deliveries/'+id).set({status:'delivered',key:'',product:'Recarga de créditos',plan:'+'+o.price+' créditos'});toast('Créditos acreditados a '+o.email)}catch(e){toast('Error al acreditar')}return}
if(o.method==='Créditos'){const s=await db.doc('credits/'+o.email.toLowerCase()).get();if(!s.exists||s.data().bal<o.price){rAdm(true);return toast('El cliente no tiene saldo suficiente')}}
const k=keys.find(x=>x.variant===o.variant&&!x.sold);if(!k){rAdm(true);return toast('Sin stock para '+o.productName+' '+o.plan+'. Agrega llaves.')}
try{await db.doc('keys/'+k.id).update({sold:true,order:id});if(o.method==='Créditos')await addCred(o.email,-o.price);await db.doc('deliveries/'+id).set({status:'delivered',key:k.key,product:o.productName,plan:o.plan});toast('Llave entregada');mail(id,k.key)}catch(e){toast('Error al entregar')}}
function mail(id,key){const o=orders.find(x=>x.id===id);if(!o)return;const k=key||(dl[id]&&dl[id].key)||'(ver en Mi pedido con el código '+id+')';
const b=`Hola ${o.name},\n\nTu pago fue verificado. Gracias por comprar en MARCIAL.\n\nProducto: ${o.productName} · ${o.plan}\nPedido: ${id}\nTu llave: ${k}\n\nTambién puedes consultarla en la sección “Mi pedido” con tu código.\n\nSoporte: ${cfg.email}\nMARCIAL`;
location.href='mailto:'+o.email+'?subject='+encodeURIComponent('Tu llave MARCIAL · Pedido '+id)+'&body='+encodeURIComponent(b)}

function setMail(){$('#cm').textContent=myMail}
async function saveV(e){try{if(db&&e&&myId)await db.doc('visitors/'+myId).set({email:e,ts:Date.now()})}catch(x){}}
function watchBal(){if(!db||!myMail)return;if(watchBal.u){watchBal.u();watchBal.u=null}watchBal.u=db.doc('credits/'+myMail).onSnapshot(s=>{bal=s.exists?s.data().bal:0;$('#cr').textContent=bal;$('#cb').textContent=bal},()=>{})}
try{myMail=localStorage.getItem('mc_mail')||''}catch(e){}if(myMail)$('#g').classList.remove('on');setMail();
$('#gb').onclick=()=>{const e=$('#ge').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(e))return toast('Escribe un correo válido');myMail=e;try{localStorage.setItem('mc_mail',e)}catch(x){}$('#g').classList.remove('on');setMail();watchBal();saveV(e)};
$('#ge').onkeydown=e=>{if(e.key==='Enter')$('#gb').click()};
function rp(){const e=$('#rpay');if(e)e.innerHTML=payBox(parseFloat($('#cam').value)||0)}
const fm=()=>{$('#fmail').textContent=cfg.email;rp()};
$('#cam').oninput=rp;
$('#rch').onclick=async()=>{const btn=$('#rch'),a=parseFloat($('#cam').value);if(!(a>=1))return toast('Monto mínimo: 1');if(!myMail)return toast('Escribe tu correo para entrar');if(!db||!myId)return toast('Inicia sesión para recargar');
const f=$('#rf').files[0],ref=$('#rr').value.trim();if(!ref&&!f)return toast('Adjunta el comprobante o escribe la referencia');
btn.disabled=true;const id=newId(),o={product:'cred',productName:'Recarga de créditos',plan:'Recarga',variant:'cred|Recarga',price:a,name:myMail,email:myMail,method:$('#rm').value,ref,proof:await upProof(f),status:'pending',ts:Date.now()};
try{await saveOrder(id,o)}catch(e){btn.disabled=false;return toast('No se pudo enviar la recarga')}
btn.disabled=false;$('#rr').value='';$('#rf').value='';
openM(`<h3 style="margin-top:0">Recarga enviada ✅</h3><p class="mut">Tu código:</p><div class="key">${id}</div><p class="mut">Verificaremos tu pago de <b>${a} USD</b> y acreditaremos los créditos a ${esc(myMail)}. Tu saldo se actualiza arriba cuando se confirme.</p><div class="row"><a class="btn" href="${mailto(id,'Recarga '+id+' · MARCIAL','Hola, realicé el pago de la recarga '+id+' ('+a+' USD). Adjunto mi comprobante.')}">Enviar comprobante por correo</a><button class="btn g" id="cx">Cerrar</button></div>`);$('#cx').onclick=closeM};

// Clicks globales
document.addEventListener('click',e=>{
const b=e.target.closest('[data-b]');if(b)buy(b.dataset.b);
if(e.target.id==='m')closeM();
const c=e.target.closest('[data-c]');if(c)copy(c.dataset.c);
const a=e.target.closest('[data-a]');if(a){$('#cam').value=a.dataset.a;rp()}});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn,.plan,nav a');if(!b)return;const r=b.getBoundingClientRect(),x=document.createElement('span');x.className='rip';x.style.left=(e.clientX-r.left)+'px';x.style.top=(e.clientY-r.top)+'px';b.appendChild(x);b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash');setTimeout(()=>x.remove(),700)});
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const c=e.target.closest&&e.target.closest('#cat .card');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`translateY(-6px) perspective(700px) rotateY(${x*7}deg) rotateX(${-y*7}deg)`});
document.addEventListener('pointerout',e=>{const c=e.target.closest&&e.target.closest('#cat .card');if(c&&!c.contains(e.relatedTarget))c.style.transform=''});

(async()=>{fm();route();
try{if(window.claude){db=await claude.use('db');const u=await claude.use('user');if(u){myId=await u.id();isAdmin=!!(await u.canEdit())}}}catch(e){}
if(!db)$('#offline').style.display='block';
if(isAdmin)$('#g').classList.remove('on');$('#nadm').style.display=isAdmin?'':'none';
if(db){watchBal();saveV(myMail);try{const s=await db.doc('config/main').get();if(s.exists)cfg={...cfg,...s.data()};fm()}catch(e){}}
route()})();
