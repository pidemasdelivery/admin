
/* ===== Pidemás · Admin · pedido por pasos =====
   Al tocar un pedido de negocio se abre esta vista. Los pasos avanzan solos según lo que hacen
   el negocio y el motorizado; el admin solo asigna el motorizado y marca el delivery cobrado. */
(function(){
  /* lista de productos: una línea por producto (cantidad + producto); también separa listas viejas escritas con comas */
  const IT_Q=/^(\d+(?:[.,/]\d+)?(?:\s*(?:kg|kilos?|kilogramos?|g|gr|gramos?|l|lt|litros?|ml|unid\.?|unidades?|und\.?|docenas?|paquetes?|bolsas?|cajas?|sobres?|latas?|botellas?|six ?packs?|porciones?|platos?|cuartos?|medios?))?)\s*(?:x|×|-|:)?\s+(.+)$/i;
  function itLineas(t){t=String(t||'').trim();if(!t)return [];let L=t.split(/\r?\n/).map(x=>x.replace(/^[\s•·\-*]+/,'').trim()).filter(Boolean);
    if(L.length===1&&/,/.test(L[0])){const p=L[0].split(/\s*[,;]\s*(?=\d)/).map(x=>x.trim()).filter(Boolean);if(p.length>1)L=p}return L}
  function itRows(t){const L=itLineas(t);if(!L.length)return '';let sum=0,np=0;
    const rows=L.map(x=>{let pr='';const pm=x.match(/^(.*?[A-Za-zÁÉÍÓÚáéíóúÑñ].*?)\s*(?:·|-|=|:)?\s*(?:S\/\.?\s*)?(\d+(?:[.,]\d{1,2})?)\s*$/);if(pm){pr=Number(pm[2].replace(',','.'));x=pm[1].trim();sum+=pr;np++}
      const m=x.match(IT_Q);return `<div style="display:flex;gap:10px;align-items:baseline;font-size:15.5px;line-height:1.45;color:#1F1A17"><span style="flex:1;min-width:0;overflow-wrap:anywhere;color:#1F1A17">${m?`<b style="font-weight:800">${E(m[1])}</b> `:''}${E(m?m[2]:x)}</span>${pr!==''?`<b style="flex:none;font-weight:800;color:#1F1A17">S/ ${pr.toFixed(2)}</b>`:''}</div>`});
    return rows.join('')+(np>1?`<div style="display:flex;gap:10px;align-items:baseline;font-size:15.5px;border-top:1px solid #F1E4DA;padding-top:6px;color:#1F1A17"><span style="flex:1">Total</span><b style="font-weight:800">S/ ${sum.toFixed(2)}</b></div>`:'')}
  /* persona o lugar: nombre, dirección debajo y botones Ir · Llamar · WhatsApp */
  function pDir(d,r){d=String(d||'').replace(/https?:\/\/\S+/g,'').trim();r=String(r||'').trim();return d?E(d)+(r?'<br>Ref.: '+E(r):''):''}
  function itCard(lbl,t){const r=itRows(t);if(!r)return '';return `<div class="sum" style="gap:8px"><div class="lbl">${lbl}</div>`+r+`</div>`}
  if(window.__pdPasosAdm||!window.PdPasos)return;window.__pdPasosAdm=1;
  const LK=v=>{const t=String(v||'').trim();const m=t.match(/https?:\/\/\S+/);return m?m[0]:''};
  const U=PdPasos.util,E=U.E,M=U.money;
  const L=()=>{try{return Array.isArray(allOrders)?allOrders:[]}catch(e){return window.allOrders||[]}};

  /* Servicios combinados: pedidos con el mismo grupo_servicio van juntos */
  function grupoH(o){if(!o||!o.grupo_servicio)return '';const G=L().filter(x=>x&&x.grupo_servicio===o.grupo_servicio&&String(x.id)!==String(o.id));if(!G.length)return '';
    const N={recojo_entrega:'Recojo y entrega',compra:'Compra',encomienda:'Encomienda'};
    return `<div style="border-radius:18px;border:1.5px solid #EBB896;background:#FFFFFF;padding:12px 14px;margin:0 0 12px;display:flex;flex-direction:column;gap:8px"><b style="font-size:15px;color:#9A330A">Servicio combinado</b><span style="font-size:14px;color:#6B5E55;line-height:1.4">Este pedido va junto con ${G.length>1?'estos servicios':'este servicio'} del mismo cliente:</span>${G.map(x=>`<button type="button" data-act="grp" data-id="${E(x.id)}" style="display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;min-height:48px;padding:8px 12px;border-radius:14px;border:1.5px solid #F1E4DA;background:#FFFFFF;font:inherit;font-size:15px;color:#1F1A17;text-align:left;cursor:pointer"><span style="flex:1;min-width:0"><b>${E(N[x.tipo_servicio]||'Pedido')}</b> · ${E(U.ref(x.id))}</span><span style="font-size:14px;font-weight:800;color:#C4410C">Ver</span></button>`).join('')}</div>`}
  const MOTOS=()=>{try{return Array.isArray(allMotos)?allMotos:[]}catch(e){return []}};
  const D=()=>{try{return db}catch(e){return window.db}};
  const NEG=id=>{try{const m=window.adminRestaurantsById;return (m&&m.get&&(m.get(String(id))||m.get(id)))||{}}catch(e){return {}}};
  const svc=o=>{const t=String(o?.tipo_servicio||'').toLowerCase();return t.includes('encomienda')?'enc':t.includes('compra')?'compra':t.includes('recojo')?'recojo':'pedido'};
  const esNegocio=o=>!!o&&svc(o)==='pedido'&&!!o.negocio_id;
  const st=o=>String(o?.estado||'').toLowerCase();
  /* Botón de WhatsApp para avisar al negocio que tiene un pedido sin aceptar */
  const avisoNeg=(o,n,negNom,id,cli)=>{
    let tel=String(n.telefono||'').replace(/\D/g,'');if(tel.length===9)tel='51'+tel;if(tel.length<11)tel='';
    const min=o.creado_en?Math.floor((Date.now()-new Date(o.creado_en).getTime())/60000):0;
    const txt=['Hola, '+negNom+' 👋','','Tienes un *pedido en espera* en *pidemas.pe*.','','🧾 Pedido: *'+U.ref(id)+'*','👤 Cliente: '+cli,Number(o.subtotal)>0?'💰 Productos: S/ '+Number(o.subtotal).toFixed(2):'',min>=1&&min<180&&!o.programado_para?'⏱️ Espera hace '+min+' min':'','','Por favor entra a tu panel y acéptalo:','https://pidemas.pe/negocio/','','¡Gracias!'].filter((x,i,a)=>x!==''||a[i-1]!=='').join('\n');
    return `<a class="b g" style="box-sizing:border-box;width:100%;justify-content:center" href="https://wa.me/${tel}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Avisar al negocio por WhatsApp</a>`+(tel?'':`<div style="font-size:14px;color:#B42318">Este negocio no tiene celular registrado: elige el contacto en WhatsApp.</div>`);
  };
  const elegido={},tiempoSel={},pagoSel={},progOn={},progVal={};
  const fProg=iso=>{try{return new Date(iso).toLocaleString('es-PE',{timeZone:'America/Lima',weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(_){return ''}};
  const progDef=()=>{const d=new Date(Date.now()+90*60000);d.setMinutes(Math.ceil(d.getMinutes()/30)*30,0,0);const z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes())};let abierto=null,error='';
  /* Opciones de tiempo: las mismas que ve el negocio al aceptar */
  function opcTiempo(n){const ops=['10–20 min','20–30 min','30–40 min'].map(t=>({t,n:t.match(/\d+/g).map(Number)[1]}));
    const ns=(String(n.tiempo_estimado||'').match(/\d+/g)||[]).map(Number),hi=ns.length?ns[ns.length-1]:0;let def=ops[0];if(hi)ops.forEach(x=>{if(Math.abs(x.n-hi)<Math.abs(def.n-hi))def=x});return {ops,def}}
  /* Cómo cobra el motorizado (pago_acordado): igual que cuando acepta el negocio */
  function opcPago(o,n){
    if(String(o.metodo_pago||'').toLowerCase()==='efectivo')return [['efectivo','Paga en efectivo al recibir','El motorizado cobra '+M(o.total)]];
    return [['yape','Paga todo con el Yape de Pidemás','El motorizado muestra el QR de Pidemás · cobra '+M(o.total)],
      ['yape_negocio','Paga todo con el Yape del negocio',n.yape_qr_url?'El motorizado muestra el QR del negocio · luego se le cobra el delivery':'El negocio no tiene QR de Yape subido',!n.yape_qr_url],
      ['solo_delivery','Ya pagó los productos al negocio','El motorizado cobra solo el delivery · '+M(o.costo_delivery)],
      ['pagado','Ya pagó todo','El motorizado no cobra nada · el negocio debe el delivery']];
  }
  /* El admin acepta el pedido en nombre del negocio (mismos datos que guarda la app del negocio) */
  async function aceptarPorNegocio(o,n){
    error='';const id=String(o.id),pago=pagoSel[id],min=tiempoSel[id]||opcTiempo(n).def.n;
    if(!pago){error='Elige cómo cobra el motorizado.';return}
    let prog=null;if(progOn[id]){const t=new Date(progVal[id]||'').getTime();if(!t||t<Date.now()+5*60000){error='Elige la fecha y hora de la entrega programada (que sea más tarde que ahora).';return}prog=new Date(t).toISOString()}
    const now=new Date().toISOString();
    const patch={estado:'confirmado',pago_acordado:pago,
      metodo_pago:pago==='yape_negocio'?'yape':pago==='pagado'?(o.metodo_pago||'yape'):pago==='solo_delivery'?(String(o.metodo_pago||'').toLowerCase()==='efectivo'?'efectivo':'yape'):pago,
      pago_confirmado:pago==='pagado',pago_negocio_confirmado:true,pago_negocio_confirmado_en:now,negocio_aceptado_en:now,tiempo_preparacion_min:prog?null:min};
    if(prog){patch.programado_para=prog;patch.recordatorio_prog_en=null}
    const {data,error:e}=await D().from('pedidos').update(patch).eq('id',o.id).eq('estado','pendiente').select('id');
    if(e){error='No se pudo aceptar: '+e.message;return}
    if(!data||!data.length){error='El pedido ya no está pendiente: quizá el negocio ya lo aceptó o se anuló. Actualiza la lista.';return}
    Object.assign(o,patch);
    try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}
  }

  /* ===== «Hacer el pedido por…»: se abre la app del motorizado (su mismo proceso de pasos) con la sesión del admin, y sí guarda ===== */
  const AVM_EST=['asignado','aceptado','pedido_aceptado','camino_recojo','en_camino','camino_entrega','en_entrega','confirmando_pago'];
  function abrirComoMoto(o){
    const mid=o&&o.motorizado_id;if(!mid)return;const mn=String(moto(o).nombre_completo||o.motorizado_nombre||'el motorizado').split(' ')[0];
    const old=document.querySelector('pd-actuar-moto');if(old&&old.__cerrar)old.__cerrar();
    const host=document.createElement('pd-actuar-moto');
    host.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483647;display:block;background:#FFF9F5';
    const r=host.attachShadow({mode:'open'});
    const url=location.origin+'/motorizado/?actuar='+encodeURIComponent(mid)+'&pedido='+encodeURIComponent(o.id)+'&t='+Date.now();
    r.innerHTML='<style>:host{all:initial}*{box-sizing:border-box}.v{position:absolute;inset:0;display:flex;flex-direction:column;background:#FFF9F5}.h{flex:0 0 auto;display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 8px) 14px 8px;background:#FDEBDF;border-bottom:1.5px solid #EBB896}.x{flex:none;width:42px;height:42px;border-radius:13px;border:1.5px solid #EBB896;background:#fff;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}.x svg{width:22px;height:22px}.t{display:flex;flex-direction:column;min-width:0;font-family:Inter,system-ui,sans-serif}.t b{font-size:16px;font-weight:800;color:#9A330A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.t span{font-size:12.5px;color:#6B5E55}.c{flex:1 1 auto;position:relative;min-height:0}iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#FFF9F5}</style><div class="v"><div class="c"><iframe title="App del motorizado" allow="camera"></iframe></div></div>';
    r.querySelector('iframe').src=url;
    const onMsg=e=>{if(e.origin===location.origin&&e.data&&e.data.pdActuarCerrar)host.__cerrar()};
    const onPop=()=>{if(host.isConnected)cerrar0()};
    function cerrar0(){removeEventListener('message',onMsg);removeEventListener('popstate',onPop);host.remove();setTimeout(()=>{window.__pdPopPropio=false},0);
      try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}try{if(PdPasos.isOpen())PdPasos.render()}catch(_){}}
    host.__cerrar=()=>{if(history.state&&history.state.pdActuar)history.back();else cerrar0()};
    window.__pdPopPropio=true;try{history.pushState({pdActuar:1},'')}catch(_){}
    addEventListener('message',onMsg);addEventListener('popstate',onPop);
    (document.body||document.documentElement).appendChild(host);
  }
  function avanzarMoto(o,m,k){try{
    if(!o||!o.motorizado_id||m.fin)return;
    const s=st(o);if(!AVM_EST.includes(s))return;
    const mn=String(moto(o).nombre_completo||o.motorizado_nombre||'el motorizado').split(' ')[0];
    const op={label:'Hacer el pedido por '+mn,run:()=>abrirComoMoto(o)};
    if(s==='asignado'||m.cta){m.alt=(m.alt||[]);m.alt.unshift(op);return}
    m.cta={label:'Hacer el pedido por '+mn,hint:'Se abre su app en este pedido: lo que hagas se guarda como si lo hiciera '+mn+'.',run:()=>abrirComoMoto(o)};
  }catch(_){}}
  /* El admin acepta el pedido en nombre del motorizado (lo mismo que guarda la app del motorizado) */
  async function aceptarPorMoto(o){
    error='';const mn=String(moto(o).nombre_completo||o.motorizado_nombre||'el motorizado').split(' ')[0];
    if(!(await (window.pdAdmPregunta||window.pdConfirmar||(t=>Promise.resolve(confirm(t))))('¿Aceptar el pedido por '+mn+'?\nConfírmale antes por llamada o WhatsApp que lo va a atender.')))return;
    const patch={estado:'aceptado',aceptado_en:new Date().toISOString()};
    const {data,error:e}=await D().from('pedidos').update(patch).eq('id',o.id).eq('estado','asignado').eq('motorizado_id',o.motorizado_id).select('id');
    if(e){error='No se pudo aceptar: '+e.message;return}
    if(!data||!data.length){error='El pedido ya no está esperando al motorizado: quizá ya lo aceptó, lo rechazó o se reasignó. Actualiza la lista.';return}
    Object.assign(o,patch);
    try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}
  }
  /* Compra: darle efectivo al motorizado para comprar (entra a su caja como ingreso del pedido) */
  const efV={},efMet={},efCap={},efC={};
  function efCargar(o){const id=String(o.id);if(efC[id]&&efC[id].t>Date.now()-60000)return;efC[id]={t:Date.now(),tot:efC[id]?efC[id].tot:null};
    D().from('movimientos_caja').select('monto').eq('pedido_id',o.id).eq('tipo','ingreso').ilike('descripcion','EFECTIVO PARA %').then(({data})=>{efC[id].tot=Math.round((data||[]).reduce((a,x)=>a+(Number(x.monto)||0),0)*100)/100;try{if(PdPasos.isOpen())PdPasos.render()}catch(_){}})}
  const cbC={};
  function cbCargar(o){const id=String(o.id);if(cbC[id]&&cbC[id].t>Date.now()-30000)return;cbC[id]={t:Date.now(),tot:cbC[id]?cbC[id].tot:null};
    D().from('movimientos_caja').select('monto').eq('pedido_id',o.id).eq('tipo','ingreso').ilike('descripcion','Cobro%').then(({data})=>{cbC[id].tot=Math.round((data||[]).reduce((a,x)=>a+(Number(x.monto)||0),0)*100)/100;try{if(PdPasos.isOpen())PdPasos.render()}catch(_){}})}
  async function pdCerrar(o,mn,sp){error='';
    if(!sp&&!(await (window.pdAdmPregunta||window.pdConfirmar||(t=>Promise.resolve(confirm(t))))('¿Cerrar la solicitud? '+mn+' ya cobró este pedido: queda como cobrado y no pasa a Cobros pendientes.')))return;
    let uid=null;try{uid=(await D().auth.getUser()).data.user.id}catch(_){}
    const patch={pago_despues_estado:'rechazado',pago_despues_resuelto_en:new Date().toISOString(),pago_despues_por:uid};
    const q=await D().from('pedidos').update(patch).eq('id',o.id).eq('pago_despues_estado','pendiente').select('id');
    if(q.error){error='No se pudo guardar: '+q.error.message;return}if(!q.data||!q.data.length){error='Esta solicitud ya no está pendiente. Actualiza la lista.';return}
    Object.assign(o,patch);try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}pdpBuscar()}
  const efAb={};
  function efKn(o,k){if(k==='enc')return 'la encomienda';const C=Array.isArray(o.compras_recojo)?o.compras_recojo.filter(Boolean):[];return C.length&&C.every(x=>/^Pagar el pedido al recoger/i.test(String(x.que||'')))?'pagar al recoger':'la compra'}
  function efectivoBox(o,mn,k){const kn=efKn(o,k);if(!o.motorizado_id||['entregado','cancelado'].includes(st(o)))return '';efCargar(o);
    const id=String(o.id),c=efC[id],v=efV[id]||'',mt=efMet[id]||'',dado=c&&c.tot>0,ab=!!efAb[id],num=Number(String(v).replace(',','.'))||0,n1=E(String(mn||'el motorizado').split(' ')[0]);
    const F='font-family:PdInter,Inter,system-ui,sans-serif;';
    const ico=`<span style="flex:0 0 44px;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:${dado?'#E9F6EE':'#F4EEE9'};color:${dado?'#1F6F43':'#1F1A17'}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg></span>`;
    const pill=t=>`<span style="flex:0 0 auto;padding:4px 10px;border-radius:999px;background:#FDEBDF;color:#9A330A;font-size:13px;font-weight:800;white-space:nowrap">${t}</span>`;
    let h=`<div style="${F}display:flex;flex-direction:column;gap:12px;padding:14px 16px;border-radius:18px;background:#FFFFFF;border:1.5px solid #EBB896;box-shadow:0 2px 10px rgba(196,65,12,.06)">`+
      `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span style="font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A">Efectivo para ${kn}</span>${dado?pill('Le diste '+M(c.tot)):''}</div>`+
      `<span style="display:block;margin-top:-4px;font-size:14px;line-height:1.4;color:#6B5E55">${dado?'Ya está en la caja de '+n1+'. Si necesita más, dale otra vez.':'¿'+n1+' no tiene dinero '+(k==='enc'?'para pagar en la agencia':'para comprar')+'? Dáselo aquí y se suma a su caja.'}</span>`;
    if(!ab){h+=`<button type="button" class="b" data-act="efab" style="height:50px;font-weight:800">${dado?'+ Darle más':'Darle efectivo a '+n1}</button></div>`;return h}
    const chip=(x,on)=>`<button type="button" data-act="efq" data-v="${x}" style="${F}height:48px;border-radius:14px;border:1.5px solid ${on?'#1F1A17':'#F1E4DA'};background:${on?'#F4EEE9':'#FFFFFF'};color:#1F1A17;font-size:15.5px;font-weight:800;cursor:pointer">S/ ${x}</button>`;
    h+=`<div><span style="display:block;margin:0 0 8px;font-size:12px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:#6B5E55">¿Cuánto le das?</span>`+
      `<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">${[20,50,100,200].map(x=>chip(x,num===x)).join('')}</div>`+
      `<div style="position:relative;margin-top:8px"><span style="position:absolute;left:14px;top:50%;transform:translateY(-50%);font-weight:800;color:#6B5E55">S/</span><input class="in" data-act="efm" inputmode="decimal" placeholder="Otro monto" value="${E(v)}" aria-label="Monto de efectivo para ${kn}" style="${F}height:52px;border-radius:14px;border:1.5px solid ${num>0&&![20,50,100,200].includes(num)?'#1F1A17':'#F1E4DA'};padding:0 14px 0 42px;font-size:17px;font-weight:700;box-sizing:border-box;width:100%;background:#FFFFFF;color:#1F1A17"></div></div>`;
    const seg=(x,lb)=>`<button type="button" data-act="efmet" data-v="${x}" aria-pressed="${mt===x}" style="${F}height:46px;border:0;border-radius:11px;background:${mt===x?'#FFFFFF':'transparent'};box-shadow:${mt===x?'0 1px 4px rgba(31,26,23,.15)':'none'};color:${mt===x?'#1F1A17':'#6B5E55'};font-size:15px;font-weight:800;cursor:pointer">${lb}</button>`;
    h+=`<div><span style="display:block;margin:0 0 8px;font-size:12px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:#6B5E55">¿Cómo se lo das?</span><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:#F4EEE9">${seg('Efectivo','Efectivo')}${seg('Yape','Yape')}</div>`+
      (mt?`<span style="display:block;margin-top:8px;font-size:13px;line-height:1.4;color:#6B5E55">${n1} recibe un aviso y confirma en su app que recibió el ${mt==='Yape'?'Yape':'efectivo'}.</span>`:'')+`</div>`;
    h+=`<button type="button" class="b o" data-act="efdar" style="height:54px;font-size:16px;font-weight:800">${num>0?'Darle '+M(num)+(mt?' por '+mt:''):'Darle efectivo'}</button>`+
      `<button type="button" data-act="efab" style="${F}height:36px;border:0;background:none;color:#6B5E55;font-size:14px;font-weight:700;cursor:pointer">Cancelar</button></div>`;
    return h}
  window.pdDupDar=async(motoId,monto)=>{try{const {data}=await D().from('movimientos_caja').select('monto,descripcion,creado_en').eq('motorizado_id',motoId).eq('tipo','ingreso').not('metodo','is',null).eq('monto',monto).gte('creado_en',new Date(Date.now()-15*60e3).toISOString()).order('creado_en',{ascending:false}).limit(1);return data&&data[0]||null}catch(_){return null}};
  window.pdDupMsg=(d,v,nom)=>{const s=Math.max(1,Math.round((Date.now()-new Date(d.creado_en).getTime())/1000));return 'Hace '+(s<60?s+' segundos':Math.round(s/60)+' minuto'+(Math.round(s/60)===1?'':'s'))+' ya le diste '+M(v)+' a '+nom+'.\n('+String(d.descripcion||'').replace(/^INGRESO DE ADMINISTRADOR · |^EFECTIVO PARA /i,'').slice(0,80)+')\n\n¿Quieres darle '+M(v)+' otra vez?'};
  async function efDar(o,mn,k){const kn=efKn(o,k);error='';const id=String(o.id),v=Math.round((Number(String(efV[id]||'').replace(',','.'))||0)*100)/100;
    if(!(v>0)){error='Escribe cuánto efectivo le das.';return}
    const mt=efMet[id]||'';if(!mt){error='Elige cómo se lo das: efectivo o Yape.';return}
    if(window.__pdDarBusy)return;
    {const dup=await window.pdDupDar(o.motorizado_id,v);const pq=window.pdAdmPregunta||window.pdConfirmar||(t=>Promise.resolve(confirm(t)));
      if(!(await pq(dup?window.pdDupMsg(dup,v,mn):'¿Darle '+M(v)+' a '+mn+' para '+kn+' '+U.ref(id)+'?\nSe suma a su caja.')))return}
    if(window.__pdDarBusy)return;window.__pdDarBusy=true;setTimeout(()=>{window.__pdDarBusy=false},5000);
    const url=null;
    const q=await D().from('movimientos_caja').insert({motorizado_id:o.motorizado_id,pedido_id:o.id,tipo:'ingreso',monto:v,descripcion:'EFECTIVO PARA '+kn.replace(/^la /,'').toUpperCase()+' · Pedido '+U.ref(id)+' · '+mt,metodo:mt==='Yape'?'yape':'efectivo',comprobante_url:url}).select('id');
    if(q.error||!q.data||!q.data.length){error='No se pudo registrar: '+(q.error?q.error.message:'sin confirmación');return}
    try{const mo=moto(o);if(mo.usuario_id)D().from('notificaciones').insert({usuario_id:mo.usuario_id,pedido_id:o.id,tipo:'sistema',titulo:'Efectivo para '+kn,mensaje:'Pidemás te dio '+M(v)+' para '+kn+' '+U.ref(id)+'. Ya está en tu caja.'}).then(()=>{})}catch(_){}
    try{const na=Math.round(((Number(o.compra_adelanto)||0)+v)*100)/100;const u=await D().from('pedidos').update({compra_adelanto:na}).eq('id',o.id);if(!u.error)o.compra_adelanto=na}catch(_){}
    efMet[id]='';efCap[id]=null;
    efV[id]='';efAb[id]=false;if(efC[id])efC[id].t=0;efCargar(o)}
  async function pagoDespues(o,mn,si,quitar,sp){error='';
    if(!sp&&!(await (window.pdAdmPregunta||window.pdConfirmar||(t=>Promise.resolve(confirm(t))))(si?(quitar?'¿'+mn+' no cobró?\nSe quita el cobro de '+M(Number(o.total)||0)+' de su caja y el pedido queda en Cobros pendientes para cobrárselo al cliente.':'¿Autorizar que el cliente pague después '+M(Number(o.total)||0)+'?\n'+mn+' entrega sin cobrar y queda en Cobros pendientes.'):'¿Rechazar? '+mn+' tendrá que cobrar ahora.')))return;
    let uid=null;try{uid=(await D().auth.getUser()).data.user.id}catch(_){}
    const now=new Date().toISOString(),patch=si?{pago_despues_estado:'autorizado',pago_despues_resuelto_en:now,pago_despues_por:uid,pago_servicio_momento:'al_final',pago_confirmado:false,...(quitar?{monto_recibido:0}:{})}:{pago_despues_estado:'rechazado',pago_despues_resuelto_en:now,pago_despues_por:uid};
    const q=await D().from('pedidos').update(patch).eq('id',o.id).eq('pago_despues_estado','pendiente').select('id');
    if(q.error){error='No se pudo guardar: '+q.error.message;return}if(!q.data||!q.data.length){error='Esta solicitud ya no está pendiente. Actualiza la lista.';return}
    Object.assign(o,patch);
    if(si&&quitar){try{const {data:mx}=await D().from('movimientos_caja').select('id,descripcion').eq('pedido_id',o.id).eq('tipo','ingreso').ilike('descripcion','Cobro%');for(const x of (mx||[]))await D().from('movimientos_caja').update({descripcion:String(x.descripcion||'')+' · BORRADO: el motorizado no cobró (pago después autorizado)'}).eq('id',x.id)}catch(_){}
      const r=await D().from('movimientos_caja').delete().eq('pedido_id',o.id).eq('tipo','ingreso').ilike('descripcion','Cobro%').select('id');try{await D().from('cobros').delete().eq('pedido_id',o.id).eq('metodo_pago','efectivo')}catch(_){}if(r.error)error='Se autorizó, pero no se pudo quitar el cobro de la caja: '+r.error.message;try{delete cbC[String(o.id)]}catch(_){}}
    try{const mo=moto(o);if(mo.usuario_id)D().from('notificaciones').insert({usuario_id:mo.usuario_id,pedido_id:o.id,tipo:'sistema',titulo:si?'Pago después autorizado':(/^(efectivo|yape)$/.test(String(o.pago_despues_metodo||''))?'Cambio de forma de pago no aprobado':'Pago después no autorizado'),mensaje:si?'Entrega el pedido '+U.ref(String(o.id))+' sin cobrar: el cliente le paga a Pidemás.':'Cobra el pedido '+U.ref(String(o.id))+' ahora.'}).then(()=>{})}catch(_){}
    try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}
    pdpBuscar()}
  /* El motorizado pide cambiar la forma de pago a efectivo o Yape: solo Pidemás la cambia */
  const FPN={efectivo:'Efectivo',yape:'Yape',al_final:'Al final a Pidemás'};
  const fpActual=o=>String(o.pago_servicio_momento||'').toLowerCase()==='al_final'?'al_final':String(o.pago_servicio_momento||'').toLowerCase()==='recojo_yape'||String(o.metodo_pago||'').toLowerCase()==='yape'?'yape':'efectivo';
  async function cambioForma(o,mn){error='';const fp=String(o.pago_despues_metodo||'');if(!/^(efectivo|yape)$/.test(fp)){error='Pedido de cambio no válido.';return}
    let uid=null;try{uid=(await D().auth.getUser()).data.user.id}catch(_){}
    const mom=String(o.pago_servicio_momento||'').toLowerCase(),t=String(o.tipo_servicio||'').toLowerCase();
    const nm=mom.startsWith('recojo_')?'recojo_'+fp:mom==='al_final'?(String(o.quien_paga||'')==='envia'&&/recojo|encomienda/.test(t)?'recojo_'+fp:null):o.pago_servicio_momento;
    const patch={pago_despues_estado:'cambiado',pago_despues_resuelto_en:new Date().toISOString(),pago_despues_por:uid,metodo_pago:fp,pago_servicio_momento:nm};
    const q=await D().from('pedidos').update(patch).eq('id',o.id).eq('pago_despues_estado','pendiente').select('id');
    if(q.error){error='No se pudo guardar: '+q.error.message;return}if(!q.data||!q.data.length){error='Esta solicitud ya no está pendiente. Actualiza la lista.';return}
    Object.assign(o,patch);
    try{const mo=moto(o);if(mo.usuario_id)D().from('notificaciones').insert({usuario_id:mo.usuario_id,pedido_id:o.id,tipo:'sistema',titulo:'Forma de pago cambiada',mensaje:'Pidemás cambió el pedido '+U.ref(String(o.id))+' a '+FPN[fp]+'. Cobra con '+FPN[fp]+'.'}).then(()=>{})}catch(_){}
    try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}
    pdpBuscar()}
  /* Aviso flotante: pedidos donde el motorizado pide que el cliente pague después */
  let pdpL=[],pdpT=0;
  async function pdpBuscar(){try{const {data}=await D().from('pedidos').select('id,motorizado_nombre,total,pago_despues_motivo,pago_despues_metodo').eq('pago_despues_estado','pendiente').order('pago_despues_solicitado_en',{ascending:true}).limit(10);
      const antes=pdpL.map(x=>x.id).join(),nuevo=(data||[]).some(x=>!pdpL.some(y=>y.id===x.id));pdpL=data||[];pdpPintar();
      if(nuevo){try{navigator.vibrate&&navigator.vibrate([120,80,120])}catch(_){}try{window.PdSound&&PdSound.on&&PdSound.ready&&PdSound.ready().then(ok=>ok&&PdSound.seq&&PdSound.seq([[880,0,.18],[1175,.2,.25]],.3))}catch(_){}}}catch(_){}}
  function pdpPintar(){{const e0=document.getElementById('pdPagoDespues');if(e0)e0.remove();return}let el=document.getElementById('pdPagoDespues');
    if(!pdpL.length){if(el)el.remove();return}
    if(!el){el=document.createElement('button');el.type='button';el.id='pdPagoDespues';el.style.cssText='position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:2147483000;display:flex;align-items:center;gap:10px;padding:12px 14px;border:0;border-radius:16px;background:#8A5A00;color:#FFFFFF;font:inherit;font-family:inherit;font-size:14.5px;font-weight:800;text-align:left;box-shadow:0 10px 30px rgba(31,26,23,.3);cursor:pointer';
      el.addEventListener('click',()=>{const x=pdpL[0];if(x)abrir(x.id)});document.body.appendChild(el)}
    const x=pdpL[0];el.innerHTML='<span style="flex:1;min-width:0">'+E((x.motorizado_nombre||'Un motorizado').split(' ')[0])+(/^(efectivo|yape)$/.test(String(x.pago_despues_metodo||''))?' pide cobrar con '+FPN[x.pago_despues_metodo]:' pide que el cliente pague después')+' · '+M(Number(x.total)||0)+(pdpL.length>1?' · +'+(pdpL.length-1)+' más':'')+'<br><span style="font-weight:600;opacity:.9">Toca para autorizar o rechazar</span></span>';
    el.style.display=PdPasos.isOpen&&PdPasos.isOpen()?'none':'flex'}
  setTimeout(pdpBuscar,3000);setInterval(pdpBuscar,20000);setInterval(pdpPintar,1500);
  /* Aviso flotante: el negocio yapeó el delivery a Pidemás · confirmar que llegó */
  let ydL=[];
  async function ydBuscar(){try{const desde=new Date(Date.now()-7*864e5).toISOString();
      const {data}=await D().from('pedidos').select('id,costo_delivery,negocio_id,motorizado_nombre,delivery_captura_en,nombre_remitente').eq('pago_acordado','pagado').not('delivery_captura_en','is',null).is('delivery_negocio_cobrado_en',null).neq('estado','cancelado').gte('delivery_captura_en',desde).order('delivery_captura_en',{ascending:true}).limit(10);
      const nuevo=(data||[]).some(x=>!ydL.some(y=>y.id===x.id));ydL=data||[];ydPintar();
      if(nuevo){try{navigator.vibrate&&navigator.vibrate([120,80,120])}catch(_){}}}catch(_){}}
  async function ydSi(x){const mon=M(Number(x.costo_delivery)||0),nn=(x.negocios&&x.negocios.nombre)||x.nombre_negocio||x.nombre_remitente||'el negocio';
    if(!(await (window.pdAdmPregunta||window.pdConfirmar||(t=>Promise.resolve(confirm(t))))('¿Te llegó el Yape de '+mon+' de '+nn+'?\nEl delivery del pedido '+U.ref(String(x.id))+' queda cobrado.')))return;
    const q=await D().from('pedidos').update({delivery_negocio_cobrado_en:new Date().toISOString()}).eq('id',x.id).is('delivery_negocio_cobrado_en',null).select('id');
    if(q.error){alert('No se pudo guardar: '+q.error.message);return}
    try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}ydBuscar()}
  function ydPintar(){{const e0=document.getElementById('pdYapeDel');if(e0)e0.remove();return}let el=document.getElementById('pdYapeDel');
    if(!ydL.length){if(el)el.remove();return}
    if(!el){el=document.createElement('div');el.id='pdYapeDel';el.setAttribute('role','alert');
      el.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);z-index:2147483000;display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:18px;background:#FFFFFF;border:1.5px solid #EBB896;color:#1F1A17;font-family:PdInter,Inter,system-ui,sans-serif;box-shadow:0 12px 30px rgba(31,26,23,.22)';
      el.addEventListener('click',ev=>{const b=ev.target.closest('[data-yd]');if(!b)return;const x=ydL[0];if(!x)return;if(b.dataset.yd==='si')ydSi(x);else abrir(x.id)});document.body.appendChild(el)}
    const x=ydL[0],nn=(x.negocios&&x.negocios.nombre)||x.nombre_negocio||x.nombre_remitente||'Un negocio';
    el.innerHTML='<span style="font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A">Yape del delivery por confirmar'+(ydL.length>1?' · '+ydL.length:'')+'</span>'+
      '<span style="font-size:15px;line-height:1.4"><b>'+E(nn)+'</b> yapeó <b>'+M(Number(x.costo_delivery)||0)+'</b> a Pidemás · pedido '+E(U.ref(String(x.id)))+(x.motorizado_nombre?' · avisó '+E(String(x.motorizado_nombre).split(' ')[0]):'')+'. Revisa tu Yape.</span>'+
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" class="b" data-yd="ver" style="height:46px;border-radius:12px;border:1.5px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;font:800 14.5px PdInter,Inter,system-ui,sans-serif">Ver pedido</button><button type="button" data-yd="si" style="height:46px;border-radius:12px;border:0;background:#C4410C;color:#FFFFFF;font:800 14.5px PdInter,Inter,system-ui,sans-serif">Sí, me llegó</button></div>';
    el.style.display=PdPasos.isOpen&&PdPasos.isOpen()?'none':'flex'}
  setTimeout(ydBuscar,4000);setInterval(ydBuscar,20000);setInterval(ydPintar,1500);
  /* Alertas que bloquean la pantalla (mismo modelo que el aviso de dinero del motorizado):
     no se cierran hasta responder. «Ver pedido» la oculta mientras el pedido está abierto. */
  {const AL={luego:{},abierta:null,busy:false,verId:null,rech:''};
    const pregunta0=window.pdAdmPregunta;
    const sonar=()=>{try{navigator.vibrate&&navigator.vibrate([300,120,300,120,600])}catch(_){}try{window.PdSound&&PdSound.on&&PdSound.ready&&PdSound.ready().then(ok=>ok&&PdSound.seq&&PdSound.seq([[784,0,.22],[1046,.3,.26]],.35))}catch(_){}};
    const n1=s=>String(s||'').trim().split(/\s+/)[0]||'';
    async function juntar(){const L2=[],D3=new Date(Date.now()-3*864e5).toISOString();
      try{const r=await D().from('pedidos').select('*').eq('pago_despues_estado','pendiente').order('pago_despues_solicitado_en',{ascending:true}).limit(5);
        for(const o of (r.data||[])){const c=await D().from('movimientos_caja').select('monto').eq('pedido_id',o.id).eq('tipo','ingreso').ilike('descripcion','Cobro%');const cob=Math.round(((c.data||[]).reduce((a,x)=>a+(Number(x.monto)||0),0))*100)/100;L2.push({k:'pd:'+o.id,tipo:'pd',o,cob})}}catch(_){}
      try{const r=await D().from('pedidos').select('id,costo_delivery,motorizado_nombre,delivery_captura_en,nombre_remitente').eq('pago_acordado','pagado').not('delivery_captura_en','is',null).is('delivery_negocio_cobrado_en',null).neq('estado','cancelado').gte('delivery_captura_en',new Date(Date.now()-7*864e5).toISOString()).order('delivery_captura_en',{ascending:true}).limit(5);(r.data||[]).forEach(x=>L2.push({k:'yd:'+x.id,tipo:'yd',x}))}catch(_){}
      try{const r=await D().from('cobros').select('id,pedido_id,motorizado_id,monto,confirmado_en').eq('metodo_pago','yape').eq('confirmado',true).is('yape_recibido_en',null).gte('confirmado_en',D3).order('confirmado_en',{ascending:true}).limit(5);
        const ids=(r.data||[]).map(c=>c.pedido_id).filter(Boolean);let P={};if(ids.length){const q=await D().from('pedidos').select('id,nombre_cliente,motorizado_nombre,estado,pago_acordado').in('id',ids);(q.data||[]).forEach(p=>P[p.id]=p)}
        (r.data||[]).forEach(c=>{const p=P[c.pedido_id];if(p&&(['cancelado','rechazado'].includes(String(p.estado))||p.pago_acordado==='yape_negocio'))return;L2.push({k:'yc:'+c.id,tipo:'yc',c,p:p||{}})})}catch(_){}
      try{const r=await D().from('movimientos_caja').select('id,motorizado_id,pedido_id,monto,descripcion,comprobante_url,creado_en').eq('revision','pendiente').gte('creado_en',D3).order('creado_en',{ascending:true}).limit(5);
        const ms=[...new Set((r.data||[]).map(x=>x.motorizado_id))];let MN={};if(ms.length){const q=await D().from('motorizados').select('id,nombre_completo').in('id',ms);(q.data||[]).forEach(m=>MN[m.id]=m.nombre_completo)}
        (r.data||[]).forEach(x=>L2.push({k:'rv:'+x.id,tipo:'rv',x,mn:MN[x.motorizado_id]||'El motorizado'}))}catch(_){}
      try{const r=await D().from('movimientos_caja').select('id,motorizado_id,pedido_id,monto,descripcion,creado_en').eq('tipo','retiro').ilike('descripcion','%SOBRE PRESUPUESTO%').is('revision',null).gte('creado_en',D3).limit(5);
        const ms=[...new Set((r.data||[]).map(x=>x.motorizado_id))];let MN={};if(ms.length){const q=await D().from('motorizados').select('id,nombre_completo').in('id',ms);(q.data||[]).forEach(m=>MN[m.id]=m.nombre_completo)}
        (r.data||[]).forEach(x=>L2.push({k:'sp:'+x.id,tipo:'sp',x,mn:MN[x.motorizado_id]||'El motorizado'}))}catch(_){}
      try{const {data:mv}=await D().from('movimientos_caja').select('motorizado_id,tipo,monto,descripcion,creado_en').order('creado_en',{ascending:true}).limit(20000);
        const {data:mo}=await D().from('motorizados').select('id,nombre_completo,activo');const G={};
        (mv||[]).forEach(x=>{const g=G[x.motorizado_id]||(G[x.motorizado_id]={s:0,liq:null,desde:null});const v=Number(x.monto)||0;g.s+=x.tipo==='ingreso'?v:-v;if(x.tipo==='retiro'&&/^LIQUIDACI/i.test(String(x.descripcion||''))){g.liq=x.creado_en;g.desde=null}else if(Math.abs(g.s)<0.005)g.desde=null;/* si la caja quedó en cero (entrega parcial que la cuadra), lo pendiente empieza de nuevo */else if(!g.desde)g.desde=x.creado_en});
        const dia=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:'America/Lima'}),hoy=dia(Date.now()),hora=Number(new Date().toLocaleString('en-US',{timeZone:'America/Lima',hour:'numeric',hour12:false}));
        (mo||[]).forEach(m=>{const g=G[m.id];if(!g)return;const sal=Math.round(g.s*100)/100;if(!(sal>0.004))return;
          const nm=String(m.nombre_completo||'El motorizado').trim().split(/\s+/)[0];let por='';if(g.liq&&!g.desde)por='A '+nm+' le quedó dinero en la caja después de liquidar';else if(g.desde&&dia(g.desde)<hoy)por=nm+' tiene efectivo de días anteriores sin entregar';else if(hora>=23)por=nm+' todavía no entrega su caja de hoy';
          if(por)L2.push({k:'cj:'+m.id+':'+hoy,tipo:'cj',m,sal,por})})}catch(_){}
      return L2}
    function cerrar(){const d=document.getElementById('pdAlertaAdm');if(d){try{d.hidePopover&&d.hidePopover()}catch(_){}d.remove()}AL.abierta=null;AL.rech=''}
    function ver(id){AL.verId=String(id);cerrar();try{abrir(id)}catch(_){}}
    function contenido(a){const btn=(k,t,prim)=>`<button type="button" data-k="${k}" style="height:${prim?58:48}px;border:${prim?0:'1.5px solid #F1E4DA'};border-radius:${prim?16:14}px;background:${prim?'#C4410C':'#FFFFFF'};color:${prim?'#FFFFFF':'#1F1A17'};font:${prim?800:700} ${prim?17:15}px PdInter,Inter,system-ui,sans-serif;cursor:pointer">${t}</button>`;
      const verB=id=>`<button type="button" data-k="ver" data-id="${E(id)}" style="height:40px;border:0;background:none;color:#6B5E55;font:700 14.5px PdInter,Inter,system-ui,sans-serif;cursor:pointer;text-decoration:underline">Ver el pedido ${E(U.ref(String(id)))}</button>`;
      if(a.tipo==='pd'&&/^(efectivo|yape)$/.test(String(a.o.pago_despues_metodo||''))){const o=a.o,mn=n1(o.motorizado_nombre)||'El motorizado',fp=o.pago_despues_metodo,ac=fpActual(o);
        return {kick:'Cambio de forma de pago',monto:M(Number(o.total)||0),t:E(mn)+' pide cobrar con '+E(FPN[fp]),s:'Ahora es '+E(FPN[ac])+'.'+(o.pago_despues_motivo?' Motivo: '+E(o.pago_despues_motivo)+'.':'')+' Solo tú puedes cambiarla.',
          b:btn('cam','Cambiar a '+FPN[fp],1)+btn('rech','Mantener '+FPN[ac]),v:verB(o.id)}}
      if(a.tipo==='pd'){const o=a.o,mn=n1(o.motorizado_nombre)||'El motorizado';
        return {kick:'Pago después por autorizar',monto:M(Number(o.total)||0),t:E(mn)+' pide que el cliente pague después',s:(o.pago_despues_motivo?'Motivo: '+E(o.pago_despues_motivo)+'. ':'')+(a.cob>0?E(mn)+' ya registró un cobro de '+M(a.cob)+' en su caja.':'Si autorizas, entrega sin cobrar y queda en Cobros pendientes.'),
          b:a.cob>0?btn('cerrar','Ya cobró · cerrar',1)+btn('autq','No cobró · autorizar'):btn('aut','Autorizar',1)+btn('rech','Rechazar · que cobre ahora'),v:verB(o.id)}}
      if(a.tipo==='yd'){const x=a.x;return {kick:'Yape del delivery',monto:M(Number(x.costo_delivery)||0),t:E(x.nombre_remitente||'Un negocio')+' dice que te yapeó el delivery',s:'Revisa tu Yape: confirma solo si ya te llegó.',b:`<input data-op inputmode="numeric" placeholder="N.° de operación del Yape" style="height:48px;border:1.5px solid #F1E4DA;border-radius:12px;padding:0 12px;font:inherit;font-size:16px;text-align:center">`+btn('si','Sí, me llegó',1)+btn('no','Todavía no me llega'),v:verB(x.id)}}
      if(a.tipo==='yc'){const c=a.c,p=a.p;return {kick:'Yape del cliente',monto:M(Number(c.monto)||0),t:'El cliente'+(p.nombre_cliente?' '+E(n1(p.nombre_cliente)):'')+' pagó por Yape'+(p.motorizado_nombre?' · cobró '+E(n1(p.motorizado_nombre)):''),s:'Revisa tu Yape: confirma solo si ya te llegó.',b:`<input data-op inputmode="numeric" placeholder="N.° de operación del Yape" style="height:48px;border:1.5px solid #F1E4DA;border-radius:12px;padding:0 12px;font:inherit;font-size:16px;text-align:center">`+btn('si','Sí, me llegó',1)+btn('no','Todavía no me llega'),v:c.pedido_id?verB(c.pedido_id):''}}
      if(a.tipo==='sp'){const x=a.x;return {kick:'Compra sobre el presupuesto',monto:M(Number(x.monto)||0),t:E(n1(a.mn))+' gastó más de lo previsto',s:E(String(x.descripcion||'').replace(/^.*SOBRE PRESUPUESTO/i,'Presupuesto').replace(/[()]/g,''))+'. Revisa antes de que le cobre al cliente.',b:btn('apr','Está bien',1)+btn('no','Revisar luego'),v:x.pedido_id?verB(x.pedido_id):''}}
      if(a.tipo==='cj')return {kick:'Caja sin cerrar',monto:M(a.sal),t:E(a.por),s:'Recíbele la caja o registra el faltante con su motivo.',b:btn('vercaja','Ver su caja',1)+btn('no','Recordar en 2 horas'),v:''};
      const x=a.x;return {kick:'Gasto por revisar',monto:M(Number(x.monto)||0),t:E(n1(a.mn))+' registró: '+E(String(x.descripcion||'').split('·')[0].trim().toLowerCase()),s:(x.comprobante_url?`<a href="${E(x.comprobante_url)}" target="_blank" rel="noopener" style="color:#C4410C;font-weight:800">Ver la foto</a> · `:'Sin foto · ')+'Apruébalo si está bien.'+(AL.rech!==''?`<textarea data-rm rows="2" placeholder="¿Por qué lo rechazas? (el motorizado lo verá)" style="display:block;width:100%;box-sizing:border-box;margin-top:10px;border:1.5px solid #F1E4DA;border-radius:12px;padding:10px;font:inherit;font-size:15px">${E(AL.rech==='-'?'':AL.rech)}</textarea>`:''),
        b:AL.rech!==''?btn('rok','Rechazar',1)+btn('rx','Volver'):btn('apr','Aprobar',1)+btn('rec','Rechazar'),v:x.pedido_id?verB(x.pedido_id):''}}
    function mostrar(a){AL.abierta=a;const c=contenido(a);let d=document.getElementById('pdAlertaAdm');const nuevo=!d;
      if(!d){d=document.createElement('div');d.id='pdAlertaAdm';d.style.cssText='position:fixed;inset:0;margin:0;border:0;width:100%;height:100%;max-width:none;max-height:none;overflow:auto;z-index:2147483646;background:rgba(31,26,23,.6);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;font-family:PdInter,Inter,system-ui,sans-serif';
        d.addEventListener('click',async ev=>{const b=ev.target.closest('[data-k]');if(!b||AL.busy)return;await accion(b.dataset.k,b)});
        d.addEventListener('input',ev=>{if(ev.target.matches('[data-rm]'))AL.rech=ev.target.value||'-'})}
      d.innerHTML=`<div role="alertdialog" aria-modal="true" aria-labelledby="pdAlT" style="width:100%;max-width:420px;background:#FFFFFF;border-radius:24px;padding:22px 20px 14px;box-shadow:0 20px 50px rgba(0,0,0,.3);display:flex;flex-direction:column;gap:10px;text-align:center;box-sizing:border-box">
        <span style="align-self:center;width:68px;height:68px;border-radius:50%;background:#FDEBDF;color:#C4410C;display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg></span>
        <span style="font-size:12.5px;font-weight:800;letter-spacing:.08em;color:#9A330A;text-transform:uppercase">${c.kick}</span>
        <b id="pdAlT" style="font-size:34px;line-height:1.1;color:#1F1A17">${c.monto}</b>
        <span style="font-size:16.5px;line-height:1.4;color:#1F1A17;font-weight:700">${c.t}</span>
        <span style="font-size:14.5px;line-height:1.45;color:#6B5E55">${c.s}</span>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">${c.b}</div>${c.v}
        <span data-err style="display:none;font-size:14px;color:#B42318"></span></div>`;
      if(nuevo){if('popover' in d)d.setAttribute('popover','manual');document.body.appendChild(d);try{d.showPopover&&d.showPopover()}catch(_){}sonar()}}
    async function accion(k,b){const a=AL.abierta;if(!a)return;if(k==='ver'){ver(b.dataset.id);return}
      if(k==='no'){AL.luego[a.k]=Date.now()+(a.tipo==='cj'?2*3600e3:a.tipo==='sp'?30*60e3:2*60e3);cerrar();setTimeout(buscar,500);return}
      if(k==='vercaja'){AL.luego[a.k]=Date.now()+2*3600e3;cerrar();try{window.pdAbrirCajaMoto&&window.pdAbrirCajaMoto(a.m.id)}catch(_){}return}
      if(k==='no'&&a.tipo==='cj'){AL.luego[a.k]=Date.now()+2*3600e3;cerrar();return}
      let op='';if(k==='si'&&(a.tipo==='yc'||a.tipo==='yd')){const i=document.querySelector('#pdAlertaAdm [data-op]');op=String(i&&i.value||'').trim();if(op.length<3){const s=document.querySelector('#pdAlertaAdm [data-err]');if(s){s.style.display='block';s.textContent='Escribe el n.° de operación del Yape para confirmar.'}if(i)i.focus();return}}
      if(k==='rec'){AL.rech='-';mostrar(a);return}if(k==='rx'){AL.rech='';mostrar(a);return}
      AL.busy=true;const t0=b.textContent;b.textContent='Guardando…';b.disabled=true;let err='';
      try{const ahora=new Date().toISOString();let uid=null;try{uid=(await D().auth.getUser()).data.user.id}catch(_){}
        if(a.tipo==='pd'){const mn=a.o.motorizado_nombre||'El motorizado';error='';
          if(k==='cam')await cambioForma(a.o,mn);else if(k==='cerrar')await pdCerrar(a.o,mn,true);else await pagoDespues(a.o,mn,k!=='rech',k==='autq',true);err=error}
        else if(a.tipo==='yd'){let ob='';try{const {data:px}=await D().from('pedidos').select('observaciones').eq('id',a.x.id).maybeSingle();ob=String(px&&px.observaciones||'')}catch(_){}const q=await D().from('pedidos').update({delivery_negocio_cobrado_en:ahora,observaciones:(ob?ob+' | ':'')+'Yape del delivery del negocio · op. '+op}).eq('id',a.x.id).is('delivery_negocio_cobrado_en',null);if(q.error)err=q.error.message}
        else if(a.tipo==='yc'){const q=await D().from('cobros').update({yape_recibido_en:ahora,yape_recibido_por:uid,observacion:'Yape op. '+op}).eq('id',a.c.id);if(q.error)err=q.error.message}
        else if(a.tipo==='sp'){const q=await D().from('movimientos_caja').update({revision:'aprobado',revisado_en:ahora,revision_nota:null}).eq('id',a.x.id);if(q.error)err=q.error.message}
        else if(a.tipo==='rv'){const upd=k==='apr'?{revision:'aprobado',revisado_en:ahora,revision_nota:null}:{revision:'rechazado',revisado_en:ahora,revision_nota:(AL.rech&&AL.rech!=='-'?AL.rech.trim():'')||'Sin comprobante'};const q=await D().from('movimientos_caja').update(upd).eq('id',a.x.id);if(q.error)err=q.error.message}
      }catch(e){err=String(e&&e.message||e)}
      AL.busy=false;
      if(err){b.disabled=false;b.textContent=t0;const s=document.querySelector('#pdAlertaAdm [data-err]');if(s){s.style.display='block';s.textContent='No se pudo guardar: '+err}return}
      cerrar();try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}try{window.pdCtl&&pdCtl.contar()}catch(_){}try{if(PdPasos.isOpen())PdPasos.render()}catch(_){}setTimeout(buscar,600)}
    async function buscar(){if(AL.abierta||AL.busy||document.hidden)return;
      if(AL.verId){try{if(PdPasos.isOpen())return}catch(_){}AL.verId=null}
      const L2=await juntar();const a=L2.find(x=>!(AL.luego[x.k]>Date.now()));if(a&&!AL.abierta)mostrar(a)}
    window.pdAlertasAdm={buscar};
    setTimeout(buscar,3500);setInterval(buscar,15000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(buscar,500)});}

  /* «hace X min» para saber cuánto lleva el motorizado donde el cliente */
  const hace=t=>{const m=Math.max(0,Math.round((Date.now()-new Date(t).getTime())/60000));return m<1?'hace un momento':m<60?'hace '+m+' min':'hace '+Math.floor(m/60)+' h'+(m%60?' '+(m%60)+' min':'')};
  const llego=(t,quien,mn,fin)=>{if(!t)return U.st(E(mn)+' llegó donde '+E(quien),'ok');const m=(Date.now()-new Date(t).getTime())/60000;
    return U.st(E(mn)+' llegó donde '+E(quien)+' · '+U.hora(t)+(fin?'':' · '+hace(t)),!fin&&m>=10?'':'ok')+(!fin&&m>=10?U.note('Lleva '+hace(t).replace('hace ','')+' en la entrega. Si algo pasa, llámalo.'):'')};
  const km=(a,b,c,d)=>{if([a,b,c,d].some(v=>v==null||v===''||isNaN(v)))return null;const R=6371,r=x=>x*Math.PI/180,dl=r(c-a),dn=r(d-b);const h=Math.sin(dl/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
  function etapa(o){
    const s=st(o);
    if(s==='cancelado')return -1;if(s==='entregado')return 4;
    if(s==='pendiente')return 0;
    if(s==='confirmado'&&!o.motorizado_id)return 1;
    if(['asignado','aceptado','pedido_aceptado','camino_recojo','confirmado'].includes(s))return 2;
    if(['en_camino','en_entrega','camino_entrega','confirmando_pago'].includes(s))return 3;
    return 0;
  }
  function moto(o){return MOTOS().find(m=>String(m.id)===String(o.motorizado_id))||o.motorizados||{}}
  async function asignar(id){
    error='';const mid=elegido[id];if(!mid){error='Elige un motorizado.';return}
    if(typeof window.assignOrder!=='function'&&typeof assignOrder!=='function'){error='No se encontró la acción de asignar. Actualiza la app.';return}
    const box=document.getElementById('ordersMsg'),antes=box?box.textContent:'';
    try{await (window.assignOrder||assignOrder)(id,mid)}catch(e){error=String(e?.message||e)}
    const ahora=box?String(box.textContent||'').trim():'';
    if(!error&&ahora&&ahora!==antes&&/no se|primero|error/i.test(ahora))error=ahora;
  }
  async function deliveryCobrado(o){
    error='';
    if(!(await (window.pdAdmPregunta||window.pdConfirmar||(t=>Promise.resolve(confirm(t))))('¿El negocio ya te pagó el delivery de '+M(o.costo_delivery)+'?')))return;
    const now=new Date().toISOString();const {error:e}=await D().from('pedidos').update({delivery_negocio_cobrado_en:now}).eq('id',o.id);
    if(e){error='No se pudo guardar: '+e.message;return}o.delivery_negocio_cobrado_en=now;
  }


  /* ---------- Servicios (recojo y entrega, compra, encomienda) ---------- */
  const limpiar=t=>String(t||'').replace(/__PIDEMAS_[A-Z_]+__\s*\{[^{}]*\}/g,'').replace(/\[COMPROBANTE_YAPE:[^\]]*\]/gi,'').replace(/\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+){2,}\b/g,'').replace(/(?:^|[|·])\s*Ubicaci[oó]n[^:|·]*:\s*[^|·]*/gi,'').split(/[|·]/).map(x=>x.replace(/https?:\/\/\S+/g,'').trim()).filter(x=>x&&!/^(Creado por Pidem[aá]s|Editado por Pidem[aá]s|Pedido desde la web|Distancia:|Paga a Pidem[aá]s|El cliente paga al final|El cliente le paga la compra|El cliente paga la compra y el delivery|El cliente paga el servicio)/i.test(x));/* líneas del sistema que ya se ven en el pedido */
  const campo=(o,...ls)=>{const raw=String(o.observaciones||'');for(const l of ls){const x=l.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const m=raw.match(new RegExp('(?:^|[|·]\\s*)'+x+'\\s*:\\s*([^|·]*)','i'));if(m&&m[1].trim())return m[1].trim()}return ''};
  const link=v=>{const t=String(v||'').trim();if(!t)return '';return /^https?:\/\//i.test(t)?t:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(t)};
  function etapaSvc(o){
    const s=st(o);if(s==='cancelado')return -1;if(s==='entregado')return 4;
    if(!o.motorizado_id)return 1;
    if(['en_camino','en_entrega','camino_entrega','confirmando_pago'].includes(s))return 3;
    return 2;
  }
  /* Mapa en vivo del motorizado dentro del paso «Recoger» y «Entrega y cobro» (justo debajo del estado) */
  function ponerMapa(m,steps,e,o,fase,rec,ent,mn,txt){
    try{
      const PM=window.pdMapaPedido;if(!PM||!o.motorizado_id||(e!==2&&e!==3))return;
      const s=steps[e];if(!s||!s.body)return;
      const pc=s.body.indexOf('<!--/pc-->'),i=pc>=0?pc+4:s.body.indexOf('</div>');
      s.body=i<0?PM.slot()+s.body:s.body.slice(0,i+6)+PM.slot()+s.body.slice(i+6);
      const P=PM.puntos.pt,PL=PM.puntos.ptDeLink||(()=>null),LD=PM.puntos.linkDe||(()=>'');
      const pto=(c,ls)=>P(c&&c[0],c&&c[1])||ls.map(PL).find(Boolean)||null,lnk=ls=>ls.map(LD).find(Boolean)||'';
      const rL=[rec&&rec[2],o.ubicacion_recojo,o.direccion_recojo],eL=[o.ubicacion_entrega,o.direccion_entrega];
      m.mounted=root=>PM.montar(root,{pedidoId:String(o.id),motoId:o.motorizado_id,motoNombre:String(mn||'').split(' ')[0]||'El motorizado',fase,rec:pto(rec,rL),ent:pto(ent,eL),recLink:lnk(rL),entLink:lnk(eL),...(txt||{})});
    }catch(_){}
  }
  /* Solo admin: los pasos del motorizado que aún no llegan se pueden abrir para revisar los datos */
  /* Ubicación de las agencias (la que se marca en Más › Agencias o en el formulario de encomienda) */
  /* Yape de Pidemás (Más › QR Yape): número y titular para el mensaje de cobro */
  const YC={d:null,p:null};
  function yapeCfgP(){if(!YC.d&&!YC.p)YC.p=fetch('https://escxesvzndmyfuteawey.supabase.co/storage/v1/object/public/restaurantes/config/yape.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(j=>{YC.d=j||{};try{if(PdPasos.isOpen())PdPasos.render()}catch(_){}}).catch(()=>{YC.d={}});
    return Object.assign({numero:'986233533',titular:'Grupo Pidemás EIRL',url:''},YC.d||{})}
  const AGU={d:null,p:null};
  const agClaveU=n=>String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
  function agUbi(nom){
    if(!AGU.d&&!AGU.p)AGU.p=fetch('https://escxesvzndmyfuteawey.supabase.co/storage/v1/object/public/restaurantes/config/agencias.json?t='+Date.now(),{cache:'no-store'})
      .then(r=>r.ok?r.json():{}).then(j=>{AGU.d=(j&&j.agencias)||j||{};try{if(PdPasos.isOpen())PdPasos.render()}catch(_){}}).catch(()=>{AGU.d={}});
    const u=(AGU.d||{})[agClaveU(nom)];return u&&Number.isFinite(+u.lat)&&Number.isFinite(+u.lng)&&+u.lat!==0?{lat:+u.lat,lng:+u.lng}:null;
  }
  /* punto de cada agencia: el paquete 1 usa el punto de entrega del pedido si lo tiene */
  function agPunto(o,nom,primero){const la=Number(o.latitud_entrega),lo=Number(o.longitud_entrega);if(primero&&la&&lo)return {lat:la,lng:lo};return agUbi(nom)}
  function agBotones(o,lista){
    const vistos=new Set();let h='';
    lista.forEach((nom,i)=>{nom=String(nom||'').trim();if(!nom||vistos.has(agClaveU(nom)))return;vistos.add(agClaveU(nom));
      const pt=agPunto(o,nom,i===0);
      h+=pt?`<a class="b o" style="display:flex;width:100%;box-sizing:border-box;justify-content:center" href="https://www.google.com/maps/search/?api=1&query=${pt.lat},${pt.lng}" target="_blank" rel="noopener">${(U.I&&U.I.nav)||''}Ir a la agencia ${E(nom)}</a>`
        :(AGU.d?U.note('La agencia '+E(nom)+' no tiene ubicación guardada. Márcala en Más › Agencias.'):'');
    });
    return h;
  }
  function verPasos(steps){/* Solo el admin: puede abrir y revisar cualquier paso con candado (el negocio y el motorizado no) */steps.forEach((_,i)=>{const s=steps[i];if(s&&s.state==='locked'&&s.body){s.ver=true;s.body=U.note('Todavía no llega a este paso. Revisa que los datos estén bien.')+s.body}})}
  function modeloSvc(o){
    const id=String(o.id),t=svc(o),e=etapaSvc(o),s0=st(o),mo=moto(o),mn=o.motorizado_nombre||mo.nombre_completo||'El motorizado';
    const NOM={enc:'Encomienda',compra:'Compra',recojo:'Recojo y entrega'}[t]||'Pedido';
    const yape=String(o.metodo_pago||'').toLowerCase()==='yape',metodo=yape?'Yape':'Efectivo';
    const mom=String(o.pago_servicio_momento||'').toLowerCase(),alRec=mom==='recojo_efectivo'||mom==='recojo_yape';
    const remN=o.nombre_remitente||o.nombre_cliente||'Cliente',remT=o.telefono_remitente||o.telefono_cliente;
    const recN=t==='compra'?(o.nombre_receptor||o.nombre_cliente||remN):(o.nombre_receptor||('Cliente '+U.ref(o.id))),recT=t==='compra'?(o.telefono_receptor||o.telefono_cliente||remT):(o.telefono_receptor||o.telefono_cliente);
    const enAg=o.pedido_en_agencia===true||String(o.pedido_en_agencia||'').toLowerCase()==='true';
    let paq=[];try{paq=Array.isArray(o.paquetes_envio)?o.paquetes_envio:JSON.parse(o.paquetes_envio||'[]')}catch(_){}
    /* paquetes de la encomienda (agencia y destino) y la guía que subió el motorizado por cada uno */
    const pks=[{numero:1,agencia:o.agencia_destino||'',destino:o.destino_final||o.direccion_entrega||'',pago:o.tipo_pago_encomienda,recibe:o.nombre_receptor||'',tel:o.telefono_receptor||'',dni:o.dni_receptor||''}];
    const PX=(Array.isArray(o.paquetes_extra)?o.paquetes_extra:[]).filter(x=>x&&Number(x.numero)>1);
    if(PX.length)PX.forEach(x=>pks.push({numero:+x.numero,agencia:x.agencia||'',destino:x.destino||'',pago:x.tipo_pago,recibe:x.recibe_nombre||'',tel:x.recibe_telefono||'',dni:x.recibe_dni||'',cd:x.costo_delivery}));
    else{const m=String(o.observaciones||'').match(/PAQUETES ADICIONALES:\s*([^|]*(?:\|\|[^|]*)*)/);if(m)m[1].split('||').forEach(z=>{const r=z.match(/Paquete\s*(\d+)\s*:\s*Agencia\s*([^;]*);\s*destino\s*([^;]*)/i);if(r){const mp=z.match(/modalidad\s+([a-z_]+)/i);pks.push({numero:+r[1],agencia:r[2].trim(),destino:r[3].trim(),pago:mp?mp[1]:'',recibe:o.nombre_receptor||'',tel:o.telefono_receptor||''})}})}
    const pagoTx=v=>v==='pago_en_agencia'?'Pago en agencia':v==='pago_a_destino'?'Pago a destino':'—';
    /* delivery de cada paquete (guía): los adicionales lo guardan en paquetes_extra; el paquete 1 es el resto del total */
    {const nn=v=>v===null||v===undefined||v===''?NaN:Number(v);const tot=Number(o.costo_delivery)||0;
      if(pks.length===1)pks[0].cd=tot;
      else if(pks.slice(1).every(p=>Number.isFinite(nn(p.cd)))){const ex=pks.slice(1).reduce((a,p)=>a+nn(p.cd),0);pks[0].cd=Math.max(0,Math.round((tot-ex)*100)/100);pks.slice(1).forEach(p=>p.cd=nn(p.cd))}
      else pks.forEach(p=>p.cd=null)}
    const agK=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    /* lo que se pagó en la agencia de ese paquete (lo registra el motorizado al pagar) */
    const pagoAg=p=>{if(p.pago!=='pago_en_agencia')return null;const L=Array.isArray(o.agencias_proceso)?o.agencias_proceso:[];const x=L.find(y=>agK(y.agencia)===agK(p.agencia)&&y.pago_en);
      if(x&&x.pago_paquetes&&x.pago_paquetes[p.numero]!=null)return {m:Number(x.pago_paquetes[p.numero])||0,solo:true};
      if(x)return {m:Number(x.pago_monto)||0,solo:mismaAg(p).filter(y=>y.pago==='pago_en_agencia').length<2};if(pks.length===1&&Number(o.monto_pagado_agencia)>0)return {m:Number(o.monto_pagado_agencia),solo:true};return null};
    const mismaAg=p=>pks.filter(y=>agK(y.agencia)===agK(p.agencia));
    /* Qué ya pagó el cliente a Pidemás. El delivery (servicio) y lo que Pidemás adelantó en las agencias son cobros distintos:
       que el delivery esté pagado NO significa que el envío de la agencia esté pagado. */
    const delPag=/servicio marcado como pagado/i.test(String(o.observaciones||''))||String(o.pago_servicio_momento||'').toLowerCase()==='pagado'||o.pago_confirmado===true;
    const agCob=!!o.pago_agencia_cobrado_en;
    const agTot=(()=>{const L=Array.isArray(o.agencias_proceso)?o.agencias_proceso:[];const x=L.reduce((a,y)=>a+(y&&y.pago_en?Number(y.pago_monto)||0:0),0);return Math.round((x||Number(o.monto_pagado_agencia)||0)*100)/100})();
    const pendTot=Math.round(((delPag?0:Number(o.total)||0)+(agCob?0:agTot))*100)/100;
    const pkgBox=p=>sumBox('Paquete '+p.numero,li('Ruta',E([p.agencia,p.destino].filter(Boolean).join(' → ')||'—'))+li('Pago del envío',pagoTx(p.pago))+li('Recibe · nombre',E(p.recibe||'—'))+li('DNI',E(p.dni||'—'))+li('Número',E(p.tel||'—')));
    const procAg=Array.isArray(o.agencias_proceso)?o.agencias_proceso:[];
    const gs=paq.filter(x=>x&&Number(x.numero)>0);
    if(!gs.some(x=>Number(x.numero)===1)&&o.guia_url&&o.guia_url!=='whatsapp')gs.push({numero:1,guia_url:o.guia_url,clave:String(o.clave_guia||'')==='SIN_CLAVE'?'':o.clave_guia,sin_clave:String(o.clave_guia||'')==='SIN_CLAVE'});
    const gDe=n=>gs.find(x=>Number(x.numero)===n);
    const okG=x=>!!(x&&(x.enviado_whatsapp||((x.sin_guia||(x.guia_url&&x.guia_url!=='whatsapp'&&x.guia_url!=='sin_guia'))&&(x.sin_clave||String(x.clave||'').trim()))));
    const guias=pks.every(p=>okG(gDe(p.numero)));
    const titulos=t==='enc'?['Pedido recibido','Asignar motorizado','Recoger los paquetes','Agencia y guía','Cerrado']:['Pedido recibido','Asignar motorizado',t==='compra'?'Hacer la compra':'Recoger','Entrega y cobro','Cerrado'];
    const steps=titulos.map((tt,i)=>({title:tt,state:e===-1?'locked':e===4||i<e?'done':i===e?'active':'locked'}));
    const cobra=o.pago_confirmado===true&&!(Number(o.monto_recibido)>0)?0:Number(o.total||0);
    const notas=(L0=>{L0=window.pdNotas?pdNotas(L0):L0;const cb=L0.filter(z=>/^CAMBIO DE PAGO:/i.test(z));if(cb.length<1)return L0;const rest=L0.filter(z=>!/^CAMBIO DE PAGO:/i.test(z));
      const pasos=cb.map(z=>{const m=z.match(/CAMBIO DE PAGO:\s*([^→]+?)\s*→\s*([^(]+?)\s*\((?:lo informó el motorizado )?a las ([^)]+)\)/i);return m?{a:m[1].trim(),b:m[2].trim(),h:m[3].trim()}:null}).filter(Boolean);if(!pasos.length)return L0;
      const ini=pasos[0].a,fin=pasos[pasos.length-1].b,hh=pasos[0].h===pasos[pasos.length-1].h?pasos[0].h:pasos[0].h+' – '+pasos[pasos.length-1].h;
      const t=ini===fin?'El motorizado cambió la forma de pago '+pasos.length+' veces ('+hh+') y quedó igual: '+fin:pasos.length===1?'Cambio de pago: '+ini+' → '+fin+' (lo informó el motorizado a las '+hh+')':'Cambio de pago: '+ini+' → '+fin+' (el motorizado lo cambió '+pasos.length+' veces, '+hh+')';
      return rest.concat(t)})(limpiar(o.observaciones)).filter(x=>!/^(Compra solicitada|Comprobante|DNI\/RUC|Nombre comprobante|Razón social|Dirección fiscal|Lugar de compra|¿De dónde|¿Qué desea|Monto entregado|Cambio para|Pago por Yape|Pago en efectivo|Paga quien|Servicio marcado como PAGADO|Pedido a nombre de|Pide el servicio|El cliente paga al final)/i.test(x));
    /* Pedido armado por la IA de WhatsApp: lo que pide, lo que falta y las advertencias (⚠️) arriba, antes de asignar */
    const iaBox=(()=>{const ob=String(o.observaciones||'');if(o.origen!=='whatsapp'&&!/⚠️/.test(ob))return '';
      const ls=ob.split('\n').map(x=>x.trim()).filter(Boolean);const pide=(ls.find(x=>/^Pide:/.test(x))||'').replace(/^Pide:\s*/,'').replace(/^⚠️\s*/,'');
      const av=ls.filter(x=>/^⚠️/.test(x)),fa=ls.filter(x=>/^Falta:/.test(x)).map(x=>x.replace(/^Falta:\s*/,'')).join(' · ').split(' · ').map(x=>x.trim()).filter(Boolean);
      ls.filter(x=>/^✏️ Actualizado/.test(x)).forEach(x=>{const m=x.match(/Falta:\s*(.*)$/);if(m)m[1].split(' · ').forEach(y=>{y=y.trim();if(y&&!fa.includes(y)&&!av.includes(y))(/^⚠️/.test(y)?av:fa).push(y)})});
      const neg=(ls.find(x=>/^🍽️/.test(x))||'');const sinPrecio=!(Number(o.costo_delivery)>0);
      if(!av.length&&!fa.length&&!pide&&!neg&&!sinPrecio)return '';
      return `<div style="border-radius:16px;padding:14px;border:1.5px solid ${av.length?'#F4C7C3':'#F1E4DA'};background:${av.length?'#FEF3F2':'#FFF9F5'};display:flex;flex-direction:column;gap:8px">
        <b style="font-size:15px;color:${av.length?'#B42318':'#1F1A17'}">${av.length?'Revisa antes de asignar':'Pedido armado por la IA de WhatsApp'}</b>
        ${pide?`<div style="font-size:14.5px;color:#1F1A17;line-height:1.45">${E(pide)}</div>`:''}
        ${av.map(x=>`<div style="font-size:14.5px;font-weight:700;color:#B42318;line-height:1.4">${E(x)}</div>`).join('')}
        ${fa.length?`<div style="font-size:14px;color:#6B5E55;line-height:1.45"><b style="color:#1F1A17">Falta:</b> ${E(fa.join(' · '))}</div>`:''}
        ${neg?`<div style="font-size:14px;color:#1F1A17">${E(neg)}</div>`:''}
        ${sinPrecio?'<div style="font-size:13px;color:#6B5E55">Pon el precio y revisa los datos antes de asignar.</div>':''}</div>`})();
    const aNom=t!=='compra'?(o.recojo_a_nombre||campo(o,'Pedido a nombre de')):'';
    const subQ=(base)=>E(base)+(aNom?`<div style="margin-top:2px">A nombre de <b style="color:#1F1A17">${E(aNom)}</b></div>`:'');
    /* Cada paso muestra solo lo de su etapa (mismo diseño que el motorizado): nada se repite */
    const pagado=/servicio marcado como pagado/i.test(String(o.observaciones||'')),qp=String(o.quien_paga||'').toLowerCase();
    const sub0=Number(o.subtotal)||0,serv0=Number(o.costo_delivery)||Math.max(0,(Number(o.total)||0)-sub0)||(Number(o.total)||0),cmp0=t==='recojo'?(Number(o.compras_total)>0?Number(o.compras_total):Math.round((Array.isArray(o.compras_recojo)?o.compras_recojo:[]).filter(Boolean).reduce((x,c)=>x+(Number(c.monto)>0?Number(c.monto):Number(c.presupuesto)||0),0)*100)/100):0,tot0=t==='compra'&&sub0>0?sub0+serv0:Math.round(((Number(o.total)||0)+cmp0)*100)/100;
    const pagaCon=(()=>{const m=String(o.observaciones||'').match(/__PIDEMAS_PAGO_EFECTIVO__\s*(\{[^{}]*\})/);if(!m)return 0;try{const x=JSON.parse(m[1]);const v=Number(x.monto??x.montoPago??x.paid);return v>0?v:0}catch(_){return 0}})();
    const sumBox=(lbl,html)=>`<div class="sum"><div class="lbl">${lbl}</div>${html}</div>`;
    const txt=v=>`<div style="font-size:15px;line-height:1.5;white-space:pre-line;color:#1F1A17;overflow-wrap:anywhere">${E(v)}</div>`;
    const li=(k,v,c)=>`<div class="li${c?' t':''}"><span>${k}</span><b>${v}</b></div>`;
    const btnIr=(url,lbl)=>`<a class="b o" style="display:flex;width:100%;box-sizing:border-box;justify-content:center${url?'':';opacity:.45;pointer-events:none'}"${url?` href="${E(url)}" target="_blank" rel="noopener"`:' aria-disabled="true"'}>${U.I.nav||''}${lbl}</a>`;
    /* 0 · Pedido recibido: quién lo pidió, cuánto cuesta el servicio y cómo paga */
    {const s=steps[0];s.sum=NOM+' · '+M(serv0)+(o.creado_en?' · '+U.hora(o.creado_en):'');
      const pagoTx=pagado?'Ya pagado':mom==='al_final'?(t==='enc'?'Al final a Pidemás · al recibir la guía':'Al final a Pidemás'):metodo+(alRec?' al recoger':'')+(t==='recojo'&&(qp==='envia'||qp==='recibe')?' · paga quien '+(qp==='envia'?'envía':'recibe'):'');
      let h=`<div class="amt"><div class="k">${t==='compra'?'Costo del servicio':'Total del servicio'}</div><div class="n">${M(serv0)}</div><div class="pill">${E(pagoTx)}</div></div>`;
            if(pagaCon>0&&!pagado&&metodo==='Efectivo')h+=t==='compra'&&!(sub0>0)?'<div class="vto info"><span>El motorizado lleva sencillo<small style="display:block;margin-top:2px;font-size:13.5px;font-weight:600;opacity:.85">El cliente paga con un billete de '+M(pagaCon)+'. El vuelto exacto sale al registrar la compra.</small></span></div>':(()=>{const sb=t=>'<small style="display:block;margin-top:2px;font-size:13.5px;font-weight:600;opacity:.85">'+t+'</small>';return pagaCon-tot0>0.004?'<div class="vto"><span>El motorizado lleva '+M(pagaCon-tot0)+' de sencillo para el vuelto'+sb('Cobra '+M(tot0)+' y el cliente paga con un billete de '+M(pagaCon))+'</span></div>':'<div class="vto"><span>No necesita sencillo'+sb('Cobra '+M(tot0)+' y el cliente paga exacto')+'</span></div>'})();
      s.body=iaBox+h;}
    /* 1 · Asignar */
    {const s=steps[1];s.sum='Asignado a '+mn;
      if(e===1){const la=o.latitud_recojo,lo=o.longitud_recojo;
        const libres=MOTOS().filter(m=>m.activo!==false&&!m.en_descanso).map(m=>({m,d:km(la,lo,m.latitud,m.longitud)})).sort((a,b)=>(b.m.disponible===true)-(a.m.disponible===true)||((a.d??1e9)-(b.d??1e9))).slice(0,8);
        s.body=iaBox+`<div><div class="lbl">Motorizados sugeridos (más cerca y libres)</div><div class="opts" data-act="moto">${libres.map(x=>`<button type="button" class="opt${elegido[id]===String(x.m.id)?' on':''}" data-m="${E(x.m.id)}" style="flex-direction:row;align-items:center;gap:12px"><span class="av r" style="flex:0 0 40px;width:40px;height:40px;font-size:16px">${E(U.ini(x.m.nombre_completo))}</span><span style="flex:1;min-width:0;display:flex;flex-direction:column"><b>${E(x.m.nombre_completo||'Motorizado')}</b><span>${x.m.disponible===true?'Libre':'Ocupado'}${x.m.placa?' · '+E(x.m.placa):''}</span></span><b style="font-size:14px;white-space:nowrap">${x.d!=null?x.d.toFixed(1)+' km':''}</b></button>`).join('')||'<div class="note">No hay motorizados activos.</div>'}</div></div>`;
      }else s.body=U.who(mn,'Motorizado asignado'+(o.asignado_en?' · '+U.hora(o.asignado_en):''),mo.foto_url||'',true);}
    /* 2 · Hacer la compra / recoger: dónde, qué y cuánto se gastó */
    {const s=steps[2];s.locked='Se muestra al asignar el motorizado';
      /* ordenado y sin repetir: estado arriba, luego cada lugar (lugar o punto) con lo suyo, el comprobante y el cobro */
      const PRa=Array.isArray(o.puntos_recojo)?o.puntos_recojo.filter(Boolean):[],hr=v=>v?' · '+U.hora(v):'';
      const cap=v=>{v=String(v||'');return v.charAt(0).toUpperCase()+v.slice(1)};
      const sub2=v=>`<div style="font-weight:500;font-size:13.5px;color:#6B5E55">${v}</div>`;
      const compBox=()=>{const cmp=campo(o,'Comprobante')||o.tipo_comprobante||'',doc=campo(o,'DNI/RUC')||o.documento_comprobante||'',cnm=campo(o,'Nombre comprobante'),crz=campo(o,'Razón social'),cdf=campo(o,'Dirección fiscal');
        if(!((cmp&&!/no especificado/i.test(cmp))||doc))return '';
        return sumBox('Comprobante',(cmp?li('Tipo',E(cap(cmp))):'')+(doc?li(/factura/i.test(cmp)?'RUC':'DNI',E(doc)):'')+(cnm?li('Nombre',E(cnm)):'')+(crz?li('Razón social',E(crz)):'')+(cdf?li('Dirección fiscal',E(cdf)):''))};
      const cobroRec=()=>{if(!alRec)return '';
        if(o.pago_confirmado===true)return U.st('Cobró '+M(o.total)+' al recoger · '+E(metodo),'ok');
        const q=PRa.find(x=>x.paga_aqui),donde=t==='recojo'&&PRa.length?'Cobra todo en el punto '+(q?q.n:1)+' ('+E((q?q.nombre:remN)||'')+')':t==='enc'?'Le cobra a quien envía al recoger los paquetes':'Cobra al recoger, antes de salir a entregar';
        return `<div class="amt"><div class="k">Cobro del delivery</div><div class="n">${M(o.total)}</div><div class="pill">${mom==='recojo_yape'?'Yape':'Efectivo'}</div></div>`+U.note(donde+'.')};
      let h=s0==='asignado'?U.st('Esperando que '+E(mn)+' acepte el pedido')+U.note('Si no responde, llámalo y acéptalo tú por él.'):'';
      if(t==='compra'){
        const fotosC=o=>{const L=Array.isArray(o&&o.compra_fotos)?o.compra_fotos.filter(Boolean):[];return L.length?`<div class="lbl" style="margin-top:4px">Fotos de la compra</div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${L.map((u,i)=>`<a href="${E(u)}" target="_blank" rel="noopener" style="display:block;aspect-ratio:1/1;border-radius:12px;overflow:hidden;border:1px solid #F1E4DA;background:#FFF9F5"><img src="${E(u)}" alt="Foto ${i+1} de la compra" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></a>`).join('')}</div>`:''};
        const lr=String(o.direccion_recojo||campo(o,'Lugar de compra','¿De dónde desea la compra?')||''),lugar=lr.replace(/https?:\/\/\S+/g,'').replace(/[\s·,|-]+$/,'').trim();
        const det=campo(o,'Compra solicitada','¿Qué desea que compremos?')||String(o.detalle_compra||'').trim();
        s.sum=(lugar||'Compra')+(PRa.length?' + '+PRa.length+' lugar'+(PRa.length>1?'es':''):'')+(sub0>0?' · gastó '+M(sub0):'');
        if(!h)h=U.st(E(mn)+(e>2||sub0>0?' hizo la compra'+(sub0>0?' · gastó '+M(sub0):''):' está haciendo la compra'+(PRa.length?' · '+PRa.filter(x=>x.recogido_en).length+' de '+PRa.length+' lugares adicionales listos':'')),e>2||sub0>0?'ok':'');
        const L=[{n:1,nombre:lugar||'Lugar no indicado',que:det,hecho:o.punto1_listo_en,monto:o.punto1_monto,foto:o.punto1_foto_url,url:lugar||LK(lr)||LK(o.ubicacion_recojo)?U.maps(o.latitud_recojo,o.longitud_recojo,lugar,LK(lr)||LK(o.ubicacion_recojo)):''}]
          .concat(PRa.map(x=>({n:x.n,nombre:x.nombre||'Lugar '+x.n,que:x.que,obs:x.obs,cd:x.costo_delivery,hecho:x.recogido_en,monto:x.monto,foto:x.foto_url,url:x.lat&&x.lng||x.ubicacion?U.maps(x.lat,x.lng,x.nombre,LK(x.ubicacion)):''})));
        L.forEach(q=>{h+=`<div class="sum" style="gap:10px"><div class="lbl">${L.length>1?'Lugar '+q.n+' de '+L.length+(q.hecho?' · comprado'+E(hr(q.hecho)):''):'Lugar de compra'}</div>`+
          U.who(q.nombre,'','')+btnIr(q.url,L.length>1?'Ir al lugar '+q.n:'Ir al lugar de compra')+(L.length>1&&(()=>{const ok=PRa.every(x=>x.costo_delivery!=null&&x.costo_delivery!=='');if(!ok)return false;q.cd1=q.n===1?Math.max(0,Math.round((serv0-PRa.reduce((a,x)=>a+(Number(x.costo_delivery)||0),0))*100)/100):Number(q.cd);return true})()?li('Delivery de este lugar',M(q.cd1)):'')+(itCard('Qué comprar',q.que)||`<div class="lbl" style="margin-top:4px">Qué comprar</div>`+txt('—'))+(q.n===1?fotosC(o):'')+
          ((q.n===1?notas.join(' · '):q.obs)?`<div class="lbl" style="margin-top:4px">Observaciones</div>`+txt(q.n===1?notas.join(' · '):q.obs):'')+(q.monto!=null&&q.monto!==''?(()=>{const cliT=String(o.telefono_cliente||o.telefono_remitente||'').replace(/\D/g,''),cliN=String(o.nombre_cliente||o.nombre_remitente||'').split(' ')[0];
            const txW='Hola'+(cliN?' '+cliN:'')+', te escribimos de Pidemás. Tu compra '+U.ref(id)+' en '+q.nombre+': se gastó '+M(q.monto)+'.'+(q.foto?'\nFoto de la boleta: '+q.foto:''),wa=cliT&&q.foto?'https://wa.me/'+(cliT.length===9?'51'+cliT:cliT)+'?text='+encodeURIComponent(txW):'';
            return `<div style="display:flex;gap:12px;align-items:center">`+(q.foto?`<a href="${E(q.foto)}" target="_blank" rel="noopener" style="flex:0 0 84px"><img src="${E(q.foto)}" alt="Boleta del lugar ${q.n}" style="width:84px;height:84px;object-fit:cover;border-radius:12px;display:block"></a>`:'')+
              `<div style="flex:1;min-width:0;display:flex;flex-direction:column">`+li('Gastado',M(q.monto))+li('Boleta',q.foto?'Guardada ✓':'Sin boleta')+`</div></div>`+(!(sub0>0)?U.note('El motorizado puede cambiar este monto hasta registrar la compra.'):'')+
              (wa?`<a class="b o" style="display:flex;width:100%;box-sizing:border-box;justify-content:center" href="${E(wa)}" target="_blank" rel="noopener">Enviar boleta al cliente por WhatsApp</a>`:'')})():(e>=2&&!(sub0>0)?U.st('Falta que el motorizado guarde lo gastado aquí'):''))+`</div>`});
        h+=compBox()+efectivoBox(o,mn,'compra');
        if(!(sub0>0)&&e>=2){const LL=L.filter(q=>q.monto!=null&&q.monto!=='');h+=LL.length?U.st('Gastado hasta ahora · '+M(LL.reduce((a,q)=>a+(Number(q.monto)||0),0))+(LL.length<L.length?' ('+LL.length+' de '+L.length+' lugares)':' · falta que registre la compra')):U.note('El motorizado guarda aquí lo que gastó en cada lugar y la foto de la boleta.')}
      }else if(t==='enc'){
        s.sum=(PRa.length?(PRa.length+1)+' puntos de recojo · ':'')+'Recogido'+hr(o.en_camino_en);
        if(!h)h=U.st(E(mn)+(e>2?' recogió los paquetes'+hr(o.en_camino_en):' va a recoger los paquetes'),e>2?'ok':'');
        if(PRa.length){const tot=PRa.length+1;h+=U.note('<b>'+tot+' puntos de recojo</b>'+(e>2?' · recogido en todos':' · '+PRa.filter(x=>x.recogido_en).length+' de '+PRa.length+' puntos adicionales recogidos'));
          h+=sumBox('Punto 1 de '+tot,U.who(remN,pDir(o.direccion_recojo,o.referencia_recojo),'',true)+U.contact(U.maps(o.latitud_recojo,o.longitud_recojo,o.direccion_recojo,LK(o.ubicacion_recojo)),remT,''));
          PRa.forEach(x=>{h+=sumBox('Punto '+x.n+' de '+tot+(x.recogido_en?' · recogido'+E(hr(x.recogido_en)):''),U.who(x.nombre||'Punto '+x.n,pDir(x.direccion,x.referencia),'',true)+U.contact(x.lat&&x.lng||x.ubicacion?U.maps(x.lat,x.lng,x.direccion,LK(x.ubicacion)):'',x.telefono||'','')+(x.que?li('Qué se recoge',E(x.que)):''))})}
        else h=`<div class="sum" style="gap:10px">`+U.who(remN,pDir(o.direccion_recojo,o.referencia_recojo),'',true)+U.contact(U.maps(o.latitud_recojo,o.longitud_recojo,o.direccion_recojo,LK(o.ubicacion_recojo)),remT,'')+`</div><!--/pc-->`+h;
        h+=pks.map(p=>sumBox('Paquete '+p.numero+(pks.length>1?' de '+pks.length:''),li('Ruta',E([p.agencia,p.destino].filter(Boolean).join(' → ')||'—'))+li('Pago del envío',pagoTx(p.pago))+
          li('Recibe',E(p.recibe||'—')+([p.dni?'DNI '+E(p.dni):'',p.tel?E(p.tel):''].filter(Boolean).length?sub2([p.dni?'DNI: '+E(p.dni):'',p.tel?'Número: '+E(p.tel):''].filter(Boolean).join('<br>')):'')))).join('');
        h+=compBox()+cobroRec()+(e<=2?efectivoBox(o,mn,'enc'):'');
      }else{
        const listos=PRa.filter(x=>x.recogido_en).length;
        s.sum=PRa.length?(e>2?'Recogido en '+(PRa.length+1)+' puntos':listos+' de '+PRa.length+' puntos adicionales'):'Recogido'+hr(o.en_camino_en);
        if(!h)h=U.st(E(mn)+(e>2?' recogió '+(PRa.length?'en los '+(PRa.length+1)+' puntos':'el pedido')+hr(o.en_camino_en):' va a recoger'+(PRa.length?' · '+listos+' de '+PRa.length+' puntos adicionales listos':'')),e>2?'ok':'');
        if(PRa.length){
          const exOk=PRa.every(x=>x.costo_delivery!=null&&x.costo_delivery!==''),ex=PRa.reduce((a,x)=>a+(Number(x.costo_delivery)||0),0),pg=PRa.find(x=>x.paga_aqui);
          const L=[{n:1,nombre:remN,direccion:o.direccion_recojo,referencia:o.referencia_recojo,a_nombre:aNom,telefono:remT,costo_delivery:exOk?Math.max(0,Math.round(((Number(o.total)||0)-ex)*100)/100):null,lat:o.latitud_recojo,lng:o.longitud_recojo,ubicacion:o.ubicacion_recojo,hecho:o.punto1_listo_en||(e>2?o.en_camino_en||'ok':null),paga:!pg}].concat(PRa.map(x=>Object.assign({},x,{hecho:x.recogido_en,paga:!!x.paga_aqui})));
          L.forEach(q=>{h+=`<div class="sum" style="gap:10px"><div class="lbl">Punto ${E(q.n)} de ${L.length}${q.hecho?' · recogido'+(q.hecho!=='ok'?E(hr(q.hecho)):''):''}</div>`+
            U.who(q.nombre||'Punto '+q.n,pDir(q.direccion,q.referencia),'',true)+U.contact(U.maps(q.lat,q.lng,q.direccion,LK(q.ubicacion)),q.telefono,'')+
            (q.n===1?(o.que_se_lleva?itCard('Se recoge',o.que_se_lleva):''):(q.que?itCard('Se recoge',q.que):''))+
            (q.a_nombre?li('Pedido a nombre de',E(q.a_nombre)):'')+(q.costo_delivery!=null&&q.costo_delivery!==''?li('Delivery de este punto',M(q.costo_delivery)):'')+(alRec&&q.paga?li('Paga el servicio','Aquí · '+M(o.total)):'')+
            `</div>`});
        }else h=`<div class="sum" style="gap:10px">`+U.who(remN,pDir(o.direccion_recojo,o.referencia_recojo),'',true)+U.contact(U.maps(o.latitud_recojo,o.longitud_recojo,o.direccion_recojo,LK(o.ubicacion_recojo)),remT,'')+`</div><!--/pc-->`+(t==='recojo'&&o.que_se_lleva?itCard('Se recoge',o.que_se_lleva):'')+h;
        if(notas.length)h+=sumBox('Notas del servicio',txt(notas.join(' · ')));
        h+=cobroRec();
      }
      s.body=h;}
    /* Yape a Pidemás: la captura (o el n.° de operación) se guarda con el pedido. En encomiendas que se pagan
       al final, aquí se registra el Yape del cliente. */
    const PY=window.PdYapeP;
    const qY=t==='enc'&&delPag?{dest:'agencia',titulo:'Prueba del Yape del envío'}:null;
    /* mensaje automático de WhatsApp con lo que el cliente tiene pendiente de pagar a Pidemás */
    const pagRec=String(o.quien_paga||'').toLowerCase()==='recibe'&&!!(o.nombre_receptor||o.telefono_receptor);
    const pagTel=()=>String((pagRec?o.telefono_receptor:'')||o.telefono_cliente||o.telefono_remitente||o.telefono_receptor||'').replace(/\D/g,'').replace(/^51(?=9\d{8}$)/,'');
    const pagNom=()=>String((pagRec?o.nombre_receptor:'')||o.nombre_cliente||o.nombre_remitente||'').trim();
    const yapeLn=y=>'Yape: *'+String(y.numero||'').replace(/\D/g,'').replace(/^(\d{3})(\d{3})(\d{3})$/,'$1 $2 $3')+'*'+(y.titular?' · '+y.titular:'');
    const cobroWa=()=>{const cliN=pagNom(),tel=pagTel();
      if(!tel)return U.note('El cliente no tiene teléfono registrado para enviarle el cobro.');
      const L=[];if(!agCob)procAg.filter(x=>x&&x.pago_en&&Number(x.pago_monto)>0).forEach(x=>{const ps=pks.filter(p=>agK(p.agencia)===agK(x.agencia)),pp=x.pago_paquetes||{};
          if(ps.length>1&&ps.every(p=>pp[p.numero]!=null))ps.forEach(p=>L.push('• Envío en '+x.agencia+' (paquete '+p.numero+' → '+(p.destino||'—')+'): '+M(pp[p.numero])));
          else L.push('• Envío en '+x.agencia+(ps.length?' (paquete'+(ps.length>1?'s ':' ')+ps.map(p=>p.numero).join(' y ')+' → '+ps.map(p=>p.destino||'—').join(', ')+')':'')+': '+M(x.pago_monto))});
      if(!agCob&&!L.length&&agTot>0)L.push('• Envío pagado en agencia: '+M(agTot));
      if(!delPag)L.push('• Delivery Pidemás: '+M(o.total));
      const y=yapeCfgP();
      const txt=['*pidemas.pe*','Hola'+(cliN?' '+cliN.split(' ')[0]:'')+', tienes un pago pendiente de *'+M(pendTot)+'* (encomienda '+U.ref(id)+'):',...L,yapeLn(y),'Envíanos la captura por aquí. ¡Gracias!'].join('\n');
      return `<a class="b g" style="display:flex;width:100%;box-sizing:border-box;justify-content:center" href="https://wa.me/${tel.length===9?'51'+tel:tel}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Enviar cobro al cliente por WhatsApp</a>`};
    /* recojo o compra que paga al final: mensaje de cobro por WhatsApp */
    const cobroSvcWa=()=>{const tel=pagTel(),cliN=pagNom();
      if(!tel)return U.note('El cliente no tiene teléfono registrado para enviarle el cobro.');const y=yapeCfgP();
      const L=t==='compra'?['• Compra '+M(sub0)+' + servicio '+M(serv0)]:(cmp0>0?['• Compras '+M(cmp0)+' + servicio '+M(Number(o.total)||0)]:[]);
      const txt=['*pidemas.pe*','Hola'+(cliN?' '+cliN.split(' ')[0]:'')+', tienes un pago pendiente de *'+M(tot0)+'* ('+(t==='compra'?'compra':'recojo y entrega')+' '+U.ref(id)+'):',...L,yapeLn(y),'Envíanos la captura por aquí. ¡Gracias!'].join('\n');
      return `<a class="b g" style="display:flex;width:100%;box-sizing:border-box;justify-content:center" href="https://wa.me/${tel.length===9?'51'+tel:tel}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Enviar cobro al cliente por WhatsApp</a>`};
    const yapeAdm=()=>{if(!PY)return '';let h=PY.yaTiene(o)?PY.html(o):'';
      if(t==='enc'&&o.pago_agencia_prueba)h+=PY.html(o,{dest:'agencia',titulo:'Prueba del Yape del envío'});
      if(t==='enc'&&guias&&pendTot>0.004&&st(o)!=='cancelado')h+=`<div class="amt"><div class="k">El cliente debe pagar a Pidemás</div><div class="n">${M(pendTot)}</div><div class="pill">Por Yape · después de recibir la guía y la clave</div></div>`+
        sumBox('Detalle del cobro',(agTot>0&&!agCob?li('Envío pagado en agencias',M(agTot)):'')+(!delPag?li('Delivery Pidemás',M(o.total)):'')+li('Total a cobrar',M(pendTot),1))+
        (agTot>0&&!agCob&&delPag?U.note('El delivery ya está pagado; falta lo que Pidemás pagó en la agencia.'):'')+
        cobroWa()+
        U.note('Si no paga, vuelve a enviarle el cobro. Cuando llegue el Yape, confírmalo en <b>Caja › Yape por confirmar</b>.');
      return h};
    /* Pagos en agencias: una tarjeta por agencia (monto, paquetes, horas) y el total; dice si el cliente ya lo devolvió */
    const pagosAgHtml=()=>{
      const L=procAg.filter(x=>x&&x.agencia);if(!L.length)return Number(o.monto_pagado_agencia)>0?sumBox('Pagos en agencias',li('Total pagado',M(o.monto_pagado_agencia),1)):'';
      const fila=x=>{const ps=pks.filter(p=>agK(p.agencia)===agK(x.agencia)),pp=x.pago_paquetes||{};
        const sub=[x.llegada_en?'Llegó '+U.hora(x.llegada_en):'',x.pago_en?'Pagó '+U.hora(x.pago_en):'Aún no paga'].filter(Boolean).join(' · ');
        return `<div style="display:flex;flex-direction:column;gap:4px;padding:10px 0;border-top:1px solid #F1E4DA">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><b style="font-size:16px">${E(x.agencia)}</b><b style="font-size:17px;color:${x.pago_en?'#1F1A17':'#9A330A'}">${x.pago_en?M(x.pago_monto):'—'}</b></div>
          <span style="font-size:13px;color:#6B5E55">${E(['Paquete'+(ps.length>1?'s ':' ')+ps.map(p=>p.numero+(pp[p.numero]!=null?' ('+M(pp[p.numero])+')':'')).join(', '),sub].filter(Boolean).join(' · '))}</span></div>`};
      const tot=L.reduce((a,x)=>a+(x.pago_en?Number(x.pago_monto)||0:0),0);
      return `<div class="sum"><div class="lbl">Pagos en agencias</div>${L.map(fila).join('')}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding-top:10px;border-top:1.5px solid #E3CFC2"><b style="font-size:15px">Total pagado por Pidemás</b><b style="font-size:18px">${M(tot)}</b></div>
        ${tot>0&&agCob?'<div class="vto"><span>El cliente ya lo devolvió</span><b>Pagado ✓</b></div>':''}</div>`};
    /* 3 · Entrega y cobro (o agencia): a dónde se lleva y cuánto se cobra */
    {const s=steps[3];s.locked=t==='compra'?'Se muestra al terminar la compra':'Se muestra al recoger';
      if(t==='enc'){s.sum=guias?'Guías enviadas':'En agencia';
        const agsL=[...new Set(pks.map(p=>p.agencia).filter(Boolean))];
        s.body=(enAg?U.st(procAg.length?'Llegó a '+E(procAg.filter(x=>x.llegada_en).map(x=>x.agencia).join(' y '))+(procAg.length<agsL.length?' · falta '+E(agsL.filter(a=>!procAg.some(x=>String(x.agencia).toLowerCase()===String(a).toLowerCase())).join(' y ')):''):'Paquetes en la agencia '+E(o.agencia_destino||''),'ok'):U.st(E(mn)+(agsL.length>1?' va a las agencias '+E(agsL.join(' y ')):' va a la agencia '+E(o.agencia_destino||''))))
            .replace(/<\/span>(<\/div>)?$/,m=>(guias?' · guías completas, mándalas al cliente':enAg?' · esperando la guía y la clave':'')+m)+
          pks.map(p=>{const g=gDe(p.numero),ruta=E([p.agencia,p.destino].filter(Boolean).join(' → ')||'Paquete'),foto=g&&g.guia_url&&g.guia_url!=='whatsapp'&&g.guia_url!=='sin_guia'&&!g.sin_guia?g.guia_url:'';
            if(!okG(g))return sumBox('Paquete '+p.numero+' · '+ruta,li('Guía','Aún no la sube'));
            const clv=g.sin_clave?'La agencia no dio clave':String(g.clave||'—');
            if(!foto&&!g.sin_guia)return sumBox('Paquete '+p.numero+' · '+ruta,li('Guía','Enviada por WhatsApp')+li('Clave','Revisa tu WhatsApp'));
            const cliT=o.telefono_cliente||o.telefono_remitente,cliN=o.nombre_cliente||o.nombre_remitente||'';
            const pq=pagoAg(p),grp=mismaAg(p).filter(y=>y.pago==='pago_en_agencia'),primero=grp[0]===p,pa=pq?pq.m:null,paLinea=!!pq&&(pq.solo||primero),del=p.cd;
            const pendG=Math.round(((paLinea&&!agCob?pa:0)+(del!=null&&!delPag?del:0))*100)/100,estado=ok=>ok?' ✅ pagado':' ⏳ pendiente';
            const mL=[];if(p.pago==='pago_en_agencia'){if(paLinea)mL.push('• Envío en '+(p.agencia||'la agencia')+(!pq.solo&&grp.length>1?' (paquetes '+grp.map(y=>y.numero).join(' y ')+')':'')+', lo pagó Pidemás: '+M(pa)+estado(agCob));else if(pa!=null)mL.push('• Envío: ya va en la guía del paquete '+grp[0].numero);}
              else if(p.pago==='pago_a_destino')mL.push('• Envío: se paga en la agencia al recoger en destino');
            if(del!=null)mL.push('• Delivery Pidemás: '+M(del)+estado(delPag));
            const montos=mL.length?'\n\n*Montos de esta guía*\n'+mL.join('\n')+((paLinea||del!=null)?(pendG>0.004?'\n*Por pagar a Pidemás: '+M(pendG)+'*':'\n*Esta guía ya está pagada* ✅'):''):'';
            const txt='Hola'+(cliN?' '+String(cliN).split(' ')[0]:'')+', te escribimos de Pidemás. Tu encomienda '+U.ref(id)+(pks.length>1?' (paquete '+p.numero+')':'')+' ya está en la agencia '+(p.agencia||'')+'.\nDestino: '+(p.destino||'—')+'\nClave de recojo: '+clv+(foto?'\nFoto de la guía: '+foto:'\nGuía: la agencia no entregó guía; para recoger usa la clave y tu DNI.')+montos;
            const tel=String(cliT||'').replace(/\D/g,''),wa=tel?'https://wa.me/'+(tel.length===9?'51'+tel:tel)+'?text='+encodeURIComponent(txt):'';
            return `<div class="sum"><div class="lbl">Paquete ${p.numero} · ${ruta}</div><div style="display:flex;gap:12px;align-items:center">${foto?`<a href="${E(foto)}" target="_blank" rel="noopener" style="flex:0 0 84px"><img src="${E(foto)}" alt="Guía del paquete ${p.numero}" style="width:84px;height:84px;object-fit:cover;border-radius:12px;display:block"></a>`:''}`+
              `<div style="flex:1;min-width:0;display:flex;flex-direction:column">`+(foto?'':li('Guía','La agencia no dio guía'))+li('Clave',g.sin_clave?'No dio clave':E(clv))+((paLinea||del!=null)?li('Por pagar',pendG>0.004?M(pendG):'Pagado ✓'):'')+`</div></div>`+
              (del==null&&pks.length>1?U.note('Este pedido se creó sin el delivery de cada paquete; el mensaje no lo incluye.'):'')+
              (wa?`<a class="b o" style="display:flex;width:100%;box-sizing:border-box;justify-content:center;margin-top:6px" href="${E(wa)}" target="_blank" rel="noopener">Enviar al cliente por WhatsApp</a>`:U.note('El cliente no tiene teléfono registrado.'))+`</div>`}).join('')+
          pagosAgHtml()+efectivoBox(o,mn,'enc')+yapeAdm();}
      else{const cmpC=t==='recojo'&&!o.compras_cobro_en&&mom!=='al_final'?cmp0:0,cmpEst=cmpC>0&&!(Number(o.compras_total)>0),cob=t==='compra'?(o.pago_confirmado===true&&!(Number(o.monto_recibido)>0)?0:tot0):Math.round(((alRec?0:cobra)+cmpC)*100)/100;
        s.sum=cob>0&&(!alRec||cmpC>0)?'Cobrado '+M(cob)+' · '+metodo:'Entregado';
        let h=e>=4||s0==='entregado'?U.st(E(mn)+' entregó a '+E(recN)+(o.entregado_en?' · '+U.hora(o.entregado_en):'')+(o.en_entrega_en&&o.entregado_en?' · esperó '+Math.max(0,Math.round((new Date(o.entregado_en)-new Date(o.en_entrega_en))/60000))+' min':''),'ok'):['en_entrega','confirmando_pago'].includes(s0)?llego(o.en_entrega_en,recN,mn,false):U.st(E(mn)+' va camino donde '+E(recN));
        if(mom==='al_final'){/* paga al final a Pidemás: el motorizado no cobra; queda en Cobros pendientes */
          h+=`<div class="amt"><div class="k">Paga al final a Pidemás</div><div class="n">${t==='compra'&&!(sub0>0)?'S/ —':M(tot0)}</div><div class="pill">${o.pago_confirmado===true?'Pagado':'Pendiente'}</div></div>`+(t==='compra'&&sub0>0?sumBox('Montos',li('Compra',M(sub0))+li('Servicio',M(serv0))+li('Total',M(tot0),1)):cmp0>0?sumBox('Montos',li('Compras',M(cmp0))+li('Servicio',M(Number(o.total)||0))+li('Total',M(tot0),1)):'');
          if(o.pago_confirmado===true)h+=U.st('El cliente ya pagó a Pidemás','ok');
          else if(t==='compra'&&!(sub0>0))h+=U.note('El monto sale cuando el motorizado registre la compra.');
          else h+=cobroSvcWa()+U.note('Si no paga, vuelve a enviarle el cobro. Cuando llegue el pago, confírmalo en <b>Caja › Cobros pendientes y Yape</b>.');}
        else if(t==='compra'&&!(sub0>0))h+=U.note('El monto a cobrar sale cuando el motorizado registre la compra.');
        else if(cmpC>0)h+=`<div class="amt"><div class="k">Cobro total</div><div class="n">${M(cob)}</div><div class="pill">${E(metodo)}</div></div>`+sumBox('Montos',li(cmpEst?'Pago al recoger (aprox.)':'Pago al recoger',M(cmpC))+li('Delivery',alRec||cobra<=0?'Pagado aparte':M(cobra))+li('Total',M(cob),1))+(cmpEst?U.note('El monto exacto queda cuando el motorizado registre lo que pagó al recoger.'):'');
        else if(!alRec&&cob>0)h+=(t==='recojo'&&Number(o.cobro_pedido)>0&&!o.cobro_pedido_en&&o.pago_confirmado!==true)?'':(o.pago_confirmado===true?U.st('Cobró '+M(cob)+' · '+E(metodo),'ok'):`<div class="amt"><div class="k">${t==='compra'?'Cobro al cliente':'Cobro del delivery'}</div><div class="n">${M(cob)}</div><div class="pill">${E(metodo)}</div></div>`)+(t==='compra'?sumBox('Montos',li('Compra',M(sub0))+li('Servicio',M(serv0))+li('Total',M(tot0),1)):'');
        else h+=U.st(alRec?'Se cobró al recoger: no se cobra al entregar':'Ya está pagado: no se cobra al entregar','ok');
        if(t==='recojo'&&Number(o.cobro_pedido)>0){const cp=Number(o.cobro_pedido),cdl=!alRec&&cob>0&&o.pago_confirmado!==true?Number(cob):0;
          /* una sola tarjeta: delivery, pedido y el total a cobrar */
          const fila=(k,v,pl)=>`<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:15.5px;color:#1F1A17;text-align:left"><span>${k}${pl?` <small style="font-size:13px;color:#6B5E55;font-weight:600">· ${pl}</small>`:''}</span><b style="white-space:nowrap">${v}</b></div>`;
          h+=o.cobro_pedido_en?U.st('Cobró el producto (contra entrega) · '+M(cp)+' · '+E(o.cobro_pedido_metodo==='yape'?'Yape':'Efectivo'),'ok'):cdl>0?`<div class="amt"><div class="k">Cobra al entregar</div><div class="n">${M(cp+cdl)}</div><div style="display:flex;flex-direction:column;gap:6px;align-self:stretch;width:100%;box-sizing:border-box;margin-top:10px;padding:10px 4px 0;border-top:1px solid rgba(154,51,10,.18)">`+fila('Delivery',M(cdl),E(metodo))+fila('Pedido',M(cp))+`</div></div>`:`<div class="amt"><div class="k">Cobro del pedido</div><div class="n">${M(cp)}</div><div class="pill">Aparte del delivery</div></div>`;
          {const yp=o.cobro_pedido_prueba;if(yp&&(yp.url||yp.operacion))h+=sumBox('Prueba del Yape del producto',(yp.url?`<a href="${E(yp.url)}" target="_blank" rel="noopener"><img src="${E(yp.url)}" alt="Captura del Yape" style="width:100%;max-height:200px;object-fit:cover;border-radius:12px;display:block"></a>`:'')+(yp.operacion?li('N.° de operación',E(yp.operacion)):''))}}
        h+=yapeAdm();
        s.body=`<div class="sum" style="gap:10px">`+U.who(recN,pDir(o.direccion_entrega,o.referencia_entrega),'',true)+U.contact(U.maps(o.latitud_entrega,o.longitud_entrega,o.direccion_entrega,LK(o.ubicacion_entrega)),recT,'Hola, te escribimos de Pidemás por tu pedido '+U.ref(id)+'.')+`</div><!--/pc-->`+(t==='recojo'&&o.que_se_lleva?itCard('Se lleva',o.que_se_lleva):'')+h;}}
    /* recojo y entrega con varias entregas: lista de las adicionales y si ya se dejaron */
    {const L=t==='recojo'&&Array.isArray(o.puntos_entrega)?o.puntos_entrega.filter(Boolean):[];if(L.length&&steps[3]){const falta=L.filter(x=>!x.entregado_en).length;
      steps[3].body=(steps[3].body||'')+`<div class="sum" style="gap:8px"><div class="lbl">Entregas adicionales · ${L.length-falta} de ${L.length} listas</div>`+L.map(x=>`<div class="li"><span>Entrega ${E(x.n)} · ${E(x.nombre||'Quien recibe')}${x.telefono?' · '+E(x.telefono):''}<br><small style="color:#6B5E55">${E(x.direccion||'')}${x.que?' · '+E(x.que):''}</small></span><b style="color:${x.entregado_en?'#0F6B33':'#9A330A'}">${x.entregado_en?'Entregado '+U.hora(x.entregado_en):'Pendiente'}</b></div>`).join('')+`</div>`}}
    /* recojo y entrega con compras: paso propio «Hacer la compra» (después de Recoger), igual que el servicio de compra; su cobro va en Entrega y cobro */
    let cmpStep=null;
    {const C=t==='recojo'&&Array.isArray(o.compras_recojo)?o.compras_recojo.filter(Boolean):[];if(C.length&&steps[2]&&steps[3]){
      const hechas=C.filter(x=>x.comprado_en).length,tc=Number(o.compras_total)||0,pr=C.reduce((a,x)=>a+(Number(x.presupuesto)||0),0),hr2=v=>v?' · '+U.hora(v):'';
      const PRc=Array.isArray(o.puntos_recojo)?o.puntos_recojo.filter(Boolean):[];
      const recHecho=e>2||(!!o.punto1_listo_en&&PRc.every(x=>x.recogido_en));
      const cmpHecha=tc>0&&hechas===C.length;
      let h=e<2?'':!recHecho?U.st('Primero '+E(mn)+' termina el recojo'):cmpHecha?U.st(E(mn)+' hizo las compras · gastó '+M(tc),'ok'):U.st(E(mn)+' está haciendo la compra · '+hechas+' de '+C.length+' lista'+(C.length>1?'s':''));
      C.forEach(x=>{const url=x.lat&&x.lng||x.ubicacion?U.maps(x.lat,x.lng,x.nombre,LK(x.ubicacion)):'';
        h+=`<div class="sum" style="gap:10px"><div class="lbl">${C.length>1?'Lugar '+E(x.n)+' de '+C.length:'Lugar de compra'}${x.comprado_en?' · comprado'+E(hr2(x.comprado_en)):''}</div>`+
          U.who(x.nombre||'Compra '+x.n,x.direccion&&x.direccion!==x.nombre?pDir(x.direccion,''):'','')+(x.comprado_en?'':btnIr(url,C.length>1?'Ir al lugar '+x.n:'Ir al lugar de compra'))+
          `<div class="lbl" style="margin-top:4px">Qué comprar</div>`+txt(x.que||'—')+
          (x.comprado_en&&x.monto!=null?(()=>{const cliT=String(o.telefono_receptor||o.telefono_cliente||'').replace(/\D/g,''),cliN=String(o.nombre_receptor||o.nombre_cliente||'').split(' ')[0];
            const txW='Hola'+(cliN?' '+cliN:'')+', te escribimos de Pidemás. Tu compra del pedido '+U.ref(id)+' en '+(x.nombre||'el lugar')+': se gastó '+M(x.monto)+'.'+(x.foto_url?'\nFoto de la boleta: '+x.foto_url:''),wa=cliT&&x.foto_url?'https://wa.me/'+(cliT.length===9?'51'+cliT:cliT)+'?text='+encodeURIComponent(txW):'';
            return `<div style="display:flex;gap:12px;align-items:center">`+(x.foto_url?`<a href="${E(x.foto_url)}" target="_blank" rel="noopener" style="flex:0 0 84px"><img src="${E(x.foto_url)}" alt="Boleta del lugar ${E(x.n)}" style="width:84px;height:84px;object-fit:cover;border-radius:12px;display:block"></a>`:'')+
              `<div style="flex:1;min-width:0;display:flex;flex-direction:column">`+li('Gastado',M(x.monto))+li('Boleta',x.foto_url?'Guardada ✓':'Sin boleta')+`</div></div>`+
              (wa?`<a class="b o" style="display:flex;width:100%;box-sizing:border-box;justify-content:center" href="${E(wa)}" target="_blank" rel="noopener">Enviar boleta al cliente por WhatsApp</a>`:'')})():(recHecho&&e>=2?U.st('Falta que el motorizado guarde lo gastado aquí'):''))+`</div>`});
      if(tc>0)h+=sumBox('Montos',li('Compras',M(tc))+(pr>0?li('Presupuesto aprox.',M(pr)):'')+li('Servicio',M(Number(o.costo_delivery)||Number(o.total)||0))+(Number(o.compra_adelanto)>0?li('Pidemás le dio',M(o.compra_adelanto)):''));
      else if(pr>0)h+=sumBox('Montos',li('Presupuesto aprox.',M(pr))+(Number(o.compra_adelanto)>0?li('Pidemás le dio',M(o.compra_adelanto)):''));
      h+=efectivoBox(o,mn,'compra');
      const st=e===-1?'locked':e>=3?'done':e===2&&recHecho?(cmpHecha?'done':'active'):'locked';
      cmpStep={title:'Hacer la compra',state:st,body:h,locked:'Se muestra al terminar el recojo',sum:cmpHecha?'Gastó '+M(tc)+' en '+C.length+' lugar'+(C.length>1?'es':''):hechas+' de '+C.length+' compras'};
      if(e===2&&recHecho)steps[2].state='done';
      const mf=String(o.pago_servicio_momento||'').toLowerCase()==='al_final';
      steps[3].body=(steps[3].body||'')+(tc>0?(o.compras_cobro_en?U.st('Cobró las compras · '+M(tc)+' · '+E(o.compras_cobro_metodo==='yape'?'Yape':'Efectivo'),'ok'):mf?U.note('Las compras ('+M(tc)+') las paga el cliente a Pidemás al final, junto con el servicio.'):''):'');
    }}
    /* 4 · Cerrado */
    {const s=steps[4];s.locked='Se muestra al entregar';s.sum='Entregado'+(o.entregado_en?' · '+U.hora(o.entregado_en):'');s.body=U.st('Pedido entregado'+(o.entregado_en?' a las '+U.hora(o.entregado_en):''),'ok');}

    /* «Pide el servicio» arriba, en el mismo orden en Admin y Motorizado: quién pide, qué papel tiene y quién paga */
    const pideBox=(()=>{const mR=U.maps(o.latitud_recojo,o.longitud_recojo,o.direccion_recojo,LK(o.ubicacion_recojo))||'',mE=U.maps(o.latitud_entrega,o.longitud_entrega,o.direccion_entrega,LK(o.ubicacion_entrega))||'';
      /* solo nombre, dirección y botones: quién paga ya sale en «Total del servicio» */
      const dr=(d,r)=>{d=String(d||'').replace(/https?:\/\/\S+/g,'').trim();r=String(r||'').trim();return d?E(d)+(r?'<br>Ref.: '+E(r):''):''};
      const sep=`<div style="height:1px;background:#F1E4DA;margin:4px 0"></div>`;
      if(t==='compra'){const nC=o.nombre_cliente||o.nombre_remitente||'Cliente',tC=o.telefono_cliente||o.telefono_remitente,rc=o.nombre_receptor&&o.nombre_receptor!==nC?o.nombre_receptor:'';
        return `<div class="sum" style="gap:8px"><div class="lbl">Compra</div><div class="lbl" style="margin:0">1 · Quien compra</div>`+U.who(nC,rc?'':dr(o.direccion_entrega,o.referencia_entrega),'',true)+U.contact(rc?'':mE,tC||'','')+
          (rc?sep+`<div class="lbl" style="margin:0">2 · Recibe</div>`+U.who(rc,dr(o.direccion_entrega,o.referencia_entrega),'',true)+U.contact(mE,o.telefono_receptor||'',''):'')+`</div>`}
      const nE=o.nombre_remitente||o.nombre_cliente||'Quien envía',tE=o.telefono_remitente||o.telefono_cliente,nR=o.nombre_receptor||'',tR=o.telefono_receptor||'';
      return `<div class="sum" style="gap:8px"><div class="lbl">${t==='enc'?'Encomienda':'Recojo y entrega'}</div>`+
        `<div class="lbl" style="margin:0">1 · Envía</div>`+U.who(nE,dr(o.direccion_recojo,o.referencia_recojo),'',true)+U.contact(mR,tE||'','')+
        sep+`<div class="lbl" style="margin:0">2 · Recibe</div>`+U.who(nR||('Cliente '+U.ref(o.id)),dr(o.direccion_entrega,o.referencia_entrega),'',true)+U.contact(mE,tR,'')+`</div>`})();
    /* Recoger: solo lo que se cobra, cada cobro por separado (delivery y pedido) */
    {const am=(k,m,pl)=>`<div class="amt"><div class="k">${k}</div><div class="n">${M(m)}</div><div class="pill">${E(pl)}</div></div>`;let x='';
      if(!alRec&&serv0>0)x+=am('Cobro del delivery',serv0,pagado||o.pago_confirmado===true?'Ya pagado':mom==='al_final'?'A Pidemás al final':'Al entregar · '+metodo);
      const cpd=t==='recojo'?Number(o.cobro_pedido)||0:0;if(cpd>0)x+=am('Cobro del pedido',cpd,o.cobro_pedido_en?'Cobrado':'Al entregar · aparte del delivery');
      {const dd=!alRec&&serv0>0&&!pagado&&o.pago_confirmado!==true&&mom!=='al_final'?serv0:0,pp=cpd>0&&!o.cobro_pedido_en?cpd:0;
        if(dd>0&&pp>0){const f=(k,v,pl)=>`<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:15.5px;color:#1F1A17;text-align:left"><span>${k}${pl?` <small style="font-size:13px;color:#6B5E55;font-weight:600">· ${pl}</small>`:''}</span><b style="white-space:nowrap">${M(v)}</b></div>`;
          x=`<div class="amt"><div class="k">Cobra al entregar</div><div class="n">${M(dd+pp)}</div><div style="display:flex;flex-direction:column;gap:6px;align-self:stretch;width:100%;box-sizing:border-box;margin-top:10px;padding:10px 4px 0;border-top:1px solid rgba(154,51,10,.18)">`+f('Delivery',dd,E(metodo))+f('Pedido',pp)+`</div></div>`}}
      if(x&&steps[2])steps[2].body=(steps[2].body||'')+x;}
    if(steps[0])steps[0].body=pideBox+(steps[0].body||'');
    /* el motorizado pide que el cliente pague después: autorizar o rechazar */
    const pdPend=String(o.pago_despues_estado||'')==='pendiente'&&e>=0;
    if(pdPend&&/^(efectivo|yape)$/.test(String(o.pago_despues_metodo||''))){const k=Math.min(Math.max(e,0),steps.length-1),fp=o.pago_despues_metodo,ac=fpActual(o);
      steps[k].body=`<div class="sum" style="gap:10px;border-color:#E8A317"><div class="lbl" style="color:#8A5A00">${E(mn)} pide cobrar con ${E(FPN[fp])}</div><div class="li"><span>Ahora</span><b>${E(FPN[ac])}</b></div><div class="li"><span>Monto</span><b>${M(Number(o.total)||0)}</b></div>`+(o.pago_despues_motivo?`<div class="li"><span>Motivo</span><b style="text-align:right">${E(o.pago_despues_motivo)}</b></div>`:'')+
        `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><button type="button" class="b" data-act="pdRech">Mantener ${E(FPN[ac])}</button><button type="button" class="b o" data-act="pdCam">Cambiar a ${E(FPN[fp])}</button></div></div>`+(steps[k].body||'')}
    else if(pdPend){const k=Math.min(Math.max(e,0),steps.length-1);
      steps[k].body=`<div class="sum" style="gap:10px;border-color:#E8A317"><div class="lbl" style="color:#8A5A00">${E(mn)} pide que el cliente pague después</div>`+
        `<div class="li"><span>Monto</span><b>${M(Number(o.total)||0)}</b></div>`+(o.pago_despues_motivo?`<div class="li"><span>Motivo</span><b style="text-align:right">${E(o.pago_despues_motivo)}</b></div>`:'')+
        (()=>{cbCargar(o);const cb=cbC[String(o.id)],ya=cb&&cb.tot>0;
          return ya?U.st(E(mn)+' ya registró el cobro de '+M(cb.tot)+' en su caja.','')+U.note('Si de verdad cobró, toca «Ya cobró · cerrar». Si no cobró, toca «No cobró · autorizar»: se quita ese cobro de su caja y el pedido queda en Cobros pendientes.')+
            `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><button type="button" class="b" data-act="pdAutQ">No cobró · autorizar</button><button type="button" class="b o" data-act="pdCerrar">Ya cobró · cerrar</button></div></div>`
          :U.note('Si autorizas, entrega sin cobrar y el pedido pasa a Caja › Cobros pendientes para cobrárselo al cliente.')+
            `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><button type="button" class="b" data-act="pdRech">Rechazar</button><button type="button" class="b o" data-act="pdAut">Autorizar</button></div></div>`})()+(steps[k].body||'')}
    else if(String(o.pago_despues_estado||'')==='autorizado'&&e>=0){const k=Math.min(Math.max(e,0),steps.length-1);steps[k].body=U.st('Autorizado: el cliente paga después a Pidemás'+(o.pago_despues_motivo?' · '+E(o.pago_despues_motivo):''),'ok')+(steps[k].body||'')}
    const m={kicker:'Admin · '+NOM+' · '+U.ref(id),steps,err:error,acts:{grp:b=>{const g=b.dataset.id;try{PdPasos.close()}catch(_){}setTimeout(()=>{try{window.pdAbrirPasosAdmin(g)}catch(_){}},120)}}};m.pre=grupoH(o);
    m.acts.cobra=async b=>{const c=b.dataset.c;if(!c||c===String(o.cobra||''))return;error='';const q=await D().rpc('pedido_cobra_cambiar',{p_id:o.id,p_cobra:c});if(q.error){error='No se pudo cambiar: '+q.error.message;PdPasos.render();return}o.cobra=c;try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}PdPasos.render()};
    if(e===-1){m.title='Pedido cancelado';m.chip='Cancelado';m.chipCls='mal';m.fin={mal:true,title:'Pedido cancelado',text:(o.cancelado_por?'Lo canceló '+o.cancelado_por+'. ':'')+(o.motivo_cancelacion||'')};}
    else{m.title=e===4?'Pedido entregado':titulos[e];m.chip=e===4?'Listo':'Paso '+(e+1)+' de 5';if(e===4){m.chipCls='ok';m.fin={title:'Pedido entregado',text:o.entregado_en?'Entregado a las '+U.hora(o.entregado_en)+'.':''}}}
    if(e===1){const mm=MOTOS().find(x=>String(x.id)===elegido[id]);const falta=String(o.pago_acordado||'').toLowerCase()==='pagado'&&String(o.delivery_pago_negocio||'')!=='efectivo_moto'&&!o.delivery_captura_en&&!o.delivery_negocio_cobrado_en;m.cta={label:mm?'Asignar a '+String(mm.nombre_completo||'').split(' ')[0]:'Asignar',off:!mm||falta,hint:falta?'El negocio debe pagar el delivery y avisar que ya yapeó para poder asignar':mm?'':'Elige un motorizado de la lista',busy:'Asignando…',run:async()=>{const av=String(o.observaciones||'').split('\n').filter(x=>/^⚠️/.test(x.trim()));if(av.length&&!(await (window.pdAdmPregunta||window.pdConfirmar||(t=>Promise.resolve(confirm(t))))('Este pedido tiene advertencias:\n'+av.join('\n')+'\n\n¿Asignarlo igual?')))return;return asignar(id)}}}
    m.alt=[];
    if(e===2&&s0==='asignado'){m.cta={label:'Aceptar por el motorizado',busy:'Aceptando…',run:()=>aceptarPorMoto(o)};m.alt.push({label:'Cambiar motorizado',run:async()=>{try{await (window.assignOrder||assignOrder)(id,null)}catch(x){error=String(x?.message||x)}}})}
    m.acts={moto:(box,ev)=>{const b=ev.target.closest('[data-m]');if(!b)return;elegido[id]=b.dataset.m;PdPasos.render()},
      pdAut:async b=>{if(b.disabled)return;b.disabled=true;await pagoDespues(o,mn,true);PdPasos.render()},pdAutQ:async b=>{if(b.disabled)return;b.disabled=true;await pagoDespues(o,mn,true,true);PdPasos.render()},
      pdRech:async b=>{if(b.disabled)return;b.disabled=true;await pagoDespues(o,mn,false,false,/^(efectivo|yape)$/.test(String(o.pago_despues_metodo||'')));PdPasos.render()},pdCam:async b=>{if(b.disabled)return;b.disabled=true;await cambioForma(o,mn);PdPasos.render()},pdCerrar:async b=>{if(b.disabled)return;b.disabled=true;await pdCerrar(o,mn);PdPasos.render()},motoCobro:async b=>{if(b.disabled)return;error='';const mon=Math.round((Number(o.costo_delivery)||0)*100)/100;
        if(!(await (window.pdAdmPregunta||window.pdConfirmar||(t=>Promise.resolve(confirm(t))))('¿'+mn+' ya cobró '+M(mon)+' en efectivo al negocio por el delivery?\nSe anota como ingreso en su caja.')))return;
        b.disabled=true;const now=new Date().toISOString();
        const u=await D().from('pedidos').update({delivery_efectivo_recibido_en:now}).eq('id',o.id).is('delivery_efectivo_recibido_en',null).select('id');
        if(u.error){error='No se pudo guardar: '+u.error.message;PdPasos.render();return}
        if(!u.data||!u.data.length){error='Este cobro ya estaba registrado.';PdPasos.render();return}
        const neg=(o.negocios&&o.negocios.nombre)||o.nombre_negocio||o.nombre_remitente||'Negocio';
        const mv=await D().from('movimientos_caja').insert({motorizado_id:o.motorizado_id,pedido_id:o.id,tipo:'ingreso',monto:mon,descripcion:'COBRO DE DELIVERY A NEGOCIO · '+neg+' · Pedido '+U.ref(String(o.id))});
        if(mv.error){try{await D().from('pedidos').update({delivery_efectivo_recibido_en:null}).eq('id',o.id)}catch(_){}error='No se pudo registrar en la caja: '+mv.error.message;PdPasos.render();return}
        o.delivery_efectivo_recibido_en=now;try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}PdPasos.render()},
      efab:b=>{efAb[id]=!efAb[id];if(!efAb[id]){efV[id]='';efMet[id]=''}PdPasos.render()},efm:b=>{efV[id]=b.value.replace(/[^\d.,]/g,'')},efq:b=>{efV[id]=b.dataset.v;PdPasos.render()},efmet:b=>{efMet[id]=b.dataset.v;if(b.dataset.v!=='Yape')efCap[id]=null;PdPasos.render()},
      efcap:b=>{let fl=b.files&&b.files[0];if(!fl)return;if(!/^(application\/pdf|image\/(jpeg|png|webp))$/.test(fl.type)){error='Elige una foto (JPG o PNG) o un PDF.';b.value='';PdPasos.render();return}fl.arrayBuffer().then(x=>{efCap[id]=new File([x],fl.name||'captura',{type:fl.type});b.value='';PdPasos.render()},e=>{error='No se pudo leer la captura: '+String(e&&e.message||e);PdPasos.render()})},efdar:async b=>{if(b.disabled||window.__pdEfBusy)return;b.disabled=true;window.__pdEfBusy=true;b.textContent='Registrando…';try{await efDar(o,mn,t)}finally{window.__pdEfBusy=false}PdPasos.render()}};
    if(PY){Object.assign(m.acts,PY.acts(o,t==='enc'?qY:null));m.acts.yfReg=async b=>{if(b.disabled)return;error='';const f=PY.falta(o,qY);if(f){error=f;PdPasos.render();return}
      b.disabled=true;b.textContent='Registrando…';
      try{await PY.guardar(o,qY);const up={};if(!delPag)up.pago_confirmado=true;if(agTot>0&&!agCob)up.pago_agencia_cobrado_en=new Date().toISOString();
        const {error:e2}=await D().from('pedidos').update(up).eq('id',o.id);if(e2)throw e2;Object.assign(o,up);
        try{(window.pdExito||window.pdAviso||(()=>{}))('Pago por Yape registrado.')}catch(_){}try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}}
      catch(x){error='No se pudo registrar: '+(x.message||x)}PdPasos.render()}}
    verPasos(steps);
    if(e===3&&t==='enc'&&!enAg){const ap=agPunto(o,o.agencia_destino,true);ponerMapa(m,steps,e,o,'entrega',[o.latitud_recojo,o.longitud_recojo],ap?[ap.lat,ap.lng]:[null,null],mn,{recPin:'Envía · '+String(remN).split(' ')[0],entPin:'Agencia '+String(o.agencia_destino||'').slice(0,16),recTx:'de quien envía',entTx:'de la agencia',recQuien:'Quien envía',entQuien:'La agencia'})}
    if(e===2||(e===3&&t!=='enc'))ponerMapa(m,steps,e,o,e===2?'recojo':'entrega',[o.latitud_recojo,o.longitud_recojo],[o.latitud_entrega,o.longitud_entrega],mn,
      t==='recojo'?{recPin:'Envía · '+String(remN).split(' ')[0],entPin:'Recibe · '+String(recN).split(' ')[0],recTx:'de quien envía',entTx:'de quien recibe',recQuien:'Quien envía',entQuien:'Quien recibe'}
      :t==='compra'?{recPin:'Compra',recTx:'del lugar de compra',recQuien:'El lugar de compra'}
      :{recPin:'Envía · '+String(remN).split(' ')[0],recTx:'de quien envía',recQuien:'Quien envía'});
    if(cmpStep){steps.splice(3,0,cmpStep);if(e!==-1&&e!==4){const k=steps.findIndex(x=>x.state==='active');if(k>=0){m.title=steps[k].title;m.chip='Paso '+(k+1)+' de '+steps.length}}}
    /* Nota de la IA para el admin (qué pidió y qué falta): solo en el panel Admin, el motorizado no la ve */
    /* Editar el pedido (a mano o con IA) mientras no esté entregado ni cancelado */
    if(e!==4&&!/cancel/.test(String(o.estado||''))){const k1=Math.max(0,steps.findIndex(x=>x.state==='active'));
      if(steps[k1]){steps[k1].body=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px"><button type="button" class="b" style="height:46px" data-act="edMano">Editar</button><button type="button" class="b" style="height:46px" data-act="edIA">Cambiar con IA</button></div>`+(steps[k1].body||'');
        if(m.acts){m.acts.edMano=()=>{if(window.pdAdmEditarPedido)window.pdAdmEditarPedido(o.id)};m.acts.edIA=()=>{if(window.pdAdmCorregirIA)window.pdAdmCorregirIA(o.id)}}}}
    /* nota de la IA ordenada: qué pidió, qué revisar y qué falta, cada cosa en su línea */
    const ABR=/\b(Jr|Av|Urb|Mz|Sr|Sra|Dr|Lt|Lte|Prol|Psje|Ca|Nro|N)\./gi,frases=t=>String(t).replace(ABR,'$1\u00a7').split(/\.\s+(?=[A-ZÁÉÍÓÚÑa-záéíóúñ0-9])/).map(z=>z.replace(/\u00a7/g,'.').replace(/\.$/,'').trim()).filter(Boolean);
    const iaNota=t=>{const L=String(t||'').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?\s?/gu,'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
      const sec=(tt,col,body)=>`<div style="display:flex;flex-direction:column;gap:6px;padding-top:10px;border-top:1px solid #F1DFB0"><div style="font-size:12.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:${col}">${tt}</div>${body}</div>`;
      const li=(x,c)=>`<div style="display:flex;gap:10px;align-items:baseline;font-size:15px;line-height:1.45;color:#1F1A17"><span style="flex:none;width:7px;height:7px;border-radius:50%;background:${c};transform:translateY(-2px)"></span><span style="flex:1;min-width:0;overflow-wrap:anywhere">${E(String(x).charAt(0).toUpperCase()+String(x).slice(1))}</span></div>`;
      const par=x=>`<div style="font-size:15px;line-height:1.5;color:#1F1A17;overflow-wrap:anywhere">${E(x)}</div>`;
      return L.map((x,i)=>{let m;
        if(m=x.match(/^armado por ia\s*:\s*(.*)$/i)){const t=m[1].replace(/\.\s*$/,''),kv=[],pr=[];let cab=t,lista='';
          const ci=t.indexOf(':');if(ci>0){cab=t.slice(0,ci);lista=t.slice(ci+1)}
          const em=cab.match(/^(.*?)\s+(?:env[ií]a|manda|pide)\b.*?\b(?:para|a)\s+(.+)$/i);
          if(em){kv.push(['Envía',em[1]],['Recibe',em[2]])}else if(lista)kv.push(['Pedido',cab]);
          frases(lista||'').flatMap(f=>f.split(/,\s*|\s+y\s+(?=\d)/)).map(z=>z.trim()).filter(Boolean).forEach(z=>{let q;if(/^pagad[oa]\b/i.test(z)){kv.push(['Pago',z.replace(/^pagad[oa]\s*(por|con|en)?\s*/i,'')||'Pagado']);return}
            if(q=z.match(/^(delivery|total|pago|entrega|recojo|recoge|cobro|comprobante)\b\s*(?:por|en|de|:)?\s*(.*)$/i))kv.push([q[1].charAt(0).toUpperCase()+q[1].slice(1).toLowerCase(),q[2]||'—']);else pr.push(z)});
          const row=(k2,v2)=>`<div style="display:flex;justify-content:space-between;gap:12px;font-size:15px;line-height:1.4;color:#1F1A17"><span style="color:#6B5E55">${E(k2)}</span><b style="text-align:right;font-weight:700;overflow-wrap:anywhere">${E(v2)}</b></div>`;
          if(!lista&&!em){const d=t.split(/,\s*(?=entrega|recojo|recoge|para )/i);return `<div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:12.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#6B5E55">Lo que pidió</div>`+d.map(z=>li(z,'#6B5E55')).join('')+`</div>`}
          const pre=kv.filter(r=>/^(Envía|Recibe|Pedido)$/.test(r[0])),pos=kv.filter(r=>!/^(Envía|Recibe|Pedido)$/.test(r[0]));
          return `<div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:12.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#6B5E55">Lo que pidió</div>`+pre.map(r=>row(r[0],r[1])).join('')+
            (pr.length?`<div style="display:flex;flex-direction:column;gap:4px;padding:8px 0;border-top:1px dashed #F1DFB0;border-bottom:1px dashed #F1DFB0;margin:2px 0">`+(typeof itRows==='function'?itRows(pr.join('\n')):pr.map(z=>li(z,'#6B5E55')).join(''))+`</div>`:'')+pos.map(r=>row(r[0],r[1])).join('')+`</div>`}
        if(i&&(m=x.match(/^([A-Za-zÁÉÍÓÚáéíóúÑñ ]{3,22}):\s*(.+)$/))&&!/^(revisar|atenci[oó]n|falta)/i.test(m[1]))return sec(m[1],'#6B5E55',frases(m[2]).flatMap(z=>z.split(/:\s+/)).map(z=>z.replace(/\.$/,'').trim()).filter(Boolean).map(z=>li(z,'#6B5E55')).join(''));
        if(m=x.match(/^(?:atenci[oó]n|revisar)\s*:\s*(.*)$/i))return sec('Revisar','#9A330A',m[1].split(/\s+·\s+/).map(z=>li(z,'#C4410C')).join(''));
        if(m=x.match(/^falta\s*:\s*(.*)$/i))return sec('Falta confirmar','#B42318',m[1].split(/\s+·\s+/).map(z=>li(z.charAt(0).toUpperCase()+z.slice(1),'#B42318')).join(''));
        return i?sec('Nota','#6B5E55',par(x)):par(x)}).join('')};
    if(o.ia_revision&&e!==4){const k0=Math.max(0,steps.findIndex(x=>x.state==='active'));
      if(steps[k0])steps[k0].body=`<div class="sum" style="border:1.5px solid #F4D38B;background:#FFF8E6;gap:10px"><div class="lbl">Nota de la IA · solo la ves tú</div>${iaNota(o.ia_revision)}<button type="button" class="b" style="width:100%" data-act="iaOk">Ya lo revisé</button></div>`+(steps[k0].body||'');
      if(m.acts)m.acts.iaOk=async b=>{if(b.disabled)return;b.disabled=true;let er=null;for(let i=0;i<3;i++){try{const r=await D().from('pedidos').update({ia_revision:null}).eq('id',o.id);er=r.error;}catch(x){er=x}if(!er||!/fetch|network|internet/i.test(String(er.message||er)))break;await new Promise(z=>setTimeout(z,1500))}if(er){error=/fetch|network/i.test(String(er.message||er))?'Sin conexión. Revisa tu internet e inténtalo otra vez.':'No se pudo guardar: '+er.message}else{o.ia_revision=null;try{const L=window.allOrders||[];const x=L.find(y=>String(y.id)===String(o.id));if(x)x.ia_revision=null}catch(_){}}PdPasos.render()}}
    if(pdPend&&e===4){const k=steps.length-1;steps[k].state='active';delete m.fin;m.title='Entregado · falta autorizar el pago';}
    avanzarMoto(o,m,'svc');
    return m;
  }
  /* Mismo diseño que el detalle del negocio: Qué pidió, Detalle del pago y Entrega */
  const DETA={};
  function itemsA(o){
    if(Array.isArray(o.detalle_pedidos)&&o.detalle_pedidos.length)return o.detalle_pedidos;
    const c=DETA[o.id];if(c&&c.rows)return c.rows;
    if(!c){DETA[o.id]={};try{D().from('detalle_pedidos').select('*').eq('pedido_id',o.id).then(r=>{DETA[o.id]={rows:(r&&r.data)||[]};PdPasos.render()},()=>{DETA[o.id]={rows:[]}})}catch(e){}}
    return [];
  }
  function marcaA(obs,mk){const t=String(obs||''),i=t.indexOf(mk);if(i<0)return null;let j=i+mk.length,p=0,k=j;if(t.charAt(j)!=='{')return null;for(;k<t.length;k++){if(t[k]==='{')p++;else if(t[k]==='}'){p--;if(!p){k++;break}}}try{return JSON.parse(t.slice(j,k))}catch(e){return null}}
  function tarjetasNeg(o,cli){
    const CS='border-radius:18px;border:1.5px solid #EBB896;background:#FFFFFF;padding:14px 16px;box-shadow:0 2px 10px rgba(196,65,12,.06);color:#1F1A17;font-size:16px';
    const TS='font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A;margin-bottom:6px;padding-bottom:10px;border-bottom:1px solid #F1E4DA';
    const card=(t,h)=>`<div style="${CS}"><div style="${TS}">${t}</div>${h}</div>`;
    const limpia=v=>String(v||'').replace(/https?:\/\/\S+/g,'').replace(/[\s·,|-]+$/,'').trim();
    const quePidio=(L,tit)=>{L=(L||[]).filter(Boolean);if(!L.length)return '';const n=L.reduce((a,d)=>a+(Number(d.cantidad)||1),0);
      const fila=d=>{const q=Number(d.cantidad)||1,nm=String(d.nombre_producto||d.producto_nombre||'Producto').trim(),m0=/^(.*?)\s*\(([^()]+)\)\s*$/.exec(nm),nom=m0?m0[1]:nm,op=m0?m0[2]:'',st=d.subtotal!=null?Number(d.subtotal):(Number(d.precio_unitario)||0)*q;
        return `<div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid #F1E4DA"><span style="flex:0 0 46px;width:46px;height:46px;border-radius:14px;background:${q>1?'#C4410C':'#FDEBDF'};color:${q>1?'#FFFFFF':'#9A330A'};display:flex;align-items:center;justify-content:center;font:800 19px/1 inherit">${q}×</span><span style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:17px;line-height:1.25;color:#1F1A17;overflow-wrap:anywhere">${E(nom)}</b>${op?`<span style="display:block;font-size:14px;color:#6B5E55;margin-top:2px">${E(op)}</span>`:''}${q>1?`<span style="display:block;font-size:13px;color:#6B5E55;margin-top:2px">${M(st/q)} c/u</span>`:''}</span><b style="flex:0 0 auto;font-size:16px;color:#1F1A17">${M(st)}</b></div>`};
      return `<div style="border-radius:18px;border:1.5px solid #EBB896;background:#FFFFFF;padding:14px 16px 4px;box-shadow:0 2px 10px rgba(196,65,12,.06)"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px"><span style="font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A">${E(tit||'Qué pidió')}</span><span style="padding:4px 10px;border-radius:999px;background:#FDEBDF;color:#9A330A;font-size:13px;font-weight:800">${n} producto${n===1?'':'s'}</span></div>${L.map(fila).join('')}</div>`};

    const yp=String(o.metodo_pago||'').toLowerCase()==='yape';
    const ef=marcaA(o.observaciones,'__PIDEMAS_PAGO_EFECTIVO__'),pagaCon=ef&&Number(ef.monto)>0?Number(ef.monto):0,tot=Number(o.total)||0,vt=Math.round((pagaCon-tot)*100)/100;
    const fp=(k,v,css)=>`<div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:6px 0;${css||''}"><span>${k}</span><b style="text-align:right;white-space:nowrap">${v}</b></div>`;
    let h=quePidio(itemsA(o));
    h+=`<div style="${CS}"><div style="${TS}">Detalle del pago</div>`+
      fp('Productos',M(o.subtotal),'color:#6B5E55')+fp('Delivery',M(o.costo_delivery),'color:#6B5E55')+
      fp('<b>Total</b>',`<span style="font-size:26px">${M(tot)}</span>`,'border-top:1px solid #F1E4DA;margin-top:4px;padding-top:10px')+
      `<div style="border-top:1px solid #F1E4DA;margin-top:6px;padding-top:6px">`+fp('Paga con',yp?'Yape':pagaCon>0?'Efectivo '+M(pagaCon):'Efectivo')+`</div>`+
      (!yp&&pagaCon>0?(vt>0.004?fp('<b>Vuelto</b>',`<span style="font-size:20px">${M(vt)}</span>`,'margin-top:4px;padding:10px 12px;border-radius:12px;background:#E9F6EE;color:#15803D'):fp('Vuelto','No necesita','color:#15803D')):'')+`</div>`;
    const dir=limpia(o.direccion_entrega);
    const fe=(k,v)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0"><span style="color:#6B5E55">${k}</span><b style="text-align:right;min-width:0;overflow-wrap:anywhere">${v}</b></div>`;
    h+=card('Entrega',fe('Cliente',E(cli))+(dir?fe('Dirección',E(dir)):'')+(o.referencia_entrega?fe('Referencia',E(o.referencia_entrega)):'')+'<div style="margin-top:10px">'+U.contact(U.maps(o.latitud_entrega,o.longitud_entrega,dir,LK(o.ubicacion_entrega)),o.telefono_cliente||'','Hola, te escribimos de Pidemás por tu pedido '+U.ref(o.id)+'.')+'</div>');
    return h;
  }
  function modelo(){
    const o=L().find(x=>String(x.id)===String(abierto));if(!o)return null;
    if(!esNegocio(o))return modeloSvc(o);
    const id=String(o.id),e=etapa(o),n=NEG(o.negocio_id),pa=String(o.pago_acordado||'').toLowerCase();
    const negNom=n.nombre||'Negocio',cli=o.nombre_cliente||'Cliente',mo=moto(o),mn=o.motorizado_nombre||mo.nombre_completo||'El motorizado';
    const yape=String(o.metodo_pago||'').toLowerCase()==='yape';
    const metodo=pa==='yape_negocio'?'Yape del negocio':pa==='solo_delivery'?'Solo delivery':pa==='pagado'?'Todo pagado':yape?'Yape':'Efectivo';
    const cobra=pa==='pagado'?0:pa==='solo_delivery'?Number(o.costo_delivery||0):Number(o.total||0);
    const steps=['Negocio confirma','Asignar motorizado','Recojo en el local','Entrega y cobro','Cierre y pagos'].map((t,i)=>({title:t,state:e===-1?'locked':i<e?'done':i===e?'active':'locked'}));
    const finCerrado=e===4&&!((pa==='yape_negocio'||pa==='pagado')&&!o.delivery_negocio_cobrado_en);
    if(finCerrado)steps[4].state='done';
    const delBox=(pa||st(o)!=='pendiente')&&window.pdPagoDelivery?window.pdPagoDelivery(o,'admin'):'';
    const resumen=`<div class="sum"><div class="lbl">Resumen</div><div class="li"><span>Cliente</span><b>${E(cli)}</b></div><div class="li"><span>Productos</span><b>${M(o.subtotal)}</b></div><div class="li"><span>Delivery</span><b>${M(o.costo_delivery)}</b></div><div class="li t"><span>Total · ${E(yape?'Yape':'Efectivo')}</span><b>${M(o.total)}</b></div></div>`;
    /* 1 */
    {const s=steps[0];s.sum=negNom+' aceptó'+(o.programado_para?' · programado '+fProg(o.programado_para):o.tiempo_preparacion_min?' · listo en '+o.tiempo_preparacion_min+' min':'');
      s.body=U.who(negNom,'Recojo aquí',n.logo_url||n.imagen_url||'')+U.addr(n.direccion,'')+U.contact(U.maps(n.latitud,n.longitud,n.direccion,LK(n.google_maps_url)),n.telefono,'Hola, te escribimos de Pidemás por el pedido '+U.ref(id)+'.')+tarjetasNeg(o,cli)+delBox+
        (st(o)==='pendiente'?U.st('Esperando que el negocio acepte. También puedes aceptarlo tú por el negocio.')+avisoNeg(o,n,negNom,id,cli)+
          (()=>{const OT=opcTiempo(n);if(!tiempoSel[id])tiempoSel[id]=OT.def.n;const PO=opcPago(o,n);if(PO.length===1)pagoSel[id]=PO[0][0];
            return `<div style="border-radius:18px;border:1.5px solid #EBB896;background:#FFFFFF;padding:14px 16px;box-shadow:0 2px 10px rgba(196,65,12,.06);color:#1F1A17;font-size:16px"><div style="font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid #F1E4DA">¿En cuánto estará listo?</div><div class="grid4" style="grid-template-columns:repeat(${OT.ops.length},minmax(0,1fr))">${OT.ops.map(x=>`<button type="button" data-act="tiempo" data-n="${x.n}" class="${!progOn[id]&&x.n===tiempoSel[id]?'on':''}">${E(x.t)}</button>`).join('')}</div>
                <div class="opts" style="margin-top:8px"><button type="button" data-act="prog" class="opt${progOn[id]?' on':''}"><b>Programar entrega</b><span>${progOn[id]&&progVal[id]?E(fProg(progVal[id])):'Elige fecha y hora · avisamos 30 min antes al negocio, a ti y al cliente'}</span></button></div>${progOn[id]?`<input type="datetime-local" data-act="progval" value="${E(progVal[id]||'')}" min="${E(progDef().slice(0,10)+'T00:00')}" style="width:100%;box-sizing:border-box;height:52px;margin-top:8px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:600 16px inherit;background:#fff">`:''}</div>`+
              `<div style="border-radius:18px;border:1.5px solid #EBB896;background:#FFFFFF;padding:14px 16px;box-shadow:0 2px 10px rgba(196,65,12,.06);color:#1F1A17;font-size:16px"><div style="font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid #F1E4DA">¿Cómo cobra el motorizado?</div>${(()=>{const k=pagoSel[id];if(!k)return '';const mt=k==='pagado'?0:k==='solo_delivery'?Number(o.costo_delivery)||0:Number(o.total)||0;const lb=k==='efectivo'?'En efectivo':k==='yape'?'Yape de Pidemás':k==='yape_negocio'?'Yape del negocio · cobra el negocio':k==='solo_delivery'?'Solo el delivery':'No cobra nada';return `<div style="text-align:center;padding:6px 0 ${PO.length>1?'14px':'2px'}"><div style="font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A;margin-bottom:2px">Cobro al cliente</div><div style="font-size:52px;line-height:1.1;font-weight:800;letter-spacing:-.02em;color:#1F1A17">${M(mt)}</div><div style="display:inline-block;margin-top:6px;padding:4px 12px;border-radius:999px;background:#FDEBDF;color:#9A330A;font-size:14px;font-weight:800">${E(lb)}</div></div>`})()}${PO.length>1?`<div class="opts">${PO.map(x=>`<button type="button" data-act="pago" class="opt${x[0]===pagoSel[id]?' on':''}" data-k="${x[0]}"${x[3]?' disabled style="opacity:.5"':''}><b>${E(x[1])}</b><span>${E(x[2])}</span></button>`).join('')}</div>`:''}</div>`+
              U.note('Llama o escribe al negocio para confirmar que puede atenderlo antes de aceptarlo.')})():U.st('El negocio aceptó'+(o.programado_para?' · entrega programada: '+fProg(o.programado_para):o.tiempo_preparacion_min?' · listo en '+o.tiempo_preparacion_min+' min':''),'ok'));}
    /* 2 */
    {const s=steps[1];s.locked='Se muestra cuando el negocio confirme';s.sum='Asignado a '+mn;
      if(e===1){
        const libres=MOTOS().filter(m=>m.activo!==false&&!m.en_descanso).map(m=>({m,d:km(n.latitud,n.longitud,m.latitud,m.longitud)}))
          .sort((a,b)=>(b.m.disponible===true)-(a.m.disponible===true)||((a.d??1e9)-(b.d??1e9))).slice(0,8);
        s.body=`<div><div class="lbl">Motorizados sugeridos (más cerca y libres)</div><div class="opts" data-act="moto">${libres.map(x=>`<button type="button" class="opt${elegido[id]===String(x.m.id)?' on':''}" data-m="${E(x.m.id)}" style="flex-direction:row;align-items:center;gap:12px"><span class="av r" style="flex:0 0 40px;width:40px;height:40px;font-size:16px">${E(U.ini(x.m.nombre_completo))}</span><span style="flex:1;min-width:0;display:flex;flex-direction:column"><b>${E(x.m.nombre_completo||'Motorizado')}</b><span>${x.m.disponible===true?'Libre':'Ocupado'}${x.m.placa?' · '+E(x.m.placa):''}</span></span><b style="font-size:14px;white-space:nowrap">${x.d!=null?x.d.toFixed(1)+' km':''}</b></button>`).join('')||'<div class="note">No hay motorizados activos.</div>'}</div></div>`;
      }else s.body=U.who(mn,'Motorizado asignado'+(o.asignado_en?' · '+U.hora(o.asignado_en):''),mo.foto_url||'',true);}
    /* 3 */
    {const s=steps[2];s.locked='Se muestra al asignar el motorizado';s.sum=mn+' recogió el pedido'+(o.en_camino_en?' · '+U.hora(o.en_camino_en):'');
      const ss=st(o);
      s.body=(ss==='asignado'?U.st('Esperando que '+E(mn)+' acepte el pedido')+U.note('Si no responde, llámalo y acéptalo tú por él.'):o.en_local_en?U.st(E(mn)+' llegó al local · '+U.hora(o.en_local_en),'ok'):U.st(E(mn)+' va camino al local'))+
        (o.listo_para_recojo?U.st('El negocio marcó el pedido listo','ok'):'')+
        (o.codigo_recojo?U.code('Código de recojo',o.codigo_recojo,'El negocio lo compara antes de entregar'):'')+
        U.contact(null,mo.telefono,'')+U.note('Si el motorizado tarda más de 10 min en el local, te avisamos.');}
    /* 4 */
    {const s=steps[3];s.locked='Se muestra cuando recoja el pedido';s.sum=cobra>0?'Cobrado '+M(cobra)+' · '+metodo:'Sin cobro al cliente';
      const qn=pa==='yape_negocio';
      s.body=(o.en_entrega_en?llego(o.en_entrega_en,cli,mn,st(o)==='entregado'):U.st(E(mn)+' va camino donde '+E(cli)))+
        (cobra>0?`<div class="amt"><div class="k">${pa==='solo_delivery'?'Cobro solo del delivery':'Cobro al cliente'}</div><div class="n">${M(cobra)}</div><div class="pill">${E(metodo)}</div></div>`:U.st('El cliente ya pagó: no se cobra nada','ok'))+
        (qn?`<div class="qr" style="cursor:default"><span class="im"${n.yape_qr_url?` style="background-image:url('${E(n.yape_qr_url)}')"`:''}>${n.yape_qr_url?'':'QR'}</span><span class="t"><span class="k">Yape del negocio</span><span class="a">${E(n.yape_titular||negNom)}</span><span class="b2">${E(n.yape_numero||'')}</span></span></div>`+
          (o.yape_negocio_estado==='esperando'?U.st('Esperando que el negocio confirme el Yape'):o.yape_negocio_estado==='llego'?U.st('El negocio confirmó el Yape','ok'):o.yape_negocio_estado==='no_llego'?U.st('Al negocio no le llegó el Yape','mal'):''):'')+
        (o.pago_confirmado===true&&cobra>0?U.st('El motorizado confirmó el cobro','ok'):'')+
        U.who(cli,'Cliente · entrega aquí','',true)+U.addr(o.direccion_entrega,o.referencia_entrega)+U.contact(U.maps(o.latitud_entrega,o.longitud_entrega,o.direccion_entrega,LK(o.ubicacion_entrega)),o.telefono_cliente,'');}
    /* Recordatorio de pago del delivery al negocio por WhatsApp */
    const recordarNeg=()=>{const tel=String(n.telefono||n.celular||'').replace(/\D/g,'');if(!tel)return U.note('El negocio no tiene teléfono registrado para recordarle el pago.');const y=yapeCfgP();
      const txt=['Hola, '+(negNom||'')+' 👋','Te escribimos de *pidemas.pe*.','Tienes pendiente el pago del delivery del pedido *'+U.ref(id)+'*'+(o.entregado_en?' (entregado a las '+U.hora(o.entregado_en)+')':'')+':','*Total: '+M(o.costo_delivery)+'*','',
        'Puedes pagar por Yape a Pidemás:','📱 '+y.numero+(y.titular?' · '+y.titular:''),'','Cuando pagues, envíanos la captura por aquí. ¡Gracias!'].join('\n');
      return `<a class="b g" style="display:flex;width:100%;box-sizing:border-box;justify-content:center" href="https://wa.me/${tel.length===9?'51'+tel:tel}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Recordar el pago al negocio por WhatsApp</a>`};
    /* 5 */
    {const s=steps[4];s.locked='Se muestra cuando el pedido se entregue';
      const sub=Number(o.subtotal)||0,del=Number(o.costo_delivery)||0;
      let cuentas,sum;
      if(pa==='yape_negocio'||pa==='pagado'){cuentas=[[negNom+' le debe a Pidemás (delivery)',M(del)],['Pidemás le debe al negocio',M(0)]];sum=o.delivery_negocio_cobrado_en?'Delivery cobrado al negocio · '+M(del):'Cobrar '+M(del)+' de delivery al negocio'}
      else if(pa==='solo_delivery'){cuentas=[['Pidemás le debe al negocio',M(0)],[negNom+' le debe a Pidemás',M(0)]];sum='Sin cuentas pendientes'}
      else{cuentas=[['Pidemás le debe al negocio (productos)',M(sub)],[negNom+' le debe a Pidemás',M(0)]];sum=o.negocio_pagado_en?'Negocio pagado · '+M(sub):'Pagar '+M(sub)+' al negocio'}
      s.sum=sum;
      s.body=(o.entrega_verificada?U.st('Entrega verificada · '+(o.entrega_verificada==='foto'?'con foto':o.entrega_verificada==='whatsapp'?'foto por WhatsApp':'código del cliente'),'ok'):'')+
        `<div class="box"><div class="k">Cuentas</div>${cuentas.map(c=>`<div class="li"><span>${E(c[0])}</span><b>${c[1]}</b></div>`).join('')}</div>`+((pa==='yape_negocio'||pa==='pagado')?(window.pdPagoDelivery?window.pdPagoDelivery(o,'admin','estado'):'')+(o.delivery_negocio_cobrado_en?'':U.note('Marca cuando te pague el delivery; el negocio lo ve en «Mis pagos».')+recordarNeg())
          :pa==='solo_delivery'?U.note('El negocio cobró los productos y el motorizado cobró el delivery.')
          :U.note(o.negocio_pagado_en?'Ya le pagaste al negocio.':'Está en «Por pagar a negocios».'));}

    const m={kicker:'Admin · Pedido '+U.ref(id),steps,err:error,acts:{}};
    if(e===-1){m.title='Pedido cancelado';m.chip='Cancelado';m.chipCls='mal';m.fin={mal:true,title:'Pedido cancelado',text:(o.cancelado_por?'Lo canceló '+o.cancelado_por+'. ':'')+(o.motivo_cancelacion||'')};return m}
    const titles=['Esperando al negocio','Asigna un motorizado',st(o)==='asignado'?'Esperando al motorizado':'Recojo en curso','Entrega y cobro','Cierra el pedido'];
    m.title=finCerrado?'Pedido cerrado':titles[e];m.chip=finCerrado?'Listo':'Paso '+(e+1)+' de 5';if(finCerrado)m.chipCls='ok';
    if(finCerrado)m.fin={title:'Pedido cerrado',text:'Entregado'+(o.entregado_en?' a las '+U.hora(o.entregado_en):'')+'.',lines:[E(steps[3].sum),E(steps[4].sum)]};
    if(e===0)m.cta={label:'Aceptar por el negocio',off:!pagoSel[id],hint:pagoSel[id]?'':'Elige cómo cobra el motorizado',busy:'Aceptando…',run:()=>aceptarPorNegocio(o,n)};
    else if(e===1){const mm=MOTOS().find(x=>String(x.id)===elegido[id]);const falta=String(o.pago_acordado||'').toLowerCase()==='pagado'&&String(o.delivery_pago_negocio||'')!=='efectivo_moto'&&!o.delivery_captura_en&&!o.delivery_negocio_cobrado_en;m.cta={label:mm?'Asignar a '+String(mm.nombre_completo||'').split(' ')[0]:'Asignar',off:!mm||falta,hint:falta?'El negocio debe pagar el delivery y avisar que ya yapeó para poder asignar':mm?'':'Elige un motorizado de la lista',busy:'Asignando…',run:()=>asignar(id)}}
    else if(e===4&&!finCerrado)m.cta={label:'Delivery cobrado al negocio',green:true,busy:'Guardando…',run:()=>deliveryCobrado(o)};
    else if(e===2&&st(o)==='asignado'){m.cta={label:'Aceptar por el motorizado',busy:'Aceptando…',run:()=>aceptarPorMoto(o)};m.alt=[{label:'Cambiar motorizado',run:async()=>{try{await (window.assignOrder||assignOrder)(id,null)}catch(x){error=String(x?.message||x)}}}]}
    m.acts={moto:(box,ev)=>{const b=ev.target.closest('[data-m]');if(!b)return;elegido[id]=b.dataset.m;PdPasos.render()},
      tiempo:b=>{tiempoSel[id]=Number(b.dataset.n);progOn[id]=false;PdPasos.render()},
      prog:b=>{progOn[id]=!progOn[id];if(progOn[id]&&!progVal[id])progVal[id]=progDef();PdPasos.render()},
      progval:b=>{progVal[id]=b.value},
      pago:b=>{if(b.disabled)return;pagoSel[id]=b.dataset.k;PdPasos.render()},
      vercap:async b=>{const ru=o.delivery_captura_url;if(!ru||b.disabled)return;b.disabled=true;
        try{const rr=await D().storage.from('pagos-negocios').createSignedUrl(ru,3600),u=rr.data&&rr.data.signedUrl;
          if(!u){error='No se pudo abrir la captura. Revisa tu internet.';PdPasos.render();return}
          if(window.pdVerDoc&&!/\.pdf$/i.test(ru))window.pdVerDoc({titulo:'Pago del delivery · '+M(o.costo_delivery),html:`<img src="${E(u)}" alt="Captura del pago" style="width:100%;height:auto;display:block">`});else window.open(u,'_blank','noopener')}
        catch(x){error='No se pudo abrir la captura: '+(x.message||x);PdPasos.render()}finally{b.disabled=false}}};
    verPasos(steps);
    if(!finCerrado&&(e===2||e===3))ponerMapa(m,steps,e,o,e===2?'recojo':'entrega',[n.latitud,n.longitud,n.google_maps_url],[o.latitud_entrega,o.longitud_entrega],mn,{recPin:String(negNom).slice(0,18),recTx:'del local',recQuien:'El negocio'});
    avanzarMoto(o,m,'neg');
    return m;
  }
  function abrir(id){
    const ir=()=>{abierto=String(id);error='';PdPasos.open(modelo,{onClose:()=>{abierto=null}})};
    if(L().some(x=>String(x.id)===String(id)))return ir();
    /* el pedido aún no está en la lista cargada (recién creado o lista sin actualizar): se trae y se abre */
    Promise.resolve().then(()=>D().from('pedidos').select('*').eq('id',id).maybeSingle()).then(r=>{
      const p=r&&r.data;if(p&&!L().some(x=>String(x.id)===String(p.id))){try{L().unshift(p)}catch(_){}}
      ir()}).catch(()=>ir());
  }
  window.pdAbrirPasosAdmin=abrir;
  /* Tocar la tarjeta de un pedido de negocio abre esta vista (los demás servicios siguen igual) */
  window.addEventListener('click',ev=>{
    const card=ev.target.closest&&ev.target.closest('#orderList .adminOrderCard[data-order-id]');if(!card)return;
    /* abre con un toque en la tarjeta o en su botón principal; los demás botones (Seguimiento, Ver más…) siguen igual */
    const btn=ev.target.closest('button,a,input,select,textarea,label,summary');
    if(btn&&!btn.matches('.pdList,.pdbTog,[data-acc="tog"]'))return;
    if(card.classList.contains('is-expanded'))return;
    const o=L().find(x=>String(x.id)===String(card.dataset.orderId));if(!o)return;
    ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();abrir(o.id);
  },true);
})();

