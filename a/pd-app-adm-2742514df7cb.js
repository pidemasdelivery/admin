window.__BKU=`
/* Botón atrás único en todo pidemas.pe: solo la flecha, sin cuadro */
button[aria-label^="Volver"]:not(#_a):not(#_b),a[aria-label^="Volver"]:not(#_a):not(#_b),button[aria-label="Atrás"]:not(#_a):not(#_b),a[aria-label="Atrás"]:not(#_a):not(#_b){border:0!important;background:transparent!important;box-shadow:none!important;width:32px!important;min-width:32px!important;max-width:32px!important;height:44px!important;flex:0 0 32px!important;padding:0!important;display:inline-flex!important;align-items:center!important;justify-content:flex-start!important;border-radius:0!important;color:#1F1A17!important}
button[aria-label^="Volver"]:not(#_a):not(#_b) svg,a[aria-label^="Volver"]:not(#_a):not(#_b) svg,button[aria-label="Atrás"]:not(#_a):not(#_b) svg,a[aria-label="Atrás"]:not(#_a):not(#_b) svg{width:26px!important;height:26px!important;stroke-width:2.4!important}
`;

/* ===== Pidemás · Administrador · app nueva =====
   Marco aislado (Shadow DOM) con el diseño del pedido por pasos: menú inferior nuevo, Inicio con los
   pedidos y Menú rehechos. Las demás secciones de siempre se muestran como página completa (sin velo,
   con flecha para volver y el menú inferior a la vista), usando su misma lógica. */
(function(){
  /* Con cuánto paga (efectivo): el mismo diseño que la tienda en todos los paneles */
  const MP_CSS='<style>.pdMp{display:flex;flex-direction:column;gap:6px}.pdMp>label{font-size:14px;font-weight:700;color:#1F1A17;margin:0;text-transform:none;letter-spacing:0}.pdMp>input{width:100%;height:54px;border-radius:14px;border:1.5px solid #F1E4DA;background:#FFFFFF;padding:0 16px;font:600 16px PdInter,Inter,system-ui,sans-serif;color:#1F1A17;outline:none;box-sizing:border-box;-webkit-appearance:none;appearance:none;margin:0;text-align:left}.pdMp>input:focus{border-color:#C4410C}.pdMpV{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;padding:12px 14px;border-radius:12px;background:#E9F6EE;color:#15803D;font-weight:700;font-size:15px}.pdMpV b{font-size:17px;font-weight:800;color:#15803D;white-space:nowrap}.pdMpV.bad{background:#FDE8E8;color:#B42318}.pdMpV.bad b{color:#B42318}</style>';
  const mpNum=v=>Number(String(v??'').replace(',','.').replace(/[^\d.]/g,''))||0;
  const mpVuelto=(v,tot)=>{const m=mpNum(v),t=Number(tot)||0,S=x=>'S/ '+(Math.round(x*100)/100).toFixed(2);if(!m||!t)return '';const d=Math.round((m-t)*100)/100;
    return d<0?`<div class="pdMpV bad"><span>Le faltan</span><b>${S(-d)}</b></div>`:d>0?`<div class="pdMpV"><span>Su vuelto</span><b>${S(d)}</b></div>`:`<div class="pdMpV"><span>Paga exacto</span><b>Sin vuelto</b></div>`};
  const mpCampo=(act,val,ph,attr)=>`${MP_CSS}<div class="pdMp"><label>¿Con cuánto paga? (para el vuelto)</label><input inputmode="decimal" autocomplete="off" ${attr||`data-act="${act}"`} value="${String(val??'').replace(/"/g,'&quot;')}" placeholder="${ph||'Ej. 100'}"></div>`;
  /* Foto con cámara: la imagen se cambia solo tocando la cámara al pie de ella (no hay botón de quitar) */
  const FC_CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  const FC_CSS='<style>.pdFc{position:relative;display:block;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:18px;border:1px solid #F1E4DA;background:#FDEBDD center/cover no-repeat;margin:0 0 6px}.pdFc.ct{background-color:#FFFFFF;background-size:contain;background-origin:content-box;padding:12px}.pdFc.cen{margin-left:auto;margin-right:auto}.pdFc .fcV{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px 54px 10px 10px;text-align:center;color:#6B5E55;font-size:14px;font-weight:600;line-height:1.3}.pdFc.sm .fcV{padding:6px;font-size:12px}.pdFc .fcB{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border-radius:inherit;background:rgba(255,249,245,.85);color:#9A330A;font-size:14px;font-weight:800}.pdFc .fcCam{position:absolute;right:10px;bottom:10px;width:46px;height:46px;border-radius:50%;background:#C4410C;color:#FFFFFF;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(196,65,12,.32);display:flex;align-items:center;justify-content:center;box-sizing:border-box}.pdFc .fcCam svg{width:21px;height:21px;display:block}.pdFc.sm .fcCam{right:-10px;bottom:-10px;width:38px;height:38px}.pdFc.sm .fcCam svg{width:17px;height:17px}.pdFc.in .fcV{padding:6px 6px 36px;font-size:13px}.pdFc.in .fcCam{right:6px;bottom:6px;width:34px;height:34px;border-width:2px}.pdFc.in .fcCam svg{width:16px;height:16px}.pdFc:active{opacity:.92}.pdFc input[type=file]{display:none!important}.fcAy{display:block;font-size:13px;color:#6B5E55;margin:2px 2px 4px}</style>';
  /* fc(imagen,{ph:texto sin imagen,inp:'<input type=file…>',r:'16/9',ct:contener,w:ancho px,sm:chica,busy,cen}) */
  const fc=(u,o)=>{o=o||{};const st=(u?`background-image:url('${String(u).replace(/'/g,'%27').replace(/"/g,'&quot;')}');`:'')+(o.r?`aspect-ratio:${o.r};`:'')+(o.w?`width:${o.w}px;flex:0 0 ${o.w}px;`:'')+(o.h?`min-height:${o.h}px;`:'');
    return `<label class="pdFc${o.ct?' ct':''}${o.sm?' sm':''}${o.cen?' cen':''}${o.in?' in':''}" aria-label="${o.al||(u?'Cambiar imagen':'Subir imagen')}" style="${st}">${u?'':`<span class="fcV">${o.ph||'Sin imagen'}</span>`}${o.busy?`<span class="fcB">${o.busy===true?'Subiendo…':o.busy}</span>`:''}<span class="fcCam">${FC_CAM}</span>${o.inp||''}</label>`};
  if(window.__pdAppAdm||!window.PdPasos)return;window.__pdAppAdm=1;
  const U=PdPasos.util,E=U.E,M=U.money;
  const $=id=>document.getElementById(id);
  const L=()=>{try{return Array.isArray(allOrders)?allOrders:[]}catch(e){return window.allOrders||[]}};
  const NEG=id=>{try{const m=window.adminRestaurantsById;return (m&&m.get&&(m.get(String(id))||m.get(id)))||{}}catch(e){return {}}};
  const MOTOS=()=>{try{return Array.isArray(allMotos)?allMotos:[]}catch(e){return []}};
  const est=o=>String(o?.estado||'').toLowerCase().trim();
  const T=v=>v?new Date(v).getTime()||0:0;
  const ref=U.ref,hora=U.hora;
  const diaLima=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:'America/Lima'});
  const fecha=t=>{if(!t)return '';const d=new Date(t);return diaLima(d)===diaLima(Date.now())?'Hoy '+hora(d):d.toLocaleDateString('es-PE',{day:'2-digit',month:'short',timeZone:'America/Lima'}).replace('.','')+' · '+hora(d)};
  const svc=o=>{const t=String(o?.tipo_servicio||'').toLowerCase();return t.includes('encomienda')?'Encomienda':t.includes('compra')?'Compra':t.includes('recojo')?'Recojo y entrega':''};
  const S=d=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
  const IC={
    home:S('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),cash:S('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>'),
    wallet:S('<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4z"/><path d="M4 7V5h12"/><path d="M16 13.5h.01"/>'),group:S('<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 3 6"/>'),
    menu:S('<path d="M4 7h16M4 12h16M4 17h16"/>'),bell:S('<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
    chev:S('<path d="M9 6l6 6-6 6"/>'),back:S('<path d="M15 18l-6-6 6-6"/>'),refresh:S('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
    user:S('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),box:S('<path d="M4 7h16v13H4z"/><path d="M4 7l2-3h12l2 3"/><path d="M9 11h6"/>'),
    store:S('<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9"/><path d="M5 11v9h14v-9"/>'),
    swap:S('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),moto:S('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l-3-7h4l2 7M12 10L10 6H7"/>'),
    shield:S('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),list:S('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>'),
    tag:S('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>'),search:S('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
    check:S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),trash:S('<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>'),logout:S('<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>'),
    plus:S('<path d="M12 5v14M5 12h14"/>'),pin:S('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),x:S('<path d="M6 6l12 12M18 6L6 18"/>')
  };
  Object.assign(IC,{clock:S('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'),chart:S('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'),star:S('<path d="m12 4 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z"/>'),alert:S('<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17v.5"/>'),send:S('<path d="M4 12 20 4l-6 16-3-7z"/>'),phone:S('<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M10 17h4"/>'),grid:S('<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>')});
  /* Menú inferior: 5 pestañas. Cada opción: [clave, nombre, ícono]. Clave «t:» = pantalla nueva, «a:» = acción, otra = opción de siempre */
  const HUBS={
    'inicio':{t:'Pedidos',ic:'nvPed'},
    'h:moto':{t:'Motorizados',ic:'nvMoto',k:'Motorizados',sec:[
      ['Motorizados',[['motorizados / gps','Motorizados y GPS','pin'],['perfil del motorizado','Editar perfil','list'],['crear motorizado','Crear motorizado','plus'],['suspender / reactivar cuentas','Suspender o reactivar','shield'],['alertas a motorizados','Alertas a motorizados','alert'],['postulantes motorizados','Postulantes a motorizado','user']]],
      ['Caja y sueldos',[['t:caja','Caja','cash'],['t:sueldo','Sueldos','wallet']]],
      ['Documentos',[['contratos','Contratos','list']]]]},
    'h:neg':{t:'Negocios',ic:'nvNeg',k:'Negocios',sec:[
      ['Negocios',[['configurar negocios','Configurar negocios','store'],['crear negocio','Crear negocio','plus'],['solicitudes de afiliación','Solicitudes de afiliación','tag'],['avisos a negocios','Avisos a negocios','send'],['negocios en línea','Negocios en línea','store'],['pagina elixir','Página de Élixir','store']]],
      ['Cobros y pagos',[['por cobrar a negocios','Por cobrar a negocios','cash'],['por pagar a negocios','Por pagar a negocios','wallet']]]]},
    'h:mas':{t:'Más',ic:'nvMas',k:'Más',sec:[
      ['Pedidos',[['pedido desde whatsapp','Pedido desde WhatsApp (IA)','send'],['yapes recibidos','Yapes recibidos','cash'],['asignación automática','Asignación automática','swap']]],
      ['Servicios',[['recojo y entrega','Recojo y entrega','swap'],['empresas','Entregas empresariales','box'],['clientes frecuentes','Clientes frecuentes','star'],['compra','Compra','cash'],['encomienda','Encomienda','box'],['cotizar delivery','Cotizar delivery','tag'],['cotizaciones','Cotizaciones','list'],['tarifas','Tarifas','tag'],['agencias','Agencias','pin'],['lugares de compra','Lugares de compra','store']]],
      ['Clientes',[['t:clientes','Clientes','group'],['en línea','En línea y hoy','group'],['registros','Registros de cuentas','user'],['libro de reclamaciones','Libro de reclamaciones','list'],['lista negra','Lista negra','x']]],
      ['Contabilidad',[['crear contadora','Crear contadora','plus'],['contabilidad','Contabilidad y contadora','list'],['facturas','Facturas para la contadora','list']]],
      ['Configuración',[['horario','Horario de Pidemás','clock'],['whatsapp con ia','WhatsApp con IA','send'],['qr yape','QR Yape','phone'],['pasarela culqi','Pasarela Culqi (Yape en línea)','cash'],['códigos de descuento','Códigos de descuento','tag']]],
      ['Mi cuenta',[['a:perfil','Mi perfil','user']]]]}
  };
  /* Íconos del menú inferior (elegidos por el administrador) */
  Object.assign(IC,{nvPed:S('<path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-3-2-2 2-2-2-2 2-2-2-3 2"/><path d="M9 7h6M9 11h6M13 15h2"/>'),
    nvMoto:S('<circle cx="12" cy="7" r="4"/><path d="M6 21v-2a4 4 0 0 1 4-4h2.5"/><path d="M21.12 20.12a3 3 0 1 0-4.24 0c.42.42 1.12 1.05 2.12 1.88 1.05-.89 1.76-1.52 2.12-1.88z"/><path d="M19 18v.01"/>'),
    nvNeg:S('<path d="M19 3v12h-5c-.02-3.68.18-7.41 5-12zM19 15v6h-1v-3M8 4v17M5 4v3a3 3 0 0 0 6 0V4"/>'),
    nvMas:S('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/><path d="M14 7h6M17 4v6"/>')});
  /* Menú inferior: Pedidos · Motorizados · Negocios · Más */
  const NAVK=['inicio','h:moto','h:neg','h:mas'];
  /* Opciones que ahora viven dentro de Caja y de Sueldos */
  const SUBK={'t:caja':[['por cobrar pidemas','Por cobrar (Pidemás)','wallet'],['yape por confirmar','Cobros pendientes y Yape','phone'],['ingreso manual de caja','Ingreso manual','plus'],['salida manual de caja','Salida manual','x'],['alerta de caja alta','Alerta de caja alta','alert']],
    't:sueldo':[['planilla de sueldos','Planilla de sueldos','list'],['pagos de sueldo','Comprobantes de pago','cash'],['boletas de pago','Boletas de pago','wallet'],['ganancia por motorizado','Ganancia por motorizado','cash']]};
  const subBd=k=>(SUBK[k]||[]).reduce((a,x)=>a+bdOf(x[0]),0);
  const subLinks=(k,g)=>`<section class="hs"><div class="lbl" style="margin:0 0 6px 4px">${E(g)}</div><div class="hl">${(SUBK[k]||[]).map(([it,n,ic])=>{const b=bdOf(it),dd=deudaDe(it);return `<button type="button" class="hi" data-it="${E(it)}" data-gk="Motorizados"><span class="ic">${IC[ic]||IC.list}</span><span class="tx">${E(n)}${dd?`<small style="display:block;font-size:13.5px;font-weight:800;color:#B45309;margin-top:2px">${E(dd)}</small>`:''}</span>${b?`<span class="bd">${b}</span>`:''}${IC.chev}</button>`}).join('')}</div></section>`;
  const HUBDE={caja:'h:moto',sueldo:'h:moto',clientes:'h:mas',menu:'h:mas'};
  const bdOf=k=>{const b=document.querySelector(`#pdMenu .m3It[data-txt="${CSS.escape(k)}"]`);return b?Number(((b.querySelector('.pdCtlBdg,.bdg')||{}).textContent||'').trim())||0:0};
  const hubBd=h=>h==='inicio'?L().filter(CH[1][2]).length:(HUBS[h].sec||[]).reduce((s,[,its])=>s+its.reduce((a,x)=>a+(SUBK[x[0]]?subBd(x[0]):/^[ta]:/.test(x[0])?0:bdOf(x[0])),0),0);
  const GIC={'Negocios':IC.store,'Servicios':IC.swap,'Motorizados':IC.moto,'Control de caja y sueldos':IC.cash,'Control de pedidos':IC.shield,'Clientes':IC.group,'Más':IC.tag};
  /* ===== Tarjetas de pedido (diseño C): en curso grandes con avance y motorizado; terminados en filas ===== */
  const C_SV={'Compra':['#E1F1E6','#1F6F43','<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'],'Recojo y entrega':['#FDEBDF','#C4410C','<path d="M4 8h14l-4-4"/><path d="M20 16H6l4 4"/>'],'Encomienda':['#E2ECF8','#1D4F91','<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>'],'Negocio':['#F1E8FA','#6D3FA0','<path d="M3 10l1.5-5h15L21 10"/><path d="M4 10v10h16V10"/><path d="M9 20v-6h6v6"/>']};
  const cSvg=(d,s)=>`<svg viewBox="0 0 24 24" width="${s||14}" height="${s||14}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const cTel=t=>{const d=String(t||'').replace(/\D/g,'');return d?(d.length===9?'51'+d:d):''};
  const C_CSS=`
.oC{display:flex;flex-direction:column;gap:12px;width:100%;box-sizing:border-box;text-align:left;color:#1F1A17;background:#FFFFFF;border:1px solid #F1E4DA;border-radius:22px;padding:16px;cursor:pointer;box-shadow:0 8px 22px rgba(31,26,23,.06)}
.oC.a{border:1.5px solid #C4410C}.oC.cNw{border:2px solid #C4410C;animation:cLate 1.6s ease-out infinite}
@keyframes cLate{0%{box-shadow:0 0 0 0 rgba(196,65,12,.45),0 8px 22px rgba(31,26,23,.06)}100%{box-shadow:0 0 0 12px rgba(196,65,12,0),0 8px 22px rgba(31,26,23,.06)}}
@media (prefers-reduced-motion:reduce){.oC.cNw{animation:none;box-shadow:0 0 0 4px rgba(196,65,12,.25)}}.oC.sl2{border:1.5px solid #C4410C;background:#FFF4EC}
.oC .cTp{display:flex;align-items:center;gap:8px;min-width:0}
.oC .cCh{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px;border-radius:999px;font-size:13px;font-weight:800;white-space:nowrap;min-width:0;overflow:hidden;flex:0 1 auto}.oC .cCh span{overflow:hidden;text-overflow:ellipsis}.oC .cCh svg{flex:0 0 auto}
.oC .cCod{font-size:12.5px;font-weight:800;color:#6B5E55;letter-spacing:.02em;margin-bottom:2px}
.oC .cPr{margin-left:auto;font-size:20px;font-weight:800;letter-spacing:-.01em;white-space:nowrap;flex:0 0 auto}
.oC .cNm{font-size:18px;font-weight:800;letter-spacing:-.01em;line-height:1.25;overflow-wrap:anywhere}
.oC .cDr{font-size:14px;color:#6B5E55;margin-top:2px;line-height:1.35;overflow-wrap:anywhere}
.oC .cStp{display:grid;gap:6px}
.oC .cStp>span{display:flex;flex-direction:column;gap:6px;min-width:0}
.oC .cStp i{height:5px;border-radius:3px;background:#EFE5DD}
.oC .cStp small{font-size:11px;font-weight:700;color:#8A7B71;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oC .cStp .d i{background:#15803D}.oC .cStp .d small{color:#0F5E2E}
.oC .cStp .a i{background:#C4410C}.oC .cStp .a small{color:#9A330A}
.oC .cFt{display:flex;align-items:center;gap:10px;padding-top:12px;border-top:1px solid #F4EBE4}
.oC .cMo{flex:0 0 36px;width:36px;height:36px;border-radius:18px;background:#F6EFE9;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#6B5E55}
.oC .cMt{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}.oC .cMt b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.oC .cMt span{font-size:12px;color:#6B5E55}
.oC .cIk{flex:0 0 44px;width:44px;height:44px;border-radius:14px;border:1px solid #F1E4DA;background:#FFFFFF;display:flex;align-items:center;justify-content:center;color:#1F1A17;text-decoration:none}
.oC .cIk.g{background:#15803D;border-color:#15803D;color:#FFFFFF}
.oC .sel{flex:0 0 26px}
.oC .cAv{display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:12px;background:#FDEBDF;color:#9A330A;font-size:14px;font-weight:800;line-height:1.25;white-space:nowrap}.cAv svg{flex:none}.oC .cAv i{display:none}.oC .cAv em{margin-left:auto;font-style:normal;font-weight:700;white-space:nowrap}
.oR{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:12px 14px;background:#FFFFFF;border:1px solid #F1E4DA;border-radius:16px;text-align:left;font:inherit;color:#1F1A17;min-height:62px;cursor:pointer}
.oR.sl2{border:1.5px solid #C4410C;background:#FFF4EC}
.oR .cOk{flex:0 0 32px;width:32px;height:32px;border-radius:16px;background:#E9F6EE;color:#15803D;display:flex;align-items:center;justify-content:center}
.oR .cOk.no{background:#FDE8E8;color:#B42318}
.oR .cMd{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}.oR .cMd b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.oR .cMd span{font-size:13px;color:#6B5E55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oR .cMd i{font-style:normal;font-size:12.5px;font-weight:800;color:#6B5E55;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oR em{font-style:normal;font-weight:800;font-size:15px;white-space:nowrap}
.oSec{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px;font-weight:700;color:#6B5E55;margin:8px 4px 0}.oSec span:first-child{color:#1F1A17;font-weight:800}.oSec span:first-child::first-letter{text-transform:uppercase}
`;
  /* d: {id,ref,sv,neg,precio,cliente,dir,hace,fase:{n,k,txt},pasos:[5 textos],moto:{nombre,tel,rol},sel:html,arriba:html,abajo:html,act:bool,attr} */
  function cGrande(d){
    const c=C_SV[d.sv]||C_SV['Negocio'];
    const bars=(d.pasos||[]).map((t,i)=>{const k=i+1,n=d.fase.n;const cl=n===0?'':(k<n||n>=d.pasos.length)?'d':k===n?'a':'';return `<span class="${cl}"><i></i><small>${E(t)}</small></span>`}).join('');
    const m=d.moto||null,mt=m&&cTel(m.tel);
    return `<div class="oC${d.act?' a':''}${d.nuevo?' cNw':''}${d.marcado?' sl2':''}" ${d.attr||''} role="button" tabindex="0">${d.arriba||''}
      <div class="cTp">${d.sel||''}<span class="cCh" style="background:${c[0]};color:${c[1]}">${cSvg(c[2])}<span>${E(d.neg||d.sv)}</span></span><span class="cPr">${E(d.precio)}</span></div>
      <div><div class="cCod">${E(d.ref)}${d.hace?' · '+E(d.hace):''}</div><div class="cNm">${E(d.cliente||'Cliente')}</div>${d.dir?`<div class="cDr">${E(d.dir)}</div>`:''}</div>
      ${d.pasos&&d.fase.n?`<div class="cStp" style="grid-template-columns:repeat(${d.pasos.length},minmax(0,1fr))" aria-label="Avance: ${E(d.fase.txt||'')}">${bars}</div>`:''}
      ${m&&m.nombre?`<div class="cFt"><span class="cMo">${E(String(m.nombre).trim().charAt(0).toUpperCase())}</span><span class="cMt"><b>${E(m.nombre)}</b><span>${E(m.rol||'Motorizado')}</span></span>${mt?`<a class="cIk" data-lnk href="tel:+${mt}" aria-label="Llamar a ${E(m.nombre)}">${cSvg('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',20)}</a><a class="cIk g" data-lnk href="https://wa.me/${mt}" target="_blank" rel="noopener" aria-label="WhatsApp a ${E(m.nombre)}">${cSvg('<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/>',20)}</a>`:''}</div>`:''}${d.abajo||''}</div>`;
  }
  function cFila(d){
    const no=d.fase.k==='no';
    if(d.cobrar)return `<button type="button" class="oR${d.marcado?' sl2':''}" ${d.attr||''} style="border:1.5px solid #F5C451;background:#FFFBEA">${d.sel||`<span class="cOk" style="background:#FEF3C7;color:#B45309">${cSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',16)}</span>`}<span class="cMd"><i>${E([d.ref,d.cuando].filter(Boolean).join(' · '))}</i><b>${E(d.cliente||'Cliente')}</b><span>${E([d.neg||d.sv,d.moto&&d.moto.nombre?String(d.moto.nombre).split(' ')[0]:''].filter(Boolean).join(' · '))}</span></span><em style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;color:#B45309">${E(d.precio)}<span style="font-style:normal;font-size:11.5px;font-weight:800;color:#B45309;background:#FEF3C7;border-radius:999px;padding:2px 8px;white-space:nowrap">Por cobrar</span>${d.pago?`<small style="font-style:normal;font-size:12.5px;font-weight:600;color:#6B5E55;white-space:nowrap">${E(d.pago)}</small>`:''}</em></button>`;
    return `<button type="button" class="oR${d.marcado?' sl2':''}" ${d.attr||''}>${d.sel||`<span class="cOk${no?' no':''}">${no?cSvg('<path d="M6 6l12 12M18 6L6 18"/>',16):cSvg('<path d="M5 12l5 5L19 7"/>',16)}</span>`}<span class="cMd"><i>${E([d.ref,d.cuando].filter(Boolean).join(' · '))}</i><b>${E(d.cliente||'Cliente')}</b><span>${E([d.neg||d.sv,d.moto&&d.moto.nombre?String(d.moto.nombre).split(' ')[0]:''].filter(Boolean).join(' · '))}</span></span><em style="display:flex;flex-direction:column;align-items:flex-end;gap:3px">${E(d.precio)}${d.pago?`<small style="font-style:normal;font-size:12.5px;font-weight:600;color:#6B5E55;white-space:nowrap">${E(d.pago)}</small>`:''}</em></button>`;
  }
  const cPasos=(sv,neg)=>['Recibido','Asignado',sv==='Compra'?'Compra':neg?'En el local':'Recojo','En camino','Entregado'];
  const ESTILO=PdPasos.css+C_CSS+`
.nsq{counter-reset:nsq}.nsq .bk{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#C4410C;background:#FFF4EC;border:1px solid #F6D9C6;border-radius:999px;padding:5px 11px;align-self:flex-start}.blq{border:1.5px solid #EBDDD2!important;gap:12px!important}.blq.on{border:2px solid #C4410C!important;box-shadow:0 6px 18px rgba(196,65,12,.08)}.blq .bh{display:flex;flex-direction:column;gap:10px;background:none;border:0;padding:0;margin:0;text-align:left;font:inherit;color:#1F1A17;cursor:pointer;width:100%}.blq .bt{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#6B5E55}.blq .bx{letter-spacing:0;text-transform:none;font-size:13px;color:#C4410C}.bn{display:flex;align-items:center;gap:10px}.bn b{font-size:16px;color:#1F1A17}.bnum{width:28px;height:28px;border-radius:50%;background:#FDEBDF;color:#9A330A;font-size:13px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex:none}.bres{display:flex;flex-direction:column;gap:8px;cursor:pointer}.li{display:flex;justify-content:space-between;gap:12px;font-size:14px}.li span{color:#6B5E55}.li b{color:#1F1A17;text-align:right;font-weight:700}.pqm{border:1px solid #F1E4DA;border-radius:14px;padding:10px 12px;background:#FFFDFB;display:flex;flex-direction:column;gap:6px}.pqm .bnum{width:24px;height:24px;font-size:12px}.secb{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#6B5E55;margin:6px 4px -2px}.aq .fld>label{font-size:16px}.pqc{font:inherit;color:#1F1A17;text-align:left;cursor:pointer;width:100%}.bt2{display:flex;justify-content:space-between;align-items:center}.pqh{display:flex;justify-content:space-between;align-items:center;background:none;border:0;padding:0;font:inherit;color:#1F1A17;cursor:pointer;width:100%;text-align:left}.pq .bx,.pqc .bx{font-size:13px;font-weight:800;color:#C4410C}.pq{border:2px solid #E8A27F!important}.gw{background:transparent!important;border:0!important;padding:0!important;gap:12px!important;box-shadow:none!important}.gs{display:flex;flex-direction:column;gap:12px;background:#FFFFFF;border:1.5px solid #EBDDD2;border-radius:18px;padding:14px}.blq .gs,.pq .gs{background:#FFFDFB;border:1px solid #F1E4DA;border-radius:16px;padding:12px}.gsh{display:flex;align-items:center;gap:10px}.gsh b{font-size:16px;font-weight:800;color:#1F1A17}.gsi{width:34px;height:34px;border-radius:11px;background:#FFF4EC;color:#C4410C;display:inline-flex;align-items:center;justify-content:center;flex:none}.gsi svg{width:18px;height:18px}.nsq .pq{counter-reset:nsq;display:flex;flex-direction:column;gap:12px;padding:14px;border:1px solid #F1E4DA;border-radius:18px;background:#FFFCFA}.addb,.nsq .addb{height:50px;border-radius:14px;border:1.5px dashed #E2A07E!important;background:#FFFFFF!important;color:#C4410C!important;font-weight:800}.nsq:not(:has(.pzh)) .fld>label:not(.b){display:flex;align-items:center;gap:8px}

:host{z-index:2147482000}
.app{animation:none}
.hd{background:#FFFFFF;border-bottom:1px solid #F1E4DA;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px 14px;display:flex;align-items:center;gap:12px;flex:0 0 auto}
.ib{position:relative;width:44px;height:44px;flex:0 0 44px;border-radius:12px;border:1px solid #F1E4DA;background:#FFFFFF;display:flex;align-items:center;justify-content:center;color:#1F1A17;padding:0;cursor:pointer}
.bd{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#C4410C;color:#FFFFFF;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;border:2px solid #FFFFFF;box-sizing:border-box}
.ava{flex:0 0 48px;width:48px;height:48px;border-radius:50%;background:#FDEBDF center/cover no-repeat;color:#C4410C;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800}
.dsp{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA}
.dsp .pt{flex:0 0 12px;width:12px;height:12px;border-radius:50%;background:#15803D;box-shadow:0 0 0 5px rgba(21,128,61,.15)}
.dsp.off .pt{background:#A8988C;box-shadow:0 0 0 5px rgba(168,152,140,.18)}
.dsp .bt{height:40px;padding:0 12px;border-radius:12px;border:1px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;font-size:14px;font-weight:700;display:flex;align-items:center;gap:6px;cursor:pointer}
.dsp .bt svg{color:#C4410C;width:18px;height:18px}
.oc{display:block;width:100%;text-align:left;color:#1F1A17;background:#FFFFFF;border:1px solid #F1E4DA;border-radius:18px;padding:14px;cursor:pointer;display:flex;flex-direction:column;gap:10px}
.oc.a{border:1.5px solid #C4410C;box-shadow:0 6px 18px rgba(196,65,12,.10)}
.oc .r1{display:flex;align-items:center;gap:8px}.oc .r1 b{font-size:17px}.oc .r1 small{font-size:12px;font-weight:700;color:#6B5E55;text-transform:uppercase;letter-spacing:.05em}.oc .r1 em{margin-left:auto;font-style:normal;font-size:18px;font-weight:800;color:#1F1A17}
.oc .pls{display:flex;gap:8px;flex-wrap:wrap}
.pl{display:inline-flex;align-items:center;height:28px;padding:0 10px;border-radius:999px;background:#FDEBDF;color:#9A330A;font-size:13px;font-weight:800}
.pl.n{background:#FFFFFF;border:1px solid #F1E4DA;color:#1F1A17;font-weight:700}.pl.g{background:#E9F6EE;color:#0F5E2E}
.oc .bars{display:grid;gap:6px}
.oc .ad{display:flex;gap:10px;align-items:flex-start}.oc .ad svg{color:#C4410C;flex:0 0 20px;width:20px;height:20px}.oc .ad b{display:block;font-size:15px}.oc .ad span{font-size:14px;color:#6B5E55}
.kick{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#C4410C}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.mt{text-align:left;padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA;display:flex;flex-direction:column;gap:4px;color:#1F1A17;cursor:pointer}
.mt span{font-size:13px;font-weight:600;color:#6B5E55}.mt b{font-size:24px;color:#1F1A17}.mt small{font-size:12px;color:#6B5E55}
.tl{display:flex;gap:12px;align-items:center;padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA;color:#1F1A17;cursor:pointer;width:100%;text-align:left}
.tl .ic{flex:0 0 44px;width:44px;height:44px;border-radius:12px;background:#FDEBDF;color:#C4410C;display:flex;align-items:center;justify-content:center}
.tl .tx{flex:1 1 0%;min-width:0;display:flex;flex-direction:column;gap:2px}.tl .tx b{font-size:16px}.tl .tx span{font-size:13px;color:#6B5E55}
.tl>svg{color:#6B5E55;flex:0 0 auto}
.opc{display:flex;flex-wrap:wrap;gap:8px}.opc button{flex:1 1 auto;min-height:46px;padding:8px 14px;border-radius:14px;border:1.5px solid #F1E4DA;background:#fff;color:#1F1A17;font:inherit;font-size:15px;font-weight:600;cursor:pointer;line-height:1.25}.opc button.on{border-color:#C4410C;background:#FFF4EC;color:#9A330A;box-shadow:inset 0 0 0 1px #C4410C}
.mob{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}.mob button{display:flex;align-items:center;gap:10px;min-height:56px;padding:8px 12px;border-radius:14px;border:1.5px solid #F1E4DA;background:#fff;font:inherit;font-size:15px;font-weight:700;color:#1F1A17;text-align:left;cursor:pointer;min-width:0}.mob button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mob button i{font-style:normal;flex:0 0 36px;width:36px;height:36px;border-radius:50%;background:#FDEBDF;color:#9A330A;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800}.mob button.on{border-color:#C4410C;background:#FFF4EC;box-shadow:inset 0 0 0 1px #C4410C}.mob button.on i{background:#C4410C;color:#fff}
select{-webkit-appearance:none;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236B5E55' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 14px center!important;background-size:20px!important;padding-right:44px!important;color:#1F1A17}
.seg{display:grid;gap:4px;padding:4px;border-radius:14px;background:#F6EFE9}
.seg button{height:40px;border-radius:10px;border:0;background:transparent;color:#6B5E55;font-size:14px;font-weight:600;cursor:pointer}
.seg button.on{background:#FFFFFF;box-shadow:0 1px 3px rgba(31,26,23,.10);color:#1F1A17;font-weight:800}
.vac{padding:28px 16px;text-align:center;color:#6B5E55;font-size:15px;border-radius:18px;border:1px dashed #E3CFC2;background:#FFFFFF}
.nv{flex:0 0 auto;display:flex;background:#FFFFFF;border-top:1px solid #F1E4DA;padding:2px 6px calc(env(safe-area-inset-bottom,0px) + 8px)}
.nv button{position:relative;flex:1 1 0%;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 0 4px;border:0;background:transparent;color:#6B5E55;font-size:12px;font-weight:600;cursor:pointer}
.nv button span.i{width:52px;height:30px;border-radius:999px;display:flex;align-items:center;justify-content:center}
.nv button.on{color:#C4410C;font-weight:800}.nv button.on span.i{background:#FDEBDF}
.nv .bd{top:2px;right:calc(50% - 26px)}
.gps{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:#FDE8E8;color:#9B1C1C;font-size:14px;font-weight:700}
.gps button{margin-left:auto;height:36px;padding:0 12px;border-radius:10px;border:0;background:#C4410C;color:#FFFFFF;font-weight:800;cursor:pointer}

.back2{width:44px;height:44px;flex:0 0 44px;border-radius:12px;border:1px solid #F1E4DA;background:#FFFFFF;display:flex;align-items:center;justify-content:center;color:#1F1A17;padding:0;cursor:pointer}
.fld{display:flex;flex-direction:column;gap:6px}.fld label{font-size:14px;font-weight:700}
.fld input,.fld select{width:100%;height:54px;border-radius:14px;border:1.5px solid #F1E4DA;background:#FFFFFF;padding:0 16px;font:600 16px PdInter,Inter,system-ui,sans-serif;color:#1F1A17;outline:none;box-sizing:border-box;-webkit-appearance:none;appearance:none}
.fld input:focus,.fld select:focus{border-color:#C4410C}
.mv{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #F1E4DA}.mv:last-child{border-bottom:0}
.mv .ic{flex:0 0 40px;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center}
.mv .tx{flex:1 1 0%;min-width:0}.mv .tx b{display:block;font-size:15px;overflow-wrap:anywhere}.mv .tx span{font-size:13px;color:#6B5E55}
.mv .am{font-size:16px;font-weight:800;white-space:nowrap}
.g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.hero2{background:#FFFFFF;border:1.5px solid #EBB896;border-radius:22px;padding:18px 16px 14px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px}
.hero2 .k{font-size:13.5px;font-weight:700;color:#9A330A}
.hero2 .n{font-size:40px;font-weight:800;letter-spacing:-.02em;color:#1F1A17;line-height:1.1;font-variant-numeric:tabular-nums}
.hero2.neg .n{color:#B42318}.hero2.cero .n{color:#6B5E55}
.hero2 .s{font-size:13.5px;color:#6B5E55;line-height:1.4}
.hero2 .hsr{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:8px}
.hero2 .hsr:empty{display:none}
.stq{display:grid;background:#FFFFFF;border:1px solid #F1E4DA;border-radius:18px;padding:12px 4px}
.stq>div{display:flex;flex-direction:column;align-items:center;gap:2px;border-left:1px solid #F1E4DA;min-width:0}.stq>div:first-child{border-left:0}
.stq b{font-size:22px;font-weight:800;color:#1F1A17;font-variant-numeric:tabular-nums;line-height:1.15}.stq span{font-size:12.5px;color:#6B5E55;font-weight:600;text-align:center}
.hsc{display:inline-flex;align-items:baseline;gap:5px;padding:6px 10px;border-radius:999px;background:#FBF6F2;border:1px solid #F1E4DA;font-size:12.5px;color:#6B5E55}
.hsc b{font-size:13.5px;color:#1F1A17;font-variant-numeric:tabular-nums}
.prog{width:100%;height:8px;border-radius:999px;background:#F4EEE9;overflow:hidden;margin-top:8px}.prog i{display:block;height:100%;border-radius:999px;background:#15803D;transition:width .5s ease}
.fx{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.fx::-webkit-scrollbar{display:none}
.fx button{flex:none;height:34px;padding:0 13px;border-radius:999px;border:1px solid #F1E4DA;background:#FFFFFF;color:#6B5E55;font-size:13.5px;font-weight:600;cursor:pointer;font-family:inherit}
.fx button.on{border-color:#1F1A17;background:#1F1A17;color:#FFFFFF}
.dh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:12px 0 4px;border-bottom:1px solid #F1E4DA}
.dh span{font-size:13px;font-weight:700;color:#9A330A}.dh span::first-letter{text-transform:uppercase}.dh b{font-size:13px;color:#6B5E55;font-variant-numeric:tabular-nums}
.mv2{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #F7EFE9}.mv2:last-child{border-bottom:0}
.mv2 .ic{flex:0 0 34px;width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center}.mv2 .ic svg{width:18px;height:18px}
.mv2 .tx{flex:1 1 0%;min-width:0;display:flex;flex-direction:column;gap:1px}.mv2 .tx b{font-size:14.5px;color:#1F1A17}.mv2 .tx span{font-size:12.5px;color:#6B5E55;line-height:1.35}
.mv2 .am{font-size:15px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}.mv2 .am.in{color:#15803D}.mv2 .am.out{color:#1F1A17}
.mv2 .x{flex:0 0 30px;width:30px;height:30px;border-radius:50%;border:0;background:transparent;color:#B9A99D;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.mv2 .x svg{width:16px;height:16px}
.rowb{display:flex;align-items:center;gap:10px;width:100%;padding:12px 0;border:0;border-bottom:1px solid #F1E4DA;background:transparent;text-align:left;font:inherit;color:#1F1A17;cursor:pointer}.rowb:last-child{border-bottom:0}
.rowb .tx{flex:1;min-width:0;display:flex;flex-direction:column}.rowb .tx b{font-size:15px}.rowb .tx span{font-size:12.5px;color:#6B5E55}
.qa{display:flex;gap:8px;align-items:center}.qa input{flex:1;min-width:0}
.qa button{flex:none;height:48px;padding:0 14px;border-radius:14px;border:1.5px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;font-weight:700;font-size:14px;cursor:pointer;font-family:inherit;white-space:nowrap}
.cnt{display:inline-flex;min-width:22px;height:22px;padding:0 7px;border-radius:999px;background:#F4EEE9;color:#6B5E55;font-size:12px;font-weight:700;align-items:center;justify-content:center}
.fade{animation:pdFade .25s ease}@keyframes pdFade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.kp{padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA;display:flex;flex-direction:column;gap:2px}
.kp span{font-size:13px;color:#6B5E55;font-weight:600}.kp b{font-size:22px}.kp small{font-size:12px;color:#6B5E55}
.cd{background:#FFFFFF;border:1px solid #F1E4DA;border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px}
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.slc{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.slc>small{text-align:center;font-size:12px;font-weight:800;color:#6B5E55;padding:2px 0}.slc>div{min-height:60px;height:auto;border-radius:12px;border:1px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 1px;font:inherit;min-width:0}.slc>div[data-sx]{cursor:pointer;-webkit-tap-highlight-color:transparent}.slc>div[data-sx]:active{transform:scale(.96)}.slc>div b{font-size:17px;font-weight:800;line-height:1.1}.slc>div small{font-size:10px;font-weight:700;color:#6B5E55;line-height:1.1;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.slc>div em{font-style:normal;font-size:9px;font-weight:800;color:#9A330A;background:#FDEBDF;border-radius:6px;padding:1px 3px;max-width:100%;overflow:hidden;white-space:nowrap}.slc .trabajado,.slc .ajuste{background:#E9F6EE;border-color:#CDEBD7}.slc .trabajado small,.slc .ajuste small{color:#0F5E2E}.slc .descanso{background:#FFF4EC;border-color:#F6D9C4}.slc .descanso small{color:#9A330A}.slc .falta{background:#FDE8E8;border-color:#F4C7C3}.slc .falta small,.slc .falta b{color:#9B1C1C}.slc .hoy{border:2px solid #C4410C}.slc .hoy small{color:#C4410C}.slc .libre,.slc .antes,.slc .dia31,.slc .ajusteFuturo{background:#F6EFE9;color:#9C8F86}.slc .adel{box-shadow:inset 0 0 0 2px #15803D}.slc>div{position:relative}.slc .vacp{background:#EAF1FE;border-color:#C9DBFB}.slc .vacp small,.slc .vacp b{color:#1D4ED8}.slc .vacn small{color:#9B1C1C}
.cal div{display:flex;flex-direction:column;align-items:center;gap:3px}.cal small{font-size:11px;color:#6B5E55;font-weight:700}
.cal i{width:100%;max-width:40px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;font-weight:800;background:#F6EFE9;color:#6B5E55}
.cal i.t{background:#E9F6EE;color:#0F5E2E}.cal i.r{background:#FDEBDF;color:#9A330A}.cal i.f{background:#FDE8E8;color:#9B1C1C}.cal i.h{background:#FFFFFF;border:1.5px solid #C4410C;color:#C4410C}
.ley{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:#6B5E55}
.bar{height:10px;border-radius:999px;background:#F6EFE9;overflow:hidden}.bar s{display:block;height:100%;background:#C4410C;border-radius:999px}
.stars{color:#C4410C;letter-spacing:2px;font-size:16px}
.cols3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.stop{display:flex;gap:12px;align-items:center;padding:12px 14px;background:#FFFFFF;border:1px solid #F1E4DA;border-radius:16px}
.stop .n{flex:0 0 30px;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;background:#C4410C;color:#FFFFFF}
.stop .tg{display:inline-flex;height:22px;align-items:center;padding:0 8px;border-radius:999px;font-size:12px;font-weight:800}
.ph{display:flex;gap:14px;align-items:center;padding:16px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA}
.ph .ava{flex:0 0 64px;width:64px;height:64px;font-size:26px}
.chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none;overscroll-behavior-x:contain}.chips::-webkit-scrollbar{display:none}.list{scrollbar-width:none}.list::-webkit-scrollbar{display:none}
.chips button{flex:0 0 auto;height:38px;padding:0 14px;border-radius:999px;border:1px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;font-size:14px;font-weight:700;cursor:pointer}
.chips button.on{border:0;background:#C4410C;color:#FFFFFF}
.av2{display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA;text-align:left;width:100%;color:#1F1A17}
.av2 .ic{flex:0 0 40px;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#FDEBDF;color:#C4410C}
.av2 .tx{flex:1 1 0%;min-width:0}.av2 .tx b{display:block;font-size:15px}.av2 .tx span{display:block;font-size:14px;color:#6B5E55;margin-top:2px;line-height:1.4}.av2 .tx small{display:block;font-size:12px;color:#6B5E55;margin-top:6px;font-weight:600}
.av2 .pt{flex:0 0 10px;width:10px;height:10px;border-radius:50%;background:#C4410C;margin-top:6px}
.list{scrollbar-width:none}.list::-webkit-scrollbar{display:none}
.opt span{font-size:13px;color:#6B5E55}
.msgok{padding:10px 12px;border-radius:12px;background:#E9F6EE;color:#0F5E2E;font-size:14px;font-weight:700}
.load{padding:24px;text-align:center;color:#6B5E55;font-size:15px}
`+`
.pgw{display:flex;gap:8px;align-items:center;width:100%}.pgw>input,.pgw>textarea{flex:1 1 0%;min-width:0}
.pgb{flex:0 0 auto;height:54px;padding:0 16px;border-radius:14px;border:1.5px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;font:800 15px PdInter,Inter,system-ui,sans-serif;cursor:pointer}
.pgb:active{transform:scale(.96);background:#FFF4EC}

:host{z-index:2147482000}
.pwz{gap:6px}.pbar{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:8px;margin-top:8px}.pbar i{height:6px;border-radius:3px;background:#F1E4DA}.pbar i.on{background:#C4410C}
.hkp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.hkp>div{background:#FFFFFF;border:1px solid #F1E4DA;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}
.hkp span{font-size:13px;font-weight:700;color:#6B5E55}.hkp b{font-size:21px;font-weight:800;color:#1F1A17;white-space:nowrap}.hkp b.o{color:#C4410C}
.hl{background:#FFFFFF;border:1px solid #F1E4DA;border-radius:18px;overflow:hidden}
.hi{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border:0;border-top:1px solid #F6EFE9;background:transparent;color:#1F1A17;text-align:left;cursor:pointer;font:inherit}
.hi:first-child{border-top:0}.hi:active{background:#FFF4EC}
.hi .ic{flex:0 0 38px;width:38px;height:38px;border-radius:11px;background:#FDEBDF;color:#C4410C;display:flex;align-items:center;justify-content:center}.hi .ic svg{width:20px;height:20px}
.hi .tx{flex:1 1 0%;font-size:16px;font-weight:600}.hi .bd{position:static;border:0}.hi>svg:last-child{color:#B9AAA0;width:18px;height:18px}
.atj{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:0 14px}.atj::-webkit-scrollbar{display:none}
.atj button{flex:0 0 auto;position:relative;display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 13px;border-radius:12px;border:1px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;font:700 14px PdInter,Inter,system-ui,sans-serif;cursor:pointer}
.atj button svg{width:18px;height:18px;color:#C4410C}.atj .bd{position:static;border:0}
.fabN{bottom:calc(86px + env(safe-area-inset-bottom,0px))!important}.fabS{bottom:calc(80px + env(safe-area-inset-bottom,0px))!important}.fabV{bottom:calc(70px + env(safe-area-inset-bottom,0px))!important}
:host(.solo){display:none!important}
:host(.cargaPag) .list,:host(.cargaPag) .foot,:host(.cargaPag) .top{visibility:hidden}
.dwb{position:absolute;inset:0;background:rgba(31,26,23,.18);z-index:20;animation:dwf .2s ease-out}
.dw{position:absolute;top:0;bottom:0;left:0;width:min(86%,360px);background:#FFF9F5;z-index:21;display:flex;flex-direction:column;box-shadow:8px 0 30px rgba(31,26,23,.12);animation:dwi .22s ease-out}
@keyframes dwi{from{transform:translateX(-100%)}to{transform:none}}@keyframes dwf{from{opacity:0}to{opacity:1}}
.dwh{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 14px) 14px 14px;background:#FFFFFF;border-bottom:1px solid #F1E4DA}
.dwh .yo{flex:1 1 0%;min-width:0}
.dwl{flex:1 1 0%;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:none}.dwl>*{flex-shrink:0}
.dwp{display:flex;flex-direction:column;background:#FFFFFF;border:1px solid #F1E4DA;border-radius:18px;overflow:hidden}
.dwp button{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;border:0;border-top:1px solid #F6EFE9;background:transparent;color:#1F1A17;font-size:16px;font-weight:700;text-align:left;cursor:pointer}
.dwp button:first-child{border-top:0}.dwp button span:first-of-type{flex:1 1 0%}.dwp button svg{color:#C4410C}
.dwp button.on{background:#FFF4EC;color:#9A330A}
:host(.solo) .app{background:transparent}
.sel{flex:0 0 26px;width:26px;height:26px;border-radius:8px;border:2px solid #E3CFC2;background:#FFFFFF;display:flex;align-items:center;justify-content:center;color:#FFFFFF}
.sel.on{background:#C4410C;border-color:#C4410C}
.fabN{position:fixed;right:18px;bottom:calc(22px + env(safe-area-inset-bottom));z-index:30;width:62px;height:62px;border-radius:50%;border:0;background:#C4410C;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px rgba(196,65,12,.35);cursor:pointer}.fabN svg{width:30px;height:30px}
.fabV{position:fixed;inset:0;z-index:31;background:rgba(31,26,23,.28)}
.fabS{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:32;background:#fff;border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:8px;box-shadow:0 14px 40px rgba(31,26,23,.25);max-width:560px;margin:0 auto}
.chW{position:relative}.chW .chips{scrollbar-width:none}.chW .chips::-webkit-scrollbar{display:none}
.chA{position:absolute;right:0;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:1px solid #F1E4DA;background:#FFFFFF;color:#C4410C;display:flex;align-items:center;justify-content:center;box-shadow:-14px 0 14px #FFF9F5,0 2px 6px rgba(31,26,23,.12);cursor:pointer}.chA svg{width:22px;height:22px;transition:transform .2s}.chA.fin svg{transform:rotate(180deg)}.sel svg{width:16px;height:16px}
.oc.sl2{border:1.5px solid #C4410C;background:#FFF4EC}
.pl.r{background:#FDE8E8;color:#9B1C1C}.pl.m{background:#FFF4EC;color:#9A330A}
.con{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:#6B5E55}.con i{width:8px;height:8px;border-radius:50%;background:#A8988C}
.con.ok{color:#0F5E2E}.con.ok i{background:#15803D}.con.no{color:#9B1C1C}.con.no i{background:#B42318}
.cols2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.cols3 .mt b,.cols2 .mt b{font-size:20px}
.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.tiles button{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:14px 12px;border-radius:16px;border:1px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;font-size:14px;font-weight:800;cursor:pointer;text-align:left}
.tiles button svg{color:#C4410C}.tiles button.on{border:1.5px solid #C4410C;background:#FFF4EC}
.tiles .bd{top:8px;right:8px}
.gr{background:#FFFFFF;border:1px solid #F1E4DA;border-radius:18px;overflow:hidden}
.gr>button.gh{width:100%;display:flex;align-items:center;gap:12px;padding:14px;border:0;background:transparent;color:#1F1A17;text-align:left;cursor:pointer}
.gr .gh .ic{flex:0 0 40px;width:40px;height:40px;border-radius:12px;background:#FDEBDF;color:#C4410C;display:flex;align-items:center;justify-content:center}
.gr .gh b{flex:1 1 0%;font-size:16px}.gr .gh small{font-size:13px;color:#6B5E55;font-weight:700}
.gr .gh>svg:last-child{color:#6B5E55;transition:transform .2s}.gr.ab .gh>svg:last-child{transform:rotate(90deg)}
.gi{display:flex;align-items:center;gap:10px;width:100%;padding:14px 16px 14px 66px;border:0;border-top:1px solid #F6EFE9;background:transparent;color:#1F1A17;font-size:15px;font-weight:600;text-align:left;cursor:pointer}
.gi>span:first-child{flex:1 1 0%}.gi .bd{position:static;border:0}.gi>svg{color:#A8988C;width:18px;height:18px}
.yo{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA;width:100%;text-align:left;color:#1F1A17;cursor:pointer}
.yo .ava{flex:0 0 52px;width:52px;height:52px}
.mas{height:44px}
`;
  /* Las secciones de siempre como página completa: sin velo, de arriba hasta el menú inferior */
  const P='html.pdaPag:root body:not('+'#pdQ'.repeat(150)+')';
  const VELO=[P+' [data-pdm-velo]',P+' #pdmModal:not([hidden])',P+' #pdhSheet:not([hidden])',P+' .pdCtlVelo'].join(',');
  const HOJA=[P+' [data-pdm-hoja]',P+' #pdmModal:not([hidden]) > .m-card',P+' #pdhSheet:not([hidden]) .h-sheetCard'].join(',');
  /* Va en la capa «pda», declarada antes que todas: sus !important ganan a los estilos viejos */
  const ESTILO_DOC=`@layer pda{
:root{--fr-peach:#FDEBDF!important;--fr-peach-soft:#FFF4EC!important;--fr-orange-dark:#9A330A!important;--fr-muted:#6B5E55!important;--fr-line:#F1E4DA!important;--fr-green:#15803D!important;--fr-beige:#F6EFE9!important}
${VELO}{position:fixed!important;top:var(--pda-top,72px)!important;bottom:var(--pda-nav,74px)!important;left:0!important;right:0!important;inset:var(--pda-top,72px) 0 var(--pda-nav,74px) 0!important;width:auto!important;height:auto!important;max-height:none!important;margin:0!important;padding:0!important;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;z-index:2147482500!important;transform:none!important;opacity:1!important;animation:none!important}
${P} :is(.m-bg,.h-sheetBg,.pdPwBg,.pdCtlBg,[data-pdm-velo] > [data-pdm-velo]){background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
${HOJA}{position:absolute!important;top:0!important;bottom:0!important;left:0!important;right:0!important;inset:0!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;min-height:0!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;transform:none!important;translate:none!important;animation:none!important;background:#FFF9F5!important;overflow-y:auto!important;overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch!important}
${HOJA.split(',').map(x=>x+'::before').join(',')}{display:none!important}
${P} :is([data-pdm-hoja],#pdmModal,#pdhSheet) :is([data-pdm-cab],.m-head,.h-head){display:none!important}
${P} [data-pdm-hoja] [data-pdm-pie]{bottom:0!important}
${P} :is(.pdCtlStat){background:#FDEBDF!important;color:#1F1A17!important;box-shadow:none!important;border:0!important}
${P} .pdCtlStat *{color:inherit!important}

/* ---- tema: el contenido de las secciones de siempre con los mismos componentes del diseño nuevo ---- */
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard){font-family:PdInter,Inter,system-ui,sans-serif!important;color:#1F1A17!important;-webkit-tap-highlight-color:transparent!important;scrollbar-width:none!important;padding-bottom:20px!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard)::-webkit-scrollbar{display:none!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) *{-webkit-tap-highlight-color:transparent!important;scrollbar-width:none!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is(button,label,a,.chip,[role=tab]){-webkit-user-select:none!important;user-select:none!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is(h1,h2,h3,h4,h5,[class*=Title],[class*=title],[class*=Tit]):not(button):not(label){color:#1F1A17!important;font-weight:800!important;letter-spacing:0!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is(h3,h4,[class*=SecHead] strong,[class*=Head] > span > strong,[class*=Head] strong){font-size:17px!important;color:#1F1A17!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is([class*=Kick],[class*=kick],[class*=kicker],.pdn-kicker){font-size:12px!important;font-weight:800!important;letter-spacing:.06em!important;text-transform:uppercase!important;color:#6B5E55!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) label:not(:has(input[type=checkbox],input[type=radio])){font:700 14px/1.3 PdInter,Inter,system-ui,sans-serif!important;color:#1F1A17!important;text-transform:none!important;letter-spacing:0!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]):not([type=hidden]),select){height:54px!important;min-height:54px!important;border-radius:14px!important;border:1.5px solid #F1E4DA!important;background-color:#FFFFFF!important;padding-top:0!important;padding-bottom:0!important;padding-right:16px!important;font:600 16px PdInter,Inter,system-ui,sans-serif!important;color:#1F1A17!important;box-shadow:none!important;outline:none!important;box-sizing:border-box!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is(input:not([type=search]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]):not([type=hidden]),select){padding-left:16px!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) textarea{min-height:96px!important;border-radius:14px!important;border:1.5px solid #F1E4DA!important;background:#FFFFFF!important;padding:12px 16px!important;font:500 16px PdInter,Inter,system-ui,sans-serif!important;color:#1F1A17!important;box-shadow:none!important;outline:none!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is(input,select,textarea):focus{border-color:#C4410C!important;box-shadow:none!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is(input,textarea)::placeholder{color:#A8988C!important;font-weight:500!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) select{-webkit-appearance:none!important;appearance:none!important;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%236B5E55' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 14px center!important;padding-right:44px!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) input:is([type=checkbox],[type=radio]){accent-color:#C4410C!important;width:22px!important;height:22px!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) p:not([class*=Kick]){color:#6B5E55;line-height:1.45!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is([class*=Card],[class*=card]:not(.m-card),[class*=Sec]:not(section[id^=tab-]),.pdnSec,fieldset){border-radius:18px!important;border-color:#F1E4DA!important;box-shadow:none!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is(button,.btn,a[class*=btn],a[class*=Btn]):not(.sw):not([role=switch]):not([class*=Tog]):not([class*=tog]){border-radius:12px!important;box-shadow:none!important;font-family:PdInter,Inter,system-ui,sans-serif!important;text-transform:none!important;letter-spacing:0!important;transition:none!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is(button,a):hover{filter:none!important;transform:none!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is([class*=Bar] > i,[class*=bar] > s,[class*=Steps] > i){border-radius:3px!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) section[id^=tab-]{border:0!important;box-shadow:none!important;background:transparent!important;padding:14px!important;margin:0!important;max-width:none!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) section[id^=tab-] > :is(h2.adminPageTitle,.pdn-kicker):first-of-type,html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) .adminPageTitle{display:none!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) :is(.pdcStats,.pdgStats,.s-stats,.d-stats,.pdcjStats){border:0!important;background:transparent!important;padding:0!important;box-shadow:none!important}
html.pdaPag :is([data-pdm-hoja],#pdmModal .m-card,#pdhSheet .h-sheetCard) #pdmBody > section[id^=tab-]{padding-top:4px!important}
html.pdaApp body{-webkit-tap-highlight-color:transparent!important;overscroll-behavior:none!important}

html.pdaPag #nav,html.pdaApp #nav{visibility:hidden!important}
html.pdaApp #pdMenu,html.pdaApp #pdMenuShade{visibility:hidden!important;pointer-events:none!important}
}`;
  /* ---------- estado ---------- */
  window.pdEnPagina=()=>{try{return !!sub||tab!=='inicio'||!!paginaVieja()||!!(window.PdPasos&&PdPasos.isOpen())}catch(e){return false}};
  let host=null,root=null,topH=null,topR=null,tab='inicio',key='',keyTop='',scrollMem={},tocando=false;
  let motoSel='';let ultimo='',marca='inicio',kick='Pidemás',chip='',q='',selModo=false,limite=40,abiertoGr=null,mq='',movido=null;
  const SEL=()=>{try{return selectedOrders}catch(e){return null}};

  /* =============== INICIO (pedidos) =============== */
  /* Pedido entregado que el cliente todavía no paga (paga al final a Pidemás) */
  /* Monto real que paga el cliente: en encomiendas se suma lo que el motorizado pagó en la agencia (pago en agencia), aparte del delivery */
  const agEnc=o=>{if(!/encomienda/i.test(String(o.tipo_servicio||'')))return 0;const L=Array.isArray(o.agencias_proceso)?o.agencias_proceso:[];const x=L.reduce((a,y)=>a+(y&&y.pago_en?Number(y.pago_monto)||0:0),0);return Math.round((x||Number(o.monto_pagado_agencia)||0)*100)/100};
  /* Al tocar un pedido «Por cobrar»: alerta que pregunta si ya pagó (mismo diseño que las alertas de efectivo y Yape) */
  function cobroPend(o){const enc=/encomienda/i.test(String(o.tipo_servicio||'')),cmp=/compra/i.test(String(o.tipo_servicio||''));
    if(enc)return {pend:Math.round((agEnc(o)+(o.pago_confirmado===true?0:Number(o.total)||0))*100)/100,cr:0,enc};
    const cr=cmp?0:Math.max(0,Number(o.compras_total)||0);return {pend:Math.round(((Number(o.total)||0)+cr)*100)/100,cr,enc}}
  /* Yape de Pidemás para los mensajes de cobro */
  function yapeTxt(){const y=yapeCfg(),n=String(y.numero||'986233533').replace(/\D/g,'').replace(/^(\d{3})(\d{3})(\d{3})$/,'$1 $2 $3');return ['Yape: *'+n+'*'+(y.titular?' · '+y.titular:'')]}
  function alertaCobro(o){
    const c=cobroPend(o),nom=pcNom(o)==='Cliente'?'':pcNom(o),n1=nom.split(/\s+/)[0]||'',svc=/encomienda/i.test(o.tipo_servicio||'')?'Encomienda':/compra/i.test(o.tipo_servicio||'')?'Compra':'Recojo y entrega';
    const d=Math.floor((Date.now()-new Date(o.entregado_en||o.creado_en).getTime())/864e5);
    const cerrar=()=>{const x=document.getElementById('pdAlertaCobro');if(x){try{x.hidePopover&&x.hidePopover()}catch(_){}x.remove()}};cerrar();
    const btn=(k,t,prim)=>`<button type="button" data-k="${k}" style="height:${prim?58:48}px;border:${prim?0:'1.5px solid #F1E4DA'};border-radius:${prim?16:14}px;background:${prim?'#C4410C':'#FFFFFF'};color:${prim?'#FFFFFF':'#1F1A17'};font:${prim?800:700} ${prim?17:15}px PdInter,Inter,system-ui,sans-serif;cursor:pointer">${t}</button>`;
    const w=document.createElement('div');w.id='pdAlertaCobro';w.style.cssText='position:fixed;inset:0;margin:0;border:0;width:100%;height:100%;max-width:none;max-height:none;overflow:auto;z-index:2147483646;background:rgba(31,26,23,.6);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;font-family:PdInter,Inter,system-ui,sans-serif';
    w.innerHTML=`<div role="alertdialog" aria-modal="true" aria-labelledby="pdAcT" style="width:100%;max-width:420px;background:#FFFFFF;border-radius:24px;padding:22px 20px 14px;box-shadow:0 20px 50px rgba(0,0,0,.3);display:flex;flex-direction:column;gap:10px;text-align:center;box-sizing:border-box">
      <span style="align-self:center;width:68px;height:68px;border-radius:50%;background:#FDEBDF;color:#C4410C;display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg></span>
      <span style="font-size:12.5px;font-weight:800;letter-spacing:.04em;color:#9A330A">Cobro pendiente</span>
      <b id="pdAcT" style="font-size:34px;line-height:1.1;color:#1F1A17">${M(c.pend)}</b>
      <span style="font-size:16.5px;line-height:1.4;color:#1F1A17;font-weight:700">¿${E(nom||'El cliente')} ya pagó el servicio?</span>
      <span style="font-size:14.5px;line-height:1.45;color:#6B5E55">${E(svc)} ${E(ref(o.id))}${pcRecibe(o)?' · paga quien recibe':''}${d>=1?' · debe hace '+d+' día'+(d===1?'':'s'):''}. Confirma solo si el pago ya te llegó.</span>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:2px">${btn('si','Sí, ya pagó',1)}${1?`<button type="button" data-k="wa" style="height:48px;border:0;border-radius:14px;background:#15803D;color:#FFFFFF;font:700 15px PdInter,Inter,system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.3z"/></svg>Recordar pago por WhatsApp</button>`:''}${btn('luego','Pagará después · ver el detalle')}</div>
      <span data-err style="display:none;font-size:14px;color:#B42318"></span></div>`;
    w.addEventListener('click',async ev=>{const b=ev.target.closest('[data-k]');if(!b||b.disabled)return;
      if(b.dataset.k==='luego'){cerrar();abrirPedido(o.id);return}
      if(b.dataset.k==='wa'){const w2=telW(pcTel(o));
        const msg=['*pidemas.pe*','Hola'+(n1?' '+n1:'')+', tienes un pago pendiente de *'+M(c.pend)+'* ('+svc+' '+ref(o.id)+').',...yapeTxt(),'Envíanos la captura por aquí. ¡Gracias!'].join('\n');
        window.open('https://wa.me/'+(w2||'')+'?text='+encodeURIComponent(msg),'_blank','noopener');return}
      const op='',er=w.querySelector('[data-err]');er.style.display='none';
      b.disabled=true;const t0=b.textContent;b.textContent='Guardando…';
      const ef=/^efectivo$/i.test(op),now=new Date().toISOString();
      const up=c.enc?Object.assign({pago_agencia_cobrado_en:now},o.pago_confirmado===true?{}:{pago_confirmado:true}):Object.assign({pago_confirmado:true,monto_recibido:c.pend},c.cr>0?{compras_cobro_en:now,compras_cobro_metodo:ef?'efectivo':'yape'}:{});
      if(op)up.yape_operacion=ef?'Efectivo':op.slice(0,40);
      const q=await Promise.race([D().from('pedidos').update(up).eq('id',o.id),new Promise(r=>setTimeout(()=>r({error:{message:'sin respuesta. Revisa tu internet e inténtalo otra vez.'}}),15000))]);
      if(q.error){b.disabled=false;b.textContent=t0;er.style.display='block';er.textContent='No se pudo guardar: '+q.error.message;return}
      cerrar();ok('Cobro confirmado · '+M(c.pend));try{Object.assign(o,up)}catch(_){}try{window.loadOrders&&window.loadOrders()}catch(_){}try{recargar('yape por confirmar')}catch(_){}try{window.pdCtl&&pdCtl.contar()}catch(_){}key='';pintar()});
    if('popover' in w)w.setAttribute('popover','manual');document.body.appendChild(w);try{w.showPopover&&w.showPopover()}catch(_){}
  }
  /* pedido retrasado: más de 30 min desde que se pidió (o desde la hora programada) y aún no se entrega */
  const retMin=o=>{if(/^(entregado|completado|finalizado|cancelad[oa]|anulado|rechazado|no_entregado)$/.test(est(o)))return 0;const t0=new Date(o.programado_para||o.creado_en).getTime();if(!t0)return 0;const m=Math.floor((Date.now()-t0)/60000);return m>=30&&m<=360?m:0};
  const montoCli=o=>Math.round(((Number(o.total)||0)+agEnc(o)+(Number(o.cobro_pedido)||0)+(Number(o.compras_total)||0))*100)/100;
  const porCobrar=o=>{if(est(o)!=='entregado')return false;if(o.empresa_id)return false;/* igual que «Por cobrar (Pidemás)» */if(o.cobra)return o.cobra==='pidemas'&&!o.pidemas_cobrado_en;const tv=String(o.tipo_servicio||'').toLowerCase();if(String(o.pago_servicio_momento||'').toLowerCase()!=='al_final')return false;
    if(/encomienda/.test(tv))return !o.pago_agencia_cobrado_en&&o.pago_confirmado!==true;return o.pago_confirmado!==true};
  const CH=[['','Todos',()=>true],['retraso','Retrasados',o=>!!retMin(o)],['cobrar','Por cobrar',porCobrar],['nuevo','Por atender',o=>['pendiente','confirmado','pedido_recibido','nuevo'].includes(est(o))],['reserva','Reservas',o=>!!resDe(o)],['moto','Por motorizado',o=>!!o.motorizado_id],['asignado','Asignados',o=>est(o)==='asignado'],['camino','En camino',o=>['aceptado','pedido_aceptado','en_camino','camino_recojo'].includes(est(o))],['entrega','En entrega',o=>['en_entrega','camino_entrega','confirmando_pago'].includes(est(o))],['entregado','Entregados',o=>est(o)==='entregado'],['cancelado','Cancelados',o=>['cancelado','rechazado'].includes(est(o))]];
  const fase=o=>{try{if(window.pdUDatos&&pdUDatos.fase)return pdUDatos.fase(o)}catch(e){}const s=est(o);return s==='entregado'?{n:5,txt:'Entregado',k:'ok'}:s==='cancelado'?{n:0,txt:'Cancelado',k:'no'}:{n:1,txt:typeof orderStatusLabel==='function'?orderStatusLabel(s):s,k:'new'}};
  const pagoTxt=o=>{const pm=String(o.pago_servicio_momento||'').toLowerCase();if(pm==='pagado'||/Servicio marcado como PAGADO/i.test(String(o.observaciones||'')))return 'Pagado';if(pm==='al_final')return 'Al final';const m=String(o.metodo_pago||'').toLowerCase();return /yape/.test(m)?'Yape':/plin/.test(m)?'Plin':/transfer/.test(m)?'Transferencia':'Efectivo'};
  /* Reservas (pedidos programados): se ven distintos y no se asignan solos hasta 1 hora antes */
  const resDe=o=>o&&o.programado_para&&!['entregado','cancelado','rechazado'].includes(est(o))&&T(o.programado_para)>Date.now()-3*3600e3?o.programado_para:null;
  const resTxt=t=>{const dl=x=>new Date(x).toLocaleDateString('en-CA',{timeZone:'America/Lima'}),h=new Date(t).toLocaleTimeString('es-PE',{timeZone:'America/Lima',hour:'numeric',minute:'2-digit'}).replace(/\s?a\.?\s?m\.?/i,' am').replace(/\s?p\.?\s?m\.?/i,' pm'),d=dl(t),hoy=dl(Date.now()),man=dl(Date.now()+864e5);
    return (d===hoy?'hoy':d===man?'mañana':new Date(t).toLocaleDateString('es-PE',{timeZone:'America/Lima',weekday:'short',day:'numeric',month:'short'}).replace(/\./g,''))+' '+h};
  function tarjeta(o){
    const f=fase(o),n=NEG(o.negocio_id||o.restaurante_id),sv=svc(o)||(o.negocio_id?'Negocio':'Recojo y entrega'),s=SEL(),marc=selModo&&s&&s.has(String(o.id));
    const mm=o.motorizado_id?(MOTOS().find(m=>String(m.id)===String(o.motorizado_id))||{}):null;
    const hace=o.creado_en?Math.max(0,Math.round((Date.now()-T(o.creado_en))/60000)):null;
    const hTxt=hace==null?'':hace<1?'ahora':hace<60?'hace '+hace+' min':fecha(o.creado_en);
    const nv=!selModo&&f.k==='new'&&!o.motorizado_id;/* pedido nuevo sin motorizado: aviso y botón para asignar */
    const d={ref:ref(o.id),sv,neg:n.nombre||'',precio:M(Number(o.costo_delivery)||0),cliente:o.nombre_cliente||o.nombre_remitente||'Cliente',dir:o.direccion_entrega||'',hace:hTxt,fase:f,pasos:cPasos(sv,!!o.negocio_id),
      moto:mm?{nombre:mm.nombre_completo||o.motorizado_nombre||'',tel:mm.telefono||''}:null,marcado:marc,act:!selModo&&(nv||f.k==='new'),
      sel:selModo?`<span class="sel${marc?' on':''}">${marc?IC.check:''}</span>`:'',attr:`data-o="${E(o.id)}"`,
      cuando:(f.k==='ok'||f.k==='no')&&o.creado_en?fecha(o.creado_en):hTxt,cobrar:porCobrar(o),pago:pagoTxt(o)};
    if(f.k==='ok'||f.k==='no')return cFila(d);
    if(nv){d.nuevo=1;const wa=o.origen==='whatsapp',av=/\u26A0|Atención:/.test(String(o.observaciones||'')+String(o.ia_revision||''));d.arriba=`<div class="cAv">${cSvg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',16)}Sin motorizado${retMin(o)?`<em>Retrasado ${retMin(o)} min</em>`:''}</div>`+(av?`<div style="margin:6px 0 0;padding:8px 12px;border-radius:12px;background:#FEF3F2;border:1px solid #F4C7C3;color:#B42318;font-weight:700;font-size:14px">Revisar antes de asignar${wa?' · pedido de WhatsApp':''}</div>`:wa?`<div style="margin:6px 0 0;padding:8px 12px;border-radius:12px;background:#FFF4EC;border:1px solid #F1E4DA;font-weight:600;font-size:14px">${o.ia_revision?'Armado por IA · '+E((String(o.ia_revision).match(/Falta:[^\n]*/)||[(Number(o.costo_delivery)>0?'revisar':'poner precio')])[0].slice(0,90)):'Pedido de WhatsApp · poner precio'}</div>`:'');d.abajo=`<button type="button" class="b o" style="height:48px" data-o="${E(o.id)}">Asignar motorizado</button>`}
    {const rs=resDe(o);if(rs){const dv=`<div style="display:flex;align-items:center;gap:8px;margin:0 0 6px;padding:8px 12px;border-radius:12px;background:#EEF4FF;border:1px solid #C7D7FE;color:#1E3A8A;font-weight:800;font-size:14px">${cSvg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',16)}<span style="flex:1 1 0%">Reserva · ${E(resTxt(rs))}</span>${String(o.origen||'').startsWith('web_')?'<span style="font-size:12px;font-weight:700;color:#3B5BDB">pidemas.pe</span>':''}</div>${(()=>{const t=String(o.telefono_cliente||o.telefono_remitente||o.telefono_receptor||'').replace(/\D/g,'').replace(/^51(?=9\d{8}$)/,'');if(!t)return '';const nm=String(o.nombre_cliente||o.nombre_remitente||o.nombre_receptor||'').trim().split(' ')[0];
        const sv=/compra/i.test(o.tipo_servicio||'')?'compra':/encomienda/i.test(o.tipo_servicio||'')?'encomienda':/recojo/i.test(o.tipo_servicio||'')?'recojo y entrega':'pedido';
        const msg=['*pidemas.pe*','Hola'+(nm?' '+nm:'')+', te recordamos tu '+sv+' reservado para *'+resTxt(rs)+'* ('+ref(o.id)+').','Llegaremos a la hora acordada. Si necesitas cambiar algo, respóndenos por aquí.'].join('\n');
        return `<a data-lnk href="https://wa.me/${t.length===9?'51'+t:t}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;height:42px;margin:0 0 6px;border-radius:12px;background:#15803D;color:#FFFFFF;font-weight:800;font-size:14px;text-decoration:none">Recordar la reserva por WhatsApp</a>`})()}`;
      d.arriba=nv?dv:(dv+(d.arriba||''));}}
    {const rm=nv?0:retMin(o);if(rm)d.arriba=(d.arriba||'')+`<div style="display:flex;align-items:center;gap:8px;margin:0 0 6px;padding:8px 12px;border-radius:12px;background:#FFF4EC;border:1px solid #F3C9A8;color:#9A330A;font-weight:800;font-size:14px">${cSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',16)}<span style="flex:1 1 0%">Retrasado · lleva ${rm} min</span></div>`}
    return cGrande(d);
  }
  let nuevoAb=false,frecAb=false;
  function inicio(){
    if(window.__pdaCajaTotal==null)try{caja()}catch(_){}
    if(window.__pdaSueldoTotal==null)try{sueldos()}catch(_){}
    const sal=document.querySelector('.pdSal');const kp=[...(sal?sal.querySelectorAll('.pmaAcc > button b'):[])].map(b=>b.textContent.trim());if(window.__pdaSueldoTotal!=null)kp[1]=M(window.__pdaSueldoTotal);if(window.__pdaCajaTotal!=null)kp[2]=M(window.__pdaCajaTotal);
    const con=sal&&sal.querySelector('.con');const nom=((sal&&sal.querySelector('.pmaTx strong'))||{}).textContent||'Hola, Admin';
    const av=document.querySelector('#pdMenu .m3Av');const foto=window.__pdAdminFoto||'';
    const todos=L(),cnt=CH.map(c=>todos.filter(c[2]).length);
    const ql=q.trim().toLowerCase();const fil=todos.filter((CH.find(c=>c[0]===chip)||CH[0])[2]).filter(o=>chip!=='moto'||!motoSel||String(o.motorizado_id)===motoSel).filter(o=>!ql||[o.id,ref(o.id),o.nombre_cliente,o.telefono_cliente,o.nombre_remitente,NEG(o.negocio_id).nombre].join(' ').toLowerCase().includes(ql));
    const MT3='min-width:0;padding:12px 10px;gap:2px;align-items:flex-start;text-align:left',SP3='font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%',B3='font-size:17px;letter-spacing:-.01em;white-space:nowrap;font-variant-numeric:tabular-nums';let h3d='';
    let h='';{const sc=SEC['deliverys del día'],dc=datos('deliverys del día',sc.load);if(dc.data){const Lh=ddDe(dc.data.P,gnDia(Date.now())),th=ddSum(Lh),ph=ddSum(Lh.filter(o=>!o.motorizado_id));
      const oc=ddOculto(),X='S/ ••••';
      h3d=`<div class="mt" role="button" tabindex="0" data-it="deliverys del día" data-gk="Pedidos" style="${MT3};position:relative"><span style="${SP3}">Deliverys</span><b style="${B3}">${oc?'S/ ••••':M(th)}</b><small style="font-size:11.5px;line-height:1.2">${Lh.length} hoy</small><button type="button" data-ddojo="1" aria-label="${oc?'Mostrar montos':'Ocultar montos'}" style="position:absolute;top:2px;right:2px;width:36px;height:36px;border:0;background:transparent;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#6B5E55;cursor:pointer;transform:scale(.8)">${ddOjo(oc)}</button></div>`}}
    /* una sola fila de 3: deliverys de hoy, sueldos y cajas */
    h+=`<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${h3d||''}<button type="button" class="mt" data-t="sueldo" style="${MT3}"><span style="${SP3}">Sueldos</span><b style="${B3}">${E(kp[1]||'—')}</b></button><button type="button" class="mt" data-t="caja" style="${MT3}"><span style="${SP3}">Cajas</span><b style="${B3}">${E(kp[2]||'—')}</b></button></div>`;
    h+=`<div class="fld"><label for="aQ" style="position:absolute;width:1px;height:1px;overflow:hidden">Buscar pedido</label><input id="aQ" type="search" placeholder="N.º de pedido, cliente o teléfono" value="${E(q)}" data-in="q"></div>`;
    h+=`<div class="chW"><div class="chips">${CH.map((c,i)=>`<button type="button" data-c="${c[0]}" class="${chip===c[0]?'on':''}">${c[1]}${cnt[i]?' · '+cnt[i]:''}</button>`).join('')}</div></div>`;
    if(chip==='moto'){const MS=MOTOS().map(mo=>({id:String(mo.id),n:mo.nombre_completo||'Motorizado',c:todos.filter(o=>String(o.motorizado_id)===String(mo.id)).length})).filter(x=>x.c).sort((a,b)=>b.c-a.c);
      if(motoSel&&!MS.some(x=>x.id===motoSel))motoSel='';
      h+=`<div class="chW"><div class="chips">${MS.map(x=>`<button type="button" data-mc="${E(x.id)}" class="${motoSel===x.id?'on':''}">${E(x.n.split(' ')[0])} · ${x.c}</button>`).join('')}</div></div>`;
      if(!motoSel)h+=`<div class="lbl" style="margin:0">Elige un motorizado para ver solo sus pedidos</div>`}
    h+=`<div class="row" style="justify-content:space-between"><div class="lbl" style="margin:0">${fil.length} pedido${fil.length===1?'':'s'}</div><button type="button" class="b" style="height:40px;padding:0 14px" data-a="selmodo">${selModo?'Listo':'Seleccionar'}</button></div>`;
    h+=`<div id="aLista" style="display:flex;flex-direction:column;gap:10px">${lista(fil)}</div>`;
    /* El botón «Nuevo servicio» ahora vive en el centro del menú inferior (ver pintarNav) */
    const nb=Number((($('pdaBell')||{}).querySelector?.('.pdaBadge,.badge,b,span')||{}).textContent)||0;
    const f=new Date().toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'short',timeZone:'America/Lima'}).replace('.','');
    const s=SEL(),ns=s?s.size:0;
    const fotoA=window.__pdAdminFoto||(()=>{try{return localStorage.getItem('pdAdminFoto')||''}catch(_){return ''}})(),iniA=(String(nom).replace(/^Hola,\s*/i,'').trim().charAt(0)||'A').toUpperCase();
    return {head:`<div class="hd"><button type="button" class="ava" data-a="perfil" aria-label="Mi perfil" style="border:0;padding:0;cursor:pointer${fotoA?`;background-image:url('${E(fotoA)}')`:''}">${fotoA?'':E(iniA)}</button><div style="flex:1 1 0%;min-width:0"><div class="kick" style="color:#6B5E55">${E(f)}</div><div class="h1" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(nom)}</div>${con?`<span class="con ${E(con.className.replace('con','').trim())}"><i></i>${E((con.textContent||'').trim())}</span>`:''}</div><button type="button" class="ib" data-a="act" aria-label="Actualizar">${IC.refresh}</button><button type="button" class="ib" data-a="bell" aria-label="Avisos">${IC.bell}${nb?`<span class="bd">${nb>99?'99+':nb}</span>`:''}</button></div>`,
      body:h,foot:selModo?`<div style="display:flex;gap:10px"><button type="button" class="b" style="flex:1 1 0;height:54px;font-size:16px;${ns===1?'':'opacity:.45'}" data-a="seleditar"${ns===1?'':' disabled'}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>Editar</button><button type="button" class="b" style="flex:1 1 0;height:54px;font-size:16px;${ns?'':'opacity:.45'}" data-a="movfecha"${ns?'':' disabled'}>Fecha</button><button type="button" class="b o" style="flex:1.4 1 0;height:54px;font-size:16px;background:${ns?'#B42318':'#D8CBC1'}" data-a="borrar"${ns?'':' disabled'}>${IC.trash}Eliminar${ns?' '+ns:''}</button></div>${ns>1?'<div style="text-align:center;font-size:13px;color:#6B5E55;margin-top:6px">Para editar, marca un solo pedido</div>':''}`:''};
  }
  function lista(fil){const fin=o=>{const k=fase(o).k;return k==='ok'||k==='no'};const v=fil.slice(0,limite),ac=v.filter(o=>!fin(o)),te=v.filter(fin);
    /* terminados separados por fecha, igual que en el Motorizado */
    /* cada pedido queda en el día en que se creó (no en el que se terminó) */
    te.sort((a,b)=>String(b.creado_en||'').localeCompare(String(a.creado_en||'')));
    const dia=o=>{const t=o.creado_en||o.entregado_en||o.cancelado_en;return t?new Date(t).toLocaleDateString('en-CA',{timeZone:'America/Lima'}):''};
    const hoyK=new Date().toLocaleDateString('en-CA',{timeZone:'America/Lima'}),ayK=new Date(Date.now()-864e5).toLocaleDateString('en-CA',{timeZone:'America/Lima'});
    const tit=k=>k===hoyK?'Hoy':k===ayK?'Ayer':k?new Date(k+'T12:00:00-05:00').toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'short',timeZone:'America/Lima'}).replace('.',''):'Sin fecha';
    const grupos=[];te.forEach(o=>{const k=dia(o);let g=grupos.find(x=>x.k===k);if(!g)grupos.push(g={k,L:[]});g.L.push(o)});
    const secs=(ac.length?`<div class="oSec"><span>En curso</span><span>${ac.length} pedido${ac.length===1?'':'s'}</span></div>`+ac.map(tarjeta).join(''):'')+
      grupos.map(g=>`<div class="oSec" style="margin-top:10px"><span>${E(tit(g.k))}</span><span>${g.L.length} pedido${g.L.length===1?'':'s'}</span></div>`+g.L.map(tarjeta).join('')).join('');
    return fil.length?secs+(fil.length>limite?`<button type="button" class="b mas" data-a="mas">Ver ${Math.min(40,fil.length-limite)} más</button>`:''):`<div class="vac">${q||chip?'No hay pedidos con ese filtro.':'Todavía no hay pedidos.'}</div>`}

  /* =============== MENÚ =============== */
  function menu(){
    const m=$('pdMenu');let h='';
    const top=m&&m.querySelector('.m3Top'),nom=top?(top.querySelector('strong')||{}).textContent||'Admin':'Admin';const foto=window.__pdAdminFoto||'';
    h+=`<button type="button" class="yo" data-a="perfil"><span style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:18px">${E(nom)}</b><span style="font-size:13px;color:#6B5E55">Ver mi perfil</span></span>${IC.chev}</button>`;
    h+=`<div class="fld"><label for="mQ" style="position:absolute;width:1px;height:1px;overflow:hidden">Buscar en el menú</label><input id="mQ" type="search" placeholder="Buscar en el menú" value="${E(mq)}" data-in="mq"></div>`;
    const nP=L().filter(CH[1][2]).length;
    h+=`<div class="tiles"><button type="button" data-t="inicio">${IC.box}Pedidos${nP?`<span class="bd">${nP}</span>`:''}</button><button type="button" data-t="caja">${IC.cash}Cajas</button><button type="button" data-t="sueldo">${IC.wallet}Sueldos</button></div>`;
    h+=`<div id="mG" style="display:flex;flex-direction:column;gap:10px">${grupos()}</div>`;
    h+=`<button type="button" class="b rojo" style="color:#B42318;border-color:#F4C7C3" data-a="salir">${IC.logout}Cerrar sesión</button>`;
    return {head:top2('Pidemás','Menú'),body:h};
  }
  function grupos(){
    const m=$('pdMenu');if(!m)return '<div class="vac">Cargando el menú…</div>';const ql=mq.trim().toLowerCase();let h='';
    m.querySelectorAll('.m3Grp').forEach((g,gi)=>{
      const tit=((g.querySelector('.m3Hd span')||{}).textContent||'').trim();
      const its=[...g.querySelectorAll('.m3It[data-txt]')].map(b=>({t:b.dataset.txt,n:((b.querySelector('span')||b).textContent||'').trim(),bd:((b.querySelector('.pdCtlBdg,.bdg')||{}).textContent||'').trim()})).filter(x=>!ql||x.n.toLowerCase().includes(ql)||tit.toLowerCase().includes(ql));
      if(!its.length)return;const ab=ql||abiertoGr===tit;const tb=its.reduce((s,x)=>s+(Number(x.bd)||0),0);
      h+=`<div class="gr${ab?' ab':''}"><button type="button" class="gh" data-g="${E(tit)}"><span class="ic">${GIC[tit]||IC.list}</span><b>${E(tit)}</b>${tb?`<span class="bd" style="position:static;border:0">${tb}</span>`:`<small>${its.length}</small>`}${IC.chev}</button>${ab?its.map(x=>`<button type="button" class="gi" data-it="${E(x.t)}" data-gk="${E(tit)}"><span>${E(x.n)}</span>${x.bd?`<span class="bd">${E(x.bd)}</span>`:''}${IC.chev}</button>`).join(''):''}</div>`});
    return h||'<div class="vac">No hay nada con ese nombre.</div>';
  }
  function hubVista(h){
    const H2=HUBS[h];if(!H2)return inicio();const ql=mq.trim().toLowerCase();let b='';
    if(h==='h:moto'){try{caja()}catch(_){}try{sueldos()}catch(_){}const t=window.__pdaCajaTotal,ts=window.__pdaSueldoTotal;void t,void ts}
    if(h==='h:mas'){const m=$('pdMenu'),top=m&&m.querySelector('.m3Top'),nom=top?(top.querySelector('strong')||{}).textContent||'Admin':'Admin',foto=window.__pdAdminFoto||'';
      b+=`<button type="button" class="yo" data-a="perfil"><span style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:18px">${E(nom)}</b><span style="font-size:13px;color:#6B5E55">Ver mi perfil</span></span>${IC.chev}</button>`;
      b+=`<div class="fld"><label for="mQ" style="position:absolute;width:1px;height:1px;overflow:hidden">Buscar una opción</label><input id="mQ" type="search" placeholder="Buscar en todo el menú" value="${E(mq)}" data-in="mq"></div>`}
    b+=`<div id="mG" style="display:flex;flex-direction:column;gap:14px">${hubSecs(h)}</div>`;
    if(h==='h:mas')b+=`<button type="button" class="b" style="height:54px;font-size:16px;color:#B42318;border-color:#F4C7C3;background:#FFFFFF" data-a="salir">${IC.logout}Cerrar sesión</button>`;
    return {head:top2('Administración',H2.t),body:b};
  }
  /* Monto que se debe en cada cobro pendiente, para mostrarlo en el menú */
  const DEUDA={
    'yape por confirmar':d=>{const L=d.L||[],EN=d.EN||[];return {n:L.length+EN.length,t:L.reduce((a,x)=>a+(Number(x.monto)||0),0)+EN.reduce((a,x)=>a+(Number(x.pend)||0),0),txt:'por cobrar'}},
    'por cobrar a negocios':d=>{const P=d.P||[];return {n:new Set(P.map(p=>String(p.negocio_id))).size,t:P.reduce((a,p)=>a+(Number(p.costo_delivery)||0),0),txt:'te deben',u:['negocio','negocios']}},
    'por pagar a negocios':d=>{const P=d.P||[];return {n:new Set(P.map(p=>String(p.negocio_id))).size,t:P.reduce((a,p)=>a+(Number(p.subtotal)||0),0),txt:'por pagar',u:['negocio','negocios']}}};
  function deudaDe(k){try{
    if(k==='t:caja'){const t=window.__pdaCajaTotal;return t>0?M(t)+' en cajas':''}
    if(k==='t:sueldo'){const t=window.__pdaSueldoTotal;return t>0?M(t)+' por pagar':''}
    const fn=DEUDA[k];if(!fn||!SEC[k])return '';const c=datos(k,SEC[k].load);if(!c||!c.data)return '';const r=fn(c.data);if(!(r.t>0.004))return '';
    const u=r.u||['cobro','cobros'];return M(r.t)+' '+r.txt+' · '+r.n+' '+(r.n===1?u[0]:u[1])}catch(_){return ''}}
  function hubSecs(h){
    const ql=mq.trim().toLowerCase();let secs=HUBS[h].sec||[];
    if(h==='h:mas'&&ql)secs=NAVK.slice(1).flatMap(k=>HUBS[k].sec.map(([g,its])=>[g||HUBS[k].t,its])).concat([['Caja',SUBK['t:caja']],['Sueldos',SUBK['t:sueldo']]]);
    let o='';
    secs.forEach(([g,its])=>{const L3=its.filter(x=>!ql||x[1].toLowerCase().includes(ql)||String(g).toLowerCase().includes(ql));if(!L3.length)return;
      o+=`<section class="hs">${g?`<div class="lbl" style="margin:0 0 6px 4px">${E(g)}</div>`:''}<div class="hl">${L3.map(([k,n,ic])=>{const at=k.startsWith('t:')?`data-t="${E(k.slice(2))}"`:k.startsWith('a:')?`data-a="${E(k.slice(2))}"`:`data-it="${E(k)}" data-gk="${E(g||HUBS[h].k||HUBS[h].t)}"`;const n2=SUBK[k]?subBd(k):/^[ta]:/.test(k)?0:bdOf(k);return `<button type="button" class="hi" ${at}><span class="ic">${IC[ic]||IC.list}</span><span class="tx">${E(n)}${(()=>{const dd=deudaDe(SUBK[k]&&k==='t:caja'?'yape por confirmar':k);return dd?`<small style="display:block;font-size:13.5px;font-weight:800;color:#B45309;margin-top:2px">${E(dd)}</small>`:''})()}</span>${n2?`<span class="bd">${n2}</span>`:''}${IC.chev}</button>`}).join('')}</div></section>`});
    return o||'<div class="vac">No hay nada con ese nombre.</div>';
  }
  const top2=(k,t,right)=>`<div class="top"><div class="row">${HUBDE[tab]?`<button type="button" class="back2" data-a="hub" aria-label="Volver">${IC.back}</button>`:''}<div class="ttl"><div class="kick" style="color:#6B5E55">${E(k)}</div><div class="h1">${E(t)}</div></div>${right||''}</div></div>`;

  /* =============== CAJAS (rehecha) =============== */
  const D=()=>{try{return db}catch(e){return window.db}};
  const C2={};let sub=null,ignorarPop=false;
  function cargar(k,fn,force){const c=C2[k];if(c&&!force&&(c.busy||Date.now()-c.t<45000))return c;C2[k]={busy:true,t:Date.now(),data:c&&c.data,err:null};
    Promise.resolve().then(fn).then(d=>{C2[k]={t:Date.now(),data:d}},e=>{C2[k]={t:Date.now(),data:c&&c.data,err:String(e&&e.message||e)}}).finally(()=>{key='';pintar()});return C2[k]}
  const CJ={moto:null,pane:'recibir',rec:'',recNota:'',dar:'',darMot:'',darNota:'',msg:'',ok:'',lim:40,abierta:null,q:''};
  async function movsDe(motoId){const rows=[];for(let from=0;;from+=1000){let q=D().from('movimientos_caja').select('id,motorizado_id,pedido_id,tipo,monto,descripcion,creado_en,comprobante_url,revision,revision_nota,esperado,recibido,diferencia,metodo,recibido_confirmado_en');if(motoId)q=q.eq('motorizado_id',motoId);const {data,error}=await q.order('creado_en',{ascending:false}).order('id',{ascending:false}).range(from,from+999);if(error)throw error;rows.push(...(data||[]));if(!data||data.length<1000||rows.length>=100000)break}return rows}
  function datosCaja(force){return cargar('caja',async()=>{const [mr,mv]=await Promise.all([D().from('motorizados').select('id,nombre_completo,telefono,activo').order('nombre_completo'),movsDe()]);if(mr.error)throw mr.error;const by=new Map();mv.forEach(m=>{const k=String(m.motorizado_id);if(!by.has(k))by.set(k,[]);by.get(k).push(m)});return {motos:mr.data||[],by}},force)}
  const CA=()=>window.PdCaja;
  const iniN=n=>E(String(n||'M').trim().split(/\s+/).map(w=>w[0]||'').slice(0,2).join('').toUpperCase());
  const dtl=t=>new Date(t).toLocaleString('es-PE',{timeZone:'America/Lima',day:'2-digit',month:'short',hour:'numeric',minute:'2-digit'}).replace('.','');
  const diaL=t=>new Date(t).toLocaleDateString('es-PE',{timeZone:'America/Lima',weekday:'long',day:'2-digit',month:'short'}).replace('.','');
  function caja(){
    const c=datosCaja(),P=CA();const head=top2('Control de caja','Cajas',`<button type="button" class="ib" data-a="cj:act" aria-label="Actualizar">${IC.refresh}</button>`);
    if(!c.data||!P)return {head,body:c.err?`<div class="err">${E(c.err)}</div>`:'<div class="load">Cargando las cajas…</div>'};
    const bal=m=>P.balance(c.data.by.get(String(m.id))||[]);
    const L2=c.data.motos.filter(m=>m.activo!==false||Math.abs(bal(m))>0.004);const tot=L2.reduce((s,m)=>s+bal(m),0),ab=L2.filter(m=>Math.abs(bal(m))>0.004).length;
    window.__pdaCajaTotal=tot;
    const ql=CJ.q.trim().toLowerCase();const vis=L2.filter(m=>!ql||String(m.nombre_completo||'').toLowerCase().includes(ql)||String(m.telefono||'').includes(ql)).sort((a,b)=>Math.abs(bal(b))-Math.abs(bal(a))||String(a.nombre_completo).localeCompare(String(b.nombre_completo)));
    let h=`<div class="hero2${Math.abs(tot)<0.005?' cero':''}"><div class="k">Efectivo en cajas</div><div class="n">${M(tot)}</div><div class="s">${ab?ab+' de '+L2.length+' motorizado'+(L2.length===1?'':'s')+' tiene'+(ab===1?'':'n')+' efectivo por entregarte':'Todas las cajas están en cero'}</div></div>`;
    h+=`<div class="fld"><label for="cjQ" style="position:absolute;width:1px;height:1px;overflow:hidden">Buscar motorizado</label><input id="cjQ" type="search" placeholder="Buscar motorizado" value="${E(CJ.q)}" data-in="cjq"></div>`;
    h+=`<div id="cjL" style="display:flex;flex-direction:column;gap:10px">${cjFilas()}</div>`;
    if(!CJ.q.trim())h+=subLinks('t:caja','Más de caja');
    return {head,body:h};
  }
  function cjFilas(){const c=C2.caja,P=CA();if(!c||!c.data||!P)return '';const bal=m=>P.balance(c.data.by.get(String(m.id))||[]);const L2=c.data.motos.filter(m=>m.activo!==false||Math.abs(bal(m))>0.004);const ql=CJ.q.trim().toLowerCase();const vis=L2.filter(m=>!ql||String(m.nombre_completo||'').toLowerCase().includes(ql)||String(m.telefono||'').includes(ql)).sort((a,b)=>Math.abs(bal(b))-Math.abs(bal(a))||String(a.nombre_completo).localeCompare(String(b.nombre_completo)));let h='';
    h+=vis.length?vis.map(m=>{const b=bal(m),sp=P.split(c.data.by.get(String(m.id))||[]);const cero=Math.abs(b)<0.005,viejo=!cero&&b>0&&sp.openedAt&&diaK(sp.openedAt)<diaK(Date.now());return `<button type="button" class="tl" data-cm="${E(m.id)}"><span class="ic" style="font-weight:800;font-size:15px;${cero?'background:#F4EEE9;color:#6B5E55':''}">${iniN(m.nombre_completo)}</span><span class="tx"><b>${E(m.nombre_completo||'Motorizado')}</b><span>${cero?'Al día':b<0?'Saldo negativo':viejo?'<span style="color:#9A330A;font-weight:700">Tiene efectivo de días anteriores</span>':'Caja de hoy'}</span></span><b style="font-size:17px;white-space:nowrap;font-variant-numeric:tabular-nums;color:${b<-0.004?'#B42318':cero?'#B9A99D':'#1F1A17'}">${M(b)}</b>${IC.chev}</button>`}).join(''):'<div class="vac">No hay motorizados con ese nombre.</div>';
    return h}
  const diaK=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:'America/Lima'});
  const porDiaA=(L,fd,fila)=>{let k0=null;return L.map(x=>{const v=fd(x),k=v?diaK(String(v).length===10?v+'T12:00:00-05:00':v):'',hd=k!==k0&&k?`<div style="font-size:12.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A;padding:12px 0 6px;border-bottom:1px solid #F1E4DA">${E((k===diaK(Date.now())?'Hoy · ':k===diaK(Date.now()-864e5)?'Ayer · ':'')+diaL(k+'T12:00:00-05:00'))}</div>`:'';k0=k;return hd+fila(x)}).join('')};
  const diaDe=x=>{const m=/· Día (\d{4}-\d{2}-\d{2})/.exec(String(x.descripcion||''));return m?m[1]:diaK(x.creado_en)};
  function porDias(P,cur){const g=new Map();cur.forEach(x=>{const k=diaDe(x);if(!g.has(k))g.set(k,[]);g.get(k).push(x)});
    return [...g.entries()].map(([k,L])=>({k,saldo:P.r2(P.summary(L).balance),recibido:L.some(x=>/· Día \d/.test(String(x.descripcion||''))),n:L.length})).sort((a,b)=>b.k.localeCompare(a.k))}
  const diaTxt=k=>{const d=new Date(k+'T12:00:00-05:00');const hoy=diaK(Date.now()),ay=diaK(Date.now()-864e5);return (k===hoy?'Hoy · ':k===ay?'Ayer · ':'')+d.toLocaleDateString('es-PE',{weekday:'long',day:'2-digit',month:'short',timeZone:'America/Lima'}).replace('.','')};
  function cajaMoto(){
    const c=datosCaja(),P=CA(),m=CJ.moto;if(!m||!c.data||!P)return {head:top3('Cajas','Caja'),body:'<div class="load">Cargando…</div>'};
    const all=c.data.by.get(String(m.id))||[],sp=P.split(all),s=P.summary(sp.current),bal=s.balance;
    const head=top3('Caja de',m.nombre_completo||'Motorizado',`<button type="button" class="ib" data-a="cj:uno" aria-label="Actualizar">${IC.refresh}</button>`);
    const yp=P.r2(sp.current.filter(x=>x.tipo==='ingreso'&&String(x.metodo||'').toLowerCase()==='yape').reduce((a,x)=>a+(Number(x.monto)||0),0));
    const chip=(l,v)=>v>0.004?`<span class="hsc">${l}<b>${M(v)}</b></span>`:'';
    let h='';
    let foot='',hR='',hD='',fR='',fD='',hRev='',CQ=null;
    {
      if(CJ.recBal!==bal){CJ.recBal=bal;CJ.rec=bal>0.004?bal.toFixed(2):''}
      const v=P.r2(Number(String(CJ.rec).replace(',','.'))||0),d=P.r2(v-bal);
      const hint=bal<=0.004?(bal<0?'No hay efectivo por recibir: el saldo es negativo.':'No hay efectivo por recibir en esta caja.'):!(v>0)?'Si te entrega todo, la caja se cierra y empieza una nueva.':v>bal+0.004?'Es más que lo que debe entregarte ('+M(bal)+'). Revisa el monto.':Math.abs(d)<0.005?'Entrega total: la caja queda en S/ 0.00 y empieza una nueva.':'Entrega parcial: quedan '+M(bal-v)+' pendientes.';
      {const li=(k2,v2,c2)=>`<div class="li"><span>${k2}</span><b${c2?` style="color:${c2}"`:''}>${v2}</b></div>`;
        hR+=`<div class="cd"><div class="lbl">Recibir efectivo</div>`+(s.cobros>0.004?li('Cobró',M(s.cobros)):'')+(s.fondos>0.004?li('Le diste',M(s.fondos)):'')+(s.pagos>0.004?li('Pagó compras',' − '+M(s.pagos),'#B42318'):'')+((s.gastos+s.entregas)>0.004?li('Gastos y entregas',' − '+M(s.gastos+s.entregas),'#B42318'):'')+`<div class="li t"><span><b>Te debe entregar</b></span><b style="font-size:17px${bal<-0.004?';color:#B42318':''}">${M(bal)}</b></div>${yp>0.004&&bal>0.004?`<div style="font-size:13px;color:#6B5E55">${M(Math.max(0,bal-yp))} en efectivo · ${M(Math.min(yp,bal))} le llegó por Yape</div>`:''}</div>`}
      const DS=porDias(P,sp.current).filter(d=>Math.abs(d.saldo)>0.004||d.recibido);
      if(DS.length>1)hR+=`<div class="cd"><div class="lbl">Por día</div><div>${DS.map(d=>`<div class="rowb" style="cursor:default"><span class="tx"><b>${E(capS(diaTxt(d.k)))}</b><span>${d.n} movimiento${d.n===1?'':'s'}</span></span>${Math.abs(d.saldo)<0.005?`<span class="pl g">Recibido</span>`:d.saldo<0?`<b style="color:#B42318;white-space:nowrap">${M(d.saldo)}</b>`:`<button type="button" class="b o" style="height:40px;padding:0 14px;font-size:14px;white-space:nowrap;width:auto" data-a="cj:dia:${d.k}">Recibir ${M(d.saldo)}</button>`}</div>`).join('')}</div></div>`;
      {const ds=sp.openedAt?diaK(sp.openedAt):diaK(Date.now()),hs=diaK(Date.now()),ck='cuadre '+m.id+' '+ds;
        const cq=datos(ck,async()=>{const r=await D().rpc('cuadre_cobros_moto',{p_moto:m.id,p_desde:ds,p_hasta:hs});if(r.error)throw r.error;return Array.isArray(r.data)?r.data:[]});
        if(cq.data){const Q=cq.data,esp=P.r2(Q.reduce((a,x)=>a+(Number(x.esperado)||0),0)),reg=P.r2(Q.reduce((a,x)=>a+(Number(x.registrado)||0),0)),dif=P.r2(reg-esp),MAL=Q.filter(x=>Math.abs(Number(x.diferencia)||0)>0.004);
          CQ={dif,n:MAL.length,q:Q.length};hRev+=`<div class="cd"${MAL.length?' style="border-color:#F4C9C4"':''}><div class="row" style="align-items:center"><div style="flex:1 1 0%;min-width:0"><div class="lbl" style="margin:0">Cuadre de cobros</div><span style="font-size:13px;color:#6B5E55">${ds===hs?'Hoy':'Desde '+E(diaTxt(ds).replace(/^(Hoy|Ayer) · /,''))} · pedidos que cobra él en efectivo</span></div>${!Q.length?'':Math.abs(dif)<0.005?'<span class="pl g">Cuadra</span>':`<span class="pl r">${dif<0?'Faltan ':'Sobran '}${M(Math.abs(dif))}</span>`}</div>
            ${Q.length?`<div class="li"><span>Debía cobrar · ${Q.length} pedido${Q.length===1?'':'s'}</span><b>${M(esp)}</b></div><div class="li"><span>Registró cobrado</span><b>${M(reg)}</b></div>${MAL.length?`<div style="font-size:13.5px;font-weight:800;color:#9B1C1C;margin-top:4px">Revisa ${MAL.length===1?'este pedido':'estos pedidos'}</div>${MAL.map(x=>`<div class="li" style="align-items:flex-start"><span>${E('#'+x.ref)} · ${E(x.cliente||'')}<br><small style="color:#6B5E55">Debía ${M(x.esperado)} · registró ${M(x.registrado)}</small></span><b style="color:#B42318;white-space:nowrap">${Number(x.diferencia)<0?'−':'+'}${M(Math.abs(Number(x.diferencia)))}</b></div>${Number(x.diferencia)<-0.004?`<button type="button" class="b" style="height:38px;font-size:13.5px;margin:-2px 0 6px" data-a="cj:efe:${E(x.pedido_id)}:${P.r2(-Number(x.diferencia))}">Me lo dio en efectivo · ${M(-Number(x.diferencia))}</button>`:''}`).join('')}`:''}`:'<div style="font-size:14px;color:#6B5E55">Todavía no entregó pedidos que deba cobrar en efectivo.</div>'}
            <div style="font-size:12.5px;color:#6B5E55;line-height:1.4">No incluye los pedidos que cobra Pidemás (Yape o al final): esos están en «Por cobrar».</div></div>`}
        else if(cq.err)hRev+=`<div class="cd" style="font-size:14px;color:#6B5E55">No se pudo cargar el cuadre de cobros.</div>`}
      if(bal>0.004)hR+=`<div class="cd"><div class="fld" style="margin:0"><label for="cjR">¿Cuánto te entrega?</label><div class="qa"><input id="cjR" inputmode="decimal" placeholder="0.00" value="${E(CJ.rec)}" data-in="cjrec">${Math.abs(v-bal)>0.004?`<button type="button" data-cjtodo="1">Todo ${M(bal)}</button>`:''}</div></div><div style="font-size:13.5px;color:#6B5E55;line-height:1.45" id="cjHint">${E(hint)}</div>${CJ.verNota||CJ.recNota?fld2('cjRN','Observación','cjrecn',CJ.recNota,'Ej. Entregó por Yape'):'<button type="button" data-cjnota="1" style="align-self:flex-start;border:0;background:none;padding:2px 0;color:#9A330A;font-weight:700;font-size:14px;cursor:pointer;font-family:inherit">Agregar observación</button>'}</div>`;
      else hR+=`<div class="cd" style="align-items:center;text-align:center;color:#6B5E55;font-size:14.5px">${bal<0?'El saldo es negativo: no hay efectivo por recibir.':'No hay efectivo por recibir. Cuando cobre, aparecerá aquí.'}</div>`;
      const puede=bal>0.004&&v>0&&v<=bal+0.004;const dif=bal>0.004&&v>0&&Math.abs(d)>=0.005;
      fR=`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="cj:recibir"${puede?'':' disabled'}>${Math.abs(d)<0.005&&v>0?'Recibir caja completa · '+M(v):v>0&&v<bal?'Recibir entrega parcial · '+M(v):'Registrar entrega'}</button>`;
    }
    {
      hD+=(()=>{const nD=Number(String(CJ.dar||'').replace(',','.'))||0,n1=E(String(m.nombre_completo||'el motorizado').split(' ')[0]);
        return `<div class="cd" style="gap:12px;border:1.5px solid #EBB896;box-shadow:0 2px 10px rgba(196,65,12,.06)"><span style="font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A">Darle dinero a ${n1}</span><span style="display:block;margin-top:-4px;font-size:14px;line-height:1.4;color:#6B5E55">Se suma a su caja y le llega un aviso para confirmar.</span>`+
          `<div class="fld" style="margin:0"><label for="cjD">¿Cuánto le das?</label><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:8px">${[20,50,100,200].map(x=>`<button type="button" data-dq="${x}" style="height:48px;border-radius:14px;border:1.5px solid ${nD===x?'#1F1A17':'#F1E4DA'};background:${nD===x?'#F4EEE9':'#FFFFFF'};color:#1F1A17;font:800 15.5px PdInter,Inter,system-ui,sans-serif;cursor:pointer">S/ ${x}</button>`).join('')}</div><div style="position:relative"><span style="position:absolute;left:14px;top:50%;transform:translateY(-50%);font-weight:800;color:#6B5E55;pointer-events:none">S/</span><input id="cjD" inputmode="decimal" placeholder="Otro monto" value="${E(CJ.dar)}" data-in="cjdar" style="padding-left:42px;font-weight:700"></div></div>`})()+`<div class="fld"><label>Motivo</label><div class="chips" style="flex-wrap:wrap">${['Sencillo para vueltos','Para compra','Para encomienda','Otro'].map(x=>`<button type="button" data-mot="${E(x)}" class="${CJ.darMot===x?'on':''}">${E(x)}</button>`).join('')}</div></div>${CJ.darMot==='Otro'?fld2('cjDN','Detalle del motivo','cjdarn',CJ.darNota,'Escribe el motivo'):''}
        ${/compra|encomienda/i.test(CJ.darMot||'')?(()=>{const mid=CJ.moto&&CJ.moto.id;if(mid&&CJ.darPedsMoto!==mid&&!CJ.darPedsBusy){CJ.darPedsBusy=true;D().from('pedidos').select('id,tipo_servicio,estado,nombre_cliente,lugar_compra,detalle_compra,costo_delivery,subtotal,compra_adelanto,compras_recojo,creado_en,entregado_en,cobra').eq('motorizado_id',mid).not('estado','in','(cancelado,anulado,rechazado)').order('creado_en',{ascending:false}).limit(60).then(r=>{const lim=Date.now()-5*864e5;CJ.darPeds=(r.data||[]).filter(x=>(!/^(entregado|completado|finalizado)$/i.test(String(x.estado||''))||new Date(x.entregado_en||x.creado_en).getTime()>=lim)).filter(x=>/compra|encomienda/i.test(String(x.tipo_servicio||''))||(Array.isArray(x.compras_recojo)&&x.compras_recojo.length));const ids=CJ.darPeds.map(x=>x.id);const fin=()=>{CJ.darPedsMoto=mid;CJ.darPedsBusy=false;key='';pintar()};
            if(!ids.length){fin();return}
            D().from('movimientos_caja').select('pedido_id,tipo,monto,descripcion').eq('motorizado_id',mid).in('pedido_id',ids).then(r2=>{(r2.data||[]).forEach(mv=>{const x=CJ.darPeds.find(y=>y.id===mv.pedido_id);if(!x)return;const d=String(mv.descripcion||'');
              if(mv.tipo==='retiro'&&/^\s*pago de compra/i.test(d))x._gasto=P.r2((x._gasto||0)+(Number(mv.monto)||0));
              if(mv.tipo==='ingreso'&&/^\s*ingreso de administrador/i.test(d))x._dado=P.r2((x._dado||0)+(Number(mv.monto)||0))});fin()},fin)},()=>{CJ.darPedsBusy=false})}
          const L=CJ.darPedsMoto===mid?(CJ.darPeds||[]):null,tip=/encomienda/i.test(CJ.darMot)?'encomienda':'compra',LL=L&&L.filter(x=>String(x.tipo_servicio||'').toLowerCase().includes(tip)||(tip==='compra'&&Array.isArray(x.compras_recojo)&&x.compras_recojo.length));
          return `<div class="fld"><label>¿Para qué ${tip}?</label>${L==null?'<span style="font-size:14px;color:#6B5E55">Buscando sus pedidos…</span>':LL.length?LL.map(x=>{const on=CJ.darPed===x.id;return `<button type="button" data-dped="${E(x.id)}" style="display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer;padding:10px 12px;border-radius:14px;border:1.5px solid ${on?'#C4410C':'#F1E4DA'};background:${on?'#FFF4EC':'#fff'};margin-top:6px"><b style="font-size:15px">${E(ref(x.id))} · ${E(x.nombre_cliente||'Cliente')}${/^(entregado|completado|finalizado)$/i.test(String(x.estado||''))?` <span style="font-size:12px;font-weight:800;color:#15803D;background:#E8F5EC;border-radius:999px;padding:2px 8px;margin-left:4px">Ya entregada ${E(fch(x.entregado_en||x.creado_en))}</span>`:''}</b><span style="font-size:13px;color:#6B5E55">${E((Array.isArray(x.compras_recojo)&&x.compras_recojo.length?'Recojo y entrega · '+x.compras_recojo.map(c=>c&&c.nombre).filter(Boolean).join(', '):[x.lugar_compra,String(x.detalle_compra||'').slice(0,60)].filter(Boolean).join(' · '))||tip)} · delivery ${M(Number(x.costo_delivery)||0)}${Number(x.compra_adelanto)>0?' · ya le diste '+M(Number(x.compra_adelanto)):''}</span>${x._gasto>0?`<span style="font-size:13.5px;font-weight:700;color:${x.cobra!=='moto'&&P.r2(x._gasto-(x._dado||0))>0?'#B42318':'#15803D'}">Pagó de su caja ${M(x._gasto)}${x._dado>0?' · ya le diste '+M(x._dado):''}${x.cobra!=='moto'?(P.r2(x._gasto-(x._dado||0))>0?' · Pidemás le debe '+M(P.r2(x._gasto-(x._dado||0))):' · ya está cuadrado'):' · lo recupera con el cobro al cliente'}</span>`:''}</button>`}).join(''):`<span style="font-size:14px;color:#B42318">No tiene ${tip==='compra'?'compras':'encomiendas'} en curso ni terminadas en los últimos 5 días.</span>`}</div>`})():''}
        <div class="fld"><label>¿Cómo se lo das?</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:#F4EEE9">${[['Efectivo','Efectivo'],['Yape','Yape']].map(([x,lb])=>`<button type="button" data-dmet="${x}" aria-pressed="${CJ.darMet===x}" style="height:46px;border:0;border-radius:11px;background:${CJ.darMet===x?'#FFFFFF':'transparent'};box-shadow:${CJ.darMet===x?'0 1px 4px rgba(31,26,23,.15)':'none'};color:${CJ.darMet===x?'#1F1A17':'#6B5E55'};font:800 15px PdInter,Inter,system-ui,sans-serif;cursor:pointer">${lb}</button>`).join('')}</div></div>
        ${CJ.darMet?`<div style="font-size:13px;color:#6B5E55;line-height:1.4">Le llegará un aviso para <b>confirmar en su app</b> que recibió el ${CJ.darMet==='Yape'?'Yape':'efectivo'}. Así queda la constancia.</div>`:''}</div>`;
      fD=`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="cj:dar">${Number(String(CJ.dar).replace(',','.'))>0?'Darle '+M(Number(String(CJ.dar).replace(',','.')))+(CJ.darMet?' por '+CJ.darMet:''):'Darle efectivo'}</button>`;
    }
    {const PEND=sp.current.filter(x=>x.tipo==='ingreso'&&x.metodo&&!x.recibido_confirmado_en&&!x.comprobante_url&&/^\s*ingreso de administrador/i.test(String(x.descripcion||'')));
      if(PEND.length)hRev+=`<div class="cd"><div class="lbl">Le diste · falta que confirme</div>${PEND.map(x=>`<div class="li" style="align-items:flex-start"><span>${E(String(x.descripcion||'').replace(/^\s*ingreso de administrador\s*·\s*/i,'').replace(/\s*·\s*PENDIENTE DE CONFIRMAR.*$/i,''))}<br><small style="color:#6B5E55">${E(dtl(x.creado_en))} · le llega un recordatorio cada 20 min</small></span><b style="white-space:nowrap">${M(Number(x.monto_pendiente!=null?x.monto_pendiente:x.monto)||0)}</b></div>`).join('')}</div>`;
      const nRev=(CQ?CQ.n:0)+PEND.length;
      if(!hRev)hRev=`<div class="cd" style="align-items:center;text-align:center;color:#6B5E55;font-size:14.5px">Todo en orden: no hay nada que revisar.</div>`;
      const st2=(k2,v2,col,sub2)=>`<div class="cd" style="gap:2px;padding:14px"><span style="font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:${col||'#9A330A'}">${k2}</span><b style="font-size:24px;letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:${col||'#1F1A17'}">${v2}</b>${sub2?`<span style="font-size:12.5px;color:#6B5E55">${sub2}</span>`:''}</div>`;
      const cdq=!CQ||!CQ.q?st2('Cobros','—','#6B5E55','Sin cobros en efectivo'):Math.abs(CQ.dif)<0.005?st2('Cobros','Cuadra','#15803D',CQ.q+' pedidos'):st2(CQ.dif<0?'Faltan':'Sobran',M(Math.abs(CQ.dif)),CQ.dif<0?'#B42318':'#15803D','En '+CQ.n+' pedido'+(CQ.n===1?'':'s'));
      const top=`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">`+st2(bal<-0.004?'Saldo negativo':'En su caja',M(bal),bal<-0.004?'#B42318':null,sp.openedAt?'Desde '+E(dtl(sp.openedAt)):'Caja nueva')+cdq+`</div>`+
        `<div class="seg" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[['recibir','Recibir'],['dar','Darle'],['revisar','Revisar'+(nRev?' '+nRev:'')],['historial','Historial']].map(([k2,t2])=>`<button type="button" data-cp="${k2}" class="${CJ.pane===k2?'on':''}"${k2==='revisar'&&nRev?' style="color:#B42318"':''}>${t2}</button>`).join('')}</div>`;
      h=top+h;
      const on=k=>CJ.pane===k;h+=`<div data-pane="recibir" style="display:${on('recibir')?'contents':'none'}">${hR}</div><div data-pane="dar" style="display:${on('dar')?'contents':'none'}">${hD}</div><div data-pane="revisar" style="display:${on('revisar')?'contents':'none'}">${hRev}</div>`;
      foot=fR.replace('<button type="button" class="b o" style="','<button type="button" data-pane="recibir" class="b o" style="'+(on('recibir')?'':'display:none;'))+fD.replace('<button type="button" class="b o" style="','<button type="button" data-pane="dar" class="b o" style="'+(on('dar')?'':'display:none;'))}
    if(CJ.msg)h+=`<div class="err">${E(CJ.msg)}</div>`;if(CJ.ok)h+=`<div class="msgok">${E(CJ.ok)}</div>`;
    const h0=h.length;const cur=sp.current;let last='';
    /* cobros del servicio: solo «Delivery», sin total / pagó con / vuelto */
    const cjDesc=(x,P)=>{const d=String(x.descripcion||'');if(x.tipo==='ingreso'&&/^\s*cobro de (recojo|delivery|pedido|entrega|servicio)/i.test(d)&&!/producto|compra/i.test(d))return 'Delivery';return P.clean(x)};
    const fila=(x,del)=>{const k=P.kind(x),a=P.amount(x),inc=x.tipo==='ingreso',rv=(x.tipo==='retiro'&&x.pedido_id&&/^PAGO DE (COMPRA|ENCOMIENDA)/i.test(String(x.descripcion||''))&&x.revision!=='rechazado')?'':String(x.revision||'');
      return `<div class="mv"><span class="ic" style="background:${inc?'#FDEBDF':'#F6EFE9'};color:${inc?'#C4410C':'#6B5E55'}">${inc?IC.cash:IC.wallet}</span><span class="tx"><b>${E(P.LABEL[k]||'Movimiento')}${rv==='pendiente'?' <span class="pl m">Por revisar</span>':rv==='rechazado'?' <span class="pl r">Rechazado</span>':rv==='aprobado'?' <span class="pl g">Aprobado</span>':''}</b><span>${E(cjDesc(x,P))} · ${E(hora(x.creado_en))}${x.pedido_id?' · '+E(ref(x.pedido_id)):''}</span>${x.metodo==='efectivo'?`<span>${x.recibido_confirmado_en?'<span class="pl g">Confirmó que lo recibió</span>':'<span class="pl m">Falta que confirme</span>'}</span>`:''}${x.comprobante_url?`<span><a href="${E(x.comprobante_url)}" target="_blank" rel="noopener" style="color:#C4410C;font-weight:700">${x.metodo==='yape'?'Ver captura del Yape':'Ver comprobante'}</a>${rv==='pendiente'&&del?` · <a href="#" data-rv="aprobado:${E(x.id)}" style="color:#0F5E2E;font-weight:700">Aprobar</a> · <a href="#" data-rv="rechazado:${E(x.id)}" style="color:#B42318;font-weight:700">Rechazar</a>`:''}</span>`:''}</span><span class="am">${inc?'+':'−'} ${M(a)}</span>${del?`<button type="button" class="ib" style="width:34px;height:34px;flex:0 0 34px;color:#B42318" data-del="${E(x.id)}"${del==='c'?' data-cerrada="1"':''} aria-label="Borrar movimiento">${IC.x}</button>`:''}</div>`};
    const grp=(L2,del)=>{last='';return L2.map(x=>{const k=diaL(x.creado_en);const t=k!==last?`<div class="lbl" style="margin:10px 0 0">${E(k)}</div>`:'';last=k;return t+fila(x,del)}).join('')};
    {const FL={todos:()=>true,entradas:x=>x.tipo==='ingreso',salidas:x=>x.tipo!=='ingreso'},fk=FL[CJ.fil]?CJ.fil:'todos',L=cur.filter(FL[fk]);
      const nE=cur.filter(FL.entradas).length,nS=cur.length-nE;
      const fila2=(x,del)=>{const k=P.kind(x),a=P.amount(x),inc=x.tipo==='ingreso',rv=(x.tipo==='retiro'&&x.pedido_id&&/^PAGO DE (COMPRA|ENCOMIENDA)/i.test(String(x.descripcion||''))&&x.revision!=='rechazado')?'':String(x.revision||'');
        return `<div class="mv2"><span class="ic" style="background:${inc?'#E9F6EE':'#F6EFE9'};color:${inc?'#15803D':'#6B5E55'}">${inc?IC.cash:IC.wallet}</span><span class="tx"><b>${E(P.LABEL[k]||'Movimiento')}${rv==='pendiente'?' <span class="pl m" style="height:22px;font-size:12px">Por revisar</span>':rv==='rechazado'?' <span class="pl r" style="height:22px;font-size:12px">Rechazado</span>':''}</b><span>${E(cjDesc(x,P))} · ${E(hora(x.creado_en))}${x.pedido_id?' · '+E(ref(x.pedido_id)):''}${x.metodo==='efectivo'&&!x.recibido_confirmado_en?' · <span style="color:#9A330A">falta que confirme</span>':''}</span>${x.comprobante_url?`<span><a href="${E(x.comprobante_url)}" target="_blank" rel="noopener" style="color:#9A330A;font-weight:700">${x.metodo==='yape'?'Ver captura del Yape':'Ver comprobante'}</a>${rv==='pendiente'&&del?` · <a href="#" data-rv="aprobado:${E(x.id)}" style="color:#0F5E2E;font-weight:700">Aprobar</a> · <a href="#" data-rv="rechazado:${E(x.id)}" style="color:#B42318;font-weight:700">Rechazar</a>`:''}</span>`:''}</span><span class="am ${inc?'in':'out'}">${inc?'+':'−'} ${M(a)}</span>${del?`<button type="button" class="x" data-del="${E(x.id)}"${del==='c'?' data-cerrada="1"':''} aria-label="Borrar movimiento">${IC.x}</button>`:''}</div>`};
      const grp2=(LL,del)=>{const g=new Map();LL.forEach(x=>{const k=diaK(x.creado_en);if(!g.has(k))g.set(k,[]);g.get(k).push(x)});return [...g].map(([k,G])=>{const st=P.r2(G.reduce((a,x)=>a+(x.tipo==='ingreso'?1:-1)*P.amount(x),0));return `<div class="dh"><span>${E(diaTxt(k))}</span><b>${st>=0?'+':'−'} ${M(Math.abs(st))}</b></div>`+G.map(x=>fila2(x,del)).join('')}).join('')};
      h+=`<div class="cd"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="lbl" style="margin:0">Movimientos</div><span class="cnt">${cur.length}</span></div>${cur.length?`<div class="fx">${[['todos','Todos',cur.length],['entradas','Entradas',nE],['salidas','Salidas',nS]].map(([k2,t,n])=>`<button type="button" class="${fk===k2?'on':''}" data-cjf="${k2}">${t} · ${n}</button>`).join('')}</div><div class="fade">${L.length?grp2(L.slice(0,CJ.lim),true):'<div style="color:#6B5E55;font-size:14px;padding:8px 0">Nada en este filtro.</div>'}</div>${L.length>CJ.lim?`<button type="button" class="b" data-a="cj:mas">Ver ${L.length-CJ.lim} más</button>`:''}`:'<div style="color:#6B5E55;font-size:14.5px">Sin movimientos desde la última entrega.</div>'}</div>`;
      const cl=sp.closed;
      h+=`<div class="cd"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="lbl" style="margin:0">Cajas entregadas</div><span class="cnt">${cl.length}</span></div><div>${cl.length?cl.slice(0,CJ.clAll?15:3).map((x,i)=>{const amt=P.amount(x.closer),rs=P.kind(x.closer)==='reinicio',df=Number(x.closer.diferencia)||0,ab=CJ.abierta===i;return `<button type="button" class="rowb" data-cl="${i}"><span class="tx"><b>${rs?'Reinicio de caja':'Entregó '+M(x.closer.recibido!=null?x.closer.recibido:amt)}${df<-0.004?' <span class="pl r" style="height:22px;font-size:12px">Faltó '+M(-df)+'</span>':df>0.004?' <span class="pl g" style="height:22px;font-size:12px">Sobró '+M(df)+'</span>':''}</b><span>${E(dtl(x.closer.creado_en))} · ${x.summary.count} movimientos</span></span>${ab?IC.x:IC.chev}</button>${ab?`<div style="padding:0 0 8px 6px">${x.movs.length?grp2(x.movs,'c'):'<div style="color:#6B5E55">Sin movimientos.</div>'}</div>`:''}`}).join(''):'<div style="color:#6B5E55;font-size:14px">Todavía no entrega ninguna caja.</div>'}</div>${cl.length>3?`<button type="button" class="vmas" style="display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;height:auto;margin:12px 0 2px;padding:0 16px;background:#fff;background-image:none;border:1px solid #E9DFD6;border-radius:14px;color:#1F1A17;font-family:inherit;font-size:16px;font-weight:700;line-height:1.2;box-shadow:none;cursor:pointer;-webkit-appearance:none;appearance:none" data-cjh="clall">${CJ.clAll?'Ver menos':'Ver más ('+(Math.min(cl.length,15)-3)+')'}</button>`:''}</div>`;
      h+=`<div class="cd"><div><button type="button" class="rowb" data-cjh="corr"><span class="tx"><b>Borrados y cambios</b><span>Correcciones hechas en esta caja</span></span>${CJ.hist==='corr'?IC.x:IC.chev}</button>${CJ.hist==='corr'?`<div class="fade">${CJ.corr&&CJ.corr.moto===String(m.id)?(CJ.corr.L.length?porDiaA(CJ.corr.L,x=>x.creado_en,x=>{const a=x.antes||{},dd=x.despues||{},bor=x.accion==='borrado',mot=(String(a.descripcion||'').match(/· BORRADO: (.+)$/)||[])[1]||'';return `<div class="mv2"><span class="tx"><b>${bor?'Borrado':'Editado'} · ${E(String(a.descripcion||'').replace(/ · BORRADO: .+$/,'').slice(0,70))}</b><span>${bor?M(Number(a.monto)||0)+(mot?' · Motivo: '+E(mot):''):M(Number(a.monto)||0)+' → '+M(Number(dd.monto)||0)} · ${E(dtl(x.creado_en))} · ${x.es_admin?'Pidemás':'Motorizado'}</span></span></div>`}):'<div style="color:#6B5E55;font-size:14px;padding:6px 0">Sin correcciones.</div>'):'<div style="color:#6B5E55;font-size:14px;padding:6px 0">Cargando…</div>'}</div>`:''}</div></div>`;
    }
    h=h.slice(0,h0)+`<div data-pane="historial" style="display:${CJ.pane==='historial'?'contents':'none'}">`+h.slice(h0)+`</div>`;
    return {head,body:h,foot};
  }
  const fld2=(id,l,k,v,ph)=>`<div class="fld"><label for="${id}">${l}</label><input id="${id}" value="${E(v??'')}" data-in="${k}"${ph?` placeholder="${E(ph)}"`:''} maxlength="200"></div>`;
  const top3=(k,t,right)=>`<div class="top"><div class="row"><button type="button" class="back2" data-a="volver" aria-label="Volver">${IC.back}</button><div class="ttl"><div class="kick" style="color:#6B5E55">${E(k)}</div><div class="h1">${E(t)}</div></div>${right||''}</div></div>`;
  async function recargaMoto(){const c=C2.caja;if(!c||!c.data||!CJ.moto)return;try{c.data.by.set(String(CJ.moto.id),await movsDe(CJ.moto.id))}catch(e){CJ.msg='No se pudo actualizar: '+(e.message||e)}key='';pintar()}
  async function cajaAccion(A,el){
    const P=CA(),m=CJ.moto,c=C2.caja;if(!P||!m||!c||!c.data)return;CJ.msg='';CJ.ok='';
    const bal=P.r2(P.balance(c.data.by.get(String(m.id))||[])),nom=m.nombre_completo||'este motorizado';
    const conf=t=>pregunta(t);
    if(A==='cj:corr'){const {data,error}=await D().from('movimientos_caja_historial').select('accion,antes,despues,es_admin,creado_en').eq('motorizado_id',m.id).order('creado_en',{ascending:false}).limit(100);if(error){CJ.msg='No se pudo cargar: '+error.message;return}
      CJ.corr={moto:String(m.id),L:(data||[]).filter(x=>!(x.accion==='editado'&&/· BORRADO: /.test(String((x.despues||{}).descripcion||''))))};return}
    if(A==='cj:recibir'){const v=P.r2(Number(String(CJ.rec).replace(',','.'))||0),note=CJ.recNota.trim();
      if(!(v>0)||v>bal+0.004){CJ.msg='Revisa el monto.';return}
      if(/^\d+([.,]\d+)?$/.test(note)){CJ.msg='En Observación escribiste solo un número. Si es lo que te entrega, escríbelo en «Monto que te entrega».';return}
      const total=Math.abs(v-bal)<0.005;
      if(!(await conf((total?'¿Recibir la caja completa de ':'¿Registrar entrega parcial de ')+nom+' por '+M(v)+'?')))return;
      const q=await D().from('movimientos_caja').insert(Object.assign({motorizado_id:m.id,tipo:'retiro',monto:v,descripcion:(total?'LIQUIDACIÓN DE CAJA':'ENTREGA PARCIAL DE CAJA')+(note?' · '+note:'')},total?{esperado:bal,recibido:v,diferencia:0}:{})).select('id');
      if(q.error||!q.data||!q.data.length){CJ.msg='No se pudo registrar: '+(q.error?q.error.message:'Supabase no confirmó el registro.');return}
      CJ.rec='';CJ.recNota='';await recargaMoto();CJ.ok=total?'Caja recibida. Empieza una caja nueva.':'Entrega parcial registrada.';return}
    /* cobro que el motorizado no registró pero ya te dio en efectivo: queda cobrado y entregado (su caja no cambia) */
    if(A.startsWith('cj:efe:')){const [,,pid,mt]=A.split(':'),v=P.r2(Number(mt));if(!pid||!(v>0.004))return;const rf='#'+pid.slice(0,8).toUpperCase();
      if(!(await conf('¿'+nom+' ya te dio en efectivo '+M(v)+' del pedido '+rf+'? Se registra como cobrado y entregado a ti; su caja no cambia.')))return;
      const t=Date.now();const q=await D().from('movimientos_caja').insert([{motorizado_id:m.id,pedido_id:pid,tipo:'ingreso',monto:v,descripcion:'Cobro en efectivo · total '+M(v)+' · registrado por el admin',creado_en:new Date(t).toISOString()},{motorizado_id:m.id,pedido_id:pid,tipo:'retiro',monto:v,descripcion:'Entregó al admin en efectivo · '+rf,creado_en:new Date(t+1000).toISOString()}]).select('id');
      if(q.error||!q.data||q.data.length<2){CJ.msg='No se pudo registrar: '+(q.error?q.error.message:'Supabase no confirmó el registro.');return}
      Object.keys(C2).filter(k=>k.startsWith('s:cuadre ')).forEach(k=>delete C2[k]);await recargaMoto();CJ.ok='Listo: '+rf+' queda cobrado y entregado.';return}
    if(A.startsWith('cj:dia:')){const k=A.slice(7),D2=porDias(P,P.split(c.data.by.get(String(m.id))||[]).current).find(d=>d.k===k);if(!D2||!(D2.saldo>0.004)){CJ.msg='Ese día no tiene efectivo por recibir.';return}const v=P.r2(Math.min(D2.saldo,bal));if(!(v>0.004)){CJ.msg='No hay efectivo por recibir en esta caja.';return}
      /* Si es el día más antiguo de la caja, se cierra la caja de ESE día (con la hora de su último movimiento):
         los movimientos de los días siguientes quedan en la caja abierta. Si no, queda como entrega parcial. */
      const curL=P.split(c.data.by.get(String(m.id))||[]).current,diasOrd=[...new Set(curL.map(diaDe))].sort(),masAntiguo=diasOrd[0]===k;
      const delDia=curL.filter(x=>diaDe(x)===k),ultimo=delDia.reduce((t,x)=>{const d=new Date(x.creado_en||x.created_at||0).getTime();return d>t?d:t},0);
      const cierra=masAntiguo&&ultimo>0,total=cierra||Math.abs(v-bal)<0.005;
      if(!(await conf('¿Recibir la caja del '+diaTxt(k).replace(/^(Hoy|Ayer) · /,'')+' de '+nom+' por '+M(v)+'?\nLos demás días quedan como están.')))return;
      const q=await D().from('movimientos_caja').insert(Object.assign({motorizado_id:m.id,tipo:'retiro',monto:v,descripcion:(total?'LIQUIDACIÓN DE CAJA':'ENTREGA PARCIAL DE CAJA')+' · Día '+k},total?{esperado:v,recibido:v,diferencia:0}:{},cierra?{creado_en:new Date(ultimo+1).toISOString()}:{})).select('id');
      if(q.error||!q.data||!q.data.length){CJ.msg='No se pudo registrar: '+(q.error?q.error.message:'Supabase no confirmó el registro.');return}
      CJ.rec='';await recargaMoto();CJ.ok='Caja del '+diaTxt(k).replace(/^(Hoy|Ayer) · /,'')+' recibida · '+M(v)+'.'+(total?' La caja queda en S/ 0.00.':'');return}
    if(A==='cj:dif'){const v=P.r2(Number(String(CJ.rec).replace(',','.'))||0),d=P.r2(v-bal);if(!(v>0)||Math.abs(d)<0.005)return;
      if(!(await conf('¿Cerrar la caja de '+nom+'?\nEl sistema esperaba '+M(bal)+' y te entregó '+M(v)+'. '+(d<0?'Faltan ':'Sobran ')+M(Math.abs(d))+'. La caja queda en S/ 0.00 y empieza una nueva.')))return;
      const note=CJ.recNota.trim();
      const q=await D().from('movimientos_caja').insert({motorizado_id:m.id,tipo:'retiro',monto:bal>0?bal:v,descripcion:'LIQUIDACIÓN DE CAJA · '+(d<0?'faltante ':'sobrante ')+M(Math.abs(d))+(note?' · '+note:''),esperado:bal,recibido:v,diferencia:d}).select('id');
      if(q.error||!q.data||!q.data.length){CJ.msg='No se pudo registrar: '+(q.error?q.error.message:'Supabase no confirmó el registro.');return}
      if(d<0&&window.PdSueldo&&(await conf('¿Descontar el faltante de '+M(-d)+' del sueldo de '+nom+'?'))){const S=window.PdSueldo,f=S.todayIso();const r=await D().from('control_sueldos').insert({motorizado_id:m.id,fecha:f,tipo:'descuento',monto:P.r2(-d),descripcion:'Descuento faltante de caja',periodo:S.periodOf(f).key});if(r.error)(window.pdAviso||alert)('La caja se cerró, pero no se pudo crear el descuento: '+r.error.message)}
      CJ.rec='';CJ.recNota='';await recargaMoto();CJ.ok='Caja cerrada con '+(d<0?'faltante':'sobrante')+' de '+M(Math.abs(d))+'.';return}
    if(A==='cj:dar'){const v=P.r2(Number(String(CJ.dar).replace(',','.'))||0),note=(CJ.darMot==='Otro'?CJ.darNota:CJ.darMot).trim();
      if(!(v>0)){CJ.msg='Escribe el monto que le das.';return}if(!note){CJ.msg='Elige o escribe el motivo.';return}
      const paraPed=/compra|encomienda/i.test(CJ.darMot||''),pedSel=paraPed?(CJ.darPeds||[]).find(x=>x.id===CJ.darPed):null;
      if(paraPed&&!pedSel){CJ.msg='Elige para qué '+(/encomienda/i.test(CJ.darMot)?'encomienda':'compra')+' le das el dinero.';return}
      if(!CJ.darMet){CJ.msg='Elige cómo se lo das: efectivo o Yape.';return}
      if(window.__pdDarBusy)return;
      {const dup=window.pdDupDar?await window.pdDupDar(m.id,v):null;if(dup&&!(await conf(window.pdDupMsg(dup,v,nom))))return}
      if(window.__pdDarBusy)return;window.__pdDarBusy=true;setTimeout(()=>{window.__pdDarBusy=false},5000);
      const url=null;
      const q=await D().from('movimientos_caja').insert({motorizado_id:m.id,pedido_id:pedSel?pedSel.id:null,tipo:'ingreso',monto:v,descripcion:'INGRESO DE ADMINISTRADOR · '+note+(pedSel?' '+ref(pedSel.id)+(/^(entregado|completado|finalizado)$/i.test(String(pedSel.estado||''))?' (ya entregada)':''):'')+' · '+CJ.darMet,metodo:CJ.darMet==='Yape'?'yape':'efectivo',comprobante_url:url});
      if(q.error){CJ.msg='No se pudo registrar: '+q.error.message;return}
      let extra='';const pedFin=pedSel&&/^(entregado|completado|finalizado)$/i.test(String(pedSel.estado||''));if(pedFin)extra=' Quedó anotado para '+ref(pedSel.id)+' (ya entregada).';if(pedSel&&!pedFin){const na=P.r2((Number(pedSel.compra_adelanto)||0)+v),u=await D().from('pedidos').update({compra_adelanto:na}).eq('id',pedSel.id);
        if(u.error)extra=' Ojo: no se pudo anotar en el pedido ('+u.error.message+').';else{pedSel.compra_adelanto=na;extra=' En el pedido '+ref(pedSel.id)+' quedó: cobrar al cliente '+M(na)+' de la '+(/encomienda/i.test(CJ.darMot)?'encomienda':'compra')+' + delivery '+M(Number(pedSel.costo_delivery)||0)+'.'}}
      const met=CJ.darMet;CJ.dar='';CJ.darMot='';CJ.darNota='';CJ.darMet='';CJ.darCap=null;CJ.darPed='';await recargaMoto();CJ.ok='Le diste '+M(v)+' ('+met+'). Le llegó un aviso: se suma a su caja cuando confirme que lo recibió.'+extra;return}
  }
  async function cajaBorrar(id,cerrada){const q0=cerrada?'Esta caja ya se cerró: al borrar el movimiento cambia lo que debía entregar en esa caja.\n¿Por qué lo borras? (ej. monto mal escrito)':'¿Por qué borras este movimiento? (ej. monto mal escrito)';const mt=await pedirL(q0);if(mt===null)return;if(!String(mt).trim()){(window.pdAviso||alert)('Escribe un motivo para borrar el movimiento.');return}
    try{const {data:mx}=await D().from('movimientos_caja').select('descripcion').eq('id',id).maybeSingle();if(mx)await D().from('movimientos_caja').update({descripcion:String(mx.descripcion||'')+' · BORRADO: '+String(mt).trim()}).eq('id',id)}catch(_){}
    const q=await D().from('movimientos_caja').delete().eq('id',id).eq('motorizado_id',CJ.moto.id).select('id');if(q.error||!q.data||!q.data.length){CJ.msg='No se pudo borrar: '+(q.error?q.error.message:'revisa el permiso de borrar.');key='';pintar();return}
    console.info('[Caja] Movimiento borrado',id,'motivo:',String(mt).trim());await recargaMoto();CJ.ok='Movimiento borrado.'}
  async function cajaRevision(v){const [st,id]=v.split(':');let upd;
    if(st==='aprobado')upd={revision:'aprobado',revisado_en:new Date().toISOString(),revision_nota:null};
    else{const n=await pedirL('¿Por qué lo rechazas? (el motorizado lo verá):\nMotivo:','');if(n===null)return;upd={revision:'rechazado',revisado_en:new Date().toISOString(),revision_nota:String(n).trim()||'Sin comprobante válido'}}
    const q=await D().from('movimientos_caja').update(upd).eq('id',id);if(q.error){CJ.msg='No se pudo guardar: '+q.error.message;key='';pintar();return}
    await recargaMoto();CJ.ok=st==='aprobado'?'Pago aprobado.':'Pago rechazado: ya no se descuenta de su caja.'}

  /* =============== SUELDOS (rehecha) =============== */
  const SL={moto:null,per:'',monto:'',nota:'',msg:'',ok:'',q:'',pest:'',modo:'pago',vista:null,dia:null,bol:'',hist:null,f:{},cfg:null};
  function datosSueldo(force){return cargar('sueldo',async()=>{const [mr,cr]=await Promise.all([D().from('motorizados').select('*').order('nombre_completo'),D().from('control_sueldos').select('*').order('fecha',{ascending:true}).limit(20000)]);if(mr.error)throw mr.error;if(cr.error)throw cr.error;const by=new Map();(cr.data||[]).forEach(r=>{const k=String(r.motorizado_id);if(!by.has(k))by.set(k,[]);by.get(k).push(r)});return {motos:(mr.data||[]).filter(m=>m.activo!==false),by}},force)}
  function calcS(m){const S2=window.PdSueldo,c=C2.sueldo;if(!S2||!c||!c.data)return null;try{return S2.calc(m,c.data.by.get(String(m.id))||[])}catch(e){return null}}
  const pend=r=>r&&r.ok?(r.periods||[]).reduce((s,p)=>s+Math.max(0,p.balance||0),0):0;
  function sueldos(){
    const c=datosSueldo(),S2=window.PdSueldo;const head=top2('Pagos a motorizados','Sueldos',`<button type="button" class="ib" data-a="sl:act" aria-label="Actualizar">${IC.refresh}</button>`);
    if(!c.data||!S2)return {head,body:c.err?`<div class="err">${E(c.err)}</div>`:'<div class="load">Cargando los sueldos…</div>'};
    const R=c.data.motos.map(m=>({m,r:calcS(m)}));const tot=R.reduce((s,x)=>s+pend(x.r),0),con=R.filter(x=>pend(x.r)>0.004).length,sin=R.filter(x=>!x.r||!x.r.ok).length;
    window.__pdaSueldoTotal=tot;
    let h=`<div class="hero2${tot<0.005?' cero':''}"><div class="k">Sueldos por pagar</div><div class="n">${M(tot)}</div><div class="s">${con?con+' de '+R.length+' motorizado'+(R.length===1?'':'s')+' con sueldo pendiente':'Todos están al día'}${sin?' · '+sin+' sin configurar':''}</div></div>`;
    h+=`<div class="fld"><label for="slQ" style="position:absolute;width:1px;height:1px;overflow:hidden">Buscar motorizado</label><input id="slQ" type="search" placeholder="Buscar motorizado" value="${E(SL.q)}" data-in="slq"></div><div id="slL" style="display:flex;flex-direction:column;gap:10px">${slFilas()}</div>`;
    if(!SL.q.trim())h+=subLinks('t:sueldo','Más de sueldos');
    return {head,body:h};
  }
  function slFilas(){const c=C2.sueldo;if(!c||!c.data)return '';const ql=SL.q.trim().toLowerCase();
    return c.data.motos.map(m=>({m,r:calcS(m)})).filter(x=>!ql||String(x.m.nombre_completo||'').toLowerCase().includes(ql)).sort((a,b)=>pend(b.r)-pend(a.r)||String(a.m.nombre_completo).localeCompare(String(b.m.nombre_completo))).map(({m,r})=>{const p=pend(r);
      return `<button type="button" class="tl" data-sm="${E(m.id)}"><span class="ic" style="font-weight:800;font-size:15px">${iniN(m.nombre_completo)}</span><span class="tx"><b>${E(m.nombre_completo||'Motorizado')}</b><span>${!r||!r.ok?'<span style="color:#9A330A;font-weight:700">Falta configurar su sueldo</span>':p>0.004?(r.previousDue>0.004?'<span style="color:#9A330A;font-weight:700">Debe quincenas anteriores</span>':'Por pagar · '+E(r.current&&r.current.label||'esta quincena')):'Al día'}</span></span><b style="font-size:17px;white-space:nowrap;font-variant-numeric:tabular-nums;color:${!r||!r.ok||p<0.005?'#B9A99D':'#1F1A17'}">${!r||!r.ok?'—':M(p)}</b>${IC.chev}</button>`}).join('')||'<div class="vac">No hay motorizados con ese nombre.</div>'}
  /* =============== SUELDO DE UN MOTORIZADO (todo nativo: calendario, asistencia, pagos, descuentos, préstamos, cierre) =============== */
  const r2s=n=>Math.round((Number(n)||0)*100)/100;
  const numv=v=>Number(String(v??'').replace(',','.'));
  const fDs=i=>{try{return window.PdSueldo.parse(i).toLocaleDateString('es-PE',{day:'2-digit',month:'short'}).replace('.','')}catch(e){return i}};
  const capS=s=>String(s||'').charAt(0).toUpperCase()+String(s||'').slice(1);
  const confS=t=>pregunta(t);
  const hmS=t=>{const [a,b]=String(t||'').split(':').map(Number);return (a||0)*60+(b||0)};
  const DS=['lunes','martes','miercoles','jueves','viernes','sabado','domingo'],DSC={lunes:'Lun',martes:'Mar',miercoles:'Mié',jueves:'Jue',viernes:'Vie',sabado:'Sáb',domingo:'Dom'};
  const tipoS=x=>String(x&&x.tipo||'').toLowerCase();
  const slRows=()=>{const c=C2.sueldo;return (c&&c.data&&SL.moto&&c.data.by.get(String(SL.moto.id)))||[]};
  const muted=t=>`<div style="color:#6B5E55;font-size:15px">${t}</div>`;
  /* Pasos de formulario: el mismo diseño de los formularios de pidemas.pe (píldora naranja con el paso actual y circulitos) */
  const psoUI=(L,i,extra)=>`<div class="pso" style="display:flex;align-items:center;gap:6px;background:#FFFFFF;border:1px solid #F1E4DA;border-radius:16px;padding:10px 12px">${L.map((t,k)=>(k?`<span style="flex:1 1 6px;min-width:6px;height:2px;border-radius:2px;background:${k<=i?'#C4410C':'#F1E4DA'}"></span>`:'')+(k===i?`<span aria-current="step" style="flex:0 1 auto;min-width:0;display:flex;align-items:center;gap:9px;border-radius:999px;background:#C4410C;color:#FFFFFF;padding:5px 14px 5px 5px;font-size:15.5px;font-weight:800;line-height:1.15"><i style="flex:none;width:30px;height:30px;border-radius:50%;background:#FFFFFF;color:#C4410C;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:14px;font-weight:800">${k+1}</i><span style="min-width:0">${E(t)}</span></span>`:`<span aria-label="Paso ${k+1}: ${E(t)}" style="flex:none;width:30px;height:30px;box-sizing:border-box;border-radius:50%;border:1.5px solid ${k<i?'#FFF4EC':'#E9DFD6'};display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:${k<i?'#C4410C':'#8A7B70'};background:${k<i?'#FFF4EC':'#FFFFFF'}">${k<i?'&#10003;':k+1}</span>`)).join('')}</div>${extra||''}`;
  const avisos=()=>(SL.msg?`<div class="err">${E(SL.msg)}</div>`:'')+(SL.ok?`<div class="msgok">${E(SL.ok)}</div>`:'');
  function slx(force){const m=SL.moto;if(!m)return {};const id=String(m.id);return cargar('slx:'+id,async()=>{
    const r=calcS(m),P=r&&r.current,cfg=r&&r.cfg;
    const q=async p=>{try{const x=await p;return x&&!x.error?x.data:null}catch(e){return null}};
    const [c,p,j,a,t]=await Promise.all([
      q(D().from('quincenas_cerradas').select('*').eq('motorizado_id',id).order('inicio',{ascending:false})),
      q(D().from('prestamos').select('*').eq('motorizado_id',id).order('creado_en',{ascending:false})),
      q(D().from('justificaciones').select('*').eq('motorizado_id',id).order('fecha',{ascending:false}).limit(30)),
      q(D().from('asistencia_revisada').select('*').eq('motorizado_id',id)),
      q(D().from('ajustes_pidemas').select('valor').eq('clave','tardanza').maybeSingle())]);
    let gps=[];if(P&&P.start&&cfg&&cfg.ok&&!cfg.hourly){const g=await q(D().rpc('asistencia_gps',{p_moto:id,p_desde:P.start,p_hasta:P.end}));if(Array.isArray(g))gps=g}
    return {cierres:c||[],prestamos:p||[],justif:j||[],rev:a||[],tard:Object.assign({tolerancia:10,cada:15,monto:2},t&&t.valor||{}),gps,ctl:c!==null,pres:p!==null};
  },force)}
  const esperaS=k=>new Promise(res=>{const t=setInterval(()=>{if(!C2[k]||!C2[k].busy){clearInterval(t);res()}},120)});
  async function slRe(soloX){const id=String(SL.moto.id);
    if(!soloX){datosSueldo(true);await esperaS('sueldo');const n=C2.sueldo&&C2.sueldo.data&&C2.sueldo.data.motos.find(x=>String(x.id)===id);if(n)SL.moto=n}
    slx(true);await esperaS('slx:'+id);key='';pintar()}
  async function insS(row){const q=await D().from('control_sueldos').insert(row);if(q.error)throw q.error}
  async function delS(tabla,id){const q=await D().from(tabla).delete().eq('id',id);if(q.error)throw new Error(q.error.message+'. Revisa el permiso de borrar.')}
  function abrirV(v){SL.vista=v;SL.msg='';SL.ok='';try{history.pushState({pdApp:1,slv:1},'')}catch(_){}}
  function cerrarV(){SL.vista=null;if(history.state&&history.state.slv){ignorarPop=true;history.back()}}

  function sueldoMoto(){
    const m=SL.moto,S2=window.PdSueldo;
    if(SL.vista&&m&&S2&&C2.sueldo&&C2.sueldo.data){const v=slVista();if(v)return v}
    const r=m&&calcS(m);
    const head=top3('Sueldo de',m?m.nombre_completo||'Motorizado':'Motorizado',`<button type="button" class="ib" data-a="sl:act" aria-label="Actualizar">${IC.refresh}</button>`);
    if(!m||!S2||!C2.sueldo||!C2.sueldo.data)return {head,body:'<div class="load">Cargando…</div>'};
    /* se espera a tener todo (préstamos, cierres, asistencia) para no dibujar la página a medias y que luego salte */
    {const X=slx();if(X&&!X.data&&!X.err)return {head,body:'<div class="load">Cargando…</div>'}}
    if(!SL.pest)SL.pest=r&&r.ok?'resumen':'ajustes';
    const T=[['resumen','Resumen'],...(r&&r.hourly?[['asis','Asistencia']]:[]),['pagos','Pagos'],['ajustes','Ajustes']];if(SL.pest==='asis'&&!(r&&r.hourly))SL.pest='resumen';
    /* diseño 2 (igual que la caja): dos tarjetas arriba y las pestañas */
    const st2=(k2,v2,col,sub2)=>`<div class="cd" style="gap:2px;padding:14px"><span style="font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:${col||'#9A330A'}">${k2}</span><b style="font-size:24px;letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:${col||'#1F1A17'}">${v2}</b>${sub2?`<span style="font-size:12.5px;color:#6B5E55">${sub2}</span>`:''}</div>`;
    let tp='';if(r&&r.ok&&r.current){const P=r.current,b=r2s(P.balance);const qL=String(P.label||'').replace(/ de \d{4}$/,'').replace(/quincena de /,'quincena · ');tp=`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">`+(b<-0.004?st2('Adelantado',M(-b),'#B42318',E(qL)):b<0.005?st2('Falta pagarle','Al día','#15803D',E(qL)):st2('Falta pagarle',M(b),null,E(qL)))+st2('Ganado',M(P.earned),'#6B5E55','Pagado '+M(P.paid)+(Number(P.desc)>0.004?' · desc. '+M(P.desc):''))+`</div>`}
    let h=tp+`<div class="seg" role="tablist" style="grid-template-columns:repeat(${T.length},minmax(0,1fr))">${T.map(t=>`<button type="button" role="tab" aria-selected="${SL.pest===t[0]}" class="${SL.pest===t[0]?'on':''}" data-sx="pest:${t[0]}">${t[1]}</button>`).join('')}</div>`+avisos();
    let foot='';
    if(SL.pest==='ajustes')h+=slAjustes(r);
    else if(!r||!r.ok)h+=`<div class="amt"><div class="k">Sueldo</div><div class="n" style="font-size:30px">Sin configurar</div><div class="pill">Falta: ${E(((r&&r.cfg&&r.cfg.missing)||['ingreso, horario y días']).join(', '))}</div></div><button type="button" class="b o" data-sx="pest:ajustes">Completar la configuración</button>`;
    else if(SL.pest==='asis')h+=r.hourly?slJornadas(r):slAsis(r);
    else if(SL.pest==='pagos'){const x=slPagos(r);h+=x.h;foot=x.foot}
    else h+=slResumen(r);
    return {head,body:h,foot};
  }
  const liS=(l,s,v,st)=>`<div class="li"><span>${l}${s?`<small style="display:block;font-size:13px;color:#6B5E55;font-weight:500">${s}</small>`:''}</span><b${st?` style="${st}"`:''}>${v}</b></div>`;
  function slResumen(r){
    const S2=window.PdSueldo,P=r.current,x=slx().data;
    const gas=r.hourly?r2s(P.gasTotal):r2s(P.gasDays*S2.GAS),dias=P.worked+P.adj+P.rest;
    const pctP=P.earned>0.004?Math.max(0,Math.min(100,Math.round((Number(P.paid)+Number(P.desc||0))/P.earned*100))):0;
    let h='';
    if(r.previousDue>0.004)h+=`<div class="err">Quincenas anteriores sin pagar: ${M(r.previousDue)}</div>`;
    const g=new Map();(P.descRows||[]).forEach(y=>{const d=String(y.descripcion||'Descuento').replace(/^Descuento\s+/i,'').replace(/\s*·.*$/,'');const k=/AFP|ONP/i.test(d)?'AFP/ONP':/^cuota/i.test(d)?'cuota de préstamo':/^tardanza/i.test(d)?'tardanzas':/faltante/i.test(d)?'faltante de caja':d;g.set(k,(g.get(k)||0)+(Number(y.monto)||0))});
    const porPagar=Math.max(0,r2s(P.balance));
    /* totales claros: ganado − pagado − descuentos = por pagar */
    const tots=()=>`<div style="display:flex;flex-direction:column;gap:6px;border-top:1px solid #F1E4DA;padding-top:10px;margin-top:2px">${liS('Ganado en la quincena','',M(P.earned))}${[...g].filter(([,v])=>v>0.004).map(([k,v])=>liS('Descuento '+E(k),'','− '+M(v),'color:#B42318')).join('')}${liS('Ya pagado','','− '+M(P.paid))}<div class="li" style="border-top:1px solid #F1E4DA;padding-top:10px;margin-top:2px"><span style="font-size:16px;font-weight:800;color:#1F1A17">${P.balance<-0.004?'Pagado de más':'Falta pagar'}</span><b style="font-size:20px;color:${porPagar>0.004?'#9A330A':'#15803D'}">${M(P.balance<-0.004?-P.balance:porPagar)}</b></div></div>`;
    if(r.hourly){
      /* por horas: cada jornada con su detalle y si ya está pagada (lo pagado se aplica desde la más antigua) */
      let rest=r2s((Number(P.paid)||0)+(Number(P.desc)||0));
      const fD=d=>{try{return new Date(d+'T12:00:00').toLocaleDateString('es-PE',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'')}catch(_){return d}};
      const L=[...(P.shifts||[])].sort((a,b)=>String(a.date).localeCompare(String(b.date))).map(x=>{const v=r2s((Number(x.sueldo)||0)+(Number(x.gas)||0)),pg=Math.min(v,Math.max(0,rest));rest=r2s(rest-pg);return {x,v,falta:r2s(v-pg)}});
      const pend=L.filter(z=>z.falta>0.004);
      if(pend.length)h+=`<div class="cd" style="font-size:14px;font-weight:700;color:#9A330A">${pend.length===1?'Falta pagar la jornada del ':'Faltan pagar '+pend.length+' jornadas: '}${E(pend.map(z=>fD(z.x.date)).join(', '))}</div>`;
      const pill=(t,ok)=>`<span style="font-size:12px;font-weight:800;padding:3px 9px;border-radius:999px;white-space:nowrap;background:${ok?'#E9F6EE':'#FFF4EC'};color:${ok?'#0F5E2E':'#9A330A'}">${t}</span>`;
      h+=`<div class="cd"><div class="lbl">Detalle por jornada</div>${L.length?L.map(({x,v,falta},ix)=>{const bn=Number(x.row&&x.row.bono_pedidos_monto)||0,bq=Number(x.row&&x.row.bono_pedidos_cantidad)||0,base=r2s((Number(x.sueldo)||0)-bn);
        return `<div style="padding:10px 0${ix?';border-top:1px solid #F5EEE8':''}"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><b style="font-size:15.5px">${E(fD(x.date))} · ${E(String(x.horas))} h</b>${falta>0.004?pill(falta<v-0.004?'Falta '+M(falta):'Por pagar',false):pill('Pagado',true)}</div>
          <div style="display:flex;flex-direction:column;gap:3px;margin-top:6px;font-size:14px;color:#6B5E55">${liS('Sueldo','',M(base))}${liS('Gasolina','',M(x.gas))}${bn>0?liS('Bono · '+bq+' pedido'+(bq===1?'':'s'),'',M(bn)):''}<div class="li"><span style="font-weight:700;color:#1F1A17">Total de la jornada</span><b>${M(v)}</b></div></div></div>`}).join(''):'<div style="font-size:14px;color:#6B5E55">Todavía no hay jornadas registradas en esta quincena.</div>'}${tots()}<div style="font-size:13px;color:#6B5E55;line-height:1.45;margin-top:8px">Solo se suman las jornadas que registras en «Asistencia».</div></div>`;
    }else{
      const st=[['Trabajados',P.worked+P.adj],['Descansos',P.rest],['Días con gasolina',P.gasDays],['Faltas',P.faltas]];
      h+=`<div class="stq" style="grid-template-columns:repeat(${st.length},minmax(0,1fr));align-items:start">${st.map(s=>`<div><b style="white-space:nowrap">${E(s[1])}</b><span>${E(String(s[0]).replace('Días con gasolina','Gasolina'))}</span></div>`).join('')}</div>`;
      {const cal=U.calSueldo(P,slRows());if(cal)h+=`<div class="cd"><div class="lbl">Calendario de la quincena</div><div style="font-size:13px;color:#6B5E55;margin-top:-4px">Toca un día para ver o cambiar faltas, horas, permisos y más.</div>${cal}</div>`}
      h+=`<div class="cd"><div class="lbl">Cómo se calcula</div><div style="display:flex;flex-direction:column;gap:8px">${liS('Sueldo',`${dias} día${dias===1?'':'s'} pagado${dias===1?'':'s'}`,M(r2s(P.earned-gas-(P.bono||0))))}${liS('Gasolina',`${P.gasDays} día${P.gasDays===1?'':'s'} × ${M(S2.GAS)}`,M(gas))}${P.bono>0||Number(SL.moto&&SL.moto.bono_por_pedido)>0?liS('Bono por pedidos',`${P.bonoN||0} pedido${P.bonoN===1?'':'s'}`,M(P.bono||0)):''}${tots()}<div style="font-size:13px;color:#6B5E55;line-height:1.45">Cada jornada se suma sola ${E(r.endAt)} (hora de salida). Mes de 30 días${P.start>=S2.FIXED_FROM?' · sueldo fijo S/ 480.38 por quincena'+(P.gasAdj>0?' (incluye ajuste de gasolina '+M(P.gasAdj)+')':''):''}.</div></div></div>`;
    }
    if(P.needsDesc&&!P.descSet)h+=`<div class="err">Falta el descuento AFP/ONP de fin de mes. Regístralo en «Pagos» antes de pagar.</div>`;
    if(x&&x.ctl){const cie=k=>x.cierres.find(c=>c.periodo===k);const LA=(r.periods||[]).filter(p=>p.earned>0.004||p.paid>0.004||cie(p.key));const L2=LA.filter((p,i)=>i<(SL.qall?24:4)||p.balance>0.004);
      const bt=(t,a,st)=>`<button type="button" class="b" style="height:38px;width:auto;padding:0 14px;font-size:14px${st?';'+st:''}" data-sx="${a}">${t}</button>`;
      h+=`<div class="cd"><div class="lbl">Quincenas</div><div>${L2.length?L2.map(p=>{const q=cie(p.key),pd=q?Math.max(0,r2s(q.ganado-q.descuentos-p.paid)):Math.max(0,p.balance);
        const est=q?(q.recibido_conforme_en?'<span class="pl g" style="height:24px;font-size:12px">Cerrada · conforme</span>':'<span class="pl m" style="height:24px;font-size:12px">Falta su conforme</span>'):p.isCurrent?'<span class="pl n" style="height:24px;font-size:12px">En curso</span>':'<span class="pl n" style="height:24px;font-size:12px">Abierta</span>';
        return `<div class="rowb" style="cursor:default;flex-wrap:wrap;align-items:flex-start"><span class="tx"><b>${E(capS(p.label))}</b><span>Ganado ${M(q?q.ganado:p.earned)}${(q?q.descuentos:p.desc)>0.004?' · desc. '+M(q?q.descuentos:p.desc):''} · pagado ${M(p.paid)}</span></span><span style="display:flex;flex-direction:column;align-items:flex-end;gap:4px"><b style="font-size:15px;white-space:nowrap;font-variant-numeric:tabular-nums;color:${pd>0.004?'#1F1A17':'#15803D'}">${pd>0.004?M(pd):'Pagado'}</b>${est}</span><div style="display:flex;gap:8px;flex-wrap:wrap;width:100%;margin-top:8px">${pd>0.004&&!p.isCurrent?`<button type="button" class="b o" style="height:38px;width:auto;padding:0 14px;font-size:14px" data-sx="pagarper:${E(p.key)}">Pagar ${M(pd)}</button>`:''}${q?bt('Ver boleta','boleta:'+E(p.key))+bt('Reabrir','reabrir:'+E(p.key),'color:#B42318'):bt('Cerrar quincena','cerrar:'+E(p.key))}</div></div>`}).join(''):muted('Aún no hay quincenas con sueldo.')}</div>${LA.length>L2.length?`<button type="button" class="vmas" style="display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;height:auto;margin:12px 0 2px;padding:0 16px;background:#fff;background-image:none;border:1px solid #E9DFD6;border-radius:14px;color:#1F1A17;font-family:inherit;font-size:16px;font-weight:700;line-height:1.2;box-shadow:none;cursor:pointer;-webkit-appearance:none;appearance:none" data-sx="qall">Ver todas (${LA.length})</button>`:''}<div style="font-size:13px;color:#6B5E55;line-height:1.45">Al cerrar, los días y descuentos quedan congelados; el motorizado ve su boleta y toca «Recibí conforme».</div><button type="button" class="rowb" style="padding:4px 0 0" data-sx="hist"><span class="tx"><b>Historial de cambios</b></span>${IC.chev}</button></div>`}
    const hist=(r.periods||[]).filter(p=>!p.isCurrent);
    const histP=x&&x.ctl?[]:hist;
    if(histP.length)h+=`<div class="cd"><div class="lbl">${x&&x.ctl?'Quincenas anteriores por pagar':'Quincenas anteriores'}</div>${histP.map(p=>`<div class="mv" style="flex-wrap:wrap"><span class="tx" style="flex:1 1 0%;min-width:0"><b>${E(capS(p.label))}</b><span>${r.hourly?p.worked+' jornadas · '+p.hours+' h':(p.worked+p.adj)+' trabajados · '+p.rest+' descansos · '+p.faltas+' faltas'} · ganado ${M(p.earned)} · pagado ${M(p.paid)}</span></span>${p.balance>0.004?`<button type="button" class="b o" style="width:auto;padding:0 14px;height:40px" data-sx="pagarper:${E(p.key)}">Pagar ${M(p.balance)}</button>`:'<span class="pl g">Pagado</span>'}</div>`).join('')}</div>`;
    return h;
  }
  function offDias(){const f=SL.f,S2=window.PdSueldo,a=f.oa,b=f.ob||a;if(!a||b<a)return [];const out=[];for(let d=S2.parse(a);S2.iso(d)<=b&&out.length<400;d.setDate(d.getDate()+1))out.push(S2.iso(d));return out}
  function offInfo(){const L2=offDias();if(!L2.length)return 'Elige desde qué día y hasta qué día.';const S2=window.PdSueldo,cfg=S2.config(SL.moto||{});const pay=L2.filter(di=>{const d=S2.parse(di);return d.getDate()!==31&&(cfg.days.includes(S2.KEYS[d.getDay()])||d.getDay()===0)}).length;
    return SL.f.vp==='sin'?`${L2.length} día${L2.length===1?'':'s'} sin pago${pay!==L2.length?' ('+pay+' eran días pagados)':''}: se descuentan del sueldo.`:`${L2.length} día${L2.length===1?'':'s'} de ${String(SL.f.vt||'vacaciones').toLowerCase()} pagado${L2.length===1?'':'s'}: se pagan como días normales.`}
  const esVac=y=>/^(vacaciones|permiso)/i.test(String(y.descripcion||''));
  const fH=h=>String(Math.round((Number(h)||0)*100)/100).replace('.',',');
  function slAsis(r){
    const S2=window.PdSueldo,P=r.current,rows=slRows(),f=SL.f,x=slx().data,days=P.days||[],hoy=S2.todayIso();
    const enP=y=>{const k=String(y.fecha||'').slice(0,10);return k>=P.start&&k<=P.end};
    const vacD=new Set(rows.filter(y=>esVac(y)&&(tipoS(y)==='falta'||tipoS(y)==='jornada')).map(y=>String(y.fecha).slice(0,10)));
    if(!f.ff)f.ff=hoy;if(!f.vt)f.vt='Vacaciones';if(!f.vp)f.vp='pagado';
    let h=U.note('El calendario está en «Resumen». Aquí registras faltas, días adelantados, vacaciones y permisos.');
    const fal=rows.filter(y=>tipoS(y)==='falta'&&enP(y)&&!esVac(y)).sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha)));
    h+=`<div class="cd"><div class="lbl">Faltas</div><div class="fld"><label for="slFf">Día</label><input id="slFf" type="date" value="${E(f.ff)}" min="${E(P.start)}" max="${E(P.end)}" data-in="sx:ff"></div><div class="fld"><label for="slDf">Motivo (opcional)</label><input id="slDf" maxlength="200" value="${E(f.dmot||'')}" data-in="sx:dmot" placeholder="Ej. No se presentó"></div><div style="font-size:14px;color:#6B5E55">Ese día no se pagará.</div><button type="button" class="b rojo" data-sx="falta">Registrar falta</button>${fal.length?`<div class="lbl" style="margin-top:4px">Faltas de esta quincena</div>`+fal.map(y=>`<div class="mv"><span class="tx" style="flex:1 1 0%;min-width:0"><b>${E(capS(S2.parse(y.fecha).toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'short'}).replace('.','')))}</b><span>${E(y.descripcion||'Falta')}</span></span><button type="button" class="b" style="width:auto;padding:0 14px;height:40px" data-sx="delreg:${E(y.id)}">Quitar</button></div>`).join(''):''}</div>`;
    const prox=days.filter(d=>!d.adjDay&&(d.work||d.rest)&&(d.status==='hoy'||d.status==='futuro')&&!d.adel&&!vacD.has(d.date));
    const adl=days.filter(d=>d.adel);
    if(!prox.some(d=>d.date===f.ad))f.ad=prox[0]?prox[0].date:'';
    h+=`<div class="cd"><div class="lbl">Adelantar día trabajado</div><div style="font-size:14px;color:#6B5E55">El día se cuenta como trabajado desde ahora (sin esperar la hora de salida) y se suma a esta quincena.</div>${prox.length?`<div class="chips" style="flex-wrap:wrap">${prox.map(d=>`<button type="button" class="${f.ad===d.date?'on':''}" aria-pressed="${f.ad===d.date}" data-sx="ad:${d.date}">${E(DSC[d.dow]||'')} ${S2.parse(d.date).getDate()}</button>`).join('')}</div><button type="button" class="b o" data-sx="dadel">Adelantar ${E(f.ad?fDs(f.ad):'')}</button>`:muted('No quedan días por adelantar en esta quincena.')}${adl.length?`<div class="lbl" style="margin-top:4px">Días adelantados</div>`+adl.map(d=>`<div class="mv"><span class="tx" style="flex:1 1 0%;min-width:0"><b>${E(capS(S2.parse(d.date).toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'short'}).replace('.','')))}</b><span>Cuenta como trabajado</span></span><button type="button" class="b" style="width:auto;padding:0 14px;height:40px" data-sx="delreg:${E(d.adel.id)}">Quitar</button></div>`).join(''):''}</div>`;
    {const TH=S2.horasTurno(SL.moto),pl=rows.filter(y=>S2.isParcial(y)&&enP(y)).sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha))),mx=hoy<P.end?hoy:P.end;if(!f.pf||f.pf>mx||f.pf<P.start)f.pf=mx;
      h+=`<div class="cd"><div class="lbl">Trabajó solo algunas horas</div><div style="font-size:14px;color:#6B5E55">Aunque tenga su turno de ${E(fH(TH))} h, ese día solo se le suman las horas que escribas (${M(S2.DAY8/8)} por hora). La gasolina del día no cambia.</div><div class="two"><div class="fld"><label for="slPf">Día</label><input id="slPf" type="date" value="${E(f.pf)}" min="${E(P.start)}" max="${E(mx)}" data-in="sx:pf"></div><div class="fld"><label for="slPh">Horas</label><input id="slPh" inputmode="decimal" value="${E(f.ph||'')}" data-in="sx:ph" placeholder="Ej. 3"></div></div><div class="fld"><label for="slPm">Motivo (opcional)</label><input id="slPm" maxlength="200" value="${E(f.pmo||'')}" data-in="sx:pmo" placeholder="Ej. Salió temprano"></div><button type="button" class="b o" data-sx="parc">Guardar horas</button>${pl.length?`<div class="lbl" style="margin-top:4px">Días con horas de esta quincena</div>`+pl.map(y=>{const dd=days.find(z=>z.date===String(y.fecha).slice(0,10)&&!z.adjDay),hh=S2.horasDe(y),mot=String(y.descripcion||'').split('·').slice(2).join('·').trim();return `<div class="mv"><span class="tx" style="flex:1 1 0%;min-width:0"><b>${E(capS(S2.parse(y.fecha).toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'short'}).replace('.','')))} · ${E(fH(hh))} h</b><span>${dd&&dd.parcial?'Sueldo '+M(dd.base)+' de '+M(S2.baseFor(SL.moto)):dd&&dd.status==='falta'?'Tiene falta: no se paga':'No es día laborable: no cambia nada'}${mot?' · '+E(mot):''}</span></span><button type="button" class="b" style="width:auto;padding:0 14px;height:40px" data-sx="delreg:${E(y.id)}">Quitar</button></div>`}).join(''):''}</div>`;}
    const vl=rows.filter(y=>esVac(y)&&(tipoS(y)==='falta'||tipoS(y)==='jornada')&&String(y.fecha).slice(0,10)>=P.start).sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha)));
    h+=`<div class="cd"><div class="lbl">Vacaciones y permisos</div><div class="seg" style="grid-template-columns:1fr 1fr"><button type="button" class="${f.vt==='Vacaciones'?'on':''}" data-sx="vt:Vacaciones">Vacaciones</button><button type="button" class="${f.vt==='Permiso'?'on':''}" data-sx="vt:Permiso">Permiso</button></div><div class="seg" style="grid-template-columns:1fr 1fr"><button type="button" class="${f.vp==='pagado'?'on':''}" data-sx="vp:pagado">Pagado</button><button type="button" class="${f.vp==='sin'?'on':''}" data-sx="vp:sin">Sin pago</button></div><div class="two"><div class="fld"><label for="slOa">Desde</label><input id="slOa" type="date" value="${E(f.oa||'')}" data-in="sx:oa"></div><div class="fld"><label for="slOb">Hasta</label><input id="slOb" type="date" value="${E(f.ob||'')}" data-in="sx:ob"></div></div><div class="fld"><label for="slOw">Motivo (opcional)</label><input id="slOw" maxlength="200" value="${E(f.ow||'')}" data-in="sx:ow" placeholder="Ej. Viaje familiar"></div><div id="slOi" style="font-size:14px;color:#6B5E55">${E(offInfo())}</div><button type="button" class="b o" data-sx="offsi">Registrar</button>${vl.length?`<div class="lbl" style="margin-top:4px">Registrados</div>`+vl.map(y=>`<div class="mv"><span class="tx" style="flex:1 1 0%;min-width:0"><b>${E(fDs(y.fecha))} · ${/^vacaciones/i.test(String(y.descripcion||''))?'Vacaciones':'Permiso'}</b><span>${tipoS(y)==='jornada'?'Pagado':'Sin pago'}${String(y.descripcion||'').includes('·')?' · '+E(String(y.descripcion).split('·').slice(1).join('·').trim()):''}</span></span><button type="button" class="ib" data-sx="delreg:${E(y.id)}" aria-label="Quitar">${IC.trash}</button></div>`).join(''):''}</div>`;
    if(x){const cfg=r.cfg,start=cfg.times.start,end=cfg.times.end,t=x.tard;const g=new Map(x.gps.map(y=>[String(y.fecha).slice(0,10),y])),rv=new Map(x.rev.map(y=>[String(y.fecha).slice(0,10),y]));
      const dl=days.filter(d=>!d.adjDay&&d.work&&(d.status==='trabajado'||d.status==='hoy')&&!vacD.has(d.date)).reverse();
      const fil=dl.map(d=>{const y=g.get(d.date),rr=rv.get(d.date);let est,acc='';
        if(!y){est=d.status==='hoy'?'<span class="pl n">Aún sin conexión</span>':'<span class="pl r">Sin conexión GPS</span>';if(d.status!=='hoy'&&!rr)acc=`<button type="button" class="b rojo" data-sx="gfalta:${d.date}">Marcar falta</button><button type="button" class="b" data-sx="perdonar:${d.date}">Sí estuvo</button>`}
        else{const tarde=Math.max(0,hmS(y.primera)-start-(Number(t.tolerancia)||0));est=tarde>0?`<span class="pl m">Tarde ${tarde} min</span>`:'<span class="pl g">A tiempo</span>';if(tarde>0&&!rr){const mo=r2s(Math.ceil(tarde/(Number(t.cada)||15))*(Number(t.monto)||0));acc=`<button type="button" class="b o" data-sx="tard:${d.date}:${tarde}:${mo}">Descontar ${M(mo)}</button><button type="button" class="b" data-sx="perdonar:${d.date}">Perdonar</button>`}}
        if(rr){acc='';est=`<span class="pl ${rr.decision==='perdonado'?'g':'r'}">${rr.decision==='perdonado'?'Perdonado':rr.decision==='falta'?'Falta registrada':'Tardanza descontada'}</span>`}
        return `<div class="mv" style="flex-wrap:wrap"><span class="tx" style="flex:1 1 0%;min-width:0"><b>${E(fDs(d.date))} · ${E(d.label)}</b><span>Entró ${E(y?String(y.primera).slice(0,5):'—')} · salió ${E(y?String(y.ultima).slice(0,5):'—')}</span></span>${est}${acc?`<div class="btns b2" style="width:100%">${acc}</div>`:''}</div>`}).join('');
      h+=`<div class="cd"><div class="lbl">Puntualidad por GPS</div><div style="font-size:14px;color:#6B5E55">Según la primera conexión de su app cada día. Horario ${E(S2.fmtTime(start))} – ${E(S2.fmtTime(end))} · tolerancia ${Number(t.tolerancia)||0} min · se descuenta ${M(t.monto)} por cada ${Number(t.cada)||15} min de retraso.</div>${fil||muted('Todavía no hay días trabajados en esta quincena.')}<button type="button" class="b" data-sx="vtard">Configurar tardanzas</button></div>`;
      if(x.justif.length)h+=`<div class="cd"><div class="lbl">Justificaciones enviadas</div>${x.justif.slice(0,6).map(j=>`<div class="mv" style="flex-wrap:wrap"><span class="tx" style="flex:1 1 0%;min-width:0"><b>${E(fDs(String(j.fecha).slice(0,10)))}</b><span>${E(j.motivo||'')}</span></span>${j.visto_en?'<span class="pl g">Visto</span>':''}${j.foto_url||!j.visto_en?`<div class="btns${j.foto_url&&!j.visto_en?' b2':''}" style="width:100%">${j.foto_url?`<a class="b" href="${E(j.foto_url)}" target="_blank" rel="noopener">Ver justificante</a>`:''}${j.visto_en?'':`<button type="button" class="b" data-sx="visto:${E(j.id)}">Marcar como visto</button>`}</div>`:''}</div>`).join('')}<div style="font-size:14px;color:#6B5E55">Las faltas se descuentan igual; la justificación queda como registro.</div></div>`;
    }
    return h;
  }
  function slJornadas(r){
    const S2=window.PdSueldo,f=SL.f;if(!f.shf)f.shf=S2.todayIso();
    const tot=(numv(f.shp)||0)+(numv(f.shg)||0);
    let h=`<div class="cd"><div class="lbl">Registrar jornada (por horas)</div><div class="two"><div class="fld"><label for="slShf">Fecha</label><input id="slShf" type="date" max="${S2.todayIso()}" value="${E(f.shf)}" data-in="sx:shf"></div><div class="fld"><label for="slShh">Horas</label><input id="slShh" inputmode="decimal" value="${E(f.shh||'')}" data-in="sx:shh" placeholder="0"></div></div><div class="two"><div class="fld"><label for="slShp">Sueldo (S/)</label><input id="slShp" inputmode="decimal" value="${E(f.shp||'')}" data-in="sx:shp" placeholder="0.00"></div><div class="fld"><label for="slShg">Gasolina (S/)</label><input id="slShg" inputmode="decimal" value="${E(f.shg||'')}" data-in="sx:shg" placeholder="0.00"></div></div><div class="li"><span>Total de la jornada</span><b id="slSht">${M(tot)}</b></div><button type="button" class="b o" data-sx="jor">Registrar jornada</button></div>`;
    const L2=slRows().filter(y=>tipoS(y)==='jornada').sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha))).slice(0,20);
    h+=`<div class="cd"><div class="lbl">Jornadas registradas</div>${L2.length?L2.map(y=>{const s=S2.shift(y),bn=Number(y.bono_pedidos_monto)||0;return `<div class="mv"><span class="tx" style="flex:1 1 0%;min-width:0"><b>${E(fDs(y.fecha))} · ${s.horas} h · ${M(s.sueldo+s.gas)}</b><span>Sueldo ${M(s.sueldo-bn)} · gasolina ${M(s.gas)}${bn>0?` · bono ${M(bn)} (${Number(y.bono_pedidos_cantidad)||0} ped.)`:''}</span></span><button type="button" class="ib" data-sx="deljor:${E(y.id)}" aria-label="Anular jornada">${IC.trash}</button></div>`}).join(''):muted('Aún no hay jornadas registradas.')}</div>`;
    return h;
  }
  const afpRows=p=>(p&&p.descRows||[]).filter(y=>/AFP|ONP/i.test(String(y.descripcion||'')));
  /* Forma de pago del sueldo/adelanto: en Pidemás solo se paga en efectivo o por Yape.
     Yape: se sube la captura. Efectivo: el motorizado confirma en su app que lo recibió. */
  const SL_MET=['Efectivo','Yape'];
  function slMetodo(){const m=SL.met||'',dig=m&&m!=='Efectivo',c=SL.cap;
    return `<div class="fld"><label>¿Cómo le pagaste?</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:#F4EEE9">${SL_MET.map(x=>`<button type="button" data-sx="met:${x}" aria-pressed="${m===x}" style="height:46px;border:0;border-radius:11px;background:${m===x?'#FFFFFF':'transparent'};box-shadow:${m===x?'0 1px 4px rgba(31,26,23,.15)':'none'};color:${m===x?'#1F1A17':'#6B5E55'};font:800 15px PdInter,Inter,system-ui,sans-serif;cursor:pointer">${x}</button>`).join('')}</div></div>`
      +(m?`<div style="font-size:13px;color:#6B5E55;line-height:1.4">El motorizado recibirá un aviso para <b>confirmar en su app</b> que recibió el ${m==='Yape'?'Yape':'efectivo'}. Así queda la constancia.</div>`:'')}
  async function slSubirCap(row,fl){const ext=/pdf/.test(fl.type)?'pdf':fl.type==='image/png'?'png':fl.type==='image/webp'?'webp':'jpg';
    const path='boletas/'+row.motorizado_id+'/pago-'+row.id+'-'+Date.now().toString(36)+'.'+ext;
    const up=await D().storage.from('docs-motorizados').upload(path,fl,{contentType:fl.type});if(up.error)throw up.error;
    const r=await D().from('control_sueldos').update({comprobante:path,comprobante_tipo:fl.type,comprobante_en:new Date().toISOString(),comprobante_visto_en:null}).eq('id',row.id);if(r.error)throw r.error;
    if(row.comprobante)try{await D().storage.from('docs-motorizados').remove([row.comprobante])}catch(_){}}
  async function slInsPago(row){row.metodo=SL.met==='Yape'?'yape':'efectivo';const q=await D().from('control_sueldos').insert(row).select('id,motorizado_id').single();if(q.error)throw q.error;
    let aviso='';
    SL.cap=null;SL.met='';return aviso}
  const slDet=base=>{const m=SL.met||'',n=SL.nota.trim();return [base,m,n].filter(Boolean).join(' · ')};
  function slPrestamos(r,x,rows,f){
    const P=r.current,cuo=pid=>rows.filter(y=>String(y.prestamo_id||'')===String(pid));
      let h=`<div class="cd"><div class="lbl">Préstamos en cuotas</div>${x.prestamos.length?x.prestamos.map(p=>{const cu=cuo(p.id),pag=r2s(cu.reduce((a,y)=>a+(Number(y.monto)||0),0)),rest=r2s(p.monto-pag),fin=rest<=0.004||!p.activo,ya=cu.some(y=>String(y.periodo)===String(P.key));
        return `<div class="mv" style="flex-wrap:wrap"><span class="tx" style="flex:1 1 0%;min-width:0"><b>${M(p.monto)} en ${p.cuotas} cuota${p.cuotas===1?'':'s'}${p.motivo?' · '+E(p.motivo):''}</b><span>Cuotas descontadas: ${cu.length} de ${p.cuotas} · ${M(pag)}</span></span>${fin?`<span class="pl g">${p.activo===false&&rest>0.004?'Anulado':'Pagado'}</span>`:`<span class="pl m">Faltan ${M(rest)}</span>`}${fin?'':`<div class="btns b2" style="width:100%">${ya?'<span class="pl g" style="justify-content:center;height:44px">Cuota de esta quincena aplicada</span>':`<button type="button" class="b o" data-sx="cuota:${E(p.id)}">Descontar cuota</button>`}<button type="button" class="b rojo" data-sx="anular:${E(p.id)}">Anular saldo</button></div>`}</div>`}).join(''):muted('Sin préstamos.')}
        <div class="lbl" style="margin-top:6px">Nuevo préstamo</div><div class="two"><div class="fld"><label for="slPm">Monto prestado (S/)</label><input id="slPm" inputmode="decimal" value="${E(f.pm||'')}" data-in="sx:pm" placeholder="0"></div><div class="fld"><label for="slPc">Cuotas (quincenas)</label><input id="slPc" inputmode="numeric" value="${E(f.pc==null?'2':f.pc)}" data-in="sx:pc"></div></div><div class="fld"><label for="slPo">Motivo</label><input id="slPo" maxlength="80" value="${E(f.po||'')}" data-in="sx:po" placeholder="Ej. Reparación de la moto"></div><button type="button" class="b o" data-sx="prestar">${IC.plus}Registrar préstamo</button><div style="font-size:14px;color:#6B5E55">Cada quincena, al cerrarla, se descuenta una cuota automáticamente.</div></div>`
    return h;
  }
  function slPagos(r){
    const S2=window.PdSueldo,f=SL.f,rows=slRows(),x=slx().data;let foot='';const nomS=String((SL.moto&&SL.moto.nombre_completo)||'el motorizado').trim().split(/\s+/)[0];
    const nPr=x&&x.pres?x.prestamos.filter(p=>p.activo!==false).length:0;
    let h=`<div class="seg" style="grid-template-columns:repeat(${x&&x.pres?3:2},minmax(0,1fr))"><button type="button" class="${SL.modo==='pago'?'on':''}" data-sx="modo:pago">Pago</button><button type="button" class="${SL.modo==='adelanto'?'on':''}" data-sx="modo:adelanto">Adelanto</button>${x&&x.pres?`<button type="button" class="${SL.modo==='prestamo'?'on':''}" data-sx="modo:prestamo">Préstamo${nPr?' · '+nPr:''}</button>`:''}</div>`;
    const mv=numv(SL.monto);
    if(SL.modo==='prestamo'&&x&&x.pres){h+=slPrestamos(r,x,rows,f)}
    else if(SL.modo==='adelanto'){
      const cur=S2.periodOf(S2.todayIso()),d=S2.parse(cur.end);d.setDate(d.getDate()+1);const nx=S2.periodOf(S2.iso(d));
      const opts=[cur,nx].map((p,i)=>{const full=(r.periods||[]).find(y=>y.key===p.key);const paid=full?full.paid:rows.filter(y=>tipoS(y)==='pago'&&String(y.periodo||'')===p.key).reduce((a,y)=>a+(Number(y.monto)||0),0);return {key:p.key,label:p.label,paid,i}});
      if(!opts.some(o=>o.key===SL.per))SL.per=opts[0].key;
      h+=`<div class="cd"><div class="lbl">Quincena que adelantas</div><div class="opts">${opts.map(p=>`<button type="button" class="opt${SL.per===p.key?' on':''}" data-sx="per:${E(p.key)}"><b>${E(capS(p.label))}</b><span>${p.i?'La siguiente':'En curso'}${p.paid>0.004?' · ya pagado '+M(p.paid):''}</span></button>`).join('')}</div></div><div class="cd"><div class="lbl">Adelanto a ${E(nomS)}</div><div class="fld"><label for="slM">¿Cuánto le adelantas? (S/)</label><input id="slM" inputmode="decimal" value="${E(SL.monto)}" data-in="slm" placeholder="0.00"></div><div class="fld"><label>¿Para qué es el adelanto?</label><div style="display:flex;flex-wrap:wrap;gap:8px">${['Gasolina','Comida','Pasaje','Salud','Reparación de la moto','Otro'].map(t=>`<button type="button" class="b${SL.mot===t?' o':''}" style="width:auto;height:38px;padding:0 14px;font-size:14px" data-sx="amot:${E(t)}">${t}</button>`).join('')}</div>${SL.mot==='Otro'?`<input id="slMo" style="margin-top:8px" maxlength="80" value="${E(SL.motx||'')}" data-in="slmo" placeholder="Escribe el motivo">`:''}</div>${slMetodo()}<div style="font-size:14px;color:#6B5E55">Se descuenta de lo que gane en esa quincena.</div><button type="button" class="b o" id="slPagar" data-sx="pagar">Registrar adelanto${mv>0?' · '+M(mv):''}</button></div>`;
    }else{
      const per=(r.periods||[]).filter(p=>p.isCurrent||p.balance>0.004).sort((a,b)=>a.start.localeCompare(b.start));
      if(!per.some(p=>p.key===SL.per)){const due=per.find(p=>p.balance>0.004)||per[per.length-1];SL.per=due?due.key:'';SL.monto=due&&due.balance>0.004&&!(due.needsDesc&&!due.descSet)?due.balance.toFixed(2):''}
      const p=per.find(y=>y.key===SL.per),blocked=!!(p&&p.needsDesc&&!p.descSet);
      h+=`<div class="cd"><div class="lbl">Quincena que pagas</div><div class="opts">${per.map(y=>`<button type="button" class="opt${SL.per===y.key?' on':''}" data-sx="per:${E(y.key)}"><b>${E(capS(y.label))}</b><span>${y.needsDesc&&!y.descSet?'Falta el descuento AFP/ONP':y.balance>0.004?'Pendiente '+M(y.balance):'Al día'}</span></button>`).join('')}</div></div>`;
      if(p&&(p.needsDesc||p.descSet)){const af=afpRows(p),sum=r2s(af.reduce((a,y)=>a+(Number(y.monto)||0),0)),sig=p.key+'|'+af.map(y=>y.id).join(',');
        if(f.dk!==sig){f.dk=sig;f.dm=af.length?sum.toFixed(2):'';const last=af[af.length-1];f.dt=last&&/onp/i.test(String(last.descripcion||''))?'ONP':'AFP'}
        h+=`<div class="cd"><div class="lbl">Paso 1 · Descuento AFP/ONP de fin de mes</div><div class="seg" style="grid-template-columns:1fr 1fr"><button type="button" class="${f.dt==='AFP'?'on':''}" data-sx="dt:AFP">AFP</button><button type="button" class="${f.dt==='ONP'?'on':''}" data-sx="dt:ONP">ONP</button></div><div class="fld"><label for="slDm">Monto del descuento (S/)</label><input id="slDm" inputmode="decimal" value="${E(f.dm||'')}" data-in="sx:dm" placeholder="0.00"></div><div style="font-size:14px;color:#6B5E55">${af.length?`Registrado: <b>${M(sum)}</b>. Ganado ${M(p.earned)} − descuentos = <b>${M(Math.max(0,p.earned-p.desc))}</b>.`:'<b>Obligatorio</b> en la 2.ª quincena: escribe el descuento de este mes (pon 0 si no tiene). Sin esto no se puede registrar el pago.'}</div><button type="button" class="b${af.length?'':' o'}" data-sx="desc">${af.length?'Actualizar descuento':'Guardar descuento'}</button></div>`}
      if(p){const paso=p.needsDesc||p.descSet?'Paso 2 · ':'';const mk=String(SL.moto&&SL.moto.id)+'|'+p.key+'|'+(blocked?0:1);if(SL.mk!==mk){SL.mk=mk;if(!blocked&&p.balance>0.004)SL.monto=p.balance.toFixed(2)}
        const res=liS('Ganado','',M(p.earned))+(p.desc>0.004?liS('Descuentos','','− '+M(p.desc),'color:#B42318'):'')+(p.paid>0.004?liS('Ya pagado','','− '+M(p.paid)):'')+liS('<b>Le falta cobrar</b>','','<b>'+M(Math.max(0,p.balance))+'</b>');
        h+=blocked?`<div class="cd" style="opacity:.6"><div class="lbl">${paso}Pago a ${E(nomS)}</div><div style="font-size:14px;color:#6B5E55">Primero guarda el descuento AFP/ONP (paso 1). Luego aquí escribes cuánto le pagas.</div></div>`
          :`<div class="cd"><div class="lbl">${paso}Pago a ${E(nomS)}</div>${res}<div class="fld"><label for="slM">¿Cuánto le pagas? (S/)</label><input id="slM" inputmode="decimal" value="${E(SL.monto)}" data-in="slm" placeholder="0.00"></div>${slMetodo()}<div style="font-size:14px;color:#6B5E55">Ya viene escrito lo que le falta cobrar; cámbialo si le pagas otra cantidad.</div><button type="button" class="b o" id="slPagar" data-sx="pagar">Registrar pago${mv>0?' · '+M(mv):''}</button></div>`}
    }
    const paysA=rows.filter(y=>tipoS(y)==='pago').sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha))),pays=paysA.slice(0,SL.pall?40:5);
    const filaP=y=>{const ad=/^adelanto/i.test(String(y.descripcion||'')),per=y.periodo?S2.periodOf(String(y.periodo).slice(0,10)).label:'',met=y.metodo==='efectivo'?'Efectivo':'Yape',ok=!!y.recibido_confirmado_en;
      return `<div class="mv2"><span class="ic" style="background:${ad?'#FFF4EC':'#E9F6EE'};color:${ad?'#9A330A':'#15803D'}">${ad?IC.swap:IC.check}</span><span class="tx"><b>${ad?'Adelanto'+((/Para:\s*([^·]+)/.exec(String(y.descripcion||''))||[])[1]?' para '+E((/Para:\s*([^·]+)/.exec(String(y.descripcion||''))||[])[1].trim().toLowerCase()):''):'Pago'}${per?' · '+E(per.replace(/ de \d{4}$/,'')):''}</b><span>${E(fDs(y.fecha))} · ${met} · <span style="color:${ok?'#15803D':'#9A330A'};font-weight:700">${ok?'confirmó':'falta que confirme'}</span>${y.comprobante?` · <button type="button" data-sx="vercap:${E(y.id)}" style="border:0;background:none;padding:0;font:inherit;color:#9A330A;font-weight:700;cursor:pointer">captura</button>`:''}</span></span><span class="am out">${M(y.monto)}</span><button type="button" class="x" data-sx="delpago:${E(y.id)}" aria-label="Anular pago">${IC.trash}</button></div>`};
    h+=`<div class="cd"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="lbl" style="margin:0">Pagos hechos</div><span class="cnt">${paysA.length}</span></div><div>${pays.length?pays.map(filaP).join(''):muted('Aún no hay pagos.')}</div>${paysA.length>5?`<button type="button" class="vmas" style="display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;height:auto;margin:12px 0 2px;padding:0 16px;background:#fff;background-image:none;border:1px solid #E9DFD6;border-radius:14px;color:#1F1A17;font-family:inherit;font-size:16px;font-weight:700;line-height:1.2;box-shadow:none;cursor:pointer;-webkit-appearance:none;appearance:none" data-sx="pall">${SL.pall?'Ver menos':'Ver más ('+(Math.min(paysA.length,40)-5)+')'}</button>`:''}</div>`;
    return {h,foot};
  }
  function slAjustes(r){
    const m=SL.moto,S2=window.PdSueldo,cfg=S2.config(m);
    if(!SL.cfg||SL.cfg.id!==String(m.id)){const pad=n=>String(n).padStart(2,'0'),hm2=x=>pad(Math.floor(x/60))+':'+pad(x%60);SL.cfg={id:String(m.id),tipo:cfg.hourly?'por_horas':'completo',bono:Number(m.bono_por_pedido)>0?Number(m.bono_por_pedido).toFixed(2):'',hire:cfg.hire||'',a:cfg.times?hm2(cfg.times.start):'08:00',b:cfg.times?hm2(cfg.times.end):'13:00',days:cfg.days.length?cfg.days.slice():['lunes','martes','miercoles','jueves','viernes','sabado']}}
    const c=SL.cfg;let h='';
    if(!r||!r.ok)h+=`<div class="amt"><div class="k">Sueldo</div><div class="n" style="font-size:30px">Sin configurar</div><div class="pill">Falta: ${E(((r&&r.cfg&&r.cfg.missing)||['ingreso, horario y días']).join(', '))}</div></div>`;
    h+=`<div class="cd"><div class="lbl">Tipo de sueldo</div><div class="seg" style="grid-template-columns:1fr 1fr"><button type="button" class="${c.tipo==='completo'?'on':''}" data-sx="tipo:completo">Sueldo fijo</button><button type="button" class="${c.tipo==='por_horas'?'on':''}" data-sx="tipo:por_horas">Por horas</button></div>
      <div class="fld"><label for="slHi">Fecha de ingreso</label><input id="slHi" type="date" value="${E(c.hire)}" data-in="sc:hire"></div>`;
    if(c.tipo==='completo')h+=`<div class="two"><div class="fld"><label for="slHa">Entrada</label><input id="slHa" type="time" value="${E(c.a)}" data-in="sc:a"></div><div class="fld"><label for="slHb">Salida</label><input id="slHb" type="time" value="${E(c.b)}" data-in="sc:b"></div></div>
      <div class="lbl" style="margin-top:4px">Días laborables</div><div class="chips" style="flex-wrap:wrap">${DS.map(d=>`<button type="button" class="${c.days.includes(d)?'on':''}" aria-pressed="${c.days.includes(d)}" data-sx="cfgdia:${d}">${DSC[d]}</button>`).join('')}</div>
      <div style="font-size:14px;color:#6B5E55">El domingo y los feriados que no trabaja se pagan como descanso. Cada jornada se suma sola a la hora de salida.</div>`;
    else h+=`<div style="font-size:14px;color:#6B5E55">Por horas: solo se suman las jornadas que registras en «Asistencia».</div>`;
    h+=`<div class="fld"><label for="slBono">Bono por pedido entregado (S/)</label><input id="slBono" inputmode="decimal" value="${E(c.bono)}" placeholder="0.00" data-in="sc:bono"></div><div style="font-size:14px;color:#6B5E55">Se suma por cada pedido que entrega en el día. Déjalo vacío o en 0 si no lleva bono.</div>`;
    h+=`<button type="button" class="b o" data-sx="cfgsave">Guardar configuración</button></div>`;
    return h;
  }
  function slVista(){
    const m=SL.moto,S2=window.PdSueldo,r=calcS(m),f=SL.f,x=slx().data,nom=m.nombre_completo||'Motorizado';
    const hd=t=>top3(nom,t,'');
    if(SL.vista==='dia'){const d=r&&r.ok&&(r.current.days||[]).find(y=>y.date===SL.dia&&!y.adjDay);if(!d){SL.vista=null;return null}
      const titulo=capS(S2.parse(d.date).toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long'}));
      const base=M(S2.baseFor(m)+(d.work&&d.dow!=='domingo'?S2.GAS:0));
            const puedeAdel=!!((d.work||d.rest)&&(d.status==='hoy'||d.status==='futuro'));
      const TH=S2.horasTurno(m),pc=d.parcial;
      const EST={trabajado:pc?'Trabajó '+fH(pc.horas)+' h de '+fH(TH)+' h':'Trabajado',descanso:d.holiday?'Feriado pagado':'Descanso pagado',falta:'Falta',hoy:'Hoy · se suma '+r.endAt,futuro:d.work?'Día laborable':d.rest?'Descanso':'Libre',libre:'Libre (no se paga)',antes:'Antes de su ingreso'};
      let h=avisos()+`<div class="cd"><div class="lbl">Estado del día</div><div style="font-size:18px;font-weight:800">${E(d.adel?'Adelantado · cuenta como trabajado':EST[d.status]||'—')}</div>${d.gas?`<div style="font-size:14px;color:#6B5E55">Incluye gasolina ${M(d.gas)}</div>`:''}</div>`;
      {const bf=slRows().filter(y=>tipoS(y)==='jornada'&&String(y.fecha).slice(0,10)===d.date&&Number(y.bono_pedidos_monto)>0);if(bf.length)h+=`<div class="cd"><div class="lbl">Bono por pedidos</div><div style="font-size:18px;font-weight:800">${M(bf.reduce((a,y)=>a+Number(y.bono_pedidos_monto),0))}</div><div style="font-size:14px;color:#6B5E55">${bf.reduce((a,y)=>a+(Number(y.bono_pedidos_cantidad)||0),0)} pedidos entregados ese día</div></div>`}
      if(d.status==='falta')h+=`<div class="cd"><div class="lbl">Falta registrada</div><div style="font-size:15px">${E(d.falta&&d.falta.descripcion||'Falta')}</div><button type="button" class="b" data-sx="dquitar">Quitar falta</button></div>`;
      if(d.adel)h+=`<div class="cd"><div class="lbl">Día adelantado</div><div style="font-size:14px;color:#6B5E55">Ya se cuenta como trabajado (${E(base)}).</div><button type="button" class="b" data-sx="ddesadel">Quitar adelanto del día</button></div>`;
      else if(puedeAdel)h+=`<div class="cd"><div class="lbl">Adelantar día trabajado</div><div style="font-size:14px;color:#6B5E55">Se cuenta como trabajado desde ahora y se suma a la ${E(S2.periodOf(d.date).label)} (${E(base)}).</div><button type="button" class="b o" data-sx="dadel">Adelantar día trabajado</button></div>`;
      if(pc)h+=`<div class="cd"><div class="lbl">Solo algunas horas</div><div style="font-size:14px;color:#6B5E55">Se paga ${E(fH(pc.horas))} h de su turno de ${E(fH(TH))} h: sueldo ${M(d.base)} en vez de ${M(S2.baseFor(m))}${d.gas?' (la gasolina del día no cambia)':''}.</div><button type="button" class="b" data-sx="dparcq">Quitar horas: pagar el turno completo</button></div>`;
      else if(d.work&&(d.status==='trabajado'||d.status==='hoy')&&d.date<=S2.todayIso())h+=`<div class="cd"><div class="lbl">Trabajó solo algunas horas</div><div style="font-size:14px;color:#6B5E55">Su turno es de ${E(fH(TH))} h. Escribe las horas que trabajó: ese día solo se le suman esas horas.</div><div class="fld"><label for="slDph">Horas trabajadas</label><input id="slDph" inputmode="decimal" value="${E(f.dph||'')}" data-in="sx:dph" placeholder="Ej. 3"></div><button type="button" class="b o" data-sx="dparc">Guardar horas del día</button></div>`;
      /* todo lo del día se configura aquí (calendario): falta, vacaciones/permiso, puntualidad GPS y justificación */
      {const rows=slRows(),vr=rows.filter(y=>esVac(y)&&(tipoS(y)==='falta'||tipoS(y)==='jornada')&&String(y.fecha).slice(0,10)===d.date);
        if(SL.__dF!==d.date){SL.__dF=d.date;f.dmot='';f.ob=d.date;f.ow='';if(!f.vt)f.vt='Permiso';if(!f.vp)f.vp='sin'}f.ff=d.date;f.oa=d.date;if(!f.ob||f.ob<d.date)f.ob=d.date;
        if(vr.length)h+=`<div class="cd"><div class="lbl">Vacaciones y permisos</div>${vr.map(y=>`<div class="mv"><span class="tx" style="flex:1 1 0%;min-width:0"><b>${/^vacaciones/i.test(String(y.descripcion||''))?'Vacaciones':'Permiso'}</b><span>${tipoS(y)==='jornada'?'Pagado':'Sin pago'}${String(y.descripcion||'').includes('·')?' · '+E(String(y.descripcion).split('·').slice(1).join('·').trim()):''}</span></span><button type="button" class="b" style="width:auto;padding:0 14px;height:40px" data-sx="delreg:${E(y.id)}">Quitar</button></div>`).join('')}</div>`;
        const okDia=(d.work||d.rest)&&!['antes','libre','dia31'].includes(d.status);
        if(okDia&&d.status!=='falta'&&!vr.length)h+=`<div class="cd"><div class="lbl">Marcar falta</div><div class="fld"><label for="slDf">Motivo (opcional)</label><input id="slDf" maxlength="200" value="${E(f.dmot||'')}" data-in="sx:dmot" placeholder="Ej. No se presentó"></div><div style="font-size:14px;color:#6B5E55">Ese día no se pagará.</div><button type="button" class="b rojo" data-sx="falta">Marcar falta</button></div>`;
        if(okDia&&d.status!=='falta'&&!vr.length&&!d.adel)h+=`<div class="cd"><div class="lbl">Vacaciones o permiso</div><div class="seg" style="grid-template-columns:1fr 1fr"><button type="button" class="${f.vt==='Vacaciones'?'on':''}" data-sx="vt:Vacaciones">Vacaciones</button><button type="button" class="${f.vt==='Permiso'?'on':''}" data-sx="vt:Permiso">Permiso</button></div><div class="seg" style="grid-template-columns:1fr 1fr"><button type="button" class="${f.vp==='pagado'?'on':''}" data-sx="vp:pagado">Pagado</button><button type="button" class="${f.vp==='sin'?'on':''}" data-sx="vp:sin">Sin pago</button></div><div class="fld"><label for="slOb">Hasta (si son varios días)</label><input id="slOb" type="date" value="${E(f.ob||d.date)}" min="${E(d.date)}" data-in="sx:ob"></div><div class="fld"><label for="slOw">Motivo (opcional)</label><input id="slOw" maxlength="200" value="${E(f.ow||'')}" data-in="sx:ow" placeholder="Ej. Viaje familiar"></div><button type="button" class="b o" data-sx="offsi">Registrar ${E(String(f.vt||'permiso').toLowerCase())}</button></div>`;
        if(x&&d.work&&(d.status==='trabajado'||d.status==='hoy'||d.status==='falta')){const cfg=r.cfg,start=cfg.times.start,t=x.tard,y=x.gps.find(z=>String(z.fecha).slice(0,10)===d.date),rr=x.rev.find(z=>String(z.fecha).slice(0,10)===d.date);let est,acc='';
          if(!y){est=d.status==='hoy'?'<span class="pl n">Aún sin conexión</span>':'<span class="pl r">Sin conexión GPS</span>';if(d.status==='trabajado'&&!rr)acc=`<button type="button" class="b rojo" data-sx="gfalta:${d.date}">Marcar falta</button><button type="button" class="b" data-sx="perdonar:${d.date}">Sí estuvo</button>`}
          else{const tarde=Math.max(0,hmS(y.primera)-start-(Number(t.tolerancia)||0));est=tarde>0?`<span class="pl m">Tarde ${tarde} min</span>`:'<span class="pl g">A tiempo</span>';if(tarde>0&&!rr){const mo=r2s(Math.ceil(tarde/(Number(t.cada)||15))*(Number(t.monto)||0));acc=`<button type="button" class="b o" data-sx="tard:${d.date}:${tarde}:${mo}">Descontar ${M(mo)}</button><button type="button" class="b" data-sx="perdonar:${d.date}">Perdonar</button>`}}
          if(rr){acc='';est=`<span class="pl ${rr.decision==='perdonado'?'g':'r'}">${rr.decision==='perdonado'?'Perdonado':rr.decision==='falta'?'Falta registrada':'Tardanza descontada'}</span>`}
          h+=`<div class="cd"><div class="lbl">Puntualidad por GPS</div><div class="mv" style="flex-wrap:wrap;border:0;padding:0"><span class="tx" style="flex:1 1 0%;min-width:0"><b>Entró ${E(y?String(y.primera).slice(0,5):'—')} · salió ${E(y?String(y.ultima).slice(0,5):'—')}</b></span>${est}${acc?`<div class="btns b2" style="width:100%">${acc}</div>`:''}</div><button type="button" class="b" data-sx="vtard">Configurar tardanzas</button></div>`}
        if(x&&x.justif)x.justif.filter(j=>String(j.fecha).slice(0,10)===d.date).forEach(j=>{h+=`<div class="cd"><div class="lbl">Justificación enviada</div><div style="font-size:15px">${E(j.motivo||'')}</div>${j.visto_en?'<span class="pl g">Visto</span>':''}<div class="btns${j.foto_url&&!j.visto_en?' b2':''}">${j.foto_url?`<a class="b" href="${E(j.foto_url)}" target="_blank" rel="noopener">Ver justificante</a>`:''}${j.visto_en?'':`<button type="button" class="b" data-sx="visto:${E(j.id)}">Marcar como visto</button>`}</div></div>`});
        if(d.holiday)h+=U.note('Feriado nacional: si no trabaja, se paga como descanso.');}
      return {head:hd(titulo),body:h};
    }
    if(SL.vista==='boleta'){const q=x&&x.cierres.find(c=>c.periodo===SL.bol);if(!q){SL.vista=null;return null}const d=q.detalle||{};
      const txt=['*pidemas.pe · Boleta de pago*',nom,(d.label||q.periodo),'','Días pagados: '+(d.dias||0)+(d.descansos?' + '+d.descansos+' descanso(s)':'')+(d.faltas?' · faltas: '+d.faltas:''),'Sueldo: '+M(d.sueldo),'Gasolina: '+M(d.gasolina),...(d.bono>0?['Bono por pedidos ('+(d.pedidos_bono||0)+'): '+M(d.bono)]:[]),'*Ganado: '+M(q.ganado)+'*',...(d.descuentos||[]).map(y=>'− '+y.d+': '+M(y.m)),...(d.pagos||[]).map(y=>'Pago '+fDs(y.f)+': '+M(y.m)),'*Pendiente: '+M(q.pendiente)+'*',q.recibido_conforme_en?'✓ Recibió conforme':''].join('\n');
      const tel=String(m.telefono||'').replace(/\D/g,'').replace(/^(\d{9})$/,'51$1');
      let h=`<div class="amt"><div class="k">${E(capS(d.label||q.periodo))}</div><div class="n">${M(q.pendiente)}</div><div class="pill">${q.recibido_conforme_en?'Recibió conforme el '+E(dtl(q.recibido_conforme_en)):'Esperando su «Recibí conforme»'}</div></div>`;
      h+=`<div class="cd"><div class="lbl">Boleta de pago</div>${liS('Días pagados','',(d.dias||0)+(d.descansos?' + '+d.descansos+' desc.':''))}${d.faltas?liS('Faltas','',d.faltas):''}${liS('Sueldo','',M(d.sueldo))}${liS('Gasolina','',M(d.gasolina))}${d.bono>0?liS('Bono por pedidos',(d.pedidos_bono||0)+' pedidos',M(d.bono)):''}${liS('Ganado','',M(q.ganado))}${(d.descuentos||[]).map(y=>liS(E(y.d||'Descuento'),'','− '+M(y.m),'color:#B42318')).join('')}${(d.pagos||[]).map(y=>liS('Pago '+E(fDs(y.f)),'',M(y.m))).join('')}<div class="li" style="border-top:1px solid #F1E4DA;padding-top:8px"><span>Pendiente</span><b style="font-size:18px">${M(q.pendiente)}</b></div></div>`;
      h+=`<a class="b g" target="_blank" rel="noopener" href="https://wa.me/${E(tel)}?text=${encodeURIComponent(txt)}">${U.I&&U.I.wa||''}Enviar boleta por WhatsApp</a>`;
      return {head:hd('Boleta'),body:h};
    }
    if(SL.vista==='hist'){const T={jornada:'Jornada',falta:'Falta',pago:'Pago',descuento:'Descuento'};let h;
      if(SL.hist==null)h='<div class="load">Cargando…</div>';else if(typeof SL.hist==='string')h=`<div class="err">${E(SL.hist)}</div>`;
      else h=SL.hist.length?`<div class="cd">${porDiaA(SL.hist,y=>y.creado_en,y=>{const z=y.despues||y.antes||{},a=y.antes||{};return `<div class="mv"><span class="tx" style="flex:1 1 0%;min-width:0"><b>${E(T[tipoS(z)]||z.tipo||'Registro')} ${E(y.accion||'')}${z.fecha?' · '+E(fDs(String(z.fecha).slice(0,10))):''}</b><span>${E(dtl(y.creado_en))} · ${y.es_admin?'Administración':'Sistema / motorizado'}${z.monto!=null?' · '+M(z.monto):''}${y.accion==='editado'&&a.monto!=null&&String(a.monto)!==String(z.monto)?' (antes '+M(a.monto)+')':''}${z.descripcion?' · '+E(z.descripcion):''}</span></span></div>`})}</div>`:'<div class="vac">Sin cambios registrados todavía.</div>';
      return {head:hd('Historial de cambios'),body:h};
    }
    if(SL.vista==='tard'){
      return {head:hd('Tardanzas'),body:avisos()+U.note('Se compara la primera conexión de su app con la hora de entrada. Aplica a todos los motorizados.')+`<div class="cd"><div class="fld"><label for="slT1">Tolerancia (minutos sin descuento)</label><input id="slT1" inputmode="numeric" value="${E(f.t1)}" data-in="sx:t1"></div><div class="fld"><label for="slT2">Cada cuántos minutos de retraso</label><input id="slT2" inputmode="numeric" value="${E(f.t2)}" data-in="sx:t2"></div><div class="fld"><label for="slT3">Se descuenta (S/)</label><input id="slT3" inputmode="decimal" value="${E(f.t3)}" data-in="sx:t3"></div><button type="button" class="b o" data-sx="tsave">Guardar</button></div>`};
    }
    SL.vista=null;return null;
  }
  function slVivo(k,el){const f=SL.f,S2=window.PdSueldo;
    if(k==='oa'||k==='ob'){if(k==='oa'&&(!f.ob||f.ob<f.oa)){f.ob=f.oa;const b=root.getElementById('slOb');if(b)b.value=f.ob}const i=root.getElementById('slOi');if(i)i.textContent=offInfo();return}
    if(k==='shh'||k==='shp'||k==='shg'){if(k==='shp')f.shpT=1;if(k==='shg')f.shgT=1;
      if(k==='shh'){const s=S2.hourly(numv(f.shh));if(!f.shpT){f.shp=s.sueldo?s.sueldo.toFixed(2):'';const e=root.getElementById('slShp');if(e)e.value=f.shp}if(!f.shgT){f.shg=s.gas?s.gas.toFixed(2):'';const e=root.getElementById('slShg');if(e)e.value=f.shg}}
      const t=root.getElementById('slSht');if(t)t.textContent=M((numv(f.shp)||0)+(numv(f.shg)||0))}}
  function montoPer(k){const r=calcS(SL.moto),p=r&&(r.periods||[]).find(y=>y.key===k);SL.monto=p&&p.balance>0.004&&!(p.needsDesc&&!p.descSet)?p.balance.toFixed(2):''}
  async function slAccion(v){
    const i=v.indexOf(':'),a=i<0?v:v.slice(0,i),arg=i<0?'':v.slice(i+1);
    const m=SL.moto,S2=window.PdSueldo,f=SL.f;if(!m||!S2)return;const id=m.id,nom=m.nombre_completo||'este motorizado';
    switch(a){
      case 'pest':SL.pest=arg;SL.msg='';SL.ok='';return;
      case 'met':SL.met=SL.met===arg?'':arg;if(SL.met==='Efectivo')SL.cap=null;return;
      case 'vercap':{const y=slRows().find(z=>String(z.id)===arg);if(!y||!y.comprobante)return;const q=await D().storage.from('docs-motorizados').createSignedUrl(y.comprobante,3600);const u=q.data&&q.data.signedUrl;if(!u){SL.msg='No se pudo abrir la captura.';return}if(/pdf/.test(y.comprobante_tipo||''))window.open(u,'_blank','noopener');else window.pdVerDoc({titulo:'Captura del pago',html:`<img src="${E(u)}" alt="Captura" style="width:100%;height:auto;display:block">`});return}
      case 'modo':SL.modo=arg;SL.per='';SL.monto='';SL.nota='';SL.msg='';SL.mot='';SL.motx='';return;
      case 'amot':SL.mot=arg;SL.msg='';return;
      case 'per':SL.per=arg;if(SL.modo==='pago')montoPer(arg);else SL.monto='';return;
      case 'pagarper':SL.pest='pagos';SL.modo='pago';SL.per=arg;montoPer(arg);SL.msg='';SL.ok='';return;
      case 'tipo':SL.cfg.tipo=arg;return;
      case 'cfgdia':{const s=SL.cfg.days,j=s.indexOf(arg);j<0?s.push(arg):s.splice(j,1);return}
      case 'dt':f.dt=arg;return;
      case 'vt':f.vt=arg;return;
      case 'vp':f.vp=arg;return;
      case 'ad':f.ad=arg;return;
      case 'dia':SL.dia=arg;abrirV('dia');return;
      case 'boleta':SL.bol=arg;abrirV('boleta');return;
      case 'pall':SL.pall=!SL.pall;return;
      case 'qall':SL.qall=!SL.qall;return;
      case 'hist':{SL.hist=null;abrirV('hist');D().from('control_sueldos_historial').select('*').eq('motorizado_id',id).order('creado_en',{ascending:false}).limit(80).then(q=>{SL.hist=q.error?q.error.message:(q.data||[]);key='';pintar()},e=>{SL.hist=String(e&&e.message||e);key='';pintar()});return}
      case 'vtard':{const t=(slx().data||{}).tard||{tolerancia:10,cada:15,monto:2};f.t1=String(t.tolerancia);f.t2=String(t.cada);f.t3=String(t.monto);abrirV('tard');return}
    }
    SL.msg='';SL.ok='';
    const fin=async(t,soloX)=>{if(SL.vista)cerrarV();await slRe(soloX);SL.ok=t};
    try{
      if(a==='pagar'){const monto=r2s(numv(SL.monto));
        if(!SL.met){SL.msg='Elige cómo le pagaste: efectivo o Yape.';return}
        if(SL.modo==='adelanto'){if(!SL.per){SL.msg='Elige la quincena que adelantas.';return}if(!(monto>0)){SL.msg='Escribe un monto válido.';return}const moT=SL.mot==='Otro'?String(SL.motx||'').trim():SL.mot;if(!moT){SL.msg=SL.mot==='Otro'?'Escribe el motivo del adelanto.':'Elige para qué es el adelanto.';return}
          const lab=S2.periodOf(SL.per.slice(0,10)).label;if(!(await confS('¿Registrar un adelanto de '+M(monto)+' a '+nom+' para '+moT.toLowerCase()+' ('+lab+')?')))return;
          const av=await slInsPago({motorizado_id:id,fecha:S2.todayIso(),tipo:'pago',monto,descripcion:slDet('Adelanto de sueldo · Para: '+moT),periodo:SL.per});
          SL.monto='';SL.nota='';SL.mot='';SL.motx='';return fin('Adelanto registrado: '+M(monto)+'.'+av)}
        const r=calcS(m);if(!r||!r.ok){SL.msg='Completa primero la configuración del motorizado.';return}
        const p=(r.periods||[]).find(y=>y.key===SL.per);if(!p){SL.msg='Elige la quincena que pagas.';return}if(!(monto>0)){SL.msg='Escribe un monto válido.';return}
        if(p.needsDesc&&!p.descSet){SL.msg='Primero registra el descuento AFP/ONP de fin de mes (pon 0 si no tiene).';return}
        if(monto>p.balance+0.004&&!(await confS('El monto es mayor a lo pendiente de esa quincena ('+M(Math.max(0,p.balance))+'). ¿Registrar de todas formas?')))return;
        if(!(await confS('¿Registrar un pago de '+M(monto)+' a '+nom+' por la '+p.label+'?')))return;
        const av=await slInsPago({motorizado_id:id,fecha:S2.todayIso(),tipo:'pago',monto,descripcion:slDet('Pago de sueldo'),periodo:p.key});
        SL.per='';SL.monto='';SL.nota='';return fin('Pago registrado: '+M(monto)+'.'+av)}
      if(a==='desc'){const r=calcS(m),p=r&&(r.periods||[]).find(y=>y.key===SL.per);if(!p)return;const raw=String(f.dm??'').trim(),monto=numv(raw);
        if(raw===''||!Number.isFinite(monto)||monto<0){SL.msg='Escribe el monto del descuento (pon 0 si no tiene).';return}
        for(const y of afpRows(p))await delS('control_sueldos',y.id);
        await insS({motorizado_id:id,fecha:S2.todayIso(),tipo:'descuento',monto:r2s(monto),descripcion:'Descuento '+(f.dt||'AFP'),periodo:p.key});
        f.dk='';await fin('Descuento '+(f.dt||'AFP')+' guardado: '+M(monto)+'.');montoPer(p.key);return}
      if(a==='delpago'){if(!(await confS('¿Anular este pago? Se volverá a mostrar como pendiente.')))return;await delS('control_sueldos',arg);return fin('Pago anulado.')}
      if(a==='offsi'||a==='offno'){const L2=offDias();if(!L2.length){SL.msg='Elige fechas válidas («Hasta» no puede ser antes de «Desde»).';return}
        const rows=slRows(),S3=new Set(L2);
        if(a==='offsi'){if(L2.length>62){SL.msg='Máximo 62 días por registro.';return}
          const ocup=new Set(rows.filter(y=>tipoS(y)==='falta'||(tipoS(y)==='jornada'&&esVac(y))).map(y=>String(y.fecha).slice(0,10)));
          const pag=f.vp!=='sin',tipo=f.vt||'Vacaciones',mot=String(f.ow||'').trim(),desc=(tipo==='Vacaciones'?(pag?'Vacaciones pagadas':'Vacaciones sin pago'):(pag?'Permiso pagado':'Permiso sin pago'))+(mot?' · '+mot:'');
          const ins=L2.filter(d=>!ocup.has(d)).map(d=>({motorizado_id:id,fecha:d,tipo:pag?'jornada':'falta',monto:0,descripcion:desc,periodo:S2.periodOf(d).key}));
          if(!ins.length){SL.msg='Esas fechas ya tienen una falta, vacaciones o permiso registrado.';return}
          if(!(await confS('¿Registrar '+ins.length+' día'+(ins.length===1?'':'s')+' de '+tipo.toLowerCase()+' '+(pag?'pagado':'sin pago')+' para '+nom+'?')))return;
          await insS(ins);f.ow='';try{window.pdhReload&&window.pdhReload()}catch(_){}return fin(tipo+' registrad'+(tipo==='Vacaciones'?'as':'o')+': '+ins.length+' día'+(ins.length===1?'':'s')+(pag?' pagado':' sin pago')+(ins.length===1?'':'s')+'.')}
        const del=rows.filter(y=>S3.has(String(y.fecha).slice(0,10))&&(tipoS(y)==='falta'||(tipoS(y)==='jornada'&&esVac(y))));if(!del.length){SL.msg='No hay faltas, vacaciones ni permisos en esas fechas.';return}
        if(!(await confS('¿Quitar '+del.length+' registro'+(del.length===1?'':'s')+' (faltas, vacaciones o permisos) entre esas fechas?')))return;
        for(const y of del)await delS('control_sueldos',y.id);try{window.pdhReload&&window.pdhReload()}catch(_){}return fin('Fechas quitadas.')}
      if(a==='delreg'){const y=slRows().find(z=>String(z.id)===arg);if(!y)return;const t=tipoS(y)==='falta'?(esVac(y)?'este día sin pago':'esta falta'):S2.isParcial(y)?'las horas de este día (se pagará el turno completo)':esVac(y)?'este día de vacaciones o permiso':'el adelanto de este día';
        if(!(await confS('¿Quitar '+t+' ('+fDs(y.fecha)+')?')))return;await delS('control_sueldos',arg);return fin('Listo, se quitó.')}
      if(a==='dadel'){const dd=(calcS(m).current.days||[]).find(z=>z.date===f.ad&&!z.adjDay);if(!dd){SL.msg='Elige el día que adelantas.';return}
        if(!(await confS('¿Adelantar el '+fDs(dd.date)+' como día trabajado de '+nom+'?')))return;
        await insS({motorizado_id:id,fecha:dd.date,tipo:'jornada',monto:0,descripcion:'Día adelantado',periodo:S2.periodOf(dd.date).key});f.ad='';return fin('Día adelantado: ya cuenta como trabajado.')}
      if(a==='jor'){const fecha=f.shf,horas=numv(f.shh),pay=numv(f.shp)||0,gas=numv(f.shg)||0;
        if(!fecha){SL.msg='Elige la fecha de la jornada.';return}if(!(horas>0)){SL.msg='Escribe las horas trabajadas.';return}if(fecha>S2.todayIso()){SL.msg='No puedes registrar una jornada de una fecha futura.';return}
        if(slRows().some(y=>tipoS(y)==='jornada'&&String(y.fecha).slice(0,10)===fecha)&&!(await confS('Ya hay una jornada el '+fDs(fecha)+'. ¿Registrar otra?')))return;
        const base={motorizado_id:id,fecha,tipo:'jornada',monto:r2s(pay),descripcion:horas+' h · gasolina S/ '+gas.toFixed(2),periodo:S2.periodOf(fecha).key};
        let q=await D().from('control_sueldos').insert({...base,horas,gasolina:r2s(gas)});if(q.error&&/horas|gasolina/.test(q.error.message||''))q=await D().from('control_sueldos').insert(base);if(q.error)throw q.error;
        Object.assign(f,{shh:'',shp:'',shg:'',shpT:0,shgT:0});return fin('Jornada registrada.')}
      if(a==='deljor'){if(!(await confS('¿Anular esta jornada? Dejará de sumarse al sueldo.')))return;await delS('control_sueldos',arg);return fin('Jornada anulada.')}
      if(a==='cfgsave'){const c=SL.cfg;
        if(c.tipo==='completo'){if(!c.hire||!c.a||!c.b||!c.days.length){SL.msg='Completa la fecha de ingreso, el horario y al menos un día laborable.';return}if(c.a===c.b){SL.msg='La hora de entrada y de salida no pueden ser iguales.';return}}
        const days=DS.filter(d=>c.days.includes(d));
        const patch=c.tipo==='por_horas'?{tipo_sueldo:'por_horas',fecha_ingreso:c.hire||null}:{tipo_sueldo:'completo',fecha_ingreso:c.hire,horario_trabajo:c.a+' – '+c.b,dias_laborables:days};
        const bono=r2s(numv(c.bono||0));if(!(bono>=0&&bono<=20)){SL.msg='El bono por pedido debe ser un monto entre S/ 0 y S/ 20.';return}patch.bono_por_pedido=bono;
        const q=await D().from('motorizados').update(patch).eq('id',id).select('*').maybeSingle();
        if(q.error){if(/tipo_sueldo/.test(q.error.message||''))throw new Error('falta la columna tipo_sueldo en motorizados.');throw q.error}if(!q.data)throw new Error('No se actualizó el motorizado (revisa permisos).');
        Object.assign(m,q.data);SL.cfg=null;await fin('Configuración guardada.');const r=calcS(SL.moto);if(r&&r.ok)SL.pest='resumen';return}
      const d=SL.vista==='dia'&&calcS(m)?.current?.days?.find(y=>y.date===SL.dia&&!y.adjDay);
      if(a==='falta'){const fe=f.ff,r=calcS(m),dd=r&&r.ok&&(r.periods||[]).flatMap(y=>y.days||[]).find(y=>y.date===fe&&!y.adjDay);
        if(!fe){SL.msg='Elige el día de la falta.';return}if(!dd||!(dd.work||dd.rest)||['antes','libre','dia31'].includes(dd.status)){SL.msg='Ese día no es un día pagado para '+nom+'.';return}if(dd.status==='falta'){SL.msg='Ese día ya tiene una falta registrada.';return}
        if(!(await confS('¿Registrar falta a '+nom+' el '+fDs(fe)+'?')))return;
        await insS({motorizado_id:id,fecha:fe,tipo:'falta',monto:0,descripcion:String(f.dmot||'').trim()||'Falta',periodo:S2.periodOf(fe).key});f.dmot='';return fin('Falta registrada el '+fDs(fe)+'.')}
      if(a==='parc'||(a==='dparc'&&d)){const fe=a==='dparc'?d.date:f.pf,hh=r2s(numv(a==='dparc'?f.dph:f.ph)),TH=S2.horasTurno(m),r=calcS(m);
        const dd=r&&r.ok&&(r.periods||[]).flatMap(y=>y.days||[]).find(y=>y.date===fe&&!y.adjDay);
        if(!fe){SL.msg='Elige el día.';return}if(fe>S2.todayIso()){SL.msg='No puedes registrar horas de un día que todavía no llega.';return}
        if(!dd||!dd.work){SL.msg='Ese día no es laborable para '+nom+'.';return}if(dd.status==='falta'){SL.msg='Ese día tiene una falta registrada. Quítala primero.';return}
        if(!(hh>0)){SL.msg='Escribe cuántas horas trabajó.';return}if(hh>=TH){SL.msg='Su turno es de '+fH(TH)+' h. Escribe menos horas (si trabajó todo el turno no registres nada).';return}
        const prev=slRows().filter(y=>S2.isParcial(y)&&String(y.fecha).slice(0,10)===fe);
        const mot=a==='parc'?String(f.pmo||'').trim():'';const pago=S2.DAY8/8*hh;
        if(!(await confS('¿'+(prev.length?'Cambiar':'Registrar')+' '+fH(hh)+' h trabajadas el '+fDs(fe)+'?\nSu turno es de '+fH(TH)+' h. Ese día se le pagará '+M(pago)+' de sueldo'+(dd.gas?' + gasolina':'')+'.')))return;
        const row={motorizado_id:id,fecha:fe,tipo:'jornada',monto:0,descripcion:'Horas parciales · '+fH(hh)+' h'+(mot?' · '+mot:''),periodo:S2.periodOf(fe).key};
        let q=await D().from('control_sueldos').insert({...row,horas:hh});if(q.error&&/horas/.test(q.error.message||''))q=await D().from('control_sueldos').insert(row);if(q.error)throw q.error;
        for(const y of prev)await delS('control_sueldos',y.id);
        f.ph='';f.pmo='';f.dph='';return fin('Listo: el '+fDs(fe)+' se paga por '+fH(hh)+' h.')}
      if(a==='dparcq'&&d&&d.parcial){const prev=slRows().filter(y=>S2.isParcial(y)&&String(y.fecha).slice(0,10)===d.date);for(const y of prev)await delS('control_sueldos',y.id);return fin('Listo: el '+fDs(d.date)+' se paga el turno completo.')}
      if(a==='dquitar'&&d&&d.falta){await delS('control_sueldos',d.falta.id);return fin('Falta eliminada.')}
      if(a==='ddesadel'&&d&&d.adel){await delS('control_sueldos',d.adel.id);return fin('Se quitó el adelanto del día.')}
      if(a==='dfalta'&&d){await insS({motorizado_id:id,fecha:d.date,tipo:'falta',monto:0,descripcion:String(f.dmot||'').trim()||'Falta',periodo:S2.periodOf(d.date).key});return fin('Falta registrada el '+fDs(d.date)+'.')}
      if(a==='dadv'&&d){const monto=r2s(numv(f.dam));if(!(monto>0)){SL.msg='Escribe un monto válido.';return}const det=String(f.dde||'').trim();
        await insS({motorizado_id:id,fecha:d.date,tipo:'pago',monto,descripcion:'Adelanto de sueldo'+(det?' · '+det:''),periodo:S2.periodOf(d.date).key});return fin('Adelanto registrado: '+M(monto)+'.')}
      const x=slx().data||{};
      if(a==='cerrar'){const r=calcS(m);let P=r&&(r.periods||[]).find(y=>y.key===arg);if(!P)return;
        if(P.isCurrent&&S2.todayIso()<P.end&&!(await confS('Esta quincena todavía no termina (hasta el '+fDs(P.end)+'). ¿Cerrarla igual?')))return;
        if(P.needsDesc&&!P.descSet&&!(await confS('Falta registrar el descuento AFP/ONP de fin de mes. ¿Cerrar sin él?')))return;
        let n=0;for(const p of (x.prestamos||[]).filter(p=>p.activo!==false)){if(!slRows().some(y=>String(y.prestamo_id||'')===String(p.id)&&String(y.periodo)===arg)){if(await aplicarCuota(p,P))n++}}
        if(n){await slRe();P=(calcS(SL.moto).periods||[]).find(y=>y.key===arg)}
        const r3=calcS(SL.moto),gas=r3.hourly?r2s(P.gasTotal):r2s(P.gasDays*S2.GAS);
        const det={label:P.label,dias:P.worked+P.adj,descansos:P.rest,faltas:P.faltas,horas:P.hours,sueldo:r2s(P.earned-gas-(P.bono||0)),gasolina:gas,bono:r2s(P.bono||0),pedidos_bono:P.bonoN||0,descuentos:(P.descRows||[]).map(y=>({d:y.descripcion,m:Number(y.monto)})),pagos:(P.payments||[]).map(y=>({f:y.fecha,d:y.descripcion,m:Number(y.monto)}))};
        if(!(await confS('¿Cerrar la '+P.label+'?\nGanado '+M(P.earned)+' · descuentos '+M(P.desc)+' · pagado '+M(P.paid)+' · pendiente '+M(Math.max(0,P.balance))+(n?'\nSe descontó '+n+' cuota'+(n===1?'':'s')+' de préstamo.':''))))return;
        let uid=null;try{uid=(await D().auth.getUser()).data.user.id}catch(_){}
        const q=await D().from('quincenas_cerradas').insert({motorizado_id:id,periodo:arg,inicio:P.start,fin:P.end,ganado:r2s(P.earned),descuentos:r2s(P.desc),pagado:r2s(P.paid),pendiente:r2s(Math.max(0,P.balance)),detalle:det,cerrado_por:uid});if(q.error)throw q.error;
        if(m.usuario_id)try{await D().from('notificaciones').insert({usuario_id:m.usuario_id,tipo:'sistema',titulo:'Tu boleta está lista',mensaje:'Se cerró tu '+P.label+'. Revisa tu boleta y toca «Recibí conforme».'})}catch(_){}
        return fin('Quincena cerrada.',true)}
      if(a==='reabrir'){const q=(x.cierres||[]).find(c=>c.periodo===arg);if(!q)return;if(!(await confS('¿Reabrir esta quincena? Se podrán volver a cambiar días, faltas y descuentos, y el motorizado tendrá que confirmar otra vez.')))return;await delS('quincenas_cerradas',q.id);return fin('Quincena reabierta.',true)}
      if(a==='tard'){const [fe,mn,mo]=arg.split(':');if(!(await confS('¿Descontar '+M(+mo)+' por llegar '+mn+' min tarde el '+fDs(fe)+'?')))return;
        await insS({motorizado_id:id,fecha:fe,tipo:'descuento',monto:+mo,descripcion:'Tardanza '+fDs(fe)+' · '+mn+' min',periodo:S2.periodOf(fe).key});
        await D().from('asistencia_revisada').upsert({motorizado_id:id,fecha:fe,decision:'tardanza',minutos:+mn});return fin('Tardanza descontada.')}
      if(a==='gfalta'){if(!(await confS('¿Registrar falta el '+fDs(arg)+'? No tuvo ninguna conexión ese día.')))return;
        await insS({motorizado_id:id,fecha:arg,tipo:'falta',monto:0,descripcion:'Sin conexión GPS',periodo:S2.periodOf(arg).key});
        await D().from('asistencia_revisada').upsert({motorizado_id:id,fecha:arg,decision:'falta'});return fin('Falta registrada.')}
      if(a==='perdonar'){const q=await D().from('asistencia_revisada').upsert({motorizado_id:id,fecha:arg,decision:'perdonado'});if(q.error)throw q.error;return fin('Marcado como perdonado.',true)}
      if(a==='visto'){const q=await D().from('justificaciones').update({visto_en:new Date().toISOString()}).eq('id',arg);if(q.error)throw q.error;return fin('Justificación marcada como vista.',true)}
      if(a==='prestar'){const mo=r2s(numv(f.pm)),c=Math.round(numv(f.pc)||0),why=String(f.po||'').trim();if(!(mo>0)||!(c>=1&&c<=24)){SL.msg='Escribe el monto y de 1 a 24 cuotas.';return}
        if(!(await confS('¿Registrar un préstamo de '+M(mo)+' en '+c+' cuota'+(c===1?'':'s')+' de '+M(mo/c)+'?')))return;
        const q=await D().from('prestamos').insert({motorizado_id:id,monto:mo,cuotas:c,motivo:why||null});if(q.error)throw q.error;f.pm='';f.pc='2';f.po='';return fin('Préstamo registrado.',true)}
      if(a==='cuota'){const p=(x.prestamos||[]).find(y=>String(y.id)===arg);if(!p)return;const r=calcS(m);if(!(await confS('¿Descontar '+M(cuotaMonto(p))+' de la '+r.current.label+'?')))return;await aplicarCuota(p,r.current);return fin('Cuota descontada.')}
      if(a==='anular'){if(!(await confS('¿Anular el saldo pendiente de este préstamo? Ya no se descontarán más cuotas.')))return;const q=await D().from('prestamos').update({activo:false}).eq('id',arg);if(q.error)throw q.error;return fin('Saldo del préstamo anulado.',true)}
      if(a==='tsave'){const t={tolerancia:Math.max(0,Math.round(numv(f.t1)||0)),cada:Math.max(1,Math.round(numv(f.t2)||15)),monto:Math.max(0,r2s(numv(f.t3)))};
        const q=await D().from('ajustes_pidemas').upsert({clave:'tardanza',valor:t,actualizado_en:new Date().toISOString()});if(q.error)throw q.error;return fin('Tardanzas guardadas.',true)}
    }catch(err){SL.ok='';SL.msg='No se pudo guardar: '+String(err&&err.message||err)}
  }
  const cuotasP=p=>slRows().filter(y=>String(y.prestamo_id||'')===String(p.id));
  function cuotaMonto(p){const cu=cuotasP(p),pag=cu.reduce((a,y)=>a+(Number(y.monto)||0),0),rest=r2s(p.monto-pag);if(rest<=0.004)return 0;const base=r2s(p.monto/p.cuotas);return cu.length+1>=p.cuotas?rest:Math.min(base,rest)}
  async function aplicarCuota(p,P){const mo=cuotaMonto(p);if(mo<=0)return false;const n=cuotasP(p).length+1,S2=window.PdSueldo;
    await insS({motorizado_id:p.motorizado_id,fecha:P.end<=S2.todayIso()?P.end:S2.todayIso(),tipo:'descuento',monto:mo,descripcion:'Cuota de préstamo '+n+'/'+p.cuotas+(p.motivo?' · '+p.motivo:''),periodo:P.key,prestamo_id:p.id});return true}

  /* Agenda del celular (Contact Picker de Chrome Android): el usuario elige; devuelve [{nombre,tel,dir}] */
  const agendaOk=()=>!!(navigator.contacts&&navigator.contacts.select);
  async function agendaElegir(varios){if(!agendaOk())throw new Error('Tu navegador no permite elegir contactos. Usa Chrome en Android.');
    const props=['name','tel'];
    const L2=await navigator.contacts.select(props,{multiple:!!varios});
    return (L2||[]).map(c=>{const t=(c.tel||[]).map(x=>{const d=String(x).replace(/\D/g,'');return d.length===11&&d.startsWith('51')?d.slice(2):d.slice(-9)}).find(x=>x.length===9&&/^9/.test(x))||'';
      const a=(c.address||[])[0];const dir=a?[a.addressLine&&a.addressLine.join(' '),a.dependentLocality,a.city].filter(Boolean).join(', '):'';
      return {nombre:String((c.name||[])[0]||'').trim(),tel:t,dir}}).filter(x=>x.nombre||x.tel)}
  window.pdAgendaElegir=agendaElegir;window.pdAgendaOk=agendaOk;
  /* =============== CLIENTES (rehecha) =============== */
  const CL={q:'',sel:null,f:null,lim:60};
  function datosCli(force){return cargar('cli',async()=>{const r=await D().from('clientes').select('*');if(r.error)throw r.error;const L2=(r.data||[]).filter(c=>c.activo!==false);L2.sort((a,b)=>cliN(a).localeCompare(cliN(b),'es'));return L2},force)}
  const cliN=c=>String(c.nombre_completo||c.nombre||'').trim();
  const cliT=c=>String(c.telefono||c.numero||c.celular||'');
  const cliU=c=>c.referencia||c.ubicacion_recojo_url||c.ubicacion_url||'';
  const dig=v=>String(v||'').replace(/\D/g,'');
  const waL=t=>{const us=U.usuario&&U.usuario(t);if(us)return 'https://wa.me/'+us;const d=dig(t);return d?'https://wa.me/'+(d.startsWith('51')?d:d.length===9?'51'+d:d):''};
  const pedCli=c=>{const t=dig(cliT(c)).slice(-9);return t?L().filter(o=>dig(o.telefono_cliente||o.telefono_remitente).slice(-9)===t):[]};
  function clientes(){
    const c=datosCli();const head=top2('Clientes','Clientes',`<button type="button" class="ib" data-a="cl:rf" aria-label="Actualizar">${IC.refresh}</button>`);
    if(!c.data)return {head,body:c.err?`<div class="err">${E(c.err)}</div>`:'<div class="load">Cargando clientes…</div>'};
    const A=c.data;let h=`<div class="seg" style="grid-template-columns:1fr 1fr"><button type="button" class="on" data-a="cl:lista">Tus clientes</button><button type="button" class="" data-a="cl:nuevo">Nuevo cliente</button></div>`;
    h+=`<div class="fld"><label for="clQ" style="position:absolute;width:1px;height:1px;overflow:hidden">Buscar cliente</label><input id="clQ" type="search" placeholder="Nombre, teléfono o DNI" value="${E(CL.q)}" data-in="clq"></div>`;
    if(agendaOk())h+=`<button type="button" class="b" data-a="cl:imp" style="height:48px">${CL.imp?E(CL.imp):'Importar de mis contactos'}</button>`;
    h+=`<label class="b" style="height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;text-align:center">${CL.vcf?E(CL.vcf):'Importar archivo de contactos (.vcf)'}<input type="file" accept=".vcf,text/vcard,text/x-vcard,text/directory" hidden onchange="window.pdImpVcf&&window.pdImpVcf(this)"></label>`;
    h+=`<div id="clL" style="display:flex;flex-direction:column;gap:10px">${clFilas()}</div>`;
    return {head,body:h};
  }
  /* Importar un archivo de contactos (.vcf): nombres y números; salta los que ya son clientes */
  window.pdImpVcf=async function(inp){
    const file=inp&&inp.files&&inp.files[0];if(inp)inp.value='';if(!file)return;
    const re=()=>{try{pintar()}catch(_){}};
    try{
      CL.vcf='Leyendo el archivo…';re();
      let txt=await file.text();txt=txt.replace(/\r\n/g,'\n').replace(/\n[ \t]/g,'');
      const qp=v=>{try{const b=[];v.replace(/=\n/g,'').replace(/=([0-9A-Fa-f]{2})|([\s\S])/g,(m,h,c)=>{if(h)b.push(parseInt(h,16));else{for(const x of new TextEncoder().encode(c))b.push(x)}return ''});return new TextDecoder('utf-8',{fatal:false}).decode(new Uint8Array(b))}catch(_){return v}};
      const cla=n=>String(n||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
      const ex=(C2.cli&&C2.cli.data)||[],exT=new Set(ex.map(x=>dig(cliT(x)).slice(-9)).filter(Boolean)),exK=new Set(ex.map(x=>cla(cliN(x))));
      const rows=[],seenT=new Set(),seenK=new Set();let ya=0,sin=0;
      txt.split(/BEGIN:VCARD/i).slice(1).forEach(c=>{
        const L3=c.split('\n');let nom='',tels=[];
        L3.forEach(l=>{const m=/^([^:]+):(.*)$/.exec(l);if(!m)return;const k=m[1].toUpperCase(),v=/QUOTED-PRINTABLE/.test(k)?qp(m[2]):m[2];
          if(/^FN(;|$)/.test(k))nom=v.replace(/\\([,;])/g,'$1').trim();
          else if(!nom&&/^N(;|$)/.test(k))nom=v.split(';').filter(Boolean).reverse().join(' ').trim();
          else if(/^TEL(;|$)/.test(k))tels.push(v)});
        const D2=tels.map(dig).filter(Boolean);if(!D2.length){sin++;return}
        const pe=D2.find(t=>t.length>=9&&t.slice(-9).startsWith('9')&&(t.length===9||t.startsWith('51')));
        const tel=pe?pe.slice(-9):'+'+D2[0];
        if(exT.has(tel.slice(-9))||seenT.has(tel)){ya++;return}
        nom=(nom||('Cliente '+tel)).replace(/\s+/g,' ').slice(0,110);let k=cla(nom);
        if(exK.has(k)||seenK.has(k)){nom=nom+' ('+tel.slice(-4)+')';k=cla(nom);if(exK.has(k)||seenK.has(k)){ya++;return}}
        seenT.add(tel);seenK.add(k);rows.push({nombre_completo:nom,telefono:tel})});
      if(!rows.length){CL.vcf='No hay contactos nuevos en el archivo'+(ya?' ('+ya+' ya son clientes)':'');re();return}
      CL.vcf='';re();
      if(!(await pregunta('Se agregarán '+rows.length+' contactos nuevos a Clientes'+(ya?' (se saltan '+ya+' que ya están)':'')+'. ¿Continuar?')))return;
      let ok=0;
      for(let i=0;i<rows.length;i+=250){const part=rows.slice(i,i+250);CL.vcf='Importando '+Math.min(i+250,rows.length)+' de '+rows.length+'…';re();
        const r=await D().from('clientes').insert(part);if(r.error)throw r.error;ok+=part.length}
      CL.vcf='Listo: '+ok+' contactos agregados';
      try{datosCli(true)}catch(_){}
      re();
    }catch(e){CL.vcf='No se pudo importar: '+(e&&e.message||'error');re()}
  };
  function clFilas(){const c=C2.cli;if(!c||!c.data)return '';const q=CL.q.trim().toLowerCase();
    const L2=c.data.filter(x=>!q||[cliN(x),cliT(x),x.documento||'',x.direccion||''].join(' ').toLowerCase().includes(q));let last='';
    const h=L2.slice(0,CL.lim).map(x=>{const l=(cliN(x).charAt(0)||'#').toUpperCase();const t=l!==last&&!q?`<div class="lbl" style="margin:6px 0 0">${E(l)}</div>`:'';last=l;
      return t+`<button type="button" class="tl" data-cli="${E(x.id)}"><span class="ic" style="font-weight:800;font-size:15px">${iniN(cliN(x))}</span><span class="tx"><b>${E(cliN(x)||'Sin nombre')}</b><span>${E([cliT(x),x.direccion].filter(Boolean).join(' · '))}</span></span>${IC.chev}</button>`}).join('');
    return (h||`<div class="vac">${q?'No hay clientes con ese dato.':'Todavía no hay clientes.'}</div>`)+(L2.length>CL.lim?`<button type="button" class="b" data-a="cl:mas">Ver ${Math.min(60,L2.length-CL.lim)} más</button>`:'')}
  function cliente(){
    const x=CL.sel;if(!x)return {head:top3('Clientes','Cliente'),body:''};
    const ps=pedCli(x),u=cliU(x),map=x.latitud&&x.longitud?`https://www.google.com/maps?q=${x.latitud},${x.longitud}`:/^https?:/i.test(u)?u:'';
    let h=`<div class="ph"><span class="ava">${iniN(cliN(x))}</span><div style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:20px;overflow-wrap:anywhere">${E(cliN(x)||'Sin nombre')}</b><span style="font-size:14px;color:#6B5E55">${ps.length} pedido${ps.length===1?'':'s'}</span></div></div>`;
    h+=`<div class="btns b2">${cliT(x)?`<a class="b g" href="${E(waL(cliT(x)))}" target="_blank" rel="noopener">${U.I.wa}WhatsApp</a><a class="b" href="${U.usuario&&U.usuario(cliT(x))?E(waL(cliT(x))):'tel:'+E(dig(cliT(x)))}">${U.I.phone}Llamar</a>`:''}</div>`;
    h+=`<div class="cd"><div class="li"><span>Teléfono</span><b>${E(cliT(x)||'—')}</b></div><div class="li"><span>DNI</span><b>${E(x.documento||x.dni||'—')}</b></div><div class="li" style="align-items:flex-start"><span>Dirección</span><b style="white-space:normal;text-align:right">${E(x.direccion||'—')}</b></div>${u&&!/^https?:/i.test(u)?`<div class="li" style="align-items:flex-start"><span>Referencia</span><b style="white-space:normal;text-align:right">${E(u)}</b></div>`:''}</div>`;
    if(map)h+=`<a class="b" href="${E(map)}" target="_blank" rel="noopener">${IC.pin}Ver ubicación en el mapa</a>`;
    if(ps.length)h+=`<div class="cd"><div class="lbl">Pedidos</div>${porDiaA(ps.slice(0,15),o=>o.creado_en,o=>`<button type="button" class="mv" style="width:100%;background:transparent;border-left:0;border-right:0;border-top:0;text-align:left;font:inherit;color:inherit;cursor:pointer" data-o="${E(o.id)}"><span class="tx"><b>${E(ref(o.id))} · ${E(fase(o).txt)}</b><span>${E(fecha(o.creado_en))}${NEG(o.negocio_id).nombre?' · '+E(NEG(o.negocio_id).nombre):''}</span></span><span class="am">${M(o.total)}</span></button>`)}</div>`;
    h+=`<button type="button" class="b" style="color:#B42318;border-color:#F4C7C3" data-a="cl:borrar">${IC.trash}Borrar cliente</button>`;
    return {head:top3('Clientes',cliN(x)||'Cliente'),body:h,foot:`<button type="button" class="b" style="height:54px;font-size:16px" data-a="cl:editar">Editar datos</button>`};
  }
  function clienteForm(){
    const f=CL.f;if(!f)return {head:top3('Clientes','Cliente'),body:''};
    const fl=(id,l,k,ph,o)=>`<div class="fld"><label for="${id}">${l}</label><input id="${id}" value="${E(f[k])}" data-in="cf:${k}"${ph?` placeholder="${E(ph)}"`:''}${o||''}></div>`;
    try{datosCli()}catch(_){}
    const P=['Datos del cliente','Dirección','Ubicación en el mapa'],pa=f.paso=Math.min(f.paso||0,2);
    let h=f.id?'':`<div class="seg" style="grid-template-columns:1fr 1fr"><button type="button" class="" data-a="cl:lista">Tus clientes</button><button type="button" class="on" data-a="cl:nuevo">Nuevo cliente</button></div>`;
    h+=psoUI(P,pa);
    if(pa===0)h+=`<div class="cd"><span style="font-size:14px;color:#6B5E55">Nombre y número con los que lo encontrarás al crear un pedido.</span>${fl('cfN','Nombre y apellido','nombre','Ej. Ana Ruiz',' maxlength="80" autocomplete="off"')}${fl('cfT','Celular o usuario de WhatsApp','tel','9 dígitos o @usuario',' inputmode="text" autocapitalize="none" spellcheck="false" maxlength="36"')}${fl('cfD','DNI (opcional)','dni','8 dígitos',' inputmode="numeric" maxlength="12"')}</div>`;
    else if(pa===1)h+=`<div class="cd"><span style="font-size:14px;color:#6B5E55">Dónde se le entrega normalmente.</span>${fl('cfA','Dirección','dir','Calle, número, urbanización',' maxlength="160"')}${fl('cfR','Referencia (opcional)','ref','Ej. frente al parque, portón negro',' maxlength="200"')}</div>`;
    else{const okU=f.lat!=null&&f.lng!=null;
      h+=`<div class="cd"><span style="font-size:14px;color:#6B5E55">Marca dónde vive para que el motorizado llegue directo. Si no la sabes, puedes guardar sin ubicación.</span><div class="pdmcSlot" data-k="cli" data-lat="${E((f.lat)??'')}" data-lng="${E((f.lng)??'')}" data-tit="${E('Ubicación de '+(f.nombre||'el cliente'))}" data-lin="${E((f.dirMapa)||'')}"></div>${okU?`<button type="button" class="lnk0" data-a="cl:sinmapa">Quitar ubicación</button>`:''}</div>`}
    if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
    const foot=pa===0?`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="cl:sig">Siguiente</button>`:`<div style="display:flex;gap:10px"><button type="button" class="b" style="flex:1 1 0;height:54px;font-size:16px" data-a="cl:atras">Atrás</button><button type="button" class="b o" style="flex:1.6 1 0;height:54px;font-size:16px" data-a="${pa===1?'cl:sig':'cl:guardar'}">${pa===1?'Siguiente':f.id?'Guardar cambios':'Guardar cliente'}</button></div>`;
    return {head:top3('Clientes',f.id?'Editar cliente':'Nuevo cliente'),body:h,foot};
  }
  async function cliGuardar(){
    const f=CL.f;f.msg='';const tel=/^\s*@/.test(f.tel)?f.tel.trim().toLowerCase():f.tel.trim(),nombre=f.nombre.trim()||(tel?'Cliente '+tel:''),dir=f.dir.trim(),ubi=String(f.ubi||'').trim(),rf=String(f.ref||'').trim();
    if(!nombre&&!tel){f.paso=0;f.msg='Escribe al menos el nombre o el número del cliente.';return}
    if(/^@/.test(tel)&&!(/^@[a-z0-9._]{3,35}$/.test(tel)&&/[a-z]/.test(tel))){f.paso=0;f.msg='El usuario de WhatsApp va con @ y tiene de 3 a 35 letras, números, punto o guion bajo.';return}
    const base={nombre_completo:nombre,telefono:tel,direccion:dir||null,referencia:rf||ubi||null,activo:true};
    const co=typeof extraerCoordsCliente==='function'?extraerCoordsCliente(ubi):null;if(f.lat!=null&&f.lng!=null){base.latitud=f.lat;base.longitud=f.lng}else if(co){base.latitud=co.lat;base.longitud=co.lng}else{base.latitud=null;base.longitud=null}
    const probe=await D().from('clientes').select('documento').limit(1);if(!probe.error)base.documento=f.dni.trim()||null;
    /* un cliente por nombre: si otro ya tiene ese nombre, no se duplica */
    const mismo=f.nombre.trim()&&((C2.cli&&C2.cli.data)||[]).find(c=>agClave(cliN(c))===agClave(nombre)&&String(c.id)!==String(f.id||''));
    if(mismo&&f.id){f.msg='Ya hay otro cliente llamado «'+cliN(mismo)+'». Usa otro nombre o edita ese cliente.';return}
    const idU=f.id||(mismo&&mismo.id);
    const q=idU?await D().from('clientes').update(base).eq('id',idU).select('*').single():await D().from('clientes').insert(base).select('*').single();
    if(q.error){f.msg=q.error.message||'No se pudo guardar el cliente.';return}
    try{window.loadClientes&&window.loadClientes()}catch(_){}
    await new Promise(res=>{datosCli(true);const t=setInterval(()=>{if(C2.cli&&!C2.cli.busy){clearInterval(t);res()}},150)});
    const nuevo=(C2.cli.data||[]).find(x=>String(x.id)===String(q.data&&q.data.id));
    (window.pdExito||window.pdAviso||alert)(f.id?'Cliente actualizado':'Cliente guardado');
    CL.f=null;if(nuevo){CL.sel=nuevo;sub='cliente'}else sub=null;
  }
  async function cliBorrar(){const x=CL.sel;if(!x)return;const conf=pregunta('¿Borrar el cliente «'+cliN(x)+'»? Sus pedidos se conservan.');if(!(await conf))return;
    const q='activo' in x?await D().from('clientes').update({activo:false}).eq('id',x.id).select('id').maybeSingle():await D().from('clientes').delete().eq('id',x.id).select('id');
    if(q.error){(window.pdAviso||alert)('No se pudo borrar: '+q.error.message);return}
    try{window.loadClientes&&window.loadClientes()}catch(_){}C2.cli&&(C2.cli.t=0);datosCli(true);CL.sel=null;volverSub()}
  function volverSub(){sub=null;key='';pintar();if(history.state?.pdApp){ignorarPop=true;history.back()}}


  /* =============== EDITAR PEDIDO =============== */

  /* Confirmación propia de la app (siempre visible, nunca se queda esperando detrás de otra ventana) */
  function pregunta(t){if(window.pdVentana){const [a,...b]=String(t||'').split('\n');return window.pdVentana({ic:'q',titulo:a,html:b.length?'<p style="white-space:pre-line">'+E(b.join('\n'))+'</p>':'',botones:[{k:'0',t:'Cancelar'},{k:'1',t:'Aceptar',c:'o'}],cancelar:false}).then(v=>v==='1')}return new Promise(res=>{
    const [a,...b]=String(t||'').split('\n');const w=document.createElement('div');w.className='pdfxPregunta';w.setAttribute('data-pd-aislado','1');
    w.setAttribute('style','position:fixed;inset:0;z-index:2147483647;display:flex;align-items:flex-end;justify-content:center;background:rgba(31,26,23,.28);font-family:Inter,system-ui,sans-serif');
    w.innerHTML=`<div role="dialog" aria-modal="true" style="width:100%;max-width:560px;margin:12px;background:#fff;border-radius:22px;padding:20px 18px 16px;box-shadow:0 14px 40px rgba(31,26,23,.25);display:flex;flex-direction:column;gap:12px"><b style="font-size:19px;line-height:1.3;color:#1F1A17">${E(a)}</b>${b.length?`<div style="font-size:15px;line-height:1.5;color:#6B5E55;white-space:pre-line">${E(b.join('\n'))}</div>`:''}<div style="display:flex;gap:10px;margin-top:4px"><button type="button" data-r="0" style="flex:1;height:52px;border-radius:14px;border:1px solid #F1E4DA;background:#fff;font:700 16px Inter,system-ui,sans-serif;color:#1F1A17">Cancelar</button><button type="button" data-r="1" style="flex:1;height:52px;border-radius:14px;border:0;background:#C4410C;color:#fff;font:800 16px Inter,system-ui,sans-serif">Aceptar</button></div></div>`;
    const fin=v=>{w.remove();res(v)};w.addEventListener('click',e=>{const x=e.target.closest('[data-r]');if(x)fin(x.dataset.r==='1');else if(e.target===w)fin(false)});
    document.body.appendChild(w);setTimeout(()=>{const x=w.querySelector('[data-r="1"]');x&&x.focus()},30);
  })}
  window.pdAdmPregunta=pregunta;

  /* Mensaje listo para enviar al crear una cuenta de acceso (negocio o motorizado) */
  window.pdMensajeAcceso=async function(o){
    const cont=o.tipo==='contadora',neg=o.tipo!=='motorizado'&&!cont;let nom=o.nombre||'',tel=o.telefono||'';
    try{if(!cont&&(!nom||!tel)){const r=neg?await D().from('negocios').select('nombre,telefono').eq('id',o.id).maybeSingle():await D().from('motorizados').select('nombre_completo,telefono').eq('id',o.id).maybeSingle();const d=r&&r.data||{};nom=nom||d.nombre||d.nombre_completo||'';tel=tel||d.telefono||''}}catch(_){}
    const link=cont?'https://pidemas.pe/contadora/':neg?'https://pidemas.pe/negocio/':'https://pidemas.pe/motorizado/';
    const txt=cont?`¡Hola${nom?', '+nom.split(' ')[0]:''}! 👋\n\nYa creamos tu acceso a *Contabilidad de pidemas.pe* (GRUPO PIDEMAS E.I.R.L.):\n\n👤 *Usuario (correo):* ${o.email}\n🔑 *Contraseña:* ${o.password}\n\n👉 Ingresa aquí: ${link}\n\nAhí puedes subir las boletas de los motorizados, ver los sueldos pagados y los contratos, registrar tributos y deudas, y tus recibos por honorarios.\n\n🔒 No compartas tu contraseña con nadie. Cualquier duda, escríbenos por aquí. ¡Gracias! 🧡`
      :neg
      ?`¡Hola${nom?', '+nom:''}! 🎉\n\nTu negocio fue *aprobado* en *pidemas.pe*. Ya creamos tu cuenta de acceso a tu panel:\n\n👤 *Usuario (correo):* ${o.email}\n🔑 *Contraseña:* ${o.password}\n\n👉 Ingresa aquí: ${link}\n\n🔒 *Por tu seguridad, cambia tu contraseña* apenas ingreses: Perfil › Contraseña. No la compartas con nadie.\n\n📍 *Muy importante: configura bien tu ubicación.* Entra a Perfil › Ubicación y marca en el mapa el punto exacto de tu local. Con ese punto tus clientes ven al instante cuánto cuesta el delivery desde tu negocio hasta su casa, y el motorizado llega directo a recoger. Si la ubicación está mal, el costo del delivery saldrá mal.\n\n📖 *Guía paso a paso* (cómo armar tu carta, recibir pedidos, cobrar y entregar al motorizado): https://pidemas.pe/guia/\n\nDesde tu panel recibes tus pedidos, subes tus productos y configuras tu horario. Cualquier duda, escríbenos por aquí. ¡Bienvenido a Pidemás! 🧡`
      :`¡Hola${nom?', '+nom.split(' ')[0]:''}! 🎉\n\nTu registro como *motorizado* fue *aprobado* en *pidemas.pe*. Ya creamos tu cuenta de acceso a la app:\n\n👤 *Usuario (correo):* ${o.email}\n🔑 *Contraseña:* ${o.password}\n\n👉 Ingresa aquí: ${link}\n\n🔒 *Por tu seguridad, cambia tu contraseña* apenas ingreses. No la compartas con nadie.\n\nAhí verás los pedidos que te asignemos. Cualquier duda, escríbenos por aquí. ¡Bienvenido al equipo! 🧡`;
    const dig=String(tel).replace(/\D/g,''),wa=dig?(dig.length===9?'51'+dig:dig):'';
    const Es=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const bs=[];if(wa)bs.push({k:'wa',t:'Enviar por WhatsApp',sub:tel?'Al '+tel:'',c:'g',queda:true});bs.push({k:'copiar',t:'Copiar mensaje',c:wa?'':'o',queda:true});
    if(!window.pdVentana){try{await navigator.clipboard.writeText(txt)}catch(_){}(window.pdAviso||alert)('Cuenta creada. Copiamos el mensaje para enviarlo.');return}
    window.pdVentana({ic:'ok',titulo:o.titulo||'Cuenta creada',cancelar:'Cerrar',
      html:`<p>Envíale este mensaje ${neg?'al negocio':'al motorizado'}. Puedes editarlo antes de enviarlo.</p><label for="pdMaTx" style="position:absolute;width:1px;height:1px;overflow:hidden">Mensaje</label><textarea id="pdMaTx" rows="11">${Es(txt)}</textarea>`,
      botones:bs,
      alTocar:async(k,r,x)=>{const t=r.getElementById('pdMaTx').value;
        if(k==='wa'){window.open('https://wa.me/'+wa+'?text='+encodeURIComponent(t),'_blank','noopener');return}
        try{await navigator.clipboard.writeText(t)}catch(_){const a=r.getElementById('pdMaTx');a.select();try{document.execCommand('copy')}catch(__){}}
        const o2=x.innerHTML;x.textContent='¡Copiado!';setTimeout(()=>{x.innerHTML=o2},1800)}});
  };

  /* Eliminar una categoría: el usuario elige si borra también sus productos */
  window.pdElegirBorrarCat=function(nombre,n){
    const Es=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    if(window.pdVentana)return window.pdVentana({ic:'mal',titulo:'¿Eliminar la categoría «'+nombre+'»?',
      html:n?`<p>Tiene <b style="color:#1F1A17">${n} producto${n===1?'':'s'}</b>. Si no marcas la casilla, ${n===1?'se queda':'se quedan'} en tu carta sin categoría.</p><label style="display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;border:1px solid #F1E4DA;cursor:pointer;font-size:15px;font-weight:700"><input type="checkbox" id="pdCatTodo" style="width:22px;height:22px;accent-color:#B42318;flex:0 0 auto;margin:0">Borrar también ${n===1?'su producto':'sus '+n+' productos'}</label>`:'',
      botones:[{k:'',t:'Cancelar'},{k:'si',t:'Sí, continuar',c:'r'}],cancelar:false,
      valor:(k,r)=>k==='si'?(r.getElementById('pdCatTodo')&&r.getElementById('pdCatTodo').checked?'todo':'solo'):null});
    return Promise.resolve(confirm('¿Eliminar la categoría «'+nombre+'»?')?'solo':null)};
  window.pdElegirBorrarCatViejo=function(nombre,n){return new Promise(res=>{
    const Es=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const w=document.createElement('div');w.className='pdfxPregunta';w.setAttribute('data-pd-aislado','1');
    w.setAttribute('style','position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(31,26,23,.4);padding:16px;box-sizing:border-box;font-family:Inter,system-ui,sans-serif');
    const bt='width:100%;min-height:52px;border-radius:14px;font:800 16px Inter,system-ui,sans-serif;padding:10px 14px;cursor:pointer;';
    w.innerHTML=`<div role="dialog" aria-modal="true" style="width:100%;max-width:420px;background:#fff;border-radius:22px;padding:20px 16px 14px;box-shadow:0 14px 40px rgba(31,26,23,.25);display:flex;flex-direction:column;gap:10px;text-align:center">
      <span style="width:52px;height:52px;border-radius:50%;background:#FDE8E8;color:#B42318;display:flex;align-items:center;justify-content:center;margin:0 auto"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></span>
      <b style="font-size:19px;line-height:1.3;color:#1F1A17">Eliminar «${Es(nombre)}»</b>
      <div style="font-size:15px;line-height:1.45;color:#6B5E55">${n?`Esta categoría tiene <b style="color:#1F1A17">${n} producto${n===1?'':'s'}</b>. ¿Qué quieres hacer con ${n===1?'él':'ellos'}?`:'Esta categoría no tiene productos.'}</div>
      ${n?`<button type="button" data-r="todo" style="${bt}border:0;background:#B42318;color:#fff">${n===1?'Borrar la categoría y su producto':'Borrar la categoría y sus '+n+' productos'}</button>
      <button type="button" data-r="solo" style="${bt}border:1px solid #F1E4DA;background:#fff;color:#1F1A17">Borrar solo la categoría<br><span style="font-weight:600;font-size:13px;color:#6B5E55">Los productos se quedan, sin categoría</span></button>`
      :`<button type="button" data-r="solo" style="${bt}border:0;background:#B42318;color:#fff">Sí, eliminar</button>`}
      <button type="button" data-r="" style="${bt}border:0;background:transparent;color:#6B5E55;font-weight:700">Cancelar</button></div>`;
    const fin=v=>{w.remove();res(v||null)};w.addEventListener('click',e=>{const x=e.target.closest('[data-r]');if(x)fin(x.dataset.r);else if(e.target===w)fin(null)});
    document.body.appendChild(w);
  })};

  /* Si el pedido ya fue cobrado y se corrige el método de pago, se corrige también la caja del motorizado */
  async function cajaPorCambioPago(o,antes,despues){
    try{
      const a=String(antes||'').toLowerCase(),d=String(despues||'').toLowerCase();if(a===d||!o.motorizado_id)return;
      const pagadoAntes=String(o.pago_servicio_momento||'').toLowerCase()==='pagado'||o.pago_acordado==='pagado';
      if(pagadoAntes)return;
      if(!((o.pago_confirmado===true&&Number(o.monto_recibido)>0)||String(o.estado||'').toLowerCase()==='entregado'))return;
      const tot=Math.round((Number(o.total)||0)*100)/100;if(!(tot>0))return;
      const {data:mv}=await D().from('movimientos_caja').select('id,tipo,monto,descripcion').eq('pedido_id',o.id).eq('motorizado_id',o.motorizado_id);
      const L=mv||[],cobro=L.filter(x=>x.tipo==='ingreso'&&!/^(INGRESO MANUAL|EFECTIVO PARA (?:COMPRA|ENCOMIENDA))/i.test(String(x.descripcion||''))).reduce((a,x)=>a+Number(x.monto||0),0),corr=L.filter(x=>/Corrección de pago/i.test(String(x.descripcion||''))).reduce((a,x)=>a+(x.tipo==='ingreso'?1:-1)*Number(x.monto||0),0);
      const enCaja=Math.round((cobro+(corr<0?corr:0))*100)/100;
      if(d==='efectivo'&&enCaja<0.005)await D().from('movimientos_caja').insert({motorizado_id:o.motorizado_id,pedido_id:o.id,tipo:'ingreso',monto:tot,descripcion:'Cobro de pedido · Corrección de pago: Yape → Efectivo (Pidemás) · total S/ '+tot.toFixed(2)});
      else if(d!=='efectivo'&&enCaja>0.004)await D().from('movimientos_caja').insert({motorizado_id:o.motorizado_id,pedido_id:o.id,tipo:'retiro',monto:enCaja,descripcion:'Corrección de pago: Efectivo → Yape (Pidemás) · ese cobro no fue en efectivo'});
      /* el cobro registrado también cambia de método: así un pago que pasó a efectivo ya no queda en «Yape por confirmar» */
      try{await D().from('cobros').update({metodo_pago:d==='efectivo'?'efectivo':d}).eq('pedido_id',o.id).is('yape_recibido_en',null)}catch(_){}
      try{C2.caja&&(C2.caja.t=0)}catch(_){}
    }catch(e){console.warn('[caja] corrección de pago',e)}
  }
  /* Si se edita el monto de un pedido ya cobrado, la caja se corrige para que cuadre:
     - cobrado en efectivo: movimiento «Corrección de monto (Pidemás)» por la diferencia en la caja del motorizado
     - cobrado por Yape y aún no confirmado: se actualiza el monto del cobro en «Yape por confirmar» */
  const aCobrarDe=x=>{const pg=String(x.pago_servicio_momento||'').toLowerCase()==='pagado'||x.pago_acordado==='pagado'||/servicio marcado como pagado/i.test(String(x.observaciones||''));if(pg)return 0;
    return Math.round((x.pago_acordado==='solo_delivery'?Number(x.costo_delivery)||0:Number(x.total)||0)*100)/100};
  async function cajaPorCambioMonto(o,antes,metAntes){
    try{
      /* compra: si cambia lo que se gastó y el motorizado ya registró el pago de la compra, se corrige ese gasto en su caja */
      const sA=Math.round((Number(antes.subtotal)||0)*100)/100,sD=Math.round((Number(o.subtotal)||0)*100)/100;
      if(/compra/i.test(String(o.tipo_servicio||''))&&o.motorizado_id&&Math.abs(sD-sA)>=0.005){
        const {data:g}=await D().from('movimientos_caja').select('id').eq('pedido_id',o.id).eq('motorizado_id',o.motorizado_id).eq('tipo','retiro').ilike('descripcion','PAGO DE COMPRA%').limit(1);
        if(g&&g.length){const dg=Math.round((sD-sA)*100)/100;const {error}=await D().from('movimientos_caja').insert({motorizado_id:o.motorizado_id,pedido_id:o.id,tipo:dg>0?'retiro':'ingreso',monto:Math.abs(dg),descripcion:'Corrección de gasto de compra (Pidemás) · Pedido '+ref(o.id)+' · antes S/ '+sA.toFixed(2)+' · ahora S/ '+sD.toFixed(2)});if(error)throw error}}
      if(String(metAntes||'').toLowerCase()!==String(o.metodo_pago||'').toLowerCase())return;/* el cambio de método ya se corrige aparte */
      const a=aCobrarDe(antes),d=aCobrarDe(o),dif=Math.round((d-a)*100)/100;if(Math.abs(dif)<0.005)return;
      const cobrado=(o.pago_confirmado===true&&antes.pago_confirmado===true)||String(o.estado||'').toLowerCase()==='entregado';if(!cobrado)return;
      if(String(o.metodo_pago||'').toLowerCase()==='efectivo'&&o.motorizado_id){
        const {data:mv}=await D().from('movimientos_caja').select('id').eq('pedido_id',o.id).eq('motorizado_id',o.motorizado_id).eq('tipo','ingreso').not('descripcion','ilike','INGRESO MANUAL%').not('descripcion','ilike','EFECTIVO PARA %').limit(1);
        if(mv&&mv.length){const {error}=await D().from('movimientos_caja').insert({motorizado_id:o.motorizado_id,pedido_id:o.id,tipo:dif>0?'ingreso':'retiro',monto:Math.abs(dif),descripcion:'Corrección de monto (Pidemás) · Pedido '+ref(o.id)+' · antes S/ '+a.toFixed(2)+' · ahora S/ '+d.toFixed(2)});if(error)throw error}}
      else{const {data:c}=await D().from('cobros').select('id,yape_recibido_en').eq('pedido_id',o.id).maybeSingle();
        if(c&&!c.yape_recibido_en){const {error}=await D().from('cobros').update({monto:d}).eq('id',c.id);if(error)throw error}
        else if(c&&c.yape_recibido_en)(window.pdAviso||alert)('Ojo: el Yape de este pedido ya se confirmó por '+M(a)+'. El nuevo monto es '+M(d)+': cobra o devuelve la diferencia de '+M(Math.abs(dif))+'.')}
      try{C2.caja&&(C2.caja.t=0)}catch(_){}
    }catch(e){console.warn('[caja] corrección de monto',e);(window.pdAviso||alert)('El pedido se guardó, pero no se pudo corregir la caja: '+(e.message||e))}
  }
  const PE={f:null};
  const conTiempo=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('No hubo respuesta del servidor. Revisa tu internet y vuelve a intentar.')),ms||20000))]);
  /* --- servicios: mismos campos y mismo orden que el formulario con el que se crean --- */
  const segs=t=>String(t||'').split(/\s*\|\s*/).map(x=>x.trim()).filter(Boolean);
  const tagDe=(obs,...ls)=>{for(const x of segs(obs))for(const l of ls){const m=x.match(new RegExp('^'+l.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*:\\s*(.*)$','i'));if(m)return m[1].trim()}return ''};
  const esMarca=x=>/^__PIDEMAS_|^\[COMPROBANTE|^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+){2,}$/.test(x)||/^(Paga con|PAGA_CON)/i.test(x);
  const PAGO_RX=/^(Servicio marcado como PAGADO|Pago en efectivo:|Pago por Yape:|Paga quien (envía|recibe)|El cliente paga al final)/i;
  function rehacerObs(obs,tags,libre){
    const keys=Object.keys(tags).map(k=>k.toLowerCase());
    const quedan=segs(obs).filter(x=>{const lab=(x.split(':')[0]||'').trim().toLowerCase();if(keys.includes(lab))return false;if(PAGO_RX.test(x))return false;if(libre!==undefined&&!esMarca(x)&&!/^[^:]{2,40}:/.test(x))return false;return true});
    const nuevos=Object.keys(tags).filter(k=>String(tags[k]||'').trim()).map(k=>k+': '+String(tags[k]).trim());
    return nuevos.concat(libre!==undefined&&String(libre).trim()?[String(libre).trim()]:[],quedan).join(' | ');
  }
  /* observaciones del pedido sin lo que el sistema ya muestra en otro lugar (campos, pagos, cambios de pago, tokens): solo lo que escribió el cliente o quien lo atiende */
  function notaLibre(s){
    let t=String(s||'');
    t=t.replace(/__PIDEMAS_[A-Z_]+__\s*\{[^{}]*\}/g,' ').replace(/\[COMPROBANTE_YAPE:[^\]]*\]/gi,' ').replace(/https?:\/\/\S+/g,' ');
    t=t.replace(/CAMBIO DE PAGO:[^|]*/gi,' ');
    t=t.replace(/(?:Servicio marcado como PAGADO|Pago en efectivo|Pago por Yape|Paga quien (?:envía|recibe)|El cliente paga al final)[^|]*/gi,' ');
    t=t.replace(/(?:Pide el servicio|Ubicación(?: de recojo| de entrega| del cliente)?|Referencia de recojo|Pedido a nombre de|Qué se lleva|Entregar a|Compra solicitada|Monto de la compra|Comprobante|DNI\/RUC|Nombre comprobante|Razón social|Dirección fiscal|Lugar de compra|Tipo de encomienda|DNI de quien (?:envía|recibe)|¿De dónde desea la compra\?|¿Qué desea que compremos\?)\s*:[^|]*?(?=\s+(?:Pide el servicio|Ubicación|Referencia de recojo|Pedido a nombre|Qué se lleva|Entregar a|Compra solicitada|Monto de la compra|Comprobante|DNI|Nombre comprobante|Razón social|Dirección fiscal|Lugar de compra|Tipo de encomienda|CAMBIO DE PAGO)\b|\s*\||$)/gi,' ');
    t=t.replace(/\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+){2,}\b/g,' ');
    return t.split(/\||·/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean).join(' · ');
  }
  const libreDe=(obs,labels)=>notaLibre(obs);
  const coordsDe=t=>{const m=/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/.exec(decodeURIComponent(String(t||'')));return m?{lat:Number(m[1]),lng:Number(m[2])}:null};
  const OPS={encTipoEnvio:[['sobre','Sobre'],['paquete_pequeno','Paquete pequeño'],['paquete_mediano','Paquete mediano'],['paquete_grande','Paquete grande']],encTipoPago:[['pago_en_agencia','Pago en agencia'],['pago_a_destino','Pago a destino']],admCompraComprobante:[['boleta','Boleta'],['factura','Factura']]};
  const optsDe=id=>id==='encAgencia'?(PE.ags||[]).map(a=>[a.id,a.nombre]):(OPS[id]||[]);
  function svcDatos(o,sv){
    const obs=o.observaciones||'',pagado=String(o.pago_servicio_momento||'').toLowerCase()==='pagado'||/Servicio marcado como PAGADO/i.test(obs);
    const met=pagado?'pagado':String(o.pago_servicio_momento||'').toLowerCase()==='al_final'?'al_final':String(o.metodo_pago||'efectivo').toLowerCase();
    const b={id:o.id,sv,tipo:sv==='Recojo y entrega'?'recojo':sv==='Compra'?'compra':'enc',msg:'',costo:String(Number(sv==='Compra'?o.costo_delivery:o.total)||0)};
    {const mk=String(obs).match(/__PIDEMAS_PAGO_EFECTIVO__\s*(\{[^{}]*\})/);if(mk)try{const x=JSON.parse(mk[1]);if(Number(x.monto)>0)b.pagacon=String(Number(x.monto))}catch(_){}}
    if(b.tipo==='recojo')Object.assign(b,{cped:Number(o.cobro_pedido)>0?'si':'no',cpm:Number(o.cobro_pedido)>0?String(Number(o.cobro_pedido)):'',anom:o.recojo_a_nombre||tagDe(obs,'Pedido a nombre de'),rnom:o.nombre_remitente||o.nombre_cliente||'',rtel:o.telefono_remitente||o.telefono_cliente||'',rdir:o.direccion_recojo||'',rref:o.referencia_recojo||tagDe(obs,'Referencia de recojo'),rubi:o.ubicacion_recojo||tagDe(obs,'Ubicación de recojo','Ubicacion de recojo'),
      enom:o.nombre_receptor||'',etel:o.telefono_receptor||'',edir:o.direccion_entrega||'',eref:o.referencia_entrega||'',eubi:o.ubicacion_entrega||tagDe(obs,'Ubicación de entrega','Ubicacion de entrega'),lleva:o.que_se_lleva||tagDe(obs,'Qué se lleva'),
      pago:met,quien:o.quien_paga||(/^recojo_/.test(String(o.pago_servicio_momento||''))?'envia':'recibe'),
      pide:/quien recibe/i.test(tagDe(obs,'Pide el servicio'))?'recibe':'envia',
      pts:(Array.isArray(o.puntos_recojo)?o.puntos_recojo:[]).map(x=>({nom:x.nombre||'',tel:x.telefono||'',dir:x.direccion||'',ref:x.referencia||'',ubi:x.ubicacion||'',que:x.que||'',anom:x.a_nombre||'',cd:x.costo_delivery==null?'':String(x.costo_delivery)})),
      cps:(Array.isArray(o.compras_recojo)?o.compras_recojo:[]).filter(Boolean).map(x=>({nom:x.nombre||'',dir:x.direccion||'',ubi:x.ubicacion||'',que:x.que||'',presu:x.presupuesto==null?'':String(x.presupuesto)})),cpsY:(Array.isArray(o.compras_recojo)?o.compras_recojo:[]).filter(x=>x&&x.comprado_en).map(x=>Number(x.n))});
    if(b.tipo==='recojo')precojSync(b);
    if(b.tipo==='enc')b.quien=o.quien_paga==='recibe'?'recibe':'envia';
    if(b.tipo==='enc')b.anom=o.recojo_a_nombre||'';
    if(b.tipo==='compra')b.cpag=/compra ya pagada/i.test(obs)?'si':'no';
    if(b.tipo==='enc')b.pide=/quien recibe/i.test(tagDe(obs,'Pide el servicio'))||String(o.quien_paga||'')==='recibe'?'recibe':'envia';
    if(b.tipo==='recojo'){const k=(Array.isArray(o.puntos_recojo)?o.puntos_recojo:[]).findIndex(x=>x&&x.paga_aqui);b.pagapt=String(k>=0?k+2:1);
      b.ents=(Array.isArray(o.puntos_entrega)?o.puntos_entrega:[]).filter(Boolean).map(x=>({nom:x.nombre||'',tel:x.telefono||'',dir:x.direccion||'',ref:x.referencia||'',ubi:x.ubicacion||'',que:x.que||''}))}
    else if(b.tipo==='compra')Object.assign(b,{nom:o.nombre_cliente||'',tel:o.telefono_cliente||'',dir:o.direccion_entrega||'',ref:o.referencia_entrega||'',ubi:o.ubicacion_entrega||tagDe(obs,'Ubicación','Ubicación del cliente'),
      lugar:o.direccion_recojo||o.lugar_compra||tagDe(obs,'Lugar de compra'),detalle:o.detalle_compra||tagDe(obs,'Compra solicitada'),mcomp:String(tagDe(obs,'Monto de la compra')||'').replace(/s\/\s*/i,''),obs:libreDe(obs),comp:o.tipo_comprobante||tagDe(obs,'Comprobante').replace(/^No especificado$/i,''),doc:o.documento_comprobante||tagDe(obs,'DNI/RUC'),cnom:tagDe(obs,'Nombre comprobante'),craz:tagDe(obs,'Razón social'),cdir:tagDe(obs,'Dirección fiscal'),pago:met,pts:(Array.isArray(o.puntos_recojo)?o.puntos_recojo:[]).filter(Boolean).map(x=>({nom:x.nombre||'',ubi:x.ubicacion||'',que:x.que||'',obs:x.obs||'',cd:x.costo_delivery==null?'':String(x.costo_delivery),mc:x.monto_compra==null?'':String(x.monto_compra)}))});
    if(b.tipo==='compra'){b.para=o.nombre_receptor||o.telefono_receptor?'otra':'mismo';b.enom=o.nombre_receptor||'';b.etel=o.telefono_receptor||'';b.quien=o.quien_paga==='recibe'?'recibe':'envia';b.fotos=Array.isArray(o.compra_fotos)?o.compra_fotos.slice():[];if(b.pago==='pagado')b.pago='efectivo'}
    if(b.tipo==='compra'){/* direccion_recojo = «lugar · dirección · enlace»: se separa para no duplicarlo al guardar */
      const raw=String(o.direccion_recojo||b.lugar||''),mu=raw.match(/https?:\/\/\S+/);b.lugarUrl=mu?mu[0]:(o.ubicacion_recojo||'');
      const sg=raw.replace(/https?:\/\/\S+/g,'').split('·').map(x=>x.trim()).filter(Boolean).filter((x,i,a)=>a.findIndex(y=>y.toLowerCase()===x.toLowerCase())===i);
      const nom=String(o.lugar_compra||'').trim()||sg[0]||'';b.lugar=nom;b.ldir=sg.filter(x=>x.toLowerCase()!==nom.toLowerCase()).slice(-1)[0]||''}
    else{const m=String(o.pago_servicio_momento||'').toLowerCase();
      Object.assign(b,{rnom:o.nombre_remitente||o.nombre_cliente||'',rdni:o.dni_remitente||tagDe(obs,'DNI de quien envía'),rtel:o.telefono_remitente||o.telefono_cliente||'',rdir:o.direccion_recojo||'',rref:o.referencia_recojo||tagDe(obs,'Referencia de recojo'),rubi:o.ubicacion_recojo||tagDe(obs,'Ubicación de recojo'),
      enom:o.nombre_receptor||'',edni:o.dni_receptor||tagDe(obs,'DNI de quien recibe'),etel:o.telefono_receptor||'',tenv:o.tipo_encomienda||tagDe(obs,'Tipo de encomienda'),obs:libreDe(obs),
      ag:o.agencia_destino||'',agubi:o.ubicacion_entrega||(o.latitud_entrega&&o.longitud_entrega?'https://maps.google.com/?q='+o.latitud_entrega+','+o.longitud_entrega:''),dest:o.destino_final||o.direccion_entrega||'',tpago:o.tipo_pago_encomienda||'',comp:o.tipo_comprobante||tagDe(obs,'Comprobante').replace(/^No especificado$/i,''),doc:o.documento_comprobante||tagDe(obs,'DNI/RUC'),cnom:tagDe(obs,'Nombre comprobante'),craz:tagDe(obs,'Razón social'),cdir:tagDe(obs,'Dirección fiscal'),
      pago:pagado?'pagado':m==='al_final'?'al_final':m==='recojo_yape'?'yape':String(o.metodo_pago||'efectivo').toLowerCase()==='yape'?'yape':'efectivo'});
      /* al editar: delivery de cada paquete (el paquete 1 es lo que resta del total) */
      const px=(Array.isArray(o.paquetes_extra)?o.paquetes_extra:[]).filter(x=>x&&Number(x.numero)>1);
      if(o.id&&px.length){const nn=v=>v===null||v===undefined||v===''?NaN:Number(v),ok=px.every(x=>Number.isFinite(nn(x.costo_delivery))),ex=ok?px.reduce((a,x)=>a+nn(x.costo_delivery),0):0,tot=Number(o.costo_delivery)||Number(o.total)||0;
        b.cdx=[{n:1,ag:o.agencia_destino||'',dest:o.destino_final||'',v:ok?String(Math.max(0,Math.round((tot-ex)*100)/100)):''}].concat(px.map(x=>({n:+x.numero,ag:x.agencia||'',dest:x.destino||'',v:ok?String(nn(x.costo_delivery)):''})))}}
    if((b.tipo==='recojo'||b.tipo==='compra')&&b.pts&&b.pts.length){const ex=b.pts.map(q=>cdN(q.cd));if(ex.every(Number.isFinite))b.cdp=String(Math.max(0,Math.round((Number(b.costo)-ex.reduce((a,c)=>a+c,0))*100)/100));else if(b.pts.every(q=>q.cd===''))/* pedidos antiguos sin delivery por punto: todo en el punto 1 */{b.cdp=b.costo;b.pts.forEach(q=>q.cd='0')}else b.cdp=''}
    return b;
  }
  /* Pedir un texto y avisar con ventanas propias: no esperan en la cola de avisos viejos, así nunca quedan escondidas */
  function pedirL(t,v){if(!window.pdVentana)return Promise.resolve(window.pdPedir?window.pdPedir(t,v):prompt(t,v||''));const [a,...b]=String(t||'').split('\n');
    return window.pdVentana({ic:'q',titulo:a,html:(b.length?'<p style="white-space:pre-line;margin:0 0 10px">'+E(b.join('\n'))+'</p>':'')+'<input id="pdLx" value="'+E(v||'')+'" style="width:100%;box-sizing:border-box;height:52px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px">',
      botones:[{k:'0',t:'Cancelar'},{k:'1',t:'Aceptar',c:'o'}],cancelar:false,valor:(k,r)=>{if(k!=='1')return null;const i=r.getElementById('pdLx');return 'v:'+(i?i.value:'')}}).then(x=>x&&String(x).startsWith('v:')?String(x).slice(2):null)}
  function avisoL(t,txt,ok){if(!window.pdVentana)return (window.pdAviso||alert)(t+(txt?'\n'+txt:''));return window.pdVentana({ic:ok?'ok':'mal',titulo:t,html:txt?'<p style="margin:0">'+E(txt)+'</p>':'',botones:[{k:'1',t:'Aceptar',c:'o'}],cancelar:false})}
  /* Mover de fecha los pedidos marcados: cambia solo el día (queda la misma hora) */
  async function moverFechaSel(s){
    const ids=[...s].map(String),n=ids.length,hoy=new Date().toLocaleDateString('en-CA',{timeZone:'America/Lima'});
    const v=await window.pdVentana({ic:'q',titulo:'Mover de fecha',html:'<p style="margin:0 0 10px">'+E(n===1?'Pedido '+ref(ids[0]):n+' pedidos')+': elige el día al que los pasas. Se queda la misma hora.</p><input id="pdFx" type="date" value="'+hoy+'" max="'+hoy+'" style="width:100%;box-sizing:border-box;height:52px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px">',
      botones:[{k:'0',t:'Cancelar'},{k:'1',t:'Mover',c:'o'}],cancelar:false,valor:(k,r)=>{if(k!=='1')return null;const i=r.getElementById('pdFx');return 'v:'+(i?i.value:'')}}).then(x=>x&&String(x).startsWith('v:')?String(x).slice(2):null);
    if(!v||!/^\d{4}-\d{2}-\d{2}$/.test(v))return;
    let ok=0;const mal=[];
    for(const id of ids){
      try{
        const o=L().find(x=>String(x.id)===id);if(!o||!o.creado_en)throw new Error('no se encontró');
        const hora=new Date(o.creado_en).toLocaleTimeString('en-GB',{timeZone:'America/Lima',hour12:false});
        const nuevo=new Date(v+'T'+hora+'-05:00');if(isNaN(nuevo))throw new Error('fecha no válida');
        const r=await D().from('pedidos').update({creado_en:nuevo.toISOString()}).eq('id',id).select('id');
        if(r.error)throw r.error;if(Array.isArray(r.data)&&!r.data.length)throw new Error('la base no permitió el cambio');
        ok++;s.delete(id);
      }catch(e){console.error('Mover fecha',id,e);mal.push(ref(id)+' ('+(e?.message||e)+')')}
    }
    try{await window.loadOrders()}catch(_){}
    const dd=v.split('-').reverse().join('/');
    if(mal.length)avisoL('Se movieron '+ok+' de '+n,'No se pudo: '+mal.join(', '),false);
    else avisoL(ok===1?'Pedido movido':ok+' pedidos movidos','Ahora están en el '+dd+'.',true);
  }
  /* Eliminar los pedidos marcados: confirma, avisa al motorizado, borra y muestra el resultado */
  async function borrarSel(s){
    const ids=[...s].map(String);const ped=ids.map(id=>L().find(o=>String(o.id)===id)||{id});
    const n=ids.length,txt=n===1?'el pedido '+ref(ids[0]):'los '+n+' pedidos marcados';
    const conf=await pregunta('¿Eliminar definitivamente '+txt+'?\nLos motorizados dejarán de verlos y recibirán una notificación.');
    if(!conf)return;
    let ok=0;const mal=[];
    for(const p of ped){
      try{
        try{if(typeof notifyMotoOrderChange==='function')await notifyMotoOrderChange(p,'Pedido eliminado por Pidemás','El pedido '+ref(p.id)+' fue eliminado por Pidemás.','pedido_eliminado')}catch(_){}
        const d1=await D().from('detalle_pedidos').delete().eq('pedido_id',p.id);if(d1.error)throw d1.error;
        const d2=await D().from('pedidos').delete().eq('id',p.id).select('id');if(d2.error)throw d2.error;
        if(Array.isArray(d2.data)&&!d2.data.length)throw new Error('la base no permitió borrarlo');
        ok++;s.delete(String(p.id));try{if(Array.isArray(allOrders)){const i=allOrders.findIndex(o=>String(o.id)===String(p.id));if(i>=0)allOrders.splice(i,1)}}catch(_){}
      }catch(e){console.error('Eliminar pedido',p.id,e);mal.push(ref(p.id)+' ('+(e?.message||e)+')')}
    }
    try{await window.loadOrders()}catch(_){}
    if(mal.length)avisoL('Se eliminaron '+ok+' de '+n,'No se pudo eliminar: '+mal.join(', '),false);
    else avisoL(ok===1?'Pedido eliminado':ok+' pedidos eliminados','',true);
  }
  /* QR Yape de Pidemás (config/yape.json); se lee una vez y se repinta cuando llega */
  let YCFG=null,YCARGA=false;
  function yapeCfg(){if(!YCFG&&!YCARGA){YCARGA=true;leerCfg().then(c=>{YCFG=Object.assign({url:'',numero:'986233533',titular:'Grupo Pidemás EIRL'},c||{});key='';pintar()}).catch(()=>{YCARGA=false})}
    return YCFG||{url:'',numero:'986233533',titular:'Grupo Pidemás EIRL'}}
  /* total que se le cobra en efectivo a quien paga: con cobro contra entrega es el producto (+ el delivery si lo paga quien recibe en efectivo) */
  function pcTot(f){const n=v=>Number(String(v??'').replace(',','.'))||0,c=n(f.costo);if(f.tipo==='recojo'&&f.cped==='si')return Math.round((n(f.cpm)+(f.pago==='efectivo'&&f.quien==='recibe'?c:0))*100)/100;return c}
  function pcMarca(f,pc){const t=pcTot(f);return '__PIDEMAS_PAGO_EFECTIVO__'+JSON.stringify(f.tipo==='compra'?{monto:r2(pc)}:{monto:r2(pc),vuelto:r2(pc-t)})}
  function vueltoTxt(f){const c=pcTot(f),pc=Number(String(f.pagacon||'').replace(',','.'))||0;
    if(f.tipo!=='compra'&&pc>0&&c>0)return mpVuelto(pc,c);
    if(f.tipo==='compra'&&pc>0)return `<div class="vto info"><span>El vuelto sale con el total de la compra</span><b>${M(pc)}</b></div>`;
    return ''}
  function svcForm(f){if(f.tipo==='enc'&&f.nuevo&&!f.agG)f.agG=[1+(f.paqs||[]).length];
    const fl=(id,l,k,ph,o)=>`<div class="fld"><label for="${id}">${l}</label><input id="${id}" value="${E(f[k]??'')}" data-in="pe:${k}"${ph?` placeholder="${E(ph)}"`:''}${o||''}></div>`;
    const fotosCompra=f=>nsFotos(f,-1);
    const ta=(id,l,k,ph)=>`<div class="fld"><label for="${id}">${l}</label><textarea id="${id}" data-in="pe:${k}" placeholder="${E(ph||'')}" style="min-height:96px;padding:14px 16px;border-radius:14px;border:1.5px solid #F1E4DA;font:inherit;font-size:16px;width:100%;box-sizing:border-box">${E(f[k]??'')}</textarea></div>`;
    const sl=(id,l,k,ops,ph)=>`<div class="fld"><label for="${id}">${l}</label><select id="${id}" data-in="pe:${k}" style="height:56px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;width:100%;background:#fff">${ph?`<option value="">${E(ph)}</option>`:''}${ops.map(x=>`<option value="${E(x[0])}"${String(f[k])===String(x[0])?' selected':''}>${E(x[1])}</option>`).join('')}${f[k]&&!ops.some(x=>String(x[0])===String(f[k]))?`<option value="${E(f[k])}" selected>${E(f[k])}</option>`:''}</select></div>`;
    const sg=(l,k,ops)=>`<div class="fld"><label>${l}</label><div class="opc">${ops.map(x=>`<button type="button" class="${String(f[k]??'').toLowerCase()===String(x[0]).toLowerCase()?'on':''}" data-a="pe:set:${k}:${E(x[0])}">${E(x[1])}</button>`).join('')}</div></div>`;
    const card=(t,h)=>`<!--cd:${t}--><div class="cd nsq"><div class="lbl">${t}</div>${h}</div>`;
    /* igual que en la Tienda: Boleta pide DNI y nombre; Factura pide RUC, razón social y dirección fiscal (uno debajo del otro) */
    const compCard=()=>{const oc=optsDe('admCompraComprobante'),cp=String(f.comp||'').toLowerCase();
      /* el cliente elegido ya tiene su DNI o RUC registrado: se completa solo según pida boleta o factura */
      {const cd=String(f.cliDoc||''),kk=cp+':'+cd;if(cd&&cp&&f._da!==kk&&!String(f.doc||'').trim()){if(cp==='factura'&&cd.length===11){f.doc=cd;f._da=kk;rucAuto(f,cd)}else if(cp==='boleta'&&cd.length===8){f.doc=cd;f._da=kk}}}
      return card('Información del comprobante',tb('Comprobante (opcional)','comp',(oc.length?oc:[['boleta','Boleta'],['factura','Factura']]).filter(x=>x[0]),true)+
        (cp==='boleta'?fl('peDc','DNI','doc','',' inputmode="numeric" maxlength="8"')+fl('peCn','Nombre','cnom','')
        :cp==='factura'?fl('peDc','RUC','doc','',' inputmode="numeric" maxlength="11"')+fl('peCz','Razón social','craz','')+fl('peCf','Dirección fiscal','cdir',''):''))};
    const mp=(k,dk,t)=>`<button type="button" class="b" style="height:44px;margin-top:-4px" data-a="pe:mapa:${k}:${dk}:${encodeURIComponent(t)}">${coordsDe(f[k])?'Cambiar en el mapa':'Marcar en el mapa'}</button>`;
    const tel=' type="tel" inputmode="tel" maxlength="20"';
    /* Botones grandes como en la tienda (dos por fila) */
    const bG=(on,t,a)=>`<button type="button" style="height:58px;border-radius:16px;border:1.5px solid ${on?'#C4410C':'#F1E4DA'};background:${on?'#FFF4EC':'#FFFFFF'};color:#1F1A17;font:inherit;font-size:17px;font-weight:${on?800:700};cursor:pointer${on?';box-shadow:inset 0 0 0 1px #C4410C':''}" aria-pressed="${on}" data-a="${E(a)}">${E(t)}</button>`;
    const tb=(l,k,ops,opc)=>`<div class="fld"><label>${l}</label><div style="display:grid;grid-template-columns:repeat(${ops.length},minmax(0,1fr));gap:10px">${ops.map(x=>{const on=String(f[k]??'').toLowerCase()===String(x[0]).toLowerCase();return bG(on,x[1],'pe:set:'+k+':'+(on&&opc?'':x[0]))}).join('')}</div></div>`;
    /* Efectivo: con cuánto paga y vuelto. Yape: el QR de Pidemás (el que se configura en Más › QR Yape) */
    const pagoExtra=()=>{
      if(f.pago==='efectivo'&&f.tipo==='recojo'&&f.cped==='si')return '';
      if(f.pago==='efectivo'){const c=Number(String(f.costo||'').replace(',','.'))||0,vals=[];if(f.tipo!=='compra'&&c>0)[10,20,50,100,200].forEach(z=>{const r=Math.ceil(c/z)*z;if(r>c+0.004&&!vals.includes(r))vals.push(r)});
        const qv=f.tipo==='compra'||!(c>0)?[]:[c].concat(vals.slice(0,3));
        return mpCampo('',f.pagacon??'',c>0&&f.tipo!=='compra'?'Total '+M(c):'Ej. 100','id="pePc" data-in="pe:pagacon"')+`<div id="peVu">${vueltoTxt(f)}</div>`}
      if(f.pago==='yape'){const y=yapeCfg();
        return `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px;border-radius:16px;background:#FFFFFF;border:1px dashed #E3CFC2;text-align:center">${y.url?`<img src="${E(y.url)}" alt="QR de Yape de ${E(y.titular)}" style="width:200px;max-width:100%;height:auto;border-radius:12px">`:'<div style="width:200px;height:200px;display:flex;align-items:center;justify-content:center;border-radius:12px;background:#FFF4EC;color:#9A330A;font-size:14px;font-weight:700">Cargando QR…</div>'}<b style="font-size:15px">Yape a ${E(y.titular)}</b><span style="font-size:14px;color:#6B5E55">${E(y.numero)} · el cliente paga al QR de Pidemás</span></div>`}
      return ''};
    const cdForm=()=>{const n=1+(f.paqs||[]).length,su=cdSuma(f);let x='<span style="font-size:14px;color:#6B5E55">Escribe el delivery de cada paquete. Va en el mensaje de su guía y el total del servicio es la suma.</span>';
      for(let k=0;k<n;k++){const ag=String(pkGet(f,k,'ag')||'').trim(),ds=String(pkGet(f,k,'dest')||'').trim();
        x+=`<div class="fld"><label>Delivery · paquete ${k+1}${ag||ds?' · '+E([ag,ds].filter(Boolean).join(' → ')):''}</label><input data-in="pe:pk:${k}:cd" value="${E(pkGet(f,k,'cd')||'')}" placeholder="S/ 0.00" inputmode="decimal"></div>`}
      return x+`<div id="peCdTot" style="font-size:15px;font-weight:800">Total del servicio: ${Number.isFinite(su)?M(su):'S/ —'}</div>`};
    const cdxForm=()=>{const su=cdxSuma(f);return '<span style="font-size:14px;color:#6B5E55">Delivery de cada paquete. El total del servicio es la suma.</span>'+
      f.cdx.map((x,i)=>`<div class="fld"><label>Delivery · paquete ${x.n}${x.ag||x.dest?' · '+E([x.ag,x.dest].filter(Boolean).join(' → ')):''}</label><input data-in="pe:cdx:${i}" value="${E(x.v||'')}" placeholder="S/ 0.00" inputmode="decimal"></div>`).join('')+
      `<div id="peCdTot" style="font-size:15px;font-weight:800">Total del servicio: ${Number.isFinite(su)?M(su):'S/ —'}</div>`};
    const ptForm=()=>{const su=ptSuma(f),cmp=f.tipo==='compra',L=[{n:1,nom:cmp?f.lugar:f.rnom,dir:cmp?'':f.rdir,v:f.cdp,k:'pe:ptcd1'}].concat((f.pts||[]).map((q,i)=>({n:i+2,nom:q.nom,dir:q.dir,v:q.cd,k:'pe:pt:'+i+':cd'})));
      return `<span style="font-size:14px;color:#6B5E55">Escribe el delivery de cada ${cmp?'lugar de compra':'punto de recojo'}. El total del servicio es la suma.</span>`+L.map(x=>`<div class="fld"><label>Delivery · ${cmp?'lugar':'punto'} ${x.n}${String(x.nom||x.dir||'').trim()?' · '+E(String(x.nom||x.dir).trim()):''}</label><input data-in="${x.k}" value="${E(x.v||'')}" placeholder="S/ 0.00" inputmode="decimal"></div>`).join('')+
        `<div id="peCdTot" style="font-size:15px;font-weight:800">Total del servicio: ${Number.isFinite(su)?M(su):'S/ —'}</div>`};
    const cpsNota=()=>{const C=(f.cps||[]).filter(q=>String(q.nom||q.que||'').trim());if(!C.length)return '';const pr=C.reduce((a,q)=>a+(Number(String(q.presu||'').replace(',','.'))||0),0);
      return `<div class="fld"><label>Compras del motorizado</label>${U.note('Hay <b>'+C.length+' compra'+(C.length>1?'s':'')+'</b>. El motorizado las paga'+(pr>0?' (aprox. '+M(pr)+')':'')+' y '+(f.pago==='al_final'?'el cliente le paga lo gastado a Pidemás al final, junto con el servicio.':'al entregar le cobra a quien recibe lo gastado, aparte del servicio. Se registra separado en su caja.'))}</div>`};
    const prHtml=()=>{precojSync(f);const pv=Number(String(f.prm||'').replace(',','.'))||0;
        return tb('¿Hay que pagar algo al recoger? (lo paga el motorizado)','precoj',[['no','No'],['si','Sí, pagar al recoger']])+
          fl('pePrm','¿Cuánto se paga al recoger? (si ya lo sabes)','prm','S/ 0.00',' inputmode="decimal"')+`<div class="chips" style="flex-wrap:wrap">${[10,20,30,50,80,100].map(v=>`<button type="button" class="${pv===v?'on':''}" data-a="pe:set:prm:${v}">S/ ${v}</button>`).join('')}</div>`+
          (f.precoj==='si'?U.note('El motorizado paga '+(pv>0?M(pv):'lo que cueste')+' donde recoge y guarda la foto de la boleta. '+(f.pago==='al_final'?'El cliente se lo paga a Pidemás al final, junto con el servicio.':'Al entregar se lo cobra a quien recibe, aparte del servicio.'))
            :`<span style="font-size:13px;color:#6B5E55;line-height:1.4;margin-top:-4px">Ej. recoger un pedido separado en una tienda que se paga al recogerlo. Si escribes un monto, se marca solo como «Sí».</span>`)};
    const cpedHtml=()=>{if(!f.cped)f.cped=Number(f.cpm)>0?'si':'no';const cv=Number(String(f.cpm||'').replace(',','.'))||0,dv=Number(String(f.costo||'').replace(',','.'))||0;
        return (tb('¿Quien recibe tiene que pagar el producto al recibirlo? (contra entrega)','cped',[['no','No, solo se entrega'],['si','Sí, cobrar el producto']])+(f.cped==='si'?'':`<span style="font-size:13px;color:#6B5E55;line-height:1.4;margin-top:-4px">Ej. una tienda envía un polo de S/ 50 y su cliente lo paga al recibirlo. Ese dinero es de la tienda y se le devuelve.</span>`)+
          (f.cped==='si'?fl('peCp','¿Cuánto cuesta el producto? (es de quien envía, aparte del delivery)','cpm','S/ 0.00',' inputmode="decimal"')+`<div class="chips" style="flex-wrap:wrap">${[20,30,40,50,60,80,100].map(v=>`<button type="button" class="${cv===v?'on':''}" data-a="pe:set:cpm:${v}">S/ ${v}</button>`).join('')}</div>`+
            U.note('El motorizado le cobra el producto a quien recibe y lo guarda <b>separado</b> del delivery en su caja, para devolvérselo a quien envía. '+(f.pago!=='pagado'&&f.pago!=='al_final'&&f.quien==='recibe'?'Al entregar cobrará todo junto: producto '+M(cv)+' + delivery '+M(dv)+' = <b>'+M(cv+dv)+'</b>.':'Al entregar cobrará solo el producto: <b>'+M(cv)+'</b> (el delivery se paga aparte).'))+pcCampo():''))};
    const pcCampo=()=>{const t=pcTot(f);if(!(t>0))return '';const pv=Number(String(f.pagacon||'').replace(',','.'))||0,V=[t];[10,20,50,100,200].forEach(z=>{const r=Math.ceil(t/z)*z;if(r>t+0.004&&!V.includes(r))V.push(r)});
      return mpCampo('',f.pagacon??'','Total '+M(t),'id="pePc" data-in="pe:pagacon"')+`<div class="chips" style="flex-wrap:wrap">${V.slice(0,4).map(v=>`<button type="button" class="${pv===v?'on':''}" data-a="pe:set:pagacon:${v}">${v===t?'Exacto':'S/ '+v}</button>`).join('')}</div><div id="peVu">${vueltoTxt(f)}</div>`};
    const costo=card('Información de pago del servicio',(cdMulti(f)?cdForm():ptMulti(f)?ptForm():f.cdx&&f.tipo==='enc'?cdxForm():fl('peCo','Costo del servicio','costo','S/ 0.00',' inputmode="decimal"')+`<div class="chips" style="flex-wrap:wrap">${[5,6,7,8,10,12,15].map(v=>`<button type="button" class="${Number(f.costo)===v?'on':''}" data-a="pe:set:costo:${v}">S/ ${v}</button>`).join('')}</div>`)+(f.nuevo||f.tipo!=='enc'&&!ptMulti(f)?`<button type="button" class="b" style="height:44px" data-a="pe:tarifa">${f.nuevo?'Volver a la tarifa predeterminada':'Calcular con la tarifa'}</button>${f.tf?`<div style="font-size:13px;color:${f.tf.mal?'#B42318':'#6B5E55'};line-height:1.45">${f.tf.t}</div>`:''}`:'')+
      (f.tipo==='enc'?sg('¿Cómo paga el servicio?','pago',[['efectivo','Efectivo al recoger'],['yape','Yape al recoger'],['al_final','Al final a Pidemás · al recibir la guía']])
       :(f.tipo==='compra'?tb('¿La compra ya está pagada?','cpag',[['no','No, la paga el motorizado'],['si','Sí, solo cobrar delivery']])+(f.cpag==='si'?U.note('El cliente ya pagó la compra en la tienda: el motorizado no paga nada, solo la recoge, y al entregar cobra solo el delivery.'):''):'')+tb(f.tipo==='compra'?(f.cpag==='si'?'¿Cómo paga el delivery?':'¿Cómo paga el cliente la compra y el servicio?'):'¿Cómo paga el servicio?','pago',[['efectivo','Efectivo'],['yape','Yape']])+`<div style="display:grid;margin-top:-4px">${bG(f.pago==='al_final','Al final a Pidemás','pe:set:pago:'+(f.pago==='al_final'?'efectivo':'al_final'))}</div>`)+
      (f.pago==='al_final'?U.note(f.tipo==='enc'?'El motorizado no cobra: el cliente le paga a Pidemás después de recibir la guía y la clave.':f.tipo==='compra'?'El motorizado compra con su caja y no cobra al entregar. El cliente le paga a Pidemás la compra y el servicio; queda en Cobros pendientes.':'El motorizado no cobra. El cliente le paga el servicio a Pidemás; queda en Cobros pendientes.'):pagoExtra())+
      (f.tipo==='enc'&&f.pago!=='pagado'?sg('¿Quién paga el servicio?','quien',[['envia','Quien envía'],['recibe','Quien recibe']])+(f.quien==='recibe'&&(f.pago==='efectivo'||f.pago==='yape')?U.note('Quien recibe no está en el recojo: el motorizado le cobrará donde corresponda. Si paga a distancia, elige «Al final a Pidemás».'):''):'')+
      (f.tipo==='compra'&&f.para==='otra'&&f.pago!=='pagado'?sg('¿Quién paga la compra y el servicio?','quien',[['envia','Quien manda a comprar'],['recibe','Quien recibe']])+(f.quien==='envia'&&f.pago!=='al_final'?U.note('Si quien manda a comprar no estará en la entrega, que pague por Yape antes o elige «Al final a Pidemás».'):''):'')+
      (f.tipo==='recojo'&&f.pago!=='pagado'&&f.pago!=='al_final'?sg('¿Quién paga el servicio?','quien',[['envia','Quien envía'],['recibe','Quien recibe']])+
        (ptMulti(f)&&f.quien==='envia'?sg('¿En qué punto de recojo paga?','pagapt',[[ '1','Punto 1 · '+(String(f.rnom||'').trim()||'quien envía')]].concat((f.pts||[]).map((q,i)=>[String(i+2),'Punto '+(i+2)+(String(q.nom||'').trim()?' · '+String(q.nom).trim():'')])))+`<span style="font-size:13px;color:#6B5E55;margin-top:-4px">Ahí el motorizado cobra el total del servicio (${Number.isFinite(ptSuma(f))?M(ptSuma(f)):'S/ —'}).</span>`:''):'')+(f.tipo==='recojo'?prHtml()+cpedHtml()+cpsNota():''));
    let h='';
    if(f.tipo==='recojo'){
      h+=card('Quien envía y quien recibe',((f.pts||[]).length?`<span class="bk">Recojo 1 de ${1+f.pts.length}</span>`:'')+pzH(1,'Envía')+fl('peRn','Nombre y apellido de quien envía','rnom','')+fl('peRt','Número de quien envía','rtel','',tel)+fl('peQl','¿Qué se recoge?','lleva','Ej. sobre con documentos, caja pequeña')+fl('peRd','Dirección','rdir','')+fl('peRr','Referencia','rref','Ej. frente al parque, portón negro')+fl('peRa','¿A nombre de quién está el pedido?','anom','Ej. Juan Pérez · si es distinto de quien entrega')+fl('peRu','Ubicación (Google Maps)','rubi','Pega el enlace de Google Maps')+mp('rubi','rdir','Lugar de recojo'));
      {const nP=(f.pts||[]).length;const masPt=k=>k===nP&&nP<5?`<button type="button" class="b addb" style="margin-top:6px" data-a="pe:pt+">${IC.plus}Agregar otro punto de recojo</button><span style="font-size:13px;color:#6B5E55;margin-top:-4px">Si no hay más puntos de recojo, toca «Siguiente».</span>`:'';
        h=h.replace(/<\/div>$/,`<div style="height:1px;background:#F1E4DA;margin:8px 0"></div>`+((f.ents||[]).length?`<span class="bk">Entrega 1 de ${1+f.ents.length}</span>`:'')+pzH(2,'Recibe')+fl('peEn','Nombre y apellido de quien recibe','enom','')+fl('peEt','Número de quien recibe','etel','',tel)+fl('peEd','Dirección','edir','')+fl('peEr','Referencia','eref','Ej. edificio azul, dpto. 302')+fl('peEu','Ubicación (Google Maps)','eubi','Pega el enlace de Google Maps')+mp('eubi','edir','Lugar de entrega')+masPt(0)+'</div>');
        (f.pts||[]).forEach((q,i)=>{h+=card('Punto de recojo '+(i+2),nsPuntoForm(f,i)+`<button type="button" class="b" style="height:44px;color:#B42318;border-color:#F4C7C3" data-a="pe:ptx:${i}">Quitar este punto</button>`+masPt(i+1))});
        (f.cps||[]).forEach((q,i)=>{h+=card('Compra '+(i+1),nsCompraRForm(f,i)+`<button type="button" class="b" style="height:44px;color:#B42318;border-color:#F4C7C3" data-a="pe:cpx:${i}">Quitar esta compra</button>`)})}
      {const EN=f.ents=f.ents||[];const masEn=k=>k===EN.length&&EN.length<5?`<button type="button" class="b addb" style="margin-top:6px" data-a="pe:en+">${IC.plus}Agregar otra entrega</button>`:'';
        h=h.replace(/(<!--cd:Quien envía y quien recibe-->[\s\S]*?)(<!--cd:|$)/,(m0,a,b)=>a.replace(/<\/div>$/,masEn(0)+'</div>')+b);
        EN.forEach((q,i)=>{const inp=(k,ph,o)=>`<input data-in="pe:en:${i}:${k}" value="${E(q[k]||'')}" placeholder="${E(ph||'')}"${o||''}>`,fd=(l,k,ph,o)=>`<div class="fld"><label>${l}</label>${inp(k,ph,o)}</div>`;
          h+=card('Entrega '+(i+2),`<span class="bk">Entrega ${i+2} de ${EN.length+1}</span>`+pzH(i+2,'Recibe')+
            fd('Nombre y apellido de quien recibe','nom','')+fd('Número de quien recibe','tel','',' type="tel" inputmode="tel" maxlength="20"')+fd('Dirección','dir','')+fd('Referencia','ref','Ej. edificio azul, dpto. 302')+fd('Ubicación (Google Maps)','ubi','Pega el enlace de Google Maps')+
            `<button type="button" class="b" style="height:44px;margin-top:-4px" data-a="pe:enmapa:${i}">${coordsDe(q.ubi)?'Cambiar en el mapa':'Marcar en el mapa'}</button>`+fd('¿Qué se le deja?','que','Ej. 1 bolsa')+
            `<button type="button" class="b" style="height:44px;color:#B42318;border-color:#F4C7C3" data-a="pe:enx:${i}">Quitar esta entrega</button>`+masEn(i+1))})}
      h+=costo;
    }else if(f.tipo==='compra'){
      h+=card('Información del cliente',pzH(1,'Quien compra')+fl('peN','Nombre y apellido','nom','')+fl('peT','Número','tel','',tel)+`<div style="height:1px;background:#F1E4DA;margin:6px 0"></div>`+pzH(2,'Dónde se recibe')+fl('peD','Dirección de entrega','dir','')+fl('peR','Referencia','ref','Ej. frente a la bodega, casa verde')+fl('peU','Ubicación (Google Maps)','ubi','Pega el enlace de Google Maps')+mp('ubi','dir','Lugar de entrega de la compra'));
      {const nS=(f.pts||[]).length;const masSit=k=>k===nS&&nS<5?`<button type="button" class="b addb" style="margin-top:6px" data-a="pe:pt+">${IC.plus}Agregar otro lugar de compra</button><span style="font-size:13px;color:#6B5E55;margin-top:-4px">Si se compra en un solo lugar, toca «Siguiente».</span>`:'';
        h+=card('Información de la compra',(nS?`<span class="bk">Lugar 1 de ${nS+1}</span>`:'')+fl('peLg','¿De dónde desea la compra?','lugar','')+fl('peLd','Dirección del lugar','ldir','')+fl('peLu','Ubicación del lugar (Google Maps)','lugarUrl','Pega el enlace de Google Maps')+mp('lugarUrl','ldir','Dónde se hace la compra')+nsProds(f,-1)+fl('peMc','Monto de la compra (si ya lo sabemos)','mcomp','S/ 0.00',' inputmode="decimal" data-sin-pegar')+fotosCompra(f)+ta('peOb','Observaciones','obs','')+masSit(0));
        (f.pts||[]).forEach((q,i)=>{h+=card('Información de la compra · lugar '+(i+2),nsSitioForm(f,i)+`<button type="button" class="b" style="height:44px;color:#B42318;border-color:#F4C7C3" data-a="pe:ptx:${i}">Quitar este lugar</button>`+masSit(i+1))})}
      h+=compCard();
      h+=costo;
    }else{
      h+=card('Información de quien envía',pzH(1,'Quien envía')+fl('peRn','Nombre y apellido de quien envía','rnom','')+fl('peRi','DNI de quien envía','rdni','',' inputmode="numeric" maxlength="12"')+fl('peRt','Número de quien envía','rtel','',tel)+fl('peRd','Dirección de recojo','rdir','')+fl('peRr','Referencia','rref','Ej. casa de dos pisos, reja negra')+fl('peRa','¿A nombre de quién está el pedido?','anom','Ej. Juan Pérez · si es distinto de quien envía')+fl('peRu','Ubicación (Google Maps)','rubi','Pega el enlace de Google Maps')+mp('rubi','rdir','Lugar de recojo')+ta('peOb','¿Qué envía? / Observaciones (opcional)','obs','Describe el contenido u otras indicaciones'));
      /* Encomienda en orden: primero cuántos paquetes, luego cada paquete con su agencia, destino y quien lo recibe */
      const ot=optsDe('encTipoEnvio'),tp0=optsDe('encTipoPago'),tp=tp0.length?tp0:[['pago_en_agencia','Pago en agencia'],['pago_a_destino','Pago a destino']];
      const cant=1+(f.paqs||[]).length;
      const masPaq=n=>n===cant&&cant<5?`<button type="button" class="b addb" style="margin-top:6px" data-a="pe:pqadd">${IC.plus}Agregar otro paquete</button><span style="font-size:13px;color:#6B5E55;margin-top:-4px">Si no hay más paquetes, toca «Siguiente».</span>`:'';
      /* todos los paquetes con el mismo formulario (agencia y destino con selector de los registrados) */
      if(f.agG){agSync(f);let k0=0;
        f.agG.forEach((nG,gi)=>{let b='';for(let j=0;j<nG;j++){const k=k0+j;b+=nsPaqForm(f,k,cant,{cerrado:f.abreP===-1?true:(f.abreP!=null&&f.abreP>=k0&&f.abreP<k0+nG)?f.abreP!==k:j>0,sinAg:j>0,num:j+1,tit:'Paquete '+(j+1),extra:j>0?`<button type="button" class="b" style="height:44px;color:#B42318;border-color:#F4C7C3" data-a="pe:agpqx:${k}">Quitar el paquete ${j+1}</button>`:''})}
          b+=`<button type="button" class="b addb" data-a="pe:agpq:${gi}">+ Agregar paquete a esta agencia</button>`;
          if(gi>0)b+=`<button type="button" class="b" style="height:44px;color:#B42318;border-color:#F4C7C3" data-a="pe:agx:${gi}">Quitar la agencia ${gi+1}</button>`;
          if(gi===f.agG.length-1&&f.agG.length<4)b+=`<button type="button" class="b addb" style="margin-top:6px" data-a="pe:ag+">${IC.plus}Agregar otra agencia</button>`;
          h+=card('Agencia '+(gi+1),b);k0+=nG})}
      else for(let k=0;k<cant;k++)h+=card('Paquete '+(k+1),nsPaqForm(f,k,cant)+(k>0?`<button type="button" class="b" style="height:44px;color:#B42318;border-color:#F4C7C3" data-a="pe:pqx:${k-1}">Quitar este paquete</button>`:'')+masPaq(k+1));
      h+=compCard();
      h+=costo;
    }
    if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
    return h;
  }
  /* Fotos de la compra: se achican (máx. 1600 px, JPG) y se suben a restaurantes/compras/ */
  function achicarFoto(fl){return new Promise(res=>{try{const u=URL.createObjectURL(fl),im=new Image();im.onload=()=>{try{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b||fl),'image/jpeg',0.82)}catch(_){res(fl)}};im.onerror=()=>{URL.revokeObjectURL(u);res(fl)};im.src=u}catch(_){res(fl)}})}
  async function fotosCompraCambio(e){gRuta(e);const i=e.target;if(!i||!i.dataset||!i.dataset.fotoCompra||!PE.f)return;const f0=PE.f,LG=Number(i.dataset.fotoCompra);const f=LG>=0?((f0.pts||[])[LG]||f0):f0;
    let rp=i.dataset.fotoRep!=null&&i.dataset.fotoRep!==''?Number(i.dataset.fotoRep):-1;const fs=[...(i.files||[])].filter(x=>/^image\//.test(x.type)).slice(0,rp>=0?1:10);i.value='';if(!fs.length)return;
    f.fotos=f.fotos||[];f.subiendo=(f.subiendo||0)+fs.length;f.msg='';key='';pintar();
    for(const fl of fs){try{const bl=await achicarFoto(fl),path='compras/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.jpg';
        const up=await D().storage.from('restaurantes').upload(path,bl,{contentType:bl.type||'image/jpeg',upsert:false});if(up.error)throw up.error;
        {const u=D().storage.from('restaurantes').getPublicUrl(path).data.publicUrl;if(rp>=0&&f.fotos[rp]!=null){f.fotos[rp]=u;rp=-1}else f.fotos.push(u)}}catch(err){f0.msg='No se pudo subir una foto: '+(err?.message||err)}
      f.subiendo=Math.max(0,f.subiendo-1);key='';pintar()}}
  function svcPayload(f,o){
    const n=v=>{const x=Number(String(v??'').replace(',','.'));return Number.isFinite(x)&&x>=0?Math.round(x*100)/100:0};
    if(cdMulti(f)){const su=cdSuma(f);if(!Number.isFinite(su)){f.msg='Escribe el delivery de cada paquete.';return false}f.costo=String(su)}
    if(ptMulti(f)){const su=ptSuma(f);if(!Number.isFinite(su)){f.msg='Escribe el delivery de cada '+(f.tipo==='compra'?'lugar de compra':'punto de recojo')+'.';return false}f.costo=String(su)}
    if(f.tipo==='enc'&&!f.nuevo&&f.cdx){const su=cdxSuma(f);if(!Number.isFinite(su)){f.msg='Escribe el delivery de cada paquete.';return false}f.costo=String(su)}
    const costo=n(f.costo),pagado=f.pago==='pagado',yaCobro=o.pago_confirmado===true&&Number(o.monto_recibido)>0;
    let p={},obs=o.observaciones||'';
    if(f.tipo==='recojo'){
      if(!f.rnom.trim())f.rnom=f.pide==='recibe'&&String(f.enom||'').trim()?'':'Cliente';
      const finalP=f.pago==='al_final';
      const mom=pagado?'pagado':finalP?'al_final':(f.quien==='envia'?(f.pago==='yape'?'recojo_yape':'recojo_efectivo'):null);
      const pideR=f.pide==='recibe'&&String(f.enom||'').trim();
      p={nombre_cliente:(pideR?f.enom:f.rnom).trim(),telefono_cliente:(pideR?f.etel:f.rtel).trim(),nombre_remitente:f.rnom.trim(),telefono_remitente:f.rtel.trim(),direccion_recojo:f.rdir.trim(),referencia_recojo:f.rref.trim()||null,recojo_a_nombre:String(f.anom||'').trim()||null,ubicacion_recojo:f.rubi.trim()||null,
        nombre_receptor:f.enom.trim(),telefono_receptor:f.etel.trim(),direccion_entrega:f.edir.trim(),referencia_entrega:f.eref.trim()||null,ubicacion_entrega:f.eubi.trim()||null,que_se_lleva:f.lleva.trim()||null,
        costo_delivery:costo,subtotal:0,total:costo,metodo_pago:pagado?'efectivo':finalP?'yape':f.pago,pago_servicio_momento:mom,quien_paga:pagado||finalP?null:f.quien,cobro_pedido:f.cped==='si'?n(f.cpm):0};
      if(f.cped==='si'&&!(n(f.cpm)>0)){f.msg='Escribe cuánto cuesta el producto que se cobrará contra entrega.';return false}
      obs=rehacerObs(obs,{'Pide el servicio':pideR?'Quien recibe':'','Ubicación de recojo':f.rubi,'Ubicación de entrega':f.eubi,'Referencia de recojo':f.rref,'Pedido a nombre de':f.anom,'Qué se lleva':f.lleva});
      obs=[pagado?'Servicio marcado como PAGADO; no cobrar monto al cliente':finalP?'El cliente paga al final a Pidemás; el motorizado no cobra':(f.pago==='efectivo'?'Pago en efectivo: S/ '+costo.toFixed(2):'Pago por Yape: pendiente de captura y confirmación de Pidemás'),pagado||finalP?'':(f.quien==='envia'?'Paga quien envía, al recoger'+(ptMulti(f)?(()=>{const n=+f.pagapt||1,q=n>1?(f.pts||[])[n-2]:null,nm=String(n>1?(q&&q.nom)||'':f.rnom||'').trim();return ', en el punto '+n+(nm?' ('+nm.replace(/[|·]/g,' ')+')':'')})():''):'Paga quien recibe, al entregar')].filter(Boolean).concat(segs(obs)).join(' | ');
      const cr=coordsDe(f.rubi),ce=coordsDe(f.eubi);if(cr){p.latitud_recojo=cr.lat;p.longitud_recojo=cr.lng}if(ce){p.latitud_entrega=ce.lat;p.longitud_entrega=ce.lng}
      p.puntos_recojo=nsPuntosPayload(f,o);
      p.compras_recojo=nsComprasRPayload(f,o);
      if(!p.compras_recojo&&Array.isArray(o.compras_recojo)&&o.compras_recojo.some(x=>x&&x.comprado_en)){f.msg='No puedes quitar compras que el motorizado ya hizo.';return false}
      if(p.compras_recojo){const pr=p.compras_recojo.find(x=>!x.nombre||!x.que);if(pr){f.msg='Compra '+pr.n+': escribe dónde se compra y qué se compra.';return false}}
      {const antes=Array.isArray(o.puntos_entrega)?o.puntos_entrega:[];p.puntos_entrega=(f.ents||[]).map(q=>({nom:String(q.nom||'').trim(),tel:String(q.tel||'').trim(),dir:String(q.dir||'').trim(),ref:String(q.ref||'').trim(),ubi:String(q.ubi||'').trim(),que:String(q.que||'').trim()})).filter(q=>q.nom||q.tel||q.dir||q.ubi)
        .map((q,i)=>{const c=coordsDe(q.ubi),ya=antes.find(x=>Number(x.n)===i+2&&x.entregado_en&&String(x.direccion||'')===q.dir);return {n:i+2,nombre:q.nom||null,telefono:q.tel||null,direccion:q.dir||null,referencia:q.ref||null,ubicacion:q.ubi||null,lat:c?c.lat:null,lng:c?c.lng:null,que:q.que||null,entregado_en:ya?ya.entregado_en:null}})}
    }else if(f.tipo==='compra'){
      if(!f.nom.trim())f.nom='Cliente';
      const otra=f.para==='otra';
      p={compra_fotos:(f.fotos||[]).concat(...(f.pts||[]).map(q=>q.fotos||[])).slice(0,30),quien_paga:otra&&f.quien==='recibe'?'recibe':'cliente',nombre_receptor:otra?String(f.enom||'').trim()||null:null,telefono_receptor:otra?String(f.etel||'').trim()||null:null,nombre_cliente:f.nom.trim(),telefono_cliente:f.tel.trim(),nombre_remitente:f.nom.trim(),telefono_remitente:f.tel.trim(),direccion_entrega:f.dir.trim(),referencia_entrega:f.ref.trim()||null,ubicacion_entrega:f.ubi.trim()||null,
        direccion_recojo:[f.lugar.trim(),String(f.ldir||'').trim(),String(f.lugarUrl||'').trim()].filter(Boolean).filter((x,i,a)=>a.findIndex(y=>y.toLowerCase()===x.toLowerCase())===i).join(' · '),lugar_compra:f.lugar.trim()||null,tipo_comprobante:f.comp||null,documento_comprobante:f.doc.trim()||null,costo_delivery:costo,total:Math.round((n(o.subtotal)+costo)*100)/100,metodo_pago:f.pago==='al_final'?'yape':pagado?'efectivo':f.pago,pago_servicio_momento:f.pago==='al_final'?'al_final':null};
      const cpT=String(f.comp||'').toLowerCase();
      obs=rehacerObs(obs,{'Entregar a':f.para==='otra'?[f.enom,f.etel].map(x=>String(x||'').trim()).filter(Boolean).join(' · '):'','Ubicación':f.ubi,'Compra solicitada':f.detalle,'Monto de la compra':mcN(f.mcomp)>0?'S/ '+mcN(f.mcomp).toFixed(2):'','Comprobante':f.comp||'No especificado','DNI/RUC':cpT?f.doc:'','Nombre comprobante':cpT==='boleta'?f.cnom:'','Razón social':cpT==='factura'?f.craz:'','Dirección fiscal':cpT==='factura'?f.cdir:''},f.obs);
      if(pagado)obs='Servicio marcado como PAGADO; no cobrar monto al cliente | '+obs;
      if(f.pago==='al_final')obs='El cliente paga al final a Pidemás (compra y servicio); el motorizado no cobra | '+obs;
      const ce=coordsDe(f.ubi);if(ce){p.latitud_entrega=ce.lat;p.longitud_entrega=ce.lng}
    }else{
      if(!f.rnom.trim())f.rnom=f.pide==='recibe'&&String(f.enom||'').trim()?'':'Cliente';
      const mom=pagado?'pagado':f.pago==='al_final'?'al_final':f.pago==='yape'?'recojo_yape':'recojo_efectivo';
      const pideRe=f.pide==='recibe'&&String(f.enom||'').trim();
      p={quien_paga:f.quien==='recibe'?'recibe':'envia',nombre_cliente:(pideRe?f.enom:f.rnom).trim(),telefono_cliente:(pideRe?f.etel:f.rtel).trim(),nombre_remitente:f.rnom.trim(),telefono_remitente:f.rtel.trim(),dni_remitente:f.rdni.trim()||null,direccion_recojo:f.rdir.trim(),referencia_recojo:f.rref.trim()||null,recojo_a_nombre:String(f.anom||'').trim()||null,ubicacion_recojo:f.rubi.trim()||null,
        nombre_receptor:f.enom.trim(),telefono_receptor:f.etel.trim(),dni_receptor:f.edni.trim()||null,tipo_encomienda:f.tenv||null,
        agencia_destino:f.ag.trim(),referencia_entrega:f.ag.trim(),destino_final:f.dest.trim(),direccion_entrega:f.dest.trim(),tipo_pago_encomienda:f.tpago||null,tipo_comprobante:f.comp||null,documento_comprobante:String(f.doc||'').trim()||null,
        costo_delivery:costo,subtotal:0,total:costo,metodo_pago:pagado?'efectivo':(f.pago==='al_final'?'yape':f.pago),pago_servicio_momento:mom};
      if(f.ag.trim()!==String(o.agencia_destino||'').trim()){const op=optsDe('encAgencia').find(x=>x[1].toLowerCase()===f.ag.trim().toLowerCase());p.agencia_id=op?op[0]:null}
      {const cpT=String(f.comp||'').toLowerCase();obs=rehacerObs(obs,{'Pide el servicio':f.pide==='recibe'?'Quien recibe':'','Tipo de encomienda':f.tenv,'DNI de quien envía':f.rdni,'DNI de quien recibe':f.edni,'Ubicación de recojo':f.rubi,'Referencia de recojo':f.rref,'Comprobante':f.comp||'','DNI/RUC':cpT?f.doc:'','Nombre comprobante':cpT==='boleta'?f.cnom:'','Razón social':cpT==='factura'?f.craz:'','Dirección fiscal':cpT==='factura'?f.cdir:''},f.obs)}
      obs=[pagado?'Servicio marcado como PAGADO; no cobrar monto al cliente':'',f.pago==='al_final'?'El cliente paga al final por Yape, después de recibir la guía y la clave; no cobrar al recoger':''].filter(Boolean).concat(segs(obs)).join(' | ');
      const cr=coordsDe(f.rubi);if(cr){p.latitud_recojo=cr.lat;p.longitud_recojo=cr.lng}
      /* ubicación de la agencia: es el punto de entrega del motorizado */
      const ca=coordsDe(f.agubi)||coordsDe(nsAgU(f.ag));if(ca){p.latitud_entrega=ca.lat;p.longitud_entrega=ca.lng;p.ubicacion_entrega=String(f.agubi||'').trim()||nsAgU(f.ag)}
    }
    if(!yaCobro)p.pago_confirmado=pagado;
    if(f.tipo==='recojo'){const pc=Number(String(f.pagacon||'').replace(',','.'))||0;obs=segs(obs).filter(x=>!/^__PIDEMAS_PAGO_EFECTIVO__/.test(x)).join(' | ');
      if(pc>0&&(f.pago==='efectivo'||f.cped==='si')){if(pc<pcTot(f)){f.msg='Con cuánto paga debe ser al menos '+M(pcTot(f))+'.';return false}obs=[obs,pcMarca(f,pc)].filter(Boolean).join(' | ')}}
    if(f.tipo==='compra'){obs=String(obs||'').split('|').map(x=>x.trim()).filter(x=>x&&!/^compra ya pagada/i.test(x)).join(' | ');if(f.cpag==='si')obs='Compra ya pagada por el cliente; cobrar solo el delivery'+(obs?' | '+obs:'')}
    p.observaciones=obs;
    if(f.tipo==='compra')p.puntos_recojo=nsSitiosPayload(f,o);
    if(f.tipo==='enc'&&!f.nuevo&&f.cdx&&Array.isArray(o.paquetes_extra))p.paquetes_extra=o.paquetes_extra.map(x=>{const c=f.cdx.find(y=>y.n===Number(x&&x.numero));return c?Object.assign({},x,{costo_delivery:cdN(c.v)}):x});
    return p;
  }
  const SVC_OPC=['puntos_entrega','puntos_recojo','compras_recojo','referencia_recojo','recojo_a_nombre','ubicacion_recojo','ubicacion_entrega','que_se_lleva','quien_paga','tipo_comprobante','documento_comprobante','tipo_encomienda'];
  async function svcGuardar(f,o){
    const p=svcPayload(f,o);if(!p)return false;
    let r=await D().from('pedidos').update(p).eq('id',o.id).select('id').maybeSingle();
    if(r.error&&/column|schema cache|PGRST204|42703/i.test(String(r.error.message)+String(r.error.code))){SVC_OPC.forEach(k=>delete p[k]);r=await D().from('pedidos').update(p).eq('id',o.id).select('id').maybeSingle()}
    if(r.error)throw r.error;if(!r.data)throw new Error('Supabase no guardó el cambio. Revisa los permisos.');
    const metAntes=o.metodo_pago,antes=Object.assign({},o);Object.assign(o,p);await cajaPorCambioPago(o,metAntes,p.metodo_pago);await cajaPorCambioMonto(o,antes,metAntes);
    if(f.tipo==='enc'){nsAgRegistrar(f).catch(()=>{})}
    nsGuardarClientes(f).catch(()=>{});
    return true;
  }

  /* =============== NUEVO SERVICIO (recojo, compra, encomienda) =============== */
  const NSV={'recojo y entrega':'Recojo y entrega','compra':'Compra','encomienda':'Encomienda'};
  const TSV={'Recojo y entrega':'recojo_entrega','Compra':'compra','Encomienda':'encomienda'};
  /* Servicios combinados: el cliente pide más de un servicio. Cada uno es su propio pedido (su formulario y su tarifa), unidos por grupo_servicio y con el mismo motorizado */
  const COMB_K={recojo:'recojo y entrega',compra:'compra',enc:'encomienda'},COMB_N={'recojo y entrega':'Recojo y entrega',compra:'Compra',encomienda:'Encomienda'};
  /* Tarifa predeterminada al armar un servicio (se puede cambiar):
     compra = precio fijo dentro del radio del centro (10) o fuera (12); recojo y entrega y encomienda = tarifario por distancia;
     cada servicio o punto adicional = monto adicional (2) */
  const tarAdic=()=>{const c=(window.pdTarifa&&pdTarifa.config)||{};return Number(c.adicional_monto)>0?Number(c.adicional_monto):2};
  function tarCompraCfg(){const c=(window.pdTarifa&&pdTarifa.config)||{},x=c.compra||{};return {precio:Number(x.precio)>0?+x.precio:10,fuera:Number(x.fuera)>0?+x.fuera:12,radio:Number(x.radio_km)>0?+x.radio_km:3}}
  function kmLinea(a,b){const R=6371,r=Math.PI/180,dl=(b.lat-a.lat)*r,dg=(b.lng-a.lng)*r,h=Math.sin(dl/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dg/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
  function tarAuto(f){
    /* nuevo, o pedido sin precio (p. ej. armado por la IA sin monto en la captura): tarifa sola y editable. Si ya trae precio, no se toca */
    if(!f||(!f.nuevo&&!f.autoCosto)||f.cMan)return;
    const sig=JSON.stringify([f.tipo,!!f.adic,(f.grupoDe||[]).length,f.ubi,f.lugarUrl,f.rubi,f.eubi,f.agubi,(f.pts||[]).map(q=>q.ubi||''),(f.paqs||[]).length,(f.ents||[]).length,(f.cps||[]).length]);
    if(f._tsig===sig)return;f._tsig=sig;const yo=(f._tn=(f._tn||0)+1);
    (async()=>{try{const T=window.pdTarifa;if(!T)return;await T.cargar();
      const A=tarAdic(),ad=!!f.adic||(f.grupoDe||[]).length>0;let base=null,nota='';
      if(ad){base=A;nota='servicio adicional'}
      else if(f.tipo==='compra'){const c=tarCompraCfg(),rc=(T.config&&T.config.recargos&&T.config.recargos.fuera_centro)||{},cen={lat:Number(rc.lat)||-5.19449,lng:Number(rc.lng)||-80.63282};
        const P=[coordsDe(f.ubi),coordsDe(f.lugarUrl)].concat((f.pts||[]).map(q=>coordsDe(q.ubi))).filter(Boolean);
        const lejos=P.some(q=>kmLinea(cen,q)>c.radio);base=lejos?c.fuera:c.precio;nota='compra '+(lejos?'a más de ':'dentro de ')+c.radio+' km del centro'}
      else{const o=coordsDe(f.rubi),d=coordsDe(f.tipo==='enc'?f.agubi:f.eubi);
        if(!o||!d){if(yo===f._tn&&(PE.f===f||gForms().includes(f))){f.tf={t:'Marca la ubicación de '+(!o?'recojo':f.tipo==='enc'?'la agencia':'entrega')+' y la tarifa se pone sola.'};key='';pintar()}return}
        const rt=await T.distanciaRuta(o,d);const t=T.calcular({km:rt.km,destino:d,origen:o,aproximado:rt.aproximado});base=t.total;nota='por distancia · '+Number(rt.km).toFixed(2)+' km'+(rt.aproximado?' (aprox.)':'')}
      if(yo!==f._tn||f.cMan||!(PE.f===f||gForms().includes(f))||!Number.isFinite(base))return;
      const ex=f.tipo==='recojo'?((f.ents||[]).length+(f.cps||[]).length):0,b1=Math.round((base+A*ex)*100)/100;
      if(ptMulti(f)){f.cdp=String(b1);(f.pts||[]).forEach(q=>q.cd=String(A));const su=ptSuma(f);f.costo=String(Number.isFinite(su)?su:b1)}
      else if(cdMulti(f)){pkSet(f,0,'cd',String(b1));(f.paqs||[]).forEach(q=>q.cd=String(A));const su=cdSuma(f);f.costo=String(Number.isFinite(su)?su:b1)}
      else f.costo=String(b1);
      const nx=(ptMulti(f)?(f.pts||[]).length:cdMulti(f)?(f.paqs||[]).length:0)+ex;
      f.tf={t:'<b>Tarifa predeterminada: '+M(Number(f.costo)||b1)+'</b> · '+nota+(nx?' + '+nx+' adicional'+(nx>1?'es':'')+' de '+M(A):'')+'. Puedes cambiarla.'};
      key='';pintar()}catch(e){console.warn('Tarifa automática:',e)}})()}
  /* Servicios combinados en una sola pantalla: cada servicio es su propio formulario (pestañas) y su propio pedido,
     unidos por grupo_servicio, con el mismo cliente y motorizado. Se envían todos juntos. */
  const gForms=()=>(PE.g&&PE.g.forms)||[];
  function combUI(f,v){
    try{tarAuto(f)}catch(_){}
    if(!v||!String(v.foot||'').includes('pe:crear'))return v;
    const G=gForms();const top='';
    let b=String(v.body||'');const er=(b.match(/<div class="err">[\s\S]*?<\/div>$/)||[''])[0];if(er)b=b.slice(0,b.length-er.length);
    b=top+b+er;
    let foot=v.foot;const pend=G.filter(x=>!x.creado).length;if(G.length>1&&pend>1)foot=foot.replace(/(data-a="pe:crear"[^>]*>)[^<]*/,'$1Enviar los '+pend+' servicios');
    return Object.assign({},v,{body:b,foot});
  }
  /* Debajo de «Agregar una compra», etc.: el siguiente servicio se abre para llenarlo aquí mismo */
  function combBloques(f){
    /* servicios combinados: ya no se usan */
    return '';
    if(!f||!f.nuevo||f.adic)return '';
    const L={recojo:['encomienda'],compra:['recojo y entrega','encomienda'],enc:['recojo y entrega','compra']}[f.tipo]||[];
    const PL={'recojo y entrega':'Recojos y entregas',compra:'Compras',encomienda:'Encomiendas'},UN={'recojo y entrega':'un recojo y entrega',compra:'una compra',encomienda:'una encomienda'},TP={'recojo y entrega':'recojo',compra:'compra',encomienda:'enc'};
    const G=gForms();
    return L.map(k=>{const H=G.map((x,i)=>({x,i})).filter(o=>o.x!==f&&o.x.tipo===TP[k]);
      return `<div class="secb">${E(PL[k])}</div>`+H.map(({x,i},n)=>{
        if(x.tipo==='enc'&&!x.agG)x.agG=[1+(x.paqs||[]).length];if(x.tipo==='compra')x.para='mismo';{/* autorrellenado: lo que falte del cliente se copia del formulario principal */const c=combCliente(f),K=x.tipo==='compra'?['nom','tel','dir','ref','ubi']:['rnom','rtel','rdir','rref','rubi'];['nom','tel','dir','ref','ubi'].forEach((q,j)=>{if(c[q])x[K[j]]=c[q]});if(!x.cli&&f.cli)x.cli=f.cli}try{tarAuto(x)}catch(_){}
        let in2='';if(x.bOpen!==false)try{in2=svcEditVista(x)}catch(er){in2=`<div class="err">${E(er.message||er)}</div>`}
        const on=x.bOpen!==false,T2=v=>String(v||'').trim(),nom=x.tipo==='compra'?(x.lugar||x.nom):x.tipo==='enc'?(x.ag||x.enom):(x.enom||x.rnom),c=Number(String(x.costo||'').replace(',','.'));
        const hd=`<button type="button" class="bh" data-a="pe:gab" aria-expanded="${on}"><span class="bt"><span>${E(COMB_N[k])} ${n+1}${x.creado?' · enviado':''}</span><span class="bx">${on?'Cerrar':'Editar'}</span></span><span class="bn"><b>${E(T2(nom)||(x.tipo==='enc'?'Agencia sin elegir':'Toca para completar'))}</b></span></button>`;
        const qt=x.creado?'':`<button type="button" class="b" style="height:44px;color:#B42318;border-color:#F4C7C3" data-a="pe:gdel:${i}">Quitar esta ${E(COMB_N[k].toLowerCase())}</button>`;
        return `<div data-gf="${i}">`+(on?`<div class="cd nsq blq on">${hd}${in2}${qt}</div>`:`<div class="cd blq">${hd}${c>0?`<div class="bres" data-a="pe:gab"><div class="li"><span>Delivery</span><b>${M(c)}</b></div></div>`:''}</div>`)+`</div>`}).join('')+
        `<button type="button" class="b addb" data-a="pe:comb:${k}">+ Agregar ${H.length?'otra '+E(COMB_N[k].toLowerCase()):E(UN[k])}</button>`}).join('');
  }
  function combCliente(f){const T=x=>String(x||'').trim();
    if(f.tipo==='compra')return {nom:T(f.nom),tel:T(f.tel),dir:T(f.dir),ref:T(f.ref),ubi:T(f.ubi)};
    if(f.tipo==='recojo'&&(f.pide||f.quien)==='recibe')return {nom:T(f.enom),tel:T(f.etel),dir:T(f.edir),ref:T(f.eref),ubi:T(f.eubi)};
    return {nom:T(f.rnom),tel:T(f.rtel),dir:T(f.rdir),ref:T(f.rref),ubi:T(f.rubi)}}
  function combAgregar(f,k){
    if(!PE.g||!PE.g.forms.includes(f))PE.g={forms:[f]};
    const c=combCliente(f);svcNuevo(k,null,true);const g=PE.f;if(!g||g===f)return;
    Object.assign(g,{adic:true,moto:f.moto||'',cli:f.cli||'',abre:'-'});
    if(g.tipo==='compra')Object.assign(g,{nom:c.nom,tel:c.tel,dir:c.dir,ref:c.ref,ubi:c.ubi});
    else Object.assign(g,{rnom:c.nom,rtel:c.tel,rdir:c.dir,rref:c.ref,rubi:c.ubi,pide:'envia',quien:g.tipo==='enc'?'envia':g.quien});
    g.abre=g.tipo==='enc'?'a0':g.tipo==='compra'?'l0':'e0';
    PE.g.forms.push(g);const ix=PE.g.forms.length-1;PE.f=f;key='';pintar();setTimeout(()=>{try{const el=root.querySelector('[data-gf="'+ix+'"]');if(el)el.scrollIntoView({block:'start',behavior:'smooth'})}catch(_){}},80);
  }
  async function svcNuevo(k,fav,enGrupo){
    const sv=NSV[k];if(!sv)return;if(!enGrupo)PE.g=null;
    try{if(window.PdPasos&&PdPasos.isOpen())PdPasos.close()}catch(_){}
    try{if(paginaVieja())cerrarVieja()}catch(_){}
    PE.f=Object.assign(svcDatos({},sv),{nuevo:true,paso:0,costo:'',pago:'efectivo',quien:'envia',cpag:'no',moto:'',pagacon:'',cq:'',cli:'',ind1:'',paqs:[],pts:[],cps:[]});
    if(fav&&sv==='Recojo y entrega'){FR_K.forEach(x=>{if(String(fav[x]||'').trim())PE.f[x]=String(fav[x])});PE.f.frec=fav.rnom||'Cliente frecuente';PE.f.paso=0}
    if(!sub)try{history.pushState({pdApp:1},'')}catch(_){}
    sub='pedidoform';key='';pintar();
    datosCli();
    try{const [m,a,d]=await Promise.all([D().from('motorizados').select('id,nombre_completo,telefono,usuario_id,activo').order('nombre_completo'),PE.ags?{data:PE.ags}:D().from('agencias').select('id,nombre,activo').order('nombre'),PE.dsts?{data:PE.dsts}:D().from('agencia_destinos').select('id,agencia_id,destino_final,activo').order('destino_final')]);
      PE.motos=(m.data||[]).filter(x=>x.activo!==false);PE.ags=(a.data||[]).filter(x=>x.activo!==false);PE.dsts=((d&&d.data)||[]).filter(x=>x.activo!==false)}catch(_){PE.motos=PE.motos||[];PE.ags=PE.ags||[];PE.dsts=PE.dsts||[]}
    key='';pintar();
  }
  /* negocios registrados en el buscador de clientes (se llenan nombre, número, dirección y ubicación) */
  /* Pedido desde WhatsApp: buscador de clientes y negocios registrados (autorrellena nombre y celular) */
  function lpSug(v){try{if(!C2.cli&&typeof datosCli==='function')datosCli()}catch(_){}
    const q=String(v||'').trim().toLowerCase(),qd=dig(q);if(q.length<2)return '';
    const okC=c=>cliN(c).toLowerCase().includes(q)||(qd.length>=3&&dig(cliT(c)).includes(qd));
    const L2=nsNegs().filter(okC).slice(0,4).concat(((C2.cli&&C2.cli.data)||[]).filter(okC).slice(0,5));
    return L2.length?`<div style="border:1px solid #E9DFD6;border-radius:14px;background:#fff;overflow:hidden">`+L2.map((c,i)=>`<button type="button" data-pd-no-a data-sa="lpcli:${E(c.id)}" style="display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;min-height:52px;padding:9px 14px;border:0;${i?'border-top:1px solid #F1E4DA;':''}background:#fff;text-align:left;cursor:pointer;font:inherit;color:#1F1A17"><b style="font-size:15px">${E(cliN(c)||'Cliente')}${c.esNeg?' <span style="font-size:12px;font-weight:800;color:#9A330A;background:#FDEBDF;border-radius:999px;padding:2px 8px;margin-left:4px">Negocio</span>':''}</b><span style="font-size:13px;color:#6B5E55;font-weight:500">${E([cliT(c),c.direccion].filter(Boolean).join(' · ')||'Sin datos')}</span></button>`).join('')+`</div>`:`<div style="font-size:13px;color:#6B5E55;padding:2px 4px">No hay clientes ni negocios con «${E(v)}». Se usará el nombre tal cual.</div>`}
  function nsNegs(){
    if(PE.negs===undefined){PE.negs=null;D().from('negocios').select('id,nombre,telefono,direccion,latitud,longitud,activo').order('nombre').then(r=>{PE.negs=((r&&r.data)||[]).map(n=>({id:'neg:'+n.id,esNeg:1,nombre:n.nombre||'',telefono:n.telefono||'',direccion:n.direccion||'',ubicacion_url:Number.isFinite(+n.latitud)&&Number.isFinite(+n.longitud)&&n.latitud!=null?'https://maps.google.com/?q='+Number(n.latitud).toFixed(6)+','+Number(n.longitud).toFixed(6):''}));
      try{const el=root&&root.getElementById('peCl');if(el&&PE.f)el.innerHTML=nsCli(PE.f)}catch(_){}try{const el2=root&&root.getElementById('lpNomSug'),i2=root&&root.getElementById('lpNom');if(el2&&i2&&!(SF[secK]||{}).nomOk)el2.innerHTML=lpSug(i2.value)}catch(_){}},()=>{PE.negs=[]})}
    return PE.negs||[]}
  function nsCli(f){
    const q=String(f.cq||'').trim().toLowerCase(),qd=dig(q);if(q.length<2)return '';
    const okC=c=>cliN(c).toLowerCase().includes(q)||(qd.length>=3&&dig(cliT(c)).includes(qd));
    const L2=((C2.cli&&C2.cli.data)||[]).filter(okC).slice(0,5).concat(nsNegs().filter(okC).slice(0,4));
    return L2.length?L2.map(c=>`<button type="button" class="b" style="height:auto;min-height:48px;padding:8px 12px;justify-content:flex-start;text-align:left;flex-direction:column;align-items:flex-start;gap:2px" data-a="pe:cli:${E(c.id)}"><b style="font-size:15px">${E(cliN(c)||'Cliente')}${c.esNeg?' <span style="font-size:12px;font-weight:800;color:#9A330A;background:#FDEBDF;border-radius:999px;padding:2px 8px;margin-left:4px">Negocio</span>':''}</b><span style="font-size:13px;color:#6B5E55;font-weight:500">${E([cliT(c),c.direccion].filter(Boolean).join(' · '))}</span></button>`).join(''):`<div style="font-size:14px;color:#6B5E55">No hay clientes ni negocios con «${E(f.cq)}».</div>`;
  }
  /* Editar un servicio: los mismos cajones que al armarlo (se abren y cierran) y el buscador de clientes para autorrellenar */
  function svcEditVista(f){
    try{if(!C2.cli&&typeof datosCli==='function')datosCli()}catch(_){}
    const lbl=f.tipo==='compra'?'del cliente':'de quien envía';
    const abM=/^([rce])(\d+)$/.exec(String(f.abre||''));
    const abL0=/^l(\d+)$/.exec(String(f.abre||''));
    const abL=f.tipo==='recojo'&&abM?(abM[1]==='r'?'Recojo '+(+abM[2]+1):abM[1]==='c'?'Compra '+(+abM[2]+1):'Entrega '+(+abM[2]+1)):(f.tipo==='compra'&&abL0?'Lugar '+(+abL0[1]+1):'');
    const busca=`<div class="cd"><div class="lbl">Buscar cliente o negocio registrado</div><div class="fld"><input id="peCq" data-sin-pegar value="${E(f.cq||'')}" data-in="pe:cq" placeholder="Nombre o teléfono del cliente o negocio" autocomplete="off"></div><div id="peCl" style="display:flex;flex-direction:column;gap:8px">${nsCli(f)}</div><span style="font-size:13px;color:#6B5E55">${abL?'Al elegir un cliente se llena «'+abL+'» (el que tienes abierto).':'Al elegir un cliente se llenan los datos '+lbl+'.'}</span></div>`;
    const form=svcForm(f),err=(form.match(/<div class="err">[\s\S]*?<\/div>$/)||[''])[0];
    const cards={};form.replace(/<div class="err">[\s\S]*?<\/div>$/,'').split('<!--cd:').slice(1).forEach(x=>{const j=x.indexOf('-->');const t=x.slice(0,j);cards[t]=x.slice(j+3).replace(/^<div class="cd( nsq)?"><div class="lbl">[^<]*<\/div>/,'<div class="cd$1">')});
    let h=f.adic?'':`<div class="cd"><span style="font-size:14px;color:#6B5E55;line-height:1.45">Corrige lo que haga falta. Toca cada cajón para abrirlo o cerrarlo. Si ya hay un motorizado asignado, le avisamos del cambio.</span></div>`+(f.adic?'':busca);
    /* Todas las tarjetas se abren y cierran (con «Cerrar»); el autorrellenado va a la que esté abierta */
    const BLQ=p=>p==='Recojos y entregas'||p==='Recojos'||p==='Entregas'||p==='Lugares y productos'||p==='Agencias y paquetes';
    const PS=nsPasos(f).filter(p=>p!=='Asignar motorizado');
    if(f.abre==null)f.abre='-'; /* todas cerradas al entrar: tú abres la que quieras llenar */
    const T2=v=>String(v||'').trim(),li2=(a,b)=>T2(b)?`<div class="li"><span>${E(a)}</span><b>${E(T2(b))}</b></div>`:'';
    const resumen=p=>{
      if(f.tipo==='compra'&&/cliente/i.test(p))return {nom:f.nom,rows:li2('Número',f.tel)+li2('Dirección',f.dir)};
      if(/quien envía/i.test(p))return {nom:f.rnom,rows:li2('Número',f.rtel)+li2('A nombre de',f.anom)+li2('Dirección',f.rdir)};
      if(/quien recibe/i.test(p))return {nom:f.enom,rows:li2('Número',f.etel)+li2('Dirección',f.edir)};
      return {nom:'',rows:''}};
    PS.forEach((p,idx)=>{
      if(BLQ(p)){h+=nsBloques(f,cards,p);return}
      if(!cards[p])return;
      if(f.adic&&/quien envía|del cliente/i.test(p)){ /* servicio agregado: el cliente ya está arriba; solo queda «a nombre de quién» */
        if(f.tipo==='enc')h+=`<div class="cd"><div class="fld"><label>¿A nombre de quién está el pedido?</label><input value="${E(f.anom||'')}" data-in="pe:anom" placeholder="Ej. Juan Pérez · si es distinto de quien envía"></div></div>`;return}
      const k='s'+idx,on=f.abre===k,r=resumen(p),inner=cards[p].replace(/^<div class="cd( nsq)?">/,'');
      const hd=`<button type="button" class="bh" data-a="pe:abre:${k}" aria-expanded="${on}"><span class="bt"><span>${E(p)}</span><span class="bx">${on?'Cerrar':'Editar'}</span></span>${on?'':`<span class="bn"><b>${E(T2(r.nom)||'Toca para completar')}</b></span>`}</button>`;
      h+=on?`<div class="cd nsq blq on">${hd}${inner}`:`<div class="cd blq">${hd}${r.rows?`<div class="bres" data-a="pe:abre:${k}">${r.rows}</div>`:''}</div>`});
    try{h=nsSecciones(h)}catch(_){}
    return h+(f.msg?`<div class="err">${E(f.msg)}</div>`:err);
  }
  /* Compra y encomienda nuevas: todo en una sola página con cajones, igual que al editar (sin pasos) */
  function nsUnaVista(f){
    if(f.tipo==='enc'&&!f.agG)f.agG=[1+(f.paqs||[]).length];
    if(f.tipo==='compra')f.para='mismo';
    const msg=f.msg;f.msg='';
    const P=nsPasos(f),ia=P.indexOf('Asignar motorizado'),p0=f.paso;let mv='';
    if(ia>=0){f.paso=ia;try{mv=nsVista(f).body}catch(_){mv=''}}
    f.paso=p0;f.msg=msg;
    let h=svcEditVista(f).replace('Corrige lo que haga falta. Toca cada cajón para abrirlo o cerrarlo. Si ya hay un motorizado asignado, le avisamos del cambio.','Llena los datos. Toca cada cajón para abrirlo o cerrarlo.');
    const er=(h.match(/<div class="err">[\s\S]*?<\/div>$/)||[''])[0];if(er)h=h.slice(0,h.length-er.length);
    h+=mv.replace(/<div class="cd" style="gap:8px"><div class="lbl" style="margin:0">Paso [\s\S]*?<\/div><\/div>/,'')+er;
    const fin='Enviar '+String(f.sv||'pedido').toLowerCase();
    return {head:top3('Servicios',f.sv),body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="pe:crear">${E(fin)}</button>`};
  }
  function nsVista(f){
    const lbl=f.tipo==='compra'?'del cliente':'de quien envía';
    /* en recojo y entrega, el cajón dice a qué recojo o entrega llena (el que está abierto) */
    const abM=/^([re])(\d+)$/.exec(String(f.abre||''));
    const abL=f.tipo==='recojo'&&abM?(abM[1]==='r'?(+abM[2]===0?'Recojo 1':'Recojo '+(+abM[2]+1)):'Entrega '+(+abM[2]+1)):'';
    const busca=`<div class="cd"><div class="lbl">Buscar cliente o negocio registrado</div><div class="fld"><input id="peCq" data-sin-pegar value="${E(f.cq)}" data-in="pe:cq" placeholder="Nombre o teléfono del cliente o negocio" autocomplete="off"></div><div id="peCl" style="display:flex;flex-direction:column;gap:8px">${nsCli(f)}</div><span style="font-size:13px;color:#6B5E55">${abL?'Al elegir un cliente se llena «'+abL+'» (el que tienes abierto).':'Al elegir un cliente se llenan los datos '+lbl+'.'}</span></div>`;
    /* tarjetas del formulario, una por paso */
    const P=nsPasos(f),i=Math.min(f.paso||0,P.length-1),paso=P[i];f.paso=i;
    const form=svcForm(f).replace(/<div class="err">[\s\S]*?<\/div>$/,'');
    const cards={};form.split('<!--cd:').slice(1).forEach(x=>{const j=x.indexOf('-->');const t=x.slice(0,j);cards[t]=x.slice(j+3).replace(/^<div class="cd( nsq)?"><div class="lbl">[^<]*<\/div>/,'<div class="cd$1">')});
    let h=psoUI(P,i,f.frec&&i>0?`<span style="font-size:13px;color:#6B5E55;padding:0 4px">Envía <b style="color:#1F1A17">${E(f.frec)}</b> · cliente frecuente</span>`:'');
    const pideR=(f.tipo==='recojo'||f.tipo==='enc')&&f.pide==='recibe';
    if((f.tipo==='recojo'||f.tipo==='enc')&&!f.pide){f.pide='envia';if(f.tipo==='enc'&&!f.quien)f.quien='envia'}
    if(f.tipo==='compra')f.para='mismo';
    /* Recojo y entrega: buscar cliente en los dos pasos (cada uno llena su lado) */
    if(f.tipo==='recojo'){if(paso==='Quien envía y quien recibe')h+=busca;else if(paso==='Recojos'||paso==='Entregas'||paso==='Recojos y entregas'){if(paso==='Entregas'&&/^r/.test(String(f.abre||'')))f.abre='e0';if(paso==='Recojos'&&/^e/.test(String(f.abre||'')))f.abre='r0';const ab2=/^([re])(\d+)$/.exec(String(f.abre||''));h+=busca.replace(/Al elegir un cliente se llena[^<]*|Al elegir un cliente se llenan[^<]*/,ab2?'Al elegir un cliente se llena «'+(ab2[1]==='r'?'Recojo ':'Entrega ')+(+ab2[2]+1)+'» (el que tienes abierto).':(paso==='Entregas'?'Al elegir un cliente se llena la entrega abierta.':'Al elegir un cliente se llena el recojo abierto.'))}else if(/^Punto de recojo \d+$/.test(paso))h+=busca.replace('los datos de quien envía','los datos del '+paso.toLowerCase())}
    else if(paso==='Información del cliente'||paso==='Información de quien envía')h+=busca;
    if(paso==='Antes de empezar'){
      let cnt=(t,k,v,max,sub)=>`<div class="fld"><label>${t}</label><div style="display:grid;grid-template-columns:repeat(${max},minmax(0,1fr));gap:8px">${Array.from({length:max},(_,j)=>j+1).map(n=>`<button type="button" style="height:48px;border-radius:14px;border:1.5px solid ${n===v?'#C4410C':'#F1E4DA'};background:${n===v?'#FFF4EC':'#FFFFFF'};font:inherit;font-size:18px;font-weight:${n===v?800:600};color:#1F1A17;cursor:pointer" aria-pressed="${n===v}" data-a="pe:cnt:${k}:${n}">${n}</button>`).join('')}</div>${sub?`<span style="font-size:13px;color:#6B5E55">${sub}</span>`:''}</div>`;
      const np=1+(f.pts||[]).length,nq=1+(f.paqs||[]).length;
      const qq=[];const cnt0=cnt;cnt=(t,k,v,max,sub)=>{qq.push(cnt0(t,k,v,max,sub));return ''};
      const cntCp=()=>{const v=(f.cps||[]).length;return `<div class="fld"><label>¿Cuántas compras?</label><div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px">${[0,1,2,3,4,5].map(n=>`<button type="button" style="height:48px;border-radius:14px;border:1.5px solid ${n===v?'#C4410C':'#F1E4DA'};background:${n===v?'#FFF4EC':'#FFFFFF'};font:inherit;font-size:18px;font-weight:${n===v?800:600};color:#1F1A17;cursor:pointer" aria-pressed="${n===v}" data-a="pe:cnt:cps:${n}">${n}</button>`).join('')}</div><span style="font-size:13px;color:#6B5E55">Lugares donde el motorizado compra algo. Lo paga y se lo cobra al cliente al entregar.</span></div>`};
      h+=`<div class="cd"><span style="font-size:14px;color:#6B5E55;line-height:1.45">Con estas respuestas armamos el formulario. Luego puedes agregar o quitar.</span></div>`+(
        (f.tipo==='compra'?cnt('¿En cuántos lugares se compra?','pts',np,6,'Cada lugar con sus productos y su boleta.')
        :f.tipo==='recojo'?cnt('¿Cuántos recojos?','pts',np,6,'Lugares donde el motorizado recoge.')+cnt('¿Cuántas entregas?','ents',1+(f.ents||[]).length,6,'Lugares donde el motorizado deja.')
        :cnt('¿A cuántas agencias van?','ags',(f.agG||[1]).length,4,'Ej. Shalom y Olva.')+(f.agG||[1]).map((n,gi)=>cnt('¿Cuántos paquetes van a la agencia '+(gi+1)+'?','agp'+gi,n,5,gi===(f.agG||[1]).length-1?'Cada paquete con su destino y quien lo recibe.':'')).join('')))+qq.map((x,j)=>`<div class="cd nsq aq" style="counter-reset:nsq ${j}">${x}</div>`).join('');
    }else if(paso==='Asignar motorizado'){
      const ms=PE.motos,ini=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]||'').slice(0,2).join('').toUpperCase();
      h+=`<div class="cd"><div class="lbl">Seleccionar motorizado</div>${ms==null?'<div class="load">Cargando motorizados…</div>':ms.length?`<div class="mob">${ms.map(m=>`<button type="button" class="${String(f.moto)===String(m.id)?'on':''}" data-a="pe:mo:${E(m.id)}" aria-pressed="${String(f.moto)===String(m.id)}"><i>${E(ini(m.nombre_completo))}</i><span>${E(m.nombre_completo||'Motorizado')}</span></button>`).join('')}</div>`:'<span style="font-size:14px;color:#6B5E55">No hay motorizados activos.</span>'}<span style="font-size:13px;color:#6B5E55">${f.moto?'Le avisamos por la app y se abre WhatsApp con el mensaje listo. Toca otra vez para quitarlo.':'Si no eliges ninguno, el pedido queda en Pedidos como «sin motorizado» para asignarlo luego.'}</span></div>`;
    }else if(paso==='Recojos y entregas'||paso==='Recojos'||paso==='Entregas'||paso==='Lugares y productos'||paso==='Agencias y paquetes')h+=nsBloques(f,cards,paso);
    else h+=cards[paso]||'';
    if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
    const ult=i===P.length-1,fin='Enviar '+String(f.sv||'pedido').toLowerCase();
    const foot=i===0?`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="pe:sig">${paso==='Antes de empezar'?'Armar formulario':'Siguiente'}</button>`
      :`<div class="row"><button type="button" class="b" style="flex:1;height:54px" data-a="pe:atr">Atrás</button><button type="button" class="b o" style="flex:1.7;height:54px;font-size:16px" data-a="${ult?'pe:crear':'pe:sig'}">${ult?E(fin):'Siguiente'}</button></div>`;
    if(paso!=='Antes de empezar'&&paso!=='Asignar motorizado')try{h=nsSecciones(h)}catch(_){}
    return {head:top3('Servicios',f.sv),body:h,foot};
  }
  /* «1 · Pide» / «2 · Recibe»: encabezado numerado de cada persona en los formularios de servicio */
  function pzH(n,t,ok){return `<div class="pzh" style="display:flex;align-items:center;gap:10px;margin:2px 0 2px"><span style="width:28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;flex:none;background:${ok?'#E9F6EE':'#FDEBDF'};color:${ok?'#0F6B33':'#9A330A'}">${n}</span><b style="font-size:16px;color:#1F1A17">${t}</b></div>`}
  /* Paso con varios bloques (recojos/entregas, lugares, agencias): cada uno en su tarjeta con borde; el abierto lleva borde naranja y sus campos, los cerrados muestran el resumen */
  function nsBloques(f,cards,paso){
    const T=v=>String(v??'').trim(),inner=k=>String(cards[k]||'').replace(/^<div class="cd( nsq)?">/,'').replace(/<\/div>$/,'').replace(/<span class="bk">[^<]*<\/span>/g,'').replace(/<div class="pzh"[\s\S]*?<\/b><\/div>/g,'').replace(/<button type="button" class="b addb"[^>]*data-a="pe:(pt\+|cp\+|en\+|ag\+|pqadd)"[^>]*>[\s\S]*?<\/button>(<span[^>]*>Si [^<]*<\/span>)?/g,'');
    const li=(a,b)=>T(b)?`<div class="li"><span>${E(a)}</span><b>${E(T(b))}</b></div>`:'';
    const num=n=>`<span class="bnum">${n}</span>`;
    const S=[];
    if(paso==='Recojos y entregas'||paso==='Recojos'||paso==='Entregas'){
      const c1=inner('Quien envía y quien recibe'),DV='<div style="height:1px;background:#F1E4DA;margin:8px 0"></div>',p=c1.indexOf(DV);
      const r1=p<0?c1:c1.slice(0,p),e1=p<0?'':c1.slice(p+DV.length).replace(pzH(2,'Recibe'),pzH(1,'Recibe'));
      const R=[{k:'r0',t:'Recojo 1',n:1,nom:f.rnom,rows:li('Número',f.rtel)+li('Se recoge',f.lleva)+li('A nombre de',f.anom)+li('Dirección',f.rdir),body:r1}].concat((f.pts||[]).map((q,i)=>({k:'r'+(i+1),t:'Recojo '+(i+2),n:i+2,nom:q.nom,rows:li('Número',q.tel)+li('Se recoge',q.que)+li('A nombre de',q.anom)+li('Dirección',q.dir),body:inner('Punto de recojo '+(i+2))})));
      const En=[{k:'e0',t:'Entrega 1',n:1,nom:f.enom,rows:li('Número',f.etel)+li('Dirección',f.edir),body:e1}].concat((f.ents||[]).map((q,i)=>({k:'e'+(i+1),t:'Entrega '+(i+2),n:i+2,nom:q.nom,rows:li('Número',q.tel)+li('Dirección',q.dir)+li('Se deja',q.que),body:inner('Entrega '+(i+2))})));
      if(paso!=='Entregas')S.push({sec:'Recojos',L:R,add:(f.pts||[]).length<5?['pe:pt+','Agregar otro recojo']:null,vacio:'Sin nombre de quien entrega'});
      {const CP=(f.cps||[]).map((q,i)=>({k:'c'+i,t:'Compra '+(i+1),n:i+1,nom:q.nom,rows:li('Qué',q.que)+li('Presupuesto',Number(String(q.presu||'').replace(',','.'))>0?M(Number(String(q.presu).replace(',','.'))):''),body:inner('Compra '+(i+1))}));
        /* compras dentro del recojo: ya no se agregan; solo se muestran si un pedido antiguo las tiene */
        if(paso!=='Entregas'&&CP.length)S.push({sec:'Compras',L:CP,add:null,vacio:'Lugar de compra sin nombre'})}
      if(paso!=='Recojos')S.push({sec:'Entregas',L:En,add:(f.ents||[]).length<5?['pe:en+','Agregar otra entrega']:null,vacio:'Sin nombre de quien recibe'});
    }else if(paso==='Lugares y productos'){
      const pr=P=>(P||[]).filter(x=>T(x.n)).map(x=>T(x.n)+(Number(x.c)>1?' ×'+Number(x.c):'')).join(', ');
      const ft=L=>(L||[]).length?(L.length+' foto'+(L.length>1?'s':'')):'';
      const L=[{k:'l0',t:'Lugar 1',n:1,nom:f.lugar,rows:li('Productos',pr(f.prods))+li('Fotos',ft(f.fotos)),body:inner('Información de la compra')}].concat((f.pts||[]).map((q,i)=>({k:'l'+(i+1),t:'Lugar '+(i+2),n:i+2,nom:q.nom,rows:li('Productos',pr(q.prods))+li('Fotos',ft(q.fotos)),body:inner('Información de la compra · lugar '+(i+2))})));
      S.push({L,add:(f.pts||[]).length<5?['pe:pt+','Agregar otro lugar de compra']:null,vacio:'Lugar sin nombre'});
    }else{
      const tv=optsDe('encTipoEnvio');let k0=0;const L=[];
      (f.agG||[1]).forEach((nG,gi)=>{let pq='';
        for(let j=0;j<nG;j++){const k=k0+j,o=pkObj(f,k)||{},tp=(tv.find(x=>String(x[0])===String(pkGet(f,k,'tenv')))||[])[1];
          pq+=`<div class="pqm"><div class="bn"><b style="font-size:14px">Paquete ${j+1}${tp?' · '+E(tp):''}</b></div>${li('Destino',pkGet(f,k,'dest'))}${li('Recibe',k>0&&o.igual?f.enom:pkGet(f,k,'rn'))}</div>`}
        const cq=`<div class="fld"><label>Paquetes en esta agencia</label><div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px">${[1,2,3,4,5].map(n=>`<button type="button" style="height:44px;border-radius:12px;border:1.5px solid ${n===nG?'#1F1A17':'#F1E4DA'};background:#FFFFFF;font:inherit;font-size:17px;font-weight:${n===nG?800:600};color:#1F1A17;cursor:pointer" aria-pressed="${n===nG}" data-a="pe:cnt:agp${gi}:${n}">${n}</button>`).join('')}</div></div>`;
        L.push({k:'a'+gi,t:'Agencia '+(gi+1),n:gi+1,nom:pkGet(f,k0,'ag'),rows:pq,body:cq+inner('Agencia '+(gi+1))});k0+=nG});
      S.push({L,add:(f.agG||[1]).length<4?['pe:ag+','Agregar otra agencia']:null,vacio:'Agencia sin elegir'});
    }
    /* al agregar un bloque se abre el nuevo; si no, queda abierto el que eligió (por defecto el primero) */
    const tot=S.map(x=>x.L.length).join(','),todos=[].concat(...S.map(x=>x.L));
    if(f._nb&&f._nb.p===paso&&f._nb.t!==tot){const an=f._nb.t.split(','),nu=tot.split(',');const si=nu.findIndex((x,j)=>+x>+(an[j]||0));if(si>=0)f.abre=S[si].L[S[si].L.length-1].k}
    f._nb={p:paso,t:tot};
    if(f.abre==null||(f.abre!=='-'&&!/^[srcela]\d+$/.test(String(f.abre))))f.abre='-';
    return S.map(sc=>(sc.sec?`<div class="secb">${E(sc.sec)}</div>`:'')+sc.L.map(b=>{const on=f.abre===b.k;
      const hd=`<button type="button" class="bh" data-a="pe:abre:${b.k}" aria-expanded="${on}"><span class="bt"><span>${E(b.t)}</span><span class="bx">${on?'Cerrar':'Editar'}</span></span><span class="bn"><b>${E(T(b.nom)||sc.vacio)}</b></span></button>`;
      return on?`<div class="cd nsq blq on">${hd}${b.body}</div>`:`<div class="cd blq">${hd}${b.rows?`<div class="bres" data-a="pe:abre:${b.k}">${b.rows}</div>`:''}</div>`}).join('')+(sc.add?`<button type="button" class="b addb" data-a="${sc.add[0]}">+ ${E(sc.add[1])}</button>`:'')+(sc.sec==='Compras'?combBloques(f):'')).join('')+(S.some(x=>x.sec==='Compras')?'':combBloques(f));
  }
  /* Formularios de servicio al estilo Pidemás: los campos se reúnen por tema (contacto, ubicación, envío, pago…) en tarjetas con borde, sin numeración */
  function nsSecciones(html){
    const t=document.createElement('template');t.innerHTML=html;
    const ic={con:IC.group,rec:IC.group,ubi:IC.pin,ag:IC.store,env:IC.box,lug:IC.store,det:IC.list,que:IC.box,cos:IC.cash,cped:IC.cash,prec:IC.cash,pag:IC.wallet,qui:IC.group,cmp:IC.list};
    const regla=(L,cur,ctx,G)=>{
      if(cur&&cur.b==='cmp'&&/^(DNI|RUC|Nombre|Razón social|Dirección fiscal)$/.test(L))return cur;
      if(/^Comprobante/.test(L))return {b:'cmp',t:'Comprobante'};
      if(/de quien recibe|^Quien recibe este paquete/i.test(L))return {b:'rec',t:'Quien recibe'};
      if(/^(Agencia$|Nombre de la agencia|Dirección de la agencia|Ubicación de la agencia)/.test(L))return {b:'ag',t:'Agencia'};
      if(/^(¿De dónde desea la compra|Dirección del lugar|Ubicación del lugar)/.test(L))return {b:'lug',t:'Lugar de compra'};
      if(/^(Productos a comprar|Fotos de la compra|Observaciones|¿Qué se compra|Presupuesto aproximado)/.test(L))return {b:'det',t:'Detalle de la compra'};
      if(/^(Destino|Modalidad de pago|Tipo de encomienda|Indicación)/.test(L))return {b:'env',t:'Envío del paquete'};
      if(/^¿Qué se recoge/.test(L))return {b:'que',t:'Qué se recoge'};
      if(/^(¿Qué se lleva|¿Qué se le deja)/.test(L))return {b:'que',t:'Qué se lleva'};
      if(/^¿Qué envía/.test(L))return {b:'que',t:'Qué envía'};
      if(/^(Costo del servicio|Delivery ·)/.test(L))return {b:'cos',t:'Costo del servicio'};
      if(/^(¿Cómo paga|¿Con cuánto paga)/.test(L))return {b:'pag',t:'Forma de pago'};
      if(/^(¿Quién paga|¿En qué punto)/.test(L))return {b:'qui',t:'Quién paga'};
      if(/^(¿Hay que pagar algo al recoger|¿Cuánto paga el motorizado al recoger)/.test(L))return {b:'prec',t:'Pago al recoger'};
      if(/^(¿Quien recibe tiene que pagar el producto|¿Cuánto cuesta el producto)/.test(L))return {b:'cped',t:'Cobro contra entrega'};
      if(/^(Nombre|Número|DNI|¿A nombre de quién)/.test(L))return {b:'con',k:'con'+ctx,t:ctx||'Datos de contacto'};
      if(/^(Dirección|Referencia|Ubicación)/.test(L))return {b:'ubi',k:'ubi'+ctx,t:/^Dirección de recojo/.test(L)?'Dónde se recoge':/^Dirección de entrega/.test(L)?'Dónde se recibe':(ctx&&!G.has('con'+ctx)?ctx:'Ubicación')};
      return null};
    const fijo=el=>el.matches('.bh,.bres,.pq,.pqm,.addb,.err')||/^pe:(ptx|cpx|cpmapa|cpset|enx|agx|agpqx|pqx|pt\+|cp\+|en\+|ag\+|pqadd)/.test(el.getAttribute('data-a')||'');
    const proc=box=>{const kids=[...box.children];const G=new Map();let cur=null,ctx='',n=0;
      for(const el of kids){
        if(el.classList.contains('pzh')){ctx=((el.querySelector('b')||el).textContent||'').trim();el.remove();continue}
        if(el.tagName==='DIV'&&!el.children.length&&/height:1px/.test(el.getAttribute('style')||'')){el.remove();continue}
        if(el.classList.contains('pq')){proc(el);cur=null;continue}
        if(fijo(el)){cur=null;continue}
        const lab=el.matches('.fld')?el.querySelector(':scope>label'):el.matches('.lbl')?el:null;
        const L=lab?lab.textContent.replace(/\s+/g,' ').trim():'';
        const r=L?regla(L,cur,ctx,G):null;
        if(r){const k=r.k||r.b;let s=G.get(k);
          if(!s){s=document.createElement('section');s.className='gs';s.innerHTML=`<div class="gsh"><span class="gsi">${ic[r.b]||IC.list}</span><b>${E(r.t)}</b></div>`;el.before(s);G.set(k,s);n++;s.dataset.b=r.b}
          cur={b:r.b,s};if(el.matches('.lbl'))el.remove();else s.appendChild(el);continue}
        if(cur)cur.s.appendChild(el)}
      if(n&&!box.classList.contains('blq')&&!box.classList.contains('pq'))box.classList.add('gw')};
    t.content.querySelectorAll('.cd.nsq:not(.aq)').forEach(proc);
    return t.innerHTML;
  }
  function nsGrupo(f,x){if(f.tipo==='recojo'&&/^(Quien envía y quien recibe|Punto de recojo \d+|Compra \d+)$/.test(x))return 'Recojos';if(f.tipo==='recojo'&&/^Entrega \d+$/.test(x))return 'Entregas';if(f.tipo==='compra'&&/^Información de la compra( · lugar \d+)?$/.test(x))return 'Lugares y productos';if(f.tipo==='enc'&&f.agG&&/^Agencia \d+$/.test(x))return 'Agencias y paquetes';return x}
  function nsIdx(f,x){const P=nsPasos(f);let i=P.indexOf(x);if(i<0)i=P.indexOf(nsGrupo(f,x));return i<0?(f.paso||0):i}
  function nsPasos(f){if(f.tipo==='enc'&&f.nuevo&&!f.agG)f.agG=[1+(f.paqs||[]).length];const P=nsPasos0(f).map(x=>nsGrupo(f,x)).filter((x,i,a)=>a.indexOf(x)===i);return P}
  function nsPasos0(f){
    if(f.tipo==='recojo')return ['Quien envía y quien recibe'].concat((f.pts||[]).map((_,i)=>'Punto de recojo '+(i+2))).concat((f.cps||[]).map((_,i)=>'Compra '+(i+1))).concat(['Entrega 1']).concat((f.ents||[]).map((_,i)=>'Entrega '+(i+2))).concat(['Información de pago del servicio','Asignar motorizado']);
    if(f.tipo==='compra')return ['Información del cliente','Información de la compra'].concat((f.pts||[]).map((_,i)=>'Información de la compra · lugar '+(i+2))).concat(['Información del comprobante','Información de pago del servicio','Asignar motorizado']);
    if(f.agG)return ['Información de quien envía'].concat(f.agG.map((_,i)=>'Agencia '+(i+1))).concat(['Información del comprobante','Información de pago del servicio','Asignar motorizado']);
    return ['Información de quien envía'].concat(Array.from({length:1+(f.paqs||[]).length},(_,i)=>'Paquete '+(i+1))).concat(['Información del comprobante','Información de pago del servicio','Asignar motorizado']);
  }
  /* Recojo y entrega con varios puntos de recojo: el punto 1 es «quien envía»; aquí van los demás */
  function nsPuntos(f){
    f.pts=f.pts||[];
    const inp=(i,k,v,ph,o)=>`<input data-in="pe:pt:${i}:${k}" value="${E(v||'')}" placeholder="${E(ph||'')}"${o||''}>`;
    let h=`<span style="font-size:13px;color:#6B5E55;line-height:1.45">${f.pts.length?'El motorizado recoge primero donde quien envía (punto 1) y luego en cada punto de abajo.':'¿Hay que recoger en más de un lugar? Agrega aquí cada punto.'}</span>`;
    f.pts.forEach((q,i)=>{const n=i+2;
      h+=`<div style="display:flex;flex-direction:column;gap:10px;padding:12px;border:1px dashed #E3CFC2;border-radius:16px;background:#FFFCFA">
        <div class="row" style="justify-content:space-between"><b style="font-size:16px">Punto de recojo ${n}</b><button type="button" class="b" style="height:36px;padding:0 12px;color:#B42318;border-color:#F4C7C3" data-a="pe:ptx:${i}">Quitar</button></div>
        <div class="fld"><label>Nombre de quien entrega</label>${inp(i,'nom',q.nom,'Ej. Tienda Rosa')}</div>
        <div class="fld"><label>Número de quien entrega</label>${inp(i,'tel',q.tel,'',' type="tel" inputmode="tel" maxlength="20"')}</div>
        <div class="fld"><label>Dirección</label>${inp(i,'dir',q.dir,'')}</div>
        <div class="fld"><label>Referencia</label>${inp(i,'ref',q.ref,'Ej. puerta verde')}</div>
        <div class="fld"><label>Ubicación (Google Maps)</label>${inp(i,'ubi',q.ubi,'Pega el enlace de Google Maps')}</div>
        <button type="button" class="b" style="height:44px;margin-top:-4px" data-a="pe:ptmapa:${i}">${coordsDe(q.ubi)?'Cambiar en el mapa':'Marcar en el mapa'}</button>
        <div class="fld"><label>¿Qué se recoge aquí?</label>${inp(i,'que',q.que,'Ej. 2 cajas')}</div></div>`});
    if(f.pts.length<5)h+=`<button type="button" class="b" style="height:50px" data-a="pe:pt+">${IC.plus}Agregar otro punto de recojo</button>`;
    return h;
  }
  /* cada punto de recojo extra usa el mismo formulario que el punto 1 (quien envía) */
  /* Recojo y entrega con compras: el motorizado compra algo en otro lugar, lo paga y lo cobra al cliente al entregar */
  function nsCompraRForm(f,i){
    const q=(f.cps||[])[i]||{},N=(f.cps||[]).length;
    const inp=(k,ph,o)=>`<input data-in="pe:cp:${i}:${k}" value="${E(q[k]||'')}" placeholder="${E(ph||'')}"${o||''}>`;
    const fld=(l,k,ph,o)=>`<div class="fld"><label>${l}</label>${inp(k,ph,o)}</div>`;
    const pv=Number(String(q.presu||'').replace(',','.'))||0;
    return `<span class="bk">Compra ${i+1} de ${N}</span>`+pzH(i+1,'Compra')+
      fld('¿De dónde desea la compra?','nom','Ej. Farmacia Inkafarma Av. Grau')+fld('Dirección del lugar','dir','')+fld('Ubicación del lugar (Google Maps)','ubi','Pega el enlace de Google Maps')+
      `<button type="button" class="b" style="height:44px;margin-top:-4px" data-a="pe:cpmapa:${i}">${coordsDe(q.ubi)?'Cambiar en el mapa':'Marcar en el mapa'}</button>`+
      `<div class="fld"><label>¿Qué se compra?</label><textarea data-in="pe:cp:${i}:que" rows="3" placeholder="Ej. 1 paracetamol 500 mg, 2 aguas San Luis 625 ml" style="min-height:96px;border-radius:14px;border:1.5px solid #F1E4DA;padding:12px 14px;font:inherit;font-size:16px;resize:vertical;box-sizing:border-box;width:100%">${E(q.que||'')}</textarea></div>`+
      fld('Presupuesto aproximado (opcional)','presu','S/ 0.00',' inputmode="decimal"')+`<div class="chips" style="flex-wrap:wrap">${[10,20,30,50,100].map(v=>`<button type="button" class="${pv===v?'on':''}" data-a="pe:cpset:${i}:${v}">S/ ${v}</button>`).join('')}</div>`+
      U.note('El motorizado paga la compra, guarda cuánto gastó y la foto de la boleta, y al entregar le cobra al cliente lo gastado'+(pv>0?' (aprox. '+M(pv)+')':'')+' aparte del servicio.');
  }
  /* Recojo donde hay que pagar al recoger (ej. pedido separado en una tienda): va como una compra en el punto de recojo */
  /* Recojo donde hay que pagar al recoger (ej. pedido separado en una tienda): se guarda como una compra en el punto de recojo,
     pero en el formulario no se muestra como «Compra» (así no cambian los pasos al tocar Sí/No) */
  const esPrecoj=q=>q&&(q.auto||/^Pagar el pedido al recoger/i.test(String(q.que||'')));
  function precojSync(f){if(!f||f.tipo!=='recojo')return;f.cps=f.cps||[];
    if(!f._precojLeido){f._precojLeido=1;const i=f.cps.findIndex(esPrecoj);
      if(i>=0){if(f.precoj==null)f.precoj='si';if(f.prm==null)f.prm=String(f.cps[i].presu||'');f._precojYa=(f.cpsY||[]).includes(i+1);f.cps.splice(i,1)}}
    if(f.precoj==null)f.precoj='no';if(f.prm==null)f.prm='';
    if((Number(String(f.prm||'').replace(',','.'))||0)>0)f.precoj='si'}
  function precojLista(f){precojSync(f);const L=(f.cps||[]).filter(q=>!esPrecoj(q));
    if(f.tipo==='recojo'&&(f.precoj==='si'||f._precojYa))L.push({auto:1,nom:String(f.rnom||'').trim()||'Punto de recojo',dir:String(f.rdir||'').trim(),ubi:String(f.rubi||'').trim(),
      que:'Pagar el pedido al recoger'+(String(f.lleva||'').trim()?' · '+String(f.lleva).trim():''),presu:String(f.prm||'')});
    return L}
  function nsComprasRPayload(f,o){
    const antes=Array.isArray(o.compras_recojo)?o.compras_recojo.filter(Boolean):[];
    const L=precojLista(f).map(q=>({nom:String(q.nom||'').trim(),dir:String(q.dir||'').trim(),ubi:String(q.ubi||'').trim(),que:String(q.que||'').trim(),presu:Number(String(q.presu||'').replace(',','.'))})).filter(q=>q.nom||q.que||q.dir||q.ubi)
      .map((q,i)=>{const c=coordsDe(q.ubi),ya=antes.find(x=>Number(x.n)===i+1&&x.comprado_en);
        return {n:i+1,nombre:q.nom||null,direccion:q.dir||null,ubicacion:q.ubi||null,lat:c?c.lat:null,lng:c?c.lng:null,que:q.que||null,presupuesto:q.presu>0?Math.round(q.presu*100)/100:null,
          monto:ya?ya.monto:null,foto_url:ya?ya.foto_url:null,comprado_en:ya?ya.comprado_en:null}});
    return L.length?L:null;
  }
  function nsPuntoForm(f,i){
    const q=(f.pts||[])[i]||{},n=i+2;
    const inp=(k,ph,o)=>`<input data-in="pe:pt:${i}:${k}" value="${E(q[k]||'')}" placeholder="${E(ph||'')}"${o||''}>`;
    const fld=(l,k,ph,o)=>`<div class="fld"><label>${l}</label>${inp(k,ph,o)}</div>`;
    return `<span class="bk">Recojo ${n} de ${1+(f.pts||[]).length}</span>`+pzH(n,'Envía')+
      fld('Nombre y apellido de quien entrega','nom','')+fld('Número de quien entrega','tel','',' type="tel" inputmode="tel" maxlength="20"')+fld('¿Qué se recoge aquí?','que','Ej. 1 sobre, 2 bolsas, caja pequeña')+fld('Dirección','dir','')+fld('Referencia','ref','Ej. frente al parque, portón negro')+
      fld('¿A nombre de quién está el pedido?','anom','Ej. Juan Pérez · si es distinto de quien entrega')+fld('Ubicación (Google Maps)','ubi','Pega el enlace de Google Maps')+
      `<button type="button" class="b" style="height:44px;margin-top:-4px" data-a="pe:ptmapa:${i}">${coordsDe(q.ubi)?'Cambiar en el mapa':'Marcar en el mapa'}</button>`;
  }
  /* compra en varios lugares: cada lugar con el mismo formulario que el lugar 1 */
  function nsFotos(f,LG){const q=LG<0?f:((f.pts||[])[LG]||{});const L=q.fotos||[];
      return FC_CSS+`<div class="fld"><label>Fotos de la compra <span style="font-weight:500;color:#6B5E55">(opcional)</span></label><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">`+
        L.map((u,i)=>fc(u,{r:'1/1',in:true,al:'Cambiar foto '+(i+1),inp:`<input type="file" accept="image/*" data-foto-compra="${LG}" data-foto-rep="${i}" hidden>`})).join('')+
        (L.length<10?fc('',{r:'1/1',in:true,ph:L.length?'Agregar otra':'Agregar foto',al:'Agregar fotos',inp:`<input type="file" accept="image/*" multiple data-foto-compra="${LG}" hidden>`}):'')+`</div>`+
        (q.subiendo?`<div class="load">Subiendo ${q.subiendo} foto${q.subiendo===1?'':'s'}…</div>`:'')+
        `<span style="font-size:13px;color:#6B5E55">Fotos del producto, la lista o la marca, para que el motorizado compre lo correcto. Toca la cámara de una foto para cambiarla.</span></div>`}
  function nsSitioForm(f,i){
    /* mismo formulario y diseño que el lugar 1 */
    const q=(f.pts||[])[i]||{},n=i+2,TA='min-height:96px;padding:14px 16px;border-radius:14px;border:1.5px solid #F1E4DA;font:inherit;font-size:16px;width:100%;box-sizing:border-box';
    const fl2=(l,k,ph)=>`<div class="fld"><label>${l}</label><input data-in="pe:pt:${i}:${k}" value="${E(q[k]||'')}"${ph?` placeholder="${E(ph)}"`:''}></div>`;
    const ta2=(l,k,ph)=>`<div class="fld"><label>${l}</label><textarea data-in="pe:pt:${i}:${k}" placeholder="${E(ph||'')}" style="${TA}">${E(q[k]||'')}</textarea></div>`;
    return `<span class="bk">Lugar ${n} de ${1+(f.pts||[]).length}</span>`+
      fl2('¿De dónde desea la compra?','nom','')+fl2('Dirección del lugar','dir','')+fl2('Ubicación del lugar (Google Maps)','ubi','Pega el enlace de Google Maps')+
      `<button type="button" class="b" style="height:44px;margin-top:-4px" data-a="pe:ptmapa:${i}">${coordsDe(q.ubi)?'Cambiar en el mapa':'Marcar en el mapa'}</button>`+
      nsProds(f,i)+`<div class="fld"><label>Monto de la compra (si ya lo sabemos)</label><input data-in="pe:pt:${i}:mc" inputmode="decimal" data-sin-pegar value="${E(q.mc||'')}" placeholder="S/ 0.00"></div>`+nsFotos(f,i)+ta2('Observaciones','obs','');
  }
  /* productos de cada lugar de compra (L=-1: lugar 1). Se guardan también como texto «qué comprar» */
  function prodsDe(f,L){const q=L<0?f:(f.pts||[])[L];if(!q)return [];const k=L<0?'detalle':'que';
    if(!Array.isArray(q.prods)){const t=String(q[k]||'').trim();q.prods=t?t.split(/\n+/).map(x=>{const m=x.replace(/^\s*\d+[.)]\s*/,'').match(/^(.*?)\s*[×x]\s*(\d+)\s*$/);return m?{n:m[1],c:m[2]}:{n:x.replace(/^\s*\d+[.)]\s*/,''),c:'1'}}):[{n:'',c:'1'}]}
    if(!q.prods.length)q.prods.push({n:'',c:'1'});return q.prods}
  function prodsTxt(f,L){const q=L<0?f:(f.pts||[])[L];if(!q)return;const P=prodsDe(f,L).filter(x=>String(x.n||'').trim());q[L<0?'detalle':'que']=P.map((x,j)=>(j+1)+'. '+String(x.n).trim()+(Number(x.c)>1?' × '+Number(x.c):'')).join('\n')}
  function nsProds(f,L){const P=prodsDe(f,L),st='height:48px;border-radius:12px;border:1.5px solid #F1E4DA;padding:0 12px;font:inherit;font-size:16px;box-sizing:border-box;min-width:0';
    return `<div class="fld"><label>Productos a comprar</label><div style="display:flex;flex-direction:column;gap:8px">${P.map((x,j)=>`<div style="display:flex;align-items:center;gap:8px"><input data-sin-pegar aria-label="Producto ${j+1}" style="${st};flex:1 1 0%" placeholder="Ej. Arroz 5 kg" value="${E(x.n||'')}" data-in="pe:pr:${L}:${j}:n"><input data-sin-pegar aria-label="Cantidad del producto ${j+1}" style="${st};width:64px;text-align:center" inputmode="numeric" value="${E(x.c||'1')}" data-in="pe:pr:${L}:${j}:c">${P.length>1?`<button type="button" aria-label="Quitar producto ${j+1}" style="width:40px;height:40px;border-radius:50%;border:1px solid #F4C7C3;background:#FFFFFF;color:#B42318;font-size:20px;cursor:pointer" data-a="pe:prx:${L}:${j}">×</button>`:''}</div>`).join('')}
      <button type="button" class="b" style="height:44px;border-style:dashed;color:#C4410C;border-color:#E2A07E" data-a="pe:pr+:${L}">+ Agregar producto</button></div></div>`}
  const mcN=v=>{const x=Number(String(v==null?'':v).replace(/s\/\s*/i,'').replace(',','.'));return Number.isFinite(x)&&x>0?Math.round(x*100)/100:0};
  function nsSitiosPayload(f,o){
    const antes=Array.isArray(o.puntos_recojo)?o.puntos_recojo:[];
    return (f.pts||[]).map(q=>({nom:String(q.nom||'').trim(),dir:String(q.dir||'').trim(),ubi:String(q.ubi||'').trim(),que:String(q.que||'').trim(),obs:String(q.obs||'').trim(),fotos:Array.isArray(q.fotos)?q.fotos:[],cd:cdN(q.cd),mc:mcN(q.mc)})).filter(q=>q.nom||q.que)
      .map((q,i)=>{const c=coordsDe(q.ubi),ya=antes.find(x=>Number(x.n)===i+2&&x.recogido_en&&String(x.nombre||'')===q.nom);
        return {n:i+2,nombre:q.nom||null,direccion:q.dir||q.nom||null,ubicacion:q.ubi||null,lat:c?c.lat:null,lng:c?c.lng:null,que:q.que||null,obs:q.obs||null,fotos:q.fotos.length?q.fotos:null,costo_delivery:Number.isFinite(q.cd)?q.cd:null,monto_compra:q.mc>0?q.mc:null,recogido_en:ya?ya.recogido_en:null}});
  }
  /* delivery por punto de recojo: con 2 o más puntos el costo del servicio es la suma (igual que en encomienda) */
  const ptMulti=f=>(f.tipo==='recojo'||f.tipo==='compra')&&(f.pts||[]).length>0;
  function ptSuma(f){const L=[f.cdp].concat((f.pts||[]).map(q=>q.cd)).map(cdN);return L.every(Number.isFinite)?Math.round(L.reduce((a,b)=>a+b,0)*100)/100:NaN}
  function nsPuntosPayload(f,o){
    const antes=Array.isArray(o.puntos_recojo)?o.puntos_recojo:[];
    return (f.pts||[]).map(q=>({nom:String(q.nom||'').trim(),tel:String(q.tel||'').trim(),dir:String(q.dir||'').trim(),ref:String(q.ref||'').trim(),ubi:String(q.ubi||'').trim(),que:String(q.que||'').trim(),anom:String(q.anom||'').trim(),cd:cdN(q.cd),paga:f.tipo==='recojo'&&f.quien==='envia'&&f.pago!=='al_final'&&f.pago!=='pagado'&&String(f.pagapt||'1')===String((f.pts||[]).indexOf(q)+2)}))
      .filter(q=>q.nom||q.tel||q.dir||q.ubi)
      .map((q,i)=>{const c=coordsDe(q.ubi),ya=antes.find(x=>Number(x.n)===i+2&&x.recogido_en&&String(x.direccion||'')===q.dir&&String(x.ubicacion||'')===q.ubi);
        return {n:i+2,nombre:q.nom||null,telefono:q.tel||null,direccion:q.dir||null,referencia:q.ref||null,ubicacion:q.ubi||null,lat:c?c.lat:null,lng:c?c.lng:null,que:q.que||null,a_nombre:q.anom||null,costo_delivery:Number.isFinite(q.cd)?q.cd:null,paga_aqui:q.paga||null,recogido_en:ya?ya.recogido_en:null}});
  }
  /* ---------- Paquete de encomienda: el mismo formulario para el 1, 2, 3… ---------- */
  const PK_MAP={ind:'ind1',rn:'enom',rd:'edni',rt:'etel'};
  function pkObj(f,k){return k===0?f:(f.paqs||[])[k-1]}
  function pkGet(f,k,c){const o=pkObj(f,k);if(!o)return '';return k===0?(o[PK_MAP[c]||c]??''):(o[c]??'')}
  function pkSet(f,k,c,v){const o=pkObj(f,k);if(!o)return;if(k===0)o[PK_MAP[c]||c]=v;else o[c]=v}
  /* delivery por paquete (una guía por paquete): con 2 o más paquetes el costo del servicio es la suma */
  const cdN=v=>{const x=Number(String(v??'').replace(',','.'));return String(v??'').trim()!==''&&Number.isFinite(x)&&x>=0?Math.round(x*100)/100:NaN};
  const cdMulti=f=>f.tipo==='enc'&&f.nuevo&&(f.paqs||[]).length>0;
  const cdxSuma=f=>{const L=(f.cdx||[]).map(x=>cdN(x.v));return L.length&&L.every(Number.isFinite)?Math.round(L.reduce((a,b)=>a+b,0)*100)/100:NaN};
  function cdSuma(f){const L=[f.cd].concat((f.paqs||[]).map(q=>q.cd)).map(cdN);return L.every(Number.isFinite)?Math.round(L.reduce((a,b)=>a+b,0)*100)/100:NaN}
  /* encomienda por agencias: f.agG = paquetes de cada agencia, en orden; los paquetes 2… de una agencia copian su agencia */
  function agSync(f){let k0=0;(f.agG||[]).forEach(nG=>{for(let j=1;j<nG;j++){['ag','agubi','agdir'].forEach(c=>pkSet(f,k0+j,c,pkGet(f,k0,c)))}k0+=nG})}
  function agTotal(f){f.paqs=f.paqs||[];const t=(f.agG||[]).reduce((a,b)=>a+b,0);while(f.paqs.length<t-1)f.paqs.push({ag:'',dest:'',tpago:'',tenv:'',ind:'',agubi:'',igual:'',rn:'',rd:'',rt:''});if(f.paqs.length>t-1)f.paqs.splice(t-1)}
  function nsPaqForm(f,k,cant,op){op=op||{};
    const g=c=>pkGet(f,k,c),o=pkObj(f,k)||{};
    const ag=String(g('ag')||'').trim(),ags=(PE.ags||[]).slice().sort((a,b)=>String(a.nombre).localeCompare(String(b.nombre)));
    const agReg=ags.find(x=>agClave(x.nombre)===agClave(ag));
    if(ag&&!String(g('agubi')||'').trim()){const u=nsAgU(ag);if(u)pkSet(f,k,'agubi',u)}
    const agTxt=o.agOtra||(ag&&!agReg);
    const dsL=agReg?nsDsL(agReg.nombre):[],dest=String(g('dest')||'').trim(),dsReg=dsL.find(x=>agClave(x.destino_final)===agClave(dest));
    const dsTxt=o.dsOtro||!dsL.length||(dest&&!dsReg);
    const selSt='height:56px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;width:100%;background:#fff;color:#1F1A17';
    const inp=(c,ph,at)=>`<input data-in="pe:pk:${k}:${c}" value="${E(g(c)||'')}" placeholder="${E(ph||'')}"${at||''}>`;
    const chips=(c,ops)=>`<div class="opc">${ops.map(x=>`<button type="button" class="${String(g(c)||'')===String(x[0])?'on':''}" data-a="pe:pks:${k}:${c}:${E(x[0])}">${E(x[1])}</button>`).join('')}</div>`;
    const tp0=optsDe('encTipoPago'),tp=tp0.length?tp0:[['pago_en_agencia','Pago en agencia'],['pago_a_destino','Pago a destino']];
    const hd=op.tit?`<button type="button" class="pqh" data-a="pe:abrep:${k}"><span class="bn"><b>${E(op.tit)}</b></span><span class="bx">Cerrar</span></button>`:'';let h=op.tit?'':cant>1?`<span style="font-size:13px;color:#6B5E55">Paquete ${k+1} de ${cant}</span>`:'';
    if(!op.sinAg){h+=`<div class="fld"><label>Agencia</label><select data-in="pe:pkag:${k}" style="${selSt}"><option value="">${ags.length?'Elige una agencia registrada':'No hay agencias registradas'}</option>${ags.map(x=>`<option value="${E(x.nombre)}"${agReg&&!o.agOtra&&x===agReg?' selected':''}>${E(x.nombre)}</option>`).join('')}<option value="__otra"${agTxt?' selected':''}>+ Otra agencia (escribir)</option></select></div>`;
    if(agTxt)h+=`<div class="fld"><label>Nombre de la agencia nueva</label>${inp('ag','Ej. Olva Courier',' autocomplete="off"')}</div>`;
    {const u0=(PE.agU||{})[agClave(ag)];if(ag&&!String(g('agdir')||'').trim()&&u0&&u0.direccion)pkSet(f,k,'agdir',u0.direccion)}
    h+=nsAgUbiFld({ag})+`<div class="fld"><label>Dirección de la agencia</label>${inp('agdir','Ej. Av. Sánchez Cerro 123')}</div><div class="fld"><label>Ubicación de la agencia (Google Maps)</label>${inp('agubi','Pega el enlace de Google Maps')}</div>`+
      `<button type="button" class="b" style="height:44px;margin-top:-4px" data-a="pe:pkmapa:${k}">${coordsDe(g('agubi'))?'Cambiar en el mapa':'Marcar en el mapa'}</button>`;}
    const agEnd=h.length;
    if(dsL.length)h+=`<div class="fld"><label>Destino</label><select data-in="pe:pkds:${k}" style="${selSt}"><option value="">Elige un destino de ${E(agReg.nombre)}</option>${dsL.map(x=>`<option value="${E(x.destino_final)}"${dsReg&&!o.dsOtro&&x===dsReg?' selected':''}>${E(x.destino_final)}</option>`).join('')}<option value="__otro"${dsTxt?' selected':''}>+ Otro destino (escribir)</option></select></div>`;
    if(dsTxt)h+=`<div class="fld"><label>${dsL.length?'Destino nuevo':'Destino'}</label>${inp('dest','Ej. Lima')}</div>`;
    h+=`<div class="fld"><label>Modalidad de pago</label>${chips('tpago',tp)}</div><div class="fld"><label>Tipo de encomienda</label>${chips('tenv',optsDe('encTipoEnvio'))}</div>`+
      `<div class="fld"><label>Indicación para este paquete (opcional)</label>${inp('ind','Ej. entregar a nombre de la empresa')}</div>`+
      (`<div style="height:1px;background:#F1E4DA;margin:4px 0"></div><div class="lbl" style="margin:0">Quien recibe este paquete (opcional)</div><span style="font-size:13px;color:#6B5E55;margin-top:-4px">Si no lo tienes, sigue: estos datos van en el rotulado del paquete.</span>`);
    if(k>0)h+=`<button type="button" class="b" style="height:44px${o.igual?';border-color:#C4410C;background:#FFF4EC;color:#9A330A':''}" data-a="pe:pks:${k}:igual:${o.igual?'':'1'}">${o.igual?'✓ ':''}Lo recibe la misma persona del paquete 1${String(f.enom||'').trim()?' ('+E(String(f.enom).trim())+')':''}</button>`;
    if(k===0||!o.igual)h+=`<div class="fld"><label>Nombre y apellido de quien recibe</label>${inp('rn','')}</div><div class="fld"><label>DNI de quien recibe</label>${inp('rd','',' inputmode="numeric" maxlength="12"')}</div><div class="fld"><label>Número de quien recibe</label>${inp('rt','',' type="tel" inputmode="tel" maxlength="20"')}</div>`;
    if(op.tit&&op.cerrado){const tv=(optsDe('encTipoEnvio').find(x=>String(x[0])===String(g('tenv')))||[])[1],rc=k>0&&o.igual?f.enom:g('rn'),li=(a,b)=>String(b||'').trim()?`<div class="li"><span>${a}</span><b>${E(String(b).trim())}</b></div>`:'';
      return h.slice(0,agEnd)+`<button type="button" class="pqm pqc" data-a="pe:abrep:${k}"><span class="bt2"><span class="bn"><b>Paquete ${op.num}${tv?' · '+E(tv):''}</b></span><span class="bx">Editar</span></span>${li('Destino',g('dest'))}${li('Recibe',rc)}</button>`}
    if(op.tit)return h.slice(0,agEnd)+`<div class="pq">`+hd+h.slice(agEnd)+(op.extra||'')+`</div>`;
    return h;
  }
  /* campos de un paquete adicional (2 o 3) de la encomienda */
  function nsPaqCampos(f,q,i2,cant){
    if(!coordsDe(q.agubi)&&q.ag){const u=nsAgU(q.ag);if(u)q.agubi=u}
    const ch=(k,i2,ops,v)=>`<div class="opc">${ops.map(x=>`<button type="button" class="${String(v)===String(x[0])?'on':''}" data-a="pe:pqs:${i2}:${k}:${E(x[0])}">${E(x[1])}</button>`).join('')}</div>`;
    const inp=(k,i2,v,ph)=>`<input data-in="pe:pq:${i2}:${k}" value="${E(v)}" placeholder="${E(ph)}">`;
    return `<span style="font-size:13px;color:#6B5E55">Paquete ${i2+2} de ${cant}</span>
        <div class="fld"><label>Agencia</label>${inp('ag',i2,q.ag,'Ej. Olva Courier')}</div>${nsAgChips(q.ag,'pe:pqag:'+i2)}${nsAgUbiFld({ag:q.ag})}
        <div class="fld"><label>Ubicación de la agencia (Google Maps)</label>${inp('agubi',i2,q.agubi,'Pega el enlace de Google Maps')}</div>
        <button type="button" class="b" style="height:44px;margin-top:-4px" data-a="pe:pqmapa:${i2}">${coordsDe(q.agubi)?'Cambiar en el mapa':'Marcar en el mapa'}</button><div class="fld"><label>Destino</label>${inp('dest',i2,q.dest,'Ej. Lima')}</div>${nsDsChips(q.ag,q.dest,'pe:pqds:'+i2)}
        <div class="fld"><label>Modalidad de pago</label>${ch('tpago',i2,OPS.encTipoPago,q.tpago)}</div><div class="fld"><label>Tipo de encomienda</label>${ch('tenv',i2,OPS.encTipoEnvio,q.tenv)}</div>
        <div class="fld"><label>Indicación del cliente (opcional)</label>${inp('ind',i2,q.ind,'')}</div>
        <div style="height:1px;background:#F1E4DA;margin:4px 0"></div>
        <div class="lbl" style="margin:0">Quien recibe el paquete ${i2+2}</div>
        <button type="button" class="b${q.igual?' on':''}" style="height:44px${q.igual?';border-color:#C4410C;background:#FFF4EC;color:#9A330A':''}" data-a="pe:pqs:${i2}:igual:${q.igual?'':'1'}">${q.igual?'✓ ':''}Lo recibe la misma persona del paquete 1${String(f.enom||'').trim()?' ('+E(String(f.enom).trim())+')':''}</button>
        ${q.igual?'':`<div class="fld"><label>Nombre y apellido de quien recibe</label>${inp('rn',i2,q.rn,'')}</div><div class="fld"><label>DNI de quien recibe</label>${inp('rd',i2,q.rd,'').replace('<input','<input inputmode="numeric" maxlength="12"')}</div><div class="fld"><label>Número de quien recibe</label>${inp('rt',i2,q.rt,'').replace('<input','<input type="tel" inputmode="tel" maxlength="20"')}</div>`}`;
  }
  /* lo que falta en el paso actual (o '' si se puede seguir) */
  function nsFalta(f){
    const paso=nsPasos(f)[f.paso||0],t=v=>String(v||'').trim();
    /* se avanza con los datos que haya; solo el costo del servicio es necesario */
    if(paso==='Información de pago del servicio'&&f.tipo==='recojo'&&ptMulti(f)&&f.quien==='envia'&&f.pago!=='al_final'&&!(+f.pagapt>=1&&+f.pagapt<=1+f.pts.length))return 'Elige en qué punto de recojo paga el servicio.';
    if(paso==='Información de pago del servicio'&&ptMulti(f)){const pl=f.tipo==='compra'?'lugar':'punto';if(!Number.isFinite(cdN(f.cdp)))return 'Escribe el delivery del '+pl+' 1.';const k=f.pts.findIndex(q=>!Number.isFinite(cdN(q.cd)));if(k>=0)return 'Escribe el delivery del '+pl+' '+(k+2)+'.';f.costo=String(ptSuma(f))}
    if(paso==='Información de pago del servicio'&&cdMulti(f)){const n=1+f.paqs.length;for(let k=0;k<n;k++)if(!Number.isFinite(cdN(pkGet(f,k,'cd'))))return 'Escribe el delivery del paquete '+(k+1)+'.';f.costo=String(cdSuma(f))}
    if(paso==='Información de pago del servicio'&&!(Number(String(f.costo).replace(',','.'))>=0&&t(f.costo)))return 'Escribe el costo del servicio.';
    return '';
  }
  /* agencias y destinos registrados como botones: al tocar se llenan */
  function nsAgChips(v,acc){const L=PE.ags||[];if(!L.length)return '';return `<div class="opc" style="margin-top:-4px">${L.map((a,k)=>`<button type="button" class="${String(v||'').trim().toLowerCase()===String(a.nombre||'').trim().toLowerCase()?'on':''}" data-a="${acc}:${k}">${E(a.nombre)}</button>`).join('')}</div>`}
  function nsDsL(ag){const a=(PE.ags||[]).find(x=>String(x.nombre||'').trim().toLowerCase()===String(ag||'').trim().toLowerCase());return a?(PE.dsts||[]).filter(d=>String(d.agencia_id)===String(a.id)):[]}
  function nsDsChips(ag,v,acc){const L=nsDsL(ag);if(!L.length)return '';return `<div class="opc" style="margin-top:-4px">${L.map((d,k)=>`<button type="button" class="${String(v||'').trim().toLowerCase()===String(d.destino_final||'').trim().toLowerCase()?'on':''}" data-a="${acc}:${k}">${E(d.destino_final)}</button>`).join('')}</div>`}
  function nsUsarCli(f,id){
    const c=((C2.cli&&C2.cli.data)||[]).concat(nsNegs()).find(x=>String(x.id)===String(id));if(!c)return;
    f.cq='';
    /* Compra abierta (en recojo y entrega) o lugar de compra abierto (en compras): se llena ese cajón */
    {const abC=/^([cl])(\d+)$/.exec(String(f.abre||''));
      if(abC){const i=+abC[2],nm=cliN(c),dr=c.direccion||'',ub=cliU(c)||'';
        if(abC[1]==='c'&&f.tipo==='recojo'){const q=(f.cps||[])[i];if(q){q.nom=nm||q.nom;q.dir=dr||q.dir;q.ubi=ub||q.ubi;return}}
        if(abC[1]==='l'&&f.tipo==='compra'){if(i===0){f.lugar=nm||f.lugar;f.ldir=dr||f.ldir;f.lugarUrl=ub||f.lugarUrl;return}
          const q=(f.pts||[])[i-1];if(q){q.nom=nm||q.nom;q.dir=dr||q.dir;q.ubi=ub||q.ubi;return}}}}
    /* recojo: llena el recojo o la entrega que está abierto */
    const abM=/^([re])(\d+)$/.exec(String(f.abre||''));
    if(f.tipo==='recojo'&&abM){const i=+abM[2];
      if(abM[1]==='r'&&i>0){const q=(f.pts||[])[i-1];if(q){Object.assign(q,{nom:cliN(c),tel:cliT(c),dir:c.direccion||q.dir,ubi:cliU(c)||q.ubi});return}}
      else if(abM[1]==='r'){Object.assign(f,{rnom:cliN(c),rtel:cliT(c),rdir:c.direccion||f.rdir,rubi:cliU(c)||f.rubi});return}
      else if(i>0){const q=(f.ents||[])[i-1];if(q){Object.assign(q,{nom:cliN(c),tel:cliT(c),dir:c.direccion||q.dir,ubi:cliU(c)||q.ubi});return}}
      else{Object.assign(f,{enom:cliN(c),etel:cliT(c),edir:c.direccion||f.edir,eubi:cliU(c)||f.eubi});return}
    }
    const pasoA=nsPasos(f)[f.paso||0],mPt=f.tipo==='recojo'&&/^Punto de recojo (\d+)$/.exec(pasoA);
    /* punto de recojo 2, 3…: solo llena ese punto (el cliente del pedido no cambia) */
    if(mPt){const q=(f.pts||[])[+mPt[1]-2];if(q)Object.assign(q,{nom:cliN(c),tel:cliT(c),dir:c.direccion||q.dir,ubi:cliU(c)||q.ubi});return}
    const ladoR=(f.tipo==='recojo'&&f.pide==='recibe')||(f.tipo==='enc'&&pasoA==='Paquete 1');
    /* el cliente del pedido es solo quien manda a recoger */
    if(((f.tipo!=='recojo'&&f.tipo!=='enc')||ladoR===(f.pide==='recibe'))&&!c.esNeg)f.cli=c.id;
    if(f.cli===c.id){f.cliDoc=String(c.documento||c.dni||'').replace(/\D/g,'');f._da=''}
    if(f.tipo==='compra')Object.assign(f,{nom:cliN(c),tel:cliT(c),dir:c.direccion||f.dir,ubi:cliU(c)||f.ubi});
    else if(ladoR&&f.tipo==='enc')Object.assign(f,{enom:cliN(c),etel:cliT(c),edni:c.documento||c.dni||f.edni});
    else if(ladoR)Object.assign(f,{enom:cliN(c),etel:cliT(c),edir:c.direccion||f.edir,eubi:cliU(c)||f.eubi});
    else Object.assign(f,{rnom:cliN(c),rtel:cliT(c),rdir:c.direccion||f.rdir,rubi:cliU(c)||f.rubi},f.tipo==='enc'?{rdni:c.documento||c.dni||f.rdni}:{});
  }
  async function svcCrear(f,win){
    f.msg='';const p=svcPayload(f,{});if(!p)return false;
    

    const costo=Number(p.costo_delivery)||0;
    if(f.tipo==='compra'){p.lugar_compra=String(f.lugar||'').trim()||null;p.detalle_compra=String(f.detalle||'').trim()||null;p.subtotal=0;p.total=costo}
    const pc=Number(String(f.pagacon||'').replace(',','.'));
    if((f.pago==='efectivo'||f.tipo==='recojo'&&f.cped==='si')&&f.tipo!=='enc'&&pc>0){if(f.tipo!=='compra'&&pc<pcTot(f)){f.msg='Con cuánto paga debe ser al menos '+M(pcTot(f))+'.';return false}
      p.observaciones=[p.observaciones,pcMarca(f,pc)].filter(Boolean).join(' | ')}
    if(f.tipo==='enc'){

      const agId=String(f.ag||'').trim()?await nsAgencia(f.ag,f.dest):null;if(agId){p.agencia_id=agId}
      if(coordsDe(f.agubi)||(f.paqs||[]).some(q=>coordsDe(q.agubi)))try{await nsAgRegistrar(f)}catch(_){}
      const ex=[];for(const [i,q] of f.paqs.entries()){const id2=await nsAgencia(q.ag,q.dest);ex.push({n:i+2,q,id2})}
      /* datos ordenados de cada paquete adicional, con quien lo recibe */
      p.paquetes_extra=ex.map(({n,q})=>({numero:n,agencia:String(q.ag||'').trim(),destino:String(q.dest||'').trim(),tipo_pago:q.tpago||null,tipo_envio:q.tenv||null,indicacion:String(q.ind||'').trim()||null,costo_delivery:Number.isFinite(cdN(q.cd))?cdN(q.cd):null,
        recibe_nombre:(q.igual?f.enom:q.rn)?String(q.igual?f.enom:q.rn).trim():null,recibe_telefono:(q.igual?f.etel:q.rt)?String(q.igual?f.etel:q.rt).trim():null,recibe_dni:(q.igual?f.edni:q.rd)?String(q.igual?f.edni:q.rd).trim():null,agencia_ubicacion:String(q.agubi||'').trim()||null,agencia_direccion:String(q.agdir||'').trim()||null}));
      const tpN=v=>(OPS.encTipoPago.find(x=>x[0]===v)||[,v])[1],teN=v=>(OPS.encTipoEnvio.find(x=>x[0]===v)||[,v])[1];
      let extra='';if(String(f.ind1||'').trim())extra+=' | Indicación paquete 1: '+String(f.ind1).replace(/[|]/g,'/').trim();
      ex.forEach(({n,q})=>{if(q.tenv)extra+=' | Tipo paquete '+n+': '+teN(q.tenv);if(String(q.ind||'').trim())extra+=' | Indicación paquete '+n+': '+String(q.ind).replace(/[|]/g,'/').trim()});
      if(ex.length&&Number.isFinite(cdN(f.cd)))extra+=' | Delivery por paquete: '+[f.cd].concat(ex.map(({q})=>q.cd)).map((v,i)=>'Paquete '+(i+1)+' '+M(cdN(v))).join('; ');
      if(ex.length)extra+=' | PAQUETES ADICIONALES: '+ex.map(({n,q})=>`Paquete ${n}: Agencia ${String(q.ag).trim()}; destino ${String(q.dest).trim()}; modalidad ${q.tpago}`).join(' || ');
      if(extra)p.observaciones=(p.observaciones||'')+extra;
      if(f.pago==='efectivo'&&pc>0){if(pc<costo){f.msg='Con cuánto paga debe ser al menos '+M(costo)+'.';return false}p.observaciones=[p.observaciones,'__PIDEMAS_PAGO_EFECTIVO__'+JSON.stringify({monto:r2(pc),vuelto:r2(pc-costo)})].filter(Boolean).join(' | ')}
    }
    const moto=f.moto?(PE.motos||[]).find(m=>String(m.id)===String(f.moto)):null;
    Object.assign(p,{tipo_servicio:TSV[f.sv],cliente_id:f.cli||null,estado:moto?'asignado':'pendiente',motorizado_id:moto?moto.id:null,motorizado_nombre:moto?moto.nombre_completo:null});
    if(moto)p.asignado_en=new Date().toISOString();
    p.pago_modalidad=f.pago==='pagado'?'pagado':String(p.metodo_pago||'');
    p.quien_paga=f.tipo==='compra'?(f.para==='otra'&&f.quien==='recibe'?'recibe':'cliente'):f.tipo==='enc'?(f.quien==='recibe'?'recibe':'envia'):(f.pago==='pagado'?null:f.quien);
    if(f.grupo)p.grupo_servicio=f.grupo;
    let r=await conTiempo(D().from('pedidos').insert(p).select('id').single());
    if(r.error&&/column|schema cache|PGRST204|42703/i.test(String(r.error.message)+String(r.error.code))){SVC_OPC.concat(['grupo_servicio','paquetes_extra','motorizado_nombre','asignado_en','lugar_compra','detalle_compra','pago_modalidad','compra_fotos']).forEach(k=>delete p[k]);r=await conTiempo(D().from('pedidos').insert(p).select('id').single())}
    if(r.error)throw r.error;const id=r.data.id;
    if(moto){
      if(moto.usuario_id){const t=f.tipo==='compra'?'Nueva compra asignada':f.tipo==='enc'?'Nueva encomienda asignada':'Nuevo servicio de recojo y entrega';D().from('notificaciones').insert({usuario_id:moto.usuario_id,pedido_id:id,tipo:'pedido_asignado',titulo:t,mensaje:'Tienes '+(f.tipo==='compra'?'una nueva compra asignada.':f.tipo==='enc'?'una nueva encomienda asignada.':'un nuevo servicio de recojo y entrega asignado.'),leida:false}).then(()=>{},()=>{})}
      const w=telW(moto.telefono);
      if(w&&win){win.location.href='https://wa.me/'+w+'?text='+encodeURIComponent(['*pidemas.pe*','¡Hola, '+String(moto.nombre_completo||'motorizado').trim()+'!','Tienes '+(f.tipo==='compra'?'una nueva compra':f.tipo==='enc'?'una nueva encomienda':'un nuevo servicio de recojo y entrega')+' asignado.','Pedido: '+ref(id),'Entra al panel para revisarlo:','https://pidemas.pe/motorizado/'].join('\n'))}
      else if(win)win.close();
    }else if(win)win.close();
    nsGuardarClientes(f).catch(()=>{});
    try{await window.loadOrders()}catch(_){}
    return id;
  }
  /* agencia y destino: si no están registrados, se registran (como antes) */
  async function nsAgencia(nom,dest){
    nom=String(nom||'').trim();dest=String(dest||'').trim();if(!nom)return null;
    let a=(PE.ags||[]).find(x=>agClave(x.nombre)===agClave(nom));
    /* una sola agencia por nombre: si ya existe (aunque esté desactivada) se usa esa */
    if(!a){const t=await D().from('agencias').select('id,nombre,activo');a=((t&&t.data)||[]).find(x=>agClave(x.nombre)===agClave(nom))||null;
      if(a&&a.activo===false){await D().from('agencias').update({activo:true}).eq('id',a.id);a.activo=true}
      if(!a){const r=await D().from('agencias').insert({nombre:nom,activo:true}).select('id,nombre,activo').maybeSingle();
        if(r.data)a=r.data;else{const t2=await D().from('agencias').select('id,nombre,activo');a=((t2&&t2.data)||[]).find(x=>agClave(x.nombre)===agClave(nom))||null}}
      if(!a)return null;if(!(PE.ags||[]).some(x=>x.id===a.id))(PE.ags=PE.ags||[]).push(a)}
    if(dest){try{const d=await D().from('agencia_destinos').select('id,destino_final').eq('agencia_id',a.id);if(!d.error&&!(d.data||[]).some(x=>agClave(x.destino_final)===agClave(dest)))await D().from('agencia_destinos').insert({agencia_id:a.id,destino_final:dest,activo:true})}catch(_){}}
    return a.id;
  }
  /* ubicación guardada de cada agencia (la misma que se marca en Más › Agencias) */
  function nsAgU(nom){const u=(PE.agU||{})[agClave(nom)];return u&&Number.isFinite(+u.lat)&&Number.isFinite(+u.lng)?'https://maps.google.com/?q='+Number(u.lat).toFixed(6)+','+Number(u.lng).toFixed(6):''}
  function nsAgUbiFld(f){
    if(PE.agU===undefined){PE.agU=null;agUbis().then(u=>{PE.agU=u||{};const F=PE.f;if(F&&F.tipo==='enc'&&!coordsDe(F.agubi)){const x=nsAgU(F.ag);if(x)F.agubi=x}key='';pintar()}).catch(()=>{PE.agU={}})}
    const nom=String(f.ag||'').trim();if(!nom)return '';const reg=(PE.ags||[]).some(x=>agClave(x.nombre)===agClave(nom)),u=nsAgU(nom);
    return `<span style="font-size:13px;color:#6B5E55;margin-top:-4px;line-height:1.45">${reg?(u?'Agencia registrada · su ubicación ya está guardada.':'Agencia registrada sin ubicación: márcala y se guarda para la próxima vez.'):'Agencia nueva: se registra en Agencias al guardar el pedido, con su ubicación.'}</span>`}
  /* registra agencia(s) y destino(s) nuevos y guarda la ubicación de la agencia */
  async function nsAgRegistrar(f){
    const id=await nsAgencia(f.ag,f.dest);
    for(const q of (f.paqs||[]))try{await nsAgencia(q.ag,q.dest)}catch(_){}
    /* ubicación de la agencia de cada paquete (paquete 1 y adicionales) */
    for(const [nom0,ubi,dir0] of [[f.ag,f.agubi,f.agdir]].concat((f.paqs||[]).map(q=>[q.ag,q.agubi,q.agdir]))){const dirA=String(dir0||'').trim();
      const ca=coordsDe(ubi),nom=String(nom0||'').trim();if(!ca||!nom)continue;
      const u=(PE.agU||{})[agClave(nom)];
      if(!u||Math.abs(+u.lat-ca.lat)>1e-5||Math.abs(+u.lng-ca.lng)>1e-5||(dirA&&dirA!==String(u.direccion||''))){const ag=(PE.ags||[]).find(x=>agClave(x.nombre)===agClave(nom));
        try{PE.agU=await agGuardarUbi(nom,ag?ag.id:null,{lat:ca.lat,lng:ca.lng,direccion:dirA||(u&&u.direccion)||''})}catch(_){}}}
    return id;
  }
  /* quien envía y quien recibe quedan en Clientes (si su número aún no está) */
  async function nsGuardarClientes(f){
    const ps=f.tipo==='compra'?[[f.nom,f.tel,f.dir,f.ubi,f.doc]]:[[f.rnom,f.rtel,f.rdir,f.rubi,f.rdni],[f.enom,f.etel,f.tipo==='recojo'?f.edir:'',f.tipo==='recojo'?f.eubi:'',f.edni]];
    const L2=(C2.cli&&C2.cli.data)||[];let n=0;
    for(const [nom,tel,dir,ubi,doc] of ps){const t=dig(tel).slice(-9);if(!String(nom||'').trim()||t.length<9)continue;
      const b={nombre_completo:String(nom).trim().replace(/\s+/g,' '),telefono:t,direccion:String(dir||'').trim()||null,referencia:String(ubi||'').trim()||null,activo:true};const co=coordsDe(ubi);if(co){b.latitud=co.lat;b.longitud=co.lng}
      /* un cliente por nombre: si ya existe, solo se actualizan sus datos (teléfono, dirección, ubicación) */
      const ya=L2.find(c=>agClave(cliN(c))===agClave(b.nombre_completo));
      if(ya){const u={};if(t!==dig(cliT(ya)).slice(-9))u.telefono=t;if(b.direccion&&b.direccion!==ya.direccion)u.direccion=b.direccion;if(b.referencia&&b.referencia!==ya.referencia)u.referencia=b.referencia;if(co){u.latitud=co.lat;u.longitud=co.lng}if(doc&&String(doc).trim()!==String(ya.documento||''))u.documento=String(doc).trim();
        if(Object.keys(u).length){let q=await D().from('clientes').update(u).eq('id',ya.id);if(q.error&&u.documento){delete u.documento;q=await D().from('clientes').update(u).eq('id',ya.id)}if(!q.error)n++}continue}
      let q=await D().from('clientes').insert(Object.assign({},b,doc?{documento:String(doc).trim()}:{}));if(q.error&&doc)q=await D().from('clientes').insert(b);if(!q.error)n++}
    if(n)datosCli(true);
  }

  const n2=v=>{const x=Number(String(v??'').replace(',','.'));return Number.isFinite(x)?x:0};
  async function pedidoEditar(id,completo){
    const o=L().find(x=>String(x.id)===String(id));if(!o)return;
    {/* compra, recojo y encomienda se editan con el mismo formulario de crear */const t=String(o.tipo_servicio||'').toLowerCase(),wt=t==='compra'?'compra':/recojo/.test(t)?'recojo':/encomienda/.test(t)?'encomienda':'';
     if(wt&&!completo&&!o.negocio_id){abrirWebSvc(wt,null,o.id);return}}
    try{if(window.PdPasos&&PdPasos.isOpen())PdPasos.close()}catch(_){}
    try{if(paginaVieja())cerrarVieja()}catch(_){}
    const sv=svc(o);
    if(sv){PE.f=svcDatos(o,sv);if(!(Number(o.costo_delivery)>0)&&!/entregad|cancelad|rechazad/.test(String(o.estado||'')))PE.f.autoCosto=true;if(!sub)try{history.pushState({pdApp:1},'')}catch(_){}sub='pedidoform';key='';pintar();return}
    PE.f={id:o.id,sv,nombre:o.nombre_cliente||'',tel:o.telefono_cliente||'',dir:o.direccion_entrega||'',ref:o.referencia_entrega||'',
      rnom:o.nombre_remitente||'',rtel:o.telefono_remitente||'',rdir:o.direccion_recojo||'',
      sub:o.subtotal!=null?String(Number(o.subtotal).toFixed(2)):'',del:o.costo_delivery!=null?String(Number(o.costo_delivery).toFixed(2)):'',
      extra:Math.round((n2(o.total)-n2(o.subtotal)-n2(o.costo_delivery))*100)/100,
      metodo:String(o.metodo_pago||'efectivo').toLowerCase(),obs:o.observaciones||'',items:null,quitar:[],msg:''};
    if(!sub)try{history.pushState({pdApp:1},'')}catch(_){}
    sub='pedidoform';key='';pintar();
    try{const r=await D().from('detalle_pedidos').select('*').eq('pedido_id',o.id);if(PE.f&&String(PE.f.id)===String(o.id)){PE.f.items=(r.data||[]).map(d=>({id:d.id,n:d.nombre_producto||'Producto',q:String(d.cantidad||1),p:String(Number(d.precio_unitario??(n2(d.subtotal)/(Number(d.cantidad)||1))).toFixed(2))}));key='';pintar()}}catch(_){if(PE.f)PE.f.items=[]}
  }
  window.pdAdmEditarPedido=pedidoEditar;
  window.editOrder=id=>pedidoEditar(id);
  window.pdAbrirPedidoAdmin=id=>{try{if(paginaVieja())cerrarVieja()}catch(_){}{const o=L().find(x=>String(x.id)===String(id));if(esRapido(o))return abrirRapido(o)}if(typeof window.pdAbrirPasosAdmin==='function')return window.pdAbrirPasosAdmin(id)};
  const peSub=f=>f.items&&f.items.length?Math.round(f.items.reduce((a,x)=>a+n2(x.q)*n2(x.p),0)*100)/100:n2(f.sub);
  const peTot=f=>Math.round((peSub(f)+n2(f.del)+(f.extra||0))*100)/100;
  function pedidoForm(){
    const f=(()=>{const G=gForms();return G.length>1&&G.includes(PE.f)?G[0]:PE.f})();if(!f)return {head:top3('Pedidos','Editar pedido'),body:''};
    /* armar pedido a mano: por pasos (Paso 1 de N · Siguiente / Atrás), como antes */
    if(f.nuevo)return combUI(f,nsVista(f));
    if(f.tipo){try{tarAuto(f)}catch(_){}}
    if(f.tipo)return {head:top3(f.sv+' · '+ref(f.id),'Editar pedido'),body:svcEditVista(f),foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="pe:guardar">Guardar cambios</button>`};
    const fl=(id,l,k,ph,o)=>`<div class="fld"><label for="${id}">${l}</label><input id="${id}" value="${E(f[k])}" data-in="pe:${k}"${ph?` placeholder="${E(ph)}"`:''}${o||''}></div>`;
    let h=`<div class="cd" style="flex-direction:row;align-items:center;gap:10px"><span style="font-size:14px;color:#6B5E55">Corrige lo que se envió mal. Si ya hay un motorizado asignado, le avisamos del cambio.</span></div>`;
    if(f.sv)h+=`<div class="cd"><div class="lbl">Quien envía / recojo</div>${fl('peRn','Nombre de quien envía','rnom','')}${fl('peRt','Número de quien envía','rtel','',' type="tel" inputmode="numeric" maxlength="15"')}${fl('peRd','Dirección de recojo','rdir','')}</div>`;
    h+=`<div class="cd"><div class="lbl">${f.sv==='Recojo y entrega'?'Quien recibe / entrega':'Cliente y entrega'}</div>${fl('peN',f.sv==='Recojo y entrega'?'Nombre de quien recibe':f.sv==='Compra'?'Nombre de quien pide la compra':'Nombre del cliente','nombre','')}${fl('peT',f.sv==='Recojo y entrega'?'Número de quien recibe':f.sv==='Compra'?'Número de quien pide la compra':'Número del cliente','tel','',' type="tel" inputmode="numeric" maxlength="15"')}${fl('peD','Dirección de entrega','dir','')}${fl('peR','Referencia','ref','Ej. puerta azul')}</div>`;
    if(f.items===null)h+=`<div class="load">Cargando productos…</div>`;
    else if(f.items.length)h+=`<div class="cd"><div class="lbl">Productos</div>${f.items.map((x,i)=>`<div style="display:flex;flex-direction:column;gap:6px;padding:8px 0;border-bottom:1px solid #F1E4DA"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:15px;overflow-wrap:anywhere">${E(x.n)}</b><button type="button" class="ib" style="width:36px;height:36px;color:#B42318" data-a="pe:quitar:${i}" aria-label="Quitar ${E(x.n)}">${IC.trash}</button></div><div class="two"><div class="fld"><label for="peQ${i}">Cantidad</label><input id="peQ${i}" inputmode="numeric" value="${E(x.q)}" data-in="peq:${i}"></div><div class="fld"><label for="peP${i}">Precio c/u (S/)</label><input id="peP${i}" inputmode="decimal" value="${E(x.p)}" data-in="pep:${i}"></div></div></div>`).join('')}</div>`;
    h+=`<div class="cd"><div class="lbl">Montos</div>${f.items&&f.items.length?'':fl('peS',f.sv==='Compra'?'Gasto de la compra (S/)':'Productos (S/)','sub','0.00',' inputmode="decimal"')}${fl('peL','Delivery / servicio (S/)','del','0.00',' inputmode="decimal"')}
      <div class="li"><span>Productos</span><b id="peSu">${M(peSub(f))}</b></div>${f.extra?`<div class="li"><span>${f.extra>0?'Otros cargos (bolsa, etc.)':'Descuento'}</span><b>${M(f.extra)}</b></div>`:''}<div class="li" style="font-size:17px"><span>Total</span><b id="peTo">${M(peTot(f))}</b></div></div>`;
    h+=`<div class="cd"><div class="lbl">Pago</div><div class="seg" style="grid-template-columns:1fr 1fr">${[['efectivo','Efectivo'],['yape','Yape']].map(x=>`<button type="button" class="${f.metodo===x[0]?'on':''}" data-a="pe:met:${x[0]}">${x[1]}</button>`).join('')}</div></div>`;
    h+=`<div class="cd">${fl('peO','Observaciones','obs','')}</div>`;
    if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
    return {head:top3('Pedido '+ref(f.id),'Editar pedido'),body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="pe:guardar">Guardar cambios · ${M(peTot(f))}</button>`};
  }
  function peVivo(){const f=PE.f;if(!f)return;const vu=root.getElementById('peVu');if(vu&&f.tipo)vu.innerHTML=vueltoTxt(f);const a=root.getElementById('peSu'),b=root.getElementById('peTo'),g=root.querySelector('[data-a="pe:guardar"]');if(a)a.textContent=M(peSub(f));if(b)b.textContent=M(peTot(f));if(g)g.textContent='Guardar cambios · '+M(peTot(f))}
  async function pedidoGuardar(){
    const f=PE.f;f.msg='';const o=L().find(x=>String(x.id)===String(f.id));if(!o){f.msg='No se encontró el pedido.';return}
    if(f.tipo){
      try{if(!(await conTiempo(svcGuardar(f,o))))return;try{if(typeof notifyMotoOrderChange==='function')notifyMotoOrderChange(o,'Pedido actualizado por Pidemás',`El pedido ${ref(o.id)} fue corregido. Revisa los datos antes de seguir.`).catch(()=>{})}catch(_){}
        try{window.loadOrders().catch(()=>{})}catch(_){}(window.pdExito||window.pdAviso||alert)('Pedido actualizado');PE.f=null;volverSub()}catch(err){f.msg='No se pudo guardar: '+(err?.message||err)}return}
    if(f.items&&f.items.some(x=>!(n2(x.q)>0)||n2(x.p)<0)){f.msg='Revisa las cantidades y precios.';return}
    const subT=peSub(f),del=n2(f.del),tot=peTot(f);if(tot<0){f.msg='El total no puede ser negativo.';return}
    const patch={nombre_cliente:f.nombre.trim(),telefono_cliente:f.tel.trim(),direccion_entrega:f.dir.trim(),referencia_entrega:f.ref.trim(),subtotal:subT,costo_delivery:del,total:tot,metodo_pago:f.metodo,observaciones:f.obs.trim()};
    if(f.sv){patch.nombre_remitente=f.rnom.trim();patch.telefono_remitente=f.rtel.trim();patch.direccion_recojo=f.rdir.trim()}
    try{
      if(f.items){for(const x of f.items){const q=Math.round(n2(x.q)),p=Math.round(n2(x.p)*100)/100;const r=await D().from('detalle_pedidos').update({cantidad:q,precio_unitario:p,subtotal:Math.round(q*p*100)/100}).eq('id',x.id);if(r.error)throw r.error}
        for(const id of f.quitar){const r=await D().from('detalle_pedidos').delete().eq('id',id);if(r.error)throw r.error}}
      const r=await conTiempo(D().from('pedidos').update(patch).eq('id',o.id).select('id').maybeSingle());if(r.error)throw r.error;if(!r.data)throw new Error('Supabase no guardó el cambio. Revisa los permisos.');
      try{if(typeof notifyMotoOrderChange==='function')notifyMotoOrderChange(o,'Pedido actualizado por Pidemás',`El pedido ${ref(o.id)} fue corregido. Revisa los datos antes de seguir.`).catch(()=>{})}catch(_){}
      {const metAntes=o.metodo_pago,antes=Object.assign({},o);Object.assign(o,patch);await cajaPorCambioPago(o,metAntes,patch.metodo_pago);await cajaPorCambioMonto(o,antes,metAntes)}try{window.loadOrders().catch(()=>{})}catch(_){}
      (window.pdExito||window.pdAviso||alert)('Pedido actualizado');PE.f=null;volverSub();
    }catch(err){f.msg='No se pudo guardar: '+(err?.message||err)}
  }

  /* =============== SECCIONES DEL MENÚ REHECHAS (registro) =============== */
  /* Cada sección: titulo, grupo y una función que devuelve {body,foot}. Las que no están aquí abren la página de siempre. */
  const SEC={};let secK=null;const SF={};
  const r2=n=>Math.round((Number(n)||0)*100)/100;
  const fch=v=>{try{return new Date(v).toLocaleDateString('es-PE',{timeZone:'America/Lima',day:'2-digit',month:'short'}).replace('.','')}catch(e){return ''}};
  const telW=t=>{const d=dig(t);return d?(d.startsWith('51')?d:d.length===9?'51'+d:d):''};
  const conf=t=>pregunta(t);
  const ok=t=>(window.pdExito||window.pdAviso||alert)(t);
  const mal=t=>(window.pdAviso||alert)(t);
  async function baseCtl(){const [m,n]=await Promise.all([D().from('motorizados').select('id,nombre_completo,telefono,activo,usuario_id').order('nombre_completo'),D().from('negocios').select('id,nombre,telefono')]);return {motos:m.data||[],negs:n.data||[]}}
  const mN=(b,id)=>(b.motos.find(m=>String(m.id)===String(id))||{}).nombre_completo||'Motorizado';
  const fila=(t,s,der)=>`<div class="mv"><span class="tx"><b>${t}</b><span>${s}</span></span>${der||''}</div>`;
  const vacio=t=>`<div class="vac">${E(t)}</div>`;
  const cargando=c=>c.err?`<div class="err">${E(c.err)}</div>`:'<div class="load">Cargando…</div>';
  function abrirSec(k){secK=k;SF[k]=SF[k]||{};if(C2['s:'+k])C2['s:'+k].t=0;sub='sec';key='';try{history.pushState({pdApp:1},'')}catch(_){}pintar()}
  function secVista(){const S=SEC[secK];if(!S)return {head:top3('Pidemás','Sección'),body:''};const v=S.v();return {head:v.head||top3(S.g,S.t,S.rf?`<button type="button" class="ib" data-a="sec:rf" aria-label="Actualizar">${IC.refresh}</button>`:''),body:v.body,foot:v.foot}}
  const datos=(k,fn)=>cargar('s:'+k,fn);
  const recargar=k=>{if(C2['s:'+k])C2['s:'+k].t=0;cargar('s:'+k,SEC[k].load,true)};

  /* --- Yape por confirmar --- */
  SEC['yape por confirmar']={g:'Control de caja y sueldos',t:'Cobros pendientes y Yape',rf:1,
    load:async()=>{const b=await baseCtl();const {data,error}=await D().from('cobros').select('id,pedido_id,motorizado_id,monto,confirmado_en,yape_recibido_en').eq('metodo_pago','yape').eq('confirmado',true).is('yape_recibido_en',null).gte('confirmado_en',new Date(Date.now()-45*864e5).toISOString()).order('confirmado_en',{ascending:false}).limit(300);if(error)throw error;
      const ids=[...new Set((data||[]).map(c=>c.pedido_id).filter(Boolean))];const peds={};if(ids.length){const r=await D().from('pedidos').select('id,nombre_cliente,telefono_cliente,total,estado,pago_acordado').in('id',ids);(r.data||[]).forEach(p=>peds[p.id]=p)}
      /* encomiendas entregadas con algo pendiente: lo que Pidemás pagó en las agencias y/o el delivery que se paga al final */
      let EN=[];try{const r=await D().from('pedidos').select('id,nombre_cliente,nombre_remitente,telefono_cliente,telefono_remitente,total,estado,observaciones,pago_servicio_momento,pago_confirmado,agencias_proceso,monto_pagado_agencia,pago_agencia_cobrado_en,entregado_en,creado_en').ilike('tipo_servicio','%encomienda%').eq('estado','entregado').is('pago_agencia_cobrado_en',null).gte('creado_en',new Date(Date.now()-45*864e5).toISOString()).order('creado_en',{ascending:false}).limit(200);
        EN=(r.data||[]).map(p=>{const ap=Array.isArray(p.agencias_proceso)?p.agencias_proceso:[];const ag=Math.round((ap.reduce((a,y)=>a+(y&&y.pago_en?Number(y.pago_monto)||0:0),0)||Number(p.monto_pagado_agencia)||0)*100)/100;
          const delPag=/servicio marcado como pagado/i.test(String(p.observaciones||''))||String(p.pago_servicio_momento||'').toLowerCase()==='pagado'||p.pago_confirmado===true;const del=delPag?0:Number(p.total)||0;
          return Object.assign({},p,{ag,del,pend:Math.round((ag+del)*100)/100,ags:ap.filter(y=>y&&y.pago_en&&Number(y.pago_monto)>0)})}).filter(p=>p.pend>0.004)}catch(_){}
      /* recojos y compras que el cliente paga al final a Pidemás */
      try{const r2=await D().from('pedidos').select('id,tipo_servicio,nombre_cliente,nombre_remitente,telefono_cliente,telefono_remitente,total,subtotal,costo_delivery,compras_total,estado,entregado_en,creado_en,pago_confirmado').eq('pago_servicio_momento','al_final').eq('estado','entregado').eq('pago_confirmado',false).not('tipo_servicio','ilike','%encomienda%').gte('creado_en',new Date(Date.now()-45*864e5).toISOString()).order('creado_en',{ascending:false}).limit(200);
        (r2.data||[]).forEach(p=>{const cr=/compra/i.test(p.tipo_servicio)?0:Math.max(0,Number(p.compras_total)||0),t=Math.round(((Number(p.total)||0)+cr)*100)/100;if(t>0)EN.push(Object.assign({},p,{svc:/compra/i.test(p.tipo_servicio)?'compra':'recojo',ag:0,cr,del:Math.round((t-cr)*100)/100,pend:t,ags:[]}))})}catch(_){}
      return {b,peds,EN,L:(data||[]).filter(c=>{const p=peds[c.pedido_id];/* el Yape al QR del negocio no llega a Pidemás: lo confirma el negocio */return !p||(!['cancelado','rechazado'].includes(est(p))&&p.pago_acordado!=='yape_negocio')})}},
    v(){const c=datos('yape por confirmar',this.load);if(!c.data)return {body:cargando(c)};const {b,peds,L}=c.data,EN=c.data.EN||[];const tot=L.reduce((s,x)=>s+(Number(x.monto)||0),0)+EN.reduce((s,x)=>s+x.pend,0);
      let h=`<div class="amt"><div class="k">Por confirmar o cobrar</div><div class="n">${M(tot)}</div><div class="pill">${L.length+EN.length} cobro${L.length+EN.length===1?'':'s'}</div></div>`;
      if(EN.length){h+=`<div class="lbl" style="margin-top:4px">Cobros pendientes · pagan al final a Pidemás</div>`+U.note('Servicios que el cliente paga después: lo pagado en agencias, la compra y el servicio. Envía el cobro por WhatsApp y marca «Recibido» cuando llegue el pago.')+
        `<div class="cd">${EN.map(p=>{const n=p.nombre_cliente||p.nombre_remitente||'',w=telW(p.telefono_cliente||p.telefono_remitente),y=(typeof yapeCfg==='function'?yapeCfg():null)||{numero:'986233533',titular:'Grupo Pidemás EIRL'};
          const det=p.svc==='compra'?['• Compra: '+M(p.subtotal),'• Servicio Pidemás: '+M(p.costo_delivery)]:p.svc==='recojo'?(p.cr>0?['• Compras: '+M(p.cr)]:[]).concat(['• Servicio de recojo y entrega: '+M(p.del)]):[...p.ags.map(a=>'• Envío en '+a.agencia+': '+M(a.pago_monto)),...(p.ags.length||!(p.ag>0)?[]:['• Envío pagado en agencia: '+M(p.ag)]),...(p.del>0?['• Delivery Pidemás: '+M(p.del)]:[])];
          const msg=['Hola'+(n?' '+String(n).trim().split(/\s+/)[0]:'')+' 👋','Te escribimos de *Pidemás* por tu '+(p.svc==='compra'?'compra':p.svc==='recojo'?'servicio de recojo y entrega':'encomienda')+' *'+ref(p.id)+'*.','','Tienes pendiente de pago:',...det,'*Total a pagar: '+M(p.pend)+'*','','Puedes pagar por Yape a Pidemás:','📱 '+y.numero+(y.titular?' · '+y.titular:''),'','Cuando pagues, envíanos la captura del Yape por aquí. ¡Gracias!'].join('\n');
          return fila(M(p.pend)+' · '+E(n||'Cliente'),E(ref(p.id))+' · '+E(det.map(x=>x.replace(/^• /,'')).join(' · '))+' · '+E(fch(p.entregado_en||p.creado_en))+(()=>{const d=Math.floor((Date.now()-new Date(p.entregado_en||p.creado_en).getTime())/864e5);return d>=1?' · <b style="color:'+(d>=3?'#B42318':'#9A330A')+'">debe hace '+d+' día'+(d===1?'':'s')+'</b>':''})(),`<span style="display:flex;gap:6px;flex:0 0 auto">${w?`<a class="b g" style="height:40px;width:44px;padding:0" target="_blank" rel="noopener" aria-label="Enviar cobro por WhatsApp" title="Enviar cobro por WhatsApp" href="https://wa.me/${w}?text=${encodeURIComponent(msg)}">${U.I.wa}</a>`:''}<button type="button" class="b" style="height:40px;padding:0 12px;color:#0F5E2E;border-color:#CFEBDA" data-sa="eok:${E(p.id)}">${IC.check}Recibido</button></span>`)}).join('')}</div>`;
        if(L.length)h+=`<div class="lbl" style="margin-top:8px">Cobros del motorizado</div>`}
      h+=U.note('Cobros que el motorizado marcó como pagados por Yape. Confirma cuando el dinero haya llegado al QR de Pidemás.');
      h+=L.length?`<div class="cd">${L.map(x=>{const p=peds[x.pedido_id]||{};const w=telW(p.telefono_cliente);const msg=['Hola'+(p.nombre_cliente?' '+String(p.nombre_cliente).trim().split(/\s+/)[0]:'')+' 👋','Te escribimos de *pidemas.pe*.','Tu pedido *'+ref(x.pedido_id)+'* del '+fch(x.confirmado_en)+' figura como pagado por *Yape* por *'+M(x.monto)+'*.','¿Nos confirmas el pago enviándonos la captura del Yape? ¡Gracias!'].join('\n');
        return fila(M(x.monto)+' · '+E(p.nombre_cliente||'Cliente'),E(ref(x.pedido_id))+' · '+E(mN(b,x.motorizado_id))+' · '+E(fch(x.confirmado_en)),`<span style="display:flex;gap:6px;flex:0 0 auto">${w?`<a class="b g" style="height:40px;width:44px;padding:0" target="_blank" rel="noopener" aria-label="Pedir confirmación por WhatsApp" title="Pedir confirmación por WhatsApp" href="https://wa.me/${w}?text=${encodeURIComponent(msg)}">${U.I.wa}</a>`:''}<button type="button" class="b" style="height:40px;padding:0 12px;color:#0F5E2E;border-color:#CFEBDA" data-sa="yok:${E(x.id)}">${IC.check}Recibido</button></span>`)}).join('')}</div>`:(EN.length?'':vacio('No hay Yapes pendientes de confirmar.'));
      return {body:h,foot:L.length>1?`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="yall">Marcar todos como recibidos</button>`:''}},
    async a(x){const c=C2['s:yape por confirmar'];
      if(String(x).startsWith('eok:')){const id=x.slice(4),p=(c.data.EN||[]).find(y=>String(y.id)===id);if(!p)return;
        const op=await pedirL('¿El cliente ya te pagó '+M(p.pend)+'? '+(p.svc==='compra'?'Compra ':p.svc==='recojo'?'Recojo y entrega ':'Encomienda ')+ref(p.id)+'\nEscribe el n.° de operación del Yape (o «efectivo» si te pagó en mano):','');if(op===null)return;if(String(op).trim().length<3){mal('Escribe el n.° de operación del Yape para confirmar.');return}
        const up=p.svc?Object.assign({pago_confirmado:true,monto_recibido:p.pend},p.cr>0?{compras_cobro_en:new Date().toISOString(),compras_cobro_metodo:'yape'}:{}):{pago_agencia_cobrado_en:new Date().toISOString()};if(!p.svc&&p.del>0)up.pago_confirmado=true;
        up.yape_operacion=String(op).trim().slice(0,40);const q=await D().from('pedidos').update(up).eq('id',id);if(q.error){mal('No se pudo guardar: '+q.error.message);return}
        ok('Cobro confirmado');recargar('yape por confirmar');return}
      const ids=x==='yall'?c.data.L.map(y=>y.id):[x.split(':')[1]];if(x==='yall'&&!(await conf('¿Marcar '+ids.length+' Yapes como recibidos?\nRevisa antes que cada uno esté en tu historial de Yape.')))return;
      let op='';if(x!=='yall'){op=await pedirL('Escribe el n.° de operación del Yape que te llegó:','');if(op===null)return;if(String(op).trim().length<3){mal('Escribe el n.° de operación del Yape para confirmar.');return}}
      const u=(await D().auth.getUser()).data.user;const q=await D().from('cobros').update(Object.assign({yape_recibido_en:new Date().toISOString(),yape_recibido_por:u&&u.id},op?{observacion:'Yape op. '+String(op).trim().slice(0,40)}:{})).in('id',ids);if(q.error){mal('No se pudo guardar: '+q.error.message);return}
      ok(ids.length===1?'Yape confirmado':'Yapes confirmados');recargar('yape por confirmar');try{window.pdCtl&&pdCtl.contar()}catch(_){}}};

  /* --- Por cobrar a negocios --- */
  SEC['por cobrar a negocios']={g:'Control de caja y sueldos',t:'Por cobrar a negocios',rf:1,
    load:async()=>{const b=await baseCtl();const {data,error}=await D().from('pedidos').select('id,negocio_id,costo_delivery,nombre_cliente,entregado_en,creado_en,pago_acordado,metodo_pago,delivery_captura_url,delivery_captura_en,delivery_pago_negocio,delivery_efectivo_recibido_en').in('pago_acordado',['pagado','yape_negocio']).eq('estado','entregado').is('delivery_negocio_cobrado_en',null).order('creado_en',{ascending:true}).limit(1000);if(error)throw error;
      /* Yape del negocio que terminó en efectivo al motorizado: el negocio no recibió nada, no debe el delivery */
      /* Efectivo que el motorizado ya cobró al negocio al recoger: ya está en su caja, no se vuelve a cobrar */
      return {b,P:(data||[]).filter(p=>!(p.pago_acordado==='yape_negocio'&&String(p.metodo_pago||'').toLowerCase()==='efectivo')&&!p.delivery_efectivo_recibido_en)}},
    v(){const c=datos('por cobrar a negocios',this.load);if(!c.data)return {body:cargando(c)};const {b,P}=c.data,f=SF['por cobrar a negocios'];f.off=f.off||{};f.quien=f.quien||{};
      const g=new Map();P.forEach(p=>{const k=String(p.negocio_id||'');if(!g.has(k))g.set(k,[]);g.get(k).push(p)});const tot=P.reduce((s,p)=>s+(Number(p.costo_delivery)||0),0);
      let h=`<div class="amt"><div class="k">Total por cobrar</div><div class="n">${M(tot)}</div><div class="pill">${g.size} negocio${g.size===1?'':'s'}</div></div>`+U.note('Pedidos donde el cliente pagó todo al negocio: el negocio le debe el delivery a Pidemás.');
      if(!g.size)return {body:h+vacio('Ningún negocio te debe delivery.')};
      h+=[...g.entries()].map(([nid,L])=>{const n=b.negs.find(x=>String(x.id)===nid)||{};const t=L.reduce((s,p)=>s+(Number(p.costo_delivery)||0),0);
        /* Se le puede recordar todo lo pendiente; en «Cliente pagó todo, yo pago» además revisa que su Yape no haya llegado ya */
        const LR=L,tR=LR.reduce((s,p)=>s+(Number(p.costo_delivery)||0),0);
        const msg=['Hola, '+(n.nombre||'')+' 👋','Te escribimos de *pidemas.pe*.','Tienes pendiente el pago del delivery de '+LR.length+' pedido'+(LR.length===1?'':'s')+':',...LR.map(p=>'• '+ref(p.id)+' · '+fch(p.entregado_en||p.creado_en)+' · '+M(p.costo_delivery)),'','*Total: '+M(tR)+'*','¿Nos confirmas cuándo lo cancelas? ¡Gracias!'].join('\n');const w=LR.length?telW(n.telefono):'';
        const q=f.quien[nid]||'admin';
        return `<div class="cd"><div class="row"><div style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:17px">${E(n.nombre||'Negocio')}</b><span style="font-size:13px;color:#6B5E55">${L.length} pedido${L.length===1?'':'s'} · ${M(t)}</span></div>${w?`<a class="b g" style="height:40px;padding:0 12px" target="_blank" rel="noopener" href="https://wa.me/${w}?text=${encodeURIComponent(msg)}">${U.I.wa}Recordar</a>`:''}</div>
          ${L.map(p=>{const on=!f.off[p.id];return `<button type="button" class="opt${on?' on':''}" style="flex-direction:row;align-items:center;gap:10px" data-sa="tg:${E(p.id)}"><span class="sel${on?' on':''}">${on?IC.check:''}</span><span style="flex:1 1 0%"><b style="font-size:15px">${E(ref(p.id))}</b> <span>· ${E(fch(p.entregado_en||p.creado_en))}${p.delivery_captura_en?' · el negocio subió su captura: revisa tu Yape':p.delivery_pago_negocio==='efectivo_moto'?' · iba a pagar en efectivo al motorizado y no se registró el cobro':p.pago_acordado==='pagado'?' · ya te yapeó al pedir: revisa tu Yape':''}</span></span><b>${M(p.costo_delivery)}</b></button>`}).join('')}
          ${L.some(p=>p.delivery_captura_url)?`<button type="button" class="b" data-sa="vcap:${E(nid)}">Ver captura del negocio</button>`:''}
          <div class="lbl" style="margin-top:4px">¿Quién recibió el dinero?</div><div class="opts">${[['admin','Pidemás','Me pagó directo'],...b.motos.filter(m=>m.activo!==false).map(m=>[m.id,m.nombre_completo,'Va a su caja'])].map(x=>`<button type="button" class="opt${String(q)===String(x[0])?' on':''}" data-sa="qn:${E(nid)}:${E(x[0])}"><b>${E(x[1])}</b><span>${E(x[2])}</span></button>`).join('')}</div>
          <button type="button" class="b o" data-sa="cob:${E(nid)}">Marcar como cobrado</button></div>`}).join('');
      return {body:h}},
    async a(x){const k='por cobrar a negocios',f=SF[k],c=C2['s:'+k],p=x.split(':');
      if(p[0]==='tg'){f.off[p[1]]=!f.off[p[1]];return}if(p[0]==='qn'){f.quien[p[1]]=p[2];return}
      if(p[0]==='vcap'){const q0=c.data.P.find(y=>String(y.negocio_id||'')===p[1]&&y.delivery_captura_url);if(!q0)return;
        const rr=await D().storage.from('pagos-negocios').createSignedUrl(q0.delivery_captura_url,3600),u=rr.data&&rr.data.signedUrl;if(!u){mal('No se pudo abrir la captura.');return}
        if(window.pdVerDoc&&!/\.pdf$/i.test(q0.delivery_captura_url))window.pdVerDoc({titulo:'Pago del delivery · '+M(q0.costo_delivery),html:`<img src="${E(u)}" alt="Captura del pago" style="width:100%;height:auto;display:block">`});else window.open(u,'_blank','noopener');return}
      if(p[0]==='cob'){const nid=p[1],{b,P}=c.data;const L=P.filter(y=>String(y.negocio_id||'')===nid&&!f.off[y.id]);if(!L.length){mal('Marca al menos un pedido.');return}
        const quien=f.quien[nid]||'admin',n=b.negs.find(y=>String(y.id)===nid)||{},t=r2(L.reduce((s,y)=>s+(Number(y.costo_delivery)||0),0));
        if(!(await conf('¿Registrar que '+(n.nombre||'el negocio')+' pagó '+M(t)+'?\n'+(quien==='admin'?'Lo recibiste tú directamente.':'Entra a la caja de '+mN(b,quien)+'.'))))return;
        const u=await D().from('pedidos').update({delivery_negocio_cobrado_en:new Date().toISOString()}).in('id',L.map(y=>y.id)).select('id');if(u.error){mal('No se pudo registrar: '+u.error.message);return}
        if(quien!=='admin'){const r=await D().from('movimientos_caja').insert(L.map(y=>({motorizado_id:quien,pedido_id:y.id,tipo:'ingreso',monto:r2(y.costo_delivery),descripcion:'COBRO DE DELIVERY A NEGOCIO · '+(n.nombre||'Negocio')+' · Pedido '+ref(y.id)})));if(r.error){mal('No se pudo registrar en la caja: '+r.error.message);return}}
        ok('Cobro registrado');recargar(k);try{window.pdCtl&&pdCtl.contar()}catch(_){}}}};

  /* tope de caja (lo usa la alerta de caja alta) */
  const tope=async()=>{try{const {data}=await D().from('ajustes_pidemas').select('valor').eq('clave','caja_alerta').maybeSingle();return Number(data&&data.valor&&data.valor.monto)||0}catch(e){return 0}};

  /* --- Alerta de caja alta --- */
  /* --- Alertas rápidas a motorizados («acércate a…», «hay un recojo en…») --- */
  const ALT=[
    ['negocio','Acércate a un negocio','Está por salir un pedido',L=>['Acércate a '+L,'Está por salir un pedido. Ve avanzando para recogerlo apenas esté listo.']],
    ['recojo','Hay un recojo','Avanza al lugar del recojo',L=>['Hay un recojo en '+L,'Avanza hacia allá. En un momento te llega el detalle.']],
    ['zona','Ve hacia una zona','Se vienen pedidos por ahí',L=>['Ve avanzando hacia '+L,'Se vienen pedidos por esa zona. Ubícate cerca y atento a la app.']],
    ['espera','Punto de espera','Regresa y espera ahí',L=>['Regresa al punto de espera'+(L?': '+L:''),'Acércate y espera ahí. Pronto saldrán pedidos.']],
    ['llamar','Llama a Pidemás','Que se comunique contigo',()=>['Llama a Pidemás','Comunícate con la central apenas puedas.']],
    ['libre','Mensaje libre','Escribe tú el mensaje',L=>[L,'']]];
  SEC['alertas a motorizados']={g:'Motorizados',t:'Alertas a motorizados',rf:1,
    load:async()=>{const [p,n,a,tl]=await Promise.all([D().rpc('admin_presencia_motorizados'),D().from('negocios').select('id,nombre,direccion,activo').order('nombre'),D().from('alertas_motorizado').select('*').order('creado_en',{ascending:false}).limit(25),D().from('motorizados').select('id,telefono')]);
      if(p.error)throw p.error;const T={};((tl&&tl.data)||[]).forEach(z=>T[z.id]=z.telefono);return {T,M:(p.data||[]),N:(n.data||[]).filter(x=>x.activo!==false),A:a.data||[]}},
    v(){const k='alertas a motorizados',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      const {M:Ms,N,A}=c.data;f.sel=f.sel||{};f.tipo=f.tipo||'negocio';
      const tp=ALT.find(x=>x[0]===f.tipo)||ALT[0],L=String(f.tipo==='negocio'?((N.find(x=>x.id===f.neg)||{}).nombre||''):(f.lugar||'')).trim();
      const [ti,cu]=tp[3](L||'…'),nota=String(f.nota||'').trim();
      const chip=(t,co,bg)=>`<span style="font-size:11.5px;font-weight:800;color:${co};background:${bg};border-radius:999px;padding:2px 8px">${t}</span>`;
      let h=U.note('Mándale un aviso rápido a uno o varios motorizados: les suena en el celular aunque tengan la app cerrada, y en la app les sale en grande hasta que toquen «Entendido».');
      const disp=Ms.filter(x=>x.disponible&&!x.en_descanso);
      h+=`<div class="cd"><div class="row" style="justify-content:space-between;align-items:center"><div class="lbl" style="margin:0">1 · ¿A quién?</div><button type="button" class="b" style="height:36px;padding:0 12px;font-size:13.5px" data-sa="disp">Todos los disponibles (${disp.length})</button></div>
        ${Ms.map(x=>{const on=!!f.sel[x.motorizado_id];return `<button type="button" data-sa="m:${x.motorizado_id}" style="display:flex;align-items:center;gap:10px;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer;padding:10px 12px;border-radius:14px;border:1.5px solid ${on?'#C4410C':'#F1E4DA'};background:${on?'#FFF4EC':'#fff'};margin-top:8px">
          <span style="flex:0 0 22px;height:22px;border-radius:7px;border:2px solid ${on?'#C4410C':'#D9CCC2'};background:${on?'#C4410C':'#fff'};color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900">${on?'✓':''}</span>
          <span style="flex:1;min-width:0"><b style="display:block;font-size:15.5px">${E(x.nombre||'Motorizado')}</b><span style="display:flex;gap:6px;flex-wrap:wrap;margin-top:3px">${x.en_descanso?chip('En descanso','#B45309','#FEF3C7'):x.disponible?chip('Disponible','#15803D','#E6F4EA'):chip('No disponible','#6B5E55','#F3ECE6')}${x.en_linea?chip('App abierta','#1D4ED8','#E0EAFF'):''}${x.pedidos_en_curso?chip(x.pedidos_en_curso+' en curso','#9A330A','#FDEBDF'):''}</span></span></button>`}).join('')||'<span>No hay motorizados.</span>'}</div>`;
      h+=`<div class="cd"><div class="lbl" style="margin:0">2 · ¿Qué aviso?</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${ALT.map(x=>`<button type="button" data-sa="t:${x[0]}" style="text-align:left;font:inherit;color:inherit;cursor:pointer;padding:10px 12px;border-radius:14px;border:1.5px solid ${f.tipo===x[0]?'#C4410C':'#F1E4DA'};background:${f.tipo===x[0]?'#FFF4EC':'#fff'}"><b style="display:block;font-size:14.5px">${x[1]}</b><span style="font-size:12.5px;color:#6B5E55">${x[2]}</span></button>`).join('')}</div>
        ${f.tipo==='negocio'?`<div class="fld"><label for="alN">Negocio</label><select id="alN" data-in="sf:neg"><option value="">Elige el negocio</option>${N.map(x=>`<option value="${x.id}"${f.neg===x.id?' selected':''}>${E(x.nombre)}</option>`).join('')}</select></div>`
          :f.tipo==='llamar'?'':`<div class="fld"><label for="alL">${f.tipo==='libre'?'Mensaje':f.tipo==='espera'?'Lugar (opcional)':'¿Dónde?'}</label><input id="alL" data-in="sf:lugar" value="${E(f.lugar||'')}" placeholder="${f.tipo==='libre'?'Ej. Pásate por la oficina':f.tipo==='recojo'?'Ej. Mercado Central, puerta 3':'Ej. Av. Grau / Los Geranios'}" autocomplete="off"></div>`}
        <div class="fld"><label for="alX">Nota (opcional)</label><input id="alX" data-in="sf:nota" value="${E(f.nota||'')}" placeholder="Ej. Pedido de S/ 45, cliente en Castilla" autocomplete="off"></div>
        <div style="background:#FBF6F2;border:1px dashed #E3CFC2;border-radius:14px;padding:12px"><span style="font-size:12px;font-weight:800;letter-spacing:.06em;color:#9A8578">ASÍ LE LLEGA</span><b style="display:block;font-size:16px;margin-top:4px">${E(ti)}</b><span style="font-size:14px;color:#4A3F38">${E([cu,nota].filter(Boolean).join(' · '))}</span></div></div>`;
      if(f.wa===undefined)f.wa=true;
      h+=`<div class="cd"><div class="row" style="justify-content:space-between;align-items:center;gap:12px"><span style="flex:1;min-width:0"><b style="display:block;font-size:15.5px">3 · También por WhatsApp</b><span style="font-size:13px;color:#6B5E55">Al enviar, te sale un botón por motorizado para mandarle el mismo aviso a su WhatsApp desde tu celular.</span></span><button type="button" role="switch" aria-checked="${f.wa}" data-sa="wa" aria-label="También por WhatsApp" style="flex:0 0 auto;width:58px;height:34px;border-radius:999px;border:0;cursor:pointer;position:relative;background:${f.wa?'#15803D':'#D9CCC2'}"><span style="position:absolute;top:4px;${f.wa?'right:4px':'left:4px'};width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25)"></span></button></div></div>`;
      if(f.waPend&&f.waPend.length)h=`<div class="cd" style="border:2px solid #25D366"><div class="lbl" style="margin:0;color:#15803D">Falta enviar por WhatsApp</div><span style="font-size:13.5px;color:#4A3F38">La alerta ya llegó a su app. Toca cada botón para mandarla también a su WhatsApp.</span>${f.waPend.map(w=>`<a class="b" href="${E(w.url)}" target="_blank" rel="noopener" data-sa="wok:${E(w.id)}" style="height:48px;background:${w.ok?'#F3ECE6':'#25D366'};border-color:${w.ok?'#E3CFC2':'#25D366'};color:${w.ok?'#6B5E55':'#fff'};text-decoration:none;display:flex;align-items:center;justify-content:center;gap:8px">${w.ok?'✓ Abierto · ':''}WhatsApp a ${E(w.nombre)}</a>`).join('')}<button type="button" class="b" data-sa="wlisto">Listo</button></div>`+h;
      if(A.length)h+=`<div class="cd"><div class="lbl" style="margin:0">Últimas alertas</div>${A.map(x=>{const mo=Ms.find(z=>z.motorizado_id===x.motorizado_id);return `<div style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #F1E4DA"><span style="flex:1;min-width:0"><b style="display:block;font-size:14.5px">${E(x.titulo)}</b><span style="font-size:13px;color:#6B5E55">${E((mo&&mo.nombre)||'Motorizado')} · ${E(hora(new Date(x.creado_en)))}</span></span>${x.visto_en?chip('Visto '+hora(new Date(x.visto_en)),'#15803D','#E6F4EA'):chip('Sin ver','#B45309','#FEF3C7')}</div>`}).join('')}</div>`;
      const n=Object.keys(f.sel).filter(z=>f.sel[z]).length;
      return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="enviar">${n?'Enviar alerta a '+n+(n===1?' motorizado':' motorizados'):'Elige a quién enviar'}</button>`}},
    async a(x){const k='alertas a motorizados',f=SF[k],c=C2['s:'+k],DT=c&&c.data||{},p=x.split(':');
      if(p[0]==='m'){f.sel[p[1]]=!f.sel[p[1]];return}
      if(p[0]==='disp'){f.sel={};(DT.M||[]).filter(z=>z.disponible&&!z.en_descanso).forEach(z=>f.sel[z.motorizado_id]=true);return}
      if(p[0]==='t'){f.tipo=p[1];return}
      if(p[0]==='wa'){f.wa=!f.wa;return}
      if(p[0]==='wok'){const w=(f.waPend||[]).find(z=>z.id===p[1]);if(w){w.ok=true;const v=window.open(w.url,'_blank','noopener');if(!v)location.href=w.url}return}
      if(p[0]==='wlisto'){f.waPend=null;return}
      if(p[0]==='enviar'){const ids=Object.keys(f.sel).filter(z=>f.sel[z]);if(!ids.length){mal('Elige al menos un motorizado.');return}
        const tp=ALT.find(z=>z[0]===f.tipo)||ALT[0],L=String(f.tipo==='negocio'?(((DT.N||[]).find(z=>z.id===f.neg)||{}).nombre||''):(f.lugar||'')).trim();
        if(!L&&['negocio','recojo','zona','libre'].includes(f.tipo)){mal(f.tipo==='negocio'?'Elige el negocio.':f.tipo==='libre'?'Escribe el mensaje.':'Escribe el lugar.');return}
        const [ti,cu]=tp[3](L),nota=String(f.nota||'').trim();
        const r=await D().rpc('admin_alerta_motorizados',{p_motos:ids,p_titulo:ti,p_cuerpo:[cu,nota].filter(Boolean).join(' · ')});if(r.error){mal('No se pudo enviar: '+r.error.message);return}
        if(f.wa){const txt='*Pidemás · Alerta*\n'+ti+'\n'+[cu,nota].filter(Boolean).join(' · ')+'\n\nRevisa tu app de motorizado.';
          f.waPend=ids.map(id=>{const mo=(DT.M||[]).find(z=>z.motorizado_id===id)||{},t=String((DT.T||{})[id]||'').replace(/\D/g,'');const n=t.length===9?'51'+t:t;return n?{id,nombre:(mo.nombre||'motorizado').split(' ')[0],url:'https://wa.me/'+n+'?text='+encodeURIComponent(txt)}:null}).filter(Boolean);
          const sinTel=ids.length-f.waPend.length;if(sinTel)mal(sinTel+(sinTel===1?' motorizado no tiene':' motorizados no tienen')+' celular registrado para WhatsApp.')}
        ok('Alerta enviada a '+r.data+(r.data===1?' motorizado':' motorizados'));f.sel={};f.nota='';f.lugar='';recargar(k);return}
    }};
  SEC['salida manual de caja']={g:'Control de caja y sueldos',t:'Salida manual de caja',rf:1,
    load:async()=>{const r=await D().from('ajustes_pidemas').select('valor,actualizado_en').eq('clave','moto_salida_manual').maybeSingle();if(r.error)throw r.error;return {on:!(r.data&&r.data.valor&&r.data.valor.activo===false),en:r.data&&r.data.actualizado_en}},
    v(){const k='salida manual de caja',c=datos(k,this.load);if(!c.data)return {body:cargando(c)};const on=c.data.on;
      return {body:U.note('Permite que los motorizados registren por su cuenta el efectivo que sale de su caja (por ejemplo gasolina, una compra o lo que entregan a Pidemás). Si está apagado, no ven el botón «Registrar salida»; las entregas de caja y los cierres siguen funcionando.')+
        `<div class="cd" style="flex-direction:row;align-items:center;gap:12px"><span style="flex:1;min-width:0"><b style="display:block;font-size:17px">${on?'Activado':'Desactivado'}</b><span style="font-size:14px;color:#6B5E55">${on?'Los motorizados ven el botón «Registrar salida» en su caja.':'Los motorizados no pueden registrar salidas manuales.'}</span></span>
        <button type="button" role="switch" aria-checked="${on}" data-sa="t" aria-label="Salida manual de caja" style="flex:0 0 auto;width:62px;height:36px;border-radius:999px;border:0;cursor:pointer;position:relative;background:${on?'#15803D':'#D9CCC2'}"><span style="position:absolute;top:4px;${on?'right:4px':'left:4px'};width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25)"></span></button></div>`}},
    async a(){const k='salida manual de caja',c=C2['s:'+k],on=!(c&&c.data&&c.data.on);
      if(!on&&!(await pregunta('¿Desactivar la salida manual de caja?\nLos motorizados ya no podrán registrar gastos ni salidas por su cuenta.')))return;
      const q=await D().from('ajustes_pidemas').upsert({clave:'moto_salida_manual',valor:{activo:on},actualizado_en:new Date().toISOString()});if(q.error){mal('No se pudo guardar: '+q.error.message);return}
      ok(on?'Salida manual activada':'Salida manual desactivada');recargar(k)}};
  SEC['ingreso manual de caja']={g:'Control de caja y sueldos',t:'Ingreso manual de caja',rf:1,
    load:async()=>{const r=await D().from('ajustes_pidemas').select('valor,actualizado_en').eq('clave','moto_ingreso_manual').maybeSingle();if(r.error)throw r.error;return {on:!!(r.data&&r.data.valor&&r.data.valor.activo===true),en:r.data&&r.data.actualizado_en}},
    v(){const k='ingreso manual de caja',c=datos(k,this.load);if(!c.data)return {body:cargando(c)};const on=c.data.on;
      return {body:U.note('Permite que los motorizados registren por su cuenta efectivo que reciben (por ejemplo «De Caja de Pera Madura» o «De Pidemás»). Si está apagado, solo pueden registrar salidas; los cobros de pedidos siguen entrando solos a su caja.')+
        `<div class="cd" style="flex-direction:row;align-items:center;gap:12px"><span style="flex:1;min-width:0"><b style="display:block;font-size:17px">${on?'Activado':'Desactivado'}</b><span style="font-size:14px;color:#6B5E55">${on?'Los motorizados ven el botón «Registrar ingreso» en su caja.':'Los motorizados no pueden registrar ingresos manuales.'}</span></span>
        <button type="button" role="switch" aria-checked="${on}" data-sa="t" aria-label="Ingreso manual de caja" style="flex:0 0 auto;width:62px;height:36px;border-radius:999px;border:0;cursor:pointer;position:relative;background:${on?'#15803D':'#D9CCC2'}"><span style="position:absolute;top:4px;${on?'right:4px':'left:4px'};width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25)"></span></button></div>`}},
    async a(){const k='ingreso manual de caja',c=C2['s:'+k],on=!(c&&c.data&&c.data.on);
      if(on&&!(await pregunta('¿Activar el ingreso manual de caja?\nLos motorizados podrán registrar efectivo que reciben.')))return;
      const q=await D().from('ajustes_pidemas').upsert({clave:'moto_ingreso_manual',valor:{activo:on},actualizado_en:new Date().toISOString()});if(q.error){mal('No se pudo guardar: '+q.error.message);return}
      ok(on?'Ingreso manual activado':'Ingreso manual desactivado');recargar(k)}};
  SEC['alerta de caja alta']={g:'Control de caja y sueldos',t:'Alerta de caja alta',
    load:async()=>({T:await tope()}),
    v(){const c=datos('alerta de caja alta',this.load);if(!c.data)return {body:cargando(c)};const f=SF['alerta de caja alta'];if(f.v==null)f.v=c.data.T?String(c.data.T):'';
      return {body:U.note('Cuando la caja de un motorizado llegue a este monto, verá un aviso para entregarte el efectivo, Deja 0 para desactivar.')+`<div class="cd"><div class="fld"><label for="alT">Monto máximo en caja (S/)</label><input id="alT" inputmode="decimal" value="${E(f.v)}" data-in="sf:v" placeholder="0"></div></div>`,
        foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">Guardar</button>`}},
    async a(){const f=SF['alerta de caja alta'];const v=Math.max(0,r2(String(f.v).replace(',','.')));const q=await D().from('ajustes_pidemas').upsert({clave:'caja_alerta',valor:{monto:v},actualizado_en:new Date().toISOString()});if(q.error){mal('No se pudo guardar: '+q.error.message);return}ok(v?'Alerta guardada en '+M(v):'Alerta desactivada');volverSub()}};

  /* --- Por pagar a negocios --- */
  SEC['por pagar a negocios']={g:'Control de pedidos',t:'Por pagar a negocios',rf:1,
    load:async()=>{const b=await baseCtl();const {data,error}=await D().from('pedidos').select('id,negocio_id,subtotal,total,pago_acordado,metodo_pago,nombre_cliente,entregado_en,creado_en,motorizado_id').not('negocio_id','is',null).eq('estado','entregado').is('negocio_pagado_en',null).order('creado_en',{ascending:true}).limit(1000);if(error)throw error;
      const H=await D().from('pagos_negocio').select('*').order('creado_en',{ascending:false}).limit(40);
      return {b,H:(H&&H.data)||[],P:(data||[]).filter(p=>{const pa=String(p.pago_acordado||'');if(pa==='yape_negocio')return String(p.metodo_pago||'').toLowerCase()==='efectivo'&&Number(p.subtotal)>0;return !['solo_delivery','pagado'].includes(pa)&&Number(p.subtotal)>0})}},
    v(){const k='por pagar a negocios',c=datos(k,this.load);if(!c.data)return {body:cargando(c)};const {b,P}=c.data,HP=c.data.H||[],f=SF[k];f.off=f.off||{};f.quien=f.quien||{};f.met=f.met||{};f.cap=f.cap||{};
      const hist=HP.length?`<div class="lbl" style="margin:6px 4px 0">Pagos hechos a negocios</div><div class="cd">${porDiaA(HP.slice(0,30),x=>x.creado_en,x=>{const n=b.negs.find(y=>String(y.id)===String(x.negocio_id))||{};const ef=x.metodo==='efectivo';
        return `<div class="mv" style="align-items:center"><span class="tx"><b>${E(n.nombre||'Negocio')} · ${M(x.monto)}</b><span>${E(fch(x.creado_en))} · ${ef?'Efectivo':'Yape'} · ${(x.pedidos||[]).length} pedido${(x.pedidos||[]).length===1?'':'s'}</span>${ef?`<span class="pl ${x.confirmado_en?'g':'m'}" style="align-self:flex-start;margin-top:3px">${x.confirmado_en?'Confirmado por el negocio · '+E(fch(x.confirmado_en)):'Falta que el negocio confirme'}</span>`:''}</span>${!ef&&x.comprobante?`<button type="button" class="b" style="height:36px;padding:0 10px;font-size:13px;flex:none" data-sa="vcap:${E(x.id)}">Captura</button>`:''}</div>`})}</div>`:'';
      const g=new Map();P.forEach(p=>{const x=String(p.negocio_id);if(!g.has(x))g.set(x,[]);g.get(x).push(p)});const tot=P.reduce((s,p)=>s+(Number(p.subtotal)||0),0);
      let h=`<div class="amt"><div class="k">Total por pagar</div><div class="n">${M(tot)}</div><div class="pill">${g.size} negocio${g.size===1?'':'s'}</div></div>`+U.note('Pedidos donde el cliente le pagó todo a Pidemás (al motorizado o por Yape): le debes al negocio el valor de los productos.');
      if(!g.size)return {body:h+vacio('No le debes nada a ningún negocio.')+hist};
      h+=[...g.entries()].map(([nid,L2])=>{const n=b.negs.find(x=>String(x.id)===nid)||{},t=L2.reduce((s,p)=>s+(Number(p.subtotal)||0),0),w=telW(n.telefono);
        const msg=['Hola, '+(n.nombre||'')+' 👋','Te escribimos de *pidemas.pe*. Este es el resumen de lo que te pagamos por tus pedidos:',...L2.map(p=>'• '+ref(p.id)+' · '+fch(p.entregado_en||p.creado_en)+' · '+M(p.subtotal)),'','*Total: '+M(t)+'*'].join('\n');
        const q=f.quien[nid]||'admin',mt=f.met[nid]||'efectivo';
        return `<div class="cd"><div class="row"><div style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:17px">${E(n.nombre||'Negocio')}</b><span style="font-size:13px;color:#6B5E55">${L2.length} pedido${L2.length===1?'':'s'} · ${M(t)}</span></div>${w?`<a class="b g" style="height:40px;padding:0 12px" target="_blank" rel="noopener" href="https://wa.me/${w}?text=${encodeURIComponent(msg)}">${U.I.wa}Resumen</a>`:''}</div>
          ${L2.map(p=>{const on=!f.off[p.id];return `<button type="button" class="opt${on?' on':''}" style="flex-direction:row;align-items:center;gap:10px" data-sa="tg:${E(p.id)}"><span class="sel${on?' on':''}">${on?IC.check:''}</span><span style="flex:1 1 0%"><b style="font-size:15px">${E(ref(p.id))}</b> <span>· ${E(fch(p.entregado_en||p.creado_en))}</span></span><b>${M(p.subtotal)}</b></button>`}).join('')}
          <div class="lbl" style="margin-top:4px">¿Cómo le pagaste?</div><div class="seg" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button type="button" class="${mt==='efectivo'?'on':''}" data-sa="mt:${E(nid)}:efectivo">Efectivo</button><button type="button" class="${mt==='yape'?'on':''}" data-sa="mt:${E(nid)}:yape">Yape</button></div>
          <div style="font-size:13px;color:#6B5E55;line-height:1.4">El negocio confirmará en su app que recibió el ${mt==='yape'?'Yape':'efectivo'}. Así queda la constancia.</div>
          <div class="lbl">¿Quién le pagó?</div><div class="opts">${[['admin','Pidemás',''],...b.motos.filter(m=>m.activo!==false).map(m=>[m.id,m.nombre_completo,'Sale de su caja'])].map(x=>`<button type="button" class="opt${String(q)===String(x[0])?' on':''}" data-sa="qn:${E(nid)}:${E(x[0])}"><b>${E(x[1])}</b>${x[2]?`<span>${E(x[2])}</span>`:''}</button>`).join('')}</div>
          <button type="button" class="b o" data-sa="pag:${E(nid)}">Marcar como pagado</button></div>`}).join('');
      return {body:h+hist}},
    async a(x){const k='por pagar a negocios',f=SF[k],c=C2['s:'+k],p=x.split(':');
      if(p[0]==='tg'){f.off[p[1]]=!f.off[p[1]];return}if(p[0]==='qn'){f.quien[p[1]]=p[2];return}if(p[0]==='mt'){f.met[p[1]]=p[2];return}
      if(p[0]==='vcap'){const x=(c.data.H||[]).find(y=>y.id===p[1]);if(!x||!x.comprobante)return;const r=await D().storage.from('pagos-negocios').createSignedUrl(x.comprobante,3600);const u=r.data&&r.data.signedUrl;if(!u){mal('No se pudo abrir la captura.');return}if(/pdf/.test(x.comprobante_tipo||''))window.open(u,'_blank','noopener');else window.pdVerDoc({titulo:'Captura del pago',html:`<img src="${E(u)}" alt="Captura" style="width:100%;height:auto;display:block">`});return}
      if(p[0]==='pag'){const nid=p[1],{b,P}=c.data,L2=P.filter(y=>String(y.negocio_id)===nid&&!f.off[y.id]);if(!L2.length){mal('Marca al menos un pedido.');return}
        const met=f.met[nid]||'efectivo',quien=f.quien[nid]||'admin',n=b.negs.find(y=>String(y.id)===nid)||{},t=r2(L2.reduce((s,y)=>s+(Number(y.subtotal)||0),0));
        if(!(await conf('¿Registrar que le pagaste '+M(t)+' a '+(n.nombre||'el negocio')+' ('+(met==='yape'?'Yape':'efectivo')+')?')))return;
        const pg=await D().from('pagos_negocio').insert({negocio_id:nid,monto:t,metodo:met,pedidos:L2.map(y=>y.id),pagado_por:quien}).select('id').single();if(pg.error){mal('No se pudo registrar: '+pg.error.message);return}
        const now=new Date().toISOString();for(const y of L2){const r=await D().from('pedidos').update({negocio_pagado_en:now,negocio_pagado_metodo:met,negocio_pagado_monto:r2(y.subtotal),negocio_pago_id:pg.data.id}).eq('id',y.id);if(r.error){mal('No se pudo registrar: '+r.error.message);return}}
        if(quien!=='admin'){const r=await D().from('movimientos_caja').insert(L2.map(y=>({motorizado_id:quien,pedido_id:y.id,tipo:'retiro',monto:r2(y.subtotal),descripcion:'PAGO A NEGOCIO · '+(n.nombre||'Negocio')+' · Pedido '+ref(y.id)})));if(r.error){mal('No se pudo registrar en la caja: '+r.error.message);return}}
        ok('Pago al negocio registrado');recargar(k)}}};

  /* --- Asignación automática --- */
  SEC['asignación automática']={g:'Control de pedidos',t:'Asignación automática',
    load:async()=>{const r=await D().from('ajustes').select('valor').eq('clave','auto_asignar').maybeSingle();return Object.assign({on:false,min:3},(r.data&&r.data.valor)||{})},
    v(){const c=datos('asignación automática',this.load);if(!c.data)return {body:cargando(c)};const a=c.data;
      return {body:U.note('Si un pedido listo para asignar se queda sin motorizado, el sistema lo asigna solo al sugerido: el más cercano y con menos pedidos. No se asigna a quien está en descanso.')+
        `<div class="cd"><div class="row"><div style="flex:1 1 0%"><b style="display:block;font-size:16px">${a.on?'Activada':'Desactivada'}</b><span style="font-size:13px;color:#6B5E55">${a.on?'Asigna después de '+a.min+' min sin motorizado':'Tú asignas todos los pedidos'}</span></div><button type="button" class="sw${a.on?' on':''}" role="switch" aria-checked="${a.on}" aria-label="Asignación automática" data-sa="on" style="position:relative;flex:0 0 52px;width:52px;height:32px;border-radius:999px;border:0;background:${a.on?'#C4410C':'#EADFD6'};cursor:pointer"><span style="position:absolute;top:3px;left:${a.on?23:3}px;width:26px;height:26px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 3px rgba(31,26,23,.25)"></span></button></div></div>`+
        `<div class="lbl">Esperar antes de asignar</div><div class="grid4" style="grid-template-columns:repeat(5,minmax(0,1fr))">${[1,2,3,5,10].map(m=>`<button type="button" class="${m===a.min?'on':''}" data-sa="min:${m}">${m} min</button>`).join('')}</div>`+U.note('Funciona mientras tengas este panel abierto en algún teléfono o computadora.')}},
    async a(x){const c=C2['s:asignación automática'],v=Object.assign({},c.data);if(x==='on')v.on=!v.on;else v.min=+x.split(':')[1];
      const q=await D().from('ajustes').upsert({clave:'auto_asignar',valor:v,actualizado_en:new Date().toISOString()});if(q.error){mal(/relation|column|schema/i.test(q.error.message)?'Falta aplicar un cambio en la base de datos (tabla ajustes).':'No se pudo guardar: '+q.error.message);return}c.data=v}};

  /* --- Lista negra --- */
  const d9=v=>dig(v).slice(-9);
  SEC['lista negra']={g:'Clientes',t:'Lista negra',rf:1,
    load:async()=>{const r=await D().from('clientes_bloqueados').select('*').order('creado_en',{ascending:false});if(r.error)throw r.error;return r.data||[]},
    v(){const k='lista negra',c=datos(k,this.load),f=SF[k];f.tel=f.tel||'';f.mot=f.mot||'';
      let h=U.note('Los números de esta lista no pueden hacer pedidos desde la tienda. Tú sí puedes crearles pedidos desde el panel.');
      h+=`<div class="cd"><div class="fld"><label for="lnT">Número</label><input id="lnT" type="tel" inputmode="numeric" maxlength="12" placeholder="9 dígitos" value="${E(f.tel)}" data-in="sf:tel"></div><div class="fld"><label for="lnM">Motivo</label><input id="lnM" maxlength="120" placeholder="Por qué lo bloqueas" value="${E(f.mot)}" data-in="sf:mot"></div><button type="button" class="b o" data-sa="add">${IC.x}Bloquear número</button></div>`;
      if(!c.data)return {body:h+cargando(c)};
      h+=c.data.length?`<div class="cd"><div class="lbl">Números bloqueados</div>${c.data.map(x=>fila(E(x.telefono)+(x.nombre?' · '+E(x.nombre):''),E(x.motivo||'Sin motivo')+' · '+E(fecha(x.creado_en)),`<button type="button" class="b" style="height:38px;padding:0 12px" data-sa="del:${E(x.telefono)}">Quitar</button>`)).join('')}</div>`:vacio('No hay números bloqueados.');
      return {body:h}},
    async a(x){const k='lista negra',f=SF[k];
      if(x==='add'){const t=d9(f.tel);if(t.length!==9){mal('Escribe un número de 9 dígitos.');return}const cl=(C2.cli&&C2.cli.data||[]).find(c=>d9(cliT(c))===t);
        const q=await D().from('clientes_bloqueados').upsert({telefono:t,motivo:f.mot.trim()||null,nombre:cl?cliN(cl):null});if(q.error){mal(q.error.message);return}ok('Número bloqueado');f.tel='';f.mot='';recargar(k);return}
      const t=x.split(':')[1];if(!(await conf('¿Quitar '+t+' de la lista negra?')))return;const q=await D().from('clientes_bloqueados').delete().eq('telefono',t);if(q.error){mal(q.error.message);return}recargar(k)}};

  /* --- Pedido desde WhatsApp: el admin comparte un mensaje o capturas del chat (o los pega aquí) y la IA arma el pedido (función whatsapp-compartido) --- */
  const LP_K='pedido desde whatsapp';
  const LP_B='pdLpBorrador';
  const lpGuardar=()=>{try{const f=SF[LP_K];if(!f||(f.res&&f.res.ok)||(!String(f.txt||'').trim()&&!(f.imgs||[]).length)){localStorage.removeItem(LP_B);return}
    const o={t:Date.now(),txt:f.txt||'',tel:f.tel||'',nom:f.nom||'',corr:f.corr||null};try{localStorage.setItem(LP_B,JSON.stringify(Object.assign({imgs:f.imgs||[]},o)))}catch(_){localStorage.setItem(LP_B,JSON.stringify(o))}}catch(_){}};
  const lpLeerB=()=>{try{const o=JSON.parse(localStorage.getItem(LP_B)||'null');if(o&&Date.now()-o.t<45*60e3)return o}catch(_){}return null};
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&SF[LP_K])lpGuardar()});
  const lpF=()=>{const f=SF[LP_K]=SF[LP_K]||{};f.txt=f.txt||'';f.tel=f.tel||'';f.nom=f.nom||'';f.imgs=f.imgs||[];return f};
  function lpComprimir(fl){return new Promise((ok,no)=>{const u=URL.createObjectURL(fl),im=new Image();im.onload=()=>{try{const M=1568,k=Math.min(1,M/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',0.82);URL.revokeObjectURL(u);ok({media_type:'image/jpeg',data:d.split(',')[1],prev:d})}catch(e){URL.revokeObjectURL(u);no(e)}};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('formato'))};im.src=u})}
  function lpVcf(t){const L2=[];String(t||'').split(/END:VCARD/i).forEach(b=>{const fn=(b.match(/^FN[^:\n]*:(.+)$/im)||[])[1]||'';const tels=[...b.matchAll(/^(?:item\d+\.)?TEL[^:\n]*:(.+)$/gim)].map(m=>{const d=String(m[1]).replace(/\D/g,'');return d.length===11&&d.startsWith('51')?d.slice(2):d.slice(-9)}).filter(x=>x.length===9);
      if(fn.trim()||tels.length)L2.push('Contacto compartido: '+(fn.trim()||'sin nombre')+(tels.length?', tel '+[...new Set(tels)].join(' / '):''))});return L2.join('\n')}
  async function lpAgregar(files){const f=lpF();const L2=[...(files||[])].filter(x=>/^image\//.test(x.type));if(!L2.length)return;
    for(const fl of L2){if(f.imgs.length>=4){mal('Máximo 4 capturas por pedido.');break}try{f.imgs.push(await lpComprimir(fl))}catch(_){mal('No se pudo leer una de las imágenes.')}}
    f.res=null;try{const ae=root&&root.activeElement;if(ae)ae.blur()}catch(_){}key='';pintar()}
  SEC[LP_K]={g:'Pedidos',t:'Pedido desde WhatsApp',
    v(){const f=lpF();let h='';
      const I={
        spark:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
        mic:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
        clip:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9z"/></svg>',
        img:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/></svg>',
        chev:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
        check:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
        user:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
        warn:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>'};
      h+=`<style>
        .lpw{--lp-o:#C4410C;--lp-o2:#E8622A;--lp-ink:#1F1A17;--lp-mu:#6B5E55;--lp-bd:#F1E4DA;--lp-cr:#FFF9F5;display:block}
        .lp-hero{position:relative;border-radius:18px;padding:14px;margin:0 0 12px;color:#1F1A17;background:#FFFFFF;border:1.5px solid #F1E4DA}
        .lp-hero:after{display:none}
        .lp-hero.cambio{background:#FFFCF3;border-color:#F4D38B}
        .lp-ht{display:flex;align-items:center;gap:12px;position:relative;z-index:1}
        .lp-ic{flex:0 0 38px;width:38px;height:38px;border-radius:12px;background:#F4EEE9;color:#1F1A17;display:flex;align-items:center;justify-content:center}
        .lp-h1{display:block;font:800 16.5px/1.2 PdInter,Inter,system-ui,sans-serif;color:#1F1A17}
        .lp-h2{display:block;margin-top:2px;font:500 13px/1.35 PdInter,Inter,system-ui,sans-serif;color:#6B5E55}
        .lp-steps{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:10px;font:600 12.5px PdInter,Inter,system-ui,sans-serif;color:#6B5E55}
        .lp-step{display:flex;align-items:center;gap:5px}
        .lp-step b{display:flex;width:18px;height:18px;border-radius:50%;background:#F4EEE9;color:#6B5E55;font-size:11px;align-items:center;justify-content:center}
        .lp-help{display:flex;align-items:center;gap:4px;margin-top:8px;padding:4px 0;border:0;background:none;color:#1F1A17;text-decoration:underline;text-underline-offset:3px;font:700 13px PdInter,Inter,system-ui,sans-serif;cursor:pointer}
        .lp-help svg{transition:transform .2s}.lp-help.on svg{transform:rotate(180deg)}
        .lp-hbox{margin-top:8px;padding:10px 12px;border-radius:12px;background:#FFF9F5;color:#1F1A17;font:500 13.5px/1.45 PdInter,Inter,system-ui,sans-serif}
        .lp-hbox div{display:flex;gap:10px;padding:6px 0}.lp-hbox div+div{border-top:1px solid #F6EDE6}
        .lp-hbox i{flex:0 0 auto;font-style:normal;font-size:18px;line-height:1.2}
        .lp-card{background:#FFFFFF;border:1.5px solid var(--lp-bd);border-radius:18px;padding:14px;margin:0 0 12px}
        .lp-card:focus-within{border-color:#E8B79C}
        .lp-ch{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px}
        .lp-ct{font:800 12px PdInter,Inter,system-ui,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:var(--lp-mu)}
        .lp-link{border:0;background:none;padding:4px 2px;color:#6B5E55;text-decoration:underline;text-underline-offset:3px;font:700 13px PdInter,Inter,system-ui,sans-serif;cursor:pointer}.lp-card{border:1px solid #F1E4DA!important}.lp-card:focus-within{border-color:#C4410C!important}.lp-ct{font:800 15px PdInter,Inter,system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:#1F1A17!important}.lp-tools{grid-template-columns:1fr 1fr!important;gap:8px!important}.lp-tool{height:54px!important;justify-content:flex-start!important;gap:10px!important;padding:0 10px!important;border:1px solid #E9DFD6!important;border-radius:14px!important;font:800 15px PdInter,Inter,system-ui,sans-serif!important;color:#1F1A17!important;background:#FFFFFF!important}.lp-ti{flex:none;width:36px;height:36px;border-radius:11px;background:#FFF4EC;color:#C4410C;display:flex;align-items:center;justify-content:center;font-style:normal}.lp-tool .lp-ti svg{color:#C4410C!important;width:20px;height:20px}.lp-tool.rec{border:2px solid #C4410C!important;color:#C4410C!important}.lp-tool.rec .lp-ti{background:#C4410C}.lp-tool.rec .lp-ti svg{color:#FFFFFF!important}.lp-tip{background:#FBF6F2;border-radius:12px;padding:10px 12px;color:#6B5E55!important;font-size:13px!important}.lp-cta{height:56px!important;border-radius:16px!important;font-size:17px!important}.lp-cta.vacio{background:#E9DFD6!important;color:#8A7B70!important}.lp-acc .lp-ai{background:#FFF4EC!important;color:#C4410C!important}.lp-mn{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}.lp-mn button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border-radius:16px;border:1px solid #E9DFD6;background:#FFFFFF;color:#1F1A17;font:800 14px PdInter,Inter,system-ui,sans-serif;cursor:pointer}.lp-mn button:active{background:#FBF6F2}.lp-mn i{width:38px;height:38px;border-radius:12px;background:#F6F1EC;color:#6B5E55;display:flex;align-items:center;justify-content:center;font-style:normal}
        .lp-ta{display:block;width:100%;min-height:110px;border:0!important;outline:none;resize:vertical;padding:4px 2px!important;background:transparent!important;font:500 16px/1.45 PdInter,Inter,system-ui,sans-serif;color:var(--lp-ink);box-sizing:border-box;box-shadow:none!important}
        .lp-ta::placeholder{color:#A8988C}
        .lp-tools{display:grid;grid-template-columns:repeat(var(--lp-n,3),minmax(0,1fr));gap:8px;margin-top:10px;padding-top:12px;border-top:1px solid #F6EDE6}
        .lp-tool{position:relative;display:flex;align-items:center;justify-content:center;gap:6px;height:44px;padding:0 6px;border-radius:12px;border:1.5px solid var(--lp-bd);background:#FFFFFF;color:var(--lp-ink);font:700 13px PdInter,Inter,system-ui,sans-serif;cursor:pointer;text-align:center}
        .lp-tool svg{color:#6B5E55}.lp-tool:active{transform:scale(.97)}
        .lp-tool.rec{background:#FDECEC;border-color:#F3B4B4;color:#B42318}.lp-tool.rec svg{color:#B42318;animation:lpPulse 1s infinite}
        .lp-tool.off{opacity:.45;pointer-events:none}
        @keyframes lpPulse{50%{opacity:.35}}
        .lp-thumbs{display:flex;gap:8px;overflow-x:auto;margin-top:12px;padding-bottom:2px}
        .lp-th{position:relative;flex:0 0 72px;height:112px;border-radius:12px;overflow:hidden;border:1px solid var(--lp-bd)}
        .lp-th img{width:100%;height:100%;object-fit:cover}
        .lp-th button{position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(31,26,23,.78);color:#FFFFFF;font-size:15px;line-height:24px;padding:0}
        .lp-tip{display:flex;gap:8px;margin-top:10px;font:500 12.5px/1.4 PdInter,Inter,system-ui,sans-serif;color:#8A7B70}
        .lp-acc{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;padding:2px 0;cursor:pointer;text-align:left;color:var(--lp-ink)}
        .lp-acc .lp-ai{flex:0 0 36px;width:36px;height:36px;border-radius:12px;background:#F4EEE9;color:#1F1A17;display:flex;align-items:center;justify-content:center}
        .lp-acc span{flex:1 1 0%;min-width:0}.lp-acc b{display:block;font:800 15px PdInter,Inter,system-ui,sans-serif}.lp-acc small{display:block;font:500 12.5px PdInter,Inter,system-ui,sans-serif;color:var(--lp-mu)}
        .lp-acc>svg{color:var(--lp-mu);transition:transform .2s}.lp-acc.on>svg{transform:rotate(180deg)}
        .lp-cta{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:52px;border:0;border-radius:14px;background:#C4410C;color:#FFFFFF;font:800 16px PdInter,Inter,system-ui,sans-serif;cursor:pointer;margin:2px 0 8px}
        .lp-cta:active{transform:scale(.98)}.lp-cta[disabled]{opacity:.85}
        .lp-cta.vacio{background:#F4EEE9;color:#8A7B70}
        .lp-spin{width:20px;height:20px;border-radius:50%;border:3px solid rgba(255,255,255,.35);border-top-color:#FFFFFF;animation:lpGira .8s linear infinite}
        @keyframes lpGira{to{transform:rotate(360deg)}}
        .lp-foot{display:block;text-align:center;font:500 12px PdInter,Inter,system-ui,sans-serif;color:#A8988C;margin-bottom:8px}
        .lp-alert{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:16px;margin:0 0 14px;font:500 14px/1.4 PdInter,Inter,system-ui,sans-serif}
        .lp-alert.err{background:#FDECEC;color:#912018}.lp-alert.inf{background:#FFF8E6;color:#7A4A06;border:1.5px solid #F4D38B}
        .lp-ok{border-radius:18px;overflow:hidden;margin:0 0 12px;border:1.5px solid #F1E4DA;background:#FFFFFF}
        .lp-okh{display:flex;align-items:center;gap:12px;padding:14px 14px 0;background:#FFFFFF;color:#1F1A17}
        .lp-okh .lp-ic{background:#E9F6EE;color:#1F6F43}
        .lp-code{display:inline-block;margin-top:3px;padding:2px 8px;border-radius:999px;background:#F4EEE9;color:#6B5E55;font:800 12px PdInter,Inter,system-ui,sans-serif;letter-spacing:.4px}
        .lp-okb{padding:10px 14px 14px;font:500 14.5px/1.45 PdInter,Inter,system-ui,sans-serif;color:var(--lp-ink)}
        .lp-falta{margin-top:12px;padding:10px 12px;border-radius:12px;background:#FFF7ED;color:#9A3412;font:500 13.5px/1.4 PdInter,Inter,system-ui,sans-serif}
        .lp-falta b{display:block;margin-bottom:4px;font-weight:800}
        .lp-falta li{margin:2px 0 2px 16px}
        .lp-note{display:block;margin-top:10px;font:500 12.5px/1.4 PdInter,Inter,system-ui,sans-serif;color:var(--lp-mu)}
        .lp-g2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
        .lp-b2{height:50px;border-radius:14px;border:1.5px solid var(--lp-bd);background:#FFFFFF;color:var(--lp-ink);font:700 14px PdInter,Inter,system-ui,sans-serif;cursor:pointer}
        .lp-prim{display:block;width:100%;height:50px;border:0;border-radius:14px;background:var(--lp-o);color:#FFFFFF;font:800 15.5px PdInter,Inter,system-ui,sans-serif;cursor:pointer}
        .lp-ghost{display:block;width:100%;margin-top:8px;height:48px;border:1.5px solid var(--lp-bd);border-radius:14px;background:#FFFFFF;color:#1F1A17;font:800 15px PdInter,Inter,system-ui,sans-serif;cursor:pointer}
        .lp-mini{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;border:1.5px solid var(--lp-bd);background:#FFFFFF;margin:0 0 14px}
        .lp-mini span{flex:1 1 0%;min-width:0;font:500 14px/1.35 PdInter,Inter,system-ui,sans-serif;color:var(--lp-ink)}
        .lp-chip{flex:0 0 auto;height:38px;padding:0 12px;border-radius:12px;border:1.5px solid var(--lp-bd);background:#FFFFFF;color:#1F1A17;font:800 13px PdInter,Inter,system-ui,sans-serif;cursor:pointer}
      </style><div class="lpw">`;
      const fin=()=>({body:h+'</div>'});
      const falta=a=>(a||[]).length?`<div class="lp-falta"><b>Falta revisar</b><ul style="margin:0;padding:0">${a.map(x=>`<li>${E(x)}</li>`).join('')}</ul></div>`:'';
      const acciones=(t1)=>`<button type="button" class="lp-prim" data-sa="abrir">Abrir el pedido</button><div class="lp-g2"><button type="button" class="lp-b2" data-sa="corr">${t1}</button><button type="button" class="lp-b2" data-sa="editar">Editar a mano</button></div>`;
      /* ===== Resultado: pedido actualizado ===== */
      if(f.res&&f.res.ok&&f.res.actualizado){const r=f.res;
        h+=`<div class="lp-ok"><div class="lp-okh"><span class="lp-ic">${I.check}</span><span><span class="lp-h1">Pedido actualizado</span><span class="lp-code">${E(r.codigo||'')}</span></span></div><div class="lp-okb">${E(r.resumen||'')}`+
          ((r.cambios||[]).length?`<div style="margin-top:10px;font-size:14px;color:#1F6F43"><b>Cambió:</b> ${(r.cambios||[]).map(E).join(' · ')}</div>`:'')+falta(r.faltantes)+
          `<span class="lp-note">Si ya tiene motorizado, le llegó el aviso del cambio.</span></div></div>`;
        h+=acciones('Otro cambio')+`<button type="button" class="lp-ghost" data-sa="otro">+ Pedido nuevo</button>`;
        return fin()}
      /* ===== Resultado: pedido creado ===== */
      if(f.res&&f.res.ok){const r=f.res;const asg=/^(\u2705|Asignado)/.test(r.asignacion||'');
        h+=`<div class="lp-ok"><div class="lp-okh"><span class="lp-ic">${I.check}</span><span><span class="lp-h1">Pedido creado</span><span class="lp-code">${E(r.codigo||'')}</span></span></div><div class="lp-okb">${E(r.resumen||'')}`+falta(r.faltantes)+
          (r.asignacion?`<div style="margin-top:10px;font-weight:800;color:${asg?'#1F6F43':'#9A3412'}">${E(r.asignacion)}</div>`:'')+
          `<span class="lp-note">${asg?'El motorizado ya lo ve. Lo que falta lo ves solo tú.':'Revísalo, pon el precio y asígnale motorizado. Lo que falta lo ves solo tú (el motorizado no lo ve).'}</span></div></div>`;
        if(r.sugerir_cliente&&!f.scOk){const sc=r.sugerir_cliente;
          h+=`<div class="lp-card" style="border-color:#F4D38B;background:#FFFCF3"><div class="lp-ch" style="justify-content:flex-start"><span class="lp-ic" style="background:#FFF1CC;color:#B45309;flex-basis:36px;width:36px;height:36px;border-radius:12px">${I.user}</span><b style="font:800 16px PdInter,Inter,system-ui,sans-serif;color:#1F1A17">${sc.nombre?E(sc.nombre)+' no está en tus clientes':'¿Quién recibe el pedido?'}</b></div><span style="display:block;margin:0 0 10px;font:500 13.5px/1.4 PdInter,Inter,system-ui,sans-serif;color:#6B5E55">Copia su número o su ubicación (Maps → Compartir → Copiar URL) y toca <b>Pegar</b>. Se guarda en Clientes y la próxima vez la IA lo encuentra solo con su nombre.</span>`+
            `<div class="fld"><label for="scNom">Nombre</label><input id="scNom" maxlength="80" value="${E(f.scNom||'')}" data-in="sf:scNom"></div>`+
            `<div class="fld"><label for="scTel">Celular</label><input id="scTel" type="tel" inputmode="numeric" maxlength="15" placeholder="9 dígitos" value="${E(f.scTel||'')}" data-in="sf:scTel"></div>`+
            `<div class="fld"><label for="scUbi">Ubicación (opcional)</label><div class="pdmcSlot" data-k="in" data-maps="sf:scUbi" data-dir="sf:scDir" data-tit="Ubicación"></div><input id="scUbi" type="hidden" value="${E(f.scUbi||'')}" data-in="sf:scUbi"></div>`+
            `<div class="fld"><label for="scDir">Dirección (opcional)</label><input id="scDir" maxlength="200" value="${E(f.scDir||'')}" data-in="sf:scDir"></div>`+
            (agendaOk()?`<button type="button" class="lp-b2" style="width:100%;margin-top:2px" data-sa="scagenda">Elegir de mis contactos</button>`:'')+`<div class="lp-g2" style="margin-top:8px"><button type="button" class="lp-b2" data-sa="scpegar">Pegar</button><button type="button" class="lp-b2" style="background:#C4410C;border-color:#C4410C;color:#FFFFFF" data-sa="scguardar"${f.scGuardando?' disabled':''}>${f.scGuardando?'Guardando…':'Guardar'}</button></div></div>`}
        if(r.celular&&r.celular.telefono)h+=`<div class="lp-mini"><span><b>${E(r.celular.nombre||'')}</b> · ${E(r.celular.telefono)}${f.scOk?'<br><small style="color:#1F6F43;font-weight:700">Guardado en Clientes</small>':''}</span><button type="button" class="lp-chip" data-sa="vcf">A mi celular</button></div>`;
        h+=acciones('Corregir con IA')+`<button type="button" class="lp-ghost" data-sa="otro">+ Compartir otro pedido</button>`;
        return fin()}
      /* ===== Encabezado ===== */
      if(f.corr)h+=`<div class="lp-hero cambio"><div class="lp-ht"><span class="lp-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/></svg></span><span><span class="lp-h1">Cambios para ${E(f.corr.codigo||'')}</span><span class="lp-h2">Escribe, dicta o comparte lo que cambió o faltaba: otro pago, una ubicación, productos de más… La IA cambia solo eso.</span></span></div><div style="display:flex;gap:16px;flex-wrap:wrap"><button type="button" class="lp-help" data-sa="abrircorr">Ver el pedido ${E(f.corr.codigo||'')}</button><button type="button" class="lp-help" data-sa="nocorr">Mejor es un pedido nuevo</button></div></div>`;
      else{
      /* ===== Opcional: quién escribe ===== */
      {const ab=f.verOpc===undefined?!!(String(f.nom||'').trim()||String(f.tel||'').trim()):f.verOpc;
        h+=`<div class="lp-card"><button type="button" class="lp-acc${ab?' on':''}" data-sa="vopc"><span class="lp-ai">${I.user}</span><span><b>¿Quién te escribió?</b><small>${String(f.nom||'').trim()?E(f.nom):'Opcional · cliente o negocio aliado'}</small></span>${I.chev}</button>`+
          (ab?`<div style="margin-top:12px"><div class="fld"><label for="lpNom">Cliente o negocio aliado</label><input id="lpNom" maxlength="80" autocomplete="off" placeholder="Nombre o celular del cliente" value="${E(f.nom)}" data-in="sf:nom"><div id="lpNomSug" style="display:grid;gap:6px;margin:8px 0 6px">${f.nomOk?'':lpSug(f.nom)}</div></div><div class="fld"><label for="lpTel">Su teléfono</label><input id="lpTel" type="tel" inputmode="numeric" maxlength="12" placeholder="9 dígitos" value="${E(f.tel)}" data-in="sf:tel"></div><span class="lp-note" style="margin-top:0">Si es un negocio aliado, se recoge en su local y la tarjeta de contacto que compartas será quien recibe.</span></div>`:'')+`</div>`}
        let ul=null;try{ul=JSON.parse(localStorage.getItem('pdLpUltimo')||'null')}catch(_){}
        if(ul&&Date.now()-ul.t<60*60e3&&(String(f.txt||'').trim()||f.imgs.length))h+=`<div class="lp-mini"><span>¿Esto es un cambio del pedido <b>${E(ul.codigo)}</b>${ul.cli?' de '+E(ul.cli):''}?</span><button type="button" class="lp-chip" data-sa="usarult">Sí, aplicarlo</button></div>`}
      /* ===== Avisos ===== */
      if(f.res&&!f.res.ok&&f.res.duplicado){const d=f.res.duplicado;
        h+=`<div class="lp-alert inf" style="flex-direction:column;gap:6px"><div style="display:flex;gap:8px;align-items:center">${I.warn}<b style="font-size:15.5px">Parece el mismo pedido ${E(d.codigo||'')}</b></div><span>${E(d.detalle||'')}</span><span style="font-size:13px;opacity:.85">No creé otro para que no quede repetido.</span>`+
          `<button type="button" class="lp-prim" style="margin-top:6px;background:#B45309" data-sa="dupcorr">Es un cambio: aplicarlo a ${E(d.codigo||'')}</button><div class="lp-g2" style="width:100%"><button type="button" class="lp-b2" data-sa="dupabrir">Ver ${E(d.codigo||'')}</button><button type="button" class="lp-b2" data-sa="dupnuevo">Es otro: crearlo</button></div></div>`}
      else if(f.res&&!f.res.ok)h+=`<div class="lp-alert err">${I.warn}<span>${E(f.res.motivo||f.res.error||'No se pudo leer el pedido.')}</span></div>`;
      /* ===== Redactor ===== */
      const hay=!!(String(f.txt||'').trim()||f.imgs.length);
      const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const PG=!!(navigator.clipboard&&navigator.clipboard.readText);
      h+=`<div class="lp-card"><div class="lp-ch"><span class="lp-ct">${f.corr?'Qué cambió':'El pedido'}</span>${hay?`<button type="button" class="lp-link" data-sa="otro">Empezar de cero</button>`:''}</div>`+
        `<textarea id="lpTx" class="lp-ta" rows="6" maxlength="8000" placeholder="${f.corr?'Ej.: ahora paga en efectivo y agrega una gaseosa':'Pega aquí el mensaje del cliente o dicta el pedido…'}" data-in="sf:txt">${E(f.txt)}</textarea>`;
      if(f.imgs.length)h+=`<div class="lp-thumbs">${f.imgs.map((x,i)=>`<div class="lp-th"><img src="${x.prev}" alt="Captura ${i+1}"><button type="button" data-sa="qimg:${i}" aria-label="Quitar captura">×</button></div>`).join('')}</div>`;
      h+=`<div class="lp-tools">`+
        (SR?`<button type="button" class="lp-tool${f.oye?' rec':''}" data-sa="dictar"><i class="lp-ti">${I.mic}</i>${f.oye?'Escuchando…':'Dictar'}</button>`:`<span class="lp-tool off"><i class="lp-ti">${I.mic}</i>Dictar</span>`)+
        (PG?`<button type="button" class="lp-tool" data-sa="pegar"><i class="lp-ti">${I.clip}</i>Pegar</button>`:`<span class="lp-tool off"><i class="lp-ti">${I.clip}</i>Pegar</span>`)+
        (f.imgs.length<4?`<label class="lp-tool"><i class="lp-ti">${I.img}</i>Captura${f.imgs.length?' ('+f.imgs.length+'/4)':''}<input type="file" accept="image/*" multiple data-in="lpimg" style="position:absolute;width:1px;height:1px;opacity:0;overflow:hidden"></label>`:`<span class="lp-tool off"><i class="lp-ti">${I.img}</i>4/4</span>`)+(agendaOk()?`<button type="button" class="lp-tool" data-sa="agenda"><i class="lp-ti">${I.user}</i>Contacto</button>`:'')+`</div>`;
      if(!f.corr&&!hay&&!f.oye)h+=`<div class="lp-tip"><span>Puedes dictar: «Recoge un pedido en La Pera Madura de la Arequipa y llévaselo a Esther Navarro, ya está pagado, delivery 7».</span></div>`;
      if(hay&&!f.corr)h+=`<span class="lp-note" style="margin-top:8px">Si compartes otro mensaje, ubicación o captura, se suma aquí al mismo pedido.</span>`;
      h+=`</div>`;
      /* ===== Botón principal ===== */
      h+=`<button type="button" class="lp-cta${hay||f.leyendo?'':' vacio'}" data-sa="leer"${f.leyendo?' disabled':''}>${f.leyendo?`<span class="lp-spin"></span>${f.corr?'Aplicando el cambio…':'La IA está leyendo…'}`:`${I.spark}${f.corr?'Aplicar cambio a '+E(f.corr.codigo||''):'Armar pedido con IA'}`}</button>`;
      if(!f.leyendo)h+=`<span class="lp-foot">Tú revisas antes de asignar · el motorizado no ve las notas de la IA</span>`;
      if(!f.corr&&!f.leyendo)h+=`<div class="lp-card"><span class="lp-ct" style="display:block">¿Prefieres crearlo a mano?</span><div class="lp-mn"><button type="button" data-sa="mano:compra"><i><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg></i>Compra</button><button type="button" data-sa="mano:recojo y entrega"><i><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg></i>Recojo</button><button type="button" data-sa="mano:encomienda"><i><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg></i>Encomienda</button></div></div><div style="height:76px"></div>`;
      return fin()},
    async a(x){const f=lpF();
      if(x.startsWith('qimg:')){f.imgs.splice(+x.slice(5),1);return}
      if(x.startsWith('mano:')){const k5=x.slice(5),wt={'recojo y entrega':'recojo',compra:'compra',encomienda:'encomienda'}[k5];if(wt){abrirWebSvc(wt);return}svcNuevo(k5);volverIA=true;return}
        if(x.startsWith('lpcli:')){const id=x.slice(6);const c=nsNegs().concat((C2.cli&&C2.cli.data)||[]).find(z=>String(z.id)===id);if(c){f.nom=cliN(c);const t=dig(cliT(c)).replace(/^51(?=9\d{8}$)/,'');f.tel=t||f.tel||'';f.nomOk=true}return}if(x==='vayuda'){f.verAyuda=!f.verAyuda;return}if(x==='vopc'){const ab=f.verOpc===undefined?!!(String(f.nom||'').trim()||String(f.tel||'').trim()):f.verOpc;f.verOpc=!ab;return}
        if(x==='dupcorr'||x==='dupnuevo'){const d=(f.res||{}).duplicado;if(!d)return;if(x==='dupcorr')f.corr={id:d.pedido_id,codigo:d.codigo};else f.forzar=true;f.res=null;return SEC[LP_K].a('leer')}
        if(x==='dupabrir'){const d=(f.res||{}).duplicado;if(d&&d.pedido_id)abrirPedido(d.pedido_id);return}
        if(x==='agenda'){let sel;try{sel=await agendaElegir(false)}catch(e){if(e&&e.name!=='AbortError')mal(e.message||String(e));return}const c=sel&&sel[0];if(!c)return;
          f.txt=[String(f.txt||'').trim(),'Contacto: '+[c.nombre,c.tel,c.dir].filter(Boolean).join(' · ')].filter(Boolean).join('\n');lpGuardar();return}
        if(x==='scagenda'){let sel;try{sel=await agendaElegir(false)}catch(e){if(e&&e.name!=='AbortError')mal(e.message||String(e));return}const c=sel&&sel[0];if(!c)return;
          if(c.nombre)f.scNom=c.nombre;if(c.tel)f.scTel=c.tel;if(c.dir&&!String(f.scDir||'').trim())f.scDir=c.dir;return}
        if(x==='scpegar'){let t='';try{t=String(await navigator.clipboard.readText()||'').trim()}catch(_){mal('No pude leer lo copiado. Mantén presionado el campo y toca Pegar.');return}if(!t){mal('No hay nada copiado.');return}
          const lk=t.match(/https?:\/\/\S+/);const dg=t.replace(/\D/g,'');const n9=dg.length===11&&dg.startsWith('51')?dg.slice(2):dg.length>=9?dg.slice(-9):'';
          if(lk&&/goo\.gl|google\.|maps/i.test(lk[0]))f.scUbi=lk[0];else if(n9.length===9&&/^9/.test(n9)&&dg.length<=13)f.scTel=n9;else if(!f.scNom.trim()&&t.length<60)f.scNom=t;else f.scDir=t.slice(0,200);return}
        if(x==='scguardar'){if(f.scGuardando)return;const r=f.res||{},sc=r.sugerir_cliente||{};const t=d9(f.scTel||'');
          if(String(f.scNom||'').trim().length<3){mal('Escribe el nombre.');return}if(t.length!==9){mal('El celular debe tener 9 dígitos.');return}
          f.scGuardando=true;key='';pintar();
          try{const {data,error}=await D().functions.invoke('whatsapp-compartido',{body:{registrar_cliente:{nombre:f.scNom.trim(),telefono:t,ubicacion:(f.scUbi||'').trim(),direccion:(f.scDir||'').trim(),pedido_id:r.pedido_id,rol:sc.rol,lado:sc.lado}}});
            let m='';if(error){try{const c=error.context;if(c&&c.json){const j=await c.clone().json();m=j&&(j.error||j.message)||''}}catch(_){}mal(m||error.message||'No se pudo guardar.');return}
            if(!data||!data.ok){mal((data&&data.error)||'No se pudo guardar.');return}
            f.scOk=true;r.celular=data.cliente;ok(data.sin_coordenadas?'Cliente guardado (revisa la ubicación: no pude leer el punto del link)':'Cliente guardado y pedido completado');try{window.loadOrders&&window.loadOrders()}catch(_){}
          }finally{f.scGuardando=false}return}
        if(x==='vcf'){const c=(f.res||{}).celular;if(!c||!c.telefono)return;const es=v=>String(v||'').replace(/([\\,;])/g,'\\$1').replace(/\r?\n/g,' ');
          const v=['BEGIN:VCARD','VERSION:3.0','FN:'+es(c.nombre),'N:'+es(c.nombre)+';;;;','TEL;TYPE=CELL:+51'+c.telefono,c.direccion?'ADR;TYPE=HOME:;;'+es(c.direccion)+';Piura;;;Perú':'',c.ubicacion?'URL:'+c.ubicacion:'',c.ubicacion?'NOTE:Ubicación: '+es(c.ubicacion):'','END:VCARD'].filter(Boolean).join('\r\n')+'\r\n';
          const nm=(String(c.nombre||'contacto').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_|_$/g,'')||'contacto')+'.vcf';
          const fl=new File([v],nm,{type:'text/x-vcard'});
          const a=document.createElement('a');a.href=URL.createObjectURL(fl);a.download=nm;document.body.appendChild(a);a.click();setTimeout(()=>{try{URL.revokeObjectURL(a.href)}catch(_){}a.remove()},5000);ok('Descargado: tócalo y elige Contactos para guardarlo');return}
        if(x==='pegar'){let t='';try{t=String(await navigator.clipboard.readText()||'').trim()}catch(_){mal('No pude leer lo copiado. Mantén presionado el cuadro de texto y toca Pegar.');return}if(!t){mal('No hay nada copiado. En Google Maps toca Compartir → Copiar URL.');return}f.txt=[String(f.txt||'').trim(),t].filter(Boolean).join('\n');lpGuardar();return}if(x==='dictar'){if(f._rec){const r0=f._rec;try{r0.stop()}catch(_){}setTimeout(()=>{if(f._rec===r0){f._rec=null;f.oye=false;key='';pintar()}},1500);return}
        const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){mal('Este teléfono no permite dictar aquí. Usa el micrófono del teclado.');return}
        const rec=new SR();rec.lang='es-PE';rec.interimResults=true;rec.continuous=true;const base=String(f.txt||'').trim();let fin='';let tmo=null;const espera=()=>{clearTimeout(tmo);tmo=setTimeout(()=>{try{rec.stop()}catch(_){}setTimeout(()=>{if(f._rec===rec){f._rec=null;f.oye=false;key='';pintar()}},1500)},12000)};espera();
        rec.onresult=ev=>{espera();let tmp='';for(let i=ev.resultIndex;i<ev.results.length;i++){const t=ev.results[i][0].transcript;if(ev.results[i].isFinal)fin+=t+' ';else tmp+=t}
          f.txt=[base,(fin+tmp).trim()].filter(Boolean).join('\n');const ta=root&&root.getElementById('lpTx');if(ta)ta.value=f.txt};
        rec.onerror=ev=>{if(ev&&ev.error==='not-allowed')mal('Permite el micrófono para dictar.');else if(ev&&ev.error&&ev.error!=='no-speech'&&ev.error!=='aborted')mal('No se pudo dictar: '+ev.error)};
        rec.onend=()=>{clearTimeout(tmo);f._rec=null;f.oye=false;try{lpGuardar()}catch(_){}key='';pintar()};
        try{rec.start();f._rec=rec;f.oye=true}catch(e){mal('No se pudo usar el micrófono.')}
        return}
      if(x==='otro'){SF[LP_K]={};lpGuardar();return}
      if(x==='corr'){const r=f.res||{};SF[LP_K]={txt:'',tel:'',nom:'',imgs:[],corr:{id:r.pedido_id,codigo:r.codigo}};return}
      if(x==='nocorr'){f.corr=null;return}
      if(x==='abrircorr'){const id=f.corr&&f.corr.id;if(f._rec){try{f._rec.stop()}catch(_){}}SF[LP_K]={};lpGuardar();if(id)abrirPedido(id);return}
      if(x==='usarult'){let ul=null;try{ul=JSON.parse(localStorage.getItem('pdLpUltimo')||'null')}catch(_){}if(ul)f.corr={id:ul.id,codigo:ul.codigo};return}
      if(x==='editar'){const id=f.res&&f.res.pedido_id;if(id&&window.pdAdmEditarPedido)window.pdAdmEditarPedido(id);return}
      if(x==='abrir'){const id=f.res&&f.res.pedido_id;SF[LP_K]={};lpGuardar();if(id)abrirPedido(id);return}
      if(x==='leer'){if(f.leyendo)return;if(f._rec){try{f._rec.stop()}catch(_){}f._rec=null;f.oye=false}if(!f.txt.trim()&&!f.imgs.length){mal('Pega el mensaje o agrega una captura.');return}
        const t=d9(f.tel);if(f.tel.trim()&&t.length!==9){mal('El teléfono debe tener 9 dígitos.');return}
        f.leyendo=true;f.res=null;key='';pintar();
        try{const {data,error}=await D().functions.invoke('whatsapp-compartido',{body:{forzar_nuevo:!!f.forzar,texto:f.txt,telefono:t,nombre:f.nom.trim(),pedido_id:f.corr?f.corr.id:undefined,imagenes:f.imgs.map(i=>({media_type:i.media_type,data:i.data}))}});
          let r=data;if(error){let m='';try{const c=error.context;if(c&&c.json){const j=await c.clone().json();m=j&&(j.error||j.message)||''}}catch(_){}r={ok:false,error:m||error.message||'No se pudo conectar.'}}
          f.forzar=false;f.res=r||{ok:false,error:'Sin respuesta'};if(f.res.ok){f.scOk=false;f.scGuardando=false;{const sc=f.res.sugerir_cliente||{};f.scNom=sc.nombre||'';f.scTel=sc.telefono||'';f.scUbi=sc.ubicacion||'';f.scDir=sc.direccion||''}try{localStorage.removeItem(LP_B);localStorage.setItem('pdLpUltimo',JSON.stringify({id:f.res.pedido_id,codigo:f.res.codigo,cli:f.nom||'',t:Date.now()}))}catch(_){}f.corr=null;try{window.loadOrders&&window.loadOrders()}catch(_){}}
        }finally{f.leyendo=false}
        return}}};
  window.pdAdmCorregirIA=(id,cod)=>{SF[LP_K]={txt:'',tel:'',nom:'',imgs:[],corr:{id,codigo:cod||('#'+String(id).replace(/-/g,'').slice(0,8).toUpperCase())}};try{if(window.PdPasos&&PdPasos.isOpen())PdPasos.close()}catch(_){}abrirSec(LP_K)};
  /* Al abrir desde «Compartir» de WhatsApp: sw.js guardó el texto y las imágenes en la caché «pd-compartir» */
  (function lpCompartido(){let u;try{u=new URL(location.href)}catch(_){return}if(!u.searchParams.has('compartir'))return;
    u.searchParams.delete('compartir');try{history.replaceState(history.state,'',u.pathname+(u.search||'')+u.hash)}catch(_){}
    (async()=>{let txt='',files=[];
      try{const c=await caches.open('pd-compartir');const r=await c.match('/__pd_compartir/datos');if(r){const j=await r.json();txt=[j.title,j.text,j.url,...(j.vcf||[]).map(lpVcf)].filter(Boolean).join('\n').trim();
        for(let i=0;i<(j.n||0);i++){const ri=await c.match('/__pd_compartir/img'+i);if(ri){const b=await ri.blob();files.push(new File([b],'captura'+i,{type:b.type||'image/jpeg'}))}}}
        await caches.delete('pd-compartir')}catch(_){}
      if(!txt){try{txt=[u.searchParams.get('title'),u.searchParams.get('text'),u.searchParams.get('url')].filter(Boolean).join('\n')}catch(_){}}
      let n=0;const esperar=()=>{n++;let v=false;try{v=visible()}catch(_){}if(!v){if(n<240)setTimeout(esperar,500);return}
        const prev=SF[LP_K]&&!(SF[LP_K].res&&SF[LP_K].res.ok)&&(String(SF[LP_K].txt||'').trim()||(SF[LP_K].imgs||[]).length)?SF[LP_K]:lpLeerB();
        SF[LP_K]=prev?{txt:[String(prev.txt||'').trim(),txt].filter(Boolean).join('\n'),tel:prev.tel||'',nom:prev.nom||'',imgs:(prev.imgs||[]).slice(0,4),corr:prev.corr||null}:{txt,tel:'',nom:'',imgs:[]};
        /* Si solo llegó una ubicación, un número o un contacto (sin capturas), es un dato del último pedido: se marca como cambio */
        if(!prev&&!files.length){const sinLink=txt.replace(/https?:\/\/\S+/g,'').replace(/[\d\s+()-]/g,'').trim();const soloDato=(/https?:\/\/\S*(goo\.gl|google\.|maps)/i.test(txt)||/\d{9}/.test(txt.replace(/\D/g,'')))&&sinLink.length<60;
          let ul=null;try{ul=JSON.parse(localStorage.getItem('pdLpUltimo')||'null')}catch(_){}if(soloDato&&ul&&Date.now()-ul.t<2*60*60e3)SF[LP_K].corr={id:ul.id,codigo:ul.codigo}}
        lpGuardar();abrirSec(LP_K);if(files.length)lpAgregar(files).then(lpGuardar)};
      esperar()})()})();

  /* --- WhatsApp con IA: la IA lee en silencio el WhatsApp de Pidemás y arma pedidos (función whatsapp-procesar) --- */
  const waSw=(on,sa,lbl)=>`<button type="button" class="sw${on?' on':''}" role="switch" aria-checked="${on}" aria-label="${E(lbl)}" data-sa="${sa}" style="position:relative;flex:0 0 52px;width:52px;height:32px;border-radius:999px;border:0;background:${on?'#C4410C':'#EADFD6'};cursor:pointer"><span style="position:absolute;top:3px;left:${on?23:3}px;width:26px;height:26px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 3px rgba(31,26,23,.25)"></span></button>`;
  const waFila=(t,s,der)=>`<div class="cd"><div class="row"><div style="flex:1 1 0%"><b style="display:block;font-size:16px">${t}</b><span style="font-size:13px;color:#6B5E55">${s}</span></div>${der}</div></div>`;
  const waRes=m=>{const r=m.ia_resultado||{};if(!m.procesado)return 'Esperando que termine de escribir…';if(r.omitido)return 'No leído: '+r.omitido;
    if(m.pedido_id)return (r.accion==='actualizar'?'Actualizó el pedido ':'Creó el pedido ')+'#'+String(m.pedido_id).replace(/-/g,'').slice(0,8).toUpperCase();return 'Sin pedido (conversación)'};
  SEC['whatsapp con ia']={g:'Configuración',t:'WhatsApp con IA',rf:1,
    load:async()=>{const [a,e,m,n]=await Promise.all([
        D().from('ajustes_pidemas').select('valor').eq('clave','whatsapp_ia').maybeSingle(),
        D().from('whatsapp_ia_excluidos').select('*').order('creado_en',{ascending:false}),
        D().from('whatsapp_mensajes').select('telefono,nombre_perfil,texto,enviado_en,procesado,ia_resultado,pedido_id').eq('direccion','entrante').order('enviado_en',{ascending:false}).limit(15),
        D().rpc('wa_enviados_mes')]);
      if(a.error)throw a.error;if(e.error)throw e.error;
      return {cfg:Object.assign({activo:true,respetar_horario:true,preguntar_faltantes:true,aviso_en_camino:true,limite_mensual:950},(a.data&&a.data.valor)||{}),exc:e.data||[],msj:m.data||[],mes:Number(n&&n.data)||0}},
    v(){const k='whatsapp con ia',c=datos(k,this.load),f=SF[k];f.tel=f.tel||'';f.nom=f.nom||'';if(!c.data)return {body:cargando(c)};const {cfg,exc,msj}=c.data;
      let hoy='';try{const h=window.pdHorarioDia&&window.pdHorarioDia();hoy=h&&window.pdHoraTxt?'Hoy lee de '+window.pdHoraTxt(h.abre)+' a '+window.pdHoraTxt(h.ultimo+30):'Hoy Pidemás no atiende: no lee mensajes'}catch(_){}
      let h=U.note('La IA lee en silencio los mensajes que llegan al WhatsApp de Pidemás y arma el pedido para que tú lo revises, pongas el precio y asignes. Solo le escribe al cliente si activas los mensajes automáticos de abajo.');
      h+=waFila(cfg.activo?'IA activada':'IA apagada',cfg.activo?'Arma pedidos con los mensajes nuevos':'Los mensajes llegan a tu WhatsApp, pero no se arman pedidos',waSw(cfg.activo,'on','IA activada'));
      h+=waFila('Solo en el horario de Pidemás',cfg.respetar_horario?(hoy||'Usa el horario de Más → Horario de Pidemás'):'Lee mensajes a cualquier hora',waSw(cfg.respetar_horario,'hor','Solo en el horario de Pidemás'));
      const lim=Number(cfg.limite_mensual)||950,pct=Math.min(100,Math.round(c.data.mes*100/1000));
      h+=`<div class="lbl">Mensajes automáticos al cliente</div>`+U.note('Meta regala 1,000 mensajes al mes. Solo se envían si el cliente escribió en las últimas 24 h, máximo 1 pregunta y 1 aviso por pedido. Al llegar a '+lim+' se dejan de enviar solos, para que nunca te cobren.');
      h+=`<div class="cd"><div class="row"><div style="flex:1 1 0%"><b style="display:block;font-size:16px">${c.data.mes} de 1,000 gratis este mes</b><span style="font-size:13px;color:#6B5E55">${c.data.mes>=lim?'Tope alcanzado: ya no se envían mensajes automáticos este mes':'Se reinicia el día 1 de cada mes'}</span></div></div><div style="height:8px;border-radius:999px;background:#F1E4DA;margin-top:10px;overflow:hidden"><div style="height:100%;width:${pct}%;background:${c.data.mes>=lim?'#B42318':'#C4410C'}"></div></div></div>`;
      h+=waFila('Pedir lo que falta','La IA manda 1 mensaje con los datos que faltan',waSw(cfg.preguntar_faltantes,'preg','Pedir lo que falta'));
      h+=waFila('Aviso «va en camino»','Se envía solo cuando el motorizado sale',waSw(cfg.aviso_en_camino,'cam','Aviso va en camino'));
      h+=`<div class="lbl">Números que la IA no lee</div>`+U.note('Por ejemplo familia, proveedores, motorizados o negocios afiliados. Sus mensajes llegan normal a tu WhatsApp.');
      h+=`<div class="cd"><div class="fld"><label for="iaT">Número</label><input id="iaT" type="tel" inputmode="numeric" maxlength="12" placeholder="9 dígitos" value="${E(f.tel)}" data-in="sf:tel"></div><div class="fld"><label for="iaN">Nombre</label><input id="iaN" maxlength="80" placeholder="De quién es" value="${E(f.nom)}" data-in="sf:nom"></div><button type="button" class="b o" data-sa="add">${IC.x}No leer este número</button><button type="button" class="b" style="margin-top:8px" data-sa="addall">${IC.group}Excluir motorizados y negocios</button></div>`;
      h+=exc.length?`<div class="cd">${exc.map(x=>fila(E(x.telefono)+(x.nombre?' · '+E(x.nombre):''),E(x.motivo||'')+(x.motivo?' · ':'')+E(fecha(x.creado_en)),`<button type="button" class="b" style="height:38px;padding:0 12px" data-sa="del:${E(x.telefono)}">Quitar</button>`)).join('')}</div>`:vacio('La IA lee todos los números.');
      h+=`<div class="lbl">Últimos mensajes recibidos</div>`;
      h+=msj.length?`<div class="cd">${msj.map(m=>fila(E(d9(m.telefono))+(m.nombre_perfil?' · '+E(m.nombre_perfil):'')+' · '+E(fecha(m.enviado_en)),E(String(m.texto||'').slice(0,90))+'<br><b style="font-size:12px;color:#C4410C">'+E(waRes(m))+'</b>')).join('')}</div>`:vacio('Aún no llegan mensajes. Se verán aquí cuando el número esté conectado.');
      return {body:h}},
    async a(x){const k='whatsapp con ia',c=C2['s:'+k],f=SF[k];
      if(x==='on'||x==='hor'||x==='preg'||x==='cam'){const v=Object.assign({},c.data.cfg),cl={on:'activo',hor:'respetar_horario',preg:'preguntar_faltantes',cam:'aviso_en_camino'}[x];v[cl]=!v[cl];
        const q=await D().from('ajustes_pidemas').upsert({clave:'whatsapp_ia',valor:v,actualizado_en:new Date().toISOString()});if(q.error){mal('No se pudo guardar: '+q.error.message);return}c.data.cfg=v;return}
      if(x==='add'){const t=d9(f.tel);if(t.length!==9){mal('Escribe un número de 9 dígitos.');return}
        const q=await D().from('whatsapp_ia_excluidos').upsert({telefono:t,nombre:f.nom.trim()||null,motivo:'Agregado a mano'});if(q.error){mal(q.error.message);return}ok('La IA ya no leerá ese número');f.tel='';f.nom='';recargar(k);return}
      if(x==='addall'){const b=await baseCtl();const L2=[];b.motos.forEach(m=>{const t=d9(m.telefono);if(t.length===9)L2.push({telefono:t,nombre:m.nombre_completo||null,motivo:'Motorizado'})});
        b.negs.forEach(n=>{const t=d9(n.telefono);if(t.length===9&&!L2.some(y=>y.telefono===t))L2.push({telefono:t,nombre:n.nombre||null,motivo:'Negocio'})});
        if(!L2.length){mal('No hay teléfonos de motorizados o negocios registrados.');return}
        const q=await D().from('whatsapp_ia_excluidos').upsert(L2,{onConflict:'telefono',ignoreDuplicates:true});if(q.error){mal(q.error.message);return}ok(L2.length+' números excluidos');recargar(k);return}
      const t=x.split(':')[1];if(!(await conf('¿Volver a leer el número '+t+'?')))return;const q=await D().from('whatsapp_ia_excluidos').delete().eq('telefono',t);if(q.error){mal(q.error.message);return}recargar(k)}};

  /* --- Lugares de compra: centros comerciales, supermercados, mercados… (tabla lugares_compra). La IA de WhatsApp los usa en «Compra» --- */
  const LC_T={polleria:'Pollerías',pizzeria:'Pizzerías',chifa:'Chifas',cevicheria:'Cevicherías',hamburgueseria:'Hamburguesas y comida rápida',restaurante:'Restaurantes',anticucheria:'Anticucherías',parrilla:'Parrillas',sushi:'Sushi y makis',panaderia:'Panaderías y pastelerías',licoreria:'Licorerías',floreria:'Florerías',tienda_departamento:'Tiendas por departamento',libreria:'Librerías',cafeteria:'Cafeterías y heladerías',centro_comercial:'Centros comerciales',supermercado:'Supermercados',mercado:'Mercados',farmacia:'Farmacias',ferreteria:'Ferreterías',otro:'Otros'};
  const LC_T1={polleria:'Pollería',pizzeria:'Pizzería',chifa:'Chifa',cevicheria:'Cevichería',hamburgueseria:'Hamburguesas / comida rápida',restaurante:'Restaurante',anticucheria:'Anticuchería',parrilla:'Parrilla',sushi:'Sushi / makis',panaderia:'Panadería / pastelería',licoreria:'Licorería',floreria:'Florería',tienda_departamento:'Tienda por departamento',libreria:'Librería',cafeteria:'Cafetería / heladería',centro_comercial:'Centro comercial',supermercado:'Supermercado',mercado:'Mercado',farmacia:'Farmacia',ferreteria:'Ferretería',otro:'Otro'};
  /* teléfono de un lugar: celular (9 dígitos que empiezan en 9) → Llamar y WhatsApp; fijo (073…) → solo Llamar */
  const lcTel=t=>{let d=String(t||'').replace(/\D/g,'');if(!d)return '<span style="font-size:13.5px;color:#6B5E55">Sin teléfono</span>';
    if(d.length===11&&d.startsWith('51'))d=d.slice(2);const cel=d.length===9&&d.startsWith('9');const fijo=!cel&&d.replace(/^0/,'');
    const bt='flex:1 1 0%;height:46px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:14px;font-weight:700;font-size:15px;text-decoration:none;';
    const call=`<a href="tel:+51${cel?d:fijo}" style="${bt}background:#FFFFFF;border:1.5px solid #F1E4DA;color:#1F1A17">${(U.I&&U.I.phone)||''}Llamar</a>`;
    const wa=cel?`<a href="https://wa.me/51${d}" target="_blank" rel="noopener" style="${bt}background:#E9F6EE;border:1.5px solid #CFEBDA;color:#0F5E2E">${(U.I&&U.I.wa)||''}WhatsApp</a>`:'';
    return `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:14px;color:#6B5E55">${cel?'Celular':'Teléfono fijo · solo llamadas'} · <b style="color:#1F1A17">${E(t)}</b></span><div style="display:flex;gap:8px">${call}${wa}</div></div>`};
  /* --- Registros de cuentas (cómo se registró cada persona) --- */
  const RG_V={google:['Google','#1A73E8','#E8F0FE','G'],facebook:['Facebook','#1877F2','#E7F0FD','f'],phone:['WhatsApp','#15803D','#E6F4EA','W'],email:['Correo y clave','#6B5E55','#F3ECE6','@']};
  const rgV=x=>RG_V[x.via]||RG_V.email;
  const rgRol=r=>{r=String(r||'cliente').toLowerCase();return r==='cliente'?'':r.startsWith('admin')?'Pidemás':r==='motorizado'?'Motorizado':r==='negocio'?'Negocio':r};
  SEC['registros']={g:'Clientes',t:'Registros de cuentas',rf:1,
    load:async()=>{const r=await D().rpc('admin_registros');if(r.error)throw r.error;return r.data||[]},
    v(){const k='registros',c=datos(k,this.load),f=SF[k];f.via=f.via||'todos';f.q=f.q||'';if(!c.data)return {body:cargando(c)};
      const L2=c.data,n=v=>L2.filter(x=>(RG_V[x.via]?x.via:'email')===v).length,sem=L2.filter(x=>Date.now()-new Date(x.creado_en)<7*864e5).length;
      let h=`<div class="cd"><div class="lbl">Resumen</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${Object.keys(RG_V).map(v=>{const q=RG_V[v];return `<div style="border-radius:14px;background:${q[2]};padding:10px 12px"><div style="font-size:22px;font-weight:800;color:${q[1]}">${n(v)}</div><div style="font-size:13px;color:#4A3F38;font-weight:600">${q[0]}</div></div>`}).join('')}</div><span style="font-size:14px;color:#6B5E55">${L2.length} cuentas en total · ${sem} nuevas esta semana</span></div>`;
      h+=`<div class="chW"><div class="chips">${[['todos','Todos · '+L2.length]].concat(Object.keys(RG_V).map(v=>[v,RG_V[v][0]+' · '+n(v)])).map(x=>`<button type="button" class="${f.via===x[0]?'on':''}" data-sa="via:${x[0]}">${E(x[1])}</button>`).join('')}</div></div>`;
      h+=`<div class="fld"><input type="search" placeholder="Buscar por nombre, correo o celular" value="${E(f.q)}" data-in="sf:q" data-vivo="rgL" aria-label="Buscar cuenta"></div>`;
      return {body:h+`<div id="rgL">${this.lista()}</div>`}},
    lista(){const k='registros',c=C2['s:'+k],f=SF[k],q=String(f.q||'').trim().toLowerCase(),qd=dig(q);
      const R=((c&&c.data)||[]).filter(x=>(f.via==='todos'||(RG_V[x.via]?x.via:'email')===f.via)&&(!q||[x.nombre,x.correo].some(y=>String(y||'').toLowerCase().includes(q))||(qd.length>=3&&dig(x.telefono||'').includes(qd))));
      if(!R.length)return vacio(q?'No hay cuentas con «'+f.q+'».':'Aún no hay cuentas con esta forma de entrar.');
      const D2='display:block;font-size:13.5px;color:#6B5E55;line-height:1.35;overflow-wrap:anywhere';
      const pill=v=>`<span style="display:inline-block;font-size:12px;font-weight:700;color:${v[1]};background:${v[2]};border-radius:999px;padding:2px 8px">${E(v[0])}</span>`;
      return `<div class="cd">${R.map(x=>{const v=rgV(x),rol=rgRol(x.rol),t=String(x.telefono||'').replace(/\D/g,'').slice(-9),otras=(x.vias||[]).filter(y=>y!==x.via&&RG_V[y]);
        const nom=x.nombre||(x.correo?String(x.correo).split('@')[0]:'')||(t?'Cliente '+t:'Sin nombre');
        return `<div style="display:flex;gap:12px;align-items:flex-start;padding:12px 0 12px 10px;border-left:4px solid ${v[1]};border-bottom:1px solid #F1E4DA">
          <span style="flex:0 0 44px;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:${v[2]};color:${v[1]};font-weight:800;font-size:17px">${v[3]}</span>
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
            <b style="display:block;font-size:16px;overflow-wrap:anywhere">${E(nom)}</b>
            <div style="display:flex;flex-wrap:wrap;gap:6px">${pill(v)}${otras.map(y=>pill(RG_V[y])).join('')}${rol?`<span style="display:inline-block;font-size:12px;font-weight:700;color:#C4410C;background:#FDEBDF;border-radius:999px;padding:2px 8px">${E(rol)}</span>`:''}${x.activo===false?`<span style="display:inline-block;font-size:12px;font-weight:700;color:#B42318;background:#FDECEA;border-radius:999px;padding:2px 8px">Suspendida</span>`:''}</div>
            ${x.correo?`<span style="${D2}">${E(x.correo)}</span>`:''}${t?`<span style="${D2}">+51 ${E(t)}</span>`:''}${!x.correo&&!t?`<span style="${D2}">Sin datos de contacto</span>`:''}
            <span style="${D2}">Se registró: ${E(fecha(x.creado_en))}</span>
            ${x.ultimo_ingreso?`<span style="${D2}">Última vez: ${E(fecha(x.ultimo_ingreso))}</span>`:''}
            ${x.pedidos?`<span style="${D2}">${x.pedidos} pedido${x.pedidos==1?'':'s'}</span>`:''}
            ${t&&/^9/.test(t)?`<div style="display:flex;gap:8px;margin-top:4px"><a class="b" style="height:38px;padding:0 14px;font-size:14px" href="tel:+51${t}">Llamar</a><a class="b" style="height:38px;padding:0 14px;font-size:14px;color:#15803D" href="https://wa.me/51${t}" target="_blank" rel="noopener">WhatsApp</a></div>`:''}
          </div></div>`}).join('')}</div>`},
    async a(x){const f=SF['registros'],p=x.split(':');if(p[0]==='via'){f.via=p[1];return}}};
  /* --- En línea ahora y visitas de hoy (tienda) --- */
  SEC['en línea']={g:'Clientes',t:'En línea y hoy',rf:1,
    load:async()=>{const f=SF['en línea']||{},hy=dmHoy(),dia=f.dia&&f.dia!==hy?f.dia:null;
      const [r,rs]=await Promise.all([dia?D().rpc('admin_presencia_dia',{p_dia:dia}):D().rpc('admin_presencia'),D().rpc('admin_presencia_resumen')]);if(r.error)throw r.error;
      const L=r.data||[];L.dia=dia;L.res=(rs&&rs.data)||[];return L},
    v(){const k='en línea',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      const hy=dmHoy(),dSel=c.data.dia||null,esHoy=!dSel;
      if(esHoy&&Date.now()-(f._rl||0)>30000){f._rl=Date.now();if(c.t&&Date.now()-c.t>25000)setTimeout(()=>recargar(k),0)}
      const fDia=d=>{if(d===hy)return 'Hoy';const a=new Date(hy+'T12:00:00'),b=new Date(d+'T12:00:00'),n=Math.round((a-b)/864e5);if(n===1)return 'Ayer';return b.toLocaleDateString('es-PE',{weekday:'short',day:'numeric',month:'short'}).replace('.','')};
      const RS=(c.data.res||[]).slice();if(!RS.some(z=>String(z.dia)===hy))RS.unshift({dia:hy,visitas:esHoy?c.data.length:0});
      const chips=`<div style="display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;margin:0 -2px;scrollbar-width:none">${RS.map(z=>{const d=String(z.dia),on=(f.dia||hy)===d;return `<button type="button" data-sa="dia:${d}" style="flex:0 0 auto;border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;border:1px solid ${on?'#C4410C':'#E3CFC2'};background:${on?'#C4410C':'#fff'};color:${on?'#fff':'#4A3F38'}">${E(fDia(d))} · ${Number(z.visitas)||0}</button>`}).join('')}</div>`;
      const L2=c.data,on=L2.filter(x=>x.en_linea),hoy=L2.filter(x=>!x.en_linea),cu=L2.filter(x=>x.usuario_id).length;
      const nom=x=>x.usuario_id?(x.nombre||x.correo||(x.telefono?'+51 '+String(x.telefono).replace(/\D/g,'').slice(-9):'Cliente')):'Visitante sin cuenta';
      const D2='display:block;font-size:13.5px;color:#6B5E55;line-height:1.35;overflow-wrap:anywhere';
      const fil=x=>{const v=x.usuario_id?rgV(x):['Sin cuenta','#8A7B70','#F3ECE6','?'],rol=x.usuario_id?rgRol(x.rol):'',t=String(x.telefono||'').replace(/\D/g,'').slice(-9);
        return `<div style="display:flex;gap:12px;align-items:flex-start;padding:12px 0 12px 10px;border-left:4px solid ${x.en_linea?'#15803D':'#E3CFC2'};border-bottom:1px solid #F1E4DA">
          <span style="position:relative;flex:0 0 44px;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:${v[2]};color:${v[1]};font-weight:800;font-size:17px">${v[3]}${x.en_linea?'<span style="position:absolute;right:-3px;bottom:-3px;width:14px;height:14px;border-radius:50%;background:#16A34A;border:2px solid #fff"></span>':''}</span>
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
            <b style="display:block;font-size:16px;overflow-wrap:anywhere">${E(nom(x))}</b>
            <div style="display:flex;flex-wrap:wrap;gap:6px"><span style="display:inline-block;font-size:12px;font-weight:700;color:${v[1]};background:${v[2]};border-radius:999px;padding:2px 8px">${E(v[0])}</span><span style="display:inline-block;font-size:12px;font-weight:700;color:#4A3F38;background:#F3ECE6;border-radius:999px;padding:2px 8px">${x.movil?'Celular':'Computadora'}</span>${x.app==null?'':`<span style="display:inline-block;font-size:12px;font-weight:700;color:#4A3F38;background:#F3ECE6;border-radius:999px;padding:2px 8px">${x.app?'App instalada':'Desde el navegador'}</span>`}${rol?`<span style="display:inline-block;font-size:12px;font-weight:700;color:#C4410C;background:#FDEBDF;border-radius:999px;padding:2px 8px">${E(rol)}</span>`:''}</div>
            <span style="${D2}">${x.en_linea?'Conectado desde las '+E(hora(new Date(x.primera))):'De '+E(hora(new Date(x.primera)))+' a '+E(hora(new Date(x.ultima)))}</span>
            <span style="${D2}">⏱️ Unos ${Math.max(1,x.minutos||1)} min en la tienda</span>
            ${t&&/^9/.test(t)?`<div style="display:flex;gap:8px;margin-top:4px"><a class="b" style="height:38px;padding:0 14px;font-size:14px" href="tel:+51${t}">Llamar</a><a class="b" style="height:38px;padding:0 14px;font-size:14px;color:#15803D" href="https://wa.me/51${t}" target="_blank" rel="noopener">WhatsApp</a></div>`:''}
          </div></div>`};
      if(!esHoy){const fl=new Date(dSel+'T12:00:00').toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long'});
        let h=`<div class="lbl" style="margin:0 4px">Historial · últimos 45 días</div>`+chips;
        h+=`<div class="cd"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div style="border-radius:14px;background:#FDEBDF;padding:10px 12px"><div style="font-size:24px;font-weight:800;color:#C4410C">${L2.length}</div><div style="font-size:13px;color:#4A3F38;font-weight:600">Visitas</div></div><div style="border-radius:14px;background:#E0EAFF;padding:10px 12px"><div style="font-size:24px;font-weight:800;color:#1D4ED8">${cu}</div><div style="font-size:13px;color:#4A3F38;font-weight:600">Con cuenta</div></div></div><span style="font-size:14px;color:#6B5E55">${E(fl.charAt(0).toUpperCase()+fl.slice(1))}: ${cu} con cuenta · ${L2.length-cu} sin cuenta.</span></div>`;
        h+=`<div class="lbl" style="margin:6px 4px 0">Estuvieron ese día</div>`+(L2.length?`<div class="cd">${L2.map(x=>fil({...x,en_linea:false})).join('')}</div>`:vacio('Nadie entró a la tienda ese día.'));
        return {body:h}}
      let h=`<div class="lbl" style="margin:0 4px">Historial · últimos 45 días</div>`+chips+`<div class="cd"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div style="border-radius:14px;background:#E6F4EA;padding:10px 12px"><div style="font-size:24px;font-weight:800;color:#15803D">${on.length}</div><div style="font-size:13px;color:#4A3F38;font-weight:600">En línea ahora</div></div><div style="border-radius:14px;background:#FDEBDF;padding:10px 12px"><div style="font-size:24px;font-weight:800;color:#C4410C">${L2.length}</div><div style="font-size:13px;color:#4A3F38;font-weight:600">Visitas hoy</div></div></div><span style="font-size:14px;color:#6B5E55">Hoy: ${cu} con cuenta · ${L2.length-cu} sin cuenta. Se actualiza solo cada 30 segundos.</span></div>`;
      h+=`<div class="lbl" style="margin:6px 4px 0">En línea ahora</div>`+(on.length?`<div class="cd">${on.map(fil).join('')}</div>`:vacio('Nadie tiene la tienda abierta en este momento.'));
      h+=`<div class="lbl" style="margin:6px 4px 0">Estuvieron hoy</div>`+(hoy.length?`<div class="cd">${hoy.map(fil).join('')}</div>`:vacio('Todavía no hay más visitas hoy.'));
      return {body:h}},
    async a(x){const k='en línea';if(String(x).startsWith('dia:')){const d=String(x).slice(4);SF[k].dia=d===dmHoy()?null:d;SF[k]._rl=Date.now();recargar(k)}}};
  /* --- Negocios conectados (panel de negocio abierto) --- */
  SEC['negocios en línea']={g:'Negocios',t:'Negocios en línea',rf:1,
    load:async()=>{const f=SF['negocios en línea']||{},hy=dmHoy(),dia=f.dia&&f.dia!==hy?f.dia:null;
      const [r,rd,rs]=await Promise.all([D().rpc('admin_presencia_negocios'),dia?D().rpc('admin_presencia_negocios_dia',{p_dia:dia}):Promise.resolve({data:null}),D().rpc('admin_presencia_negocios_resumen')]);if(r.error)throw r.error;if(rd&&rd.error)throw rd.error;
      const L=r.data||[];L.dia=dia;L.D=rd&&rd.data||null;L.res=(rs&&rs.data)||[];return L},
    v(){const k='negocios en línea',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      const hy=dmHoy(),dSel=c.data.dia||null;
      if(!dSel&&Date.now()-(f._rl||0)>30000){f._rl=Date.now();if(c.t&&Date.now()-c.t>25000)setTimeout(()=>recargar(k),0)}
      const fDia=d=>{if(d===hy)return 'Hoy';const a=new Date(hy+'T12:00:00'),b=new Date(d+'T12:00:00'),n=Math.round((a-b)/864e5);if(n===1)return 'Ayer';return b.toLocaleDateString('es-PE',{weekday:'short',day:'numeric',month:'short'}).replace('.','')};
      const RS=(c.data.res||[]).slice();if(!RS.some(z=>String(z.dia)===hy))RS.unshift({dia:hy,negocios:c.data.filter(x=>x.ultima).length});
      {const dd=f.dia&&f.dia!==hy?f.dia:null;if(dd&&!RS.some(z=>String(z.dia)===dd))RS.push({dia:dd,negocios:0});RS.sort((a,b)=>String(b.dia).localeCompare(String(a.dia)))}
      const chips=`<div class="lbl" style="margin:0 4px">Historial · últimos 45 días</div><div style="display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;margin:0 -2px;scrollbar-width:none">${RS.map(z=>{const d=String(z.dia),on=(f.dia||hy)===d;return `<button type="button" data-sa="dia:${d}" style="flex:0 0 auto;border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;border:1px solid ${on?'#C4410C':'#E3CFC2'};background:${on?'#C4410C':'#fff'};color:${on?'#fff':'#4A3F38'}">${E(fDia(d))} · ${Number(z.negocios)||0}</button>`}).join('')}</div>
        <div class="cd"><div class="fld"><label for="npD">Ver otra fecha</label><input id="npD" type="date" value="${E(f.dia||hy)}" max="${E(hy)}" data-in="np:dia"></div></div>`;
      const L2=c.data,on=L2.filter(x=>x.en_linea),hoy=L2.filter(x=>!x.en_linea&&x.ultima),nun=L2.filter(x=>!x.en_linea&&!x.ultima);
      const D2='display:block;font-size:13.5px;color:#6B5E55;line-height:1.35;overflow-wrap:anywhere';
      const chip=(t,co,bg)=>`<span style="display:inline-block;font-size:12px;font-weight:700;color:${co};background:${bg};border-radius:999px;padding:2px 8px">${t}</span>`;
      const fil=x=>{const t=String(x.telefono||'').replace(/\D/g,'').slice(-9),pz=x.pausado_hasta&&new Date(x.pausado_hasta)>new Date();
        const ini=String(x.nombre||'N').trim().charAt(0).toUpperCase();
        const ava=x.logo_url?`<img src="${E(x.logo_url)}" alt="" style="width:44px;height:44px;border-radius:14px;object-fit:cover;background:#fff;border:1px solid #F1E4DA">`:`<span style="width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:#FDEBDF;color:#C4410C;font-weight:800;font-size:17px">${E(ini)}</span>`;
        const cuando=x._no?'No abrió su panel ese día':x.en_linea?'Conectado desde las '+hora(new Date(x.primera)):x.ultima?(x._dia?'De ':'Hoy de ')+hora(new Date(x.primera))+' a '+hora(new Date(x.ultima)):x.ultima_vez?'Última vez: '+fecha(x.ultima_vez):'Todavía no abre su panel';
        return `<div style="display:flex;gap:12px;align-items:flex-start;padding:12px 0 12px 10px;border-left:4px solid ${x.en_linea?'#15803D':x.ultima?'#E3CFC2':'#F1E4DA'};border-bottom:1px solid #F1E4DA">
          <span style="position:relative;flex:0 0 44px">${ava}${x.en_linea?'<span style="position:absolute;right:-3px;bottom:-3px;width:14px;height:14px;border-radius:50%;background:#16A34A;border:2px solid #fff"></span>':''}</span>
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
            <b style="display:block;font-size:16px;overflow-wrap:anywhere">${E(x.nombre||'Negocio')}</b>
            ${x.direccion?`<span style="${D2}">${E(x.direccion)}</span>`:''}
            <div style="display:flex;flex-wrap:wrap;gap:6px">${x.en_linea?chip('En línea','#15803D','#E6F4EA'):''}${x.ultima?chip(x.movil?'Celular':'Computadora','#4A3F38','#F3ECE6')+chip(x.app?'App instalada':'Desde el navegador','#4A3F38','#F3ECE6'):''}${pz?chip('En pausa hasta las '+hora(new Date(x.pausado_hasta)),'#B45309','#FEF3C7'):''}${x.visible===false?chip('Oculto en la tienda','#B42318','#FDECEC'):''}</div>
            <span style="${D2}">${E(cuando)}</span>
            ${x.ultima?`<span style="${D2}">⏱️ Unos ${Math.max(1,x.minutos||1)} min con el panel abierto${x._dia?'':' hoy'}</span>`:''}
            ${t&&/^9/.test(t)?`<div style="display:flex;gap:8px;margin-top:4px"><a class="b" style="height:38px;padding:0 14px;font-size:14px" href="tel:+51${t}">Llamar</a><a class="b" style="height:38px;padding:0 14px;font-size:14px;color:#15803D" href="https://wa.me/51${t}" target="_blank" rel="noopener">WhatsApp</a></div>`:''}
          </div></div>`};
      if(dSel){const DL=c.data.D||[],ids=new Set(DL.map(x=>String(x.negocio_id))),no=L2.filter(x=>!ids.has(String(x.negocio_id)));
        const fl=new Date(dSel+'T12:00:00').toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long'});
        const filD=x=>fil({...x,en_linea:false,ultima_vez:null,pausado_hasta:null,visible:true,_dia:1});
        let h=chips+`<div class="cd"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div style="border-radius:14px;background:#FDEBDF;padding:10px 12px"><div style="font-size:24px;font-weight:800;color:#C4410C">${DL.length}</div><div style="font-size:13px;color:#4A3F38;font-weight:600">Entraron</div></div><div style="border-radius:14px;background:#F3ECE6;padding:10px 12px"><div style="font-size:24px;font-weight:800;color:#4A3F38">${no.length}</div><div style="font-size:13px;color:#4A3F38;font-weight:600">No entraron</div></div></div><span style="font-size:14px;color:#6B5E55">${E(fl.charAt(0).toUpperCase()+fl.slice(1))}</span></div>`;
        h+=`<div class="lbl" style="margin:6px 4px 0">Entraron ese día</div>`+(DL.length?`<div class="cd">${DL.map(filD).join('')}</div>`:vacio('Ningún negocio abrió su panel ese día.'));
        h+=`<div class="lbl" style="margin:6px 4px 0">No entraron ese día</div>`+(no.length?`<div class="cd">${no.map(x=>fil({...x,en_linea:false,ultima:null,primera:null,ultima_vez:null,_no:1})).join('')}</div>`:vacio('Todos los negocios entraron ese día.'));
        return {body:h}}
      let h=chips+`<div class="cd"><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px"><div style="border-radius:14px;background:#E6F4EA;padding:10px 12px"><div style="font-size:24px;font-weight:800;color:#15803D">${on.length}</div><div style="font-size:13px;color:#4A3F38;font-weight:600">En línea ahora</div></div><div style="border-radius:14px;background:#FDEBDF;padding:10px 12px"><div style="font-size:24px;font-weight:800;color:#C4410C">${on.length+hoy.length}</div><div style="font-size:13px;color:#4A3F38;font-weight:600">Entraron hoy</div></div><div style="border-radius:14px;background:#F3ECE6;padding:10px 12px"><div style="font-size:24px;font-weight:800;color:#4A3F38">${nun.length}</div><div style="font-size:13px;color:#4A3F38;font-weight:600">Sin entrar hoy</div></div></div><span style="font-size:14px;color:#6B5E55">Un negocio está en línea cuando tiene su panel abierto. Se actualiza solo cada 30 segundos.</span></div>`;
      h+=`<div class="lbl" style="margin:6px 4px 0">En línea ahora</div>`+(on.length?`<div class="cd">${on.map(fil).join('')}</div>`:vacio('Ningún negocio tiene su panel abierto en este momento.'));
      h+=`<div class="lbl" style="margin:6px 4px 0">Entraron hoy</div>`+(hoy.length?`<div class="cd">${hoy.map(fil).join('')}</div>`:vacio('Todavía no entró ningún otro negocio hoy.'));
      h+=`<div class="lbl" style="margin:6px 4px 0">Sin entrar hoy</div>`+(nun.length?`<div class="cd">${nun.map(fil).join('')}</div>`:vacio('Todos los negocios entraron hoy.'));
      return {body:h}},
    async a(x){const k='negocios en línea';if(String(x).startsWith('dia:')){const d=String(x).slice(4);SF[k].dia=d===dmHoy()?null:d;SF[k]._rl=Date.now();recargar(k)}}};
  /* --- Motorizados conectados (app del motorizado abierta) --- */
  /* --- Documentos de motorizados: boletas de pago y contratos --- */
  const DM_B='docs-motorizados';
  const dmMES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const dmPer=p=>{const [y,m,q]=String(p||'').split('-').map(Number);return y&&m?(q===1?'1.ª':'2.ª')+' quincena de '+dmMES[m-1]+' '+y:String(p||'')};
  const dmPeriodos=()=>{const o=[],h=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Lima'}));let y=h.getFullYear(),m=h.getMonth()+1,q=h.getDate()>15?2:1;
    for(let i=0;i<8;i++){o.push(y+'-'+String(m).padStart(2,'0')+'-'+q);if(q===2)q=1;else{q=2;m--;if(!m){m=12;y--}}}return o};
  const dmUrl=async p=>{if(!p)return '';const r=await D().storage.from(DM_B).createSignedUrl(p,3600);return r.data&&r.data.signedUrl||''};
  const dmHoy=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Lima'});
  const dmDias=f=>Math.round((new Date(f+'T00:00:00-05:00')-new Date(dmHoy()+'T00:00:00-05:00'))/864e5);
  const dmCh=(t,co,bg)=>`<span style="display:inline-block;font-size:12px;font-weight:700;color:${co};background:${bg};border-radius:999px;padding:2px 8px">${t}</span>`;
  const dmMotos=async()=>{const r=await D().from('motorizados').select('id,nombre_completo,documento,telefono,placa,horario_inicio,horario_fin,horario_trabajo,dias_laborables,tipo_sueldo,activo,fecha_ingreso').order('nombre_completo');if(r.error)throw r.error;return r.data||[]};

  SEC['boletas de pago']={g:'Motorizados',t:'Boletas de pago',rf:1,
    load:async()=>{const [m,b]=await Promise.all([dmMotos(),D().from('boletas_motorizado').select('*').order('creado_en',{ascending:false}).limit(400)]);if(b.error)throw b.error;return {m:m.filter(x=>x.activo!==false),b:b.data||[]}},
    v(){const k='boletas de pago',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      const {m,b}=c.data,P=dmPeriodos();f.per=f.per||P[0];f.mot=f.mot||'';
      const nom=id=>(m.find(x=>x.id===id)||{}).nombre_completo||'Motorizado';
      let h=U.note('Sube la boleta de pago de cada quincena (PDF o foto). El motorizado la ve en su app, en Inicio › Mis boletas y pagos.');
      h+=`<div class="cd"><div class="lbl">Subir boleta</div>
        <div class="fld"><label for="dmM">Motorizado</label><select id="dmM" data-in="dm:mot"><option value="">Elige un motorizado</option>${m.map(x=>`<option value="${x.id}"${f.mot===x.id?' selected':''}>${E(x.nombre_completo||'Motorizado')}</option>`).join('')}</select></div>
        <div class="fld"><label for="dmP">Periodo</label><select id="dmP" data-in="dm:per">${P.map(p=>`<option value="${p}"${f.per===p?' selected':''}>${E(dmPer(p))}</option>`).join('')}</select></div>
        <label class="b soft" style="cursor:pointer">${IC.plus}${f.file?'Cambiar archivo':'Elegir PDF o foto'}<input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" data-in="dm:file" style="display:none"></label>
        ${f.file?`<span style="font-size:14px;color:#15803D;font-weight:700;overflow-wrap:anywhere">✓ ${E(f.file.name)} · ${(f.file.size/1048576).toFixed(1)} MB</span>`:''}
        <button type="button" class="b o" data-sa="subir"${f.mot&&f.file?'':' disabled'}>Subir boleta</button></div>`;
      const L=f.mot?b.filter(x=>x.motorizado_id===f.mot):b;
      h+=`<div class="lbl" style="margin:6px 4px 0">${f.mot?'Boletas de '+E(nom(f.mot)):'Últimas boletas subidas'}</div>`;
      h+=L.length?`<div class="cd">${L.slice(0,60).map(x=>`<div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #F1E4DA">
        <span style="flex:0 0 40px;width:40px;height:40px;border-radius:12px;background:#FDEBDF;color:#C4410C;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px">${/pdf/.test(x.tipo||'')?'PDF':'IMG'}</span>
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px"><b style="font-size:15px">${E(dmPer(x.periodo))}</b>
          <span style="font-size:13px;color:#6B5E55">${f.mot?'':E(nom(x.motorizado_id))+' · '}Subida ${E(fecha(x.creado_en))}</span>
          <div>${x.visto_en?dmCh('Vista '+E(fecha(x.visto_en)),'#15803D','#E6F4EA'):dmCh('Aún no la abre','#6B5E55','#F3ECE6')}</div></div>
        <div style="display:flex;flex-direction:column;gap:6px"><button type="button" class="b" style="height:36px;padding:0 12px;font-size:13px" data-sa="ver:${x.id}">Ver</button><button type="button" class="b" style="height:36px;padding:0 12px;font-size:13px;color:#B42318" data-sa="del:${x.id}">Borrar</button></div></div>`).join('')}</div>`:vacio('Todavía no hay boletas subidas.');
      return {body:h}},
    async a(x){const k='boletas de pago',f=SF[k],p=x.split(':'),c=C2['s:'+k],L=c&&c.data&&c.data.b||[];
      if(p[0]==='subir'){if(!f.mot||!f.file){mal('Elige el motorizado y el archivo.');return}
        const fl=f.file,ext=/pdf/.test(fl.type)?'pdf':fl.type==='image/png'?'png':fl.type==='image/webp'?'webp':'jpg';
        const ya=L.find(b=>b.motorizado_id===f.mot&&b.periodo===f.per);
        if(ya&&!(await pregunta('Ya hay una boleta de ese periodo\nSe agregará otra boleta para '+dmPer(f.per)+'. ¿Seguir?')))return;
        const path='boletas/'+f.mot+'/'+f.per+'-'+Date.now().toString(36)+'.'+ext;
        const up=await D().storage.from(DM_B).upload(path,fl,{contentType:fl.type,upsert:false});if(up.error)throw up.error;
        const ins=await D().from('boletas_motorizado').insert({motorizado_id:f.mot,periodo:f.per,archivo:path,tipo:fl.type});
        if(ins.error){await D().storage.from(DM_B).remove([path]);throw ins.error}
        f.file=null;ok('Boleta subida. El motorizado ya la puede ver en su app.');recargar(k);return}
      if(p[0]==='ver'){const b=L.find(z=>z.id===p[1]);if(!b)return;const u=await dmUrl(b.archivo);if(!u){mal('No se pudo abrir el archivo.');return}
        if(/pdf/.test(b.tipo||''))window.open(u,'_blank','noopener');else window.pdVerDoc({titulo:dmPer(b.periodo),html:`<img src="${E(u)}" alt="Boleta" style="width:100%;height:auto;display:block">`});return}
      if(p[0]==='del'){const b=L.find(z=>z.id===p[1]);if(!b)return;if(!(await pregunta('¿Borrar esta boleta?\n'+dmPer(b.periodo)+'. El motorizado ya no la verá.')))return;
        const r=await D().from('boletas_motorizado').delete().eq('id',b.id);if(r.error)throw r.error;await D().storage.from(DM_B).remove([b.archivo]);recargar(k);return}
    }};

  SEC['contratos']={g:'Motorizados',t:'Contratos',rf:1,
    load:async()=>{const [m,c,a,pp]=await Promise.all([dmMotos(),D().from('contratos_motorizado').select('*').order('inicio',{ascending:false}),D().from('ajustes_pidemas').select('valor').eq('clave','firma_empresa').maybeSingle(),D().from('contratos_programados').select('*')]);
      if(c.error)throw c.error;const fe=a&&a.data&&a.data.valor||null;let feU='';if(fe&&fe.path){const G=window.__pdFeCache||(window.__pdFeCache={});if(G[fe.path])feU=G[fe.path];else{const u=await dmUrl(fe.path);feU=u;if(u){try{const b=await (await fetch(u)).blob();feU=await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(b)});G[fe.path]=feU}catch(_){}}}}
      return {m:m.filter(x=>x.activo!==false),c:c.data||[],fe,feU,P:(pp&&pp.data)||[]}},
    v(){const k='contratos',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      if(!window.pdContrato)return {body:'<div class="load">Cargando…</div>'};
      const {m,c:K,fe,feU}=c.data,P=c.data.P||[],hoy=dmHoy();
      let h=U.note('El contrato se llena solo con los datos del perfil de cada motorizado (nombre, DNI, celular, placa, horario y tipo de sueldo). Dura 3 meses; el motorizado lo firma con el dedo en su app. Con «Programar» eliges una fecha y desde ese día se emite solo cada 3 meses.');
      h+=`<div class="cd"><div class="lbl">Firma de la empresa</div>
        ${fe&&feU?`<div style="background:#fff;border:1px solid #F1E4DA;border-radius:14px;padding:10px;text-align:center"><img src="${E(feU)}" alt="Firma" style="max-height:80px;max-width:100%"></div><span style="font-size:14px;color:#6B5E55">${E(fe.nombre||'Roberto Gil Facundo')} · representante de GRUPO PIDEMAS E.I.R.L. Se pone en cada contrato que emites.</span>`:`<span style="font-size:14px;color:#6B5E55">Dibuja una vez la firma del representante (Roberto Gil Facundo). Se pone sola en cada contrato que emitas.</span>`}
        <button type="button" class="b ${fe?'':'o'}" data-sa="firma">${fe?'Cambiar firma':'Dibujar firma de la empresa'}</button></div>`;
      const fil=x=>{const L=K.filter(z=>z.motorizado_id===x.id&&z.estado!=='anulado'),act=L.find(z=>z.inicio<=hoy&&z.fin>=hoy&&z.estado==='firmado'),pend=L.find(z=>z.estado==='pendiente'),ult=L[0],falta=window.pdContrato.faltantes(x);
        let est,col;
        if(pend){est=dmCh('Pendiente de firma','#B45309','#FEF3C7');col='#D97706'}
        else if(act){const d=dmDias(act.fin);est=d<=15?dmCh('Vence en '+d+(d===1?' día':' días'),'#C4410C','#FDEBDF'):dmCh('Vigente hasta el '+E(window.pdContrato.fLarga(act.fin)),'#15803D','#E6F4EA');col=d<=15?'#C4410C':'#15803D'}
        else if(ult&&ult.estado==='firmado'&&ult.fin<hoy){est=dmCh('Vencido el '+E(window.pdContrato.fLarga(ult.fin)),'#B42318','#FDECEC');col='#B42318'}
        else if(ult&&ult.estado==='firmado'&&ult.inicio>hoy){est=dmCh('Firmado · empieza el '+E(window.pdContrato.fLarga(ult.inicio)),'#15803D','#E6F4EA');col='#15803D'}
        else {est=dmCh('Sin contrato','#6B5E55','#F3ECE6');col='#E3CFC2'}
        const pr=P.find(z=>z.motorizado_id===x.id&&z.activo);
        const prog=f.prog===x.id?`<div style="display:flex;flex-direction:column;gap:8px;background:#FBF6F2;border:1px solid #F1E4DA;border-radius:14px;padding:10px">
            <b style="font-size:14px">Programar contrato automático</b>
            <span style="font-size:13px;color:#6B5E55">Elige la fecha de inicio. Ese día se emite el contrato con tu firma y, desde ahí, se emite uno nuevo cada 3 meses.</span>
            <input type="date" data-in="pf:${x.id}" value="${E(f.pf||(pr&&pr.proxima)||'')}" min="${hoy}" style="height:48px;border-radius:12px;border:1.5px solid #F1E4DA;padding:0 12px;font:inherit;font-size:16px;font-weight:700;background:#fff">
            <div style="display:flex;gap:8px"><button type="button" class="b" style="flex:1;height:40px" data-sa="pcancel">Cancelar</button><button type="button" class="b o" style="flex:1.4;height:40px" data-sa="psave:${x.id}">Guardar</button></div></div>`:'';
        const prChip=pr?`<span style="font-size:13px;color:#1E40AF;background:#EAF0FE;border-radius:10px;padding:6px 8px">Automático cada 3 meses · próximo contrato el <b>${E(window.pdContrato.fLarga(pr.proxima))}</b>${pr.ultimo_error?`<br><span style="color:#B42318">No se pudo emitir: ${E(pr.ultimo_error)}. Se vuelve a intentar cada día.</span>`:''}</span>`:'';
        const puedeRen=!pend&&ult&&ult.estado==='firmado'&&dmDias(ult.fin)<=15;
        return `<div style="display:flex;flex-direction:column;gap:6px;padding:12px 0 12px 10px;border-left:4px solid ${col};border-bottom:1px solid #F1E4DA">
          <b style="font-size:16px">${E(x.nombre_completo||'Motorizado')}</b>
          <span style="font-size:13px;color:#6B5E55">DNI ${E(x.documento||'—')} · Cel. ${E(String(x.telefono||'—').replace(/\D/g,'').slice(-9)||'—')} · Placa ${E(x.placa||'—')} · ${x.tipo_sueldo==='por_horas'?'Por horas':'Tiempo completo'}</span>
          <div>${est}</div>
          ${falta.length&&!pend&&!act?`<span style="font-size:13px;color:#B42318;background:#FDECEC;border-radius:10px;padding:6px 8px">Falta en su perfil: ${E(falta.join(', '))}. Complétalo en Motorizados › Editar perfil antes de emitir.</span>`:''}
          ${prChip}${prog}
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:2px">
            ${!pend&&!act&&!(ult&&ult.estado==='firmado'&&ult.inicio>hoy)?`<button type="button" class="b o" style="height:38px;padding:0 12px;font-size:14px" data-sa="emitir:${x.id}"${falta.length?' disabled':''}>Emitir contrato</button>`:''}
            ${puedeRen?`<button type="button" class="b o" style="height:38px;padding:0 12px;font-size:14px" data-sa="renovar:${x.id}">Renovar 3 meses</button>`:''}
            ${L.length?`<button type="button" class="b" style="height:38px;padding:0 12px;font-size:14px" data-sa="ver:${(pend||act||ult).id}">Ver contrato</button>`:''}
            ${!L.length?`<button type="button" class="b" style="height:38px;padding:0 12px;font-size:14px" data-sa="borr:${x.id}">Descargar para revisar</button>`:''}
            ${L.length?`<button type="button" class="b" style="height:38px;padding:0 12px;font-size:14px" data-sa="desc:${(pend||act||ult).id}">Descargar PDF</button>`:''}
            ${pend?`<button type="button" class="b" style="height:38px;padding:0 12px;font-size:14px;color:#B42318" data-sa="anular:${pend.id}">Anular</button>`:''}
            ${f.prog!==x.id?`<button type="button" class="b" style="height:38px;padding:0 12px;font-size:14px" data-sa="prog:${x.id}">${pr?'Cambiar fecha':'Programar'}</button>`:''}
            ${pr&&f.prog!==x.id?`<button type="button" class="b" style="height:38px;padding:0 12px;font-size:14px;color:#B42318" data-sa="pquitar:${x.id}">Quitar automático</button>`:''}
          </div>
          ${L.length>1?`<span style="font-size:12.5px;color:#8A7B70">${L.length} contratos en total · ${L.map(z=>`<a href="#" data-sa="ver:${z.id}" style="color:#9A330A;font-weight:700">N.° ${String(z.numero).padStart(4,'0')}</a>`).join(' · ')}</span>`:''}
        </div>`};
      h+=`<div class="lbl" style="margin:6px 4px 0">Motorizados</div>`+(m.length?`<div class="cd">${m.map(fil).join('')}</div>`:vacio('No hay motorizados activos.'));
      h+=`<span style="display:block;margin:4px 6px 10px;font-size:12.5px;color:#8A7B70;line-height:1.4">Recuerda: cada contrato y renovación se registra en el Ministerio de Trabajo dentro de los 15 días (lo hace tu contador con el PDF). Si un contrato vence y el motorizado sigue trabajando sin renovar, pasa a ser indefinido.</span>`;
      return {body:h}},
    async a(x){const k='contratos',f=SF[k],p=x.split(':'),c=C2['s:'+k],DT=c&&c.data||{},PC=window.pdContrato;
      if(p[0]==='prog'){f.prog=p[1];f.pf='';return}
      if(p[0]==='pcancel'){f.prog=null;f.pf='';return}
      if(p[0]==='psave'){const fe2=f.pf||((DT.P||[]).find(z=>z.motorizado_id===p[1])||{}).proxima;if(!fe2){mal('Elige la fecha de inicio.');return}if(fe2<dmHoy()){mal('La fecha no puede ser pasada.');return}
        if(!DT.fe||!DT.fe.path){mal('Primero dibuja la firma de la empresa (arriba).');return}
        const mo=(DT.m||[]).find(z=>z.id===p[1])||{};
        if(!(await pregunta('¿Programar los contratos de '+(mo.nombre_completo||'este motorizado')+'?\nEl primero se emite el '+PC.fLarga(fe2)+' y después uno nuevo cada 3 meses, solo.')))return;
        const r=await D().from('contratos_programados').upsert({motorizado_id:p[1],proxima:fe2,activo:true,ultimo_error:null,actualizado_en:new Date().toISOString()},{onConflict:'motorizado_id'});if(r.error)throw r.error;
        let em=0;if(fe2<=dmHoy()){const q=await D().rpc('admin_emitir_programados');em=(q&&q.data)||0}
        f.prog=null;f.pf='';ok(em?'Programado. El contrato de hoy ya se envió a su app.':'Programado. El '+PC.fLarga(fe2)+' se emite solo.');recargar(k);return}
      if(p[0]==='pquitar'){if(!(await pregunta('¿Quitar la emisión automática?\nYa no se emitirán contratos solos para este motorizado. Los contratos ya emitidos no cambian.')))return;
        const r=await D().from('contratos_programados').delete().eq('motorizado_id',p[1]);if(r.error)throw r.error;ok('Se quitó el automático.');recargar(k);return}
      if(p[0]==='firma'){const b=await window.pdFirmar({titulo:'Firma de la empresa',texto:'Firma como representante de GRUPO PIDEMAS E.I.R.L. (Roberto Gil Facundo).'});if(!b)return;
        const path='contratos/empresa/firma-'+Date.now().toString(36)+'.png';const up=await D().storage.from(DM_B).upload(path,b,{contentType:'image/png'});if(up.error)throw up.error;
        const r=await D().from('ajustes_pidemas').upsert({clave:'firma_empresa',valor:{path,nombre:'Roberto Gil Facundo'}},{onConflict:'clave'});if(r.error)throw r.error;ok('Firma guardada.');recargar(k);return}
      if(p[0]==='emitir'||p[0]==='renovar'){
        if(!DT.fe||!DT.fe.path){mal('Primero dibuja la firma de la empresa (arriba).');return}
        const mo=(DT.m||[]).find(z=>z.id===p[1]);if(!mo)return;const falta=PC.faltantes(mo);if(falta.length){mal('Falta en el perfil: '+falta.join(', ')+'.');return}
        const prev=(DT.c||[]).filter(z=>z.motorizado_id===mo.id&&z.estado==='firmado')[0];
        let ini=dmHoy(),ren=false;
        if(p[0]==='renovar'&&prev){const d=new Date(prev.fin+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);ini=d.toISOString().slice(0,10);if(ini<dmHoy())ini=dmHoy();ren=true}
        const fin=PC.sumarMeses(ini,3);
        if(!(await pregunta((ren?'¿Renovar el contrato de ':'¿Emitir contrato para ')+(mo.nombre_completo||'')+'?\nDel '+PC.fLarga(ini)+' al '+PC.fLarga(fin)+' (3 meses). Le aparecerá en su app para que lo firme.')))return;
        const d=PC.datosDe(mo,{inicio:ini,renovacion:ren,anterior:ren&&prev?String(prev.numero).padStart(4,'0'):null});
        const r=await D().from('contratos_motorizado').insert({motorizado_id:mo.id,inicio:ini,fin,estado:'pendiente',datos:d,texto:PC.html(d),renovacion_de:ren&&prev?prev.id:null,
          firma_empresa:DT.fe.path,firma_empresa_nombre:DT.fe.nombre||'Roberto Gil Facundo',firmado_empresa_en:new Date().toISOString()});
        if(r.error)throw r.error;ok('Contrato enviado. '+(mo.nombre_completo||'El motorizado')+' lo verá en su app para firmarlo.');recargar(k);return}
      if(p[0]==='ver'){const z=(DT.c||[]).find(q=>q.id===p[1]);if(!z)return;
        const [ue,ut]=await Promise.all([dmUrl(z.firma_empresa),dmUrl(z.firma_trabajador)]);
        window.pdVerDoc({titulo:'Contrato N.° '+String(z.numero).padStart(4,'0')+' · '+((z.datos||{}).nombre||''),archivo:'contrato-'+String(z.numero).padStart(4,'0'),html:PC.completo(z,{empresa:ue,trabajador:ut})});return}
      if(p[0]==='borr'){const mo=(DT.m||[]).find(z=>z.id===p[1]);if(!mo)return;
        const pr=(DT.P||[]).find(z=>z.motorizado_id===mo.id&&z.activo);let ini=pr&&pr.proxima?String(pr.proxima).slice(0,10):dmHoy();if(ini<dmHoy())ini=dmHoy();
        const d=PC.datosDe(mo,{inicio:ini,renovacion:false,anterior:null});const ue=DT.fe&&DT.fe.path?await dmUrl(DT.fe.path):null;
        const z={numero:'',datos:d,texto:PC.html(d).replace('{{NUMERO}}','BORRADOR'),firma_empresa_nombre:(DT.fe&&DT.fe.nombre)||'Roberto Gil Facundo'};
        const n='borrador-contrato-'+String(d.nombre||mo.nombre_completo||'motorizado');
        try{await window.pdDescargarPdf('Borrador de contrato · '+String(d.nombre||mo.nombre_completo||''),PC.completo(z,{empresa:ue,trabajador:null}),n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w-]+/g,'-').toLowerCase())}catch(e){mal('No se pudo crear el PDF: '+String(e&&e.message||e))}return}
      if(p[0]==='desc'){const z=(DT.c||[]).find(q=>q.id===p[1]);if(!z)return;const [ue,ut]=await Promise.all([dmUrl(z.firma_empresa),dmUrl(z.firma_trabajador)]);
        const n='contrato-'+String(z.numero).padStart(4,'0')+'-'+String((z.datos||{}).nombre||'motorizado');
        try{await window.pdDescargarPdf('Contrato N.° '+String(z.numero).padStart(4,'0'),PC.completo(z,{empresa:ue,trabajador:ut}),n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w-]+/g,'-').toLowerCase())}catch(e){mal('No se pudo crear el PDF: '+String(e&&e.message||e))}return}
      if(p[0]==='anular'){if(!(await pregunta('¿Anular este contrato?\nTodavía no está firmado. Desaparecerá de la app del motorizado.')))return;
        const r=await D().from('contratos_motorizado').update({estado:'anulado',anulado_en:new Date().toISOString()}).eq('id',p[1]).eq('estado','pendiente');if(r.error)throw r.error;recargar(k);return}
    }};
  SEC['pagos de sueldo']={g:'Motorizados',t:'Comprobantes de pago',rf:1,
    load:async()=>{const [m,p]=await Promise.all([dmMotos(),D().from('control_sueldos').select('id,motorizado_id,fecha,tipo,monto,descripcion,periodo,creado_en,comprobante,comprobante_tipo,comprobante_en,comprobante_visto_en,metodo,recibido_confirmado_en').eq('tipo','pago').order('fecha',{ascending:false}).order('creado_en',{ascending:false}).limit(300)]);if(p.error)throw p.error;return {m,p:p.data||[]}},
    v(){const k='pagos de sueldo',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      const {m,p}=c.data;f.fil=f.fil||'sin';f.mot=f.mot||'';
      const nom=id=>(m.find(x=>x.id===id)||{}).nombre_completo||'Motorizado';
      const perL=k2=>{const a=String(k2||'').split('_')[0];if(!/^\d{4}-\d{2}-\d{2}$/.test(a))return String(k2||'');const [y,mo,d]=a.split('-').map(Number);return (d<=15?'1.ª':'2.ª')+' quincena de '+dmMES[mo-1]+' '+y};
      const B=f.mot?p.filter(x=>x.motorizado_id===f.mot):p,sin=B.filter(x=>!x.comprobante&&!x.recibido_confirmado_en),con=B.filter(x=>x.comprobante||x.recibido_confirmado_en);
      let h=U.note('Constancia de cada pago de sueldo: la confirmación del motorizado en su app (Yape o efectivo) (Inicio › Mis boletas y pagos). Los pagos se registran en Sueldos de motorizados.');
      h+=`<div class="cd"><div class="fld"><label for="dmPM">Motorizado</label><select id="dmPM" data-in="dm:mot"><option value="">Todos</option>${m.filter(x=>x.activo!==false).map(x=>`<option value="${x.id}"${f.mot===x.id?' selected':''}>${E(x.nombre_completo||'Motorizado')}</option>`).join('')}</select></div></div>`;
      h+=`<div class="seg" style="grid-template-columns:1fr 1fr">${[['sin','Sin constancia · '+sin.length],['con','Con constancia · '+con.length]].map(x=>`<button type="button" class="${f.fil===x[0]?'on':''}" data-sa="fil:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      const L=f.fil==='con'?con:sin;
      if(!L.length)return {body:h+vacio(f.fil==='con'?'Todavía no hay pagos con constancia.':'Todos los pagos tienen su constancia. ¡Bien!')};
      h+=`<div class="cd">${L.slice(0,80).map(x=>`<div style="display:flex;flex-direction:column;gap:6px;padding:12px 0;border-bottom:1px solid #F1E4DA">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div style="min-width:0"><b style="display:block;font-size:16px">${E(nom(x.motorizado_id))}</b>
          <span style="display:block;font-size:13px;color:#6B5E55">${E(x.descripcion||'Pago de sueldo')} · ${E(perL(x.periodo))}</span>
          <span style="display:block;font-size:13px;color:#6B5E55">Pagado el ${E(new Date(String(x.fecha).slice(0,10)+'T12:00:00Z').toLocaleDateString('es-PE',{day:'numeric',month:'long'}))}</span></div>
          <b style="font-size:18px;color:#15803D;white-space:nowrap">S/ ${Number(x.monto||0).toFixed(2)}</b></div>
        ${(x.metodo==='efectivo'||(x.metodo==='yape'&&!x.comprobante))?`<div>${x.recibido_confirmado_en?dmCh((x.metodo==='yape'?'Yape':'Efectivo')+' · el motorizado confirmó que lo recibió','#15803D','#E6F4EA'):dmCh((x.metodo==='yape'?'Yape':'Efectivo')+' · falta que el motorizado confirme','#B45309','#FEF3C7')}</div>`:''}${x.comprobante?`<div>${x.comprobante_visto_en?dmCh('Visto por el motorizado','#15803D','#E6F4EA'):dmCh('Aún no lo abre','#6B5E55','#F3ECE6')}</div>`:''}
        <div style="display:flex;gap:8px;flex-wrap:wrap">${x.comprobante?`<button type="button" class="b" style="height:38px;padding:0 12px;font-size:14px" data-sa="ver:${x.id}">Ver captura</button>`:''}
</div>
      </div>`).join('')}</div>`;
      return {body:h}},
    async subir(id,fl){const k='pagos de sueldo',c=C2['s:'+k],x=(c&&c.data&&c.data.p||[]).find(z=>z.id===id);if(!x)return;
      try{const ext=/pdf/.test(fl.type)?'pdf':fl.type==='image/png'?'png':fl.type==='image/webp'?'webp':'jpg';
        const path='boletas/'+x.motorizado_id+'/pago-'+id+'-'+Date.now().toString(36)+'.'+ext;
        const up=await D().storage.from(DM_B).upload(path,fl,{contentType:fl.type});if(up.error)throw up.error;
        const r=await D().from('control_sueldos').update({comprobante:path,comprobante_tipo:fl.type,comprobante_en:new Date().toISOString(),comprobante_visto_en:null}).eq('id',id);if(r.error)throw r.error;
        if(x.comprobante)try{await D().storage.from(DM_B).remove([x.comprobante])}catch(_){}
        ok('Captura subida. El motorizado ya la puede ver en su app.');recargar(k)}catch(e){mal('No se pudo subir: '+String(e&&e.message||e))}},
    async a(x){const k='pagos de sueldo',f=SF[k],p=x.split(':'),c=C2['s:'+k];
      if(p[0]==='fil'){f.fil=p[1];return}
      if(p[0]==='ver'){const z=(c&&c.data&&c.data.p||[]).find(q=>q.id===p[1]);if(!z)return;const u=await dmUrl(z.comprobante);if(!u){mal('No se pudo abrir la captura.');return}
        if(/pdf/.test(z.comprobante_tipo||''))window.open(u,'_blank','noopener');else window.pdVerDoc({titulo:'Pago S/ '+Number(z.monto||0).toFixed(2),html:`<img src="${E(u)}" alt="Captura del pago" style="width:100%;height:auto;display:block">`});return}
    }};
  SEC['perfil del motorizado']={g:'Motorizados',t:'Editar perfil',rf:1,
    load:async()=>{const r=await D().from('motorizados').select('id,usuario_id,nombre_completo,documento,telefono,placa,fecha_ingreso,activo').order('nombre_completo');if(r.error)throw r.error;return r.data||[]},
    v(){const k='perfil del motorizado',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      const L=c.data;let h=U.note('Corrige el nombre, DNI, celular y placa de cada motorizado. Estos datos se usan en su contrato y en sus boletas.');
      h+=`<div class="cd"><div class="fld"><label for="pmM">Motorizado</label><select id="pmM" data-in="pm:mid"><option value="">Elige el motorizado</option>${L.map(x=>`<option value="${x.id}"${f.mid===x.id?' selected':''}>${E(x.nombre_completo||'Motorizado')}${x.activo===false?' (suspendido)':''}</option>`).join('')}</select></div></div>`;
      const m=L.find(x=>x.id===f.mid);
      if(!m){const inc=L.filter(x=>x.activo!==false&&window.pdContrato&&pdContrato.faltantes(x).length);
        if(inc.length)h+=`<div class="cd"><div class="lbl">Les faltan datos para el contrato</div>${inc.map(x=>`<button type="button" class="mv" style="width:100%;text-align:left;background:none;border:0;padding:8px 0;font:inherit;cursor:pointer" data-sa="ir:${x.id}"><span class="tx"><b>${E(x.nombre_completo||'Motorizado')}</b><span style="color:#C4410C">Falta: ${E(pdContrato.faltantes(x).join(', '))}</span></span></button>`).join('')}</div>`;
        return {body:h}}
      if(!f.e||f.e.id!==m.id)f.e={id:m.id,nombre_completo:m.nombre_completo||'',documento:m.documento||'',telefono:m.telefono||'',placa:m.placa||'',fecha_ingreso:m.fecha_ingreso||''};
      const e=f.e,inp=(c2,l,t,extra)=>`<div class="fld"><label for="pm_${c2}">${l}</label><input id="pm_${c2}" type="${t}" value="${E(e[c2]||'')}" data-in="pm:${c2}" ${extra||''}></div>`;
      const fal=window.pdContrato?pdContrato.faltantes(Object.assign({},m,e)):[];
      h+=`<div class="cd">${inp('nombre_completo','Nombres y apellidos completos','text','autocomplete="off" placeholder="Ej. Carlos Mena Ruiz"')}${inp('documento','DNI','text','inputmode="numeric" maxlength="8" placeholder="8 dígitos"')}${inp('telefono','Celular','tel','inputmode="numeric" maxlength="9" placeholder="9 dígitos"')}${inp('placa','Placa de la moto','text','autocomplete="off" placeholder="Ej. 1234-AB" style="text-transform:uppercase"')}${inp('fecha_ingreso','Fecha de ingreso','date','')}
        ${fal.length?`<span style="font-size:13px;color:#C4410C">Para emitir su contrato falta: ${E(fal.join(', '))}.</span>`:`<span style="font-size:13px;color:#15803D">Datos completos para el contrato.</span>`}</div>`;
      return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">Guardar cambios</button>`}},
    async a(x){const k='perfil del motorizado',f=SF[k],p=x.split(':');
      if(p[0]==='ir'){f.mid=p[1];f.e=null;return}
      if(p[0]!=='guardar'||!f.e)return;const e=f.e;
      const nombre=String(e.nombre_completo||'').trim().replace(/\s+/g,' '),dni=String(e.documento||'').replace(/\D/g,''),tel=String(e.telefono||'').replace(/\D/g,'').replace(/^51(?=9\d{8}$)/,''),placa=String(e.placa||'').trim().toUpperCase();
      if(nombre.length<3){mal('Escribe el nombre completo.');return}
      if(dni&&dni.length!==8){mal('El DNI debe tener 8 dígitos.');return}
      if(tel&&!/^9\d{8}$/.test(tel)){mal('El celular debe tener 9 dígitos y empezar con 9.');return}
      try{const q=await D().from('motorizados').update({nombre_completo:nombre,documento:dni||null,telefono:tel||null,placa:placa||null,fecha_ingreso:e.fecha_ingreso||null}).eq('id',e.id).select('id,usuario_id').maybeSingle();
        if(q.error)throw q.error;if(!q.data)throw new Error('no se actualizó (revisa permisos).');
        if(q.data.usuario_id){try{await D().from('perfiles').update({nombre_completo:nombre}).eq('id',q.data.usuario_id)}catch(_){}}
        f.e=null;ok('Perfil guardado.');recargar(k);try{recargar('motorizados / gps')}catch(_){}}catch(er){mal('No se pudo guardar: '+String(er&&er.message||er))}}
  };
  /* --- Facturas para la contadora (se guardan en conta_documentos tipo 'factura', archivo en el bucket conta) --- */
  const FX_OK=/^(application\/pdf|image\/(jpeg|png|webp)|text\/xml|application\/xml|application\/zip|application\/x-zip-compressed)$/;
  const fxTipo=fl=>{const ex=String((String(fl.name||'').match(/\.([a-z0-9]+)$/i)||[])[1]||'').toLowerCase();return {pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',xml:'text/xml',zip:'application/zip'}[ex]||fl.type||''};
  const fxMes=m=>{if(!m)return '';const [y,n]=m.split('-').map(Number);const t=new Date(y,n-1,1).toLocaleDateString('es-PE',{month:'long',year:'numeric'});return t.charAt(0).toUpperCase()+t.slice(1)};
  SEC['facturas']={g:'Contabilidad',t:'Facturas para la contadora',rf:1,
    load:async()=>{const r=await D().from('conta_documentos').select('*').eq('tipo','factura').order('creado_en',{ascending:false}).limit(500);if(r.error)throw r.error;return r.data||[]},
    v(){const k='facturas',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      const hoyM=dmHoy().slice(0,7);f.cl=f.cl||'compra';f.mes=f.mes||hoyM;f.ver=f.ver||hoyM;
      let h=U.note('Sube aquí las facturas de la empresa (de compra o de venta). La contadora las ve y las descarga en su panel, en Más › Facturas, y le llega un aviso.');
      h+=`<div class="cd"><div class="lbl">Subir factura</div>
        <div class="seg" style="grid-template-columns:1fr 1fr">${[['compra','De compra (gasto)'],['venta','De venta (emitida)']].map(([v,t])=>`<button type="button" class="${f.cl===v?'on':''}" data-sa="cl:${v}">${t}</button>`).join('')}</div>
        <div class="fld"><label for="fxMes">Mes de la factura</label><input id="fxMes" type="month" value="${E(f.mes)}" data-in="fx:mes"></div>
        <div class="fld"><label for="fxNum">Número de factura</label><input id="fxNum" value="${E(f.num||'')}" placeholder="Ej. F001-00012345" data-in="fx:num" autocomplete="off"></div>
        <div class="fld"><label for="fxEmp">${f.cl==='compra'?'Proveedor (nombre o RUC)':'Cliente (nombre o RUC)'}</label><input id="fxEmp" value="${E(f.emp||'')}" placeholder="${f.cl==='compra'?'Ej. Grifo Piura S.A.C.':'Ej. Restaurante El Chalán'}" data-in="fx:emp" autocomplete="off"></div>
        <div class="fld"><label for="fxMon">Monto total (S/)</label><input id="fxMon" inputmode="decimal" value="${E(f.mon||'')}" placeholder="0.00" data-in="fx:mon" autocomplete="off"></div>
        <div class="fld"><label for="fxNot">Nota para la contadora (opcional)</label><input id="fxNot" value="${E(f.not||'')}" placeholder="Ej. Compra de casacas para motorizados" data-in="fx:not" autocomplete="off"></div>
        <label class="b soft" style="cursor:pointer">${IC.plus}${f.file?'Cambiar archivo':'Elegir archivo (PDF, foto, XML o ZIP)'}<input type="file" accept=".pdf,.xml,.zip,.jpg,.jpeg,.png,.webp,application/pdf,text/xml,application/xml,application/zip" data-in="fx:file" style="display:none"></label>
        ${f.file?`<span style="font-size:14px;color:#15803D;font-weight:700;overflow-wrap:anywhere">✓ ${E(f.file.name)} · ${(f.file.size/1048576).toFixed(1)} MB</span>`:''}
        <button type="button" class="b o" data-sa="subir"${f.file?'':' disabled'}>Subir factura</button></div>`;
      const meses=[...new Set(c.data.map(x=>x.periodo).filter(Boolean))].sort().reverse();if(!meses.includes(f.ver))meses.unshift(f.ver);
      const L=c.data.filter(x=>x.periodo===f.ver),tot=L.reduce((a,x)=>a+(Number(x.monto)||0),0);
      h+=`<div class="lbl" style="margin:6px 4px 0">Facturas subidas</div><div class="cd"><div class="fld"><label for="fxVer">Mes</label><select id="fxVer" data-in="fx:ver">${meses.map(m=>`<option value="${m}"${m===f.ver?' selected':''}>${E(fxMes(m))}</option>`).join('')}</select></div>
        <span style="font-size:14px;color:#6B5E55">${L.length} ${L.length===1?'factura':'facturas'}${tot?' · '+E(U.money(tot)):''}</span>
        ${L.map(x=>`<div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid #F1E4DA">
          <span style="flex:0 0 40px;width:40px;height:40px;border-radius:12px;background:${/venta/i.test(x.titulo)?'#E6F4EA':'#FDEBDF'};color:${/venta/i.test(x.titulo)?'#15803D':'#C4410C'};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px">${/pdf/.test(x.archivo_tipo||'')?'PDF':/xml/.test(x.archivo_tipo||'')?'XML':/zip/.test(x.archivo_tipo||'')?'ZIP':'IMG'}</span>
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px"><b style="font-size:15px;overflow-wrap:anywhere">${E(x.titulo)}${x.monto!=null?' · '+E(U.money(x.monto)):''}</b>
            <span style="font-size:13px;color:#6B5E55;overflow-wrap:anywhere">Subida ${E(fecha(x.creado_en))}${x.notas?' · '+E(x.notas):''}</span></div>
          <div style="display:flex;flex-direction:column;gap:6px"><button type="button" class="b" style="height:36px;padding:0 12px;font-size:13px" data-sa="ver:${x.id}">Ver</button><button type="button" class="b" style="height:36px;padding:0 12px;font-size:13px;color:#B42318" data-sa="del:${x.id}">Borrar</button></div></div>`).join('')||'<span style="font-size:14px;color:#6B5E55">No hay facturas de este mes.</span>'}</div>`;
      return {body:h}},
    async a(x){const k='facturas',f=SF[k],p=x.split(':'),c=C2['s:'+k],L=c&&c.data||[];
      if(p[0]==='cl'){f.cl=p[1];return}
      if(p[0]==='subir'){const fl=f.file;if(!fl){mal('Elige el archivo de la factura.');return}
        const mes=/^\d{4}-\d{2}$/.test(f.mes||'')?f.mes:dmHoy().slice(0,7);
        const mon=String(f.mon||'').replace(',','.').replace(/[^\d.]/g,'');const monto=mon?Number(mon):null;
        if(mon&&!(monto>=0)){mal('Revisa el monto.');return}
        const ct=fxTipo(fl),ex=(String(fl.name).match(/\.([a-z0-9]+)$/i)||[,'bin'])[1].toLowerCase();
        const path='facturas/'+mes+'/'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6)+'.'+ex;
        const up=await D().storage.from('conta').upload(path,fl,{contentType:ct||'application/octet-stream',upsert:false});if(up.error)throw up.error;
        const num=String(f.num||'').trim(),emp=String(f.emp||'').trim();
        const titulo='Factura de '+f.cl+(num?' '+num:'')+(emp?' · '+emp:'');
        const ins=await D().from('conta_documentos').insert({tipo:'factura',titulo,periodo:mes,monto,estado:'informativo',archivo:path,archivo_tipo:ct,archivo_nombre:fl.name,notas:String(f.not||'').trim()||null,autor_rol:'administrador'});
        if(ins.error){try{await D().storage.from('conta').remove([path])}catch(_){}throw ins.error}
        f.file=null;f.num='';f.emp='';f.mon='';f.not='';f.ver=mes;ok('Factura subida. La contadora ya la puede descargar.');recargar(k);return}
      if(p[0]==='ver'){const d=L.find(z=>z.id===p[1]);if(!d)return;const r=await D().storage.from('conta').createSignedUrl(d.archivo,3600,/^image\//.test(d.archivo_tipo||'')?undefined:{download:d.archivo_nombre||true});const u=r.data&&r.data.signedUrl;if(!u){mal('No se pudo abrir el archivo.');return}
        if(/^image\//.test(d.archivo_tipo||''))window.pdVerDoc({titulo:d.titulo,html:`<img src="${E(u)}" alt="Factura" style="width:100%;height:auto;display:block">`});else window.open(u,'_blank','noopener');return}
      if(p[0]==='del'){const d=L.find(z=>z.id===p[1]);if(!d)return;if(!(await pregunta('¿Borrar esta factura?\n'+d.titulo+'. La contadora ya no la verá.')))return;
        const r=await D().from('conta_documentos').delete().eq('id',d.id);if(r.error)throw r.error;try{await D().storage.from('conta').remove([d.archivo])}catch(_){}recargar(k);return}
    }};
  /* --- Ganancia por motorizado (solo admin): lo que generó cada día en deliverys vs. lo que cuesta (sueldo del día + gasolina + gastos de caja) --- */
  const gnDia=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:'America/Lima'});
  const gnSum=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toLocaleDateString('en-CA')};
  const gnTxt=d=>{const h=gnDia(Date.now());if(d===h)return 'Hoy';if(d===gnSum(h,-1))return 'Ayer';const t=new Date(d+'T12:00:00').toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'short'}).replace('.','');return t.charAt(0).toUpperCase()+t.slice(1)};
  SEC['ganancia por motorizado']={g:'Sueldos',t:'Ganancia por motorizado',rf:1,
    load:async()=>{const desde=new Date(Date.now()-40*864e5).toISOString();
      const [p,mv]=await Promise.all([
        D().from('pedidos').select('id,motorizado_id,costo_delivery,entregado_en,tipo_servicio,tipo_pedido,negocio_id').eq('estado','entregado').not('motorizado_id','is',null).gte('entregado_en',desde).limit(5000),
        D().from('movimientos_caja').select('id,motorizado_id,pedido_id,tipo,monto,descripcion,creado_en,revision').eq('tipo','retiro').gte('creado_en',desde).limit(5000)]);
      if(p.error)throw p.error;if(mv.error)throw mv.error;return {P:p.data||[],G:mv.data||[]}},
    v(){const k='ganancia por motorizado',c=datos(k,this.load),cs=datosSueldo(),f=SF[k],S2=window.PdSueldo,CJL=window.PdCaja;
      if(!c.data||!cs.data||!S2||!CJL)return {body:cargando(c.err?c:cs)};
      const hoy=gnDia(Date.now());f.dia=f.dia||hoy;f.vista=f.vista||'dia';
      const motos=cs.data.motos,{P,G}=c.data,RC=new Map(motos.map(m=>[m.id,calcS(m)]));
      const calc=(m,d)=>{
        const Pd=P.filter(x=>x.motorizado_id===m.id&&gnDia(x.entregado_en)===d),ing=Pd.reduce((a,x)=>a+(Number(x.costo_delivery)||0),0);
        let sue=0,gas=0,est=false,nota='';const r=RC.get(m.id);
        if(r&&r.ok){if(r.hourly){(r.periods||[]).forEach(pp=>(pp.shifts||[]).forEach(s=>{if(s.date===d){sue+=Number(s.sueldo)||0;gas+=Number(s.gas)||0}}));if(!sue&&!gas)nota='Sin turno registrado'}
          else{const y=(r.periods||[]).flatMap(pp=>pp.days||[]).find(z=>z.date===d&&!z.adjDay);
            if(y){if(y.status==='hoy'&&(y.work||y.rest)){est=true;sue=S2.baseFor(m);gas=y.work&&y.dow!=='domingo'?S2.GAS:0}
              else{sue=Number(y.base)||0;gas=Number(y.gas)||0}
              nota=y.status==='falta'?'Falta':y.status==='descanso'?(y.holiday?'Feriado pagado':'Descanso pagado'):y.status==='libre'?'Día libre':y.status==='antes'?'Antes de su ingreso':y.status==='futuro'?'Todavía no llega':''}}}
        else nota='Sueldo sin configurar';
        const bon=((cs.data.by&&cs.data.by.get(String(m.id)))||[]).filter(x=>String(x.tipo)==='jornada'&&String(x.fecha).slice(0,10)===d).reduce((a,x)=>a+(Number(x.bono_pedidos_monto)||0),0);
        if(bon>0&&r&&r.ok){if(!r.hourly)sue+=bon;nota=(nota?nota+' · ':'')+'incluye bono por pedidos S/ '+bon.toFixed(2)}
        const Gd=G.filter(x=>x.motorizado_id===m.id&&gnDia(x.creado_en)===d&&CJL.kind(x)==='gasto'&&!/PAGO A NEGOCIO/i.test(String(x.descripcion||''))&&x.revision!=='rechazado');
        const gc=Gd.reduce((a,x)=>a+(Number(CJL.amount(x))||0),0),cost=r2(r2(sue)+r2(gas)+r2(gc));
        return {m,n:Pd.length,ing:r2(ing),sue:r2(sue),gas:r2(gas),gc:r2(gc),Gd,cost:r2(cost),res:r2(ing-cost),est,nota}};
      const tono=v=>v>0.004?['Ganancia','#15803D','#E6F4EA']:v<-0.004?['Pérdida','#B42318','#FDECEC']:['Sin ganancia ni pérdida','#6B5E55','#F3ECE6'];
      const chip=v=>{const t=tono(v);return `<span style="display:inline-block;font-size:12px;font-weight:800;color:${t[1]};background:${t[2]};border-radius:999px;padding:3px 9px;white-space:nowrap">${t[0]}</span>`};
      const sg=v=>(v<-0.004?'− ':v>0.004?'+ ':'')+M(Math.abs(v));
      let h=`<div class="seg" style="grid-template-columns:1fr 1fr">${[['dia','Por día'],['sem','Últimos 7 días']].map(x=>`<button type="button" class="${f.vista===x[0]?'on':''}" data-sa="vista:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      if(f.vista==='dia'){const d=f.dia,R=motos.map(m=>calc(m,d)),act=R.filter(x=>x.n||x.cost>0.004),T={ing:0,cost:0};act.forEach(x=>{T.ing+=x.ing;T.cost+=x.cost});const res=r2(T.ing-T.cost),t=tono(res);
        h+=`<div class="cd"><div style="display:flex;align-items:center;gap:8px"><button type="button" class="ib" data-sa="d:-1" aria-label="Día anterior">${IC.chev?`<span style="display:inline-flex;transform:rotate(180deg)">${IC.chev}</span>`:'‹'}</button><div style="flex:1;text-align:center"><b style="font-size:17px">${E(gnTxt(d))}</b><div style="font-size:13px;color:#6B5E55">${E(new Date(d+'T12:00:00').toLocaleDateString('es-PE',{day:'numeric',month:'long',year:'numeric'}))}</div></div><button type="button" class="ib" data-sa="d:1" aria-label="Día siguiente"${d>=hoy?' disabled':''}>${IC.chev||'›'}</button></div>
          <div class="fld"><label for="gnD">Elegir otro día</label><input id="gnD" type="date" value="${E(d)}" max="${E(hoy)}" min="${E(gnSum(hoy,-39))}" data-in="gn:dia"></div></div>`;
        h+=`<div class="amt" style="background:${t[2]}"><div class="k" style="color:${t[1]}">${res<-0.004?'Pérdida del día':'Ganancia del día'}</div><div class="n" style="color:${t[1]}">${sg(res)}</div><div class="pill">Generaron ${M(T.ing)} · Costaron ${M(T.cost)}</div></div>`;
        h+=U.note('<b>Generó</b>: lo que cobra Pidemás por delivery en los pedidos y servicios que entregó ese día. <b>Costo</b>: su sueldo del día y la gasolina (como en su Billetera) más los gastos que registró en su caja. No incluye el valor de los productos ni las compras que paga el cliente.'+(d===hoy?' Hoy el sueldo es un estimado hasta que termine su turno.':''));
        h+=R.map(x=>{const nada=!x.n&&x.cost<0.005;return `<div class="cd"${nada?' style="opacity:.65"':''}><div style="display:flex;align-items:center;gap:10px;justify-content:space-between"><b style="font-size:16px;min-width:0;overflow-wrap:anywhere">${E(x.m.nombre_completo||'Motorizado')}</b>${nada?`<span style="font-size:13px;color:#6B5E55;white-space:nowrap">${E(x.nota||'Sin movimiento')}</span>`:chip(x.res)}</div>
          ${nada?'':`<div class="li"><span>Generó<small style="display:block;font-size:13px;color:#6B5E55;font-weight:500">${x.n} ${x.n===1?'entrega':'entregas'}</small></span><b style="color:#15803D">${M(x.ing)}</b></div>
          <div class="li"><span>Sueldo del día${x.est?' (estimado)':''}<small style="display:block;font-size:13px;color:#6B5E55;font-weight:500">${x.nota?E(x.nota)+' · ':''}base ${M(x.sue)}${x.gas?' + gasolina '+M(x.gas):''}</small></span><b>− ${M(x.sue+x.gas)}</b></div>
          ${x.gc>0.004?`<div class="li"><span>Gastos de su caja<small style="display:block;font-size:13px;color:#6B5E55;font-weight:500">${x.Gd.map(g=>E(CJL.clean(g))+' '+M(CJL.amount(g))).join(' · ')}</small></span><b>− ${M(x.gc)}</b></div>`:''}
          <div class="li" style="border-top:1px solid #F1E4DA;padding-top:8px"><span style="font-weight:800">${x.res<-0.004?'Pérdida':'Ganancia'}</span><b style="font-size:18px;color:${tono(x.res)[1]}">${sg(x.res)}</b></div>`}</div>`}).join('');
      }else{const dias=[...Array(7)].map((_,i)=>gnSum(hoy,-i));
        const R=motos.map(m=>{const L=dias.map(d=>calc(m,d));const ing=r2(L.reduce((a,x)=>a+x.ing,0)),cost=r2(L.reduce((a,x)=>a+x.cost,0));return {m,L,ing,cost,res:r2(ing-cost),n:L.reduce((a,x)=>a+x.n,0)}});
        const ti=R.reduce((a,x)=>a+x.ing,0),tc=R.reduce((a,x)=>a+x.cost,0),res=r2(ti-tc),t=tono(res);
        h+=`<div class="amt" style="background:${t[2]}"><div class="k" style="color:${t[1]}">${res<-0.004?'Pérdida':'Ganancia'} · últimos 7 días</div><div class="n" style="color:${t[1]}">${sg(res)}</div><div class="pill">Generaron ${M(ti)} · Costaron ${M(tc)}</div></div>`;
        h+=R.map(x=>`<div class="cd"><div style="display:flex;align-items:center;gap:10px;justify-content:space-between"><b style="font-size:16px;min-width:0;overflow-wrap:anywhere">${E(x.m.nombre_completo||'Motorizado')}</b>${chip(x.res)}</div>
          <div style="font-size:13px;color:#6B5E55">${x.n} entregas · generó ${M(x.ing)} · costó ${M(x.cost)} · <b style="color:${tono(x.res)[1]}">${sg(x.res)}</b></div>
          ${x.L.map(y=>`<button type="button" class="li" style="width:100%;background:transparent;border:0;border-top:1px solid #F1E4DA;padding:8px 0;font:inherit;color:inherit;cursor:pointer;text-align:left" data-sa="ir:${y===x.L[0]?dias[0]:dias[x.L.indexOf(y)]}"><span>${E(gnTxt(dias[x.L.indexOf(y)]))}<small style="display:block;font-size:12.5px;color:#6B5E55;font-weight:500">${y.n?y.n+' entregas · ':''}${y.cost>0.004?'costo '+M(y.cost):E(y.nota||'Sin costo')}</small></span><b style="color:${tono(y.res)[1]}">${y.n||y.cost>0.004?sg(y.res):'—'}</b></button>`).join('')}</div>`).join('');
      }
      return {body:h}},
    async a(x){const k='ganancia por motorizado',f=SF[k],p=x.split(':'),hoy=gnDia(Date.now());
      if(p[0]==='vista'){f.vista=p[1];return}
      if(p[0]==='d'){const n=gnSum(f.dia||hoy,+p[1]);if(n<=hoy&&n>=gnSum(hoy,-39))f.dia=n;return}
      if(p[0]==='ir'){f.dia=p[1];f.vista='dia';return}}};
  /* --- Deliverys del día: total que generó Pidemás en delivery, pedido por pedido, sumando lo que hizo Pidemás (registro rápido) y cada motorizado --- */
  const ddQuien=o=>{if(!o.motorizado_id)return {id:'pidemas',n:'Pidemás'};const m=MOTOS().find(x=>String(x.id)===String(o.motorizado_id));return {id:String(o.motorizado_id),n:(m&&m.nombre_completo)||o.motorizado_nombre||'Motorizado'}};
  const ddPago=o=>{const pm=String(o.pago_servicio_momento||'').toLowerCase();if(pm==='al_final'&&!o.pago_confirmado)return 'Pendiente de cobro';return pagoTxt(o)};
  const ddDe=(P,d)=>P.filter(x=>gnDia(x.creado_en||x.entregado_en)===d).sort((a,b)=>T(b.creado_en)-T(a.creado_en));
  const ddSum=L=>r2(L.reduce((a,x)=>a+(Number(x.costo_delivery)||0),0));
  const ddOculto=()=>{try{return localStorage.getItem('pdaDdOculto')==='1'}catch(_){return false}};
  const ddOjo=oc=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>${oc?'<path d="M3 3l18 18"/>':''}</svg>`;
  {const t=setInterval(()=>{try{if(!root||root.__pdDdOjo)return;root.__pdDdOjo=1;clearInterval(t);root.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ddojo]');if(!b)return;e.stopPropagation();e.preventDefault();try{localStorage.setItem('pdaDdOculto',ddOculto()?'0':'1')}catch(_){}key='';pintar()},true)}catch(_){}},500)}
  SEC['deliverys del día']={g:'Pedidos',t:'Deliverys del día',rf:1,
    load:async()=>{const desde=new Date(Date.now()-41*864e5).toISOString();
      const r=await D().from('pedidos').select('id,motorizado_id,motorizado_nombre,costo_delivery,creado_en,entregado_en,nombre_cliente,negocio_id,metodo_pago,pago_confirmado,pago_servicio_momento,observaciones,tipo_servicio').eq('estado','entregado').gte('creado_en',desde).order('creado_en',{ascending:false}).limit(5000);
      if(r.error)throw r.error;return {P:r.data||[]}},
    v(){const k='deliverys del día',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      const hoy=gnDia(Date.now());f.dia=f.dia||hoy;f.lim=f.lim||30;const d=f.dia,L=ddDe(c.data.P,d),tot=ddSum(L);
      const G=new Map();L.forEach(o=>{const q=ddQuien(o),g=G.get(q.id)||{n:q.n,c:0,v:0};g.c++;g.v+=Number(o.costo_delivery)||0;G.set(q.id,g)});
      const GL=[...G.entries()].sort((a,b)=>(a[0]==='pidemas')-(b[0]==='pidemas')||b[1].v-a[1].v);
      const pend=L.filter(o=>ddPago(o)==='Pendiente de cobro'),pv=ddSum(pend);
      let h=`<div class="cd"><div style="display:flex;align-items:center;gap:8px"><button type="button" class="ib" data-sa="d:-1" aria-label="Día anterior">${IC.chev?`<span style="display:inline-flex;transform:rotate(180deg)">${IC.chev}</span>`:'‹'}</button><div style="flex:1;text-align:center"><b style="font-size:17px">${E(gnTxt(d))}</b><div style="font-size:13px;color:#6B5E55">${E(new Date(d+'T12:00:00').toLocaleDateString('es-PE',{day:'numeric',month:'long',year:'numeric'}))}</div></div><button type="button" class="ib" data-sa="d:1" aria-label="Día siguiente"${d>=hoy?' disabled':''}>${IC.chev||'›'}</button></div>
        <div class="fld"><label for="ddD">Elegir otro día</label><input id="ddD" type="date" value="${E(d)}" max="${E(hoy)}" min="${E(gnSum(hoy,-40))}" data-in="dd:dia"></div></div>`;
      h+=`<div class="cd" style="text-align:center;gap:4px"><div style="font-size:14px;font-weight:700;color:#6B5E55">Generado en deliverys</div><div style="display:flex;align-items:center;justify-content:center;gap:6px"><div style="font-size:34px;font-weight:800;color:#1F1A17;line-height:1.15">${ddOculto()?'':M(tot)}</div><button type="button" data-ddojo="1" aria-label="${ddOculto()?'Mostrar monto':'Ocultar monto'}" style="width:44px;height:44px;border:0;background:transparent;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#6B5E55;cursor:pointer">${ddOjo(ddOculto())}</button></div>${ddOculto()?'':`<div style="font-size:14px;color:#6B5E55">${L.length} ${L.length===1?'delivery entregado':'deliverys entregados'}${pend.length?` · <b style="color:#B42318">${M(pv)} por cobrar</b>`:''}</div>`}</div>`;
      if(GL.length&&!ddOculto())h+=`<div class="cd"><div class="lbl" style="margin:0">Quién lo hizo</div>${GL.map(([id,g])=>`<div class="li"><span>${E(g.n)}<small style="display:block;font-size:13px;color:#6B5E55;font-weight:500">${g.c} ${g.c===1?'delivery':'deliverys'}${tot>0?' · '+Math.round(g.v*100/tot)+'%':''}</small></span><b>${M(g.v)}</b></div>`).join('')}</div>`;
      if(ddOculto()){}else if(!L.length)h+=`<div class="vac">No hay deliverys entregados este día.</div>`;
      else{const V=L.slice(0,f.lim);
        h+=`<div class="cd" style="gap:0"><div class="lbl" style="margin:0 0 4px">Cada delivery</div>${V.map(o=>{const n=NEG(o.negocio_id),q=ddQuien(o),pg=ddPago(o),nom=(n&&n.nombre)||o.nombre_cliente||'Cliente';
          return `<button type="button" data-o="${E(o.id)}" style="display:flex;align-items:center;gap:10px;width:100%;background:transparent;border:0;border-top:1px solid #F1E4DA;padding:10px 0;font:inherit;color:inherit;cursor:pointer;text-align:left"><span style="flex:1;min-width:0"><b style="display:block;font-size:15px;overflow-wrap:anywhere">${E(nom)}</b><small style="display:block;font-size:13px;color:#6B5E55">${E(hora(new Date(o.creado_en)))} · ${E(ref(o.id))} · ${E(q.n.split(' ')[0])}</small></span><span style="text-align:right;white-space:nowrap"><b style="display:block;font-size:16px">${M(Number(o.costo_delivery)||0)}</b><small style="display:block;font-size:12.5px;font-weight:700;color:${pg==='Pendiente de cobro'?'#B42318':'#6B5E55'}">${E(pg)}</small></span></button>`}).join('')}</div>`;
        if(L.length>V.length)h+=`<button type="button" class="vmas" style="width:100%;min-height:48px;background:#FFFFFF;border:1px solid #E9DFD6;border-radius:14px;font-weight:800;font-size:16px;color:#1F1A17;cursor:pointer" data-sa="mas">Ver más (${L.length-V.length})</button>`}
      h+=U.note('Suma lo que cobra Pidemás por el delivery de cada pedido entregado, según el día en que se hizo el pedido. Incluye los deliverys de los motorizados y los que registraste con «Delivery que hice yo». No incluye el valor de los productos.');
      return {body:h}},
    async a(x){const k='deliverys del día',f=SF[k],p=x.split(':'),hoy=gnDia(Date.now());
      if(p[0]==='d'){const n=gnSum(f.dia||hoy,+p[1]);if(n<=hoy&&n>=gnSum(hoy,-40)){f.dia=n;f.lim=30}return}
      if(p[0]==='mas'){f.lim=(f.lim||30)+30;return}}};
  /* --- Invitación a negocios: carta para invitar a un negocio a Pidemás. Solo se escribe el nombre del negocio (y, si quieres, a quién va dirigida) y se descarga en PDF con ese nombre --- */
  const ivFecha=()=>{const t=new Date().toLocaleDateString('es-PE',{timeZone:'America/Lima',day:'numeric',month:'long',year:'numeric'});return 'Piura, '+t};
  /* mismos rubros que el formulario de afiliación (pidemas.pe/inscripcion) */
  const IV_GR=[
  ['comida','Comida y bebidas',['Restaurantes','Comida criolla','Pizzerías','Pollerías','Hamburgueserías','Comida rápida','Sangucherías','Paviferías','Cevicherías','Chifas','Sushi y comida japonesa','Parrillas y anticuchos','Heladerías','Cafeterías','Juguerías','Dulcerías y pastelerías','Panaderías']],
  ['mercado','Mercado y farmacia',['Bodegas y minimarkets','Fruterías y verdulerías','Carnicerías','Licorerías','Farmacias y boticas']],
  ['tiendas','Tiendas',['Ropa y moda','Calzado y zapatillas','Accesorios y bisutería','Tecnología','Celulares y accesorios','Belleza y cuidado personal','Hogar y decoración','Ferreterías','Deportes','Bebés y maternidad','Florerías y regalos','Mascotas','Librerías y útiles escolares','Jugueterías']],
  ['servicios','Servicios',['Lavanderías']]
];
  /* palabras según el tipo de negocio: comida → carta y platos; servicios → lista de servicios; lo demás → catálogo y productos */
  const ivT=t=>{const g=(IV_GR.find(x=>x[2].includes(t))||['comida'])[0];
    return g==='comida'?{g,lista:'carta',su:'su carta',items:'platos y productos',masv:'platos más pedidos',subir:'Sube sus platos con fotos y precios'}
      :g==='servicios'?{g,lista:'lista de servicios',su:'su lista de servicios',items:'servicios',masv:'servicios más pedidos',subir:'Sube sus servicios con fotos y precios'}
      :{g,lista:'catálogo',su:'su catálogo',items:'productos',masv:'productos más vendidos',subir:'Sube sus productos con fotos y precios'}};
  function ivHtml(neg,at,firma,tipo){const N=E(neg||'Nombre del negocio'),A=String(at||'').trim(),T=ivT(tipo);
    return `<h1>Invitación para ser parte de pidemas.pe</h1>
<p class="meta">${E(ivFecha())}</p>
<p>Señores<br><b>${N}</b>${A?`<br>Atención: ${E(A)}`:''}<br>Presente.</p>
<p>Reciban un cordial saludo de <b>pidemas.pe</b>, la plataforma de pedidos y delivery hecha en Piura. Nos alegra invitar a <b>${N}</b> a formar parte de nuestra tienda web <b>pidemas.pe</b> y de nuestra app, para que más clientes de Piura que ya piden por Pidemás conozcan sus ${T.items}.</p>
<h2>Beneficios para ${N}</h2>
<ul>
<li><b>Su tienda virtual en pidemas.pe y en nuestra app.</b> Sus clientes lo encuentran por nombre o por categoría y le piden desde ahí, sin descargar nada. Además, tiene su propio enlace para compartir en sus redes y por WhatsApp.</li>
<li><b>Nosotros llevamos sus pedidos.</b> Nuestros motorizados, con GPS, recogen en su local y entregan a su cliente de lunes a sábado, de 9:00 a. m. a 10:00 p. m. No necesita repartidores propios.</li>
<li><b>Su propio panel en el celular.</b> Recibe cada pedido al instante con un aviso, lo acepta, indica el tiempo de preparación y avisa cuando está listo para recoger.</li>
<li><b>${T.su.charAt(0).toUpperCase()+T.su.slice(1)} siempre al día.</b> ${T.subir}, maneja su horario de atención y pone en pausa los pedidos cuando lo necesite.</li>
<li><b>Reportes de sus ventas.</b> Ve sus pedidos de hoy, de los últimos 7 y 30 días, y cuáles son sus ${T.masv}.</li>
<li><b>Pagos claros.</b> Se trabaja en efectivo o por Yape. En la sección «Mis pagos» ve lo que Pidemás le paga, con la captura del Yape o la confirmación de cada pago en efectivo.</li>
</ul>
<h2>¿Cómo afiliarse?</h2>
<ol>
<li>Complete la solicitud en <b>pidemas.pe/inscripcion</b>. Son 4 pasos cortos.</li>
<li>Le escribimos por WhatsApp, armamos ${T.su} y le damos acceso a su panel.</li>
<li>Empieza a recibir pedidos y Pidemás los entrega por usted.</li>
</ol>
<p>Será un gusto trabajar con <b>${N}</b> y ayudarle a vender más. Atentamente,</p>
<div class="firmas"><div class="fi">${firma?`<img class="im" src="${E(firma)}" alt="Firma">`:''}<p><b>Roberto Gil Facundo</b><br>Gerente<br>GRUPO PIDEMAS E.I.R.L.</p></div></div>
<p class="meta">pidemas.pe · soporte@pidemas.pe · Piura, Perú</p>`}
  /* ===== Avisos a negocios: mensajes del administrador para mejorar la carta ===== */
  const AV_TPL={
    fotos:{n:'Subir fotos a los productos',t:'Sube fotos a tus productos',m:'Hola {negocio}: {sinfoto} de tus {total} productos todavía no tienen foto. Los clientes compran más cuando ven lo que van a recibir. Entra a Productos y agrega una foto clara de cada uno: {foto_hint}.',need:r=>r.sin_foto>0},
    detalle:{n:'Detallar qué incluye cada producto',t:'Cuéntale al cliente qué incluye cada producto',m:'Hola {negocio}: {sindesc} de tus {total} productos no tienen descripción. Escribe qué incluye cada uno ({detalle_hint}) para que el cliente sepa exactamente qué va a comprar.',need:r=>r.sin_descripcion>0},
    carta:{n:'Mejorar la carta o catálogo completo',t:'Mejora tu {carta} en Pidemás',m:'Hola {negocio}: {una_carta} {completa} vende más. Revisa que cada producto tenga foto clara, descripción de lo que incluye, precio correcto y categoría ordenada. Hoy te faltan {sinfoto} fotos y {sindesc} descripciones.',need:r=>r.sin_foto>0||r.sin_descripcion>0},
    logo:{n:'Subir el logo',t:'Sube el logo de tu negocio',m:'Hola {negocio}: tu negocio aún no tiene logo. Súbelo en Perfil para que los clientes te reconozcan y confíen en tu negocio.',need:r=>!r.con_logo},
    horario:{n:'Revisar el horario',t:'Revisa tu horario de atención',m:'Hola {negocio}: revisa que tu horario esté al día en Perfil. Si cierras antes o abres un día especial, cámbialo para no perder pedidos.',need:()=>true},
    libre:{n:'Mensaje libre',t:'',m:'',need:()=>true}};
  /* El texto se adapta al rubro: no es lo mismo una pollería que una tienda de ropa o una farmacia */
  const AV_RUB={
    comida:{carta:'carta',foto:'con buena luz y el plato bien servido',det:'ingredientes, tamaño, acompañamientos, cremas o presas'},
    tienda:{carta:'catálogo',foto:'con buena luz, fondo limpio y desde varios ángulos',det:'marca, talla o medidas, color, material y para qué sirve'},
    belleza:{carta:'catálogo',foto:'mostrando el envase y la marca con buena luz',det:'marca, contenido en ml o g, tipo de piel o cabello y modo de uso'},
    farmacia:{carta:'catálogo',foto:'del envase completo y legible',det:'nombre, presentación, contenido y laboratorio'},
    abarrotes:{carta:'catálogo',foto:'del producto o su envase con buena luz',det:'marca, peso o contenido, presentación y unidad de venta'},
    servicio:{carta:'lista de servicios',foto:'de tu local o de una prenda lista',det:'qué prendas incluye, precio por kilo o por prenda y tiempo de entrega'}};
  const avRubro=c=>{c=String(c||'').toLowerCase();if(/farmac|botica/.test(c))return 'farmacia';if(/lavander/.test(c))return 'servicio';if(/belleza/.test(c))return 'belleza';
    if(/ropa|calzado|accesorios|tecnolog|celular|hogar|ferreter|deporte|beb[eé]s|florer|mascota|librer|juguet/.test(c))return 'tienda';if(/bodega|fruter|carnicer|licor/.test(c))return 'abarrotes';return 'comida'};
  const avTxt=(t,r)=>{const x=AV_RUB[avRubro(r.categoria)];return String(t||'').replace(/\{una_carta\}/g,x.carta==='carta'?'una carta':x.carta==='catálogo'?'un catálogo':'una '+x.carta).replace(/\{completa\}/g,x.carta==='catálogo'?'completo':'completa').replace(/\{carta\}/g,x.carta).replace(/\{foto_hint\}/g,x.foto).replace(/\{detalle_hint\}/g,x.det).replace(/\{negocio\}/g,sedeSep(r.nombre)[0]).replace(/\{total\}/g,r.productos).replace(/\{sinfoto\}/g,r.sin_foto).replace(/\{sindesc\}/g,r.sin_descripcion)};
  SEC['avisos a negocios']={g:'Negocios',t:'Avisos a negocios',rf:1,
    load:async()=>{const r=await D().rpc('pd_negocios_resumen_carta');if(r.error)throw r.error;return r.data||[]},
    v(){const k='avisos a negocios',c=datos(k,this.load),f=SF[k];
      if(!c.data)return {body:cargando(c)};
      const L2=c.data,ok2=r=>r.usuarios>0;
      if(!f.tpl){f.tpl='fotos';f.tit=AV_TPL.fotos.t;f.msg=AV_TPL.fotos.m;f.auto=1}
      if(!f.sel||f.auto){f.sel={};L2.filter(r=>ok2(r)&&AV_TPL[f.tpl].need(r)).forEach(r=>f.sel[r.negocio_id]=1);f.auto=0}
      const ids=L2.filter(r=>f.sel[r.negocio_id]&&ok2(r)),prim=ids[0];
      let h=U.note('Envía un aviso a los negocios que eligas. Les llega como notificación y lo ven en Avisos, pestaña Pidemás. El texto se adapta al rubro de cada negocio (carta o catálogo, qué detallar, cómo tomar la foto). Puedes usar {negocio}, {total}, {sinfoto} y {sindesc}.');
      h+=`<div class="cd"><div class="fld"><label>Tipo de aviso</label><select data-in="av:tpl" style="height:56px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;width:100%;background:#fff">${Object.keys(AV_TPL).map(x=>`<option value="${x}"${f.tpl===x?' selected':''}>${E(AV_TPL[x].n)}</option>`).join('')}</select></div>
        <div class="fld"><label>Título</label><input data-in="av:tit" value="${E(f.tit||'')}" maxlength="120" autocomplete="off"></div>
        <div class="fld"><label>Mensaje</label><textarea data-in="av:msg" maxlength="1500" style="min-height:130px;padding:14px 16px;border-radius:14px;border:1.5px solid #F1E4DA;font:inherit;font-size:16px;width:100%;box-sizing:border-box">${E(f.msg||'')}</textarea></div></div>`;
      h+=`<div class="cd"><div class="lbl">Negocios (${ids.length} elegido${ids.length===1?'':'s'})</div><div class="chips" style="flex-wrap:wrap"><button type="button" data-sa="falta">Solo a los que les falta</button><button type="button" data-sa="todos">Todos</button><button type="button" data-sa="ninguno">Ninguno</button></div>`+
        L2.map(r=>{const on=!!f.sel[r.negocio_id]&&ok2(r);
          return `<button type="button" class="b${on?' o':''}" style="height:auto;min-height:56px;padding:10px 14px;justify-content:flex-start;text-align:left;flex-direction:column;align-items:flex-start;gap:2px${ok2(r)?'':';opacity:.5'}" data-sa="sel:${E(r.negocio_id)}"${ok2(r)?'':' disabled'}><b>${on?'✓ ':''}${E(r.nombre)}</b><span style="font-size:12px;font-weight:600;opacity:.8">${E(r.categoria||'Sin rubro')}${r.slug?' · pidemas.pe/'+E(r.slug):''}</span><span style="font-size:13px;font-weight:600">${ok2(r)?r.productos+' productos · sin foto '+r.sin_foto+' · sin descripción '+r.sin_descripcion+(r.ultimo_aviso?' · último aviso '+new Date(r.ultimo_aviso).toLocaleDateString('es-PE',{day:'2-digit',month:'short',timeZone:'America/Lima'}):''):'Sin acceso a la app (créalo en Configurar negocios › Acceso): no puede recibir avisos'}</span></button>`}).join('')+`</div>`;
      if(prim)h+=`<div class="lbl" style="margin:6px 4px 0">Así lo verá ${E(sedeSep(prim.nombre)[0])}</div><div class="cd" style="gap:6px"><b>${E(avTxt(f.tit,prim))}</b><span style="white-space:pre-line;font-size:15px;line-height:1.45">${E(avTxt(f.msg,prim))}</span></div>`;
      const listo=ids.length&&String(f.tit||'').trim()&&String(f.msg||'').trim();
      h+=`<button type="button" class="b o" data-sa="enviar"${listo?'':' disabled'}>Enviar a ${ids.length||'…'} negocio${ids.length===1?'':'s'}</button>`;
      return {body:h}},
    async a(x){const k='avisos a negocios',f=SF[k],c=C2['s:'+k],L2=(c&&c.data)||[];if(!f.sel)f.sel={};
      if(x==='falta'){f.sel={};L2.filter(r=>r.usuarios>0&&AV_TPL[f.tpl].need(r)).forEach(r=>f.sel[r.negocio_id]=1);return}
      if(x==='todos'){f.sel={};L2.filter(r=>r.usuarios>0).forEach(r=>f.sel[r.negocio_id]=1);return}
      if(x==='ninguno'){f.sel={};return}
      if(x.startsWith('sel:')){const id=x.slice(4);if(f.sel[id])delete f.sel[id];else f.sel[id]=1;return}
      if(x==='enviar'){const ids=L2.filter(r=>f.sel[r.negocio_id]&&r.usuarios>0);if(!ids.length||!String(f.tit||'').trim()||!String(f.msg||'').trim()){mal('Elige al menos un negocio y escribe el título y el mensaje.');return}
        if(!(await conf('¿Enviar este aviso a '+ids.length+' negocio'+(ids.length===1?'':'s')+'?')))return;
        const r=await D().rpc('pd_avisar_negocios',{p_items:ids.map(n=>({negocio_id:n.negocio_id,titulo:avTxt(f.tit,n),mensaje:avTxt(f.msg,n)}))});
        if(r.error)throw r.error;
        f.sel={};if(c)c.t=0;ok('Aviso enviado a '+ids.length+' negocio'+(ids.length===1?'':'s')+'.')}}};
  /* --- Delivery por local (solo admin): cuánto deja en delivery cada local, de tienda o de servicios (recojo, compra, encomienda) --- */
  const dlDia=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:'America/Lima'});
  const dlN=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  const dlParte=t=>{const s=String(t||'').trim(),m=s.match(/^(.*?)\s*\(([^)]*)\)\s*$/);return m?{b:m[1].trim(),s:m[2].trim()}:{b:s,s:''}};
  const dlTipo=o=>o.tipo_servicio==='recojo_entrega'?'Recojo y entrega':o.tipo_servicio==='compra'?'Compra':o.tipo_servicio==='encomienda'?'Encomienda':o.negocio_id?'Tienda':(o.tipo_servicio?String(o.tipo_servicio).replace(/_/g,' '):'Otro');
  SEC['crear contadora']={g:'Contabilidad',t:'Crear contadora',
    v(){const k='crear contadora',f=SF[k];f.p=f.p||'nuevo';f.paso=f.paso||0;
      let h=`<div class="seg" style="grid-template-columns:1fr 1fr">${[['nuevo','Nueva contadora'],['cuentas','Cuentas de acceso']].map(x=>`<button type="button" class="${f.p===x[0]?'on':''}" data-sa="p:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      if(f.p==='cuentas'){if(f.cuentas===undefined)accCargar('contadora',f);
        h+=`<div class="row" style="justify-content:space-between;align-items:center;margin:4px 4px 0"><div class="lbl" style="margin:0">Cuentas registradas</div><button type="button" class="b" style="height:36px;padding:0 12px" data-sa="rf">Actualizar</button></div>`+accLista('contadora',f);
        if(Array.isArray(f.cuentas)&&f.cuentas.length)h+=`<div class="cd"><div class="lbl">Suspender o reactivar</div>${f.cuentas.map(x=>`<div class="row" style="align-items:center"><span style="flex:1 1 0%;min-width:0"><b style="display:block">${E(x.nombre_completo||'Contadora')}</b><span style="font-size:13px;color:#6B5E55">${x.activo===false?'Suspendida: no puede entrar':'Activa: puede entrar a Contabilidad'}</span></span><button type="button" class="b" style="height:40px;padding:0 12px${x.activo===false?'':';color:#B42318'}" data-sa="susp:${E(x.user_id)}:${x.activo===false?1:0}">${x.activo===false?'Reactivar':'Suspender'}</button></div>`).join('')}</div>`;
        return {body:h}}
      if(f.paso===2)return {body:h+`<div class="cd" style="align-items:center;text-align:center;gap:10px;padding:22px 16px"><span style="width:56px;height:56px;border-radius:50%;background:#E7F6EC;color:#0F5E2E;display:flex;align-items:center;justify-content:center">${IC.check}</span><b style="font-size:19px">Contadora y cuenta listas</b><span style="font-size:15px;color:#6B5E55">${E(f.nombre||'')} ya puede entrar a <b>pidemas.pe/contadora</b> con su correo y contraseña.</span></div>`,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="otro">Registrar otra contadora</button>`};
      if(f.paso===1)return {body:h+psoUI(['Datos de la contadora','Acceso a Contabilidad'],1)+`<div class="cd"><span style="font-size:14px;color:#6B5E55">Con este correo y contraseña ${E(String(f.nombre||'la contadora').split(' ')[0])} entra a pidemas.pe/contadora. Entrégale la contraseña por un medio privado.</span>${accCampos('cc',f)}</div>`,
        foot:`<div class="row"><button type="button" class="b" style="flex:1;height:54px" data-sa="atras">Atrás</button><button type="button" class="b o" style="flex:1.6;height:54px;font-size:16px" data-sa="acc">Crear acceso</button></div>`};
      h+=psoUI(['Datos de la contadora','Acceso a Contabilidad'],0)+`<div class="cd"><span style="font-size:14px;color:#6B5E55">Con estos datos la verás en Contabilidad y le podrás enviar su acceso por WhatsApp.</span>
        <div class="fld"><label>Nombre y apellidos</label><input data-in="cc:nombre" value="${E(f.nombre||'')}" placeholder="Nombre completo de la contadora"></div>
        <div class="fld"><label>Teléfono / WhatsApp</label><input type="tel" inputmode="tel" maxlength="15" data-in="cc:tel" value="${E(f.tel||'')}" placeholder="Número de contacto"></div></div>`;
      return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">Continuar</button>`}},
    async a(x){const k='crear contadora',f=SF[k],op=x.split(':')[0],arg=x.split(':').slice(1).join(':');
      if(op==='p'){f.p=arg;if(arg==='cuentas')f.cuentas=undefined;return}
      if(op==='rf'){f.cuentas=undefined;return}
      if(op==='susp'){const [uid,on]=arg.split(':');if(on!=='1'&&!(await pregunta('¿Suspender esta cuenta?\nYa no podrá entrar a Contabilidad.')))return;
        const r=await D().rpc('admin_contadora_activa',{p_id:uid,p_activo:on==='1'});if(r.error){mal('No se pudo cambiar: '+r.error.message);return}ok(on==='1'?'Cuenta reactivada.':'Cuenta suspendida.');f.cuentas=undefined;return}
      if(await accAccion('contadora',f,op,arg))return;
      if(op==='guardar'){const nombre=String(f.nombre||'').trim().replace(/\s+/g,' '),tel=String(f.tel||'').trim();
        if(nombre.split(' ').length<2){mal('Escribe el nombre y los apellidos de la contadora.');return}if(!tel){mal('Escribe el teléfono o WhatsApp de la contadora.');return}
        f.nombre=nombre;f.paso=1;return}
      if(op==='atras'){f.paso=0;return}
      if(op==='acc'){const em=String(f.em||'').trim().toLowerCase(),pw=String(f.pw||'');
        if(/[^\x21-\x7e]/.test(em)){mal('El correo no puede llevar ñ, tildes ni espacios.');return}if(!emailOk(em)){mal('Escribe un correo válido.');return}if(pw.length<12){mal('La contraseña debe tener al menos 12 caracteres.');return}
        try{await accInvocar('crear-acceso-contadora',{nombre:f.nombre,telefono:f.tel||'',email:em,password:pw})}catch(e){mal('No se pudo crear la cuenta: '+(e.message||e));return}
        try{window.pdMensajeAcceso&&window.pdMensajeAcceso({tipo:'contadora',nombre:f.nombre,telefono:f.tel||'',email:em,password:pw})}catch(_){}
        f.em='';f.pw='';f.ver=false;f.paso=2;return}
      if(op==='otro'){SF[k]={p:'nuevo',paso:0};return}
    }};
  window.pdAbrirConta=function(){if(document.getElementById('pdConta'))return;
    const d=document.createElement('div');d.id='pdConta';d.style.cssText='position:fixed;inset:0;z-index:2147483600;background:#FFF9F5;display:flex;flex-direction:column';
    d.innerHTML='<div style="flex:0 0 auto;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px;background:#FFF9F5;border-bottom:1px solid #F1E4DA;font-family:Inter,system-ui,sans-serif"><button type="button" aria-label="Volver" style="width:44px;height:44px;border-radius:14px;border:1.5px solid #F1E4DA;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1F1A17" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="display:block!important;width:22px!important;height:22px!important;visibility:visible!important;opacity:1!important"><path d="M15 18l-6-6 6-6" style="stroke:#1F1A17!important;fill:none!important"/></svg></button><b style="font-size:18px;color:#1F1A17">Volver al admin</b></div><iframe src="/contadora/?desde=admin" title="Contabilidad" style="flex:1;width:100%;border:0;background:#FFF9F5"></iframe>';
    const cerrar=()=>{d.remove();removeEventListener('keydown',esc,true)};const esc=e=>{if(e.key==='Escape'){e.stopPropagation();cerrar()}};
    d.querySelector('button').onclick=cerrar;addEventListener('keydown',esc,true);document.body.appendChild(d)};
  SEC['contabilidad']={g:'Contabilidad',t:'Contabilidad y contadora',rf:1,
    load:async()=>{const [c,d,h]=await Promise.all([D().rpc('admin_contadoras'),D().from('conta_documentos').select('id,estado,monto,vence').eq('estado','pendiente'),D().from('conta_honorarios').select('id,estado,monto').eq('estado','pendiente')]);
      if(c.error)throw c.error;return {c:c.data||[],d:d.data||[],h:h.data||[]}},
    v(){const k='contabilidad',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      const {c:C,d:Dd,h:Hh}=c.data,tot=a=>a.reduce((s,x)=>s+Number(x.monto||0),0);
      let h=U.note('La contadora entra a <b>pidemas.pe/contadora</b> con su propio correo. Ahí sube las boletas de los motorizados, ve los sueldos pagados y los contratos, registra tributos y deudas por pagar, y sus recibos por honorarios. Tú también puedes entrar con tu cuenta de admin.');
      h+=`<button type="button" class="b o" style="height:54px;font-size:16px;width:100%" data-sa="abrir">Abrir Contabilidad</button>`;
      h+=`<div class="cd"><div class="lbl">Pendiente</div>
        <span style="font-size:15px">Tributos y deudas por pagar: <b>${Dd.length}</b>${Dd.length?' · S/ '+tot(Dd).toFixed(2):''}</span>
        <span style="font-size:15px">Honorarios por pagar a la contadora: <b>${Hh.length}</b>${Hh.length?' · S/ '+tot(Hh).toFixed(2):''}</span></div>`;
      h+=`<div class="cd"><div class="lbl">Cuentas de contadora</div>${C.length?C.map(x=>`<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #F1E4DA"><div style="flex:1;min-width:0"><b style="display:block">${E(x.nombre_completo||'Contadora')}</b><span style="font-size:13px;color:#6B5E55;overflow-wrap:anywhere">${E(x.email||'')}</span><br>${x.activo?'<span style="font-size:12px;font-weight:800;color:#15803D">Activa</span>':'<span style="font-size:12px;font-weight:800;color:#B42318">Suspendida</span>'}</div><button type="button" class="b" style="height:38px;padding:0 12px;font-size:14px${x.activo?';color:#B42318':''}" data-sa="act:${x.id}:${x.activo?0:1}">${x.activo?'Suspender':'Reactivar'}</button></div>`).join(''):'<span style="font-size:14px;color:#6B5E55">Aún no hay ninguna cuenta.</span>'}</div>`;
      h+=`<span style="display:block;margin:0 6px 10px;font-size:13px;color:#6B5E55">Para crear o editar la cuenta de la contadora usa <b>Más › Crear contadora</b>.</span>`;
      return {body:h}},
    async a(x){const k='contabilidad',f=SF[k],p=x.split(':');
      if(p[0]==='abrir'){window.pdAbrirConta&&window.pdAbrirConta();return}
      if(p[0]==='act'){const on=p[2]==='1';if(!on&&!(await pregunta('¿Suspender esta cuenta?\nYa no podrá entrar a Contabilidad.')))return;const r=await D().rpc('admin_contadora_activa',{p_id:p[1],p_activo:on});if(r.error)throw r.error;ok(on?'Cuenta reactivada.':'Cuenta suspendida.');recargar(k);return}
      if(p[0]==='crear'){const nom=String(f.nom||'').trim(),em=String(f.em||'').trim().toLowerCase(),pw=String(f.pw||'');
        if(nom.length<3){mal('Escribe el nombre de la contadora.');return}if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)||/[^\x21-\x7e]/.test(em)){mal('Escribe un correo válido (sin tildes ni espacios).');return}if(pw.length<12){mal('La contraseña debe tener al menos 12 caracteres.');return}
        await accInvocar('crear-acceso-contadora',{nombre:nom,telefono:f.cel||'',email:em,password:pw});
        Object.assign(f,{nom:'',cel:'',em:'',pw:''});ok('Cuenta creada. Ya puede entrar a pidemas.pe/contadora con ese correo y contraseña.');recargar(k);return}
    }};
  /* --- Libro de reclamaciones (virtual, tienda) --- */
  const lrDias=t=>{let d=new Date(t),n=0;const hoy=new Date();while(d<hoy){d=new Date(d.getTime()+864e5);const w=d.getDay();if(w&&w<6)n++}return n};
  SEC['libro de reclamaciones']={g:'Clientes',t:'Libro de reclamaciones',rf:1,
    load:async()=>{const r=await D().from('libro_reclamaciones').select('*').order('creado_en',{ascending:false});if(r.error)throw r.error;return r.data||[]},
    v(){const k='libro de reclamaciones',c=datos(k,this.load),f=SF[k];f.p=f.p||'pendiente';if(!c.data)return {body:cargando(c)};
      const L2=c.data,np=L2.filter(x=>x.estado!=='respondido').length;
      let h=U.note('Lo que los clientes registran en pidemas.pe/reclamaciones y en la página de Élixir (marcados «Élixir»). Por ley debes responder en un máximo de 15 días hábiles.');
      h+=`<div class="seg" style="grid-template-columns:1fr 1fr">${[['pendiente','Por responder · '+np],['respondido','Respondidos · '+(L2.length-np)]].map(x=>`<button type="button" class="${f.p===x[0]?'on':''}" data-sa="p:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      const R=L2.filter(x=>(x.estado==='respondido')===(f.p==='respondido'));
      if(!R.length)return {body:h+vacio(f.p==='respondido'?'Aún no hay respondidos.':'No hay reclamos por responder.')};
      const D2='display:block;font-size:14px;color:#4A3F38;line-height:1.45;overflow-wrap:anywhere';
      h+=R.map(x=>{const d=lrDias(x.creado_en),rest=15-d,col=x.estado==='respondido'?'#15803D':rest<=3?'#B42318':'#C4410C',t=String(x.telefono||'').replace(/\D/g,'').slice(-9);
        return `<div class="cd" style="border-left:4px solid ${col};gap:6px">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:16px">N.° ${E(x.numero)}${x.negocio_id==='0c04314d-4681-4053-a151-a98f5c8fce77'?' · Élixir':''}</b><span style="font-size:12px;font-weight:800;color:${col};background:${x.estado==='respondido'?'#E6F4EA':'#FDEBDF'};border-radius:999px;padding:3px 9px">${x.estado==='respondido'?'Respondido':rest>=0?'Quedan '+rest+' días hábiles':'Vencido'}</span></div>
          <span style="${D2}"><b>${x.tipo==='queja'?'Queja':'Reclamo'}</b> · ${E(fecha(x.creado_en))}</span>
          <span style="${D2}">${E(x.nombre)} · ${E(x.doc_tipo)} ${E(x.documento)}${x.menor?' · menor (apoderado: '+E(x.apoderado||'')+')':''}</span>
          <span style="${D2}">${E(x.telefono)} · ${E(x.correo)}</span>
          <span style="${D2}">${E(x.domicilio)}</span>
          <span style="${D2}">${E(x.bien)}${x.pedido_ref?' · Pedido '+E(x.pedido_ref):''}${x.monto!=null?' · S/ '+E(x.monto):''} — ${E(x.descripcion)}</span>
          <span style="${D2}"><b>Detalle:</b> ${E(x.detalle)}</span>
          <span style="${D2}"><b>Solicita:</b> ${E(x.pedido_consumidor)}</span>
          ${x.respuesta?`<span style="${D2};background:#E6F4EA;border-radius:12px;padding:8px 10px"><b>Respuesta (${E(fecha(x.respondido_en))}):</b> ${E(x.respuesta)}</span>`:''}
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">${t?`<a class="b" style="height:40px;padding:0 12px;font-size:14px;color:#15803D" href="https://wa.me/51${t}" target="_blank" rel="noopener">WhatsApp</a>`:''}<a class="b" style="height:40px;padding:0 12px;font-size:14px" href="mailto:${E(x.correo)}?subject=${encodeURIComponent('Respuesta a su '+x.tipo+' N.° '+x.numero+' – Pidemás')}">Correo</a>${x.estado!=='respondido'?`<button type="button" class="b o" style="height:40px;padding:0 12px;font-size:14px" data-sa="resp:${x.id}">Registrar respuesta</button>`:''}</div></div>`}).join('');
      return {body:h}},
    async a(x){const k='libro de reclamaciones',f=SF[k],p=x.split(':');
      if(p[0]==='p'){f.p=p[1];return}
      if(p[0]==='resp'){const t=await pedirL('Respuesta al cliente\nEscribe lo que le respondiste (por correo o WhatsApp). Quedará guardado como constancia.','');if(t==null||!String(t).trim())return;
        const q=await D().from('libro_reclamaciones').update({respuesta:String(t).trim(),estado:'respondido',respondido_en:new Date().toISOString()}).eq('id',+p[1]).select('id').maybeSingle();
        if(q.error||!q.data){mal('No se pudo guardar: '+((q.error&&q.error.message)||'sin permiso'));return}ok('Respuesta guardada');recargar(k);return}}};
  /* --- Pasarela Culqi: Yape en línea en la tienda --- */
  SEC['pasarela culqi']={g:'Configuración',t:'Pasarela Culqi',rf:1,
    load:async()=>{const [a,b,c]=await Promise.all([D().from('ajustes_pidemas').select('valor').eq('clave','culqi').maybeSingle(),D().from('culqi_cobros').select('id,charge_id,monto,base,comision,estado,metodo,prueba,pedido_id,email,creado_en').order('creado_en',{ascending:false}).limit(40),D().functions.invoke('culqi-pago',{body:{accion:'estado'}}).catch(()=>({data:null}))]);
      if(a.error)throw a.error;return {cfg:Object.assign({activo:false,public_key:'',pct:3.44,fijo_usd:0.2,tc:3.75,igv:true,metodos:{yape:true,tarjeta:false}},(a.data&&a.data.valor)||{}),cobros:b.data||[],estado:(c&&c.data)||null}},
    v(){const k='pasarela culqi',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      if(!f.C){f.C=JSON.parse(JSON.stringify(c.data.cfg));f.C.metodos=f.C.metodos||{yape:true}}
      const C=f.C,st=c.data.estado,pk=String(C.public_key||'').trim(),fee=b=>Math.round((b*(+C.pct||0)/100+(+C.fijo_usd||0)*(+C.tc||0))*(C.igv?1.18:1)*100)/100;
      const okI=(ok,t,sub)=>`<div class="mv" style="align-items:flex-start"><span class="ic" style="background:${ok?'#E6F4EA':'#FDECEA'};color:${ok?'#15803D':'#B42318'};font-weight:800">${ok?'✓':'!'}</span><span class="tx"><b>${t}</b><span>${sub}</span></span></div>`;
      let h=U.note('Tus clientes pagan con Yape desde la tienda y el pedido llega ya pagado: el motorizado no cobra. La comisión de Culqi la paga el cliente y se le muestra antes de pagar.');
      h+=`<div class="cd"><div class="lbl">Lo que falta</div>${okI(!!pk,'Llave pública',pk?(pk.startsWith('pk_live')?'De producción (cobros reales)':'De prueba (no cobra de verdad)'):'Pégala abajo. Está en CulqiPanel › Desarrollo › API Keys.')}${okI(!!(st&&st.secreto),'Llave privada en Supabase',st&&st.secreto?(st.prueba?'Configurada · de prueba':'Configurada · de producción'):'Falta el secreto CULQI_SECRET_KEY en Supabase › Edge Functions › Secrets.')}${okI(!!C.activo,'Visible para todos los clientes',C.activo?'Encendida':'Apagada. Mientras tanto solo la ves tú abriendo pidemas.pe/?culqi=1')}</div>`;
      h+=`<div class="cd"><div class="row" style="justify-content:space-between;align-items:center"><span class="tx"><b style="display:block;font-size:16px">Mostrar «Yape en línea» en la tienda</b><span style="font-size:13px;color:#6B5E55">${pk?'Enciéndela cuando Culqi apruebe tu cuenta.':'Primero pega la llave pública.'}</span></span>${tSw(C.activo,'cq:act','Pasarela activa')}</div>
        <div class="fld"><label for="cqPk">Llave pública (pk_test_… o pk_live_…)</label><input id="cqPk" data-in="cq:public_key" value="${E(C.public_key||'')}" placeholder="pk_test_…" autocomplete="off" spellcheck="false"></div></div>`;
      h+=`<div class="cd"><div class="lbl">Comisión que paga el cliente</div><div class="g2"><div class="fld"><label>Porcentaje (%)</label><input inputmode="decimal" data-in="cq:pct" value="${E(C.pct)}"></div><div class="fld"><label>Fijo por venta (US$)</label><input inputmode="decimal" data-in="cq:fijo_usd" value="${E(C.fijo_usd)}"></div></div>
        <div class="g2"><div class="fld"><label>Tipo de cambio (S/ por US$)</label><input inputmode="decimal" data-in="cq:tc" value="${E(C.tc)}"></div><div class="fld"><label>Sumar IGV (18%)</label><div class="row" style="height:50px;align-items:center">${tSw(C.igv,'cq:igv','Sumar IGV')}</div></div></div>
        <span style="font-size:14px;color:#6B5E55">Ejemplo: en un pedido de S/ 15 la comisión es <b>${M(fee(15))}</b>; en uno de S/ 30, <b>${M(fee(30))}</b>.</span></div>`;
      h+=`<div class="cd"><div class="lbl">Cómo puede pagar</div><div class="row" style="justify-content:space-between;align-items:center"><b>Yape</b>${tSw(C.metodos.yape!==false,'cq:m:yape','Yape')}</div><div style="font-size:13px;color:#6B5E55">En Pidemás solo se cobra en efectivo o por Yape.</div></div>`;
      if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
      const L2=c.data.cobros;
      h+=`<div class="lbl" style="margin:6px 4px 0">Pagos recibidos</div>`+(L2.length?`<div class="cd">${porDiaA(L2,x=>x.creado_en||x.pagado_en,x=>`<div class="mv" style="align-items:flex-start;border-left:4px solid ${x.estado!=='pagado'?'#B42318':x.pedido_id?'#15803D':'#C4410C'};padding-left:10px"><span class="tx"><b>${M(x.monto)} · ${E(x.metodo==='tarjeta'?'Tarjeta':'Yape')}${x.prueba?' · prueba':''}</b><span style="display:block">${E(fecha(x.creado_en))} · comisión ${M(x.comision)} · ${E(x.email||'')}</span><span style="display:block;margin-top:2px;font-weight:700;color:${x.estado!=='pagado'?'#B42318':x.pedido_id?'#15803D':'#C4410C'}">${x.estado!=='pagado'?'Rechazado':x.pedido_id?'Pedido #'+E(String(x.pedido_id).slice(0,8).toUpperCase()):'Pagado sin pedido · revisar o devolver'}</span></span></div>`)}</div>`:vacio('Todavía no hay pagos en línea.'));
      return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">Guardar</button>`}},
    async a(x){const k='pasarela culqi',f=SF[k],C=f.C;if(!C)return;f.msg='';
      if(x==='cq:act'){if(!C.activo&&!String(C.public_key||'').trim()){f.msg='Primero pega la llave pública.';return}C.activo=!C.activo;return}
      if(x==='cq:igv'){C.igv=!C.igv;return}
      if(x.startsWith('cq:m:')){const m=x.slice(5);C.metodos[m]=m==='yape'?C.metodos.yape===false:!C.metodos[m];return}
      if(x==='guardar'){const pk=String(C.public_key||'').trim();if(pk&&!/^pk_(test|live)_/.test(pk)){f.msg='La llave pública empieza con pk_test_ o pk_live_. No pegues aquí la privada (sk_).';return}
        if(/^sk_/.test(pk)){f.msg='Esa es la llave privada: no va aquí.';return}
        const v={activo:!!C.activo&&!!pk,public_key:pk,pct:Number(String(C.pct).replace(',','.'))||0,fijo_usd:Number(String(C.fijo_usd).replace(',','.'))||0,tc:Number(String(C.tc).replace(',','.'))||0,igv:!!C.igv,metodos:{yape:C.metodos.yape!==false,tarjeta:false}};
        const q=await D().from('ajustes_pidemas').upsert({clave:'culqi',valor:v,actualizado_en:new Date().toISOString()});if(q.error){mal('No se pudo guardar: '+q.error.message);return}
        f.C=null;ok('Pasarela guardada');recargar(k)}}};
  /* importar lugares de OpenStreetMap (Overpass) en la zona de Piura */
  const LC_IMP=[['supermercado','Supermercados'],['farmacia','Farmacias y boticas'],['centro_comercial','Centros comerciales y galerías'],['mercado','Mercados'],['ferreteria','Ferreterías'],['tienda','Tiendas (ropa, celulares, etc.)'],['bodega','Bodegas y minimarkets'],['libreria','Librerías']];
  const LC_Q={supermercado:['shop=supermarket','shop=wholesale'],farmacia:['amenity=pharmacy','shop=chemist'],centro_comercial:['shop=mall','shop=department_store','amenity=marketplace;name~"[Gg]aler"'],mercado:['amenity=marketplace'],ferreteria:['shop=hardware','shop=doityourself'],
    tienda:['shop=clothes','shop=shoes','shop=mobile_phone','shop=electronics','shop=cosmetics','shop=variety_store','shop=sports','shop=toys','shop=gift','shop=bag','shop=jewelry','shop=boutique'],bodega:['shop=convenience','shop=kiosk'],libreria:['shop=books','shop=stationery']};
  async function lcImportar(cats,ya){const bb='(-5.30,-80.76,-5.08,-80.55)';
    const sel=cats.flatMap(c=>(LC_Q[c]||[]).map(q=>{const [kv,ex]=q.split(';');const [a,b]=kv.split('=');return `nwr["${a}"="${b}"]["name"]${ex?'['+ex.replace('~','~')+']':''}${bb};`}));
    const qy='[out:json][timeout:60];('+sel.join('')+');out center tags;';
    const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(qy)});if(!r.ok)throw new Error('overpass');
    const j=await r.json();const cl=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
    const tipoDe=t=>t.amenity==='pharmacy'||t.shop==='chemist'?'farmacia':t.shop==='supermarket'||t.shop==='wholesale'?'supermercado':t.shop==='mall'||t.shop==='department_store'?'centro_comercial':t.amenity==='marketplace'?(/galer/i.test(t.name||'')?'centro_comercial':'mercado'):t.shop==='hardware'||t.shop==='doityourself'?'ferreteria':'otro';
    const vistos=new Set();const out=[];
    for(const e of (j.elements||[])){const t=e.tags||{};const nom=String(t.name||'').trim();const lat=e.lat??(e.center&&e.center.lat),lng=e.lon??(e.center&&e.center.lon);if(!nom||lat==null)continue;
      const key=cl(nom)+'|'+lat.toFixed(3)+','+lng.toFixed(3);if(vistos.has(key))continue;vistos.add(key);
      const dir=[t['addr:street'],t['addr:housenumber']].filter(Boolean).join(' ')||null;const dis=t['addr:district']||t['addr:suburb']||t['addr:city']||null;
      const mism=(ya||[]).filter(l=>cl(l.nombre)===cl(nom));const yaR=mism.some(l=>l.latitud!=null&&Math.abs(+l.latitud-lat)<0.003&&Math.abs(+l.longitud-lng)<0.003);const sinU=!yaR&&mism.find(l=>l.latitud==null);
      if(!yaR&&mism.length&&!sinU)continue;
      out.push({nombre:nom,tipo:tipoDe(t),direccion:dir,distrito:dis,telefono:t.phone||t['contact:phone']||null,lat,lng,ya:yaR,upd:sinU?sinU.id:null,sel:!yaR})}
    out.sort((a,b)=>a.tipo.localeCompare(b.tipo)||a.nombre.localeCompare(b.nombre,'es'));return out}
  SEC['lugares de compra']={g:'Servicios',t:'Lugares de compra',rf:1,
    load:async()=>{const r=await D().from('lugares_compra').select('*').order('nombre');if(r.error)throw r.error;return (r.data||[]).filter(x=>x.activo!==false)},
    v(){const k='lugares de compra',c=datos(k,this.load),f=SF[k];f.p=f.p||'lista';f.q=f.q||'';if(f.nn==null){f.nn='';f.nt='supermercado';f.nd='';f.nr='';f.nf='';f.paso=0;f.nubi=null}
      let h=`<div class="seg" style="grid-template-columns:1fr 1fr 1fr">${[['lista','Tus lugares'],['nueva','Nuevo lugar'],['imp','Del mapa']].map(x=>`<button type="button" class="${f.p===x[0]?'on':''}" data-sa="p:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      if(f.p==='imp'){f.ic=f.ic||['supermercado','farmacia','centro_comercial'];
        h+=`<div class="cd"><span style="font-size:14px;color:#6B5E55;line-height:1.45">Trae lugares de Piura, Castilla y Veintiséis de Octubre que ya están en el mapa libre (OpenStreetMap), con su ubicación. Elige qué tipos buscar.</span>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${LC_IMP.map(([kk,n])=>`<button type="button" class="b${f.ic.includes(kk)?' on':''}" style="min-height:48px;height:auto;padding:8px 10px;${f.ic.includes(kk)?'border:2px solid #C4410C;background:#FFF9F5;':''}" data-sa="ict:${kk}" aria-pressed="${f.ic.includes(kk)}">${n}</button>`).join('')}</div>
          <button type="button" class="b" style="height:50px" data-sa="ibus"${f.icarga?' disabled':''}>${f.icarga?'Buscando en el mapa…':'Buscar en el mapa'}</button>
          <span style="font-size:12.5px;color:#6B5E55">Datos © colaboradores de OpenStreetMap. Los que no estén en el mapa libre los agregas en «Nuevo lugar».</span></div>`;
        if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
        const IR=f.ir;
        if(IR){const sel=IR.filter(x=>x.sel).length;
          h+=`<div class="cd"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>${IR.length} lugares encontrados</b><button type="button" class="b" style="height:36px;padding:0 12px;font-size:13px" data-sa="itodo">${sel===IR.filter(x=>!x.ya).length?'Quitar todos':'Marcar todos'}</button></div>`+
            (IR.length?IR.slice(0,400).map((x,ii)=>`<button type="button" data-sa="isel:${ii}" style="display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 4px;border:0;border-top:1px solid #F1E4DA;background:#fff;cursor:pointer;color:#1F1A17;font:inherit"${x.ya?' disabled':''}><span style="flex:none;width:22px;height:22px;border-radius:6px;border:2px solid ${x.sel?'#C4410C':'#D9CCC2'};background:${x.sel?'#C4410C':'#fff'};color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800">${x.sel?'✓':''}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:15px">${E(x.nombre)}</b><small style="display:block;font-size:12.5px;color:#6B5E55">${E([LC_T1[x.tipo]||x.tipo,x.direccion].filter(Boolean).join(' · '))}${x.ya?' · <b style="color:#15803D">ya registrado</b>':x.upd?' · <b style="color:#C4410C">ya lo tienes: completa su ubicación</b>':''}</small></span></button>`).join(''):'<span style="font-size:14px;color:#6B5E55">No hay lugares de ese tipo en el mapa libre.</span>')+`</div>`;
          return {body:h,foot:sel?`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="iguardar">Guardar ${sel} lugar${sel>1?'es':''}</button>`:''}}
        return {body:h}}
      if(f.p==='nueva'){const P=['Nombre del lugar','Distrito y dirección','Ubicación en el mapa'],i=f.paso=Math.min(f.paso||0,2);
        h+=psoUI(P,i);
        if(i===0)h+=`<div class="cd"><span style="font-size:14px;color:#6B5E55">Por ejemplo Plaza Vea – Real Plaza o Mercado Modelo.</span><div class="fld"><label for="lcN">Nombre del lugar</label><input id="lcN" maxlength="80" data-in="sf:nn" value="${E(f.nn)}" placeholder="Ej. Plaza Vea – Real Plaza"></div>
          <div class="fld"><label for="lcT">Tipo</label><select id="lcT" data-in="sf:nt">${Object.keys(LC_T1).map(x=>`<option value="${x}"${f.nt===x?' selected':''}>${LC_T1[x]}</option>`).join('')}</select></div></div>`;
        if(i===1)h+=`<div class="cd"><span style="font-size:14px;color:#6B5E55">Ayuda al motorizado a encontrarlo.</span><div class="fld"><label for="lcD">Distrito</label><input id="lcD" maxlength="60" data-in="sf:nd" value="${E(f.nd)}" placeholder="Ej. Castilla"></div>
          <div class="fld"><label for="lcR">Dirección o referencia</label><input id="lcR" maxlength="120" data-in="sf:nr" value="${E(f.nr)}" placeholder="Opcional"></div>
          <div class="fld"><label for="lcF">Teléfono</label><input id="lcF" inputmode="tel" maxlength="20" data-in="sf:nf" value="${E(f.nf||'')}" placeholder="Opcional"></div></div>`;
        if(i===2)h+=`<div class="cd"><span style="font-size:14px;color:#6B5E55">Opcional: marca la puerta del lugar para que el motorizado llegue directo.</span><div class="pdmcSlot" data-k="lcn" data-lat="${E((f.nubi&&f.nubi.lat)??'')}" data-lng="${E((f.nubi&&f.nubi.lng)??'')}" data-tit="${E('Ubicación de '+(f.nn||'el lugar'))}" data-lin="${E((f.nubi&&f.nubi.direccion)||'')}"></div></div>`;
        if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
        const pie=i===0?`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="nsig">Siguiente</button>`:`<div class="row"><button type="button" class="b" style="flex:1;height:54px" data-sa="natr">Atrás</button><button type="button" class="b o" style="flex:1.7;height:54px;font-size:16px" data-sa="${i===2?'crear':'nsig'}">${i===2?'Guardar lugar':'Siguiente'}</button></div>`;
        return {body:h,foot:pie}}
      if(!c.data)return {body:h+cargando(c)};
      h+=`<div class="fld"><input type="search" placeholder="Buscar lugar" value="${E(f.q)}" data-in="sf:q" data-vivo="lcL" aria-label="Buscar lugar"></div>`;
      return {body:h+`<div id="lcL">${this.lista()}</div>`}},
    lista(){const k='lugares de compra',f=SF[k],R=(C2['s:'+k]||{}).data||[],q=(f.q||'').trim().toLowerCase();
      if(!R.length)return vacio('Todavía no hay lugares. Registra el primero en «Nuevo lugar».');
      const L2=R.filter(x=>!q||String(x.nombre||'').toLowerCase().includes(q)||String(x.distrito||'').toLowerCase().includes(q)||String(x.direccion||'').toLowerCase().includes(q)||String(LC_T1[x.tipo]||'').toLowerCase().includes(q));
      if(!L2.length)return vacio('No hay lugares con ese nombre.');
      return Object.keys(LC_T).map(t=>{const G=L2.filter(x=>(x.tipo||'otro')===t).sort((a,b)=>String(a.nombre).localeCompare(String(b.nombre),'es'));if(!G.length)return '';
        return `<div class="lbl">${LC_T[t]} · ${G.length}</div>`+G.map(x=>{const ub=x.latitud!=null&&x.longitud!=null,dd=[x.distrito,x.direccion].filter(Boolean).join(' · ');
          return `<div class="cd" style="border-left:5px solid ${ub?'#15803D':'#B42318'}"><div class="row" style="justify-content:space-between;align-items:flex-start"><b style="font-size:17px;overflow-wrap:anywhere">${E(x.nombre)}</b><span style="display:flex;gap:6px;flex:0 0 auto"><button type="button" class="b" style="height:38px;padding:0 12px" data-sa="ed:${E(x.id)}">Editar</button><button type="button" class="b" style="height:38px;padding:0 12px;color:#B42318;border-color:#F4C7C3" data-sa="del:${E(x.id)}">Eliminar</button></span></div>
            <div style="display:flex;flex-wrap:wrap;gap:8px"><span style="display:inline-flex;align-items:center;height:32px;padding:0 12px;border-radius:999px;background:#FFF4EC;border:1px solid #F1E4DA;font-size:14px;font-weight:600">${E(LC_T1[x.tipo]||'Otro')}</span></div>
            ${dd?`<span style="font-size:14px;color:#6B5E55">${E(dd)}</span>`:''}${x.referencia?`<span style="font-size:13.5px;color:#6B5E55">${E(x.referencia)}</span>`:''}
            ${lcTel(x.telefono)}
            <div class="row" style="align-items:center"><span style="flex:1 1 0%;font-size:14px;color:${ub?'#0F5E2E':'#B42318'};font-weight:700">${ub?'✓ Ubicación marcada':'Sin ubicación: el motorizado no la verá en el mapa.'}</span><button type="button" class="b" style="height:40px;padding:0 12px" data-sa="ub:${E(x.id)}">${ub?'Cambiar ubicación':'Marcar en el mapa'}</button></div></div>`}).join('')}).join('')},
    async a(x){const k='lugares de compra',c=C2['s:'+k],f=SF[k],op=x.split(':')[0],arg=x.split(':').slice(1).join(':');f.msg='';
      const L=(c&&c.data)||[],cl=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
      if(op==='p'){f.p=arg;return}
      if(op==='ict'){f.ic=f.ic||[];f.ic=f.ic.includes(arg)?f.ic.filter(y=>y!==arg):f.ic.concat(arg);return}
      if(op==='ibus'){if(!(f.ic||[]).length){f.msg='Elige al menos un tipo de lugar.';return}f.icarga=true;f.ir=null;try{f.ir=await lcImportar(f.ic,L)}catch(e){f.msg='No se pudo leer el mapa. Revisa tu internet e inténtalo otra vez.'}f.icarga=false;return}
      if(op==='isel'){const y=(f.ir||[])[+arg];if(y&&!y.ya)y.sel=!y.sel;return}
      if(op==='itodo'){const A=(f.ir||[]).filter(y=>!y.ya);const todos=A.every(y=>y.sel);A.forEach(y=>y.sel=!todos);return}
      if(op==='iguardar'){const A=(f.ir||[]).filter(y=>y.sel&&!y.ya);if(!A.length)return;
        const U=A.filter(y=>y.upd);for(const y of U){const q=await D().from('lugares_compra').update({latitud:y.lat,longitud:y.lng}).eq('id',y.upd);if(q.error){f.msg='No se pudo actualizar '+y.nombre+': '+q.error.message;recargar(k);return}}
        const N2=A.filter(y=>!y.upd);const filas=N2.map(y=>({nombre:y.nombre.slice(0,80),tipo:y.tipo,distrito:y.distrito||null,direccion:y.direccion||null,telefono:y.telefono||null,latitud:y.lat,longitud:y.lng,activo:true}));
        let n=0;for(let z=0;z<filas.length;z+=100){const q=await D().from('lugares_compra').insert(filas.slice(z,z+100));if(q.error){f.msg='Se guardaron '+n+'. No se pudo guardar el resto: '+q.error.message;recargar(k);return}n+=Math.min(100,filas.length-z)}
        ok((n?n+' lugares nuevos':'')+(n&&U.length?' y ':'')+(U.length?U.length+' con ubicación completada':'')||'Listo');f.ir=null;f.p='lista';recargar(k);return}
      if(op==='natr'){f.paso=Math.max(0,(f.paso||0)-1);return}
      if(op==='nsig'){if((f.paso||0)===0){if(f.nn.trim().length<2){f.msg='Escribe el nombre del lugar.';return}if(L.some(l=>cl(l.nombre)===cl(f.nn))){f.msg='Ese lugar ya está registrado.';return}}f.paso=(f.paso||0)+1;return}
      if(op==='nub'){const el2=window.pdMapa&&pdMapa.elegir;if(!el2){mal('El mapa no está disponible.');return}const r=await el2({titulo:'Ubicación de '+(f.nn||'el lugar'),centro:f.nubi?{lat:f.nubi.lat,lng:f.nubi.lng}:null});if(!r)return;f.nubi={lat:r.lat,lng:r.lng,direccion:r.direccion||[r.linea,r.sub].filter(Boolean).join(', ')};return}
      if(op==='crear'){const n=f.nn.trim();if(n.length<2){f.msg='Escribe el nombre del lugar.';f.paso=0;return}
        const fila={nombre:n,tipo:f.nt||'supermercado',distrito:f.nd.trim()||null,direccion:f.nr.trim()||(f.nubi&&f.nubi.direccion)||null,telefono:String(f.nf||'').trim()||null,activo:true};if(f.nubi){fila.latitud=f.nubi.lat;fila.longitud=f.nubi.lng}
        const t=await D().from('lugares_compra').select('id,nombre');const vieja=((t&&t.data)||[]).find(y=>cl(y.nombre)===cl(n));
        /* si estaba eliminado, se vuelve a activar en vez de crear otro con el mismo nombre */
        const q=vieja?await D().from('lugares_compra').update(fila).eq('id',vieja.id):await D().from('lugares_compra').insert(fila);
        if(q.error){f.msg='No se pudo registrar: '+q.error.message;return}
        ok('Lugar registrado');f.nn=null;f.p='lista';recargar(k);return}
      const l=L.find(y=>String(y.id)===arg);if(!l)return;
      if(op==='ed'){const n=await pedirL('Nombre del lugar:',l.nombre||'');if(n==null)return;const nn=String(n).trim();if(!nn){mal('El nombre no puede quedar vacío.');return}
        if(L.some(y=>y!==l&&cl(y.nombre)===cl(nn))){mal('Ya hay un lugar llamado «'+nn+'».');return}
        const d=await pedirL('Distrito y dirección o referencia (opcional):',[l.distrito,l.direccion].filter(Boolean).join(' · '));
        const tf=await pedirL('Teléfono (opcional):',l.telefono||'');
        const u={nombre:nn};if(tf!=null)u.telefono=String(tf).trim()||null;if(d!=null){const p2=String(d).split('·').map(s=>s.trim());if(p2.length>1){u.distrito=p2[0]||null;u.direccion=p2.slice(1).join(' · ')||null}else u.direccion=p2[0]||null}
        const q=await D().from('lugares_compra').update(u).eq('id',l.id);if(q.error){mal('No se pudo editar: '+q.error.message);return}Object.assign(l,u);ok('Lugar actualizado');return}
      if(op==='del'){if(!(await conf(`¿Eliminar «${l.nombre}» de los lugares de compra?`)))return;
        const q=await D().from('lugares_compra').update({activo:false}).eq('id',l.id).select('id').maybeSingle();if(q.error||!q.data){mal('No se pudo eliminar'+(q.error?': '+q.error.message:'. Revisa los permisos.'));return}
        c.data=L.filter(y=>y!==l);ok('Lugar eliminado');return}
      if(op==='ub'){const el2=window.pdMapa&&pdMapa.elegir;if(!el2){mal('El mapa no está disponible.');return}
        const r=await el2({titulo:'Ubicación de '+l.nombre,centro:l.latitud!=null?{lat:l.latitud,lng:l.longitud}:null});if(!r)return;
        const dir=r.direccion||[r.linea,r.sub].filter(Boolean).join(', ');
        const q=await D().from('lugares_compra').update({latitud:r.lat,longitud:r.lng,direccion:l.direccion||dir||null}).eq('id',l.id).select('id').maybeSingle();if(q.error||!q.data){mal('No se guardó la ubicación'+(q.error?': '+q.error.message:'. Revisa tu conexión o tus permisos.'));return}
        l.latitud=r.lat;l.longitud=r.lng;if(!l.direccion)l.direccion=dir;
        /* al cerrar el mapa la lista pudo recargarse con datos viejos: se vuelve a leer ya con la ubicación guardada */
        const cx=C2['s:'+k];((cx&&cx.data)||[]).forEach(y=>{if(String(y.id)===String(l.id)){y.latitud=r.lat;y.longitud=r.lng;if(!y.direccion)y.direccion=dir}});recargar(k);ok('Ubicación guardada')}}};

  /* --- Ver el panel de un motorizado (solo lectura, con la sesión de Pidemás) --- */
  /* --- Suspender / reactivar cuentas --- */
  SEC['suspender / reactivar cuentas']={g:'Motorizados',t:'Suspender o reactivar',rf:1,
    load:async()=>{const r=await D().from('motorizados').select('id,nombre_completo,telefono,activo').order('nombre_completo',{ascending:true});if(r.error)throw r.error;return r.data||[]},
    v(){const k='suspender / reactivar cuentas',c=datos(k,this.load),f=SF[k];f.f=f.f||'todas';f.q=f.q||'';if(!c.data)return {body:cargando(c)};const R=c.data,on=R.filter(m=>m.activo!==false).length;
      let h=`<div class="fld"><input type="search" placeholder="Buscar motorizado" value="${E(f.q)}" data-in="sf:q" data-vivo="spL" aria-label="Buscar motorizado"></div><div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[['todas','Todas'],['on','Activas'],['off','Suspendidas']].map(x=>`<button type="button" class="${f.f===x[0]?'on':''}" data-sa="f:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      return {body:h+`<div id="spL">${this.lista()}</div>`}},
    lista(){const k='suspender / reactivar cuentas',f=SF[k],R=(C2['s:'+k]||{}).data||[],q=(f.q||'').trim().toLowerCase();
      const L2=R.filter(m=>(f.f==='todas'||(f.f==='on')===(m.activo!==false))&&(!q||String(m.nombre_completo||'').toLowerCase().includes(q)||String(m.telefono||'').includes(q))).sort((a,b)=>((a.activo===false)-(b.activo===false))||String(a.nombre_completo||'').localeCompare(String(b.nombre_completo||''),'es'));
      return L2.length?`<div class="cd">${L2.map(m=>{const ac=m.activo!==false;return `<div class="mv"><span class="ic" style="background:${ac?'#FDEBDF':'#F6EFE9'};color:${ac?'#C4410C':'#6B5E55'};font-weight:800;font-size:14px">${iniN(m.nombre_completo)}</span><span class="tx"><b>${E(m.nombre_completo||'Motorizado')}</b><span>${ac?'Activa':'Suspendida'}${m.telefono?' · '+E(m.telefono):''}</span></span><button type="button" class="b" style="height:38px;padding:0 12px;${ac?'color:#B42318;border-color:#F4C7C3':'color:#0F5E2E;border-color:#CFEBDA'}" data-sa="t:${E(m.id)}">${ac?'Suspender':'Reactivar'}</button></div>`}).join('')}</div>`:vacio('No hay cuentas en este filtro.')},
    async a(x){const k='suspender / reactivar cuentas',p=x.split(':');if(p[0]==='f'){SF[k].f=p[1];return}
      const m=(C2['s:'+k].data||[]).find(y=>String(y.id)===p[1]);if(!m)return;const re=m.activo===false;
      if(!(await conf((re?'¿Reactivar a ':'¿Suspender a ')+(m.nombre_completo||'este motorizado')+'?\n'+(re?'Podrá volver a entrar a su panel y recibir pedidos.':'No podrá entrar a su panel ni recibir pedidos. Su caja, sueldo e historial se conservan.'))))return;
      const q=await D().from('motorizados').update({activo:re}).eq('id',m.id);if(q.error){mal('No se pudo cambiar: '+q.error.message);return}m.activo=re;ok(re?'Cuenta reactivada':'Cuenta suspendida')}};

  /* --- Motorizados / GPS (mapa dentro de la caja aislada) --- */
  let gMapa=null,gMk=new Map(),gEl=null;
  const agoT=t=>{const m=Math.max(0,Math.round((Date.now()-t)/60000));if(m<1)return 'ahora';if(m<60)return 'hace '+m+' min';const h=Math.floor(m/60);return h<24?'hace '+h+' h':'hace '+Math.floor(h/24)+' d'};
  const tsOf=r=>{for(const k of ['ultima_ubicacion','actualizado_en','updated_at','creado_en','created_at','fecha','timestamp']){const v=r&&r[k];if(v){const t=new Date(v).getTime();if(Number.isFinite(t))return t}}return null};
  SEC['motorizados / gps']={g:'Motorizados',t:'Motorizados y GPS',rf:1,
    load:async()=>{const {data:motos,error}=await D().from('motorizados').select('*').order('nombre_completo');if(error)throw error;const act=(motos||[]).filter(m=>String(m.activo??'')!=='false'),ids=act.map(m=>String(m.id)),hist=new Map();
      if(ids.length){let r=await D().from('ubicaciones_motorizados').select('*').in('motorizado_id',ids).order('creado_en',{ascending:false}).limit(600);if(r.error)r=await D().from('ubicaciones_motorizados').select('*').in('motorizado_id',ids).limit(600);
        (r.data||[]).forEach(row=>{const id=String(row.motorizado_id||'');const pt=typeof adminGpsPoint==='function'?adminGpsPoint(row):null,t=tsOf(row);if(!pt||!t)return;const p=hist.get(id);if(!p||t>p.t)hist.set(id,{pt,t})})}
      const bm=new Map();try{const {data}=await D().from('pedidos').select('id,motorizado_id,estado').in('estado',['asignado','aceptado','pedido_aceptado','camino_recojo','en_camino','en_entrega','camino_entrega']);(data||[]).forEach(o=>{const k=String(o.motorizado_id||'');if(k)bm.set(k,(bm.get(k)||0)+1)})}catch(e){}
      return act.map(m=>{const id=String(m.id);let pt=typeof adminGpsPoint==='function'?adminGpsPoint(m):null,t=tsOf(m);const h=hist.get(id);if(h&&(!pt||!t||h.t>t)){pt=h.pt;t=h.t}const age=t?(Date.now()-t)/60000:null,on=!!pt&&age!=null&&age<=5,st=!!pt&&!on&&age!=null&&age<=1440;return {m,id,pt,t,on,stale:st,n:bm.get(id)||0}})},
    v(){const k='motorizados / gps',c=datos(k,this.load),f=SF[k];f.f=f.f||'todos';if(!c.data)return {body:cargando(c)};const S2=c.data,on=S2.filter(s=>s.on).length;
      let h='';
      h+=`<div id="gMap" style="height:300px;border-radius:18px;overflow:hidden;border:1px solid #F1E4DA;background:#F6EFE9"></div>`;
      h+=`<div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[['todos','Todos'],['on','En línea'],['off','Sin señal']].map(x=>`<button type="button" class="${f.f===x[0]?'on':''}" data-sa="f:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      const L2=S2.filter(s=>f.f==='todos'||(f.f==='on')===s.on).sort((a,b)=>(b.on-a.on)||(b.n-a.n)||((b.t||0)-(a.t||0)));
      h+=L2.length?`<div class="cd">${L2.map(s=>{const tl=dig(s.m.telefono);const st=s.m.en_descanso?'En descanso':s.on?'En línea · '+agoT(s.t):s.t?'Sin señal · última '+agoT(s.t):'Nunca compartió su ubicación';
        return `<div class="mv"><span class="ic" style="background:${s.on?'#E9F6EE':'#F6EFE9'};color:${s.on?'#15803D':'#6B5E55'};font-weight:800;font-size:14px">${iniN(s.m.nombre_completo)}</span><span class="tx"><b>${E(s.m.nombre_completo||'Motorizado')}</b><span>${E(st)}${s.n?' · '+s.n+' en curso':''}</span></span>${tl?`<a class="ib" style="width:38px;height:38px;flex:0 0 38px" href="tel:${E(tl)}" aria-label="Llamar">${U.I.phone}</a>`:''}${s.pt&&(s.on||s.stale)?`<button type="button" class="ib" style="width:38px;height:38px;flex:0 0 38px" data-sa="ver:${E(s.id)}" aria-label="Ver en el mapa">${IC.pin}</button>`:!s.on&&s.m.usuario_id?`<button type="button" class="b" style="height:38px;padding:0 10px" data-sa="avisar:${E(s.id)}">Avisar</button>`:''}</div>`}).join('')}</div>`:vacio('No hay motorizados en este filtro.');
      if(S2.some(s=>!s.on&&s.m.usuario_id))h+=`<button type="button" class="b" data-sa="todos">${IC.bell}Avisar a todos los que no tienen GPS</button>`;
      setTimeout(()=>this.mapa(S2),30);return {body:h}},
    mapa(S2){const el=root&&root.getElementById('gMap');const LF=window.L;if(!el||!LF)return;
      if(!root.getElementById('lfcss')){const l=document.createElement('link');l.id='lfcss';l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';root.appendChild(l);const s=document.createElement('style');s.textContent='.gpin{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#C4410C;color:#fff;font:800 13px PdInter,Inter,sans-serif;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.25)}.gpin.on{background:#15803D}.gpin.st{background:#A8988C}';root.appendChild(s)}
      if(gEl!==el){try{gMapa&&gMapa.remove()}catch(_){}gMapa=LF.map(el,{zoomControl:true}).setView([-5.1945,-80.6328],13);LF.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(gMapa);gMk=new Map();gEl=el}
      const pts=[];S2.forEach(s=>{if(!s.pt||!(s.on||s.stale))return;pts.push([s.pt.lat,s.pt.lng]);const ic=LF.divIcon({className:'',html:`<div class="gpin ${s.on?'on':'st'}">${iniN(s.m.nombre_completo)}</div>`,iconSize:[36,36],iconAnchor:[18,18]});
        let mk=gMk.get(s.id);if(mk){mk.setLatLng([s.pt.lat,s.pt.lng]);mk.setIcon(ic)}else{mk=LF.marker([s.pt.lat,s.pt.lng],{icon:ic}).addTo(gMapa).bindPopup(E(s.m.nombre_completo||'')+'<br>'+(s.on?'En línea':'Última ubicación')+' · '+agoT(s.t));gMk.set(s.id,mk)}});
      if(!el.__fit){el.__fit=1;if(pts.length===1)gMapa.setView(pts[0],16);else if(pts.length>1)gMapa.fitBounds(LF.latLngBounds(pts),{padding:[30,30],maxZoom:16})}setTimeout(()=>{try{gMapa.invalidateSize()}catch(_){}},150)},
    async a(x){const k='motorizados / gps',p=x.split(':'),S2=(C2['s:'+k]||{}).data||[];if(p[0]==='f'){SF[k].f=p[1];return}
      if(p[0]==='ver'){const s=S2.find(y=>y.id===p[1]);if(s&&gMapa){gMapa.setView([s.pt.lat,s.pt.lng],17);gMk.get(s.id)?.openPopup();root.getElementById('gMap')?.scrollIntoView({behavior:'smooth',block:'center'})}return}
      const L2=p[0]==='todos'?S2.filter(s=>!s.on&&s.m.usuario_id):S2.filter(s=>s.id===p[1]);if(!L2.length)return;if(p[0]==='todos'&&!(await conf('Se enviará el aviso «Activa tu GPS» a '+L2.length+' motorizado(s). ¿Continuar?')))return;
      let n=0;for(const s of L2){const b={usuario_id:s.m.usuario_id,titulo:'Activa tu GPS',mensaje:'Pidemás te pide activar el GPS de tu teléfono y mantener este panel abierto para poder ubicarte.',leida:false};let r=await D().from('notificaciones').insert(Object.assign({tipo:'aviso_gps'},b));if(r.error)r=await D().from('notificaciones').insert(b);if(!r.error)n++}
      ok(n+' aviso'+(n===1?'':'s')+' enviado'+(n===1?'':'s'))}};

  /* --- configuración compartida (QR Yape y WhatsApp de Pidemás): archivo config/yape.json --- */
  const stR=()=>D().storage.from('restaurantes');
  async function leerCfg(){try{const u=stR().getPublicUrl('config/yape.json').data.publicUrl+'?t='+Date.now();const r=await fetch(u,{cache:'no-store'});if(r.ok)return await r.json();if(r.status===400||r.status===404)return {};return null}catch(e){return null}}
  async function guardarCfg(c){const r=await stR().upload('config/yape.json',new Blob([JSON.stringify(c)],{type:'application/json'}),{upsert:true,contentType:'application/json',cacheControl:'0'});if(r.error)throw r.error}


  /* =============== CLIENTES FRECUENTES (recojo y entrega): config/recojo-frecuentes.json =============== */
  const FR_P='config/recojo-frecuentes.json',FR_MAX=5,FR_K=['rnom','rtel','rdir','rref','rubi','anom','lleva','costo','quien'];
  let FREC=null,FRCARGA=false;
  async function frLeer(){const u=stR().getPublicUrl(FR_P).data.publicUrl+'?t='+Date.now();const r=await fetch(u,{cache:'no-store'});if(r.ok){const j=await r.json();return Array.isArray(j&&j.lista)?j.lista.slice(0,FR_MAX):[]}if(r.status===400||r.status===404)return [];throw new Error('No se pudo leer ('+r.status+')')}
  async function frGuardar(L2){const r=await stR().upload(FR_P,new Blob([JSON.stringify({lista:L2.slice(0,FR_MAX),actualizado_en:new Date().toISOString()})],{type:'application/json'}),{upsert:true,contentType:'application/json',cacheControl:'0'});if(r.error)throw r.error;FREC=L2.slice(0,FR_MAX)}
  let FRERR=0;function frecs(){if(!FREC&&!FRCARGA&&!(FRERR&&Date.now()-FRERR<15000)){FRCARGA=true;frLeer().then(L2=>{FREC=L2;FRCARGA=false;FRERR=0;navKey='';pintar()}).catch(()=>{FRCARGA=false;FRERR=Date.now();FREC=FREC||null;navKey='';pintar()})}return FREC}
  const frIni=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]||'').slice(0,2).join('').toUpperCase();
  SEC['clientes frecuentes']={g:'Servicios',t:'Clientes frecuentes',
    load:async()=>{const L2=await frLeer();FREC=L2;return L2},
    v(){const k='clientes frecuentes',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};const L2=c.data;
      if(f.ed==null){
        let h=U.note('Son los '+FR_MAX+' clientes que más envían. En «Nuevo › Recojo y entrega» aparecen arriba: al tocar uno, sus datos de quien envía ya están llenos y solo escribes los de quien recibe.');
        h+=L2.length?`<div class="cd">${L2.map((x,i)=>`<div class="mv"><span class="ic" style="background:#FDEBDF;color:#C4410C;font-weight:800;font-size:14px">${E(frIni(x.rnom))}</span><span class="tx"><b>${E(x.rnom||'Cliente')}</b><span>${E([x.rtel,x.rdir].filter(Boolean).join(' · ')||'Sin dirección')}</span></span>${i?`<button type="button" class="ib" style="width:38px;height:38px;flex:0 0 38px" data-sa="up:${i}" aria-label="Subir">↑</button>`:''}<button type="button" class="b" style="height:38px;padding:0 12px" data-sa="ed:${i}">Editar</button></div>`).join('')}</div>`:vacio('Aún no tienes clientes frecuentes.');
        if(L2.length<FR_MAX)h+=`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="nuevo">${IC.plus}Agregar cliente frecuente</button>`;
        else h+=`<span style="font-size:13px;color:#6B5E55;margin:0 4px">Ya tienes ${FR_MAX}. Para agregar otro, edita o quita uno.</span>`;
        return {body:h}}
      datosCli();
      const fl=(id,l,k2,ph,o)=>`<div class="fld"><label for="${id}">${l}</label><input id="${id}" value="${E(f[k2]??'')}" data-in="sf:${k2}"${ph?` placeholder="${E(ph)}"`:''}${o||''}></div>`;
      let h=`<div class="cd"><div class="lbl">Llenar con un cliente registrado</div><div class="fld"><input type="search" value="${E(f.q||'')}" data-in="sf:q" data-vivo="frL" placeholder="Nombre o teléfono" autocomplete="off" aria-label="Buscar cliente registrado"></div><div id="frL" style="display:flex;flex-direction:column;gap:8px">${this.lista()}</div></div>`;
      h+=`<div class="cd"><div class="lbl">Quien envía</div>${fl('frN','Nombre o negocio de quien envía','rnom','Ej. Boutique Ana')}${fl('frT','Número de quien envía','rtel','',' type="tel" inputmode="tel" maxlength="20"')}${fl('frD','Dirección de recojo','rdir','')}${fl('frR','Referencia','rref','Ej. frente al parque, portón negro')}${fl('frU','Ubicación (Google Maps)','rubi','Pega el enlace de Google Maps')}${fl('frA','¿A nombre de quién? (opcional)','anom','')}</div>`;
      h+=`<div class="cd"><div class="lbl">Lo de siempre (opcional)</div>${fl('frQ','¿Qué suele enviar?','lleva','Ej. ropa en bolsa')}${fl('frC','Costo habitual (S/)','costo','Ej. 7',' inputmode="decimal"')}<div class="fld"><label>¿Quién suele pagar el servicio?</label><div class="opc">${[['envia','Quien envía'],['recibe','Quien recibe']].map(x=>`<button type="button" class="${f.quien===x[0]?'on':''}" data-sa="q:${x[0]}">${x[1]}</button>`).join('')}</div></div></div>`;
      if(f.ed!=='nuevo')h+=`<button type="button" class="b" style="height:50px;color:#B42318;border-color:#F4C7C3" data-sa="del">${IC.x}Quitar de frecuentes</button>`;
      if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
      return {head:top3('Clientes frecuentes',f.ed==='nuevo'?'Nuevo cliente frecuente':'Editar cliente frecuente'),body:h,foot:`<div class="row"><button type="button" class="b" style="flex:1;height:54px" data-sa="cancel">Cancelar</button><button type="button" class="b o" style="flex:1.7;height:54px;font-size:16px" data-sa="guardar">Guardar</button></div>`}},
    lista(){const f=SF['clientes frecuentes'],q=String(f.q||'').trim().toLowerCase(),qd=dig(q);if(q.length<2)return '';
      const R=((C2.cli&&C2.cli.data)||[]).filter(c=>cliN(c).toLowerCase().includes(q)||(qd.length>=3&&dig(cliT(c)).includes(qd))).slice(0,5);
      return R.length?R.map(c=>`<button type="button" class="b" style="height:auto;min-height:48px;padding:8px 12px;justify-content:flex-start;text-align:left;flex-direction:column;align-items:flex-start;gap:2px" data-sa="cli:${E(c.id)}"><b style="font-size:15px">${E(cliN(c)||'Cliente')}</b><span style="font-size:13px;color:#6B5E55;font-weight:500">${E([cliT(c),c.direccion].filter(Boolean).join(' · '))}</span></button>`).join(''):`<div style="font-size:14px;color:#6B5E55">No hay clientes con «${E(f.q)}».</div>`},
    async a(x){const k='clientes frecuentes',f=SF[k],c=C2['s:'+k],L2=(c&&c.data)||[],p=x.split(':');f.msg='';
      const limpiar=()=>{FR_K.forEach(y=>delete f[y]);f.q='';f.ed=null;f.msg=''};
      if(p[0]==='nuevo'){limpiar();f.ed='nuevo';f.quien='recibe';return}
      if(p[0]==='ed'){limpiar();const it=L2[+p[1]];if(!it)return;f.ed=+p[1];FR_K.forEach(y=>f[y]=it[y]||'');return}
      if(p[0]==='cancel'){limpiar();return}
      if(p[0]==='q'){f.quien=p[1];return}
      if(p[0]==='cli'){const cl=((C2.cli&&C2.cli.data)||[]).find(y=>String(y.id)===p[1]);if(!cl)return;Object.assign(f,{rnom:cliN(cl),rtel:cliT(cl),rdir:cl.direccion||f.rdir||'',rubi:cliU(cl)||f.rubi||'',q:''});return}
      if(p[0]==='up'){const i=+p[1];if(i<1)return;const N=L2.slice();[N[i-1],N[i]]=[N[i],N[i-1]];await frGuardar(N);c.data=FREC;return}
      if(p[0]==='del'){if(typeof f.ed!=='number')return;if(!(await conf('¿Quitar a '+(L2[f.ed].rnom||'este cliente')+' de frecuentes?')))return;const N=L2.filter((_,i)=>i!==f.ed);await frGuardar(N);c.data=FREC;limpiar();ok('Quitado de frecuentes');return}
      if(p[0]==='guardar'){const it={};FR_K.forEach(y=>it[y]=String(f[y]??'').trim());
        if(!it.rnom&&!it.rtel){f.msg='Escribe al menos el nombre o el teléfono de quien envía.';return}
        if(it.costo&&!(Number(it.costo.replace(',','.'))>=0)){f.msg='El costo debe ser un número.';return}
        const N=(await frLeer().catch(()=>L2)).slice();if(f.ed==='nuevo'){if(N.length>=FR_MAX){f.msg='Ya hay '+FR_MAX+' clientes frecuentes.';return}N.push(it)}else N[f.ed]=it;
        await frGuardar(N);c.data=FREC;limpiar();ok('Cliente frecuente guardado');return}}};

  /* --- QR Yape --- */
  SEC['qr yape']={g:'Más',t:'QR Yape',
    load:async()=>Object.assign({url:'',numero:'986233533',titular:'Grupo Pidemás EIRL',whatsapp_admin:'986233533'},(await leerCfg())||{}),
    v(){const k='qr yape',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};if(f.num==null){f.num=c.data.numero||'';f.tit=c.data.titular||''}
      const u=f.prev||c.data.url;
      return {body:U.note('Es el QR que el motorizado le muestra al cliente para que pague por Yape a Pidemás.')+`${FC_CSS}${fc(u,{r:'1/1',ct:true,w:260,cen:true,ph:'Usando el QR actual del sistema<br>(Grupo Pidemás EIRL)',al:u?'Cambiar imagen del QR':'Subir imagen del QR',inp:'<input type="file" accept="image/*" data-in="qrfile" style="display:none">'})}
        <div class="cd"><div class="fld"><label for="qN">Número de Yape</label><input id="qN" type="tel" inputmode="numeric" maxlength="15" value="${E(f.num)}" data-in="sf:num"></div><div class="fld"><label for="qT">Titular</label><input id="qT" maxlength="60" value="${E(f.tit)}" data-in="sf:tit"></div></div>${f.msg?`<div class="err">${E(f.msg)}</div>`:''}`,
        foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">Guardar</button>`}},
    async a(){const k='qr yape',f=SF[k],c=C2['s:'+k];f.msg='';const num=String(f.num||'').replace(/\D/g,''),tit=String(f.tit||'').trim();
      if(num&&num.length!==9){f.msg='El número de Yape debe tener 9 dígitos.';return}
      const cur=(await leerCfg())||c.data;let url=cur.url||c.data.url;
      if(f.file){const ext=(f.file.type.split('/')[1]||'jpg').replace('jpeg','jpg'),path='config/yape-qr-'+Date.now()+'.'+ext;const up=await stR().upload(path,f.file,{upsert:true,contentType:f.file.type,cacheControl:'31536000'});if(up.error){f.msg='No se pudo subir la imagen: '+up.error.message;return}url=stR().getPublicUrl(path).data.publicUrl}
      const old=c.data.url;const d=Object.assign({},cur,{url,numero:num,titular:tit,actualizado_en:new Date().toISOString()});
      try{await guardarCfg(d)}catch(e){f.msg='No se pudo guardar: '+(e.message||e);return}
      if(f.file&&old&&old!==url){const p=old.split('/restaurantes/')[1];if(p)stR().remove([decodeURIComponent(p.split('?')[0])]).catch(()=>{})}
      c.data=d;f.file=null;f.prev='';ok('Listo: los motorizados ya ven este QR')}};


  /* ===== Página de Élixir (pidemas.pe/elixir): portada, textos y banners entre categorías ===== */
  const PGM_NEG='0c04314d-4681-4053-a151-a98f5c8fce77';
  const PGM_CSS=`<style>.pgm-in{width:100%;height:50px;border:1px solid #E6D9CE;border-radius:14px;padding:0 14px;font:500 16px Inter,sans-serif;color:#1F1A17;background:#FFFFFF;box-sizing:border-box}.pgm-in:focus{outline:2px solid #C4410C;border-color:#C4410C}
.pgm-l{font-size:14px;font-weight:700;color:#1F1A17;margin:4px 0 -2px}.pgm-h{font-size:13.5px;color:#6B5E55;line-height:1.4}
.pgm-b{display:flex;gap:12px;border-top:1px solid #F1E4DA;padding-top:12px}.pgm-b img{flex:none;width:96px;border-radius:10px;object-fit:cover;background:#F6F1EC}
.pgm-b .c{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}.pgm-w{display:grid;grid-template-columns:1fr 1fr;border:1px solid #E6D9CE;border-radius:12px;overflow:hidden}
.pgm-w button{height:40px;border:0;background:#FFFFFF;font:600 14px Inter,sans-serif;color:#6B5E55;cursor:pointer}.pgm-w button.on{background:#C4410C;color:#FFFFFF}
.pgm-a{display:flex;gap:8px}.pgm-a button{flex:1;height:40px;border:1px solid #E6D9CE;border-radius:12px;background:#FFFFFF;font:600 14px Inter,sans-serif;color:#1F1A17;cursor:pointer}</style>`;
  /* Boletines y suscriptores de la página de Élixir (se envían a mano por WhatsApp: sin costo) */
  const BOL_URL='https://pidemas.pe/elixir/';
  const bolS=v=>'S/ '+Number(v||0).toFixed(2);
  function bolTexto(b,prods){const L=['*ÉLIXIR · Licorería premium*','','*'+(b.titulo||'').trim()+'*'];if((b.texto||'').trim())L.push((b.texto||'').trim());
    if(prods.length){L.push('');prods.forEach(p=>L.push('• '+p.nombre+(p.presentacion?' '+p.presentacion:'')+' — *'+bolS(p.precio)+'*'+(Number(p.precio_antes)>Number(p.precio)?' (antes '+bolS(p.precio_antes)+')':'')))}
    L.push('','Pide aquí: '+BOL_URL,'Delivery en Piura con pidemas.pe');return L.join('\n')}
  const bolImg=src=>new Promise(res=>{if(!src)return res(null);const i=new Image();if(!/^data:|^blob:/.test(src))i.crossOrigin='anonymous';i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
  function bolLogo(im){try{const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,w,h).data;let a=w,b=h,e=-1,f=-1;
    for(let y=0;y<h;y++)for(let i=0;i<w;i++){const k=(y*w+i)*4;if(d[k+3]>40&&d[k]+d[k+1]+d[k+2]<600){if(i<a)a=i;if(i>e)e=i;if(y<b)b=y;if(y>f)f=y}}if(e<0)return null;
    const c2=document.createElement('canvas');c2.width=e-a+1;c2.height=f-b+1;const x2=c2.getContext('2d');x2.drawImage(c,a,b,c2.width,c2.height,0,0,c2.width,c2.height);const dd=x2.getImageData(0,0,c2.width,c2.height),q=dd.data;
    for(let n=0;n<q.length;n+=4){const l=(q[n]+q[n+1]+q[n+2])/3;q[n+3]=Math.round((255-l)*q[n+3]/255);q[n]=q[n+1]=q[n+2]=255}x2.putImageData(dd,0,0);return c2}catch(_){return null}}
  function bolLineas(x,t,max){const out=[];String(t||'').split('\n').forEach(par=>{let l='';par.split(/\s+/).forEach(w=>{const p=l?l+' '+w:w;if(x.measureText(p).width>max&&l){out.push(l);l=w}else l=p});if(l)out.push(l)});return out}
  async function bolArmar(b,prods,logoUrl){const W=1080,P=64;
    const [foto,logoIm,...pIm]=await Promise.all([bolImg(b.foto),bolImg(logoUrl),...prods.map(p=>bolImg(p.imagen_url))]);const logo=logoIm&&bolLogo(logoIm);
    const m=document.createElement('canvas').getContext('2d');
    m.font='800 74px Inter,Arial,sans-serif';const tl=bolLineas(m,b.titulo,W-2*P).slice(0,3);m.font='500 38px Inter,Arial,sans-serif';const xl=bolLineas(m,b.texto,W-2*P).slice(0,4);
    const fotoH=foto?Math.min(760,Math.round(W*foto.naturalHeight/foto.naturalWidth)):0,head=140;
    let H=head+(fotoH?fotoH+50:10)+tl.length*86+(xl.length?20+xl.length*52:0)+(prods.length?50+prods.length*196:0)+230;
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    x.fillStyle='#141C2E';x.fillRect(0,0,W,H);
    if(logo){const lh=86,lw=Math.min(W-2*P,lh*logo.width/logo.height);x.drawImage(logo,(W-lw)/2,(head-lh)/2,lw,lw*logo.height/logo.width)}else{x.fillStyle='#FFFFFF';x.font='900 64px Inter,Arial,sans-serif';x.textAlign='center';x.fillText('ÉLIXIR',W/2,96);x.textAlign='left'}
    let y=head;
    if(foto){const r=foto.naturalWidth/foto.naturalHeight,dw=W,dh=fotoH;let sw=foto.naturalWidth,sh=foto.naturalHeight,sx=0,sy=0;if(r<dw/dh){sh=sw*dh/dw;sy=(foto.naturalHeight-sh)/2}else{sw=sh*dw/dh;sx=(foto.naturalWidth-sw)/2}x.drawImage(foto,sx,sy,sw,sh,0,y,dw,dh);y+=fotoH+50}else y+=10;
    const gr=x.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#1E2A44');gr.addColorStop(.45,'#B4632A');gr.addColorStop(.65,'#F5B800');gr.addColorStop(1,'#1E2A44');
    x.fillStyle='#FFFFFF';x.font='800 74px Inter,Arial,sans-serif';tl.forEach(l=>{y+=74;x.fillText(l,P,y);y+=12});
    if(xl.length){y+=20;x.fillStyle='#C9D1E2';x.font='500 38px Inter,Arial,sans-serif';xl.forEach(l=>{y+=40;x.fillText(l,P,y);y+=12})}
    if(prods.length){y+=50;prods.forEach((p,i)=>{const bx=P,bw=W-2*P,bh=172;x.fillStyle='#FFFFFF';x.beginPath();x.roundRect?x.roundRect(bx,y,bw,bh,24):x.rect(bx,y,bw,bh);x.fill();
      const im=pIm[i];if(im){const s=Math.min(140/im.naturalWidth,140/im.naturalHeight);const iw=im.naturalWidth*s,ih=im.naturalHeight*s;x.drawImage(im,bx+16+(140-iw)/2,y+16+(140-ih)/2,iw,ih)}
      const tx=bx+180,tw=bw-200;x.fillStyle='#1F1A17';x.font='700 36px Inter,Arial,sans-serif';const nl=bolLineas(x,p.nombre+(p.presentacion?' '+p.presentacion:''),tw).slice(0,2);nl.forEach((l,k)=>x.fillText(l,tx,y+52+k*42));
      const py=y+52+nl.length*42+16;x.fillStyle='#1E2A44';x.font='800 44px Inter,Arial,sans-serif';const pt=bolS(p.precio);x.fillText(pt,tx,py);
      if(Number(p.precio_antes)>Number(p.precio)){const pw=x.measureText(pt).width;x.fillStyle='#9A4F1E';x.font='600 30px Inter,Arial,sans-serif';const at=bolS(p.precio_antes);x.fillText(at,tx+pw+20,py);const aw=x.measureText(at).width;x.fillRect(tx+pw+20,py-11,aw,3)}
      y+=bh+24});y-=24}
    y+=60;x.fillStyle=gr;x.fillRect(0,y,W,10);y+=10;
    x.fillStyle='#FFFFFF';x.font='800 44px Inter,Arial,sans-serif';x.textAlign='center';x.fillText('Pide en pidemas.pe/elixir',W/2,y+78);x.fillStyle='#C9D1E2';x.font='500 32px Inter,Arial,sans-serif';x.fillText('Delivery en Piura · WhatsApp 972 208 405',W/2,y+130);x.textAlign='left';
    return c.toDataURL('image/jpeg',.9)}
  const PGM_TX=[['nosotros','Sobre nosotros'],['delivery','Delivery a domicilio'],['terminos','Términos y condiciones'],['privacidad','Política de privacidad'],['cambios','Cambios y devoluciones']];
  function pgmTxt(c,f){const P=c.data.P||{};if(!f.tx){const X=JSON.parse(JSON.stringify(P.textos||{}));X.faq=Array.isArray(X.faq)?X.faq:[];f.tx=X;f.em=Object.assign({razon_social:'',ruc:'',direccion:''},P.empresa||{})}
    const X=f.tx,M=f.em;let h=PGM_CSS+pgmTabs(f,c)+U.note('Son las páginas del pie de pidemas.pe/elixir. Usa «## » al inicio de una línea para un subtítulo y «- » para una viñeta.');
    h+=`<div class="cd"><div class="lbl">Datos de la empresa</div><span class="pgm-h">Salen en el Libro de reclamaciones y en Horario y contacto.</span>
      <label class="pgm-l">Razón social</label><input class="pgm-in" data-in="pgm:em:razon_social" value="${E(M.razon_social||'')}" placeholder="Ej. ÉLIXIR LICORERÍA S.A.C." maxlength="120" autocomplete="off">
      <label class="pgm-l">RUC</label><input class="pgm-in" data-in="pgm:em:ruc" value="${E(M.ruc||'')}" placeholder="11 dígitos" inputmode="numeric" maxlength="11" autocomplete="off">
      <label class="pgm-l">Dirección fiscal</label><input class="pgm-in" data-in="pgm:em:direccion" value="${E(M.direccion||'')}" placeholder="Opcional: solo si la piden para la factura o el reclamo" maxlength="200" autocomplete="off"></div>`;
    PGM_TX.forEach(([k,t])=>{h+=`<div class="cd"><div class="lbl">${t}</div><textarea class="pgm-in" data-in="pgm:tx:${k}" rows="9" style="height:auto;padding:12px 14px;resize:vertical;line-height:1.5">${E(X[k]||'')}</textarea></div>`});
    h+=`<div class="cd"><div class="lbl">Preguntas frecuentes</div>`+X.faq.map((q,i)=>`<div style="border-top:1px solid #F1E4DA;padding-top:10px;display:flex;flex-direction:column;gap:8px"><input class="pgm-in" style="font-weight:700" data-in="pgm:fq:p:${i}" value="${E(q.p||'')}" placeholder="Pregunta" maxlength="140" autocomplete="off"><textarea class="pgm-in" data-in="pgm:fq:r:${i}" rows="2" style="height:auto;padding:10px 14px;resize:vertical" placeholder="Respuesta" maxlength="600">${E(q.r||'')}</textarea><div class="pgm-a"><button type="button" data-sa="fqup:${i}"${i?'':' disabled'}>Subir</button><button type="button" style="color:#B42318" data-sa="fqdel:${i}">Quitar</button></div></div>`).join('')+
      `<button type="button" class="b soft" style="height:48px" data-sa="fqadd">Agregar pregunta</button></div>`;
    return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="txsave">Guardar textos</button>`}}
  async function pgmTxtA(op,v,c,f){if(!f.tx)return false;
    if(op==='fqadd'){f.tx.faq.push({p:'',r:''});return true}
    if(op==='fqdel'){f.tx.faq.splice(+v,1);return true}
    if(op==='fqup'){const i=+v;if(i>0){const a=f.tx.faq;[a[i-1],a[i]]=[a[i],a[i-1]]}return true}
    if(op==='txsave'){const ruc=String(f.em.ruc||'').replace(/\D/g,'');if(ruc&&ruc.length!==11){mal('El RUC debe tener 11 dígitos.');return true}
      const tx=Object.assign({},f.tx,{faq:f.tx.faq.map(q=>({p:String(q.p||'').trim(),r:String(q.r||'').trim()})).filter(q=>q.p&&q.r)});
      const em={razon_social:String(f.em.razon_social||'').trim(),ruc,direccion:String(f.em.direccion||'').trim()};
      const r=await D().from('pagina_marca').upsert({negocio_id:PGM_NEG,textos:tx,empresa:em,actualizado_en:new Date().toISOString()});if(r.error){mal('No se pudo guardar: '+r.error.message);return true}
      c.data.P.textos=tx;c.data.P.empresa=em;f.tx=null;ok('Listo: textos guardados');return true}
    return false}
  function pgmCatCard(c,f){const C=c.data.C||[];let h='';{const Pr=c.data.Pr||[];const cats=C.filter(x=>Pr.some(p=>String(p.categoria_id)===String(x.id)));if(cats.length){h+=`<div class="cd"><div class="lbl">Fotos de categorías</div><span class="pgm-h">Son las fotos de «Tus categorías favoritas». Sube una o elige la de un producto. «Automática» usa la del primer producto.</span>`+cats.map(x=>{const ps=Pr.filter(p=>String(p.categoria_id)===String(x.id)&&p.imagen_url),fu=(f.fcFile[x.id]&&f.fcFile[x.id].prev)||f.fc[x.id]||(ps[0]&&ps[0].imagen_url)||'',auto=!f.fc[x.id]&&!f.fcFile[x.id];
      return `<div style="border-top:1px solid #F1E4DA;padding-top:12px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:12px;align-items:center"><img src="${E(fu)}" alt="" style="width:76px;height:76px;object-fit:contain;border-radius:12px;background:#F6F1EC;flex:none"><div style="flex:1;min-width:0"><b style="font-size:16px">${E(x.nombre)}</b><br><span class="pgm-h">${auto?'Automática':'Elegida'}</span></div></div>
        <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:2px">${ps.map((p,i)=>`<button type="button" data-sa="fcp:${E(x.id)}:${i}" style="flex:none;width:58px;height:58px;padding:4px;border:${!f.fcFile[x.id]&&f.fc[x.id]===p.imagen_url?'2px solid #C4410C':'1px solid #E6D9CE'};border-radius:10px;background:#FFFFFF;cursor:pointer"><img src="${E(p.imagen_url)}" alt="" style="width:100%;height:100%;object-fit:contain"></button>`).join('')}</div>
        <div class="pgm-a"><label style="flex:1;height:40px;border:1px solid #E6D9CE;border-radius:12px;display:flex;align-items:center;justify-content:center;font:600 14px Inter,sans-serif;cursor:pointer">Subir foto<input type="file" accept="image/*" data-in="pgm:fcat:${E(x.id)}" style="display:none"></label><button type="button" data-sa="fca:${E(x.id)}"${auto?' disabled':''}>Automática</button></div></div>`}).join('')+'</div>'}}
    return h||'<div class="cd"><span class="pgm-h">Aún no hay categorías con productos.</span></div>'}
  function pgmTabs(f,c){const n=(c.data.S||[]).length;return `<div class="seg" style="display:flex;overflow-x:auto;margin-bottom:4px;scrollbar-width:none">${[['pag','Portada'],['cat','Categorías'],['txt','Textos'],['bol','Boletín'],['sus','Suscriptores'+(n?' ('+n+')':'')]].map(t=>`<button type="button" style="flex:none;padding:0 14px" class="${(f.tab||'pag')===t[0]?'on':''}" data-sa="tab:${t[0]}">${t[1]}</button>`).join('')}</div>`}
  function pgmBol(c,f){const {B,Pr,Bo}=c.data;f.bol=f.bol||{titulo:'',texto:'',foto:'',sel:[]};const b=f.bol;
    let h=PGM_CSS+FC_CSS+pgmTabs(f,c);
    if(b.img){const prods=b.sel.map(id=>Pr.find(p=>p.id===id)).filter(Boolean);
      h+=`<div class="cd"><div class="lbl">Tu boletín</div><img src="${b.img}" alt="Boletín" style="width:100%;border-radius:14px;display:block">
        <button type="button" class="b o" style="height:52px" data-sa="bshare">Compartir imagen por WhatsApp</button>
        <div class="pgm-a"><button type="button" data-sa="bdesc">Descargar imagen</button><button type="button" data-sa="bcopy">Copiar texto</button></div>
        <span class="pgm-h">Desde WhatsApp puedes mandarlo a una lista de difusión o a tu estado.</span>
        <button type="button" class="b" style="height:44px" data-sa="bedit">Cambiar algo</button></div>`;
      const S=c.data.S||[],env=new Set(b.enviados||[]);
      h+=`<div class="cd"><div class="lbl">Enviar a suscriptores · ${env.size} de ${S.length}</div><span class="pgm-h">Toca «Enviar» en cada número: se abre WhatsApp con el texto listo. Para mandar la imagen, adjúntala en el chat.</span>`+
        (S.length?S.map(s=>`<div class="row" style="align-items:center;border-top:1px solid #F1E4DA;padding-top:10px"><span style="flex:1;font-weight:700;font-size:15px">${E(s.telefono.replace(/(\d{3})(\d{3})(\d{3})/,'$1 $2 $3'))}</span>${env.has(s.telefono)?'<span style="font-size:13.5px;color:#15803D;font-weight:700;margin-right:8px">Enviado</span>':''}<button type="button" class="b" style="height:40px;padding:0 16px;${env.has(s.telefono)?'':'background:#15803D;border-color:#15803D;color:#FFFFFF'}" data-sa="benv:${E(s.telefono)}">${env.has(s.telefono)?'Otra vez':'Enviar'}</button></div>`).join(''):'<span class="pgm-h">Todavía no hay suscriptores.</span>')+'</div>';
      return {body:h}}
    const fu=b.foto;
    h+=`<div class="cd"><div class="lbl">Nuevo boletín</div>${fc(fu,{r:'16/10',ph:'Foto principal (opcional)',al:fu?'Cambiar foto':'Subir foto',inp:'<input type="file" accept="image/*" data-in="pgm:bfoto" style="display:none">'})}`+
      (B.length?`<span class="pgm-h">O usa uno de tus banners:</span><div style="display:flex;gap:8px;overflow-x:auto">${B.map(x=>`<button type="button" data-sa="bfoto:${E(x.id)}" style="flex:none;padding:0;border:${b.foto===x.imagen_url?'3px solid #C4410C':'1px solid #E6D9CE'};border-radius:10px;background:none;cursor:pointer"><img src="${E(x.imagen_url)}" alt="" style="height:64px;display:block;border-radius:8px"></button>`).join('')}</div>`:'')+
      `<label class="pgm-l">Título</label><input class="pgm-in" data-in="pgm:btit" value="${E(b.titulo)}" placeholder="Ofertas de fin de año" maxlength="60" autocomplete="off">
      <label class="pgm-l">Mensaje</label><textarea class="pgm-in" data-in="pgm:btxt" rows="3" style="height:auto;padding:12px 14px;resize:vertical" placeholder="Brinda con lo mejor. Delivery en 20 a 30 minutos." maxlength="220">${E(b.texto)}</textarea></div>`;
    const of=Pr.filter(p=>Number(p.precio_antes)>Number(p.precio)),otros=Pr.filter(p=>!(Number(p.precio_antes)>Number(p.precio)));
    const pr=p=>{const on=b.sel.includes(p.id);return `<button type="button" data-sa="bp:${E(p.id)}" style="display:flex;align-items:center;gap:10px;width:100%;padding:8px;border:${on?'2px solid #C4410C':'1px solid #E6D9CE'};border-radius:12px;background:${on?'#FFF9F5':'#FFFFFF'};cursor:pointer;text-align:left"><img src="${E(p.imagen_url||'')}" alt="" style="width:44px;height:44px;object-fit:contain;flex:none"><span style="flex:1;min-width:0;font-size:14.5px;font-weight:600;color:#1F1A17">${E(p.nombre)}<br><b style="color:#C4410C">${bolS(p.precio)}</b>${Number(p.precio_antes)>Number(p.precio)?` <s style="color:#6B5E55;font-weight:500">${bolS(p.precio_antes)}</s>`:''}</span><span style="font-size:13px;font-weight:700;color:${on?'#C4410C':'#6B5E55'}">${on?'Elegido':'Elegir'}</span></button>`};
    h+=`<div class="cd"><div class="lbl">Productos · ${b.sel.length} de 4</div><span class="pgm-h">Elige hasta 4. Salen con su foto y precio.</span>${of.length?'<b style="font-size:14px">En oferta</b>'+of.map(pr).join(''):''}${otros.length?'<b style="font-size:14px">Otros productos</b>'+otros.map(pr).join(''):''}</div>`;
    if(Bo&&Bo.length)h+=`<div class="cd"><div class="lbl">Boletines anteriores</div>${Bo.map(o=>`<div class="row" style="align-items:center;border-top:1px solid #F1E4DA;padding-top:10px"><span style="flex:1;min-width:0"><b style="font-size:15px">${E(o.titulo)}</b><br><span style="font-size:13px;color:#6B5E55">${E(fch(o.creado_en))} · enviado a ${(o.enviados||[]).length}</span></span><button type="button" class="b" style="height:40px;padding:0 14px" data-sa="busar:${E(o.id)}">Usar</button></div>`).join('')}</div>`;
    return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="barmar">Armar boletín</button>`}}
  function pgmSus(c,f){const S=c.data.S||[];let h=PGM_CSS+pgmTabs(f,c);
    h+=`<div class="cd"><div class="lbl">${S.length} suscriptor${S.length===1?'':'es'}</div><span class="pgm-h">Se inscriben al final de pidemas.pe/elixir con su celular.</span>${S.length?`<button type="button" class="b" style="height:46px" data-sa="scopy">Copiar todos los números</button>`:''}`+
      (S.length?S.map(s=>`<div class="row" style="align-items:center;border-top:1px solid #F1E4DA;padding-top:10px"><span style="flex:1;min-width:0"><b style="font-size:15px">${E(s.telefono.replace(/(\d{3})(\d{3})(\d{3})/,'$1 $2 $3'))}</b><br><span style="font-size:13px;color:#6B5E55">${E(fch(s.creado_en))}</span></span><button type="button" class="b" style="height:40px;padding:0 14px;background:#15803D;border-color:#15803D;color:#FFFFFF" data-sa="swa:${E(s.telefono)}">WhatsApp</button><button type="button" class="b" style="height:40px;padding:0 12px;color:#B42318;margin-left:6px" data-sa="sdel:${E(s.id)}">Quitar</button></div>`).join(''):'<span class="pgm-h">Todavía no hay suscriptores.</span>')+'</div>';
    return {body:h}}
  async function pgmBolA(op,v,c,f){const b=f.bol||(f.bol={titulo:'',texto:'',foto:'',sel:[]}),Pr=c.data.Pr||[];
    const prods=()=>b.sel.map(id=>Pr.find(p=>p.id===id)).filter(Boolean);
    if(op==='bp'){const i=b.sel.indexOf(v);if(i>=0)b.sel.splice(i,1);else if(b.sel.length<4)b.sel.push(v);else mal('Máximo 4 productos.');return true}
    if(op==='bfoto'){const x=c.data.B.find(y=>y.id===v);if(x)b.foto=b.foto===x.imagen_url?'':x.imagen_url;return true}
    if(op==='bedit'){b.img=null;b.id=null;return true}
    if(op==='busar'){const o=(c.data.Bo||[]).find(y=>y.id===v);if(o)f.bol={titulo:o.titulo,texto:o.texto||'',foto:o.imagen_url||'',sel:(o.productos||[]).filter(id=>Pr.some(p=>p.id===id))};return true}
    if(op==='barmar'){if(!b.titulo.trim()){mal('Escribe el título del boletín.');return true}
      try{b.img=await bolArmar(b,prods(),c.data.logo)}catch(e){mal('No se pudo armar la imagen: '+(e.message||e));return true}
      b.txt=bolTexto(b,prods());b.enviados=[];
      try{let url=null;if(b.foto&&/^data:/.test(b.foto)){const bl=await (await fetch(b.foto)).blob();const path='paginas/'+PGM_NEG+'/boletin-'+Date.now()+'.'+(bl.type==='image/webp'?'webp':'jpg');const up=await stR().upload(path,bl,{contentType:bl.type,cacheControl:'31536000'});if(!up.error)url=stR().getPublicUrl(path).data.publicUrl}else url=b.foto||null;
        const r=await D().from('boletines_marca').insert({negocio_id:PGM_NEG,titulo:b.titulo.trim(),texto:b.texto.trim()||null,imagen_url:url,productos:b.sel}).select('id').single();if(!r.error){b.id=r.data.id;c.data.Bo=[Object.assign({id:b.id,titulo:b.titulo,texto:b.texto,imagen_url:url,productos:b.sel.slice(),enviados:[],creado_en:new Date().toISOString()})].concat(c.data.Bo||[])}}catch(_){}
      return true}
    if(op==='bshare'){try{const bl=await (await fetch(b.img)).blob(),fl=new File([bl],'boletin-elixir.jpg',{type:'image/jpeg'});
        if(navigator.canShare&&navigator.canShare({files:[fl]})){await navigator.share({files:[fl],text:b.txt});return true}}catch(e){if(e&&e.name==='AbortError')return true}
      try{await navigator.clipboard.writeText(b.txt)}catch(_){}window.open('https://wa.me/?text='+encodeURIComponent(b.txt),'_blank');ok('Texto copiado. Adjunta la imagen descargada.');return true}
    if(op==='bdesc'){const a=document.createElement('a');a.href=b.img;a.download='boletin-elixir.jpg';document.body.appendChild(a);a.click();a.remove();return true}
    if(op==='bcopy'){try{await navigator.clipboard.writeText(b.txt);ok('Texto copiado')}catch(_){mal('No se pudo copiar')}return true}
    if(op==='benv'){window.open('https://wa.me/51'+v+'?text='+encodeURIComponent(b.txt||''),'_blank');b.enviados=b.enviados||[];if(!b.enviados.includes(v))b.enviados.push(v);
      if(b.id){D().from('boletines_marca').update({enviados:b.enviados}).eq('id',b.id).then(()=>{},()=>{});const o=(c.data.Bo||[]).find(y=>y.id===b.id);if(o)o.enviados=b.enviados.slice()}return true}
    if(op==='scopy'){try{await navigator.clipboard.writeText((c.data.S||[]).map(s=>'+51'+s.telefono).join('\n'));ok('Números copiados')}catch(_){mal('No se pudo copiar')}return true}
    if(op==='swa'){const o=(c.data.Bo||[])[0];window.open('https://wa.me/51'+v+(o?'?text='+encodeURIComponent(bolTexto({titulo:o.titulo,texto:o.texto},(o.productos||[]).map(id=>Pr.find(p=>p.id===id)).filter(Boolean))):''),'_blank');return true}
    if(op==='sdel'){if(!(await conf('¿Quitar este número de los suscriptores?')))return true;const r=await D().from('suscriptores_ofertas').delete().eq('id',v);if(r.error){mal('No se pudo quitar: '+r.error.message);return true}c.data.S=(c.data.S||[]).filter(s=>String(s.id)!==String(v));ok('Número quitado');return true}
    return false}

  SEC['pagina elixir']={g:'Negocios',t:'Página de Élixir',
    load:async()=>{const [p,b,c,s,pr,bo,ng]=await Promise.all([D().from('pagina_marca').select('*').eq('negocio_id',PGM_NEG).maybeSingle(),D().from('pagina_marca_banners').select('*').eq('negocio_id',PGM_NEG).order('orden').order('creado_en'),D().from('categorias_negocio').select('id,nombre,orden').eq('negocio_id',PGM_NEG).eq('activo',true).order('orden'),D().from('suscriptores_ofertas').select('*').eq('negocio_id',PGM_NEG).order('creado_en',{ascending:false}),D().from('productos_negocio').select('id,nombre,presentacion,precio,precio_antes,imagen_url,categoria_id').eq('negocio_id',PGM_NEG).eq('disponible',true).order('nombre'),D().from('boletines_marca').select('*').eq('negocio_id',PGM_NEG).order('creado_en',{ascending:false}).limit(8),D().from('negocios').select('imagen_url').eq('id',PGM_NEG).maybeSingle()]);
      if(p.error)throw p.error;if(b.error)throw b.error;return {P:p.data||{},B:b.data||[],C:c.data||[],S:(s.data)||[],Pr:(pr.data)||[],Bo:(bo.data)||[],logo:ng.data&&ng.data.imagen_url||''}},
    v(){const k='pagina elixir',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};const {P,B,C}=c.data;if(f.tab==='txt')return pgmTxt(c,f);if(f.tab==='bol')return pgmBol(c,f);if(f.tab==='sus')return pgmSus(c,f);
      if(!f.ed||!f.fc){f.ed={etiqueta:P.etiqueta||'',titulo:P.titulo||'',subtitulo:P.subtitulo||''};f.fc=Object.assign({},P.fotos_cat||{});f.fcFile={};f.bn={};B.forEach(x=>{f.bn[x.id]={despues_de:x.despues_de,enlace:x.enlace||'',activo:x.activo!==false,ancho:x.ancho||'completo'}});f.nuevos=f.nuevos||[]}
      if(f.tab==='cat')return {body:PGM_CSS+pgmTabs(f,c)+U.note('Elige la foto de cada categoría en «Tus categorías favoritas» y toca «Guardar cambios».')+pgmCatCard(c,f),foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">Guardar cambios</button>`};
      const pos=[['ofertas','Ofertas']].concat(C.map(x=>[x.id,x.nombre]));
      const sel=(val,dk)=>`<select class="pgm-in" style="height:42px;font-size:14.5px;padding:0 10px" data-in="${dk}">${pos.map(([v,t])=>`<option value="${E(v)}"${String(v)===String(val)?' selected':''}>Después de ${E(t)}</option>`).join('')}</select>`;
      const anch=(a,sa)=>`<div class="pgm-w" style="grid-template-columns:1fr 1fr 1fr">${[['mitad','Mitad'],['completo','Con borde'],['pantalla','Todo el ancho']].map(o=>`<button type="button" class="${(a||'completo')===o[0]?'on':''}" data-sa="${sa}:${o[0]}">${o[1]}</button>`).join('')}</div>`;
      const pu=f.portPrev||(P.portada_url==='ninguna'?'':P.portada_url||'/elixir/fondo1.webp');
      let h=PGM_CSS+FC_CSS+pgmTabs(f,c)+U.note('Lo que cambies aquí se ve en pidemas.pe/elixir al tocar «Guardar cambios».');
      const FX=`<style>.fcW{position:relative}.fcDel{position:absolute;top:10px;right:10px;width:42px;height:42px;border-radius:50%;background:#FFFFFF;color:#B42318;border:1px solid #F1E4DA;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;z-index:2}.fcDel svg{width:19px;height:19px}.fcOff{position:absolute;top:10px;left:10px;height:30px;padding:0 10px;border-radius:15px;background:#FFFFFF;color:#6B5E55;font-size:12.5px;font-weight:700;display:flex;align-items:center;z-index:2}.pgm-bt{display:flex;flex-direction:column;gap:8px;border-top:1px solid #F1E4DA;padding-top:12px}.pgm-bt .pdFc{cursor:default;margin:0}</style>`;
      h+=FX+`<div class="cd"><div class="lbl">Portada</div><div class="fcW">${fc(pu,{r:'16/10',al:'Cambiar foto de portada',inp:'<input type="file" accept="image/*" data-in="pgm:portada" style="display:none">'})}${pu?`<button type="button" class="fcDel" data-sa="pquitar" aria-label="Eliminar foto de portada">${IC.trash}</button>`:''}</div>
        <span class="pgm-h">${pu?'Toca la cámara para cambiarla o el tacho para eliminarla.':'Sin foto: la portada sale en color oscuro. Toca la cámara para subir una (mejor horizontal).'}</span>
        <label class="pgm-l">Texto pequeño</label><input class="pgm-in" data-in="pgm:etiqueta" value="${E(f.ed.etiqueta)}" placeholder="Licorería premium" maxlength="40" autocomplete="off">
        <label class="pgm-l">Título</label><input class="pgm-in" data-in="pgm:titulo" value="${E(f.ed.titulo)}" placeholder="Brinda con todo." maxlength="60" autocomplete="off">
        <label class="pgm-l">Texto</label><input class="pgm-in" data-in="pgm:subtitulo" value="${E(f.ed.subtitulo)}" placeholder="Whisky, ron, espumantes y cervezas con delivery en Piura." maxlength="140" autocomplete="off">
        <span class="pgm-h">Vacío = sale el texto de siempre.</span></div>`;
      h+=`<div class="cd"><div class="lbl">Banners entre categorías</div><span class="pgm-h">Puedes elegir varias fotos a la vez. «Mitad»: dos fotos lado a lado (mejor verticales). «Con borde»: una foto con espacio blanco a los lados y esquinas redondeadas. «Todo el ancho»: la foto de borde a borde, sin espacio.</span>`;
      const card=(img,e,ks,del,extra)=>`<div class="pgm-bt"><div class="fcW" style="${e.activo===false?'opacity:.55;':''}${e.ancho==='mitad'?'width:60%;':''}"><div class="pdFc" style="background-image:url('${String(img).replace(/'/g,'%27').replace(/"/g,'&quot;')}');aspect-ratio:${e.ancho==='mitad'?'4/5':'16/9'};${e.ancho==='pantalla'?'border-radius:0;':''}"></div>${e.activo===false?'<span class="fcOff">Oculto</span>':''}<button type="button" class="fcDel" data-sa="${del}" aria-label="Eliminar banner">${IC.trash}</button></div>${sel(e.despues_de,'pgm:'+ks.pos)}${anch(e.ancho,ks.w)}<input class="pgm-in" style="height:42px;font-size:14.5px" data-in="pgm:${ks.link}" value="${E(e.enlace||'')}" placeholder="Enlace al tocar (opcional)" autocomplete="off">${extra}</div>`;
      B.forEach(x=>{const e=f.bn[x.id];if(!e||e.borrar)return;h+=card(x.imagen_url,e,{pos:'bpos:'+x.id,w:'bw:'+x.id,link:'blink:'+x.id},'bdel:'+E(x.id),`<div class="pgm-a"><button type="button" data-sa="bon:${E(x.id)}">${e.activo?'Ocultar en la página':'Mostrar en la página'}</button></div>`)});
      f.nuevos.forEach((n,i)=>{h+=card(n.prev,n,{pos:'npos:'+i,w:'nw:'+i,link:'nlink:'+i},'nquitar:'+i,'')});
      h+=`<div style="border-top:1px solid #F1E4DA;padding-top:12px">${fc('',{r:'16/7',ph:'Agregar banners<br><span style="font-weight:500;font-size:12.5px">Puedes elegir varias fotos</span>',al:'Agregar banners',inp:'<input type="file" accept="image/*" multiple data-in="pgm:nuevo" style="display:none">'})}</div></div>`;
      return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">Guardar cambios</button>`}},
    async a(arg){const k='pagina elixir',f=SF[k],c=C2['s:'+k];if(!c||!c.data)return;const p=arg.split(':'),op=p[0],v=p[1]||'';
      if(op==='tab'){f.tab=v;return}if(await pgmTxtA(op,v,c,f))return;if(await pgmBolA(op,v,c,f))return;
      if(op==='fcp'){const Pr=c.data.Pr||[],ps=Pr.filter(x=>String(x.categoria_id)===String(v)&&x.imagen_url),q=ps[+p[2]];if(q){f.fc[v]=q.imagen_url;delete f.fcFile[v]}return}
      if(op==='fca'){delete f.fc[v];delete f.fcFile[v];return}
      if(op==='bon'){const e=f.bn[v];if(e)e.activo=!e.activo;return}
      if(op==='bw'){const e=f.bn[v];if(e)e.ancho=p[2];return}
      if(op==='nw'){const e=f.nuevos[+v];if(e)e.ancho=p[2];return}
      if(op==='bdel'){if(!(await conf('¿Eliminar este banner? Se quita al guardar.')))return;const e=f.bn[v];if(e)e.borrar=true;return}
      if(op==='nquitar'){f.nuevos.splice(+v,1);return}
      if(op==='pquitar'){if(!(await conf('¿Eliminar la foto de portada? Se quita al guardar.')))return;f.portFile=null;f.portPrev='';f.portQuitar=true;c.data.P.portada_url='ninguna';return}
      if(op!=='guardar')return;
      const sube=async(fl,pre)=>{const path='paginas/'+PGM_NEG+'/'+pre+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)+'.'+(fl.type==='image/webp'?'webp':'jpg');const up=await stR().upload(path,fl,{contentType:fl.type,cacheControl:'31536000'});if(up.error)throw up.error;return stR().getPublicUrl(path).data.publicUrl};
      try{
        const row={negocio_id:PGM_NEG,etiqueta:f.ed.etiqueta.trim()||null,titulo:f.ed.titulo.trim()||null,subtitulo:f.ed.subtitulo.trim()||null,actualizado_en:new Date().toISOString()};
        if(f.portFile)row.portada_url=await sube(f.portFile,'portada');else if(f.portQuitar)row.portada_url='ninguna';
        const fcs=Object.assign({},f.fc||{});for(const id in (f.fcFile||{}))fcs[id]=await sube(f.fcFile[id].file,'categoria');row.fotos_cat=fcs;
        const r=await D().from('pagina_marca').upsert(row);if(r.error)throw r.error;
        for(const x of c.data.B){const e=f.bn[x.id];if(!e)continue;if(e.borrar){const d=await D().from('pagina_marca_banners').delete().eq('id',x.id);if(d.error)throw d.error;continue}
          if(e.despues_de!==x.despues_de||(e.enlace||'')!==(x.enlace||'')||e.activo!==(x.activo!==false)||e.ancho!==(x.ancho||'completo')){const u=await D().from('pagina_marca_banners').update({despues_de:e.despues_de,enlace:e.enlace.trim()||null,activo:e.activo,ancho:e.ancho}).eq('id',x.id);if(u.error)throw u.error}}
        let o=c.data.B.length;for(const n of f.nuevos){const url=await sube(n.file,'banner');const ins=await D().from('pagina_marca_banners').insert({negocio_id:PGM_NEG,imagen_url:url,despues_de:n.despues_de,enlace:(n.enlace||'').trim()||null,ancho:n.ancho,orden:o++});if(ins.error)throw ins.error}
      }catch(e){mal('No se pudo guardar: '+(e.message||e));return}
      f.ed=null;f.fcFile={};f.nuevos=[];f.portFile=null;f.portPrev='';f.portQuitar=false;recargar(k);ok('Listo: ya se ve en pidemas.pe/elixir')}};
  async function pgmInput(k,el){const f=SF['pagina elixir'];if(!f)return;const p=k.split(':');
    if(p[1]==='portada'){const fl=el.files&&el.files[0];el.value='';if(!fl)return;let r;try{r=await prepImg(fl,1600)}catch(_){mal(IMG_MAL);return}f.portFile=r.file;f.portPrev=r.prev;f.portQuitar=false;key='';pintar();return}
    if(p[1]==='fcat'){const fl=el.files&&el.files[0];el.value='';if(!fl)return;let r;try{r=await prepImg(fl,800)}catch(_){mal(IMG_MAL);return}f.fcFile=f.fcFile||{};f.fcFile[p[2]]=r;key='';pintar();return}
    if(p[1]==='nuevo'){const fls=[...(el.files||[])];el.value='';if(!fls.length)return;const c=C2['s:pagina elixir'],pos0=(c&&c.data&&c.data.C[0]&&c.data.C[0].id)||'ofertas',an=fls.length>1?'mitad':'completo';f.nuevos=f.nuevos||[];let malas=0;
      for(const fl of fls){try{const r=await prepImg(fl,1400);f.nuevos.push({file:r.file,prev:r.prev,despues_de:pos0,enlace:'',ancho:an,activo:true})}catch(_){malas++}}
      if(malas)mal(malas===1?IMG_MAL:'No se pudieron leer '+malas+' fotos.');key='';pintar();return}
    if(p[1]==='bfoto'){const fl=el.files&&el.files[0];el.value='';if(!fl)return;let r;try{r=await prepImg(fl,1400)}catch(_){mal(IMG_MAL);return}f.bol=f.bol||{titulo:'',texto:'',foto:'',sel:[]};f.bol.foto=r.prev;key='';pintar();return}
    if(p[1]==='em'&&f.em){f.em[p[2]]=el.value;return}
    if(p[1]==='tx'&&f.tx){f.tx[p[2]]=el.value;return}
    if(p[1]==='fq'&&f.tx&&f.tx.faq[+p[3]]){f.tx.faq[+p[3]][p[2]]=el.value;return}
    if(p[1]==='btit'||p[1]==='btxt'){f.bol=f.bol||{titulo:'',texto:'',foto:'',sel:[]};f.bol[p[1]==='btit'?'titulo':'texto']=el.value;return}
    if(!f.ed)return;
    if(p[1]==='etiqueta'||p[1]==='titulo'||p[1]==='subtitulo'){f.ed[p[1]]=el.value;return}
    if(p[1]==='bpos'&&f.bn[p[2]]){f.bn[p[2]].despues_de=el.value;return}
    if(p[1]==='blink'&&f.bn[p[2]]){f.bn[p[2]].enlace=el.value;return}
    if(p[1]==='npos'&&f.nuevos[+p[2]]){f.nuevos[+p[2]].despues_de=el.value;return}
    if(p[1]==='nlink'&&f.nuevos[+p[2]]){f.nuevos[+p[2]].enlace=el.value;return}}

  /* --- Tarifas --- */
  const tSw=(on,sa,lbl)=>`<button type="button" role="switch" aria-checked="${!!on}" aria-label="${E(lbl)}" data-sa="${sa}" style="position:relative;flex:0 0 52px;width:52px;height:32px;border-radius:999px;border:0;background:${on?'#C4410C':'#EADFD6'};cursor:pointer"><span style="position:absolute;top:3px;left:${on?23:3}px;width:26px;height:26px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 3px rgba(31,26,23,.25)"></span></button>`;
  const tNum=v=>{const n=Number(String(v??'').replace(',','.'));return Number.isFinite(n)?n:0};
  /* precios de pidemas.pe/compra y /encomienda: copia de Tarifas en ajustes_pidemas (la base de datos calcula con esto) */
  async function tarWebSync(C){try{const cp=C&&C.compra||{},rc=(C&&C.recargos&&C.recargos.fuera_centro)||{},en=C&&C.encomienda||{};const nn=v=>v==null||v===''||!(Number(v)>0)?null:Number(v);
    const wb=C&&C.web||{};const valor={min_compra:nn(wb.min_compra)||10,min_enc:nn(wb.min_enc)||6,compra:{precio:nn(cp.precio)||10,fuera:nn(cp.fuera)||12,radio_km:nn(cp.radio_km)||3,lat:Number(rc.lat)||-5.19449,lng:Number(rc.lng)||-80.63282},enc:{sobre:nn(en.sobre),paquete_pequeno:nn(en.paquete_pequeno),paquete_mediano:nn(en.paquete_mediano),paquete_grande:nn(en.paquete_grande)}};
    await D().from('ajustes_pidemas').upsert({clave:'tarifas_web',valor},{onConflict:'clave'})}catch(_){}}
  SEC['tarifas']={g:'Servicios',t:'Tarifas',
    load:async()=>{const T=window.pdTarifa;let c;try{c=await T.cargar(true)}catch(e){c=T.config}try{tarWebSync(c)}catch(_){}return c},
    v(){const k='tarifas',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};
      if(!f.C){f.C=JSON.parse(JSON.stringify(c.data));f.C.zonas=f.C.zonas||[];f.C.recargos=f.C.recargos||{};f.zc=f.C.zonas.map(z=>z.lat!=null&&z.lng!=null?z.lat+', '+z.lng:'');f.C.zonas_recargo=f.C.zonas_recargo||[];f.zrc=f.C.zonas_recargo.map(z=>z.lat!=null&&z.lng!=null?z.lat+', '+z.lng:'');f.km=f.km??'4';f.dest=f.dest||''}
      const C=f.C,R=C.recargos,fi=(l,p,v,ph)=>`<div class="fld"><label>${l}</label><input inputmode="decimal" data-in="tf:${p}" value="${E(v??'')}"${ph?` placeholder="${E(ph)}"`:''}></div>`;
      const fecha=C.actualizado?new Date(C.actualizado).toLocaleString('es-PE',{timeZone:'America/Lima',dateStyle:'short',timeStyle:'short'}):'nunca (valores por defecto)';
      let h=U.note('Así se calcula el delivery en la tienda y en los servicios. Última actualización: '+E(fecha)+'.');
      h+=`<div class="cd"><div class="lbl">Tarifa por distancia</div><span style="font-size:14px;color:#6B5E55">Se usa cuando la entrega no cae dentro de una zona con precio fijo. La distancia es por calles.</span>
        <div class="g2">${fi('Tarifa base (S/)','base',C.base)}${fi('Km incluidos','km_incluidos',C.km_incluidos)}</div>
        <div class="g2">${fi('Precio por km extra (S/)','por_km',C.por_km)}${fi('Tarifa mínima (S/)','minimo',C.minimo)}</div>
        ${fi('Tarifa máxima (S/)','maximo',C.maximo,'0 = sin tope')}
        <div class="fld"><label>Redondeo</label><div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[[0.1,'S/ 0.10'],[0.5,'S/ 0.50'],[1,'S/ 1.00']].map(x=>`<button type="button" class="${Number(C.redondeo)===x[0]?'on':''}" data-sa="rd:${x[0]}">${x[1]}</button>`).join('')}</div></div></div>`;
      {const CP=C.compra||{};h+=`<div class="lbl" style="margin:6px 4px 0">Compra y servicios adicionales</div><div class="cd"><span style="font-size:14px;color:#6B5E55;line-height:1.45">Precio predeterminado al armar un servicio en el admin (se puede cambiar en cada pedido). La compra no usa la distancia: dentro del radio del centro cuesta un precio y fuera otro.</span><div class="g2">${fi('Compra en el centro (S/)','cp.precio',CP.precio??10)}${fi('Compra fuera (S/)','cp.fuera',CP.fuera??12)}</div><div class="g2">${fi('Radio del centro (km)','cp.radio_km',CP.radio_km??3)}${fi('Servicio o punto adicional (S/)','adicional_monto',C.adicional_monto??2)}</div></div>`}
      {const WB=C.web||{};h+=`<div class="lbl" style="margin:6px 4px 0">Compra y encomienda desde la web</div><div class="cd"><span style="font-size:14px;color:#6B5E55;line-height:1.45">En pidemas.pe/compra y pidemas.pe/encomienda el precio se calcula por distancia, con la misma tarifa de arriba. Nunca cobra menos de estos mínimos.</span><div class="g2">${fi('Compra mínima (S/)','web.min_compra',WB.min_compra??10)}${fi('Encomienda mínima (S/)','web.min_enc',WB.min_enc??6)}</div><span style="font-size:13px;color:#6B5E55">Compra: del lugar de compra a la casa del cliente. Encomienda: de donde recogemos a la sede de la agencia (o al centro de Piura si la sede no tiene ubicación).</span></div>`}
      h+=`<div class="lbl" style="margin:6px 4px 0">Zonas con precio fijo</div><span style="font-size:14px;color:#6B5E55;margin:0 4px">Si la entrega cae dentro del radio de una zona, se cobra su precio fijo. Si cae en varias, gana la más cercana.</span>`;
      h+=C.zonas.map((z,i)=>{const ok=window.pdTarifa.coords(f.zc[i]);return `<div class="cd" style="${z.activo===false?'opacity:.7':''}"><div class="row"><input style="flex:1;height:50px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700" placeholder="Nombre de la zona" data-in="tf:z.${i}.nombre" value="${E(z.nombre||'')}">${tSw(z.activo!==false,'zact:'+i,'Zona activa')}</div>
        <div class="g2">${fi('Precio fijo (S/)','z.'+i+'.precio',z.precio)}${fi('Radio (km)','z.'+i+'.radio_km',z.radio_km)}</div>
        <div class="lbl" style="margin:0">Centro de la zona</div><div class="pdmcSlot" data-k="zona:${i}" data-lat="${E((ok&&ok.lat)??'')}" data-lng="${E((ok&&ok.lng)??'')}" data-tit="${E('Centro de '+(z.nombre||'la zona'))}" data-lin="${E(('')||'')}"></div>
        <button type="button" class="b" style="height:44px;color:#B42318;border-color:#F4C7C3" data-sa="zdel:${i}">Eliminar zona</button></div>`}).join('');
      h+=`<button type="button" class="b" style="height:50px" data-sa="zadd">${IC.plus}Agregar zona</button>`;
      const rg=(key,t,sub,campos)=>{const o=R[key]||{};return `<div class="swr" style="display:flex;align-items:center;gap:12px"><span style="flex:1 1 0%"><b style="display:block;font-size:16px">${t}</b><span style="font-size:13px;color:#6B5E55">${sub}</span></span>${tSw(o.activo,'rg:'+key,t)}</div>${o.activo?campos:''}`};
      h+=`<div class="cd"><div class="lbl">Recargos</div><span style="font-size:14px;color:#6B5E55">Se suman a la tarifa (por km o por zona).</span>
        ${rg('nocturno','Recargo nocturno','En el horario indicado (hora de Lima).',`<div class="g2"><div class="fld"><label>Desde</label><input type="time" data-in="tf:r.nocturno.desde" value="${E((R.nocturno||{}).desde||'21:00')}"></div><div class="fld"><label>Hasta</label><input type="time" data-in="tf:r.nocturno.hasta" value="${E((R.nocturno||{}).hasta||'06:00')}"></div></div>${fi('Monto (S/)','r.nocturno.monto',(R.nocturno||{}).monto??2)}`)}
        ${rg('fuera_centro','Fuera del centro','Solo cuando el recojo queda lejos de la Plaza de Armas. Si sale del centro, no se suma.',`<div class="g2">${fi('Desde (km del centro)','r.fuera_centro.radio_km',(R.fuera_centro||{}).radio_km??3)}${fi('Monto (S/)','r.fuera_centro.monto',(R.fuera_centro||{}).monto??1)}</div><div class="lbl" style="margin:0">Centro</div><div class="pdmcSlot" data-k="rfc" data-lat="${E((R.fuera_centro||{}).lat??'')}" data-lng="${E((R.fuera_centro||{}).lng??'')}" data-tit="Centro de la ciudad" data-lin=""></div>`)}
        ${rg('lluvia','Recargo por lluvia','Actívalo solo mientras llueve y apágalo después.',fi('Monto (S/)','r.lluvia.monto',(R.lluvia||{}).monto??2))}
        ${rg('pedido_grande','Recargo por pedido grande','Cuando los productos superan un monto.',`<div class="g2">${fi('Desde (S/)','r.pedido_grande.desde_subtotal',(R.pedido_grande||{}).desde_subtotal??150)}${fi('Monto (S/)','r.pedido_grande.monto',(R.pedido_grande||{}).monto??2)}</div>`)}</div>`;
      if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
      return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">Guardar tarifas</button>`}},
    pts(){const f=SF['tarifas'],q=(p,l,c)=>`<div style="display:flex;align-items:center;gap:10px;font-size:14px"><span style="flex:0 0 28px;width:28px;height:28px;border-radius:50%;background:${c};color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center">${l}</span><span style="flex:1 1 0%;min-width:0;color:${p?'#1F1A17':'#6B5E55'};overflow-wrap:anywhere">${p?E(p.dir||p.lat.toFixed(5)+', '+p.lng.toFixed(5)):(l==='A'?'Toca el mapa para marcar el recojo':'Luego marca la entrega')}</span></div>`;
      return `<div style="display:flex;flex-direction:column;gap:8px">${q(f.A,'A','#C4410C')}${q(f.B,'B','#15803D')}</div>`},
    caja(r,ruta){return `<div class="sum"><div class="li t"><span>Delivery</span><b>${M(r.total)}</b></div>${ruta?`<div class="li"><span>Distancia por calles</span><b>${Number(ruta.km).toFixed(2)} km${ruta.aproximado?' (aprox.)':''}</b></div>`:''}${r.zona?`<div class="li"><span>Zona de precio fijo</span><b>${E(r.zona)}</b></div>`:''}${r.detalle.map(d=>`<div class="li"><span>${E(d.concepto)}</span><b>${d.monto<0?'− ':''}${M(Math.abs(d.monto))}</b></div>`).join('')}</div>${ruta&&ruta.aproximado?'<span style="font-size:13px;color:#6B5E55">No se pudo consultar la ruta por calles; se usó la distancia en línea recta × 1.3.</span>':''}`},
    res(){const f=SF['tarifas'];if(f.tCalc)return '<div class="sum"><span style="font-size:14px;color:#6B5E55">Calculando la ruta…</span></div>';if(f.tErr)return `<div class="err">${E(f.tErr)}</div>`;return f.tRes?this.caja(f.tRes,f.tRuta):''},
    pintar(){if(!root)return;const a=root.getElementById('tPts'),b=root.getElementById('tRes');if(a)a.innerHTML=this.pts();if(b)b.innerHTML=this.res();this.marcas()},
    async calcular(){const f=SF['tarifas'];f.tRes=null;f.tErr='';f.tRuta=null;f.tGeo=null;if(!f.A||!f.B){this.pintar();return}
      f.tCalc=1;this.pintar();const yo=(f.tN=(f.tN||0)+1);
      let ruta;try{ruta=await window.pdTarifa.distanciaRuta(f.A,f.B)}catch(e){ruta=null}
      let geo=null;try{const r=await fetch('https://router.project-osrm.org/route/v1/driving/'+f.A.lng+','+f.A.lat+';'+f.B.lng+','+f.B.lat+'?overview=full&geometries=geojson');const j=await r.json();const g=j&&j.routes&&j.routes[0]&&j.routes[0].geometry;if(g&&g.coordinates)geo=g.coordinates.map(c=>[c[1],c[0]])}catch(_){}
      if(yo!==f.tN)return;f.tCalc=0;
      if(!ruta||!(Number(ruta.km)>=0)){f.tErr='No se pudo calcular la distancia.';this.pintar();return}
      this.leer();f.tRuta=ruta;f.tGeo=geo;f.tRes=window.pdTarifa.calcularCon(JSON.parse(JSON.stringify(f.C)),{km:Number(ruta.km),subtotal:0,destino:{lat:f.B.lat,lng:f.B.lng},origen:{lat:f.A.lat,lng:f.A.lng},aproximado:!!ruta.aproximado});this.pintar()},
    async poner(cual,lat,lng,dir){const f=SF['tarifas'];f[cual]={lat,lng,dir:dir||''};this.pintar();
      if(!dir)try{const r=await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&lat='+lat+'&lon='+lng,{headers:{'Accept-Language':'es'}});const j=await r.json();const a=j&&j.address||{};const t=[[a.road,a.house_number].filter(Boolean).join(' '),a.suburb||a.neighbourhood||a.city_district||a.city||a.town].filter(Boolean).join(', ');if(t&&f[cual]&&f[cual].lat===lat){f[cual].dir=t;this.pintar()}}catch(_){}
      this.calcular()},
    marcas(){const f=SF['tarifas'],LF=window.L,m=this._m;if(!m||!LF)return;this._mk=this._mk||{};
      ['A','B'].forEach(k=>{const p=f[k],mk=this._mk[k];if(!p){if(mk){m.removeLayer(mk);delete this._mk[k]}return}
        if(mk){mk.setLatLng([p.lat,p.lng]);return}
        const ic=LF.divIcon({className:'',html:`<div class="tpin" style="background:${k==='A'?'#C4410C':'#15803D'}">${k}</div>`,iconSize:[34,34],iconAnchor:[17,17]});
        const n=LF.marker([p.lat,p.lng],{icon:ic,draggable:true}).addTo(m);n.on('dragend',()=>{const ll=n.getLatLng();this.poner(k,ll.lat,ll.lng)});this._mk[k]=n});
      if(this._ln){m.removeLayer(this._ln);this._ln=null}
      if(f.A&&f.B){const pts=f.tGeo&&f.tGeo.length?f.tGeo:[[f.A.lat,f.A.lng],[f.B.lat,f.B.lng]];this._ln=LF.polyline(pts,{color:'#C4410C',weight:5,opacity:.85,dashArray:f.tGeo?null:'8 8'}).addTo(m);
        if(this._fitPend){this._fitPend=0;try{m.fitBounds(this._ln.getBounds(),{padding:[30,30],maxZoom:16})}catch(_){}}}
      else if(this._fitPend){const p=f.A||f.B;if(p){this._fitPend=0;m.setView([p.lat,p.lng],Math.max(m.getZoom(),15))}}},
    mapa(){const el=root&&root.getElementById('tMapHost'),LF=window.L;if(!el||!LF)return;
      if(!root.getElementById('lfcss')){const l=document.createElement('link');l.id='lfcss';l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';root.appendChild(l)}
      if(!root.getElementById('tpincss')){const s2=document.createElement('style');s2.id='tpincss';s2.textContent='.tpin{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font:800 15px PdInter,Inter,sans-serif;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)}';root.appendChild(s2)}
      /* el mapa se crea una sola vez y se mueve al nuevo hueco en cada repintado: así no se reinicia ni salta */
      if(!this._box){this._box=document.createElement('div');this._box.style.cssText='width:100%;height:100%'}
      if(this._box.parentNode!==el){el.appendChild(this._box);if(this._m)setTimeout(()=>{try{this._m.invalidateSize()}catch(_){}},60)}
      if(!this._m){const f=SF['tarifas'],c=f.A||f.B;this._mk={};this._ln=null;
        this._m=LF.map(this._box,{zoomControl:true}).setView(c?[c.lat,c.lng]:[-5.1945,-80.6328],c?15:13);
        LF.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(this._m);
        this._m.on('click',ev=>{const f2=SF['tarifas'];this.poner(!f2.A?'A':'B',ev.latlng.lat,ev.latlng.lng)})}
      this.marcas();setTimeout(()=>{try{this._m.invalidateSize()}catch(_){}},150)},
    leer(){const f=SF['tarifas'],C=f.C;C.zonas.forEach((z,i)=>{const c=window.pdTarifa.coords(f.zc[i]);if(c){z.lat=c.lat;z.lng=c.lng}else{z.lat=null;z.lng=null}});(C.zonas_recargo||[]).forEach((z,i)=>{const c=window.pdTarifa.coords((f.zrc||[])[i]);if(c){z.lat=c.lat;z.lng=c.lng}else{z.lat=null;z.lng=null}})},
    async a(x){const k='tarifas',f=SF[k],C=f.C,[op,arg]=x.split(':');f.msg='';
      if(op==='rd'){C.redondeo=Number(arg);return}
      if(op==='zadd'){C.zonas.push({nombre:'',precio:C.base,radio_km:1.5,lat:null,lng:null,activo:true});f.zc.push('');return}
      if(op==='zdel'){if(!(await conf('¿Eliminar esta zona?')))return;C.zonas.splice(+arg,1);f.zc.splice(+arg,1);return}
      if(op==='zact'){const z=C.zonas[+arg];z.activo=z.activo===false;return}
      if(op==='zradd'){C.zonas_recargo=C.zonas_recargo||[];C.zonas_recargo.push({nombre:'',monto:1,radio_km:1.5,lat:null,lng:null,activo:true});f.zrc=f.zrc||[];f.zrc.push('');return}
      if(op==='zrdel'){if(!(await conf('¿Eliminar esta zona con recargo?')))return;C.zonas_recargo.splice(+arg,1);f.zrc.splice(+arg,1);return}
      if(op==='zract'){const z=C.zonas_recargo[+arg];z.activo=z.activo===false;return}
      if(op==='zrmap'){const el2=window.pdMapa&&pdMapa.elegir;if(!el2)return;const r=await el2({titulo:'Centro de la zona con recargo',centro:window.pdTarifa.coords(f.zrc[+arg])});if(r)f.zrc[+arg]=Number(r.lat).toFixed(6)+', '+Number(r.lng).toFixed(6);return}
      if(op==='zmap'){const el2=window.pdMapa&&pdMapa.elegir;if(!el2)return;const r=await el2({titulo:'Centro de la zona',centro:window.pdTarifa.coords(f.zc[+arg])});if(r)f.zc[+arg]=Number(r.lat).toFixed(6)+', '+Number(r.lng).toFixed(6);return}
      if(op==='rg'){C.recargos[arg]=C.recargos[arg]||{};C.recargos[arg].activo=!C.recargos[arg].activo;return}
      if(op==='tlimp'){f.A=null;f.B=null;f.tRes=null;f.tRuta=null;f.tGeo=null;f.tErr='';this.pintar();return}
      if(op==='tbus'){const el2=window.pdMapa&&pdMapa.elegir;if(!el2){mal('El mapa no está disponible.');return}const p=f[arg];
        const r=await el2({titulo:arg==='A'?'Punto A · recojo':'Punto B · entrega',centro:p?{lat:p.lat,lng:p.lng}:null});if(!r)return;
        this._fitPend=1;await this.poner(arg,r.lat,r.lng,r.direccion||[r.linea,r.sub].filter(Boolean).join(', '));return}
      if(op==='sim'){f.simMapa=0;this.leer();f.sim=window.pdTarifa.calcularCon(JSON.parse(JSON.stringify(C)),{km:tNum(f.km),subtotal:0,destino:window.pdTarifa.coords(f.dest)});return}
      if(op==='guardar'){this.leer();
        const malas=C.zonas.filter(z=>z.activo!==false&&(!String(z.nombre||'').trim()||!(Number(z.radio_km)>0)||z.lat==null));
        const malasR=(C.zonas_recargo||[]).filter(z=>z.activo!==false&&(!String(z.nombre||'').trim()||!(Number(z.radio_km)>0)||!(Number(z.monto)>0)||z.lat==null));
        if(malas.length){f.msg='Completa nombre, radio y centro de cada zona activa (o desactívala).';return}
        if(malasR.length){f.msg='Completa nombre, recargo, radio y centro de cada zona con recargo activa (o desactívala).';return}
        if(!(C.base>=0)||!(C.por_km>=0)){f.msg='Revisa la tarifa base y el precio por km.';return}
        try{const n=await window.pdTarifa.guardar(C);C.actualizado=n.actualizado;C2['s:'+k].data=n;await tarWebSync(C);ok('Tarifas guardadas. La tienda ya cobra con estos valores.')}
        catch(e){f.msg='No se pudo guardar: '+(e.message||e)}}}};


  /* --- Agencias --- */
  const agClave=n=>String(n||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
  async function agUbis(){try{const c=D();const u=c.storage.from('restaurantes').getPublicUrl('config/agencias.json').data.publicUrl+'?t='+Date.now();const r=await fetch(u,{cache:'no-store'});if(r.ok){const j=await r.json();return (j&&j.agencias)||j||{}}}catch(_){}return {}}
  /* Historial del tarifario público (pidemas.pe/tarifario): consultas de precio y enlaces enviados a clientes */
  /* Cotizar delivery: el mismo tarifario de pidemas.pe (mapa, distancia, desglose) en modo Pidemás, a pantalla completa */
  function abrirCotizador(){
    const old=document.querySelector('pd-cotizador');if(old)return;
    const host=document.createElement('pd-cotizador');
    host.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483646;display:block;background:#FFF9F5';
    const r=host.attachShadow({mode:'open'});
    r.innerHTML='<style>:host{all:initial}*{box-sizing:border-box}.v{position:absolute;inset:0;display:flex;flex-direction:column;background:#FFF9F5}.h{flex:0 0 auto;display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 10px;background:#FFFFFF;border-bottom:1px solid #F1E4DA}.x{flex:none;width:32px;height:44px;border-radius:0;border:0;background:transparent;display:flex;align-items:center;justify-content:flex-start;padding:0;cursor:pointer;color:#1F1A17}.x svg{width:26px;height:26px}.x svg{width:22px;height:22px}.t{display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif}.t small{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6B5E55}.t b{font-size:20px;font-weight:800;color:#1F1A17}.c{flex:1 1 auto;position:relative;min-height:0}iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#FFF9F5}</style><div class="v"><div class="h"><button class="x" type="button" aria-label="Volver"><svg viewBox="0 0 24 24" fill="none" stroke="#1F1A17" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button><div class="t"><small>Servicios</small><b>Cotizar delivery</b></div></div><div class="c"><iframe title="Cotizar delivery" allow="geolocation; clipboard-write; web-share"></iframe></div></div>';
    r.querySelector('iframe').src=location.origin+'/tarifario/?pd=admin&v='+Date.now();
    const onPop=()=>{if(host.isConnected)cerrar0()};
    function cerrar0(){removeEventListener('popstate',onPop);host.remove();setTimeout(()=>{window.__pdPopPropio=false},0)}
    const cerrar=()=>{if(history.state&&history.state.pdCotizar)history.back();else cerrar0()};
    window.__pdPopPropio=true;try{history.pushState({pdCotizar:1},'')}catch(_){}
    addEventListener('popstate',onPop);r.querySelector('.x').onclick=cerrar;
    /* «Crear pedido» del cotizador: cierra el cotizador y abre Recojo y entrega con los dos puntos y la tarifa */
    window.pdCotAPedido=j=>{let pre=null;try{pre=JSON.parse(j)}catch(_){return}cerrar();setTimeout(()=>{if(!document.querySelector('pd-cotizador'))abrirWebSvc('recojo',pre)},400)};
    (document.body||document.documentElement).appendChild(host);
  }
  window.pdAbrirCotizador=abrirCotizador;
  /* Compra y encomienda con el mismo formulario de la web (pidemas.pe/compra y /encomienda) en modo admin */
  function abrirWebSvc(tipo,pre,editId){
    window.pdWebPre=pre||null;
    const old=document.querySelector('pd-websvc');if(old)return;
    const host=document.createElement('pd-websvc');
    host.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483646;display:block;background:#FFF9F5';
    const r=host.attachShadow({mode:'open'});const tit=tipo==='compra'?'Compra':tipo==='recojo'?'Recojo y entrega':'Encomienda';
    r.innerHTML='<style>:host{all:initial}*{box-sizing:border-box}.v{position:absolute;inset:0;display:flex;flex-direction:column;background:#FFF9F5}.h{flex:0 0 auto;display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 10px;background:#FFFFFF;border-bottom:1px solid #F1E4DA}.x{flex:none;width:32px;height:44px;border-radius:0;border:0;background:transparent;display:flex;align-items:center;justify-content:flex-start;padding:0;cursor:pointer;color:#1F1A17}.x svg{width:26px;height:26px}.x svg{width:22px;height:22px}.t{display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif}.t small{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6B5E55}.t b{font-size:20px;font-weight:800;color:#1F1A17}.c{flex:1 1 auto;position:relative;min-height:0}iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#FFF9F5}</style><div class="v"><div class="h"><button class="x" type="button" aria-label="Volver"><svg viewBox="0 0 24 24" fill="none" stroke="#1F1A17" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button><div class="t"><small>'+(editId?'Editar pedido':'Nuevo servicio')+'</small><b>'+tit+'</b></div></div><div class="c"><iframe title="'+tit+'" allow="geolocation; clipboard-read; clipboard-write; web-share"></iframe></div></div>';
    r.querySelector('iframe').src=location.origin+'/'+tipo+'/?pd=admin'+(editId?'&editar='+encodeURIComponent(editId):'')+'&v='+Date.now();
    const onPop=()=>{if(host.isConnected)cerrar0()};
    function cerrar0(){removeEventListener('popstate',onPop);host.remove();setTimeout(()=>{window.__pdPopPropio=false},0)}
    const cerrar=()=>{if(history.state&&history.state.pdWebSvc)history.back();else cerrar0()};
    window.__pdPopPropio=true;try{history.pushState({pdWebSvc:1},'')}catch(_){}
    addEventListener('popstate',onPop);r.querySelector('.x').onclick=cerrar;
    host.__cerrar=cerrar;
    (document.body||document.documentElement).appendChild(host);
  }
  window.pdAbrirWebSvc=abrirWebSvc;
  window.pdSvcCompleto=t=>{const h=document.querySelector('pd-websvc');if(h&&h.__cerrar)h.__cerrar();setTimeout(()=>svcNuevo(t==='compra'?'compra':t==='recojo'?'recojo y entrega':'encomienda'),120)};
  /* el cotizador (iframe del mismo sitio) usa la sesión del admin para buscar clientes registrados */
  window.pdAdmDb=()=>D();
  window.pdEditarCompleto=id=>{const h=document.querySelector('pd-websvc');if(h&&h.__cerrar)h.__cerrar();setTimeout(()=>pedidoEditar(id,true),150)};
  window.pdWebSvcCerrar=()=>{const h=document.querySelector('pd-websvc');if(h&&h.__cerrar)h.__cerrar()};
  /* ===== Delivery que hice yo: registro rápido (precio con un toque o por voz) para que sume al día ===== */
  const esRapido=o=>!!o&&/registro rápido/i.test(String(o.observaciones||''))&&!o.negocio_id;
  function abrirRapido(ed){
    if(document.querySelector('pd-rapido'))return;ed=ed&&ed.id?ed:null;
    const host=document.createElement('pd-rapido');host.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483646;display:block';
    const r=host.attachShadow({mode:'open'});
    const st={p:'',met:'efectivo',nota:'',tel:'',cli:null,dir:'',msg:'',busy:false,oyendo:false,abSg:false};
    try{datosCli()}catch(_){}try{nsNegs()}catch(_){}
    if(ed){st.p=String(Number(ed.costo_delivery||ed.total)||'');st.met=(String(ed.pago_servicio_momento||'')==='al_final'&&ed.pago_confirmado!==true)?'pendiente':(String(ed.metodo_pago||'').toLowerCase()==='yape'?'yape':'efectivo');
      const ob=String(ed.observaciones||''),k=ob.indexOf(' · ');st.nota=(ed.nombre_cliente&&ed.nombre_cliente!=='Delivery de Pidemás')?ed.nombre_cliente:(k>=0?ob.slice(k+3):'');st.tel=ed.telefono_cliente||'';st.cli=ed.cliente_id||null;st.dir=ed.direccion_entrega||''}
    const PR=[5,6,7,8,10,12];
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    const NUM={uno:1,un:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,'dieciséis':16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veinticinco:25,treinta:30};
    const leer=t=>{t=String(t||'').toLowerCase();let n=null;const m=t.match(/(\d+(?:[.,]\d{1,2})?)/);if(m)n=Number(m[1].replace(',','.'));else{for(const w of t.split(/[^a-záéíóúñ]+/)){if(NUM[w]!=null){n=NUM[w];break}}}
      if(/con\s*cincuenta|y\s*medio/.test(t)&&n!=null&&Number.isInteger(n))n+=0.5;
      if(n>0&&n<500)st.p=String(n);if(/pendiente|debe|deben|fiado|por cobrar|no pag/.test(t))st.met='pendiente';else if(/yape|yapeo|yapearon/.test(t))st.met='yape';else if(/efectivo|cash/.test(t))st.met='efectivo';
      const nota=t.replace(/(\d+(?:[.,]\d{1,2})?)\s*(soles|sol|s\/)?/,'').replace(/s\/\s*/g,'').replace(/\b(con cincuenta|y medio)\b/g,'').replace(/\b(soles|sol|por yape|yape|yapeo|en efectivo|efectivo|pendiente|por cobrar|me debe|le debe|debe|fiado)\b/g,'').replace(/\s{2,}/g,' ').replace(/^[\s,.;-]+|[\s,.;-]+$/g,'');
      for(const w of Object.keys(NUM)){if(nota.split(/\s+/)[0]===w){st.nota=cap(nota.slice(w.length).replace(/^[\s,.;-]*(soles|sol)?[\s,.;-]*/,''));return}}st.nota=cap(nota)};
    const cap=x=>x?x.charAt(0).toUpperCase()+x.slice(1):x;
    /* clientes y negocios ya registrados que coinciden con lo escrito (nombre o celular) */
    const sugeridos=()=>{const q=String(st.nota||'').trim().toLowerCase(),qd=dig(q);if(q.length<2)return [];
      const ok=c=>cliN(c).toLowerCase().includes(q)||(qd.length>=3&&dig(cliT(c)).includes(qd));
      let CL=[];try{const c=datosCli();CL=(c&&c.data)||[]}catch(_){}
      return CL.filter(ok).slice(0,5).concat((PE.negs||[]).filter(ok).slice(0,3)).filter(c=>!(cliN(c).toLowerCase()===q&&dig(cliT(c))===dig(st.tel)))};
    const sgHtml=()=>{if(!st.abSg)return '';const L2=sugeridos();if(!L2.length)return '';
      return `<div class="sgl">${L2.map((c,i)=>`<button data-pd-no-a data-r="cl:${i}"><i>${E((cliN(c)||'?').charAt(0).toUpperCase())}</i><span><b>${E(cliN(c)||'Cliente')}${c.esNeg?' <em>Negocio</em>':''}</b><small>${E([cliT(c),c.direccion].filter(Boolean).join(' · ')||'Sin datos')}</small></span></button>`).join('')}</div>`};
    function pintar2(){const v=Number(String(st.p).replace(',','.'))||0;
      const IC2={mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',efectivo:'<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>',yape:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',pendiente:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'};
      const sv=(k,w)=>`<svg viewBox="0 0 24 24" width="${w||22}" height="${w||22}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC2[k]}</svg>`;
      const MET=[['efectivo','Efectivo','Ya lo cobraste'],['yape','Yape','Te yapearon'],['pendiente','Pendiente','Te deben']];
      const cuando=ed&&ed.creado_en?new Date(ed.creado_en).toLocaleString('es-PE',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'';
      r.innerHTML=`<style>:host{all:initial}*{box-sizing:border-box;font-family:PdInter,Inter,system-ui,-apple-system,sans-serif;-webkit-tap-highlight-color:transparent}button{font-family:inherit;box-shadow:none!important}
.fd{position:absolute;inset:0;background:rgba(31,26,23,.45)}
.sh{position:absolute;left:0;right:0;bottom:0;max-height:94vh;background:#FFF9F5;border-radius:24px 24px 0 0;display:flex;flex-direction:column}
.bd{overflow:auto;padding:8px 16px 12px;display:flex;flex-direction:column;gap:12px}
.g{width:42px;height:5px;border-radius:9px;background:#E9DCD2;margin:10px auto 4px;flex:none}
.hd{display:flex;align-items:flex-start;gap:12px;padding:6px 16px 4px}.hd div{flex:1;min-width:0}.hd b{display:block;font-size:20px;font-weight:800;color:#1F1A17;line-height:1.25}.hd small{display:block;font-size:13.5px;color:#6B5E55;margin-top:2px}
.x{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid #E9DFD6;background:#fff;font-size:22px;color:#1F1A17;cursor:pointer;display:flex;align-items:center;justify-content:center}
.cd{background:#fff;border:1px solid #F1E4DA;border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px}
.k{font-size:14px;font-weight:800;color:#1F1A17}
.mic{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:8px 14px;border-radius:18px;border:1px solid #F1E4DA;background:#fff;color:#1F1A17;cursor:pointer;text-align:left}
.mic i{flex:none;width:40px;height:40px;border-radius:12px;background:#FFF4EC;color:#C4410C;display:flex;align-items:center;justify-content:center}
.mic b{display:block;font-size:15.5px;font-weight:800}.mic small{display:block;font-size:12.5px;color:#6B5E55;font-weight:500;margin-top:1px}
.mic.on{border-color:#C4410C}.mic.on i{background:#C4410C;color:#fff;animation:pl 1.2s ease-in-out infinite}@keyframes pl{50%{transform:scale(1.08)}}
.pr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.pr button{height:50px;border-radius:14px;border:1px solid #E9DFD6;background:#fff;font-size:17px;font-weight:800;color:#1F1A17;cursor:pointer}
.pr button.on{border-color:#C4410C;background:#C4410C;color:#fff}
.in{width:100%;height:50px;border-radius:14px;border:1px solid #E9DFD6;background:#fff;padding:0 14px;font-size:16px;font-weight:600;color:#1F1A17;outline:none}.in:focus{border-color:#C4410C}
.mt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.mt button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 4px;border-radius:16px;border:1px solid #E9DFD6;background:#fff;color:#1F1A17;cursor:pointer}
.mt button i{width:38px;height:38px;border-radius:12px;background:#F6F1EC;color:#6B5E55;display:flex;align-items:center;justify-content:center}
.mt button b{font-size:15px;font-weight:800}.mt button small{font-size:12px;color:#6B5E55}
.mt button.on{border:2px solid #C4410C;padding:11px 3px;background:#FFF9F5}.mt button.on i{background:#C4410C;color:#fff}
.av{font-size:13px;color:#6B5E55;line-height:1.4}
.ft{flex:none;padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 14px);background:#FFF9F5;border-top:1px solid #F1E4DA;display:flex;flex-direction:column;gap:6px}
.ok{height:56px;border-radius:16px;border:0;background:#C4410C;color:#fff;font-size:17px;font-weight:800;cursor:pointer}.ok:disabled{background:#E9DFD6;color:#8A7B70}
.an{height:44px;border:0;background:transparent;color:#B42318;font-size:15px;font-weight:700;cursor:pointer}
.msg{font-size:14px;font-weight:600;color:#B42318;text-align:center}
.sgl{display:flex;flex-direction:column;border:1px solid #E9DFD6;border-radius:14px;overflow:hidden;background:#fff}
.sgl button{display:flex;align-items:center;gap:10px;min-height:56px;padding:8px 12px;border:0;border-top:1px solid #F1E4DA;background:#fff;text-align:left;cursor:pointer;color:#1F1A17}.sgl button:first-child{border-top:0}.sgl button:active{background:#FBF6F2}
.sgl i,.elg i{flex:none;width:36px;height:36px;border-radius:50%;background:#FFF4EC;color:#C4410C;font-style:normal;font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center}
.sgl span,.elg span{flex:1;min-width:0}.sgl b,.elg b{display:block;font-size:15px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sgl small,.elg small{display:block;font-size:12.5px;color:#6B5E55;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sgl em{font-style:normal;font-size:11px;font-weight:800;color:#C4410C;background:#FFF4EC;border-radius:999px;padding:2px 7px;margin-left:4px}
.elg{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid #E9DFD6;border-radius:14px;background:#fff}
.elg button{flex:none;height:36px;padding:0 12px;border-radius:10px;border:1px solid #E9DFD6;background:#fff;color:#1F1A17;font-size:13.5px;font-weight:700;cursor:pointer}</style>
      <div class="fd" data-r="x"></div><div class="sh" role="dialog" aria-label="${ed?'Editar delivery':'Delivery que hice yo'}"><div class="g"></div>
      <div class="hd"><div><b>${ed?'Editar delivery':'Delivery que hice yo'}</b><small>${ed?E(ref(ed.id))+(cuando?' · '+E(cuando):''):'Se suma a los deliverys de hoy'}</small></div><button class="x" data-pd-no-a data-r="x" aria-label="Cerrar">×</button></div>
      <div class="bd">
      <div class="cd"><div class="k">Cliente</div>${st.cli||(st.tel&&st.nota)?`<div class="elg"><i>${E((st.nota||'?').charAt(0).toUpperCase())}</i><span><b>${E(st.nota||'Cliente')}</b><small>${E([st.tel,st.dir].filter(Boolean).join(' · ')||'Cliente registrado')}</small></span><button data-pd-no-a data-r="clx">Cambiar</button></div>`:`<input class="in" maxlength="80" placeholder="Nombre o celular del cliente" autocomplete="off" value="${String(st.nota).replace(/"/g,'&quot;')}" data-i="n"><div id="sgw">${sgHtml()}</div><div class="av">Escribe y elige un cliente registrado para llenar sus datos, o deja solo el nombre.</div>`}</div>
      <div class="cd"><div class="k">Precio del delivery</div><div class="pr">${PR.map(x=>`<button data-pd-no-a data-r="p:${x}" class="${v===x?'on':''}">S/ ${x}</button>`).join('')}</div><input class="in" inputmode="decimal" placeholder="Otro monto (S/)" value="${PR.includes(v)?'':String(st.p).replace(/"/g,'')}" data-i="p"></div>
      <div class="cd"><div class="k">¿Cómo te pagaron?</div><div class="mt">${MET.map(([k,t,d])=>`<button data-pd-no-a data-r="m:${k}" class="${st.met===k?'on':''}" aria-pressed="${st.met===k}"><i>${sv(k)}</i><b>${t}</b><small>${d}</small></button>`).join('')}</div>${st.met==='pendiente'?'<div class="av">Queda en «Por cobrar» y te lo recordamos hasta que lo cobres.</div>':''}</div>
      ${st.msg?`<div class="msg">${st.msg}</div>`:''}
      </div>
      <div class="ft"><button class="ok" data-pd-no-a data-r="ok"${v>0&&!st.busy?'':' disabled'}>${st.busy?'Guardando…':(ed?'Guardar cambios':'Registrar'+(v>0?' S/ '+v.toFixed(2):''))}</button>${ed?`<button class="an" data-pd-no-a data-r="anular">${st.conf?'Toca otra vez para anularlo':'Anular este delivery'}</button>`:''}</div></div>`;
    }
    let rec=null;
    function cerrar(){try{rec&&rec.abort()}catch(_){}host.remove()}
    r.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.i;if(k==='p'){st.p=e.target.value.replace(/[^\d.,]/g,'');const b=r.querySelector('.ok'),v=Number(String(st.p).replace(',','.'))||0;r.querySelectorAll('.pr button').forEach(x=>x.classList.remove('on'));if(b){b.disabled=!(v>0);b.textContent=ed?'Guardar cambios':'Registrar'+(v>0?' S/ '+v.toFixed(2):'')}}if(k==='n'){st.nota=e.target.value;st.abSg=true;const w=r.getElementById('sgw');if(w)w.innerHTML=sgHtml()}});
    r.addEventListener('click',async e=>{const b=e.target.closest('[data-r]');if(!b)return;const a=b.dataset.r;
      if(a==='x'){cerrar();return}
      if(a.startsWith('cl:')){const c=sugeridos()[+a.slice(3)];if(c){st.nota=cliN(c);st.tel=cliT(c);st.dir=c.direccion||'';st.cli=c.esNeg?null:c.id;st.abSg=false;st.msg=''}pintar2();return}
      if(a==='clx'){st.nota='';st.tel='';st.dir='';st.cli=null;st.abSg=false;pintar2();setTimeout(()=>{const i=r.querySelector('[data-i="n"]');if(i)i.focus()},50);return}
      if(a==='anular'&&ed){if(!st.conf){st.conf=true;pintar2();return}st.busy=true;pintar2();
        const {error}=await D().from('pedidos').update({estado:'cancelado',motivo_cancelacion:'Registro anulado por Pidemás'}).eq('id',ed.id);st.busy=false;
        if(error){st.conf=false;st.msg='No se pudo anular: '+error.message;pintar2();return}ed.estado='cancelado';cerrar();try{(window.pdExito||window.pdAviso||alert)('Delivery anulado.')}catch(_){}
        try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}return}
      if(a.startsWith('p:')){st.p=a.slice(2);st.msg='';pintar2();return}
      if(a.startsWith('m:')){st.met=a.slice(2);pintar2();return}
      if(a==='mic'){if(st.oyendo){try{rec&&rec.stop()}catch(_){}return}
        try{rec=new SR();rec.lang='es-PE';rec.interimResults=false;rec.maxAlternatives=1;
          rec.onresult=ev=>{const t=ev.results[0][0].transcript;leer(t);st.msg='';pintar2()};
          rec.onerror=ev=>{st.msg=ev.error==='not-allowed'?'Permite el micrófono para dictar.':'No te escuché bien. Inténtalo otra vez.'};
          rec.onend=()=>{st.oyendo=false;pintar2()};rec.start();st.oyendo=true;st.msg='';pintar2()}catch(_){st.msg='Este teléfono no permite dictar aquí.';pintar2()}return}
      if(a==='ok'){const v=Math.round((Number(String(st.p).replace(',','.'))||0)*100)/100;if(!(v>0))return;st.busy=true;st.msg='';pintar2();
        const now=new Date().toISOString(),nota=String(st.nota||'').trim();
        const pend=st.met==='pendiente';const row={tipo_servicio:'recojo_entrega',estado:'entregado',subtotal:0,costo_delivery:v,total:v,metodo_pago:pend?'efectivo':st.met,pago_confirmado:!pend,monto_recibido:pend?0:v,pago_servicio_momento:pend?'al_final':null,
          entregado_en:now,aceptado_en:now,motorizado_nombre:'Pidemás',nombre_cliente:nota||'Delivery de Pidemás',telefono_cliente:String(st.tel||'').trim()||null,cliente_id:st.cli||null,direccion_entrega:String(st.dir||'').trim()||null,observaciones:'Delivery hecho por Pidemás (registro rápido)'+(nota?' · '+nota:'')};
        if(ed){delete row.tipo_servicio;delete row.estado;delete row.entregado_en;delete row.aceptado_en;delete row.motorizado_nombre}
        const {error}=ed?await D().from('pedidos').update(row).eq('id',ed.id):await D().from('pedidos').insert(row);
        st.busy=false;if(error){st.msg='No se pudo registrar: '+error.message;pintar2();return}
        if(ed)Object.assign(ed,row);cerrar();try{(window.pdExito||window.pdAviso||alert)(ed?'Cambios guardados.':'Delivery de S/ '+v.toFixed(2)+' registrado'+(pend?'. Quedó en «Por cobrar».':'.'))}catch(_){}
        try{(window.loadOrders||(typeof loadOrders==='function'?loadOrders:null))?.()}catch(_){}return}
    });
    pintar2();(document.body||document.documentElement).appendChild(host);
  }
  window.pdAbrirRapido=abrirRapido;
  /* ===== Agendar pedido: guardas el pedido con día y hora y el celular te avisa antes y a la hora exacta (pd_agenda_cron) ===== */
  function abrirAgenda(){
    if(document.querySelector('pd-agenda'))return;
    const host=document.createElement('pd-agenda');host.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483646;display:block';
    const r=host.attachShadow({mode:'open'});
    const p2=n=>String(n).padStart(2,'0'),fIso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
    const hoyD=new Date(),manD=new Date(Date.now()+864e5);
    const hIni=(()=>{const d=new Date(Date.now()+60*6e4);d.setMinutes(Math.ceil(d.getMinutes()/15)*15,0,0);return p2(d.getHours())+':'+p2(d.getMinutes())})();
    const st={nota:'',tel:'',dir:'',cli:null,abSg:false,det:'',dia:'hoy',fecha:fIso(manD),hora:hIni,av:30,msg:'',busy:false,L:null,conf:null};
    try{datosCli()}catch(_){}try{nsNegs()}catch(_){}
    const cuandoD=()=>{const f=st.dia==='hoy'?fIso(hoyD):st.dia==='man'?fIso(manD):st.fecha;if(!f||!st.hora)return null;const d=new Date(f+'T'+st.hora+':00');return isNaN(d)?null:d};
    const hTx=d=>d.toLocaleTimeString('es-PE',{hour:'numeric',minute:'2-digit'}).replace(/\s?a\.\s?m\./i,' am').replace(/\s?p\.\s?m\./i,' pm');
    const dTx=d=>{const a=fIso(d);if(a===fIso(new Date()))return 'Hoy';if(a===fIso(new Date(Date.now()+864e5)))return 'Mañana';const s=d.toLocaleDateString('es-PE',{weekday:'short',day:'numeric',month:'short'}).replace('.','');return s.charAt(0).toUpperCase()+s.slice(1)};
    const sugeridos=()=>{const q=String(st.nota||'').trim().toLowerCase(),qd=dig(q);if(q.length<2)return [];
      const ok=c=>cliN(c).toLowerCase().includes(q)||(qd.length>=3&&dig(cliT(c)).includes(qd));
      let CL=[];try{const c=datosCli();CL=(c&&c.data)||[]}catch(_){}
      return CL.filter(ok).slice(0,5).concat((PE.negs||[]).filter(ok).slice(0,3))};
    const sgHtml=()=>{if(!st.abSg)return '';const L2=sugeridos();if(!L2.length)return '';
      return `<div class="sgl">${L2.map((c,i)=>`<button data-pd-no-a data-r="cl:${i}"><i>${E((cliN(c)||'?').charAt(0).toUpperCase())}</i><span><b>${E(cliN(c)||'Cliente')}${c.esNeg?' <em>Negocio</em>':''}</b><small>${E([cliT(c),c.direccion].filter(Boolean).join(' · ')||'Sin datos')}</small></span></button>`).join('')}</div>`};
    async function cargarL(){try{const q=await D().from('agenda_pedidos').select('*').is('hecho_en',null).gte('para',new Date(Date.now()-12*36e5).toISOString()).order('para');st.L=q.error?[]:(q.data||[])}catch(_){st.L=[]}pintar2()}
    /* si la hora ya pasó hoy, ofrece la misma hora de la tarde (12:20 a. m. → 12:20 p. m.) o mañana */
    const horaAv=()=>{const d=cuandoD();if(!d||d.getTime()>Date.now())return '';const [hh,mm]=String(st.hora).split(':').map(Number);
      const pm=hh<12&&st.dia==='hoy'?new Date(fIso(hoyD)+'T'+p2(hh+12)+':'+p2(mm)+':00'):null,pmOk=pm&&pm.getTime()>Date.now();
      return `<div class="hw"><b>Esa hora ya pasó${st.dia==='hoy'?' hoy':''}.</b>${pmOk?' ¿Quisiste decir '+hTx(pm)+'?':''}<div class="hb">${pmOk?`<button data-pd-no-a data-r="hpm">Usar ${hTx(pm)}</button>`:''}${st.dia==='hoy'?`<button data-pd-no-a data-r="hman">Mañana ${hTx(d)}</button>`:''}</div></div>`};
    const okTx=()=>{const d=cuandoD();return d?'Agendar · '+dTx(d)+', '+hTx(d):'Agendar'};
    function pintar2(){
      const d=cuandoD(),ok=!!d&&!!(String(st.det).trim()||String(st.nota).trim());
      const AV=[[10,'10 min'],[30,'30 min'],[60,'1 hora']];
      const lista=st.L===null?'<div class="av">Cargando…</div>':!st.L.length?'<div class="av">No tienes pedidos agendados.</div>':st.L.map(x=>{const dd=new Date(x.para),pas=dd.getTime()<Date.now();
        return `<div class="it${pas?' pas':''}"><div class="ih"><b>${dTx(dd)} · ${hTx(dd)}</b>${pas?'<em>Ya pasó la hora</em>':''}</div>${x.cliente||x.telefono?`<div class="ic">${E([x.cliente,x.telefono].filter(Boolean).join(' · '))}</div>`:''}${x.detalle?`<div class="id">${E(x.detalle)}</div>`:''}
          <div class="ib">${x.telefono?`<a class="bt" href="https://wa.me/51${E(dig(x.telefono).slice(-9))}" target="_blank" rel="noopener">WhatsApp</a>`:''}<button class="bt" data-pd-no-a data-r="h:${x.id}">Hecho</button><button class="bt q" data-pd-no-a data-r="q:${x.id}">${st.conf===x.id?'Toca para quitar':'Quitar'}</button></div></div>`}).join('');
      r.innerHTML=`<style>:host{all:initial}*{box-sizing:border-box;font-family:PdInter,Inter,system-ui,-apple-system,sans-serif;-webkit-tap-highlight-color:transparent}button,a{font-family:inherit;box-shadow:none!important}
.fd{position:absolute;inset:0;background:rgba(31,26,23,.45)}
.sh{position:absolute;left:0;right:0;bottom:0;max-height:94vh;background:#FFF9F5;border-radius:24px 24px 0 0;display:flex;flex-direction:column}
.bd{overflow:auto;padding:8px 16px 12px;display:flex;flex-direction:column;gap:12px}
.g{width:42px;height:5px;border-radius:9px;background:#E9DCD2;margin:10px auto 4px;flex:none}
.hd{display:flex;align-items:flex-start;gap:12px;padding:6px 16px 4px}.hd div{flex:1;min-width:0}.hd b{display:block;font-size:20px;font-weight:800;color:#1F1A17;line-height:1.25}.hd small{display:block;font-size:13.5px;color:#6B5E55;margin-top:2px}
.x{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid #E9DFD6;background:#fff;font-size:22px;color:#1F1A17;cursor:pointer;display:flex;align-items:center;justify-content:center}
.cd{background:#fff;border:1px solid #F1E4DA;border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px}
.k{font-size:14px;font-weight:800;color:#1F1A17}
.in{width:100%;height:50px;border-radius:14px;border:1px solid #E9DFD6;background:#fff;padding:0 14px;font-size:16px;font-weight:600;color:#1F1A17;outline:none}.in:focus,.ta:focus{border-color:#C4410C}
.ta{width:100%;min-height:76px;border-radius:14px;border:1px solid #E9DFD6;background:#fff;padding:12px 14px;font-size:16px;font-weight:500;color:#1F1A17;outline:none;resize:vertical;line-height:1.4}
.ch{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ch button{height:48px;border-radius:14px;border:1px solid #E9DFD6;background:#fff;font-size:15px;font-weight:700;color:#1F1A17;cursor:pointer}
.ch button.on{border:2px solid #C4410C;background:#FFF9F5;font-weight:800}
.av{font-size:13px;color:#6B5E55;line-height:1.4}
.ft{flex:none;padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 14px);background:#FFF9F5;border-top:1px solid #F1E4DA}
.ok{width:100%;height:56px;border-radius:16px;border:0;background:#C4410C;color:#fff;font-size:17px;font-weight:800;cursor:pointer}.ok:disabled{background:#E9DFD6;color:#8A7B70}
.msg{font-size:14px;font-weight:600;color:#B42318;text-align:center}
.sgl{display:flex;flex-direction:column;border:1px solid #E9DFD6;border-radius:14px;overflow:hidden;background:#fff}
.sgl button{display:flex;align-items:center;gap:10px;min-height:56px;padding:8px 12px;border:0;border-top:1px solid #F1E4DA;background:#fff;text-align:left;cursor:pointer;color:#1F1A17}.sgl button:first-child{border-top:0}
.sgl i,.elg i{flex:none;width:36px;height:36px;border-radius:50%;background:#FFF4EC;color:#C4410C;font-style:normal;font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center}
.sgl span,.elg span{flex:1;min-width:0}.sgl b,.elg b{display:block;font-size:15px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sgl small,.elg small{display:block;font-size:12.5px;color:#6B5E55;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sgl em{font-style:normal;font-size:11px;font-weight:800;color:#C4410C;background:#FFF4EC;border-radius:999px;padding:2px 7px;margin-left:4px}
.elg{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid #E9DFD6;border-radius:14px;background:#fff}
.elg button{flex:none;height:36px;padding:0 12px;border-radius:10px;border:1px solid #E9DFD6;background:#fff;color:#1F1A17;font-size:13.5px;font-weight:700;cursor:pointer}
.it{border:1px solid #E9DFD6;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:4px}.it.pas{border-color:#F3C9B5;background:#FFF6F0}
.ih{display:flex;align-items:center;gap:8px;justify-content:space-between}.ih b{font-size:15.5px;font-weight:800;color:#1F1A17}.ih em{font-style:normal;font-size:12px;font-weight:800;color:#B42318}
.ic{font-size:14px;font-weight:700;color:#1F1A17}.id{font-size:14px;color:#4A3F38;line-height:1.4;white-space:pre-wrap}
.ib{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap}.bt{flex:1;min-width:88px;height:40px;border-radius:12px;border:1px solid #E9DFD6;background:#fff;color:#1F1A17;font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;text-decoration:none}.bt.q{color:#B42318}
.hw{margin-top:4px;padding:12px 14px;border-radius:14px;background:#FFF6EF;border:1px solid #F3C9B5;font-size:14px;color:#1F1A17;line-height:1.4}.hb{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.hb button{flex:1;min-width:120px;height:44px;border-radius:12px;border:1px solid #E9DFD6;background:#fff;color:#1F1A17;font-size:14.5px;font-weight:800;cursor:pointer}.hb button:first-child{border-color:#C4410C;color:#C4410C}</style>
      <div class="fd" data-r="x"></div><div class="sh" role="dialog" aria-label="Agendar pedido"><div class="g"></div>
      <div class="hd"><div><b>Agendar pedido</b><small>Te avisamos al celular antes y a la hora exacta</small></div><button class="x" data-pd-no-a data-r="x" aria-label="Cerrar">×</button></div>
      <div class="bd">
      <div class="cd"><div class="k">Cliente</div>${st.cli||(st.tel&&st.nota)?`<div class="elg"><i>${E((st.nota||'?').charAt(0).toUpperCase())}</i><span><b>${E(st.nota||'Cliente')}</b><small>${E([st.tel,st.dir].filter(Boolean).join(' · ')||'Cliente registrado')}</small></span><button data-pd-no-a data-r="clx">Cambiar</button></div>`:`<input class="in" maxlength="80" placeholder="Nombre o celular del cliente" autocomplete="off" value="${E(st.nota)}" data-i="n"><div id="sgw">${sgHtml()}</div>`}</div>
      <div class="cd"><div class="k">¿Qué pedido es?</div><textarea class="ta" maxlength="500" placeholder="Ej. Recoger torta en Castilla y llevar a Miraflores" data-i="d">${E(st.det)}</textarea></div>
      <div class="cd"><div class="k">¿Cuándo?</div><div class="ch">${[['hoy','Hoy'],['man','Mañana'],['otro','Otro día']].map(([k,t])=>`<button data-pd-no-a data-r="dia:${k}" class="${st.dia===k?'on':''}">${t}</button>`).join('')}</div>
        ${st.dia==='otro'?`<input class="in" type="date" min="${fIso(hoyD)}" value="${E(st.fecha)}" data-i="f">`:''}
        <div class="k" style="margin-top:4px">Hora</div><input class="in" type="time" step="300" value="${E(st.hora)}" data-i="h"><div id="hav">${horaAv()}</div></div>
      <div class="cd"><div class="k">Avisarme antes</div><div class="ch">${AV.map(([n,t])=>`<button data-pd-no-a data-r="av:${n}" class="${st.av===n?'on':''}">${t}</button>`).join('')}</div><div class="av">Y otra vez a la hora exacta, aunque tengas la app cerrada.</div></div>
      ${st.msg?`<div class="msg">${st.msg}</div>`:''}
      <div class="cd"><div class="k">Tus pedidos agendados${st.L&&st.L.length?' ('+st.L.length+')':''}</div>${lista}</div>
      </div>
      <div class="ft"><button class="ok" data-pd-no-a data-r="ok"${ok&&!st.busy?'':' disabled'}>${st.busy?'Guardando…':E(okTx())}</button></div></div>`;
    }
    const refrescaOk=()=>{const b=r.querySelector('.ok');if(!b)return;const d=cuandoD();b.disabled=!(d&&(String(st.det).trim()||String(st.nota).trim()))||st.busy;b.textContent=okTx();const h=r.getElementById('hav');if(h)h.innerHTML=horaAv()};
    function cerrar(){host.remove()}
    r.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.i;if(!k)return;
      if(k==='n'){st.nota=e.target.value;st.abSg=true;const w=r.getElementById('sgw');if(w)w.innerHTML=sgHtml()}
      if(k==='d')st.det=e.target.value;if(k==='f')st.fecha=e.target.value;if(k==='h')st.hora=e.target.value;st.msg='';refrescaOk()});
    r.addEventListener('click',async e=>{const b=e.target.closest('[data-r]');if(!b)return;const a=b.dataset.r;
      if(a==='x'){cerrar();return}
      if(a.startsWith('cl:')){const c=sugeridos()[+a.slice(3)];if(c){st.nota=cliN(c);st.tel=dig(cliT(c)).replace(/^51(?=9\d{8}$)/,'');st.dir=c.direccion||'';st.cli=c.esNeg?null:c.id;st.abSg=false}pintar2();return}
      if(a==='clx'){st.nota='';st.tel='';st.dir='';st.cli=null;st.abSg=false;pintar2();return}
      if(a==='hpm'){const [hh,mm]=String(st.hora).split(':').map(Number);st.hora=p2(hh+12)+':'+p2(mm);st.msg='';pintar2();return}if(a==='hman'){st.dia='man';st.msg='';pintar2();return}if(a.startsWith('dia:')){st.dia=a.slice(4);st.msg='';pintar2();return}
      if(a.startsWith('av:')){st.av=+a.slice(3);pintar2();return}
      if(a.startsWith('h:')){const id=a.slice(2);await D().from('agenda_pedidos').update({hecho_en:new Date().toISOString()}).eq('id',id);st.L=(st.L||[]).filter(x=>x.id!==id);pintar2();return}
      if(a.startsWith('q:')){const id=a.slice(2);if(st.conf!==id){st.conf=id;pintar2();return}await D().from('agenda_pedidos').delete().eq('id',id);st.conf=null;st.L=(st.L||[]).filter(x=>x.id!==id);pintar2();return}
      if(a==='ok'){const d=cuandoD();if(!d||d.getTime()<=Date.now()){st.msg='Esa hora ya pasó. Elige una hora más tarde o cambia el día.';pintar2();return}
        st.busy=true;pintar2();
        const row={para:d.toISOString(),cliente:String(st.nota||'').trim()||null,telefono:String(st.tel||'').trim()||null,detalle:[String(st.det||'').trim(),st.dir?'Dirección: '+st.dir:''].filter(Boolean).join('\n')||null,aviso_min:st.av};
        const {error}=await D().from('agenda_pedidos').insert(row);st.busy=false;
        if(error){st.msg='No se pudo agendar: '+error.message;pintar2();return}
        try{(window.pdExito||window.pdAviso||alert)('Agendado para '+dTx(d).toLowerCase()+' a las '+hTx(d)+'. Te avisamos '+(st.av===60?'1 hora':st.av+' min')+' antes.')}catch(_){}
        st.nota='';st.tel='';st.dir='';st.cli=null;st.det='';st.dia='hoy';st.msg='';cargarL();return}
    });
    pintar2();(document.body||document.documentElement).appendChild(host);cargarL();
  }
  window.pdAbrirAgenda=abrirAgenda;
  /* tocar «Cotizar delivery» en el menú abre el cotizador directo */
  {const t=setInterval(()=>{try{if(!root||root.__pdCotz)return;root.__pdCotz=1;clearInterval(t);root.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-it="cotizar delivery"]');if(!b)return;e.stopPropagation();e.preventDefault();abrirCotizador()},true)}catch(_){}},500)}
  /* ===== Entregas empresariales: empresas con su enlace propio (pidemas.pe/empresa), precio fijo por zona y liquidación ===== */
  function abrirEmpresa(tok,nom){
    if(document.querySelector('pd-empresa'))return;
    const host=document.createElement('pd-empresa');
    host.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483646;display:block;background:#FFF9F5';
    const r=host.attachShadow({mode:'open'});
    r.innerHTML='<style>:host{all:initial}*{box-sizing:border-box}.v{position:absolute;inset:0;display:flex;flex-direction:column;background:#FFF9F5}.h{flex:0 0 auto;display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 10px;background:#FFFFFF;border-bottom:1px solid #F1E4DA}.x{flex:none;width:32px;height:44px;border-radius:0;border:0;background:transparent;display:flex;align-items:center;justify-content:flex-start;padding:0;cursor:pointer;color:#1F1A17}.x svg{width:26px;height:26px}.x svg{width:22px;height:22px}.t{display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;min-width:0}.t small{font-size:13px;font-weight:600;color:#6B5E55}.t b{font-size:20px;font-weight:800;color:#1F1A17;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.c{flex:1 1 auto;position:relative;min-height:0}iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#FFF9F5}</style><div class="v"><div class="h"><button class="x" type="button" aria-label="Volver"><svg viewBox="0 0 24 24" fill="none" stroke="#1F1A17" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button><div class="t"><small>Entregas empresariales</small><b></b></div></div><div class="c"><iframe title="Entregas empresariales" allow="geolocation; clipboard-read; clipboard-write; web-share"></iframe></div></div>';
    r.querySelector('.t b').textContent=nom||'Empresa';
    r.querySelector('iframe').src=location.origin+'/empresa/?pd=admin&k='+encodeURIComponent(tok)+'&v='+Date.now();
    const onPop=()=>{if(host.isConnected)cerrar0()};
    function cerrar0(){removeEventListener('popstate',onPop);host.remove();setTimeout(()=>{window.__pdPopPropio=false},0);try{recargar('empresas');key='';pintar()}catch(_){}}
    const cerrar=()=>{if(history.state&&history.state.pdEmpresa)history.back();else cerrar0()};
    window.__pdPopPropio=true;try{history.pushState({pdEmpresa:1},'')}catch(_){}
    addEventListener('popstate',onPop);r.querySelector('.x').onclick=cerrar;
    (document.body||document.documentElement).appendChild(host);
  }
  const EMP_MET=[['yape','Yape'],['transferencia','Transferencia'],['efectivo','Efectivo']];
  const empUrl=t=>'https://pidemas.pe/empresa/?k='+encodeURIComponent(t);
  /* Yapes recibidos: el celular de Pidemás reenvía cada notificación de Yape; si hay un solo pedido con ese monto y ese nombre queda cobrado solo */
  const YP_URL='https://escxesvzndmyfuteawey.supabase.co/rest/v1/rpc/yape_aviso',YP_KEY='sb_publishable_pCP210JJcN3NP3a6Y2c--w_c7C0PjaU';
  SEC['yapes recibidos']={g:'Pedidos',t:'Yapes recibidos',rf:1,
    load:async()=>{const [a,b]=await Promise.all([D().from('yape_recibidos').select('*').gte('recibido_en',new Date(Date.now()-7*864e5).toISOString()).order('recibido_en',{ascending:false}).limit(120),D().from('yape_lector_cfg').select('*').eq('id',1).maybeSingle()]);
      if(a.error)throw a.error;const L=a.data||[];const cand={};
      await Promise.all(L.filter(x=>x.estado==='nuevo').slice(0,15).map(async x=>{try{const r=await D().rpc('pd_yape_candidatos',{p_monto:x.monto});cand[x.id]=(r.data||[]).slice(0,4)}catch(_){cand[x.id]=[]}}));
      return {L,cand,cfg:b.data||null}},
    v(){const k='yapes recibidos',c=datos(k,this.load),f=SF[k];f.f=f.f||'pend';
      if(!c.data)return {body:cargando(c)};
      const {L,cand,cfg}=c.data;let h='';
      const hm=t=>{if(!t)return '';const m=Math.round((Date.now()-new Date(t).getTime())/60000);return m<1?'hace un momento':m<60?'hace '+m+' min':m<1440?'hace '+Math.round(m/60)+' h':'el '+fch(t)};
      const on=cfg&&cfg.activo;
      h+=`<div class="cd" style="gap:10px"><div class="row" style="justify-content:space-between;align-items:center;gap:10px"><div style="display:flex;flex-direction:column;gap:2px"><b style="font-size:16px">Lector del celular</b><span style="font-size:13.5px;color:#6B5E55">${!cfg?'Sin configurar':on?(cfg.ultimo_aviso?'Último aviso '+hm(cfg.ultimo_aviso):'Aún no llega ningún aviso'):'Pausado: los Yapes no se registran'}</span></div><button type="button" class="b" style="height:42px;padding:0 14px;flex:none;${on?'color:#15803D;border-color:#BFE3CB':''}" data-sa="act">${on?'Activo':'Pausado'}</button></div>
        <button type="button" class="b" style="height:44px" data-sa="guia">${f.guia?'Ocultar los pasos':'Cómo configurar el celular'}</button>`;
      if(f.guia&&cfg){const cuerpo='{"p_token":"'+cfg.token+'","p_texto":"[not_title] [notification]"}';
        const cp=(lab,val,key)=>`<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:700;color:#6B5E55">${lab}</span><div style="display:flex;gap:8px;align-items:center"><code style="flex:1;min-width:0;font-size:12.5px;background:#F6F1EC;border-radius:10px;padding:9px 10px;overflow-wrap:anywhere">${E(val)}</code><button type="button" class="b" style="height:40px;padding:0 12px;flex:none" data-sa="cp:${key}">Copiar</button></div></div>`;
        h+=`<div style="display:flex;flex-direction:column;gap:12px;font-size:14.5px;line-height:1.45">
          <div><b>1.</b> En el celular que tiene el Yape de Pidemás instala <b>MacroDroid</b> (Play Store, gratis).</div>
          <div><b>2.</b> Crea una macro. <b>Disparador:</b> Notificación recibida → aplicación <b>Yape</b> → cualquier contenido.</div>
          <div><b>3.</b> <b>Acción:</b> Conectividad → Solicitud HTTP → método <b>POST</b>. Copia y pega:</div>
          ${cp('Dirección (URL)',YP_URL,'url')}
          ${cp('Encabezado apikey',YP_KEY,'key')}
          <div style="font-size:13.5px;color:#6B5E55">Agrega también el encabezado <b>Content-Type</b> con el valor <b>application/json</b>.</div>
          ${cp('Cuerpo (contenido)',cuerpo,'body')}
          <div><b>4.</b> Dale a MacroDroid el permiso de <b>acceso a notificaciones</b> y quítale el <b>ahorro de batería</b>.</div>
          <div><b>5.</b> Pide un Yape de prueba: arriba debe decir «Último aviso hace un momento».</div>
          <div style="font-size:13px;color:#6B5E55">El cuerpo lleva una clave propia de Pidemás: no la compartas. Si se filtra, toca «Cambiar la clave» y vuelve a copiar el cuerpo.</div>
          <button type="button" class="b" style="height:42px" data-sa="token">Cambiar la clave</button></div>`}
      h+=`</div>`;
      const nP=L.filter(x=>x.estado==='nuevo').length;
      h+=`<div class="chips"><button type="button" class="${f.f==='pend'?'on':''}" data-sa="f:pend">Por asignar · ${nP}</button><button type="button" class="${f.f==='todos'?'on':''}" data-sa="f:todos">Todos · ${L.length}</button></div>`;
      const LL=f.f==='pend'?L.filter(x=>x.estado==='nuevo'):L;
      h+=LL.length?LL.map(x=>{const cs=cand[x.id]||[];
        const est=x.estado==='asignado'?`<button type="button" class="b" style="height:42px;color:#15803D;border-color:#BFE3CB" data-sa="ver:${E(x.pedido_id||'')}">${x.auto?'Cobrado solo':'Asignado'} · pedido ${E(ref(x.pedido_id||''))}</button>`
          :x.estado==='ignorado'?`<span style="font-size:13.5px;color:#6B5E55">No es de un pedido</span>`
          :(cs.length?`<span style="font-size:13px;font-weight:700;color:#6B5E55">Pedidos con ese monto</span>`+cs.map(p=>`<button type="button" class="b" style="height:auto;min-height:46px;padding:8px 12px;justify-content:space-between;text-align:left;gap:10px" data-sa="asig:${x.id}:${E(p.id)}"><span style="display:flex;flex-direction:column;gap:1px;min-width:0"><b style="font-size:14.5px">Pedido ${E(ref(p.id))}</b><span style="font-size:13px;color:#6B5E55;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${E(String(p.nombres||'').split('|').filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(' · ')||'Sin nombre')}</span></span><span style="color:#C4410C;font-weight:800;flex:none">Es este</span></button>`).join('')
            :`<span style="font-size:13.5px;color:#6B5E55">No hay pedidos por cobrar con ese monto.</span>`)+`<button type="button" class="b" style="height:42px" data-sa="ign:${x.id}">No es de un pedido</button>`;
        return `<div class="cd" style="gap:8px"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px"><div style="display:flex;flex-direction:column;gap:2px;min-width:0"><b style="font-size:16px">${E(x.nombre||'Yape recibido')}</b><span style="font-size:13px;color:#6B5E55">${E(fch(x.recibido_en))} · ${E(hora(x.recibido_en))}${x.codigo?' · cód. '+E(x.codigo):''}</span></div><b style="font-size:20px;color:#15803D;flex:none">${M(Number(x.monto)||0)}</b></div>${est}</div>`}).join('')
        :vacio(f.f==='pend'?'No hay Yapes por asignar.':'Aún no llegan Yapes. Configura el celular con los pasos de arriba.');
      return {body:h}},
    async a(arg){const k='yapes recibidos',f=SF[k],c=datos(k,this.load);const p=arg.split(':'),op=p[0];
      if(op==='f'){f.f=p[1];return}
      if(op==='guia'){f.guia=!f.guia;return}
      if(op==='ver'){if(p[1])try{abrirPedido(p.slice(1).join(':'))}catch(_){}return}
      const cfg=c.data&&c.data.cfg;
      if(op==='cp'){const v=p[1]==='url'?YP_URL:p[1]==='key'?YP_KEY:'{"p_token":"'+(cfg&&cfg.token)+'","p_texto":"[not_title] [notification]"}';try{await navigator.clipboard.writeText(v);ok('Copiado')}catch(_){mal('No se pudo copiar. Mantén presionado el texto para copiarlo.')}return}
      if(op==='act'){const q=await D().from('yape_lector_cfg').update({activo:!(cfg&&cfg.activo)}).eq('id',1);if(q.error){mal('No se pudo guardar: '+q.error.message);return}recargar(k);return}
      if(op==='token'){if(!(await pregunta('¿Cambiar la clave?\nTendrás que volver a copiar el cuerpo en MacroDroid.')))return;const t=Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>b.toString(16).padStart(2,'0')).join('');const q=await D().from('yape_lector_cfg').update({token:t}).eq('id',1);if(q.error){mal('No se pudo guardar: '+q.error.message);return}ok('Clave cambiada. Copia el cuerpo otra vez.');recargar(k);return}
      if(op==='asig'||op==='ign'){const id=+p[1],ped=op==='asig'?p.slice(2).join(':'):null;
        if(ped&&!(await pregunta('¿Este Yape es del pedido '+ref(ped)+'?\nEl pedido queda cobrado por Yape.')))return;
        const r=await D().rpc('yape_asignar',{p_id:id,p_pedido:ped});if(r.error){mal('No se pudo guardar: '+r.error.message);return}
        ok(ped?(r.data==='ya_cobrado'?'Asignado. Ese pedido ya estaba cobrado.':'Pedido '+ref(ped)+' cobrado'):'Listo');recargar(k);try{window.loadOrders&&window.loadOrders().catch(()=>{})}catch(_){}return}
    }};
  SEC['cotizaciones']={g:'Servicios',t:'Cotizaciones',rf:1,
    load:async()=>{const r=await D().from('cotizaciones_delivery').select('id,creado_en,origen,estado,recojo_lat,recojo_lng,recojo_txt,entrega_lat,entrega_lng,entrega_txt,km,tarifa,pedido_id').not('entrega_lat','is',null).gte('creado_en',new Date(Date.now()-30*864e5).toISOString()).order('creado_en',{ascending:false}).limit(150);if(r.error)throw r.error;return r.data||[]},
    v(){const k='cotizaciones',c=datos(k,this.load),f=SF[k];f.f=f.f||'mias';
      const mia=x=>String(x.origen||'')==='admin';
      let h='';if(!c.data)return {body:h+cargando(c)};
      const L=c.data,nM=L.filter(mia).length,nW=L.length-nM;
      h+=`<div class="chips"><button type="button" class="${f.f==='mias'?'on':''}" data-sa="f:mias">Mías · ${nM}</button><button type="button" class="${f.f==='web'?'on':''}" data-sa="f:web">De la web · ${nW}</button></div>`;
      const LL=L.filter(x=>f.f==='mias'?mia(x):!mia(x));
      const org=x=>{const o=String(x.origen||'');return o==='admin'?'':o.startsWith('negocio:')?'Negocio '+o.slice(8):o==='enlace'?'Enlace compartido':'pidemas.pe'};
      const cor=t=>E(String(t||'Punto marcado en el mapa').split(',').slice(0,2).join(','));
      h+=LL.length?LL.map(x=>`<div class="cd" style="gap:8px"><div class="row" style="justify-content:space-between;align-items:flex-start"><span style="font-size:13px;color:#6B5E55">${E(fch(x.creado_en))}${org(x)?' · '+E(org(x)):''}${x.km!=null?' · '+Number(x.km).toFixed(1)+' km':''}</span><b style="font-size:18px">${x.tarifa!=null?M(Number(x.tarifa)):''}</b></div>
        <div style="display:flex;flex-direction:column;gap:4px;font-size:14.5px;line-height:1.35"><div><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#C4410C;margin-right:8px"></span>${cor(x.recojo_txt)}</div><div><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#1F1A17;margin-right:8px"></span>${cor(x.entrega_txt)}</div></div>
        ${x.pedido_id?`<button type="button" class="b" style="height:44px;color:#15803D;border-color:#BFE3CB" data-sa="ver:${E(x.pedido_id)}">Pedido creado · ${E(ref(x.pedido_id))}</button>`:`<button type="button" class="b o" style="height:48px" data-sa="crear:${E(x.id)}">Crear pedido con esta ruta</button>`}</div>`).join('')
        :vacio(f.f==='mias'?'Aún no hay cotizaciones tuyas. Las que hagas en «Cotizar delivery» aparecerán aquí.':'No hay cotizaciones de la web en los últimos 30 días.');
      return {body:h}},
    async a(arg){const k='cotizaciones',f=SF[k],c=datos(k,this.load);const i=arg.indexOf(':'),op=arg.slice(0,i),v=arg.slice(i+1);
      if(op==='f'){f.f=v;return}
      if(op==='ver'){try{abrirPedido(v)}catch(_){}return}
      if(op==='crear'){const x=(c.data||[]).find(y=>String(y.id)===v);if(!x)return;
        abrirWebSvc('recojo',{cot:{id:x.id,rlat:x.recojo_lat,rlng:x.recojo_lng,rtxt:x.recojo_txt,elat:x.entrega_lat,elng:x.entrega_lng,etxt:x.entrega_txt,tarifa:x.tarifa}});return}
    }};
  SEC['empresas']={g:'Servicios',t:'Entregas empresariales',rf:1,
    load:async()=>{const [a,z,l,so]=await Promise.all([D().from('empresas').select('*').order('nombre'),D().from('ajustes_pidemas').select('valor').eq('clave','zonas_empresa').maybeSingle(),D().from('empresa_liquidaciones').select('*').order('creado_en',{ascending:false}).limit(60),D().from('empresa_solicitudes').select('*').eq('estado','nueva').order('creado_en',{ascending:false}).limit(100)]);
      if(a.error)throw a.error;const A=a.data||[];
      const R=await Promise.all(A.map(e=>D().rpc('empresa_resumen',{p_empresa:e.id,p_hasta:null}).then(x=>x.data||{},()=>({}))));
      return {A,R,Z:(z.data&&z.data.valor)||[],Lq:l.data||[],So:(so&&so.data)||[]}},
    v(){const k='empresas',c=datos(k,this.load),f=SF[k];f.p=f.p||'lista';
      const nuevo=()=>({id:null,nombre:'',ruc:'',contacto:'',celular:'',precio_otro:'',precios:{centro:'5',piura:'6',castilla:'6',veintiseis:'6',catacaos:'10',agencia:'6'}});
      const nSo=c.data&&c.data.So?c.data.So.length:0;
      let h=`<div class="seg" style="grid-template-columns:1fr 1fr 1fr">${[['lista','Empresas'],['sol','Solicitudes'+(nSo?' ('+nSo+')':'')],['form',f.ed&&f.ed.id?'Editar':'Nueva']].map(x=>`<button type="button" class="${f.p===x[0]?'on':''}" data-sa="p:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      if(!c.data)return {body:h+cargando(c)};const {A,R,Z,Lq}=c.data,So=c.data.So||[];
      if(f.p==='sol'){
        h+=`<div class="cd"><b style="font-size:16px">Formulario de registro</b><span style="font-size:14px;color:#6B5E55;line-height:1.45">Envíalo a la empresa: llena sus datos de factura y de entregas, y aquí te llega la solicitud.</span><div class="row"><button type="button" class="b" style="flex:1;height:46px;background:#15803D;border-color:#15803D;color:#FFFFFF" data-sa="regwa">Enviar por WhatsApp</button><button type="button" class="b" style="flex:1;height:46px" data-sa="regcp">Copiar enlace</button></div></div>`;
        const fl=(k2,v)=>v?`<div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px"><span style="font-size:13.5px;color:#6B5E55;flex:none">${k2}</span><b style="font-size:14px;text-align:right;overflow-wrap:anywhere">${E(v)}</b></div>`:'';
        h+=So.length?So.map(x=>`<div class="cd" style="gap:6px"><div class="row" style="justify-content:space-between;align-items:flex-start"><span style="min-width:0"><b style="font-size:17px;overflow-wrap:anywhere">${E(x.nombre_comercial||x.razon_social)}</b><br><span style="font-size:13px;color:#6B5E55">${E(fch(x.creado_en))}</span></span></div>
          ${fl('RUC',x.ruc)}${fl('Razón social',x.razon_social)}${fl('Dirección fiscal',x.direccion_fiscal)}${fl('Correo',x.correo)}${fl('Contacto',[x.contacto,x.celular].filter(Boolean).join(' · '))}${fl('Entregas',x.volumen)}${fl('Destinos',(x.destinos||[]).join(', '))}${fl('Contra entrega',x.contraentrega==null?'':x.contraentrega?'Sí':'No')}${fl('Vende',x.rubro)}${fl('Recojo',[x.dir_recojo,x.rec_ref,x.horario].filter(Boolean).join(' · '))}${x.rec_lat!=null?`<div class="row" style="justify-content:space-between"><span style="font-size:13.5px;color:#6B5E55">Ubicación</span><a href="https://www.google.com/maps?q=${E(x.rec_lat)},${E(x.rec_lng)}" target="_blank" rel="noopener" style="font-size:14px;font-weight:700;color:#9A330A">Ver en el mapa</a></div>`:''}${fl('Liquidación',[x.liquidacion,x.frecuencia].filter(Boolean).join(' · '))}${fl('Comentarios',x.comentarios)}
          <div class="row" style="margin-top:6px"><button type="button" class="b" style="flex:1;height:46px" data-sa="sd:${E(x.id)}">Descartar</button><button type="button" class="b o" style="flex:1.6;height:46px" data-sa="sc:${E(x.id)}">Crear empresa</button></div></div>`).join('')
          :vacio('No hay solicitudes nuevas.');
        return {body:h}}
      if(f.p==='form'){if(!f.ed)f.ed=nuevo();const e=f.ed;
        const inp=(lab,kk,ph,mode)=>`<div class="fld"><label>${lab}</label><input data-in="em:${kk}" value="${E(e[kk]||'')}" placeholder="${ph||''}"${mode?` inputmode="${mode}"`:''} autocomplete="off"></div>`;
        h+=`<div class="cd">${inp('Nombre de la empresa','nombre','Ej. Boutique Lúa')}${inp('Persona de contacto','contacto','Quien envía las entregas')}${inp('Celular de contacto','celular','9 dígitos','tel')}</div><div class="cd"><b style="font-size:16px">Factura</b>${inp('RUC','ruc','11 dígitos','numeric')}${inp('Razón social','razon_social','Como figura en SUNAT')}${inp('Dirección fiscal','direccion_fiscal','')}${inp('Correo para facturas','correo','','email')}</div>`;
        h+=`<div class="cd"><b style="font-size:16px">Precio por zona</b><span style="font-size:14px;color:#6B5E55">Cada entrega se cobra según la zona donde se entrega. Déjalo vacío si esa zona no aplica.</span>`+
          Z.concat([{id:'agencia',nombre:'Dejar en agencia'}]).map(z=>`<div class="row" style="align-items:center"><span style="flex:1 1 0%;font-size:15px;font-weight:700">${E(z.nombre)}</span><div class="fld" style="flex:0 0 120px"><input data-in="em:z:${E(z.id)}" value="${E(e.precios[z.id]==null?'':e.precios[z.id])}" placeholder="S/" inputmode="decimal"></div></div>`).join('')+
          `<div class="row" style="align-items:center"><span style="flex:1 1 0%;font-size:15px;font-weight:700">Fuera de zona<br><small style="font-weight:500;color:#6B5E55">Vacío = lo confirmas tú</small></span><div class="fld" style="flex:0 0 120px"><input data-in="em:precio_otro" value="${E(e.precio_otro==null?'':e.precio_otro)}" placeholder="S/" inputmode="decimal"></div></div></div>`;
        h+=`<div style="font-size:14px;color:#6B5E55;line-height:1.45;padding:0 4px">El punto de recojo lo marca la empresa en su enlace la primera vez y queda guardado.</div>`;
        if(e.id)h+=`<div class="cd"><b style="font-size:16px">Enlace de la empresa</b><span style="font-size:14px;color:#6B5E55;line-height:1.45">Solo quien tiene el enlace puede enviar entregas. Si se compartió con alguien que no debía, cámbialo: el anterior deja de funcionar.</span><button type="button" class="b" style="height:46px" data-sa="tok:${E(e.id)}">Cambiar enlace</button><button type="button" class="b" style="height:46px;color:#B42318;border-color:#F4C7C3" data-sa="off:${E(e.id)}">Desactivar empresa y su enlace</button></div>`;
        return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">${e.id?'Guardar cambios':'Crear empresa'}</button>`}}
      const act=A.filter(x=>x.activo!==false);
      h+=act.length?act.map(e=>{const s=R[A.indexOf(e)]||{},n=+s.entregas||0,neto=+s.neto||0,ab=f.lq===e.id,ul=Lq.find(x=>x.empresa_id===e.id);
        let liq='';
        if(n){liq=`<div style="border-top:1px solid #F1E4DA;padding-top:10px;display:flex;flex-direction:column;gap:6px"><div class="lbl" style="margin:0">Por liquidar · ${n} entrega${n===1?'':'s'}</div>
          <div class="row" style="justify-content:space-between"><span style="font-size:14px;color:#6B5E55">Delivery (te debe)</span><b>S/ ${r2(s.servicio).toFixed(2)}</b></div>
          ${+s.agencia>0?`<div class="row" style="justify-content:space-between"><span style="font-size:14px;color:#6B5E55">Envíos de agencia pagados (te debe)</span><b>S/ ${r2(s.agencia).toFixed(2)}</b></div>`:''}<div class="row" style="justify-content:space-between"><span style="font-size:14px;color:#6B5E55">Cobrado contra entrega (le debes)</span><b>S/ ${r2(s.contraentrega).toFixed(2)}</b></div>
          <div class="row" style="justify-content:space-between;padding-top:6px;border-top:1px dashed #F1E4DA"><b style="font-size:15px">${neto>0?'Le pagas a la empresa':neto<0?'La empresa te paga':'Sin saldo'}</b><b style="font-size:18px;color:${neto>0?'#B42318':'#15803D'}">S/ ${Math.abs(r2(neto)).toFixed(2)}</b></div>`;
          if(ab)liq+=`<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${EMP_MET.map(([m,t])=>`<button type="button" class="b" style="height:44px;padding:0 6px;${f.lqm===m?'border:2px solid #C4410C;background:#FFF9F5;':''}" data-sa="lqm:${m}">${t}</button>`).join('')}</div>
            <div class="fld"><input data-in="em:lqref" value="${E(f.lqref||'')}" placeholder="N.° de operación (opcional)" autocomplete="off"></div>
            <div class="row"><button type="button" class="b" style="flex:1;height:48px" data-sa="lq:">Cancelar</button><button type="button" class="b o" style="flex:1.6;height:48px" data-sa="lqok:${E(e.id)}">Marcar liquidado</button></div>`;
          else liq+=`<button type="button" class="b" style="height:46px" data-sa="lq:${E(e.id)}">Liquidar</button>`;
          liq+='</div>'}
        else liq=`<div style="font-size:14px;color:#6B5E55;border-top:1px solid #F1E4DA;padding-top:10px">Nada por liquidar.</div>`;
        if(ul)liq+=`<div class="row" style="align-items:center"><span style="flex:1 1 0%;font-size:13px;color:#6B5E55">Última liquidación: ${E(fch(ul.creado_en))} · ${ul.entregas} entregas · ${ul.neto>0?'pagaste':ul.neto<0?'cobraste':'saldo'} S/ ${Math.abs(r2(ul.neto)).toFixed(2)}</span><button type="button" class="b" style="height:36px;padding:0 10px;font-size:13px" data-sa="lqx:${E(ul.id)}">Deshacer</button></div>`;
        return `<div class="cd"><div class="row" style="justify-content:space-between;align-items:flex-start"><span style="min-width:0"><b style="font-size:17px;overflow-wrap:anywhere">${E(e.nombre)}</b><br><span style="font-size:14px;color:#6B5E55">${E([e.contacto,e.celular].filter(Boolean).join(' · ')||'Sin contacto')}${e.rec_lat==null?' · <b style="color:#B42318">sin punto de recojo</b>':''}</span></span><button type="button" class="b" style="flex:none;height:38px;padding:0 12px" data-sa="ed:${E(e.id)}">Editar</button></div>
          <div class="row"><button type="button" class="b o" style="flex:1;height:48px" data-sa="cargar:${E(e.id)}">Cargar entregas</button><button type="button" class="b" style="flex:1;height:48px;background:#15803D;border-color:#15803D;color:#FFFFFF" data-sa="wa:${E(e.id)}">Enviar enlace</button></div>${liq}</div>`}).join('')
        :vacio('Todavía no hay empresas. Registra la primera en «Nueva empresa».');
      return {body:h}},
    async a(arg){const k='empresas',f=SF[k],c=datos(k,this.load),A=(c.data&&c.data.A)||[];const i=arg.indexOf(':'),op=i<0?arg:arg.slice(0,i),v=i<0?'':arg.slice(i+1);
      const emp=id=>A.find(x=>String(x.id)===String(id));
      if(op==='p'){f.p=v;if(v==='form'&&!(f.ed&&f.ed.id))f.ed=null;if(v==='lista')f.ed=null;return}
      if(op==='ed'){const e=emp(v);if(!e)return;f.ed={id:e.id,nombre:e.nombre||'',ruc:e.ruc||'',razon_social:e.razon_social||'',direccion_fiscal:e.direccion_fiscal||'',correo:e.correo||'',contacto:e.contacto||'',celular:e.celular||'',precio_otro:e.precio_otro==null?'':String(e.precio_otro),precios:Object.assign({},e.precios||{})};f.p='form';return}
      if(op==='guardar'){const e=f.ed;if(!e)return;const nom=String(e.nombre||'').trim();if(nom.length<2){mal('Escribe el nombre de la empresa.');return}
        const cel=dig(e.celular).replace(/^51(?=9\d{8}$)/,'');if(cel&&!/^9\d{8}$/.test(cel)){mal('Revisa el celular de contacto.');return}
        const ruc=dig(e.ruc);if(ruc&&!/^(10|15|17|20)\d{9}$/.test(ruc)){mal('Revisa el RUC (11 dígitos).');return}
        const pr={};for(const [kk,vv] of Object.entries(e.precios||{})){const n=Number(String(vv).replace(',','.'));if(String(vv).trim()!==''&&n>=0&&n<=200)pr[kk]=r2(n)}
        const po=String(e.precio_otro).trim()===''?null:r2(Number(String(e.precio_otro).replace(',','.')));if(po!=null&&!(po>=0&&po<=200)){mal('Revisa el precio fuera de zona.');return}
        const cor=String(e.correo||'').trim().toLowerCase();if(cor&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cor)){mal('Revisa el correo.');return}
        const row={nombre:nom,ruc:ruc||null,razon_social:String(e.razon_social||'').trim()||null,direccion_fiscal:String(e.direccion_fiscal||'').trim()||null,correo:cor||null,contacto:String(e.contacto||'').trim()||null,celular:cel||null,precios:pr,precio_otro:po};
        const r=e.id?await D().from('empresas').update(row).eq('id',e.id):await D().from('empresas').insert(row);if(r.error){mal('No se pudo guardar: '+r.error.message);return}
        ok(e.id?'Cambios guardados':'Empresa creada. Envíale su enlace.');f.ed=null;f.p='lista';recargar(k);return}
      if(op==='off'){const e=emp(v);if(!e)return;if(!await conf('Desactivar '+e.nombre+'\nSu enlace dejará de funcionar. Sus entregas y liquidaciones se conservan.'))return;
        const r=await D().from('empresas').update({activo:false}).eq('id',e.id);if(r.error){mal('No se pudo desactivar: '+r.error.message);return}f.ed=null;f.p='lista';recargar(k);return}
      if(op==='cargar'){const e=emp(v);if(e)abrirEmpresa(e.token,e.nombre);return}
      if(op==='regwa'){const msg='*pidemas.pe*\n¡Hola! Para activar tus *entregas empresariales*, llena este formulario con los datos de tu empresa (toma 2 minutos):\nhttps://pidemas.pe/empresas/\n\nCon esos datos te enviamos tu enlace propio para cargar tus entregas.';window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank','noopener');return}
      if(op==='regcp'){try{await navigator.clipboard.writeText('https://pidemas.pe/empresas/');ok('Enlace copiado')}catch(_){mal('No se pudo copiar: https://pidemas.pe/empresas/')}return}
      if(op==='sd'){if(!await conf('Descartar esta solicitud'))return;const r=await D().from('empresa_solicitudes').update({estado:'descartada'}).eq('id',v);if(r.error){mal('No se pudo descartar: '+r.error.message);return}recargar(k);return}
      if(op==='sc'){const x=((c.data&&c.data.So)||[]).find(y=>String(y.id)===String(v));if(!x)return;
        const notas=[x.volumen&&('Entregas: '+x.volumen),x.destinos&&x.destinos.length&&('Destinos: '+x.destinos.join(', ')),x.contraentrega!=null&&('Contra entrega: '+(x.contraentrega?'sí':'no')),x.rubro&&('Vende: '+x.rubro),x.dir_recojo&&('Recojo: '+x.dir_recojo),x.horario&&('Horario: '+x.horario),(x.liquidacion||x.frecuencia)&&('Liquidación: '+[x.liquidacion,x.frecuencia].filter(Boolean).join(' · ')),x.comentarios].filter(Boolean).join(' | ')||null;
        const r=await D().from('empresas').insert({nombre:x.nombre_comercial||x.razon_social,ruc:x.ruc,razon_social:x.razon_social,direccion_fiscal:x.direccion_fiscal,correo:x.correo,contacto:x.contacto,celular:x.celular,notas,rec_lat:x.rec_lat,rec_lng:x.rec_lng,rec_direccion:x.dir_recojo||null,rec_referencia:x.rec_ref||null}).select('id').single();
        if(r.error){mal('No se pudo crear: '+r.error.message);return}
        await D().from('empresa_solicitudes').update({estado:'creada',empresa_id:r.data.id}).eq('id',x.id);
        ok('Empresa creada. Revisa sus precios y envíale su enlace.');f.p='lista';recargar(k);return}
      if(op==='tok'){const e=emp(v);if(!e)return;if(!await conf('Cambiar el enlace de '+e.nombre+'\nEl enlace actual dejará de funcionar. Luego envíale el nuevo.'))return;
        const a2=new Uint8Array(9);crypto.getRandomValues(a2);const t=[...a2].map(b=>b.toString(16).padStart(2,'0')).join('');
        const r=await D().from('empresas').update({token:t}).eq('id',e.id);if(r.error){mal('No se pudo cambiar: '+r.error.message);return}ok('Enlace nuevo listo. Envíaselo con «Enviar enlace».');f.ed=null;f.p='lista';recargar(k);return}
      if(op==='wa'){const e=emp(v);if(!e)return;const t=telW(e.celular);
        const msg='*pidemas.pe*\n¡Hola'+(e.contacto?', '+e.contacto:'')+'!\nEste es el enlace para enviar las entregas de *'+e.nombre+'*:\n'+empUrl(e.token)+'\n\n*Cómo usarlo*\n1. Marca tu punto de recojo (solo la primera vez).\n2. Agrega cada entrega: a una dirección o a una agencia, o pega tu lista.\n3. Toca Enviar. Ahí mismo ves cómo van tus entregas.\n\n*Guía paso a paso*\nhttps://pidemas.pe/guia-empresas/';
        window.open((t?'https://wa.me/'+t:'https://wa.me/')+'?text='+encodeURIComponent(msg),'_blank','noopener');return}
      if(op==='lq'){f.lq=v||null;f.lqm=f.lqm||'yape';f.lqref='';return}
      if(op==='lqm'){f.lqm=v;return}
      if(op==='lqok'){const e=emp(v);if(!e)return;const hoy=new Date().toLocaleDateString('en-CA',{timeZone:'America/Lima'});
        const r=await D().rpc('empresa_liquidar',{p_empresa:e.id,p_hasta:hoy,p_metodo:f.lqm||'yape',p_ref:f.lqref||''});if(r.error){mal('No se pudo liquidar: '+r.error.message);return}
        ok('Liquidación registrada');f.lq=null;f.lqref='';recargar(k);return}
      if(op==='lqx'){if(!await conf('Deshacer la última liquidación\nSus entregas vuelven a quedar por liquidar.'))return;
        const r=await D().rpc('empresa_liq_deshacer',{p_liq:v});if(r.error){mal('No se pudo deshacer: '+r.error.message);return}recargar(k);return}
    }};
  /* ===== Cotizaciones hechas (admin y web): de una cotización se crea el pedido con las ubicaciones ya puestas ===== */
  SEC['cotizar delivery']={g:'Servicios',t:'Cotizar delivery',
    v(){
      return {body:U.note('Marca el punto de recojo y el de entrega: sale la tarifa con la distancia y el detalle, igual que en pidemas.pe/tarifario.')+`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="abrir">Abrir el cotizador</button>`}},
    async a(x){if(x==='abrir')abrirCotizador()}};
  SEC['agencias']={g:'Servicios',t:'Agencias',rf:1,
    load:async()=>{const [a,d,u,S0]=await Promise.all([D().from('agencias').select('id,nombre,activo').order('nombre'),D().from('agencia_destinos').select('id,agencia_id,destino_final,activo').order('destino_final'),agUbis(),D().from('agencia_sedes').select('*').eq('activo',true).order('provincia').order('nombre')]);if(a.error)throw a.error;
      return {A:(a.data||[]).filter(x=>x.activo!==false),Ds:(d.data||[]).filter(x=>x.activo!==false),U:u,S:(S0&&S0.data)||[]}},
    v(){const k='agencias',c=datos(k,this.load),f=SF[k];f.p=f.p||'lista';f.nd=f.nd||{};if(!f.nuevo)f.nuevo={nombre:'',ds:['']};
      let h=`<div class="seg" style="grid-template-columns:1fr 1fr">${[['lista','Tus agencias'],['nueva','Nueva agencia']].map(x=>`<button type="button" class="${f.p===x[0]?'on':''}" data-sa="p:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      if(f.p==='nueva'){const n=f.nuevo,P=['Nombre de la agencia','Destinos que atiende','Ubicación en el mapa'],i=n.paso=Math.min(n.paso||0,2);
        h+=psoUI(P,i);
        if(i===0)h+=`<div class="cd"><span style="font-size:14px;color:#6B5E55">Por ejemplo Olva Courier o Shalom.</span><div class="fld"><label>Nombre de la agencia</label><input data-in="ag:n" value="${E(n.nombre)}" placeholder="Ej. Olva Courier o Shalom"></div></div>`;
        if(i===1)h+=`<div class="cd"><span style="font-size:14px;color:#6B5E55">Escribe cada ciudad a la que envía.</span>${n.ds.map((d,j)=>`<div class="row"><input style="flex:1 1 0%;min-width:0;height:52px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px" data-in="ag:d:${j}" value="${E(d)}" placeholder="${j?'Otro destino':'Ej. Lima'}">${n.ds.length>1?`<button type="button" class="ib" style="color:#B42318" data-sa="nx:${j}" aria-label="Quitar destino">${IC.trash}</button>`:''}</div>`).join('')}<button type="button" class="b" style="height:46px" data-sa="n+">${IC.plus}Agregar otro destino</button></div>`;
        if(i===2)h+=`<div class="cd"><span style="font-size:14px;color:#6B5E55">Opcional: marca la puerta de la agencia para que el motorizado llegue directo.</span><div class="pdmcSlot" data-k="agn" data-lat="${E((n.ubi&&n.ubi.lat)??'')}" data-lng="${E((n.ubi&&n.ubi.lng)??'')}" data-tit="${E('Ubicación de '+(n.nombre||'la agencia'))}" data-lin="${E((n.ubi&&n.ubi.direccion)||'')}"></div></div>`;
        if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
        const pie=i===0?`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="nsig">Siguiente</button>`:`<div class="row"><button type="button" class="b" style="flex:1;height:54px" data-sa="natr">Atrás</button><button type="button" class="b o" style="flex:1.7;height:54px;font-size:16px" data-sa="${i===2?'crear':'nsig'}">${i===2?'Guardar agencia':'Siguiente'}</button></div>`;
        return {body:h,foot:pie}}
      if(!c.data)return {body:h+cargando(c)};const {A,Ds,U}=c.data,S=c.data.S||[];f.vs=f.vs||{};
      h+=A.length?A.map(a=>{const ds=Ds.filter(d=>String(d.agencia_id)===String(a.id)),u=U[agClave(a.nombre)];
        return `<div class="cd" style="border-left:5px solid ${u?'#15803D':'#B42318'}"><div class="row" style="justify-content:space-between;align-items:flex-start"><b style="font-size:17px;overflow-wrap:anywhere">${E(a.nombre)}</b><span style="display:flex;gap:6px;flex:0 0 auto"><button type="button" class="b" style="height:38px;padding:0 12px" data-sa="ed:${E(a.id)}">Editar</button><button type="button" class="b" style="height:38px;padding:0 12px;color:#B42318;border-color:#F4C7C3" data-sa="del:${E(a.id)}">Eliminar</button></span></div>
          <div class="lbl" style="margin:2px 0 0">Destinos</div><div style="display:flex;flex-wrap:wrap;gap:8px">${ds.length?ds.map(d=>`<span style="display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 6px 0 12px;border-radius:999px;background:#FFF4EC;border:1px solid #F1E4DA;font-size:14px;font-weight:600">${E(d.destino_final)}<button type="button" aria-label="Quitar ${E(d.destino_final)}" data-sa="dd:${E(d.id)}" style="width:26px;height:26px;border-radius:50%;border:0;background:#FFFFFF;color:#B42318;font-size:16px;line-height:1;cursor:pointer">×</button></span>`).join(''):'<span style="font-size:14px;color:#6B5E55">Sin destinos.</span>'}</div>
          <div class="row"><input style="flex:1 1 0%;min-width:0;height:48px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px" placeholder="Nuevo destino" data-in="ag:nd:${E(a.id)}" value="${E(f.nd[a.id]||'')}"><button type="button" class="b" style="flex:0 0 auto;height:48px;padding:0 14px" data-sa="da:${E(a.id)}">Agregar</button></div>
          <div class="row" style="align-items:center"><span style="flex:1 1 0%;font-size:14px;color:${u?'#0F5E2E':'#B42318'};font-weight:700">${u?'✓ '+E(u.direccion||'Ubicación marcada'):'Sin ubicación: el motorizado no la verá en el mapa.'}</span><button type="button" class="b" style="height:40px;padding:0 12px" data-sa="ub:${E(a.id)}">${u?'Cambiar ubicación':'Marcar en el mapa'}</button></div>${this.sedes(a,S.filter(x=>String(x.agencia_id)===String(a.id)),f)}</div>`}).join(''):vacio('Todavía no hay agencias. Registra la primera en «Nueva agencia».');
      return {body:h}},
    sedes(a,L,f){const ab=!!f.vs[a.id];
      let h=`<div class="row" style="align-items:center;border-top:1px solid #F1E4DA;padding-top:10px"><span style="flex:1 1 0%"><b style="font-size:15px">Sedes en la región Piura</b><br><span style="font-size:14px;color:#6B5E55">${L.length?L.length+' sede'+(L.length===1?'':'s')+' · '+[...new Set(L.map(x=>x.provincia).filter(Boolean))].join(', '):'Sin sedes registradas'}</span>${(()=>{const sn=L.filter(x=>x.latitud==null||x.longitud==null).length;return L.length?`<br><span style="font-size:13px;font-weight:700;color:${sn?'#B42318':'#0F5E2E'}">${sn?sn+' sin ubicación':'✓ Todas con ubicación'}</span>`:''})()}</span><button type="button" class="b" style="height:40px;padding:0 12px" data-sa="vs:${E(a.id)}">${ab?'Ocultar':'Ver sedes'}</button></div>`;
      if(!ab)return h;
      const P=[...new Set(L.map(x=>x.provincia||'Otras'))];
      h+=P.map(p=>`<div class="lbl" style="margin:4px 0 0">${E(p)}</div>`+L.filter(x=>(x.provincia||'Otras')===p).map(x=>{const ub=x.latitud!=null&&x.longitud!=null;
        return `<div style="display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:#FFF9F5;border:1px solid #F1E4DA;border-left:5px solid ${ub?'#15803D':'#B42318'}"><span style="flex:1 1 0%;min-width:0"><b style="font-size:15px;overflow-wrap:anywhere">${E(x.nombre)}</b><br><span style="font-size:14px;color:#6B5E55">${E([x.distrito,x.direccion].filter(Boolean).join(' · ')||'Sin dirección')}${x.referencia?' · '+E(x.referencia):''}</span>${ub?'<br><span style="font-size:13px;font-weight:700;color:#0F5E2E">✓ Ubicación marcada</span>':'<br><span style="font-size:13px;font-weight:700;color:#B42318">Sin ubicación</span>'}</span>
          <button type="button" class="ib" style="width:38px;height:38px;flex:0 0 38px" data-sa="sub:${E(x.id)}" aria-label="${ub?'Cambiar ubicación':'Marcar en el mapa'}">${IC.pin}</button><button type="button" class="ib" style="width:38px;height:38px;flex:0 0 38px;color:#B42318" data-sa="sdel:${E(x.id)}" aria-label="Quitar sede">${IC.trash}</button></div>`}).join('')).join('');
      return h+`<button type="button" class="b" style="height:46px" data-sa="sadd:${E(a.id)}">${IC.plus}Agregar sede</button>`},
    async a(x){const k='agencias',f=SF[k],c=C2['s:'+k],[op,arg]=[x.split(':')[0],x.split(':').slice(1).join(':')];f.msg='';
      if(op==='p'){f.p=arg;return}
      if(op==='n+'){f.nuevo.ds.push('');return}
      if(op==='natr'){f.nuevo.paso=Math.max(0,(f.nuevo.paso||0)-1);return}
      if(op==='nsig'){const n=f.nuevo;if((n.paso||0)===0){if(!n.nombre.trim()){f.msg='Escribe el nombre de la agencia.';return}const A0=(c&&c.data&&c.data.A)||[];if(A0.some(a=>agClave(a.nombre)===agClave(n.nombre))){f.msg='Esa agencia ya está registrada.';return}}
        if(n.paso===1&&!n.ds.some(d=>d.trim())){f.msg='Agrega al menos un destino.';return}n.paso=(n.paso||0)+1;return}
      if(op==='nub'){const el2=window.pdMapa&&pdMapa.elegir;if(!el2)return;const n=f.nuevo;const r=await el2({titulo:'Ubicación de '+(n.nombre||'la agencia'),centro:n.ubi?{lat:n.ubi.lat,lng:n.ubi.lng}:null});if(!r)return;n.ubi={lat:r.lat,lng:r.lng,direccion:[r.linea,r.sub].filter(Boolean).join(', '),linea:r.linea,sub:r.sub};return}
      if(op==='nx'){f.nuevo.ds.splice(+arg,1);return}
      if(op==='vs'){f.vs=f.vs||{};f.vs[arg]=!f.vs[arg];return}
      if(op==='sub'||op==='sdel'){const S=(c&&c.data&&c.data.S)||[],s2=S.find(y=>String(y.id)===String(arg));if(!s2)return;
        if(op==='sdel'){if(!(await conf(`¿Quitar la sede «${s2.nombre}»?`)))return;const q=await D().from('agencia_sedes').update({activo:false}).eq('id',s2.id).select('id').maybeSingle();if(q.error||!q.data){mal('No se pudo quitar'+(q.error?': '+q.error.message:'.'));return}c.data.S=S.filter(y=>y!==s2);return}
        const el2=window.pdMapa&&pdMapa.elegir;if(!el2){mal('El mapa no está disponible.');return}
        const r=await el2({titulo:'Ubicación de la sede '+s2.nombre,centro:s2.latitud!=null?{lat:s2.latitud,lng:s2.longitud}:null});if(!r)return;
        const dir=r.direccion||[r.linea,r.sub].filter(Boolean).join(', ');
        const q=await D().from('agencia_sedes').update({latitud:r.lat,longitud:r.lng,direccion:s2.direccion||dir||null}).eq('id',s2.id).select('id').maybeSingle();if(q.error||!q.data){mal('No se guardó la ubicación'+(q.error?': '+q.error.message:'. Revisa tu conexión o tus permisos.'));return}
        s2.latitud=r.lat;s2.longitud=r.lng;if(!s2.direccion)s2.direccion=dir;
        {const cx=C2['s:'+k];((cx&&cx.data&&cx.data.S)||[]).forEach(y=>{if(String(y.id)===String(s2.id)){y.latitud=r.lat;y.longitud=r.lng}})}recargar(k);ok('Ubicación guardada');return}
      if(op==='sadd'){const n=await pedirL('Nombre de la sede (ej. Sullana, Av. Grau):','');if(n==null||!String(n).trim())return;
        const pr=await pedirL('Provincia (ej. Piura, Sullana, Talara):','');const di=await pedirL('Distrito y dirección (ej. Castilla · Av. Tacna 509):','');
        const p2=String(di||'').split('·').map(t=>t.trim());const fila={agencia_id:arg,nombre:String(n).trim(),provincia:String(pr||'').trim()||null,distrito:p2.length>1?p2[0]||null:null,direccion:(p2.length>1?p2.slice(1).join(' · '):p2[0])||null};
        const q=await D().from('agencia_sedes').insert(fila).select('*').single();if(q.error){mal(/duplicate|unique/i.test(q.error.message)?'Esa sede ya está registrada.':'No se pudo agregar: '+q.error.message);return}
        c.data.S=[...(c.data.S||[]),q.data];f.vs=f.vs||{};f.vs[arg]=true;ok('Sede agregada');return}
      const A=(c&&c.data&&c.data.A)||[],ag=A.find(a=>String(a.id)===String(arg));
      if(op==='crear'){const nombre=f.nuevo.nombre.trim(),ds=[...new Set(f.nuevo.ds.map(d=>d.trim()).filter(Boolean))];
        if(!nombre){f.msg='Escribe el nombre de la agencia.';return}if(!ds.length){f.msg='Agrega al menos un destino.';return}
        if(A.some(a=>agClave(a.nombre)===agClave(nombre))){f.msg='Esa agencia ya está registrada.';return}
        let r;{const t=await D().from('agencias').select('id,nombre,activo');const vieja=((t&&t.data)||[]).find(x=>agClave(x.nombre)===agClave(nombre));
          /* si estaba eliminada, se vuelve a activar en vez de crear otra con el mismo nombre */
          r=vieja?await D().from('agencias').update({activo:true}).eq('id',vieja.id).select('id').single():await D().from('agencias').insert({nombre,activo:true}).select('id').single()}
         if(r.error){f.msg='No se pudo registrar: '+r.error.message;return}
        const r2=await D().from('agencia_destinos').insert(ds.map(d=>({agencia_id:r.data.id,destino_final:d,activo:true})));if(r2.error)mal('La agencia se guardó, pero no los destinos: '+r2.error.message);
        if(f.nuevo.ubi)try{await agGuardarUbi(nombre,r.data.id,f.nuevo.ubi)}catch(e){mal('La agencia se guardó, pero no su ubicación: '+(e.message||e))}
        ok('Agencia registrada');f.nuevo=null;f.p='lista';PE.ags=null;PE.dsts=null;recargar(k);return}
      if(op==='ed'&&ag){const n=await pedirL('Nuevo nombre de la agencia:',ag.nombre||'');if(n==null)return;const nn=String(n).trim();if(!nn){mal('El nombre no puede quedar vacío.');return}
         if(A.some(a=>a!==ag&&agClave(a.nombre)===agClave(nn))){mal('Ya hay una agencia llamada «'+nn+'».');return}
        const q=await D().from('agencias').update({nombre:nn}).eq('id',ag.id);if(q.error){mal('No se pudo editar: '+q.error.message);return}
        const u=c.data.U[agClave(ag.nombre)];if(u&&agClave(nn)!==agClave(ag.nombre))try{await agGuardarUbi(nn,ag.id,u,agClave(ag.nombre))}catch(_){}
        ok('Agencia actualizada');PE.ags=null;recargar(k);return}
      if(op==='del'&&ag){const n=c.data.Ds.filter(d=>String(d.agencia_id)===String(ag.id)).length;if(!(await conf(n?`«${ag.nombre}» tiene ${n} destino${n===1?'':'s'}. ¿Eliminarla de las agencias activas? Sus pedidos se conservan.`:`¿Eliminar la agencia «${ag.nombre}»?`)))return;
        const q=await D().from('agencias').update({activo:false}).eq('id',ag.id).select('id').maybeSingle();if(q.error||!q.data){mal('No se pudo eliminar'+(q.error?': '+q.error.message:'. Revisa los permisos.'));return}
        c.data.A=A.filter(a=>a!==ag);PE.ags=null;ok('Agencia eliminada');return}
      if(op==='dd'){const d=c.data.Ds.find(y=>String(y.id)===String(arg));if(!d||!(await conf(`¿Quitar el destino «${d.destino_final}»?`)))return;
        const q=await D().from('agencia_destinos').update({activo:false}).eq('id',d.id).select('id').maybeSingle();if(q.error||!q.data){mal('No se pudo quitar'+(q.error?': '+q.error.message:'.'));return}c.data.Ds=c.data.Ds.filter(y=>y!==d);return}
      if(op==='da'&&ag){const v=String(f.nd[ag.id]||'').trim();if(!v){mal('Escribe el destino.');return}
        if(c.data.Ds.some(d=>String(d.agencia_id)===String(ag.id)&&agClave(d.destino_final)===agClave(v))){mal('Ese destino ya está.');return}
        const q=await D().from('agencia_destinos').insert({agencia_id:ag.id,destino_final:v,activo:true}).select('id,agencia_id,destino_final,activo').single();if(q.error){mal('No se pudo agregar: '+q.error.message);return}
        c.data.Ds.push(q.data);f.nd[ag.id]='';return}
      if(op==='ub'&&ag){const el2=window.pdMapa&&pdMapa.elegir;if(!el2)return;const u=c.data.U[agClave(ag.nombre)];
        const r=await el2({titulo:'Ubicación de '+ag.nombre,centro:u?{lat:u.lat,lng:u.lng}:null});if(!r)return;
        try{const U2=await agGuardarUbi(ag.nombre,ag.id,r);c.data.U=U2;const cx=C2['s:'+k];if(cx&&cx.data)cx.data.U=U2;recargar(k);ok('Ubicación guardada')}catch(e){mal('No se pudo guardar la ubicación: '+(e.message||e))}}}};
  /* la ubicación de cada agencia vive en config/agencias.json (la leen el motorizado y la tienda) */
  async function agGuardarUbi(nombre,id,r,claveVieja){
    const c=D();let act=await agUbis();if(claveVieja)delete act[claveVieja];
    act[agClave(nombre)]={nombre,id:id||null,lat:r.lat,lng:r.lng,direccion:r.direccion||[r.linea,r.sub].filter(Boolean).join(', '),actualizado:new Date().toISOString()};
    const {error}=await c.storage.from('restaurantes').upload('config/agencias.json',new Blob([JSON.stringify({agencias:act},null,2)],{type:'application/json'}),{upsert:true,contentType:'application/json',cacheControl:'0'});
    if(error)throw error;try{window.pdAgenciasRecargar&&window.pdAgenciasRecargar()}catch(_){}return act;
  }


  /* --- Cuentas de acceso (motorizados y negocios): mismas funciones seguras de Supabase --- */
  const ACC_K=['user_id','usuario_id','auth_user_id','auth_id','uid','userId','id_usuario','owner_id','id'];
  const accUid=c=>{for(const k of ACC_K){const v=c&&c[k];if(v!=null&&String(v).trim())return String(v)}return ''};
  const genPw=()=>{const ch='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%*';const a=new Uint32Array(14);crypto.getRandomValues(a);return [...a].map(n=>ch[n%ch.length]).join('')};
  const emailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v||'').trim());
  /* imágenes elegidas: se leen y se pasan a WEBP/PNG (así se ven en cualquier celular y pesan poco); si el formato no se puede leer (p. ej. HEIC), se avisa */
  async function prepImg(fl,max){
    const blobURL=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(new Error('lectura'));r.readAsDataURL(b)});
    let src=null,W=0,H=0;
    /* 1) createImageBitmap (lee casi todo, respeta la orientación) */
    try{if(window.createImageBitmap){const bm=await createImageBitmap(fl,{imageOrientation:'from-image'});W=bm.width;H=bm.height;if(W&&H)src=bm}}catch(_){}
    /* 2) <img> con objectURL y 3) <img> con dataURL (algunas galerías de Android fallan con uno u otro) */
    if(!src){for(const modo of ['obj','data']){let u=null,rev=false;try{if(modo==='obj'){u=URL.createObjectURL(fl);rev=true}else u=await blobURL(fl);
      const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('formato'));i.src=u});
      W=im.naturalWidth||im.width;H=im.naturalHeight||im.height;if(W&&H){src=im;break}}catch(_){}finally{if(rev&&u)setTimeout(()=>URL.revokeObjectURL(u),30000)}}}
    if(src){
      const k=Math.min(1,(max||1000)/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,w,h);cx.drawImage(src,0,0,w,h);
      try{src.close&&src.close()}catch(_){}
      let b=await new Promise(r=>cv.toBlob(r,'image/webp',0.86));if(!b||b.type!=='image/webp')b=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.86));
      if(b)return {file:new File([b],'imagen.'+(b.type==='image/webp'?'webp':'jpg'),{type:b.type}),prev:await blobURL(b)};
    }
    /* 4) último recurso: subir el archivo tal cual si el navegador lo puede mostrar */
    const nm=String(fl.name||'').toLowerCase(),ty=String(fl.type||'').toLowerCase();
    const tipo=/^image\/(jpeg|png|webp|gif|avif|bmp)$/.test(ty)?ty:(/\.(jpe?g)$/.test(nm)?'image/jpeg':/\.png$/.test(nm)?'image/png':/\.webp$/.test(nm)?'image/webp':/\.gif$/.test(nm)?'image/gif':/\.avif$/.test(nm)?'image/avif':'');
    if(tipo&&fl.size<=10*1024*1024){const f2=new File([fl],'imagen.'+tipo.split('/')[1].replace('jpeg','jpg'),{type:tipo});return {file:f2,prev:await blobURL(f2)}}
    throw new Error('formato');
  }
  const IMG_MAL='No se pudo leer esa imagen. Prueba con otra foto o haz una captura de pantalla de ella.';
  async function accInvocar(fn,body){const {data,error}=await D().functions.invoke(fn,{body});if(error){let m='';try{const c=error.context;if(c&&c.json){const j=await c.clone().json();m=j&&(j.error||j.message)||''}}catch(_){}throw new Error(m||error.message||'Error desconocido')}if(data&&data.error)throw new Error(data.error);return data}
  async function accListar(tipo){const d=await accInvocar('listar-accesos-'+tipo,{});return Array.isArray(d&&d.cuentas)?d.cuentas:(Array.isArray(d)?d:[])}
  const accNom=(tipo,c)=>tipo==='negocio'?(c.negocio_nombre||c.nombre_negocio||c.nombre||'Negocio'):(c.motorizado_nombre||c.nombre_motorizado||c.nombre_completo||c.nombre||'Motorizado');
  async function accUidDe(tipo,c){const u=accUid(c);if(u||tipo!=='negocio')return u;const nid=c.negocio_id||c.negocioId;if(!nid)return '';
    try{const r=await D().from('negocios').select('*').eq('id',nid).maybeSingle();for(const k of ['usuario_id','user_id','auth_user_id','owner_id']){if(r.data&&r.data[k])return String(r.data[k])}}catch(_){}
    try{const r=await D().from('negocio_usuarios').select('usuario_id').eq('negocio_id',nid).limit(1).maybeSingle();if(r.data&&r.data.usuario_id)return String(r.data.usuario_id)}catch(_){}return ''}
  /* campos de correo y contraseña (para crear acceso) */
  const pwTxt=n=>!n?'Mínimo 12 caracteres':n<12?'Faltan '+(12-n)+' caracteres':'✓ '+n+' caracteres',pwColor=n=>n&&n<12?'#B42318':n>=12?'#0F5E2E':'#6B5E55';
  function pwVivo(v){const e=root.getElementById('pwCnt');if(e){const n=String(v||'').length;e.textContent=pwTxt(n);e.style.color=pwColor(n)}}
  function accCampos(pfx,f){const n=String(f.pw||'').length;
    return `<div class="fld"><label>Correo de acceso</label><input type="email" inputmode="email" autocomplete="off" data-in="${pfx}:em" value="${E(f.em||'')}" placeholder="ejemplo@grupopidemas.com"></div>
      <div class="fld"><label>Contraseña</label><input type="${f.ver?'text':'password'}" autocomplete="new-password" data-in="${pfx}:pw" value="${E(f.pw||'')}" data-sin-pegar></div>
      <span id="pwCnt" style="font-size:13px;font-weight:600;color:${pwColor(n)}">${pwTxt(n)}</span>
      <div class="row"><button type="button" class="b" style="flex:1;height:44px" data-sa="gen">Generar contraseña segura</button><button type="button" class="b" style="height:44px;padding:0 14px" data-sa="ver">${f.ver?'Ocultar':'Mostrar'}</button></div>`}
  /* lista de cuentas con acciones */
  function accLista(tipo,f){
    const c=f.cuentas;if(c==null)return '<div class="load">Consultando cuentas…</div>';if(c.err)return `<div class="err">${E(c.err)}</div>`;
    if(!c.length)return vacio('Todavía no hay cuentas de acceso.');
    return c.map((x,i)=>{const nom=accNom(tipo,x),off=x.activo===false,ab=f.pwi===i;
      return `<div class="cd"><div class="row" style="align-items:center"><span style="flex:0 0 40px;width:40px;height:40px;border-radius:50%;background:#FDEBDF;color:#C4410C;display:flex;align-items:center;justify-content:center;font-weight:800">${E(nom.charAt(0).toUpperCase())}</span><span style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:16px;overflow-wrap:anywhere">${E(nom)}</b><span style="font-size:13px;color:#6B5E55;overflow-wrap:anywhere">${E(x.email||'Correo no disponible')}</span></span><span class="pl${off?' r':' g'}">${off?'Inactiva':'Activa'}</span></div>
        ${ab?`<div class="fld"><label>Nueva contraseña</label><input type="${f.ver?'text':'password'}" autocomplete="new-password" data-in="acc:npw" value="${E(f.npw||'')}" data-sin-pegar></div><span id="pwCnt" style="font-size:13px;font-weight:600;color:${pwColor(String(f.npw||'').length)}">${pwTxt(String(f.npw||'').length)}</span>
          <div class="row"><button type="button" class="b" style="flex:1;height:44px" data-sa="ngen">Generar</button><button type="button" class="b" style="flex:1;height:44px" data-sa="pwx">Cancelar</button><button type="button" class="b o" style="flex:1.4;height:44px" data-sa="pwok:${i}">Guardar</button></div>`
        :`<div class="row"><button type="button" class="b" style="flex:1;height:42px" data-sa="pw:${i}">Contraseña</button><button type="button" class="b" style="flex:1;height:42px" data-sa="mail:${i}">Correo</button></div><button type="button" class="b" style="width:100%;height:42px;margin-top:8px;display:flex;align-items:center;justify-content:center;gap:8px" data-sa="reenv:${i}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>Reenviar acceso y bienvenida</button>`}</div>`}).join('')}
  async function accAccion(tipo,f,op,arg,recargarLista){
    if(op==='gen'){f.pw=genPw();f.ver=true;return true}
    if(op==='ver'){f.ver=!f.ver;return true}
    if(op==='ngen'){f.npw=genPw();f.ver=true;return true}
    if(op==='pw'){f.pwi=+arg;f.npw='';return true}
    if(op==='pwx'){f.pwi=null;f.npw='';return true}
    const x=(f.cuentas||[])[+arg];
    if(op==='pwok'&&x){if(String(f.npw||'').length<12){mal('La contraseña debe tener al menos 12 caracteres.');return true}
      const uid=await accUidDe(tipo,x);if(!uid){mal('No se identificó la cuenta. Actualiza la lista y vuelve a intentarlo.');return true}
      try{await accInvocar('cambiar-password-'+tipo,{user_id:uid,password:f.npw});ok('Contraseña actualizada. Comunícala de forma privada.');f.pwi=null;f.npw=''}catch(e){mal('No se pudo cambiar la contraseña: '+(e.message||e))}return true}
    if(op==='reenv'&&x){const uid=await accUidDe(tipo,x);if(!uid){mal('No se identificó la cuenta. Actualiza la lista y vuelve a intentarlo.');return true}
      const nom=accNom(tipo,x);
      if(!await pregunta('Reenviar acceso a '+nom+'\nPor seguridad no guardamos las contraseñas, así que se creará una contraseña nueva y la anterior dejará de funcionar.\n\nLuego podrás enviarle el mensaje de bienvenida con su correo y su nueva contraseña.'))return true;
      const pw=genPw();
      try{await accInvocar('cambiar-password-'+tipo,{user_id:uid,password:pw})}catch(e){mal('No se pudo preparar el acceso: '+(e.message||e));return true}
      try{window.pdMensajeAcceso&&window.pdMensajeAcceso({tipo,id:tipo==='negocio'?(x.negocio_id||x.negocioId||''):(x.motorizado_id||x.motorizadoId||''),nombre:tipo!=='motorizado'?nom:'',telefono:x.telefono||'',email:x.email||'',password:pw,titulo:'Acceso listo para reenviar'})}catch(_){}
      return true}
    if(op==='mail'&&x){const uid=await accUidDe(tipo,x);if(!uid){mal('No se identificó la cuenta. Actualiza la lista y vuelve a intentarlo.');return true}
      const n=await pedirL('Nuevo correo de acceso para '+accNom(tipo,x)+':',x.email||'');if(n==null)return true;const em=String(n).trim().toLowerCase();
      if(!emailOk(em)){mal('Escribe un correo válido.');return true}if(em===String(x.email||'').toLowerCase())return true;
      try{await accInvocar('editar-acceso-'+tipo,{user_id:uid,email:em});ok('Correo actualizado');x.email=em}catch(e){mal('No se pudo actualizar el correo: '+(e.message||e))}return true}
    return false;
  }
  async function accCargar(tipo,f){f.cuentas=null;key='';pintar();try{f.cuentas=await accListar(tipo)}catch(e){f.cuentas={err:'No se pudo cargar la lista de cuentas: '+(e.message||e)}}key='';pintar()}
  async function accCrear(tipo,id,f){
    const em=String(f.em||'').trim().toLowerCase(),pw=String(f.pw||'');
    if(/[^\x21-\x7e]/.test(em)){mal('El correo no puede llevar ñ, tildes ni espacios. Ejemplo: ellenador@grupopidemas.com');return false}if(!emailOk(em)){mal('Escribe un correo válido.');return false}if(pw.length<12){mal('La contraseña debe tener al menos 12 caracteres.');return false}
    try{await accInvocar('crear-acceso-'+tipo,tipo==='negocio'?{negocio_id:id,email:em,password:pw}:{motorizado_id:id,email:em,password:pw})}
    catch(e){mal('No se pudo crear la cuenta: '+(e.message||e));return false}
    try{window.pdMensajeAcceso&&window.pdMensajeAcceso({tipo,id,email:em,password:pw})}catch(_){}
    f.em='';f.pw='';f.ver=false;return true;
  }

  /* --- Crear motorizado --- */
  SEC['crear motorizado']={g:'Motorizados',t:'Crear motorizado',
    v(){const k='crear motorizado',f=SF[k];f.p=f.p||'nuevo';f.paso=f.paso||0;
      let h=`<div class="seg" style="grid-template-columns:1fr 1fr">${[['nuevo','Nuevo motorizado'],['cuentas','Cuentas de acceso']].map(x=>`<button type="button" class="${f.p===x[0]?'on':''}" data-sa="p:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      if(f.p==='cuentas'){if(f.cuentas===undefined)accCargar('motorizado',f);
        if(f.motos===undefined){f.motos=null;D().from('motorizados').select('id,nombre_completo,usuario_id,activo').order('nombre_completo').then(r=>{f.motos=(r.data||[]);key='';pintar()},()=>{f.motos=[]})}
        const sin=(f.motos||[]).filter(m=>!m.usuario_id);
        h+=`<div class="cd"><div class="lbl">Dar acceso a uno ya registrado</div>${f.motos==null?'<div class="load">Cargando…</div>':sin.length?`<div class="fld"><label>Motorizado</label><select data-in="cm:mid" style="height:56px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;width:100%;background:#fff"><option value="">Elige el motorizado</option>${sin.map(m=>`<option value="${E(m.id)}"${String(f.mid)===String(m.id)?' selected':''}>${E(m.nombre_completo||'Motorizado')}</option>`).join('')}</select></div>${f.mid?accCampos('cm',f)+`<button type="button" class="b o" style="height:50px" data-sa="acc">Crear acceso</button>`:''}`:'<div class="fld"><label>Motorizado</label><select disabled style="height:56px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;width:100%;background:#fff;color:#8C8077"><option>Todos ya tienen cuenta</option></select></div>'}</div>`;
        h+=`<div class="row" style="justify-content:space-between;align-items:center;margin:4px 4px 0"><div class="lbl" style="margin:0">Cuentas registradas</div><button type="button" class="b" style="height:36px;padding:0 12px" data-sa="rf">Actualizar</button></div>`+accLista('motorizado',f);
        return {body:h}}
      if(f.paso===2)return {body:h+`<div class="cd" style="align-items:center;text-align:center;gap:10px;padding:22px 16px"><span style="width:56px;height:56px;border-radius:50%;background:#E7F6EC;color:#0F5E2E;display:flex;align-items:center;justify-content:center">${IC.check}</span><b style="font-size:19px">${f.cuenta?'Motorizado y cuenta listos':'Motorizado registrado'}</b><span style="font-size:15px;color:#6B5E55">${E(f.nombre||'')}${f.cuenta?' ya puede entrar a la app con su correo y contraseña.':' quedó registrado. Puedes crear su cuenta de acceso cuando quieras en «Cuentas de acceso».'}</span></div>`,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="otro">Registrar otro motorizado</button>`};
      if(f.paso===1)return {body:h+psoUI(['Datos del motorizado','Acceso a la app'],1)+`<div class="cd"><span style="font-size:14px;color:#6B5E55">Con este correo y contraseña ${E(String(f.nombre||'el motorizado').split(' ')[0])} entra a la app de motorizado. Entrégale la contraseña por un medio privado.</span>${accCampos('cm',f)}</div>`,
        foot:`<div class="row"><button type="button" class="b" style="flex:1;height:54px" data-sa="luego">Ahora no</button><button type="button" class="b o" style="flex:1.6;height:54px;font-size:16px" data-sa="acc">Crear acceso</button></div>`};
      h+=psoUI(['Datos del motorizado','Acceso a la app'],0)+`<div class="cd"><span style="font-size:14px;color:#6B5E55">Nombre y número con los que lo verás en los pedidos.</span>
        <div class="fld"><label>Nombre y apellidos</label><input data-in="cm:nombre" value="${E(f.nombre||'')}" placeholder="Nombre completo del motorizado"></div>
        <div class="fld"><label>Teléfono / WhatsApp</label><input type="tel" inputmode="tel" maxlength="15" data-in="cm:tel" value="${E(f.tel||'')}" placeholder="Número de contacto"></div>
        <div class="row" style="align-items:center"><span style="flex:1 1 0%"><b style="display:block">Motorizado activo</b><span style="font-size:13px;color:#6B5E55">Si lo apagas no aparecerá para asignar pedidos.</span></span>${tSw(f.activo!==false,'act','Motorizado activo')}</div></div>`;
      return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">Guardar motorizado</button>`}},
    async a(x){const k='crear motorizado',f=SF[k],op=x.split(':')[0],arg=x.split(':').slice(1).join(':');
      if(op==='p'){f.p=arg;if(arg==='cuentas'){f.cuentas=undefined;f.motos=undefined}return}
      if(op==='rf'){f.cuentas=undefined;f.motos=undefined;return}
      if(op==='act'){f.activo=f.activo===false;return}
      if(await accAccion('motorizado',f,op,arg))return;
      if(op==='guardar'){const nombre=String(f.nombre||'').trim().replace(/\s+/g,' '),tel=String(f.tel||'').trim();
        if(!nombre){mal('Escribe el nombre y los apellidos del motorizado.');return}if(!tel){mal('Escribe el teléfono o WhatsApp del motorizado.');return}
        const r=await D().from('motorizados').insert({nombre_completo:nombre,telefono:tel,activo:f.activo!==false,disponible:false}).select('id').single();
        if(r.error){mal('No se pudo guardar: '+r.error.message);return}f.id=r.data.id;f.nombre=nombre;f.paso=1;PE.motos=undefined;try{window.loadAdminMotos&&window.loadAdminMotos()}catch(_){}return}
      if(op==='acc'){const id=f.paso===1?f.id:f.mid;if(!id){mal('Elige el motorizado.');return}
        if(await accCrear('motorizado',id,f)){if(f.paso===1){f.cuenta=true;f.paso=2}else{f.mid='';f.cuentas=undefined;f.motos=undefined;ok('Cuenta creada')}}return}
      if(op==='luego'){f.cuenta=false;f.paso=2;return}
      if(op==='otro'){SF[k]={p:'nuevo',paso:0};return}}};


  /* --- Crear negocio --- */
  const CATS_NEG=['Restaurantes','Comida criolla','Pizzerías','Pollerías','Hamburgueserías','Comida rápida','Sangucherías','Paviferías','Cevicherías','Chifas','Sushi y comida japonesa','Parrillas y anticuchos','Heladerías','Cafeterías','Juguerías','Dulcerías y pastelerías','Panaderías','Bodegas y minimarkets','Fruterías y verdulerías','Carnicerías','Licorerías','Farmacias y boticas','Ropa y moda','Calzado y zapatillas','Accesorios y bisutería','Tecnología','Celulares y accesorios','Belleza y cuidado personal','Hogar y decoración','Ferreterías','Deportes','Bebés y maternidad','Florerías y regalos','Mascotas','Librerías y útiles escolares','Jugueterías','Lavanderías'];
  const PASOS_NEG=['Datos del negocio','Ubicación','En la tienda','Imágenes','Acceso al panel del negocio'];
/* sede: se guarda dentro del nombre como «Nombre (Sede)»; la tienda la muestra como pastilla */
  const sedeSep=n=>{const t=String(n||'').trim(),m=t.match(/^(.*\S)\s*\(([^()]+)\)\s*$/);return m?[m[1],m[2].trim()]:[t,'']};
  const sedeJun=(n,se)=>{n=String(n||'').trim().replace(/\s+/g,' ');se=String(se||'').replace(/[()]/g,'').trim().replace(/\s+/g,' ');return n&&se?n+' ('+se+')':n};
  const SEDE_NOTA='<span style="display:block;font-size:13px;color:#6B5E55;margin:-4px 2px 4px">Si el negocio tiene varios locales, escribe aquí cuál es (ej. Jr. Arequipa). En la tienda se ve como una pastilla al lado del nombre.</span>';
  function cnNuevo(pre){return Object.assign({p:'nuevo',paso:0,nombre:'',sede:'',cat:'',tel:'',desc:'',dir:'',maps:'',lat:'',lng:'',tiempo:'',activo:true,logo:null,portada:null,logoPrev:'',portadaPrev:''},pre||{})}
  window.pdAdmCrearNegocio=function(pre){SF['crear negocio']=cnNuevo(pre);abrirSec('crear negocio')};
  SEC['crear negocio']={g:'Negocios',t:'Crear negocio',
    v(){const k='crear negocio';if(!SF[k].p)SF[k]=cnNuevo();const f=SF[k];
      let h=`<div class="seg" style="grid-template-columns:1fr 1fr">${[['nuevo','Nuevo negocio'],['cuentas','Cuentas de acceso']].map(x=>`<button type="button" class="${f.p===x[0]?'on':''}" data-sa="p:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      if(f.p==='cuentas'){if(f.cuentas===undefined)accCargar('negocio',f);
        if(f.negs===undefined){f.negs=null;Promise.all([D().from('negocios').select('id,nombre').order('nombre'),D().from('negocio_usuarios').select('negocio_id')]).then(([a,b])=>{const con=new Set((b.data||[]).map(x=>String(x.negocio_id)));f.negs=(a.data||[]).map(n=>Object.assign(n,{con:con.has(String(n.id))}));key='';pintar()},()=>{f.negs=[]})}
        const sin=(f.negs||[]).filter(n=>!n.con);
        h+=`<div class="cd"><div class="lbl">Dar acceso a uno ya registrado</div>${f.negs==null?'<div class="load">Cargando…</div>':sin.length?`<div class="fld"><label>Negocio</label><select data-in="cn:nid" style="height:56px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;width:100%;background:#fff"><option value="">Elige el negocio</option>${sin.map(n=>`<option value="${E(n.id)}"${String(f.nid)===String(n.id)?' selected':''}>${E(n.nombre||'Negocio')}</option>`).join('')}</select></div>${f.nid?accCampos('cn',f)+`<button type="button" class="b o" style="height:50px" data-sa="acc">Crear acceso</button>`:''}`:'<div class="fld"><label>Negocio</label><select disabled style="height:56px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;width:100%;background:#fff;color:#8C8077"><option>Todos ya tienen cuenta</option></select></div>'}</div>`;
        h+=`<div class="row" style="justify-content:space-between;align-items:center;margin:4px 4px 0"><div class="lbl" style="margin:0">Cuentas registradas</div><button type="button" class="b" style="height:36px;padding:0 12px" data-sa="rf">Actualizar</button></div>`+accLista('negocio',f);
        return {body:h}}
      if(f.paso===5)return {body:h+`<div class="cd" style="align-items:center;text-align:center;gap:10px;padding:22px 16px"><span style="width:56px;height:56px;border-radius:50%;background:#E7F6EC;color:#0F5E2E;display:flex;align-items:center;justify-content:center">${IC.check}</span><b style="font-size:19px">${f.cuenta?'Negocio y cuenta listos':'Negocio registrado'}</b><span style="font-size:15px;color:#6B5E55">${E(f.nombre)}${f.cuenta?' ya puede entrar a su panel con su correo y contraseña.':' quedó registrado. Puedes crear su acceso cuando quieras en «Cuentas de acceso».'}${f.aviso?'<br>'+E(f.aviso):''}</span>${f.slug?`<span style="display:block;margin-top:4px;padding:10px 14px;border-radius:12px;background:#FFF4EC;border:1px solid #F1E4DA;font-size:16px;font-weight:800;color:#9A330A">pidemas.pe/${E(f.slug)}</span><span style="font-size:13px;color:#6B5E55">Su enlace corto ya quedó listo. Se puede cambiar en Configurar negocios.</span>`:''}</div>`,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="otro">Crear otro negocio</button>`};
      const bar=psoUI(PASOS_NEG,f.paso);
      const fi=(l,c,o)=>`<div class="fld"><label>${l}</label><input data-in="cn:${c}" value="${E(f[c]??'')}"${o||''}></div>`;
      let b='';
      if(f.paso===0)b=`<div class="cd">${fi('Nombre del negocio','nombre',' placeholder="Ej. Nuevo restaurante" autocomplete="organization"')}${fi('Sede (opcional)','sede',' placeholder="Ej. Jr. Arequipa" maxlength="40" autocomplete="off"')}${SEDE_NOTA}
        <div class="fld"><label>Categoría del negocio</label><select data-in="cn:cat" style="height:56px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;width:100%;background:#fff"><option value="">Selecciona una categoría</option>${CATS_NEG.map(c=>`<option${f.cat===c?' selected':''}>${E(c)}</option>`).join('')}${f.cat&&!CATS_NEG.includes(f.cat)?`<option selected>${E(f.cat)}</option>`:''}</select></div>
        ${fi('Teléfono / WhatsApp','tel',' type="tel" inputmode="tel" maxlength="15" placeholder="Número de contacto"')}
        <div class="fld"><label>Descripción</label><textarea data-in="cn:desc" placeholder="Descripción breve del negocio" style="min-height:96px;padding:14px 16px;border-radius:14px;border:1.5px solid #F1E4DA;font:inherit;font-size:16px;width:100%;box-sizing:border-box">${E(f.desc)}</textarea></div></div>`;
      if(f.paso===1){const ok2=f.lat!==''&&f.lng!==''&&Number.isFinite(Number(f.lat))&&Number.isFinite(Number(f.lng));
        b=`<div class="cd"><span style="font-size:14px;color:#6B5E55">Marca la puerta exacta del local: con ese punto se calcula el delivery.</span>${fi('Dirección','dir',' placeholder="Dirección del local"')}<div class="pdmcSlot" data-k="cn" data-lat="${E(((f.lat===''?null:f.lat))??'')}" data-lng="${E(((f.lng===''?null:f.lng))??'')}" data-tit="${E('Ubicación de '+(f.nombre||'el negocio'))}" data-lin="${E(('')||'')}" data-dir="cn:dir"></div></div>`}
      if(f.paso===2)b=`<div class="cd"><div class="fld"><label>Tiempo de entrega</label><input data-in="cn:tiempo" maxlength="20" value="${E(f.tiempo)}" placeholder="Ej. 25–35 min"></div><div class="chips" style="flex-wrap:wrap">${['15–25 min','20–30 min','25–35 min','30–45 min'].map(t=>`<button type="button" class="${f.tiempo===t?'on':''}" data-sa="t:${t}">${t}</button>`).join('')}</div>
        <div class="row" style="align-items:center"><span style="flex:1 1 0%"><b style="display:block">Negocio activo</b><span style="font-size:13px;color:#6B5E55">Si lo apagas, no aparece en la tienda.</span></span>${tSw(f.activo,'act','Negocio activo')}</div></div>`;
      if(f.paso===3){const pv=(u,t)=>`<span style="flex:0 0 72px;width:72px;height:72px;border-radius:16px;background:#FDEBDF center/cover no-repeat${u?` url('${E(u)}')`:''};display:flex;align-items:center;justify-content:center;color:#9A330A;font-size:12px;font-weight:700;text-align:center">${u?'':t}</span>`;
        b=FC_CSS+`<div class="cd"><div class="lbl">Portada</div>${fc(f.portadaPrev,{r:'3/1',ph:'Sin portada · mejor horizontal',al:f.portada?'Cambiar portada':'Subir portada',inp:'<input type="file" accept="image/*" data-in="cnfile:portada" style="display:none">'})}</div>
          <div class="cd"><div class="lbl">Logo</div><div class="row" style="align-items:center;gap:16px">${fc(f.logoPrev,{r:'1/1',w:104,sm:true,ct:true,ph:'Sin logo',al:f.logo?'Cambiar logo':'Subir logo',inp:'<input type="file" accept="image/*" data-in="cnfile:logo" style="display:none">'})}<span class="fcAy" style="flex:1">Toca la cámara para ${f.logo?'cambiarlo':'subirlo'}. Mejor cuadrado.</span></div></div>
          <div class="cd"><div class="lbl">Así se verá en la tienda</div><div class="row" style="align-items:center">${pv(f.logoPrev,(f.nombre||'?').charAt(0).toUpperCase())}<span style="flex:1 1 0%"><b style="display:block;font-size:16px">${E(f.nombre||'Nombre del negocio')}</b><span style="font-size:13px;color:#6B5E55">${E(f.cat||'Categoría')} · ${E(f.tiempo||'25–40 min')}</span></span><span class="pl${f.activo?' g':' r'}">${f.activo?'Abierto':'Inactivo'}</span></div></div>`}
      if(f.paso===4)b=`<div class="cd"><span style="font-size:14px;color:#6B5E55">Con este correo y contraseña el dueño entra a su panel. Entrégale la contraseña por un medio privado.</span>${accCampos('cn',f)}</div>`;
      const atras=f.paso>0&&f.paso<4?`<button type="button" class="b" style="flex:1;height:54px" data-sa="atras">Atrás</button>`:f.paso===4?`<button type="button" class="b" style="flex:1;height:54px" data-sa="luego">Ahora no</button>`:'';
      const sig=f.paso<3?'Siguiente':f.paso===3?'Guardar negocio':'Crear acceso';
      return {body:h+bar+b,foot:`<div class="row">${atras}<button type="button" class="b o" style="flex:1.6;height:54px;font-size:16px" data-sa="sig">${sig}</button></div>`}},
    async a(x){const k='crear negocio',f=SF[k],op=x.split(':')[0],arg=x.split(':').slice(1).join(':');
      if(op==='p'){f.p=arg;if(arg==='cuentas'){f.cuentas=undefined;f.negs=undefined}return}
      if(op==='rf'){f.cuentas=undefined;f.negs=undefined;return}
      if(await accAccion('negocio',f,op,arg))return;
      if(op==='act'){f.activo=!f.activo;return}
      if(op==='t'){f.tiempo=arg;return}
      if(op==='atras'){f.paso=Math.max(0,f.paso-1);return}
      if(op==='mapa'){const el2=window.pdMapa&&pdMapa.elegir;if(!el2)return;const c0=Number.isFinite(Number(f.lat))&&f.lat!==''?{lat:Number(f.lat),lng:Number(f.lng)}:coordsDe(f.maps);
        const r=await el2({titulo:'Ubicación de '+(f.nombre||'el negocio'),centro:c0});if(!r)return;f.lat=Number(r.lat).toFixed(6);f.lng=Number(r.lng).toFixed(6);f.maps='https://maps.google.com/?q='+f.lat+','+f.lng;const lin=[r.linea,r.sub].filter(Boolean).join(', ');if(!String(f.dir).trim()&&lin)f.dir=lin;return}
      if(op==='luego'){f.cuenta=false;f.paso=5;return}
      if(op==='otro'){SF[k]=cnNuevo();return}
      if(op==='acc'&&f.p==='cuentas'){if(!f.nid){mal('Elige el negocio.');return}if(await accCrear('negocio',f.nid,f)){f.nid='';f.cuentas=undefined;f.negs=undefined;ok('Cuenta creada')}return}
      if(op==='sig'){
        if(f.paso===0){if(!String(f.nombre).trim()){mal('Escribe el nombre del negocio.');return}f.paso=1;return}
        if(f.paso===1){const c=coordsDe(f.maps);if(c&&(f.lat===''||f.lng==='')){f.lat=String(c.lat);f.lng=String(c.lng)}f.paso=2;return}
        if(f.paso===2){f.paso=3;return}
        if(f.paso===3){const lat=f.lat===''?null:Number(f.lat),lng=f.lng===''?null:Number(f.lng);
          const p={nombre:sedeJun(f.nombre,f.sede),categoria_negocio:f.cat||null,telefono:String(f.tel).trim()||null,descripcion:String(f.desc).trim()||null,direccion:String(f.dir).trim()||null,google_maps_url:String(f.maps).trim()||null,
            latitud:Number.isFinite(lat)?lat:null,longitud:Number.isFinite(lng)?lng:null,tiempo_estimado:String(f.tiempo).trim()||null,activo:!!f.activo};
          /* Evita duplicar el negocio si se vuelve a guardar (mala señal, doble toque): se reutiliza el ya creado */
          let idPrev=f.id||null;
          if(!idPrev){const dq=await D().from('negocios').select('id').eq('nombre',p.nombre).gte('creado_en',new Date(Date.now()-30*60000).toISOString()).limit(1);if(!dq.error&&dq.data&&dq.data[0])idPrev=dq.data[0].id}
          if(!idPrev){const sl=await slugLibre(sedeSep(p.nombre)[0]||f.nombre,f.sede);if(sl){p.slug=sl;f.slug=sl}}
          let r=idPrev?await D().from('negocios').update(p).eq('id',idPrev).select('id,slug').single():await D().from('negocios').insert(p).select('id,slug').single();
          if(r.error&&p.slug&&/slug|duplicate|unique/i.test(r.error.message||'')){delete p.slug;f.slug='';r=await D().from('negocios').insert(p).select('id,slug').single()}
          if(r.error){mal('No se pudo guardar el negocio: '+r.error.message);return}
          f.id=r.data.id;const av=[];
          for(const [cl,col,nom] of [['logo','logo_url','logo'],['portada','imagen_url','portada']]){const fl=f[cl];if(!fl)continue;
            try{const ext=/png/.test(fl.type)?'png':/webp/.test(fl.type)?'webp':'jpg',path=f.id+'/'+nom+'-'+Date.now()+'.'+ext;/* nombre nuevo en cada subida: se ve al instante en todos los teléfonos */const up=await D().storage.from('restaurantes').upload(path,fl,{upsert:false,contentType:fl.type||'image/jpeg'});if(up.error)throw up.error;
              const url=D().storage.from('restaurantes').getPublicUrl(path).data.publicUrl;const q=await D().from('negocios').update({[col]:url}).eq('id',f.id);if(q.error)throw q.error}
            catch(e){av.push('La imagen de '+nom+' no se pudo subir; puedes subirla luego desde Configurar negocios.')}}
          f.aviso=av.join(' ');try{window.loadRestaurants&&window.loadRestaurants()}catch(_){}
          f.paso=4;if(!f.em&&f.correo)f.em=f.correo;return}
        if(f.paso===4){if(await accCrear('negocio',f.id,f)){f.cuenta=true;f.paso=5}return}}}};


  /* Enlace corto automático al crear un negocio: pidemas.pe/<nombre> (sin id) */
  const slugBase=t=>{let b=String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,'y').replace(/[^a-z0-9]+/g,'');
    if(b.length>30)b=b.slice(0,30);if(b.length<3)b=b+'piura';return b};
  async function slugLibre(nombre,sede){const b=slugBase(nombre),ss=sede?slugBase(sede):'';
    const cand=[b];if(ss&&ss!=='piura')cand.push(slugBase(b+ss));cand.push(slugBase(b+'piura'));for(let i=2;i<=20;i++)cand.push(b.slice(0,28)+i);
    for(const c of [...new Set(cand)]){try{const r=await D().rpc('pd_slug_disponible',{p_slug:c,p_negocio_id:null});if(!r.error&&r.data&&r.data.ok)return c}catch(_){}}
    return null}
  /* =============== CONFIGURAR NEGOCIOS (mismo contenido que el panel del negocio) =============== */
  const CX_DIAS=[['lunes','Lun','Lunes'],['martes','Mar','Martes'],['miercoles','Mié','Miércoles'],['jueves','Jue','Jueves'],['viernes','Vie','Viernes'],['sabado','Sáb','Sábado'],['domingo','Dom','Domingo']];
  const CX_T=['10–20 min','20–30 min','30–40 min'];
  const CX_MARK='\n\n[[PIDEMAS_CARACTERISTICAS_V1: ';
  const cxSplit=raw=>{const s=String(raw||'');const at=s.lastIndexOf(CX_MARK);if(at<0)return{d:s,f:[]};try{const t=s.slice(at+CX_MARK.length);if(!t.endsWith(']]'))return{d:s,f:[]};const j=JSON.parse(t.slice(0,-2));return{d:s.slice(0,at).trimEnd(),f:Array.isArray(j)?j.filter(x=>x&&String(x.name||'').trim()).map(x=>({n:String(x.name),v:String(x.value||'')})):[]}}catch(e){return{d:s,f:[]}}};
  const cxCompose=(d,f)=>{const c=String(d||'').trim();const ok=(f||[]).map(x=>({name:String(x.n||'').trim(),value:String(x.v||'').trim()})).filter(x=>x.name&&x.value);return (c+(ok.length?CX_MARK+JSON.stringify(ok)+']]':''))||null};
  const cxH24=v=>{const m=String(v||'').match(/^(\d{1,2}):(\d{2})/);return m?m[1].padStart(2,'0')+':'+m[2]:''};
  const cxHor=t=>{const o={};String(t||'').split('|').forEach(x=>{const m=x.trim().match(/^([a-z]+)=(.*)$/i);if(!m)return;const L=m[2].split(',').map(y=>y.split('-')).filter(y=>y.length===2&&cxH24(y[0])&&cxH24(y[1]));if(!L.length)return;const v={a:cxH24(L[0][0]),c:cxH24(L[0][1])};if(L[1]){v.t2=true;v.a2=cxH24(L[1][0]);v.c2=cxH24(L[1][1])}o[m[1].toLowerCase()]=v});return o};
  const cxTiempo=r=>{const ns=(String(r.tiempo_estimado||'').match(/\d+/g)||[]).map(Number);if(!ns.length)return '';const hi=ns[ns.length-1];let b=CX_T[0],d=1e9;CX_T.forEach(t=>{const n=+t.match(/\d+/g)[1];if(Math.abs(n-hi)<d){d=Math.abs(n-hi);b=t}});return b};
  /* licorería: presentación del producto (igual que en la app del negocio) */
  const cxEsLic=r=>{const c=String(r&&r.categoria_negocio||'').trim();return c==='Licorerías'||/licor/i.test(c)};
  const LIC_ENV=[['botella','Botella','botella','botellas'],['lata','Lata','lata','latas'],['caja','Caja / tetra','caja','cajas'],['otro','Otro','unidad','unidades']];
  const LIC_PK={1:'Unidad',3:'Pack x3',4:'Pack x4',6:'Six pack',12:'Pack x12',15:'Pack x15',24:'Caja x24'};
  const licNum=v=>{const n=Number(String(v??'').replace(',','.'));return Number.isFinite(n)&&n>0?n:0};
  const licCont=(c,u)=>{const n=licNum(c);if(!n)return '';return (u==='L'?String(n).replace('.',','):String(Math.round(n)))+' '+(u==='L'?'L':'ml')};
  function licTexto(x){if(!x||!x.envase)return '';const e=LIC_ENV.find(z=>z[0]===x.envase)||LIC_ENV[3],n=Math.max(1,Math.floor(Number(x.pack)||1)),c=licCont(x.contenido,x.unidad);
    let t=n>1?`${LIC_PK[n]||'Pack x'+n} · ${n} ${e[3]}${c?' de '+c:''}`:`${e[2].charAt(0).toUpperCase()+e[2].slice(1)}${c?' de '+c:''}`;
    if(licNum(x.grado))t+=` · ${String(licNum(x.grado)).replace('.',',')}% vol.`;if(x.helada)t+=' · Helada';return t}
  const licDe=p=>{let x=p&&p.presentacion;if(typeof x==='string'){try{x=JSON.parse(x)}catch(_){x=null}}x=x||{};return {env:x.envase||'',cont:x.contenido?String(x.contenido):'',uni:x.unidad==='L'?'L':'ml',pack:String(x.pack||1),grado:x.grado?String(x.grado):'',helada:!!x.helada}};
  const licPres=L=>L&&L.env?{envase:L.env,contenido:licNum(L.cont)||null,unidad:L.uni==='L'?'L':'ml',pack:Math.max(1,Math.floor(Number(L.pack)||1)),grado:licNum(L.grado)||null,helada:!!L.helada}:null;
  const licPrevHtml=e=>{const L=e.lic,t=licTexto(licPres(L)),pk=Math.max(1,Math.floor(Number(L.pack)||1)),pr=licNum(e.precio);return t?`<span style="display:block;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A;margin-bottom:2px">Así lo verá el cliente</span><b>${E(e.nombre||'Producto')}</b><br>${E(t)}${pk>1&&pr?`<br><span style="color:#15803D;font-weight:700">S/ ${(pr/pk).toFixed(2)} c/u</span>`:''}`:'Elige el envase (botella, lata…) para que el cliente sepa exactamente qué recibe.'};
  function licCardA(e){const L=e.lic,env=L.env||'',chip=(a,t,on)=>`<button type="button" class="${on?'on':''}" data-sa="lic:${a}">${E(t)}</button>`,inp='height:52px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;box-sizing:border-box';
    const PRE={lata:['269 ml','310 ml','355 ml','473 ml'],botella:['330 ml','355 ml','620 ml','700 ml','750 ml','1 L','1,75 L'],caja:['1 L','2 L'],otro:['1 L','3 L','5 L']}[env||'botella'];
    const pk=Math.max(1,Math.floor(Number(L.pack)||1));
    return `<div class="cd"><div class="lbl">Presentación · licorería</div>
      <div class="fld"><label>Envase</label><div class="chips" style="flex-wrap:wrap">${LIC_ENV.map(z=>chip('env:'+z[0],z[1],env===z[0])).join('')}</div></div>
      ${env?`<div class="fld"><label>Contenido de cada ${E((LIC_ENV.find(z=>z[0]===env)||LIC_ENV[3])[2])}</label><div style="display:flex;gap:8px"><input inputmode="decimal" data-in="cxl:cont" value="${E(L.cont)}" placeholder="${L.uni==='L'?'Ej. 1':'Ej. 750'}" maxlength="7" style="flex:1 1 0%;min-width:0;${inp}"><select data-in="cxl:uni" aria-label="Unidad" style="flex:0 0 100px;${inp};background:#fff;font-weight:700"><option value="ml"${L.uni!=='L'?' selected':''}>ml</option><option value="L"${L.uni==='L'?' selected':''}>litros</option></select></div><div class="chips" style="flex-wrap:wrap;margin-top:8px">${PRE.map(t=>{const [n,u]=t.split(' ');return chip('pre:'+t,t,licCont(L.cont,L.uni)===licCont(n.replace(',','.'),u==='L'?'L':'ml'))}).join('')}</div></div>
      <div class="fld"><label>Unidades que trae</label><div class="chips" style="flex-wrap:wrap">${[1,6,12,24].map(n=>chip('pack:'+n,n===1?'1 (unidad)':LIC_PK[n],pk===n)).join('')}</div><div style="display:flex;align-items:center;gap:8px;margin-top:8px"><span style="font-size:14px;color:#6B5E55">Otra cantidad:</span><input inputmode="numeric" data-in="cxl:pack" value="${[1,6,12,24].includes(pk)?'':E(pk)}" placeholder="Ej. 3" maxlength="3" style="flex:0 0 90px;min-width:0;${inp}"></div></div>
      <div class="fld"><label>Grado alcohólico (opcional)</label><input inputmode="decimal" data-in="cxl:grado" value="${E(L.grado)}" placeholder="Ej. 40 (% vol.)" maxlength="5"></div>
      <div class="row" style="align-items:center"><span style="flex:1 1 0%"><b style="display:block">Se vende helada</b><span style="font-size:13px;color:#6B5E55">Para cervezas y bebidas que se entregan frías.</span></span>${tSw(L.helada,'lic:helada','Se vende helada')}</div>`:''}
      <div id="licPrevA" style="padding:12px 14px;border-radius:14px;background:#FFF4EC;border:1px dashed #EBB896;font-size:14.5px;color:#1F1A17;line-height:1.4">${licPrevHtml(e)}</div></div>`}
  const cxDsPerfil=r=>{const c=String(r&&r.categoria_negocio||'').trim().toLowerCase();if(!c)return {t:'bolsa',k:['bolsa']};if(/agua|gas\b|lavander/.test(c))return {t:'ninguno',k:[]};if(/panader/.test(c))return {t:'bolsa',k:['bolsa']};
    if(/restaur|comida|poll|pizz|hambur|sangu|pavi|cevich|chifa|sushi|japon|parrill|anticuch|helad|cafe|jugu|dulce|pastel|broaster|men[uú]|postre|marisc|criolla/.test(c))return {t:'comida',k:['taper_p','taper_g','vaso_p','vaso_g','bolsa','cubiertos']};return {t:'bolsa',k:['bolsa']}};
  const CX_DSK=[['taper_p','Taper pequeño','Se elige en cada producto'],['taper_g','Taper grande','Se elige en cada producto'],['vaso_p','Vaso pequeño','Se elige en cada producto'],['vaso_g','Vaso grande','Se elige en cada producto'],['bolsa','Bolsa','Va en cada pedido'],['cubiertos','Cubiertos','Lo pide el cliente']];
  const cxDsCfg=n=>{let c=n&&n.descartables_config;if(typeof c==='string'){try{c=JSON.parse(c)}catch(e){c=null}}return c&&typeof c==='object'?c:{}};
  const cxNum=v=>{if(v===null||v===undefined||String(v).trim()==='')return null;const n=Number(String(v).replace(',','.'));return Number.isFinite(n)&&n>=0?Math.round(n*100)/100:NaN};
  const cxTxt=v=>{const n=Number(v);return v===null||v===undefined||v===''||!Number.isFinite(n)?'':(n===0?'0':n.toFixed(2))};
  function cxSlIcono(st){if(st==='ok')return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#1F9D55"/><path d="M9.5 16.5l4.2 4.2 8.8-9.2" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';if(st==='mal')return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#D92D20"/><path d="M11 11l10 10M21 11 11 21" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/></svg>';if(st==='busca')return '<span class="gi"></span>';return ''}
  function cxSlPinta(){const f=SF['configurar negocios'],d=f&&f.d;if(!d||!root)return;const ic=root.getElementById('cxSlIc'),st=root.getElementById('cxSlSt'),u=root.getElementById('cxSlUrl');if(ic)ic.innerHTML=cxSlIcono(d.slugE);if(st){st.textContent=d.slugT||'';st.style.display=d.slugT?'block':'none';st.style.color=d.slugE==='ok'?'#0F5E2E':d.slugE==='mal'?'#B42318':'#6B5E55'}if(u)u.textContent='Los clientes entran con pidemas.pe/'+(String(d.slug||'').trim().toLowerCase()||'nombre')+'. Todo junto, sin espacios ni guiones: solo letras minúsculas y números (3 a 30).'}
  let cxSlT=null,cxSlN=0;
  function cxSlugVivo(ya){const f=SF['configurar negocios'],d=f&&f.d;if(!d)return;clearTimeout(cxSlT);const n0=++cxSlN,sg=String(d.slug||'').trim().toLowerCase(),neg={slug:d.slug0||''};
    if(!sg){d.slugE='';d.slugT='';cxSlPinta();return}
    if(sg.length<3){d.slugE='';d.slugT='Escribe al menos 3 letras o números.';cxSlPinta();return}
    if(!/^[a-z0-9]+$/.test(sg)){d.slugE='mal';d.slugT='Solo letras y números, todo junto: sin espacios ni guiones.';cxSlPinta();return}
    if(sg===String(neg.slug||'')){d.slugE='ok';d.slugT='Este es el enlace actual del negocio.';cxSlPinta();return}
    d.slugE='busca';d.slugT='Revisando…';cxSlPinta();
    cxSlT=setTimeout(async()=>{let e='mal',t='No se pudo verificar. Revisa tu internet.';try{const q=await D().rpc('pd_slug_disponible',{p_slug:sg,p_negocio_id:f.nid||null});if(q.error)throw q.error;const r=q.data||{};if(r.ok){e='ok';t='¡Disponible! pidemas.pe/'+sg+' está libre.'}else{t=({vacio:'Escribe el enlace que quieres.',formato:'Usa solo letras minúsculas y números, todo junto (de 3 a 30), por ejemplo: lafogata',reservado:'Ese nombre no está permitido. Prueba con otro.',usado:'Ese enlace ya lo usa otro negocio.'})[r.motivo]||'No disponible.'}}catch(_){}
      const g=SF['configurar negocios'];if(n0!==cxSlN||!g||!g.d||String(g.d.slug||'').trim().toLowerCase()!==sg)return;g.d.slugE=e;g.d.slugT=t;cxSlPinta()},ya?0:450)}
  const cxIn=(l,k,v,o)=>`<div class="fld"><label>${l}</label><input data-in="cx:${k}" value="${E(v??'')}"${o||''}></div>`;
  const cxSel=(k,ops,v,ph)=>`<select data-in="cx:${k}" style="height:56px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;width:100%;background:#fff">${ph?`<option value="">${E(ph)}</option>`:''}${ops.map(x=>`<option value="${E(x[0])}"${String(v)===String(x[0])?' selected':''}>${E(x[1])}</option>`).join('')}</select>`;
  const cxImg=(u,t,w)=>`<span style="flex:0 0 ${w?112:72}px;width:${w?112:72}px;height:72px;border-radius:16px;background:#FDEBDF center/cover no-repeat${u?` url('${E(u)}')`:''};display:flex;align-items:center;justify-content:center;color:#9A330A;font-size:12px;font-weight:700;text-align:center">${u?'':t}</span>`;
  function cxDatos(n){const H=cxHor(n.horario);const H2={};CX_DIAS.forEach(([k])=>{H2[k]=H[k]?{on:true,a:H[k].a,c:H[k].c,t2:!!H[k].t2,a2:H[k].a2||'18:00',c2:H[k].c2||'22:00'}:{on:false,a:'09:00',c:'22:00',t2:false,a2:'18:00',c2:'22:00'}});
    return {nombre:sedeSep(n.nombre)[0],sede:sedeSep(n.nombre)[1],cat:n.categoria_negocio||'',desc:n.descripcion||'',tel:n.telefono||'',ruc:n.ruc||'',dir:n.direccion||'',maps:n.google_maps_url||'',lat:n.latitud??'',lng:n.longitud??'',pub:n.ubicacion_publica!==false,tiempo:cxTiempo(n),ttoc:false,H:H2,ynum:n.yape_numero||'',ytit:n.yape_titular||'',slug:n.slug||'',slug0:n.slug||''}}
  /* ---------- orden de la lista de negocios en la tienda ---------- */
  const cxPos=x=>Number(x.orden)>0?Number(x.orden):1e6;
  function cxOrden(f,L2){const porId=new Map(L2.map(x=>[String(x.id),x]));f.ord=f.ord.filter(i=>porId.has(i));
    const bt=(sa,t,lab,off)=>`<button type="button" class="b" style="height:44px;width:44px;flex:0 0 44px;padding:0;font-size:20px${off?';opacity:.3':''}" data-sa="${sa}" aria-label="${lab}"${off?' disabled':''}>${t}</button>`;
    let h=`<span style="font-size:14px;color:#6B5E55;line-height:1.45;margin:0 4px">El número 1 sale primero en la tienda. Los clientes los ven en este orden, aunque estén cerrados. Si el cliente elige «Más cerca», se ordena por distancia.</span><div class="cd">`;
    h+=f.ord.map((id,i)=>{const x=porId.get(id),oc=x.activo===false||x.visible_admin===false;return `<div class="row" style="align-items:center;gap:8px;padding:6px 0${i?';border-top:1px solid #F1E4DA':''}"><b style="flex:0 0 24px;text-align:center;color:#C4410C">${i+1}</b><span style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:15px;overflow-wrap:anywhere">${E(x.nombre||'Sin nombre')}</b>${oc?'<span style="font-size:12px;color:#6B5E55">Oculto en la tienda</span>':''}</span>${bt('otop:'+E(id),'⤒','Poner primero',!i)}${bt('oup:'+E(id),'↑','Subir',!i)}${bt('odown:'+E(id),'↓','Bajar',i===f.ord.length-1)}</div>`}).join('');
    h+=`</div><button type="button" class="b" style="height:46px" data-sa="oauto">Volver al orden automático</button>`;
    return {head:top3('Configurar negocios','Orden en la tienda'),body:h,foot:`<div class="row"><button type="button" class="b" style="flex:1;height:54px" data-sa="oback">Cancelar</button><button type="button" class="b o" style="flex:1.6;height:54px;font-size:16px" data-sa="osave">Guardar orden</button></div>`}}
  SEC['configurar negocios']={g:'Negocios',t:'Configurar negocios',
    load:async()=>{const r=await D().from('negocios').select('*').order('nombre',{ascending:true});if(r.error)throw r.error;return r.data||[]},
    v(){const k='configurar negocios',c=datos(k,this.load),f=SF[k];f.tab=f.tab||'perfil';f.open=f.open||{};f.more=f.more||{};
      if(!c.data)return {body:cargando(c)};const L2=c.data;if(f.ord)return cxOrden(f,L2);const n=L2.find(x=>String(x.id)===String(f.nid));
      let h=`<div class="cd"><div class="fld"><label>Negocio</label><select data-in="cx:nid" style="height:56px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;width:100%;background:#fff"><option value="">Selecciona un negocio</option>${L2.map(x=>`<option value="${E(x.id)}"${String(x.id)===String(f.nid)?' selected':''}>${E(x.nombre||'Sin nombre')}</option>`).join('')}</select></div>`;
      if(!n)return {body:h+`<button type="button" class="b" style="height:52px" data-sa="ord">Ordenar la lista de la tienda</button><span style="font-size:14px;color:#6B5E55">Elige un negocio para ver y editar lo mismo que el negocio ve en su panel: Mi perfil y Productos.</span></div>`};
      const vis=n.visible_admin!==false;
      /* Regla: para salir en la tienda necesita logo y al menos un producto disponible */
      const rq=cargar('req:'+n.id,async()=>{const q=await D().from('productos_negocio').select('id',{count:'exact',head:true}).eq('negocio_id',n.id).eq('disponible',true);if(q.error)throw q.error;return {np:q.count||0}});
      const falta=[];if(!String(n.logo_url||'').trim())falta.push('subir el logo');if(rq.data&&!rq.data.np)falta.push('agregar al menos un producto disponible');
      h+=`<div class="row" style="align-items:center"><span style="flex:1 1 0%"><b style="display:block">Visible en la tienda</b><span style="font-size:13px;color:#6B5E55">${vis?(falta.length?'Aún no sale en la tienda':n.activo===false?'Visible, pero pausado por el negocio':'Los clientes ven este negocio en la tienda'):'Oculto por Pidemás'}</span></span>${tSw(vis,'vis','Visible en la tienda')}</div>${falta.length?`<div style="margin-top:10px;padding:12px 14px;border-radius:14px;background:#FFF4E5;color:#8A4B00;font-size:14px;line-height:1.45"><b style="display:block">No sale en la tienda todavía</b>Para aparecer necesita logo y al menos un producto. Falta ${falta.join(' y ')}.</div>`:''}</div>`;
      h+=`<div class="seg" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[['perfil','Perfil'],['productos','Productos'],['promos','Promos'],['acceso','Acceso']].map(x=>`<button type="button" class="${f.tab===x[0]?'on':''}" data-sa="tab:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      if(f.tab==='perfil')return this.perfil(f,n,h);
      if(f.tab==='productos')return f.e?this.prod(f,n,h):this.productos(f,n,h);
      if(f.tab==='promos')return cxPromos(f,n,h);
      return this.acceso(f,n,h)},
    perfil(f,n,h){if(!f.d||f.dId!==n.id){f.d=cxDatos(n);f.dId=n.id}const d=f.d,okc=d.lat!==''&&d.lng!==''&&Number.isFinite(Number(d.lat))&&Number.isFinite(Number(d.lng));
      const pz=n.pausado_hasta&&new Date(n.pausado_hasta).getTime()>Date.now()?new Date(n.pausado_hasta):null;
      const url=n.slug?'https://pidemas.pe/'+n.slug:'https://pidemas.pe/?negocio='+encodeURIComponent(n.id);
      const imgCard=(t,col,u,w,quit,kind)=>w?fc(u,{r:'16/7',ph:'Sin '+t.toLowerCase(),al:(u?'Cambiar ':'Subir ')+t.toLowerCase(),inp:`<input type="file" accept="image/*" data-in="cxf:${kind}" style="display:none">`}):`<div class="row" style="align-items:center;gap:16px">${fc(u,{r:'1/1',w:96,sm:true,ct:true,ph:'Sin '+t.toLowerCase(),al:(u?'Cambiar ':'Subir ')+t.toLowerCase(),inp:`<input type="file" accept="image/*" data-in="cxf:${kind}" style="display:none">`})}<span class="fcAy" style="flex:1"><b style="display:block;color:#1F1A17;font-size:15px">${t}</b>Toca la cámara para cambiarlo.</span></div>`;
      {const pu=n.imagen_url||'',lg=n.logo_url||'',nm=sedeSep(n.nombre)[0]||'Negocio',se=sedeSep(n.nombre)[1],vis=n.activo!==false&&n.visible_admin!==false;
      h+=FC_CSS+`<style>.pfT{display:flex;flex-direction:column}.pfCv{position:relative;display:block;aspect-ratio:16/7;border-radius:22px 22px 0 0;background:#FDEBDD center/cover no-repeat;border:1px solid #F1E4DA;border-bottom:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.pfCv .pfV{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#6B5E55;font-size:14px;font-weight:600;padding-bottom:30px}.pfCv .pfBusy{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border-radius:22px 22px 0 0;background:rgba(255,249,245,.82);color:#9A330A;font-size:15px;font-weight:800}.pfCam{position:absolute;right:12px;top:12px;width:44px;height:44px;border-radius:50%;background:#C4410C;color:#FFFFFF;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(196,65,12,.32);display:flex;align-items:center;justify-content:center;box-sizing:border-box}.pfCam svg{width:20px;height:20px;display:block}.pfIn{display:flex;gap:14px;align-items:flex-start;padding:0 16px 16px;background:#FFFFFF;border:1px solid #F1E4DA;border-top:0;border-radius:0 0 22px 22px}.pfLg{position:relative;flex:0 0 88px;width:88px;height:88px;margin-top:-44px;border-radius:22px;background:#FFFFFF center/contain no-repeat;background-origin:content-box;padding:10px;box-sizing:border-box;border:1px solid #F1E4DA;box-shadow:0 4px 14px rgba(31,26,23,.08);display:flex;align-items:center;justify-content:center;color:#C4410C;font-size:30px;font-weight:800;cursor:pointer;-webkit-tap-highlight-color:transparent}.pfLg .pfCam{right:-10px;top:auto;bottom:-10px;width:38px;height:38px}.pfLg .pfCam svg{width:17px;height:17px}.pfCv:active,.pfLg:active{opacity:.92}.pfTx{flex:1 1 0%;min-width:0;padding-top:12px;display:flex;flex-direction:column;align-items:flex-start;gap:6px}.pfAy{display:block;font-size:13px;color:#6B5E55;margin:8px 2px 0}.pfCv{aspect-ratio:3/1}.pfMv{position:absolute;left:10px;top:10px;height:34px;padding:0 13px;border-radius:999px;border:0;background:rgba(31,26,23,.72);color:#FFFFFF;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer}.pfCv.mov{cursor:grab;touch-action:none;outline:3px dashed #C4410C;outline-offset:-3px}.pfCv.mov .pfMv{background:#C4410C}.pfCv.mov .pfCam{display:none}</style><div class="pfT"><label class="pfCv" aria-label="${pu?'Cambiar la portada':'Subir portada'}"${pu?` style="background-image:url('${E(pu)}');background-position:${PdPortada.pos(n)}"`:''}>${pu?'':'<span class="pfV">Aún no tiene portada</span>'}<span class="pfCam"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span>${pu?'<button type="button" class="pfMv" data-neg="'+E(n.id)+'">Centrar foto</button>':''}<input type="file" accept="image/*" data-in="cxf:portada" style="display:none"></label><div class="pfIn"><label class="pfLg" aria-label="Cambiar el logo"${lg?` style="background-image:url('${E(lg)}')"`:''}>${lg?'':E(nm.charAt(0).toUpperCase())}<span class="pfCam"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span><input type="file" accept="image/*" data-in="cxf:logo" style="display:none"></label><div class="pfTx"><div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px"><b style="font-size:20px;overflow-wrap:anywhere">${E(nm)}</b>${se?`<span style="display:inline-block;padding:3px 10px;border-radius:999px;background:#FDEBDF;color:#9A330A;font-size:13px;font-weight:800;white-space:nowrap">${E(se)}</span>`:''}</div><span class="pl${vis?' g':' r'}">${vis?'Visible en la tienda':'Oculto en la tienda'}</span></div></div><span class="pfAy">Así lo ven los clientes en la tienda. Toca la cámara para cambiar la portada (mejor horizontal) o el logo.</span></div>`}
      h+=`<div class="cd"><div class="lbl">Datos del negocio</div>${cxIn('Nombre del negocio','nombre',d.nombre)}${cxIn('Sede (opcional)','sede',d.sede,' placeholder="Ej. Jr. Arequipa" maxlength="40" autocomplete="off"')}${SEDE_NOTA}<div class="fld"><label>Categoría del negocio</label>${cxSel('cat',(d.cat&&!CATS_NEG.includes(d.cat)?[d.cat]:[]).concat(CATS_NEG).map(x=>[x,x]),d.cat,'Selecciona una categoría')}</div>
        <div class="fld"><label>Descripción</label><textarea data-in="cx:desc" style="min-height:90px;padding:14px 16px;border-radius:14px;border:1.5px solid #F1E4DA;font:inherit;font-size:16px;width:100%;box-sizing:border-box">${E(d.desc)}</textarea></div>
        <div class="g2">${cxIn('WhatsApp','tel',d.tel,' type="tel" inputmode="tel"')}${cxIn('RUC','ruc',d.ruc,' inputmode="numeric"')}</div></div>`;
      {const sg=String(d.slug||'').trim().toLowerCase();h+=`<style>.slW{position:relative}.slW input{padding-right:56px!important}.slIc{position:absolute;right:12px;top:50%;transform:translateY(-50%);width:32px;height:32px;display:flex;align-items:center;justify-content:center;pointer-events:none}.slIc svg{width:32px;height:32px;display:block}.slIc .gi{width:22px;height:22px;border-radius:50%;border:3px solid #F1E4DA;border-top-color:#C4410C;animation:slG .8s linear infinite;box-sizing:border-box}@keyframes slG{to{transform:rotate(360deg)}}</style><div class="cd"><div class="lbl">Enlace corto</div><div class="fld"><label>Enlace del negocio</label><div class="slW"><input data-in="cx:slug" value="${E(d.slug||'')}" placeholder="norkys" maxlength="30" autocapitalize="off" autocomplete="off" inputmode="url" spellcheck="false"><span class="slIc" id="cxSlIc" aria-hidden="true">${cxSlIcono(d.slugE)}</span></div></div><span id="cxSlUrl" style="font-size:13px;color:#6B5E55">Los clientes entran con pidemas.pe/${E(sg||'nombre')}. Todo junto, sin espacios ni guiones: solo letras minúsculas y números (3 a 30).</span><span id="cxSlSt" role="status" aria-live="polite" style="display:${d.slugT?'block':'none'};font-size:14px;font-weight:600;color:${d.slugE==='ok'?'#0F5E2E':d.slugE==='mal'?'#B42318':'#6B5E55'}">${E(d.slugT||'')}</span></div>`;if(!d.slugE&&sg)setTimeout(()=>cxSlugVivo(true),0)}
      h+=`<div class="cd"><div class="lbl">Ubicación</div>${cxIn('Dirección del local','dir',d.dir)}<div id="cxMapa"></div><input type="hidden" data-in="cx:lat" value="${E(d.lat??'')}"><input type="hidden" data-in="cx:lng" value="${E(d.lng??'')}"><input type="hidden" data-in="cx:maps" value="${E(d.maps||'')}">
        <div class="row" style="align-items:center"><span style="flex:1 1 0%"><b style="display:block">Mostrar la dirección a los clientes</b><span style="font-size:13px;color:#6B5E55">${d.pub?'Los clientes ven la dirección en la tienda.':'Privada: en la tienda sale «Solo delivery».'}</span></span>${tSw(d.pub,'pub','Mostrar la dirección')}</div></div>`;
      h+=`<div class="cd"><div class="lbl">Tiempo de entrega</div><div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">${CX_T.map(t=>`<button type="button" class="${d.tiempo===t?'on':''}" data-sa="t:${t}">${t}</button>`).join('')}</div></div>`;
      const nd=CX_DIAS.filter(([k])=>d.H[k].on).length;
      {const hoy=['domingo','lunes','martes','miercoles','jueves','viernes','sabado'][new Date(new Date().toLocaleString('en-US',{timeZone:'America/Lima'})).getDay()];
      h+=`<style>.dia{display:grid;grid-template-columns:56px minmax(0,1fr) 14px minmax(0,1fr) 36px;gap:8px;align-items:center}.dia>button.t2b,.dia.on>button.t2b{width:36px;height:36px;border-radius:50%;border:1.5px solid #F1E4DA;background:#FFF4EC;color:#C4410C;font:800 20px/1 PdInter,Inter,system-ui,sans-serif;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}.dia>button.t2b.x,.dia.on>button.t2b.x{background:#fff;color:#6B5E55}.dia.t2{margin-top:-4px}.dia .t2l{font-size:11px;font-weight:800;color:#6B5E55;text-align:center;line-height:1.1}.dia>button{height:48px;border-radius:12px;border:1px solid #F1E4DA;background:#F6EFE9;color:#6B5E55;font-size:14px;font-weight:800;cursor:pointer}.dia.on>button{border:0;background:#C4410C;color:#FFFFFF}.dia input{height:48px;border-radius:12px;border:1.5px solid #F1E4DA;background:#FFFFFF;padding:0 6px;text-align:center;font:700 14px PdInter,Inter,system-ui,sans-serif;color:#1F1A17;min-width:0;width:100%;box-sizing:border-box}.dia:not(.on) input{opacity:.35;pointer-events:none}.dia input::-webkit-calendar-picker-indicator{display:none}.dia input::-webkit-datetime-edit{padding:0}.dia span{text-align:center;color:#6B5E55;font-size:13px}.dia.hoy>button{box-shadow:0 0 0 2px #FFFFFF,0 0 0 4px #C4410C}</style><div class="cd"><div class="lbl">Horario de atención</div>${CX_DIAS.map(([k,c3,nm])=>{const x=d.H[k];return `<div class="dia${x.on?' on':''}${k===hoy?' hoy':''}"><button type="button" data-sa="dia:${k}" aria-pressed="${x.on}" aria-label="${nm}">${c3}</button><input type="time" aria-label="Abre el ${nm}" value="${E(x.a)}" data-in="cxh:${k}:a"><span>a</span><input type="time" aria-label="Cierra el ${nm}" value="${E(x.c)}" data-in="cxh:${k}:c">${x.on&&!x.t2?`<button type="button" class="t2b" data-sa="ht2:${k}" aria-label="Agregar un segundo turno el ${nm}">+</button>`:'<i></i>'}</div>${x.on&&x.t2?`<div class="dia on t2"><span class="t2l">2.º turno</span><input type="time" aria-label="Segundo turno: abre el ${nm}" value="${E(x.a2)}" data-in="cxh:${k}:a2"><span>a</span><input type="time" aria-label="Segundo turno: cierra el ${nm}" value="${E(x.c2)}" data-in="cxh:${k}:c2"><button type="button" class="t2b x" data-sa="hx2:${k}" aria-label="Quitar el segundo turno del ${nm}">×</button></div>`:''}`}).join('')}<span style="font-size:13px;color:#6B5E55">Toca un día para abrirlo o cerrarlo. Si cierra al mediodía, toca <b>+</b> para agregar un segundo turno.</span></div>
        <div class="row"><button type="button" class="b" style="flex:1;height:44px" data-sa="hcopy">Igual todos los días</button><button type="button" class="b" style="flex:1;height:44px" data-sa="hall">Abrir toda la semana</button></div>`}
      h+=`<div class="cd"><div class="row" style="justify-content:space-between;align-items:center"><div class="lbl" style="margin:0">Pausar pedidos</div><span class="pl${pz?' r':' g'}">${pz?'En pausa':'Recibiendo'}</span></div><span style="font-size:14px;color:#6B5E55">${pz?'No recibe pedidos nuevos hasta las '+E(pz.toLocaleTimeString('es-PE',{hour:'numeric',minute:'2-digit',timeZone:'America/Lima'}))+'.':'Si el negocio está lleno, pausa los pedidos nuevos por un rato.'}</span>
        <div class="grid4">${[[15,'15 min'],[30,'30 min'],[60,'1 hora'],[120,'2 horas']].map(x=>`<button type="button" data-sa="pz:${x[0]}">${pz?'+ ':''}${x[1]}</button>`).join('')}</div>${pz?'<button type="button" class="b" style="height:46px" data-sa="pz:0">Reanudar ahora</button>':''}</div>`;
      h+=`<div class="cd"><div class="row" style="justify-content:space-between;align-items:center"><div class="lbl" style="margin:0">Yape del negocio</div><span class="pl${n.yape_qr_url?' g':' r'}">${n.yape_qr_url?'Listo':'Falta'}</span></div>${fc(n.yape_qr_url,{r:'1/1',ct:true,w:240,cen:true,ph:'Aún no tiene QR<br>Toca la cámara',al:n.yape_qr_url?'Cambiar el QR':'Subir el QR',inp:'<input type="file" accept="image/*" data-in="cxf:yape" style="display:none">'})}<div class="g2">${cxIn('Número de Yape','ynum',d.ynum,' type="tel" inputmode="numeric" maxlength="9" placeholder="9 dígitos"')}${cxIn('Titular','ytit',d.ytit,' placeholder="Como sale en Yape"')}</div></div>`;
      h+=`<div class="cd"><div class="lbl">Enlace de su carta</div><div style="font-size:14px;overflow-wrap:anywhere;color:#1F1A17">${E(url)}</div><div class="row"><button type="button" class="b" style="flex:1;height:44px" data-sa="copiar">Copiar</button><a class="b g" style="flex:1;height:44px" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(['Hola 👋','Pide en *'+(n.nombre||'nuestro negocio')+'* por *pidemas.pe*.','','Mira la carta y haz tu pedido aquí:',url].join('\n'))}">WhatsApp</a><a class="b" style="flex:1;height:44px" target="_blank" rel="noopener" href="${E(url)}">Ver tienda</a></div></div>`;
      return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">Guardar cambios</button>`}},
    productos(f,n,h){const P=f.P,Cs=f.C;if(!P||f.pId!==n.id){if(!f.cargando)cxCargarCarta(f,n);return {body:h+'<div class="load">Cargando productos…</div>'}}
      const q=String(f.q||'').trim().toLowerCase();const st=x=>x.stock==null?null:Number(x.stock);
      h+=`<input type="search" data-in="cx:q" data-sin-pegar value="${E(f.q||'')}" placeholder="Buscar producto" style="height:52px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 16px;font:inherit;font-size:16px;background:#fff">
        <div class="row"><button type="button" class="b o" style="flex:1;height:48px" data-sa="pnew:">Producto</button><button type="button" class="b" style="flex:1;height:48px" data-sa="cnew">Categoría</button></div>`;
      const PF=cxDsPerfil(n);if(PF.t!=='ninguno')h+=`<button type="button" class="b" style="height:48px" data-sa="ds">${PF.t==='bolsa'?'Bolsa':'Descartables'} · ${n.descartables_activo===true?'Activados':'Apagados'}</button>`;
      if(f.dsOpen&&PF.t!=='ninguno'){const c=cxDsCfg(n),ex=f.dx||(f.dx=(Array.isArray(c.extras)?c.extras:[]).map(x=>({id:x.id,n:x.n,p:cxTxt(x.p)})));f.dp=f.dp||Object.fromEntries(CX_DSK.map(([k])=>[k,cxTxt(c[k])]));
        h+=`<div class="cd"><div class="row" style="align-items:center"><span style="flex:1 1 0%"><b style="display:block">${PF.t==='bolsa'?'Cobrar bolsa':'Cobrar descartables'}</b><span style="font-size:13px;color:#6B5E55">Se suma su precio a los pedidos.</span></span>${tSw(n.descartables_activo===true,'dson','Cobrar descartables')}</div>
          ${n.descartables_activo===true?`<div style="display:flex;flex-direction:column;gap:10px;margin-top:12px"><div class="lbl" style="margin:0">Descartables y precios</div><div style="display:flex;gap:8px;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#6B5E55"><span style="flex:1.6 1 0;padding-left:4px">Descartable</span><span style="flex:1 1 0;padding-left:4px">Precio (S/)</span><span style="flex:0 0 46px"></span></div>${CX_DSK.filter(([k])=>PF.k.includes(k)).map(([k,nm,sub])=>`<div style="display:flex;gap:8px;align-items:center"><span style="flex:1.6 1 0;min-width:0;height:54px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:0 14px;border-radius:14px;background:#F6EFE9;color:#1F1A17;font-size:15px;font-weight:700;line-height:1.2">${nm}<small style="font-size:12px;font-weight:600;color:#6B5E55">${k==='cubiertos'?'Opcional para el cliente':sub}</small></span><span style="flex:1 1 0;min-width:0"><input inputmode="decimal" maxlength="6" data-in="cxd:${k}" value="${E(f.dp[k])}" placeholder="0.50" style="width:100%;min-width:0;height:54px;box-sizing:border-box;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;background:#fff"></span><span style="flex:0 0 46px" aria-hidden="true"></span></div>`).join('')}${ex.map((x,i)=>`<div style="display:flex;gap:8px;align-items:center"><span style="flex:1.6 1 0;min-width:0"><input data-in="cxx:${i}:n" maxlength="30" value="${E(x.n)}" placeholder="Ej. Caja" style="width:100%;min-width:0;height:54px;box-sizing:border-box;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;background:#fff"></span><span style="flex:1 1 0;min-width:0"><input inputmode="decimal" maxlength="6" data-in="cxx:${i}:p" value="${E(x.p)}" placeholder="0.50" style="width:100%;min-width:0;height:54px;box-sizing:border-box;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;background:#fff"></span><button type="button" class="ib" style="flex:0 0 46px;width:46px;height:54px;color:#B42318" data-sa="dxq:${i}" aria-label="Quitar">${IC.trash}</button></div>`).join('')}
          <button type="button" class="b" style="height:48px" data-sa="dx+">Agregar más descartables</button><span style="font-size:13px;color:#6B5E55;line-height:1.45">Deja el precio vacío si no lo ofreces, o pon 0 si lo das gratis. Si entrega bolsa de plástico, el impuesto ICBPER de S/ 0.50 va incluido en el precio.</span><button type="button" class="b o" style="height:54px;font-size:16px" data-sa="dsg">Guardar precios</button></div>`:''}</div>`}
      if(f.cNew)h+=`<div class="cd"><div class="lbl">Nueva categoría</div><input data-in="cx:cn" value="${E(f.cn||'')}" placeholder="Nombre (ej. Ceviches, Bebidas)" style="height:52px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px"><div class="row"><button type="button" class="b" style="flex:1;height:46px" data-sa="cnew">Cancelar</button><button type="button" class="b o" style="flex:1.4;height:46px" data-sa="csave">Guardar categoría</button></div></div>`;
      const ids=new Set(Cs.map(c=>String(c.id)));const G=Cs.map(c=>({c,l:P.filter(x=>String(x.categoria_id||'')===String(c.id))}));const sueltos=P.filter(x=>!x.categoria_id||!ids.has(String(x.categoria_id)));if(sueltos.length)G.push({c:null,l:sueltos});
      if(!P.length&&!Cs.length)h+=vacio('Aún no tiene productos. Crea una categoría (por ejemplo «Platos») y luego agrega los productos.');
      h+=G.map((g,gi)=>{const sh=q?g.l.filter(x=>String(x.nombre||'').toLowerCase().includes(q)):g.l;if(q&&!sh.length)return '';const c=g.c,cid=c?String(c.id):'_',on=!c||c.activo!==false,ab=!!q||f.open[cid];
        const z=g.l.filter(x=>{const v=st(x);return v!==null&&v<=0}).length,hid=g.l.filter(x=>x.disponible===false).length;
        const sub=[g.l.length+' producto'+(g.l.length===1?'':'s'),z?z+' sin stock':'',hid?hid+' oculto'+(hid===1?'':'s'):'',c&&!on?'Oculta en la tienda':''].filter(Boolean).join(' · ');
        return `<div class="cd" style="${on?'':'opacity:.75'}"><button type="button" data-sa="co:${cid}" style="display:flex;align-items:center;gap:10px;border:0;background:none;padding:0;text-align:left;font:inherit;cursor:pointer;color:inherit"><span style="flex:1 1 0%"><b style="display:block;font-size:16px">${c?E(c.nombre):'Sin categoría'}</b><span style="font-size:13px;color:#6B5E55">${E(sub)}</span></span><span style="transform:rotate(${ab?-90:90}deg);display:flex">${IC.chev?IC.chev:'▾'}</span></button>
          ${ab?(sh.map(x=>{const v=st(x),vi=x.disponible!==false;return `<div class="row" style="align-items:center;padding:6px 0;border-top:1px solid #F1E4DA"><button type="button" data-sa="pe:${E(x.id)}" style="flex:1 1 0%;min-width:0;display:flex;align-items:center;gap:10px;border:0;background:none;padding:0;text-align:left;font:inherit;cursor:pointer;color:inherit">${cxImg(x.imagen_url,E(String(x.nombre||'P').charAt(0).toUpperCase()))}<span style="min-width:0"><b style="display:block;font-size:15px;overflow-wrap:anywhere">${E(x.nombre||'Producto')}</b>${String(x.descripcion||'').trim()?`<span style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;color:#6B5E55;overflow-wrap:anywhere">${E(String(x.descripcion).trim())}</span>`:''}<span style="font-size:13px;color:#6B5E55"><b style="color:#1F1A17">${M(x.precio)}</b>${v===null?'':v<=0?' · Sin stock':' · Stock '+v}</span></span></button>${q?'':`<span style="display:flex;flex-direction:column;gap:6px;flex:0 0 auto">${[[-1,'Subir','M6 15l6-6 6 6'],[1,'Bajar','M6 9l6 6 6-6']].map(z=>`<button type="button" data-sa="ordp:${E(x.id)}~${z[0]}" aria-label="${z[1]}" style="width:38px;height:32px;display:flex;align-items:center;justify-content:center;border:1.5px solid #F1E4DA;border-radius:10px;background:#FFFFFF;color:#1F1A17;cursor:pointer;padding:0"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${z[2]}"/></svg></button>`).join('')}</span>`}${tSw(vi,'pv:'+x.id,vi?'Ocultar':'Mostrar')}</div>`}).join('')||'<span style="font-size:14px;color:#6B5E55">Sin productos todavía.</span>')
            +`<div class="row"><button type="button" class="b" style="flex:1;height:44px" data-sa="pnew:${c?E(c.id):''}">Producto${c?' en '+E(c.nombre):''}</button>${c?`<button type="button" class="b" style="height:44px;padding:0 14px" data-sa="cm:${cid}" aria-label="Opciones de la categoría">⋯</button>`:''}</div>`
            +(c&&f.more[cid]?`<div class="chips" style="flex-wrap:wrap"><button type="button" data-sa="cv:${cid}">${on?'Ocultar en la tienda':'Mostrar en la tienda'}</button><button type="button" data-sa="cr:${cid}">Renombrar</button><button type="button" data-sa="cu:${cid}"${gi===0?' disabled':''}>Subir</button><button type="button" data-sa="cd:${cid}"${gi>=Cs.length-1?' disabled':''}>Bajar</button><button type="button" data-sa="cx:${cid}" style="color:#B42318">Eliminar</button></div>`:''):''}</div>`}).join('')||(q?vacio('No hay productos con ese nombre.'):'');
      return {body:h}},
    prod(f,n,h){const e=f.e,c=cxDsCfg(n),PF=cxDsPerfil(n),EX=(Array.isArray(c.extras)?c.extras:[]).filter(x=>x&&x.id&&x.n);
      h+=`<div class="cd"><div class="lbl">${e.id?'Editar producto':'Nuevo producto'}</div>
        <div class="fld"><label>Categoría</label><select data-in="cxp:cat" style="height:56px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;font-weight:700;width:100%;background:#fff"><option value="">Sin categoría</option>${f.C.map(x=>`<option value="${E(x.id)}"${String(e.cat)===String(x.id)?' selected':''}>${E(x.nombre)}</option>`).join('')}</select></div>
        <div class="fld"><label>Nombre del producto</label><input data-in="cxp:nombre" value="${E(e.nombre)}"></div>
        <div class="fld"><label>Descripción</label><textarea data-in="cxp:desc" maxlength="2000" style="min-height:96px;padding:14px 16px;border-radius:14px;border:1.5px solid #F1E4DA;font:inherit;font-size:16px;width:100%;box-sizing:border-box">${E(e.desc)}</textarea></div>
        <div class="lbl">Características (opcional)</div>${e.f.map((x,i)=>`<div class="row"><input data-in="cxpf:${i}:n" value="${E(x.n)}" placeholder="Ej. Porción" style="flex:1 1 0;min-width:0;height:48px;border-radius:12px;border:1.5px solid #F1E4DA;padding:0 12px;font:inherit;font-size:15px"><input data-in="cxpf:${i}:v" value="${E(x.v)}" placeholder="Ej. 2 personas" style="flex:1 1 0;min-width:0;height:48px;border-radius:12px;border:1.5px solid #F1E4DA;padding:0 12px;font:inherit;font-size:15px"><button type="button" class="ib" style="color:#B42318" data-sa="fq:${i}" aria-label="Quitar">${IC.trash}</button></div>`).join('')}<button type="button" class="b" style="height:44px" data-sa="f+">Agregar característica</button>
        <div class="g2"><div class="fld"><label>Precio (S/)</label><input inputmode="decimal" data-in="cxp:precio" value="${E(e.precio)}"></div><div class="fld"><label>Stock</label><input inputmode="numeric" data-in="cxp:stock" value="${E(e.stock)}"></div></div>
        <div class="lbl">Imagen</div>${FC_CSS}<div class="row" style="align-items:center;gap:16px">${fc(e.prev||e.img,{r:'1/1',w:120,sm:true,ct:true,ph:'Sin foto',al:e.prev||e.img?'Cambiar foto':'Subir foto',inp:'<input type="file" accept="image/*" data-in="cxpi" style="display:none">'})}<span class="fcAy" style="flex:1">Toca la cámara para ${e.prev||e.img?'cambiarla':'subirla'}. Mejor cuadrada y con buena luz.${e.prev||e.img?'<button type="button" class="b" style="display:block;height:40px;margin-top:8px;padding:0 14px;font-size:14px;color:#B42318" data-sa="iqp">Quitar foto</button>':''}</span></div>
        <div class="row" style="align-items:center"><span style="flex:1 1 0%"><b style="display:block">Visible en la tienda</b><span style="font-size:13px;color:#6B5E55">Necesita stock mayor a 0.</span></span>${tSw(e.vis,'pvis','Visible en la tienda')}</div></div>`;
      if(cxEsLic(n))h+=licCardA(e);
      if(n.descartables_activo===true&&(PF.t==='comida'||EX.length)){const op=(t,kk,lab)=>{const pr=kk?cxNum(c[t+'_'+kk]):0,off=kk&&pr===null;return `<button type="button" class="${e.ds[t]===kk?'on':''}" data-sa="dsp:${t}:${kk}"${off?' disabled':''}>${lab}${kk?(off?' · sin precio':' · '+M(pr)):''}</button>`};
        h+=`<div class="cd"><div class="lbl">Descartables de este producto</div><span style="font-size:13px;color:#6B5E55">Se agregan solos cuando el cliente pide este producto y su precio se suma.</span>${PF.t==='comida'?['taper','vaso'].map(t=>`<b>${t==='taper'?'Taper':'Vaso'}</b><div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">${op(t,'','No lleva')}${op(t,'p','Pequeño')}${op(t,'g','Grande')}</div>`).join(''):''}${EX.map(x=>{const on=e.ds.ex.includes(String(x.id));return `<b>${E(x.n)}</b><div class="seg" style="grid-template-columns:1fr 1fr"><button type="button" class="${on?'':'on'}" data-sa="dsx:${E(x.id)}:0">No lleva</button><button type="button" class="${on?'on':''}" data-sa="dsx:${E(x.id)}:1">Lleva · ${M(cxNum(x.p)||0)}</button></div>`}).join('')}</div>`}
      if(e.id)h+=`<button type="button" class="b" style="height:48px;color:#B42318;border-color:#F4C7C3" data-sa="pdel">Eliminar producto</button>`;
      return {head:top3('Configurar negocios · '+(n.nombre||''),e.id?'Editar producto':'Nuevo producto'),body:h,foot:`<div class="row"><button type="button" class="b" style="flex:1;height:54px" data-sa="pback">Cancelar</button><button type="button" class="b o" style="flex:1.6;height:54px;font-size:16px" data-sa="psave">Guardar producto</button></div>`}},
    acceso(f,n,h){if(f.acc===undefined||f.accId!==n.id){f.acc=null;f.accId=n.id;D().rpc('admin_cuentas_negocio',{p_negocio:n.id}).then(r=>{f.acc=r.error?{err:r.error.message}:(r.data||[]);key='';pintar()},e=>{f.acc={err:String(e.message||e)};key='';pintar()})}
      const A=f.acc;if(A==null)return {body:h+'<div class="load">Cargando cuentas…</div>'};if(A.err)return {body:h+`<div class="err">No se pudieron cargar las cuentas: ${E(A.err)}</div>`};
      if(!A.length)return {body:h+vacio('Este negocio no tiene una cuenta vinculada. Créala desde «Crear negocio» › Cuentas de acceso.')};
      h+=A.map((c,i)=>`<div class="cd"><div class="row" style="align-items:center"><span style="flex:0 0 40px;width:40px;height:40px;border-radius:50%;background:#FDEBDF;color:#C4410C;display:flex;align-items:center;justify-content:center;font-weight:800">${E(String(c.email||'?').charAt(0).toUpperCase())}</span><span style="flex:1 1 0%;min-width:0"><b style="display:block;overflow-wrap:anywhere">${E(c.email||'Sin correo')}</b><span style="font-size:13px;color:#6B5E55">${c.ultimo_ingreso?'Último ingreso: '+E(new Date(c.ultimo_ingreso).toLocaleString('es-PE',{timeZone:'America/Lima',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})):'Aún no ha ingresado'}</span></span></div>
        <div class="fld"><label>Nueva contraseña</label><input type="${f.ver?'text':'password'}" autocomplete="new-password" data-in="cxa:${i}:a" data-sin-pegar value="${E((f.pw||{})[i+'a']||'')}" placeholder="Mínimo 6 caracteres"></div><div class="fld"><label>Repite la contraseña</label><input type="${f.ver?'text':'password'}" autocomplete="new-password" data-in="cxa:${i}:b" data-sin-pegar value="${E((f.pw||{})[i+'b']||'')}"></div>
        <div class="row"><button type="button" class="b" style="flex:1;height:46px" data-sa="ver">${f.ver?'Ocultar':'Mostrar'}</button><button type="button" class="b o" style="flex:1.6;height:46px" data-sa="pw:${i}">Cambiar contraseña</button></div></div>`).join('')+`<span style="font-size:13px;color:#6B5E55;margin:0 4px">El negocio deberá ingresar con la nueva contraseña. Compártela por un medio seguro.</span>`;
      return {body:h}},
    async a(x){const k='configurar negocios',f=SF[k],c=C2['s:'+k],L2=(c&&c.data)||[],n=L2.find(y=>String(y.id)===String(f.nid)),[op,...rs]=x.split(':'),arg=rs.join(':');
      if(op==='ord'){f.ord=L2.slice().sort((a,b)=>cxPos(a)-cxPos(b)||String(a.nombre||'').localeCompare(String(b.nombre||''),'es')).map(y=>String(y.id));return}
      if(op==='oback'){f.ord=null;return}
      if(f.ord&&(op==='oup'||op==='odown'||op==='otop')){const i=f.ord.indexOf(arg),j=op==='otop'?0:op==='oup'?i-1:i+1;if(i<0||j<0||j>=f.ord.length)return;f.ord.splice(i,1);f.ord.splice(j,0,arg);return}
      if(f.ord&&(op==='osave'||op==='oauto')){try{const ids=op==='osave'?f.ord:[];if(op==='oauto'&&!(await conf('¿Quitar tu orden? La tienda volverá a ordenar los negocios por nombre.')))return;
          const r=await D().rpc('admin_ordenar_negocios',{p_ids:ids});if(r.error)throw r.error;L2.forEach(y=>{const p=ids.indexOf(String(y.id));y.orden=p<0?null:p+1});f.ord=null;ok(op==='osave'?'Orden guardado':'Orden automático activado')}catch(e){mal(e.message||String(e))}return}
      if(!n)return;
      const upd=async(pl,msg)=>{const r=await D().from('negocios').update(pl).eq('id',n.id).select('*').maybeSingle();if(r.error)throw r.error;if(!r.data)throw new Error('Supabase no actualizó el negocio (revisa los permisos).');Object.assign(n,r.data);if(msg)ok(msg)};
      try{
      if(op==='tab'){f.tab=arg;f.e=null;f.pm=null;return}
      if(op.startsWith('pm')){const r=await cxPromoOp(f,n,op,arg);if(r!=='no')return}
      if(op==='vis'){const q=n.visible_admin===false;if(!q&&!(await conf('¿Ocultar «'+(n.nombre||'este negocio')+'» de la tienda? El negocio no podrá volver a activarlo: le saldrá un aviso para que se ponga en contacto contigo.')))return;await upd({visible_admin:q},q?'Negocio visible en la tienda':'Negocio oculto en la tienda');return}
      /* --- acceso --- */
      if(op==='ver'){f.ver=!f.ver;return}
      if(op==='pw'){const i=+arg,a=String((f.pw||{})[i+'a']||''),b=String((f.pw||{})[i+'b']||''),cu=(f.acc||[])[i];if(!cu)return;if(a.length<6){mal('La contraseña debe tener al menos 6 caracteres.');return}if(a!==b){mal('Las contraseñas no coinciden.');return}
        const r=await D().rpc('admin_cambiar_clave_negocio',{p_usuario:cu.usuario_id,p_clave:a});if(r.error)throw r.error;f.pw={};ok('Contraseña cambiada');return}
      /* --- perfil --- */
      const d=f.d;
      if(op==='slugv'){const sg=String(d.slug||'').trim().toLowerCase();
        if(sg&&sg===String(n.slug||'')){d.slugE='ok';d.slugT='Este es el enlace actual del negocio.';return}
        const MS={vacio:'Escribe el enlace que quieres.',formato:'Usa solo letras minúsculas y números, todo junto (de 3 a 30), por ejemplo: lafogata',reservado:'Ese nombre no está permitido. Prueba con otro.',usado:'Ese enlace ya lo usa otro negocio.'};
        const q=await D().rpc('pd_slug_disponible',{p_slug:sg,p_negocio_id:n.id});if(q.error)throw q.error;const r0=q.data||{};
        if(r0.ok){d.slugE='ok';d.slugT='¡Disponible! pidemas.pe/'+sg+' está libre.'}else{d.slugE='mal';d.slugT=MS[r0.motivo]||'No disponible.'}
        return}
      if(op==='mapa'){const el2=window.pdMapa&&pdMapa.elegir;if(!el2)return;const c0=d.lat!==''&&Number.isFinite(Number(d.lat))?{lat:Number(d.lat),lng:Number(d.lng)}:null;const r=await el2({titulo:'Ubicación del local',centro:c0});if(!r)return;d.lat=Number(r.lat).toFixed(6);d.lng=Number(r.lng).toFixed(6);d.maps='https://maps.google.com/?q='+d.lat+','+d.lng;const lin=[r.linea,r.sub].filter(Boolean).join(', ');if(!String(d.dir).trim()&&lin)d.dir=lin;return}
      if(op==='pub'){d.pub=!d.pub;return}
      if(op==='t'){d.tiempo=arg;d.ttoc=true;return}
      if(op==='dia'){d.H[arg].on=!d.H[arg].on;return}
      if(op==='ht2'){const y=d.H[arg];y.t2=true;if(y.c>=y.a2){y.c='15:00';if(y.a>='15:00')y.a='12:00'}return}
      if(op==='hx2'){d.H[arg].t2=false;return}
      if(op==='hcopy'){const p=CX_DIAS.map(([k2])=>d.H[k2]).find(y=>y.on);if(!p){mal('Primero abre al menos un día.');return}CX_DIAS.forEach(([k2])=>{if(d.H[k2].on){d.H[k2].a=p.a;d.H[k2].c=p.c;d.H[k2].t2=p.t2;d.H[k2].a2=p.a2;d.H[k2].c2=p.c2}});return}
      if(op==='hall'){CX_DIAS.forEach(([k2])=>d.H[k2].on=true);return}
      if(op==='pz'){const m=Number(arg)||0;const base=n.pausado_hasta&&new Date(n.pausado_hasta).getTime()>Date.now()?new Date(n.pausado_hasta).getTime():Date.now();await upd({pausado_hasta:m?new Date(base+m*60000).toISOString():null},m?'Pedidos en pausa':'El negocio ya recibe pedidos');return}
      if(op==='copiar'){const u=n.slug?'https://pidemas.pe/'+n.slug:'https://pidemas.pe/?negocio='+encodeURIComponent(n.id);try{await navigator.clipboard.writeText(u);ok('Enlace copiado')}catch(_){mal(u)}return}
      if(op==='iq'){const col={logo:'logo_url',portada:'imagen_url',yape:'yape_qr_url'}[arg];if(!(await conf('¿Quitar '+(arg==='logo'?'el logo':arg==='portada'?'la portada':'el QR de Yape')+' del negocio?')))return;await upd({[col]:null},'Imagen quitada');return}
      if(op==='guardar'){const nombre=sedeJun(d.nombre,d.sede);if(!nombre){mal('El nombre es obligatorio.');return}
        const la=d.lat===''?null:Number(d.lat),ln=d.lng===''?null:Number(d.lng);if((d.lat!==''&&!Number.isFinite(la))||(d.lng!==''&&!Number.isFinite(ln))){mal('La ubicación no es válida.');return}
        const yn=String(d.ynum).replace(/\D/g,'');if(yn&&yn.length!==9){mal('El número de Yape debe tener 9 dígitos.');return}
        const parts=[];for(const [k2,,nm] of CX_DIAS){const y=d.H[k2];if(!y.on)continue;if(!y.a||!y.c){mal(nm+': completa la hora de apertura y cierre.');return}if(y.a===y.c){mal(nm+': la apertura y el cierre no pueden ser iguales.');return}
          let t=k2+'='+y.a+'-'+y.c;if(y.t2){if(!y.a2||!y.c2){mal(nm+': completa el segundo turno.');return}if(!(y.a<y.c&&y.c<y.a2&&y.a2<y.c2)){mal(nm+': el segundo turno debe empezar después de que termine el primero.');return}t+=','+y.a2+'-'+y.c2}parts.push(t)}
        const pl={nombre,categoria_negocio:d.cat||null,descripcion:String(d.desc).trim()||null,telefono:String(d.tel).trim()||null,ruc:String(d.ruc).trim()||null,direccion:String(d.dir).trim()||null,google_maps_url:String(d.maps).trim()||null,latitud:la,longitud:ln,ubicacion_publica:!!d.pub,yape_numero:yn||null,yape_titular:String(d.ytit).trim()||null,horario:parts.join('|')||null};
        if(d.ttoc)pl.tiempo_estimado=d.tiempo||null;
        const sg=String(d.slug||'').trim().toLowerCase();
        if(sg!==String(n.slug||'')){
          if(sg&&(!/^[a-z0-9]+$/.test(sg)||sg.length<3||sg.length>30)){mal('El enlace solo puede tener letras minúsculas y números, todo junto (de 3 a 30 caracteres), por ejemplo: lafogata');return}
          pl.slug=sg||null}
        try{await upd(pl,'Cambios guardados')}catch(e){if(/negocios_slug/.test(String(e&&(e.message||e.details)||''))){mal('Ese enlace ya lo usa otro negocio o no está permitido. Prueba con otro.');return}throw e}
        f.d=null;return}
      /* --- productos --- */
      if(op==='co'){f.open[arg]=!f.open[arg];return}
      if(op==='cm'){f.more[arg]=!f.more[arg];return}
      if(op==='cnew'){f.cNew=!f.cNew;f.cn='';return}
      if(op==='ds'){f.dsOpen=!f.dsOpen;f.dx=null;f.dp=null;return}
      if(op==='dson'){await upd({descartables_activo:n.descartables_activo!==true},'Cambios guardados');return}
      if(op==='dx+'){f.dx.push({id:'',n:'',p:''});return}
      if(op==='dxq'){f.dx.splice(+arg,1);return}
      if(op==='dsg'){const PF=cxDsPerfil(n),cfg={};for(const [k2,nm] of CX_DSK){if(!PF.k.includes(k2)){cfg[k2]=null;continue}const v=cxNum(f.dp[k2]);if(Number.isNaN(v)||v>50){mal(nm+': escribe un precio válido, por ejemplo 0.50.');return}cfg[k2]=v}
        const ex=[];for(const y of f.dx){const nm=String(y.n||'').trim(),v=cxNum(y.p);if(!nm&&v==null)continue;if(!nm){mal('Escribe el nombre de cada descartable.');return}if(v==null||Number.isNaN(v)||v>50){mal(nm+': escribe un precio válido, por ejemplo 0.50.');return}ex.push({id:y.id||('x'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)),n:nm,p:v})}
        cfg.extras=ex;const ids=new Set(ex.map(y=>y.id));let pr=cxDsCfg(n).prod;if(pr&&typeof pr==='object'){pr=JSON.parse(JSON.stringify(pr));for(const pk in pr){const m=pr[pk];if(Array.isArray(m.ex)){m.ex=m.ex.filter(i=>ids.has(String(i)));if(!m.ex.length)delete m.ex}if(PF.t!=='comida'){delete m.taper;delete m.vaso}if(!Object.keys(m).length)delete pr[pk]}cfg.prod=pr}
        await upd({descartables_config:cfg},'Precios guardados');f.dx=null;f.dp=null;return}
      const cat=(f.C||[]).find(y=>String(y.id)===String(arg));
      if(op==='csave'){const nm=String(f.cn||'').trim();if(!nm){mal('Escribe el nombre de la categoría.');return}let r=await D().from('categorias_negocio').insert({negocio_id:n.id,nombre:nm,orden:f.C.length+1});if(r.error&&/orden/i.test(r.error.message||''))r=await D().from('categorias_negocio').insert({negocio_id:n.id,nombre:nm});if(r.error)throw r.error;f.cNew=false;ok('Categoría agregada');return cxCargarCarta(f,n)}
      if(op==='cv'&&cat){const r=await D().from('categorias_negocio').update({activo:cat.activo===false}).eq('id',cat.id).eq('negocio_id',n.id);if(r.error)throw r.error;cat.activo=cat.activo===false;return}
      if(op==='cr'&&cat){const nm=await pedirL('Nuevo nombre de la categoría:',cat.nombre||'');if(!nm||!String(nm).trim())return;const r=await D().from('categorias_negocio').update({nombre:String(nm).trim()}).eq('id',cat.id).eq('negocio_id',n.id);if(r.error)throw r.error;cat.nombre=String(nm).trim();return}
      if((op==='cu'||op==='cd')&&cat){const l=f.C.slice(),i=l.indexOf(cat),j=i+(op==='cu'?-1:1);if(j<0||j>=l.length)return;[l[i],l[j]]=[l[j],l[i]];for(let q=0;q<l.length;q++){if(Number(l[q].orden)===q+1)continue;const r=await D().from('categorias_negocio').update({orden:q+1}).eq('id',l[q].id).eq('negocio_id',n.id);if(r.error)throw r.error;l[q].orden=q+1}f.C=l;return}
      if(op==='cx'&&cat){const cnt=f.P.filter(y=>String(y.categoria_id)===String(cat.id)).length;const ch=window.pdElegirBorrarCat?await window.pdElegirBorrarCat(cat.nombre||'',cnt):((await conf('¿Eliminar la categoría «'+(cat.nombre||'')+'»?'))?'solo':null);if(!ch)return;
        const u=ch==='todo'?await D().from('productos_negocio').delete().eq('categoria_id',cat.id).eq('negocio_id',n.id):await D().from('productos_negocio').update({categoria_id:null}).eq('categoria_id',cat.id).eq('negocio_id',n.id);if(u.error)throw u.error;
        const r=await D().from('categorias_negocio').delete().eq('id',cat.id).eq('negocio_id',n.id);if(r.error)throw r.error;ok('Categoría eliminada');return cxCargarCarta(f,n)}
      if(op==='ordp'){const [pid,dd]=String(arg||'').split('~'),p0=(f.P||[]).find(y=>String(y.id)===pid);if(!p0)return;const ids=new Set((f.C||[]).map(c=>String(c.id))),cid=p0.categoria_id&&ids.has(String(p0.categoria_id))?String(p0.categoria_id):'';
        const l=(f.P||[]).filter(y=>cid?String(y.categoria_id||'')===cid:(!y.categoria_id||!ids.has(String(y.categoria_id)))).sort((a,b)=>(Number(a.orden)||0)-(Number(b.orden)||0));const i=l.indexOf(p0),j=i+Number(dd);if(j<0||j>=l.length){mal(Number(dd)<0?'Ya está primero en su categoría.':'Ya está último en su categoría.');return}
        [l[i],l[j]]=[l[j],l[i]];for(let k=0;k<l.length;k++){if(Number(l[k].orden)===k+1)continue;const r=await D().from('productos_negocio').update({orden:k+1}).eq('id',l[k].id).eq('negocio_id',n.id);if(r.error)throw r.error;l[k].orden=k+1}
        f.P=(f.P||[]).slice().sort((a,b)=>(Number(a.orden)||0)-(Number(b.orden)||0));return}
      const pr=(f.P||[]).find(y=>String(y.id)===String(arg));
      if(op==='pv'&&pr){const vis=pr.disponible!==false;if(!vis&&Number(pr.stock||0)<=0){mal('Para mostrar este producto primero agrégale stock mayor a 0 (tócalo para editar).');return}const r=await D().from('productos_negocio').update({disponible:!vis}).eq('id',pr.id).eq('negocio_id',n.id);if(r.error)throw r.error;pr.disponible=!vis;return}
      if(op==='pnew'||op==='pe'){const y=op==='pe'?pr:{categoria_id:arg||null};if(!y)return;const sp=cxSplit(y.descripcion),pc=(y.id&&cxDsCfg(n).prod&&cxDsCfg(n).prod[String(y.id)])||{};
        f.e={id:y.id||null,cat:y.categoria_id||'',nombre:y.nombre||'',desc:sp.d,f:sp.f,precio:y.precio??'',stock:y.stock??'',img:y.imagen_url||'',prev:'',file:null,quitar:false,lic:licDe(y),vis:y.id?y.disponible!==false:true,ds:{taper:pc.taper==='p'||pc.taper==='g'?pc.taper:'',vaso:pc.vaso==='p'||pc.vaso==='g'?pc.vaso:'',ex:(Array.isArray(pc.ex)?pc.ex:[]).map(String)}};return}
      const e=f.e;
      if(op==='pback'){f.e=null;return}
      if(!e)return;
      if(op==='f+'){e.f.push({n:'',v:''});return}
      if(op==='fq'){e.f.splice(+arg,1);return}
      if(op==='pvis'){e.vis=!e.vis;return}
      if(op==='lic'){const L=e.lic,[k,v]=[rs[0],rs.slice(1).join(':')];if(k==='env')L.env=L.env===v?'':v;else if(k==='pre'){const [a,u]=v.split(' ');L.cont=a.replace(',','.');L.uni=u==='L'?'L':'ml'}else if(k==='pack')L.pack=v;else if(k==='helada')L.helada=!L.helada;return}
      if(op==='iqp'){e.prev='';e.file=null;if(e.img){e.quitar=true;e.img=''}return}
      if(op==='dsp'){const [t,kk]=arg.split(':');e.ds[t]=kk||'';return}
      if(op==='dsx'){const [id,v]=arg.split(':');const i=e.ds.ex.indexOf(id);if(v==='1'){if(i<0)e.ds.ex.push(id)}else if(i>=0)e.ds.ex.splice(i,1);return}
      if(op==='pdel'){if(!(await conf('¿Eliminar «'+(e.nombre||'')+'» de la carta?')))return;const r=await D().from('productos_negocio').delete().eq('id',e.id).eq('negocio_id',n.id);if(r.error)throw r.error;const old=(f.P.find(y=>String(y.id)===String(e.id))||{}).imagen_url;cxQuitarImg(old);f.e=null;ok('Producto eliminado');return cxCargarCarta(f,n)}
      if(op==='psave'){const nombre=String(e.nombre).trim(),precio=cxNum(e.precio),stk=Math.max(0,Math.floor(Number(e.stock||0)));if(!nombre||precio==null||Number.isNaN(precio)){mal('Completa el nombre y el precio.');return}
        const pl={categoria_id:e.cat||null,nombre,descripcion:cxCompose(e.desc,e.f),precio,stock:stk,disponible:stk>0&&e.vis};if(e.quitar)pl.imagen_url=null;if(cxEsLic(n)&&e.lic){if(e.lic.env&&!licNum(e.lic.cont)){mal('Escribe el contenido (por ejemplo 355 ml o 1 L), o elige uno de los botones.');return}pl.presentacion=licPres(e.lic)}
        let id=e.id;if(id){const r=await D().from('productos_negocio').update(pl).eq('id',id).eq('negocio_id',n.id);if(r.error)throw r.error}else{const r=await D().from('productos_negocio').insert(Object.assign({negocio_id:n.id,orden:f.P.length+1},pl)).select('id').single();if(r.error)throw r.error;id=r.data.id}
        let av='';
        if(e.file){try{const ext=/png/.test(e.file.type)?'png':/webp/.test(e.file.type)?'webp':'jpg',path='productos/'+n.id+'/'+id+'-'+Date.now()+'.'+ext,b=D().storage.from('restaurantes');const up=await b.upload(path,e.file,{upsert:true,contentType:e.file.type||'image/jpeg'});if(up.error)throw up.error;const u=b.getPublicUrl(path).data.publicUrl+'?v='+Date.now();const r=await D().from('productos_negocio').update({imagen_url:u}).eq('id',id).eq('negocio_id',n.id);if(r.error)throw r.error}catch(err){av=' (la foto no se pudo subir: '+(err.message||err)+')'}}
        else if(e.quitar){const old=(f.P.find(y=>String(y.id)===String(e.id))||{}).imagen_url;cxQuitarImg(old)}
        const cfg=Object.assign({},cxDsCfg(n)),prod=Object.assign({},cfg.prod||{}),nu={};if(e.ds.taper)nu.taper=e.ds.taper;if(e.ds.vaso)nu.vaso=e.ds.vaso;if(e.ds.ex.length)nu.ex=e.ds.ex.slice();
        if(JSON.stringify(nu)!==JSON.stringify(prod[String(id)]||{})){if(Object.keys(nu).length)prod[String(id)]=nu;else delete prod[String(id)];cfg.prod=prod;try{await upd({descartables_config:cfg})}catch(err){av+=' (los descartables no se guardaron)'}}
        f.e=null;(av?mal:ok)('Producto guardado'+av);return cxCargarCarta(f,n)}

      }catch(err){mal('No se pudo completar: '+(err&&err.message||err))}}};
  /* ---------- promociones (banners deslizables de la tienda) ---------- */
  const PM_COL=[['naranja','#C4410C'],['oscuro','#1F1A17'],['verde','#15803D'],['rojo','#B42318'],['morado','#6D28D9']];
  const pmBg=c=>(PM_COL.find(x=>x[0]===c)||PM_COL[0])[1],PM_GR={naranja:'#EC6A2C,#C4410C,#8F2E07',oscuro:'#4A3B32,#1F1A17,#0D0A08',verde:'#2DB765,#15803D,#0B4F25',rojo:'#E5534B,#B42318,#7A1410',morado:'#9668F7,#6D28D9,#43148F'};
  const pmLocal=d=>{const x=new Date(d),p=v=>String(v).padStart(2,'0');return x.getFullYear()+'-'+p(x.getMonth()+1)+'-'+p(x.getDate())+'T'+p(x.getHours())+':'+p(x.getMinutes())};
  const pmFinTxt=t=>{if(!t)return 'Sin fecha de fin';const d=new Date(t);return 'Hasta el '+d.toLocaleDateString('es-PE',{weekday:'short',day:'numeric',month:'short'})+' · '+d.toLocaleTimeString('es-PE',{hour:'numeric',minute:'2-digit'})};
  const pmEstado=x=>{const now=Date.now();if(x.activo===false)return ['Pausada','#6B5E55','#F6EFE9'];if(x.termina&&new Date(x.termina)<=now)return ['Terminada','#B42318','#FDECEA'];if(x.inicia&&new Date(x.inicia)>now)return ['Programada','#8A4B00','#FFF4E5'];return ['Activa','#15803D','#E9F6EE']};
  function pmFotos(x,P){const L0=(P||[]).filter(p=>p.imagen_url&&p.disponible!==false),an=p=>{const a=Number(p.precio_antes);return Number.isFinite(a)&&a>Number(p.precio||0)?a:0};
    const el=x.producto_id?L0.find(p=>String(p.id)===String(x.producto_id)):null,of=L0.filter(p=>an(p)&&p!==el),rs=L0.filter(p=>!an(p)&&p!==el);
    return [el,...of,...rs].filter(Boolean).slice(0,3).map(p=>p.imagen_url)}
  function pmCollage(U){const c=u=>`<i style="display:block;border-radius:12px;border:2px solid rgba(255,255,255,.9);background:#fff url('${E(u)}') center/contain no-repeat"></i>`;
    return `<span style="flex:0 0 110px;align-self:center;height:110px;display:grid;gap:6px;${U.length===3?'grid-template-columns:1.25fr 1fr;grid-template-rows:1fr 1fr':U.length===2?'grid-template-columns:1fr 1fr':'grid-template-columns:1fr'}">${U.map((u,i)=>i===0&&U.length===3?c(u).replace('style="','style="grid-row:span 2;'):c(u)).join('')}</span>`}
  function pmBanner(x,P){const U=pmFotos(x,P),img='';
    return `<div style="display:flex;gap:10px;min-height:130px;padding:14px;border-radius:18px;background:${pmBg(x.color)};background-image:linear-gradient(135deg,${PM_GR[x.color]||PM_GR.naranja});color:#fff;position:relative;overflow:hidden;box-sizing:border-box"><div style="flex:1 1 0%;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:4px">${String(x.subtitulo||'').trim()?`<span style="font-size:13px;font-weight:700;opacity:.92">${E(x.subtitulo)}</span>`:''}<b style="font-size:20px;line-height:1.15;overflow-wrap:anywhere">${E(x.titulo||'Título de la promoción')}</b>${x.termina?`<span style="font-size:12px;font-weight:700;background:rgba(255,255,255,.18);padding:3px 9px;border-radius:999px">${E(pmFinTxt(x.termina))}</span>`:''}${x.producto_id?`<span style="margin-top:auto;background:#fff;color:${x.color==='naranja'||!x.color?'#C4410C':'#1F1A17'};border-radius:999px;padding:6px 13px;font-size:13px;font-weight:800">${E(x.boton||'Ver promo')}</span>`:''}</div></div>`}
  function cxPromos(f,n,h){
    if(!f.PM||f.pmId!==n.id){if(!f.pmCarg){f.pmCarg=true;D().from('promos_banner').select('*').eq('negocio_id',n.id).order('orden',{ascending:true}).order('creado_en',{ascending:false}).then(r=>{f.pmCarg=false;f.PM=r.error?[]:(r.data||[]);f.pmId=n.id;if(r.error)mal('No se pudieron cargar las promociones: '+r.error.message);key='';pintar()})}return {body:h+'<div class="load">Cargando promociones…</div>'}}
    if(!f.P||f.pId!==n.id){if(!f.cargando)cxCargarCarta(f,n)}
    const P=f.P||[];
    if(f.pm){const e=f.pm,inp='height:52px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:inherit;font-size:16px;width:100%;box-sizing:border-box;background:#fff';
      const vis=P.filter(x=>x.disponible!==false);
      h+=`<div class="cd"><div class="lbl">${e.id?'Editar promoción':'Nueva promoción'}</div>
        <div class="fld"><label>Título grande</label><input data-in="cxm:titulo" maxlength="60" value="${E(e.titulo)}" placeholder="Ej. 2x1 en six packs de cerveza"></div>
        <div class="fld"><label>Texto pequeño arriba (opcional)</label><input data-in="cxm:subtitulo" maxlength="50" value="${E(e.subtitulo)}" placeholder="Ej. Solo este fin de semana"></div>
        <div class="fld"><label>Al tocar el banner abre</label><select data-in="cxm:producto_id" style="${inp};font-weight:700"><option value="">La carta del negocio</option>${vis.map(x=>`<option value="${E(x.id)}"${String(e.producto_id)===String(x.id)?' selected':''}>${E(x.nombre||'Producto')}</option>`).join('')}</select></div>
        ${e.producto_id?`<div class="fld"><label>Texto del botón</label><div class="chips" style="flex-wrap:wrap">${['Ver promo','Pedir ya','Lo quiero','Ver oferta'].map(t=>`<button type="button" class="${e.boton===t?'on':''}" data-sa="pmb:${E(t)}">${t}</button>`).join('')}</div></div>`:''}
        <div class="fld"><label>Color</label><div style="display:flex;gap:10px">${PM_COL.map(([k,c])=>`<button type="button" data-sa="pmc:${k}" aria-label="Color ${k}" aria-pressed="${e.color===k}" style="width:44px;height:44px;border-radius:14px;background:${c};border:${e.color===k?'3px solid #FFFFFF;box-shadow:0 0 0 2px '+c:'0'};cursor:pointer"></button>`).join('')}</div></div>
        <div class="fld"><label>¿Hasta cuándo?</label><div class="chips" style="flex-wrap:wrap">${[['hoy','Hoy'],['finde','Este fin de semana'],['7','7 días'],['30','30 días'],['','Sin fecha']].map(([k,t])=>`<button type="button" class="${e.fq===k?'on':''}" data-sa="pmf:${k}">${t}</button>`).join('')}</div><input type="datetime-local" data-in="cxm:fin" value="${E(e.fin)}" style="${inp};margin-top:8px"></div>
        <div class="row" style="align-items:center"><span style="flex:1 1 0%"><b style="display:block">Activa</b><span style="font-size:13px;color:#6B5E55">Apágala para pausarla sin borrarla.</span></span>${tSw(e.activo,'pmon','Promoción activa')}</div></div>
        <div class="cd"><div class="lbl">Así se verá en la tienda</div><div id="pmPrev">${pmBanner(cxPmObj(e),P)}</div></div>`;
      if(e.id)h+=`<button type="button" class="b" style="height:48px;color:#B42318;border-color:#F4C7C3" data-sa="pmx:${E(e.id)}">Eliminar promoción</button>`;
      return {head:top3('Configurar negocios · '+(n.nombre||''),e.id?'Editar promoción':'Nueva promoción'),body:h,foot:`<div class="row"><button type="button" class="b" style="flex:1;height:54px" data-sa="pmback">Cancelar</button><button type="button" class="b o" style="flex:1.6;height:54px;font-size:16px" data-sa="pmsave">Guardar promoción</button></div>`}}
    h+=`<div class="cd"><b style="font-size:16px">Banners de promociones</b><span style="font-size:14px;color:#6B5E55;line-height:1.45">Salen arriba en la tienda (en el inicio y en la carta de este negocio) y pasan solos. Úsalos para 2x1, combos o descuentos.</span><button type="button" class="b o" style="height:50px" data-sa="pm+">Nueva promoción</button></div>`;
    if(!f.PM.length)h+=vacio('Aún no tiene promociones.');
    h+=f.PM.map(x=>{const [t,c,b]=pmEstado(x);return `<div class="cd" style="gap:10px">${pmBanner(x,P)}<div class="row" style="align-items:center;gap:8px"><span style="padding:4px 10px;border-radius:999px;background:${b};color:${c};font-size:13px;font-weight:800">${t}</span><span style="flex:1 1 0%;font-size:13px;color:#6B5E55">${E(pmFinTxt(x.termina))}</span>${tSw(x.activo!==false,'pma:'+x.id,'Activa')}</div><button type="button" class="b" style="height:46px" data-sa="pme:${E(x.id)}">Editar</button></div>`}).join('');
    return {body:h}}
  function cxPmObj(e){let fin=null;if(e.fin){const d=new Date(e.fin);if(!isNaN(d))fin=d.toISOString()}return {titulo:String(e.titulo||'').trim(),subtitulo:String(e.subtitulo||'').trim()||null,boton:e.boton||'Ver promo',producto_id:e.producto_id||null,color:e.color||'naranja',termina:fin,activo:!!e.activo}}
  async function cxPromoOp(f,n,op,arg){const e=f.pm;
    if(op==='pm+'){f.pm={id:null,titulo:'',subtitulo:'',boton:'Ver promo',producto_id:'',color:'naranja',fin:'',fq:'',activo:true};return}
    if(op==='pme'){const x=(f.PM||[]).find(y=>String(y.id)===arg);if(!x)return;f.pm={id:x.id,titulo:x.titulo||'',subtitulo:x.subtitulo||'',boton:x.boton||'Ver promo',producto_id:x.producto_id||'',color:x.color||'naranja',fin:x.termina?pmLocal(x.termina):'',fq:null,activo:x.activo!==false};return}
    if(op==='pma'){const x=(f.PM||[]).find(y=>String(y.id)===arg);if(!x)return;const r=await D().from('promos_banner').update({activo:x.activo===false}).eq('id',x.id);if(r.error)throw r.error;x.activo=x.activo===false;return}
    if(op==='pmback'){f.pm=null;return}
    if(op==='pmx'){if(!(await conf('¿Eliminar esta promoción? Ya no saldrá en la tienda.')))return;const r=await D().from('promos_banner').delete().eq('id',arg);if(r.error)throw r.error;f.pm=null;f.PM=null;ok('Promoción eliminada');return}
    if(!e)return 'no';
    if(op==='pmb'){e.boton=arg;return}
    if(op==='pmc'){e.color=arg;return}
    if(op==='pmon'){e.activo=!e.activo;return}
    if(op==='pmf'){e.fq=arg;if(!arg){e.fin='';return}const d=new Date();if(arg==='finde'){const k=(7-d.getDay())%7;d.setDate(d.getDate()+k)}else if(arg!=='hoy')d.setDate(d.getDate()+Number(arg));d.setHours(23,59,0,0);e.fin=pmLocal(d);return}
    if(op==='pmsave'){const o=cxPmObj(e);if(!o.titulo){mal('Escribe el título de la promoción.');return}if(o.termina&&new Date(o.termina)<=Date.now()){mal('La fecha de fin ya pasó. Elige otra o «Sin fecha».');return}
      const pr=o.producto_id&&(f.P||[]).find(y=>String(y.id)===String(o.producto_id));o.imagen_url=pr&&pr.imagen_url||null;
      const r=e.id?await D().from('promos_banner').update(o).eq('id',e.id):await D().from('promos_banner').insert(Object.assign({negocio_id:n.id,orden:(f.PM||[]).length},o));if(r.error)throw r.error;
      f.pm=null;f.PM=null;ok('Promoción guardada');return}
    return 'no'}
  async function cxCargarCarta(f,n){f.cargando=true;try{const [c,p]=await Promise.all([D().from('categorias_negocio').select('*').eq('negocio_id',n.id),D().from('productos_negocio').select('*').eq('negocio_id',n.id).order('orden',{ascending:true})]);if(c.error)throw c.error;if(p.error)throw p.error;
    f.C=(c.data||[]).sort((a,b)=>(Number(a.orden)||0)-(Number(b.orden)||0)||String(a.nombre||'').localeCompare(String(b.nombre||'')));f.P=p.data||[];f.pId=n.id}catch(e){mal('No se pudo cargar la carta: '+(e.message||e));f.P=[];f.C=[];f.pId=n.id}f.cargando=false;key='';pintar()}
  function cxQuitarImg(u){const m='/storage/v1/object/public/restaurantes/',s=String(u||''),i=s.indexOf(m);if(i<0)return;try{D().storage.from('restaurantes').remove([decodeURIComponent(s.slice(i+m.length).split('?')[0])]).catch(()=>{})}catch(_){}}
  async function cxSubirNeg(f,kind,fl){const k='configurar negocios',c=C2['s:'+k],n=(c.data||[]).find(y=>String(y.id)===String(f.nid));if(!n)return;
    try{const ext=/png/.test(fl.type)?'png':/webp/.test(fl.type)?'webp':'jpg',st=D().storage.from('restaurantes');let path,col;
      if(kind==='yape'){path='yape/'+n.id+'/qr-'+Date.now()+'.'+ext;col='yape_qr_url'}else{path=n.id+'/'+kind+'.'+ext;col=kind==='logo'?'logo_url':'imagen_url'}
      const up=await st.upload(path,fl,{upsert:true,contentType:fl.type,cacheControl:kind==='yape'?'31536000':undefined});if(up.error)throw up.error;
      const u=st.getPublicUrl(path).data.publicUrl+(kind==='yape'?'':'?v='+Date.now());const r=await D().from('negocios').update(col==='imagen_url'?{imagen_url:u,portada_pos:(PdPortada.olvidar(n.id),null)}:{[col]:u}).eq('id',n.id).select('*').maybeSingle();if(r.error)throw r.error;if(r.data)Object.assign(n,r.data);ok('Imagen guardada')}
    catch(e){mal('No se pudo subir la imagen: '+(e.message||e))}key='';pintar()}

  /* --- Horario de Pidemás --- */
  const ORD=['lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
  const h12=t=>{const m=String(t||'').match(/^(\d{1,2}):(\d{2})/);if(!m)return t||'';const h=+m[1];return (h%12||12)+(m[2]!=='00'?':'+m[2]:'')+' '+(h>=12?'p. m.':'a. m.')};
  /* Feriados de Perú para agregarlos con un toque */
  const FERIADOS_PE=[['01-01','Año Nuevo'],['05-01','Día del Trabajo'],['06-07','Batalla de Arica'],['06-29','San Pedro y San Pablo'],['07-23','Día de la Fuerza Aérea'],['07-28','Fiestas Patrias'],['07-29','Fiestas Patrias'],['08-06','Batalla de Junín'],['08-30','Santa Rosa de Lima'],['10-08','Combate de Angamos'],['11-01','Todos los Santos'],['12-08','Inmaculada Concepción'],['12-09','Batalla de Ayacucho'],['12-25','Navidad']];
  const SEMANA_SANTA={2027:['03-25','03-26'],2028:['04-13','04-14'],2029:['03-29','03-30']};
  const ferProx=()=>{const hoy=new Date().toLocaleDateString('en-CA',{timeZone:'America/Lima'}),y=+hoy.slice(0,4),L=[];
    [y,y+1].forEach(a=>{FERIADOS_PE.forEach(([md,n])=>L.push([a+'-'+md,n]));(SEMANA_SANTA[a]||[]).forEach((md,i)=>L.push([a+'-'+md,i?'Viernes Santo':'Jueves Santo']))});
    const lim=new Date(Date.now()+365*864e5).toLocaleDateString('en-CA',{timeZone:'America/Lima'});return L.filter(([f])=>f>=hoy&&f<=lim).sort((a,b)=>a[0]<b[0]?-1:1)};
  const ferNom=f=>{const x=ferProx().find(y=>y[0]===f);return x?x[1]:''};
  /* Los feriados también los usan pidemas.pe y los formularios de servicios (copia en la base) */
  async function horSync(cfg){const r=await D().rpc('horario_cerrados');const db0=Array.isArray(r.data)?r.data:[];const js=cfg.cerrados||[];const U=[...new Set([...js,...db0])].sort();
    if(U.length!==js.length){cfg.cerrados=U;try{cfg=await pdHorario.guardar(cfg)}catch(_){}}
    if(U.length!==db0.length)try{await D().rpc('horario_cerrados_guardar',{p:U})}catch(_){}
    return cfg}
  setTimeout(async()=>{try{if(window.pdHorario){const c=await pdHorario.cargar();await horSync(c)}}catch(_){}},5000);
  SEC['horario']={g:'Más',t:'Horario de Pidemás',
    load:async()=>{let c;try{c=await pdHorario.cargar()}catch(e){c=pdHorario.config}try{c=await horSync(c)}catch(_){}return c},
    v(){const k='horario',c=datos(k,this.load),f=SF[k];if(!c.data)return {body:cargando(c)};if(!f.C)f.C=JSON.parse(JSON.stringify(c.data));const C=f.C,NOM=(window.pdHorario&&pdHorario.NOM)||{};
      let h=U.note('El horario en que la tienda recibe pedidos. Fuera de él, los clientes ven la tienda cerrada.');
      h+=`<div class="cd">${ORD.map(d=>{const x=C.dias[d]||{};const on=x.activo!==false;return `<div class="swr" style="display:flex;align-items:center;gap:12px"><span style="flex:1 1 0%"><b style="display:block;font-size:15px">${E(NOM[d]||d)}</b><span style="font-size:13px;color:#6B5E55">${on?'Pedidos de '+h12(x.abre)+' a '+h12(x.ultimo):'No atendemos'}</span></span><button type="button" role="switch" aria-checked="${on}" aria-label="Atiende el ${E(NOM[d]||d)}" data-sa="dia:${d}" style="position:relative;flex:0 0 52px;width:52px;height:32px;border-radius:999px;border:0;background:${on?'#C4410C':'#EADFD6'};cursor:pointer"><span style="position:absolute;top:3px;left:${on?23:3}px;width:26px;height:26px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 3px rgba(31,26,23,.25)"></span></button></div>${on?`<div class="g2"><div class="fld"><label>Abre</label><input type="time" value="${E(x.abre)}" data-in="hr:${d}:abre"></div><div class="fld"><label>Último pedido</label><input type="time" value="${E(x.ultimo)}" data-in="hr:${d}:ultimo"></div></div>`:''}`}).join('<div style="height:1px;background:#F1E4DA"></div>')}</div>`;
      {const pz=window.pdHorarioPausa?pdHorarioPausa():null,ch=(on,t,k)=>`<button type="button" data-sa="${k}" aria-pressed="${on}" style="height:44px;padding:0 14px;border-radius:12px;border:1.5px solid ${on?'#1F1A17':'#F1E4DA'};background:#FFFFFF;font:inherit;font-size:15px;font-weight:${on?800:600};color:#1F1A17;cursor:pointer">${t}</button>`;
        const box=(t,b)=>`<div class="cd" style="border:1.5px solid #EBB896;gap:10px"><div style="font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A">${t}</div>${b}</div>`;
        if(pz){const p=pdHorario.proxima&&pdHorario.proxima(),hh=new Date(pz.hasta).toLocaleTimeString('es-PE',{timeZone:'America/Lima',hour:'numeric',minute:'2-digit'}),lg=new Date(pz.hasta)-Date.now()>2*864e5;
          h=box('Tienda cerrada ahora',`<span style="font-size:15px;line-height:1.45;color:#1F1A17">${pz.motivo?'Motivo: <b>'+E(pz.motivo)+'</b>. ':''}${lg?'Queda cerrada hasta que la abras.':'Se abre sola a las <b>'+E(hh)+'</b>'+(p&&p.cuando!=='hoy'?' ('+E(p.cuando)+')':'')+'.'}</span><span style="font-size:13px;color:#6B5E55">Los clientes ven la tienda cerrada y no pueden pedir.</span><button type="button" class="b o" style="height:52px" data-sa="pzabrir">Abrir la tienda ahora</button>`)+h}
        else{const mot=f.pzm||'',dur=f.pzd||'';
          h=box('Cerrar la tienda ahora',`<span style="font-size:14px;color:#6B5E55;line-height:1.45">Por lluvia u otro motivo. Los clientes ven la tienda cerrada hasta la hora que elijas.</span><div style="font-size:14px;font-weight:700">Motivo</div><div style="display:flex;flex-wrap:wrap;gap:8px">${['Lluvia','Muchos pedidos','Sin motorizados','Otro'].map(m=>ch(mot===m,m,'pzm:'+m)).join('')}</div>${mot==='Otro'?`<div class="fld"><input value="${E(f.pzo||'')}" data-in="sf:pzo" placeholder="Escribe el motivo" maxlength="60"></div>`:''}<div style="font-size:14px;font-weight:700">¿Por cuánto tiempo?</div><div style="display:flex;flex-wrap:wrap;gap:8px">${[['30','30 min'],['60','1 hora'],['120','2 horas'],['dia','Resto del día'],['ind','Hasta que la abra']].map(x=>ch(dur===x[0],x[1],'pzd:'+x[0])).join('')}</div><button type="button" class="b o" style="height:52px" data-sa="pzcerrar"${mot&&dur?'':' disabled'}>Cerrar la tienda</button>`)+h}}
      h+=`<button type="button" class="b" data-sa="copiar">Copiar el lunes a los demás días</button>`;
      {const hoyK=new Date().toLocaleDateString('en-CA',{timeZone:'America/Lima'}),FP=ferProx().filter(([x])=>!(C.cerrados||[]).includes(x));
      h+=`<div class="cd"><div class="lbl">Feriados y días cerrados</div><span style="font-size:13px;color:#6B5E55;line-height:1.45">Esos días no se reciben pedidos ni se pueden programar: en la tienda, en pidemas.pe y en los formularios de servicios.</span>${(C.cerrados||[]).filter(x=>x>=hoyK).sort().map(x=>`<div class="mv"><span class="tx"><b>${E(new Date(x+'T12:00:00').toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}</b>${ferNom(x)?`<span>${E(ferNom(x))}</span>`:''}</span><button type="button" class="ib" style="width:36px;height:36px;flex:0 0 36px;color:#B42318" data-sa="fdel:${E(x)}" aria-label="Quitar">${IC.x}</button></div>`).join('')}${FP.length?`<div style="font-size:13.5px;font-weight:700;margin-top:4px">Agregar feriado</div><div style="display:flex;flex-wrap:wrap;gap:8px">${FP.slice(0,8).map(([x,n])=>`<button type="button" data-sa="ffer:${E(x)}" style="height:40px;padding:0 12px;border-radius:12px;border:1px solid #E9DFD6;background:#FFFFFF;font:inherit;font-size:13.5px;font-weight:600;color:#1F1A17;cursor:pointer">${E(n)} · ${E(new Date(x+'T12:00:00').toLocaleDateString('es-PE',{day:'numeric',month:'short'}).replace('.',''))}</button>`).join('')}</div>`:''}<div style="font-size:13.5px;font-weight:700;margin-top:4px">Otro día</div><div class="g2"><div class="fld"><input type="date" value="${E(f.fecha||'')}" data-in="sf:fecha" aria-label="Fecha"></div><button type="button" class="b" style="height:54px" data-sa="fadd">${IC.plus}Agregar</button></div><span style="font-size:13px;color:#6B5E55">Recuerda tocar «Guardar horario».</span></div>`}
      h+=`<div class="cd"><div class="lbl">Aviso de último pedido</div><div class="seg" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[15,30,45,60].map(v=>`<button type="button" class="${Number(C.aviso_min)===v?'on':''}" data-sa="av:${v}">${v} min</button>`).join('')}</div><span style="font-size:13px;color:#6B5E55">La tienda muestra «Último pedido» este tiempo antes del cierre.</span></div>`;
      if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
      return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">Guardar horario</button>`}},
    async a(x){const f=SF['horario'],C=f.C,p=x.split(':');f.msg='';
      if(p[0]==='pzm'){f.pzm=p[1];return}
      if(p[0]==='pzd'){f.pzd=p[1];return}
      if(p[0]==='pzcerrar'||p[0]==='pzabrir'){let pz=null;
        if(p[0]==='pzcerrar'){const mot=f.pzm==='Otro'?String(f.pzo||'').trim()||'Otro motivo':f.pzm;if(!mot||!f.pzd){f.msg='Elige el motivo y el tiempo.';return}
          let t=Date.now();if(f.pzd==='dia'){const k=new Date().toLocaleDateString('en-CA',{timeZone:'America/Lima'});t=new Date(k+'T23:59:00-05:00').getTime()}else if(f.pzd==='ind')t+=30*864e5;else t+=Number(f.pzd)*60e3;
          if(!(await (window.pdAdmPregunta||window.pdConfirmar||(q=>Promise.resolve(confirm(q))))('¿Cerrar la tienda ahora por '+mot.toLowerCase()+'?\nLos clientes no podrán hacer pedidos.')))return;
          pz={hasta:new Date(t).toISOString(),motivo:mot}}
        try{const base=pdHorario.config;if(pz)base.pausa=pz;else delete base.pausa;const r=await pdHorario.guardar(base);if(f.C){if(pz)f.C.pausa=pz;else delete f.C.pausa}f.pzm='';f.pzd='';f.pzo='';
          try{const c=datos('horario');if(c)c.data=r}catch(_){}ok(pz?'Tienda cerrada':'Tienda abierta')}catch(e){f.msg='No se pudo guardar: '+(e.message||e)}return}
      if(p[0]==='dia'){const d=C.dias[p[1]];d.activo=d.activo===false;return}
      if(p[0]==='copiar'){const l=C.dias.lunes;ORD.forEach(k=>{if(k!=='lunes'&&C.dias[k].activo!==false){C.dias[k].abre=l.abre;C.dias[k].ultimo=l.ultimo}});return}
      if(p[0]==='fadd'){if(!f.fecha)return;C.cerrados=C.cerrados||[];if(!C.cerrados.includes(f.fecha))C.cerrados.push(f.fecha);f.fecha='';return}
      if(p[0]==='ffer'){C.cerrados=C.cerrados||[];const x=p.slice(1).join(':');if(!C.cerrados.includes(x))C.cerrados.push(x);return}
      if(p[0]==='fdel'){C.cerrados=(C.cerrados||[]).filter(y=>y!==p.slice(1).join(':'));return}
      if(p[0]==='av'){C.aviso_min=+p[1];return}
      if(p[0]==='guardar'){const m=ORD.find(k=>{const d=C.dias[k];return d.activo!==false&&!(d.abre&&d.ultimo&&d.ultimo>d.abre)});if(m){f.msg='Revisa el '+((pdHorario.NOM||{})[m]||m)+': el último pedido debe ser después de la apertura.';return}
        try{await pdHorario.guardar(C);try{const q=await D().rpc('horario_cerrados_guardar',{p:C.cerrados||[]});if(q.error)throw q.error}catch(e2){f.msg='Se guardó el horario, pero no los feriados de los servicios: '+(e2.message||e2);return}ok('Horario guardado. La tienda, pidemas.pe y los servicios ya lo usan.');f.C=null;recargar('horario')}catch(e){f.msg='No se pudo guardar: '+(e.message||e)}}}};

  /* --- Avisos y actividad: separados en Pedidos, Motorizado y Negocio (mismo diseño que el panel del negocio y del motorizado) --- */
  const AVK=e=>[e.k||'',e.id||'',e.t,e.tit].join('|');
  const AVL=()=>{try{return new Set(JSON.parse(localStorage.getItem('pdaAvisosLeidos')||'[]'))}catch(_){return new Set()}};
  SEC['__avisos']={g:'Avisos',t:'Avisos y actividad',rf:1,
    load:async()=>{try{window.pdaAvisos&&await window.pdaAvisos.cargarCaja()}catch(_){}return {t:Date.now()}},
    evs(){const A=window.pdaAvisos;let ev=[];try{ev=(A&&A.eventos()||[]).slice()}catch(_){}
      const lim=Date.now()-48*3600e3;
      /* Tienda = pedidos de negocios que hace el cliente · Servicios = recojos, compras y encomiendas que crea el admin */
      ev=ev.map(x=>{let cat='motorizado';if(x.k==='ped'&&/^(Nuev|Pedido cancelado)/.test(String(x.tit||''))){const o=L().find(y=>String(y.id)===String(x.id)),t=String(x.tit||'');cat=o?(o.negocio_id?'pedidos':'servicios'):(/^Nuevo pedido de tienda/.test(t)?'pedidos':/^Nuev/.test(t)?'servicios':'pedidos')}return Object.assign({},x,{cat})});
      L().forEach(o=>{if(!o.negocio_id)return;const n=NEG(o.negocio_id).nombre||'El negocio',c=String(o.nombre_cliente||'').trim(),sub=ref(o.id)+(c?' · '+c:'');
        const add=(t,tit,s2,ic)=>{if(t>lim)ev.push({cat:'negocio',k:'neg',t,tit,sub:s2,id:o.id,icN:ic})};
        add(T(o.negocio_aceptado_en),n+' aceptó el pedido',sub,'store');
        if(est(o)==='rechazado')add(T(o.rechazado_en||o.actualizado_en||o.creado_en),n+' rechazó el pedido',(o.motivo_cancelacion?'Motivo: '+o.motivo_cancelacion+' · ':'')+sub,'x');
        add(T(o.negocio_pagado_en),'Le pagaste a '+n,'Valor de los productos · '+sub,'cash');
        add(T(o.negocio_cobrado_en),n+' pagó el delivery',M(o.costo_delivery)+' · '+sub,'cash')});
      return ev.sort((a,b)=>b.t-a.t).slice(0,120)},
    v(){const k='__avisos',c=datos(k,this.load),f=SF[k];f.c=f.c||'todos';if(!c.data)return {body:cargando(c)};
      const ev=this.evs(),vis=f.vis||0;const n=x=>x==='todos'?ev.length:ev.filter(e=>e.cat===x).length;
      const CH=[['todos','Todos'],['pedidos','Tienda'],['servicios','Servicios'],['motorizado','Motorizado'],['negocio','Negocio']];
      let h=`<div class="chips">${CH.map(x=>`<button type="button" data-sa="c:${x[0]}" class="${f.c===x[0]?'on':''}">${x[1]}${n(x[0])?' · '+n(x[0]):''}</button>`).join('')}</div>`;
      const Lv=f.c==='todos'?ev:ev.filter(e=>e.cat===f.c);
      /* mismos íconos del menú inferior: Pedidos, Motorizados y Negocios (caja y sueldos son de Motorizados) */
      const lar=t=>String(t||'').length>110||String(t||'').split('\n').length>3;
      const icono=e=>e.cat==='negocio'?IC.nvNeg:e.cat==='pedidos'?IC.nvPed:IC.nvMoto;
      /* etapa actual del pedido: barra corta y nombre de la etapa */
      const ETQ=['Recibido','Asignado','Recojo','En camino','Entregado'];
      const etp=o=>{const s2=est(o);if(/cancel|rechaz|anul/.test(s2))return -1;if(s2==='entregado'||s2==='completado'||s2==='finalizado')return 4;if(s2==='en_camino'||s2==='camino_entrega')return 3;if(/recog|recojo|en_recojo|listo|preparando/.test(s2)&&s2!=='camino_recojo')return 2;if(o.motorizado_id||/asign|acept|camino_recojo/.test(s2))return 1;return 0};
      const seg=e=>{if(!e.id||e.sueldo)return '';const o=L().find(y=>String(y.id)===String(e.id));if(!o)return '';const k2=etp(o);
        if(k2<0)return `<span style="display:flex;align-items:center;gap:8px;margin-top:6px"><i style="font-style:normal;font-size:12.5px;font-weight:800;color:#B42318;background:#FDE8E8;border-radius:999px;padding:2px 9px">Cancelado</i></span>`;
        return `<span style="display:flex;align-items:center;gap:8px;margin-top:7px"><span style="flex:1;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px">${ETQ.map((_,j)=>`<i style="display:block;height:4px;border-radius:2px;background:${j<k2||k2===4?'#15803D':j===k2?'#C4410C':'#EADFD6'}"></i>`).join('')}</span><b style="flex:none;font-size:12.5px;font-weight:800;color:${k2===4?'#15803D':'#9A330A'}">${ETQ[k2]}</b></span>`};
      /* diseño 1: lista compacta en una sola tarjeta; tocar la fila abre el pedido */
      const chip=e=>{if(!e.id||e.sueldo)return '';const o=L().find(y=>String(y.id)===String(e.id));if(!o)return '';const k2=etp(o);const t=k2<0?'Cancelado':ETQ[k2],c=k2<0?'#B42318;background:#FDE8E8':k2===4?'#15803D;background:#E7F4EA':'#9A330A;background:#FBE9DF';return `<i style="font-style:normal;font-size:11.5px;font-weight:700;color:${c};border-radius:999px;padding:1px 8px;white-space:nowrap">${t}</i>`};
      const fila=(e,i)=>{const nu=e.t>vis&&!AVL().has(AVK(e)),tg=(e.sueldo||(e.caja&&!e.id)||e.id)?'ir':'ver',ab=(f.x||{})[AVK(e)];
        return `<button type="button" data-sa="${tg}:${i}" style="all:unset;box-sizing:border-box;width:100%;display:flex;gap:10px;align-items:center;padding:10px 12px;cursor:pointer;${i?'border-top:1px solid #F1E4DA;':''}"><span style="position:relative;flex:0 0 34px;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${e.k==='ocu'&&e.abierta?'#FDE8E8;color:#B42318':'#FBE9DF;color:#C4410C'}">${icono(e)}${nu?'<span style="position:absolute;top:0;right:0;width:9px;height:9px;border-radius:50%;background:#C4410C;border:2px solid #FFFFFF"></span>':''}</span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:1px"><b style="font-size:14px;font-weight:${nu?800:700};color:#1F1A17;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E((window.pdTxt||String)(e.tit))}</b><span style="font-size:12.5px;color:#6B5E55;${ab?'white-space:pre-line':'white-space:nowrap;overflow:hidden;text-overflow:ellipsis'}">${E((window.pdTxt||String)(e.sub||''))}${e.amt?' · '+E(e.amt):''}</span>${e.k==='ocu'&&e.abierta?`<span style="margin-top:5px"><span class="b" style="display:inline-flex;align-items:center;height:32px;padding:0 12px;font-size:13px" data-sa="res:${E(e.id)}">Marcar como resuelto</span></span>`:''}</span><span style="flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px"><small style="font-size:11.5px;color:#6B5E55">${E(fecha(e.t).replace(/^Hoy /,''))}</small>${chip(e)}</span></button>`};
      h+=Lv.length?`<div style="background:#FFFFFF;border:1px solid #F1E4DA;border-radius:18px;overflow:hidden">${Lv.map(fila).join('')}</div>`:'<div class="vac">No hay avisos de las últimas 48 horas.</div>';
      f.L=Lv;return {body:h}},
    async a(x){const f=SF['__avisos'];
      if(x.startsWith('c:')){f.c=x.slice(2);f.ver=null;return}
      if(x==='cer'){f.ver=null;return}
      if(x.startsWith('ver:')){const e=(f.L||[])[+x.slice(4)];if(!e)return;f.x=f.x||{};f.x[AVK(e)]=!f.x[AVK(e)];try{const S2=AVL();S2.add(AVK(e));localStorage.setItem('pdaAvisosLeidos',JSON.stringify([...S2].slice(-400)))}catch(_){}return}
      if(x.startsWith('res:')){const id=x.slice(4);const q=await D().from('pedidos').update({incidencia_resuelta:true}).eq('id',id);if(q.error){mal('No se pudo guardar: '+q.error.message);return}const o=L().find(y=>String(y.id)===String(id));if(o)o.incidencia_resuelta=true;ok('Reporte resuelto');return}
      if(x.startsWith('ir:')){const e=(f.L||[])[+x.slice(3)];if(!e)return;f.ver=null;try{const S2=AVL();S2.add(AVK(e));localStorage.setItem('pdaAvisosLeidos',JSON.stringify([...S2].slice(-400)))}catch(_){}
        if(e.sueldo){try{window.pdAppAdm.ir('sueldo')}catch(_){}return}
        if(e.caja&&!e.id){try{window.pdAppAdm.ir('caja')}catch(_){}return}
        if(e.id&&window.pdAbrirPedidoAdmin)window.pdAbrirPedidoAdmin(e.id)}}};

  /* --- Mi perfil --- */
  SEC['__perfil']={g:'Mi cuenta',t:'Mi perfil',
    load:async()=>{const {data:{session}}=await D().auth.getSession();const uid=session&&session.user&&session.user.id;let p={};if(uid){const r=await D().from('perfiles').select('*').eq('id',uid).maybeSingle();p=r.data||{}}const cfg=await leerCfg();return {uid,email:session&&session.user&&session.user.email,p,wa:(cfg&&cfg.whatsapp_admin)||'986233533'}},
    v(){const k='__perfil',c=datos(k,this.load),f=SF[k];if(f.vista==='clave')return this.clave();if(!c.data)return {body:cargando(c)};const d=c.data;if(f.nom==null){f.nom=d.p.nombre_completo||d.p.nombre||'';f.wa=d.wa;f.p1='';f.p2=''}
      const foto=f.prev||d.p.foto_url||window.__pdAdminFoto||'';
      const CAM='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
      const CAN='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
      let h=`<div class="ph"><label class="avaW" aria-label="Cambiar mi foto"><span class="ava"${foto?` style="background-image:url('${E(foto)}')"`:''}>${foto?'':E(String(f.nom||'A').trim().charAt(0).toUpperCase()||'A')}</span><span class="avaC">${f.subiendo?'…':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>'}</span><input type="file" accept="image/*" data-in="pfoto" style="display:none"${f.subiendo?' disabled':''}></label><div style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:20px;overflow-wrap:anywhere">${E(f.nom||'Pidemás')}</b><span class="pl g" style="margin-top:4px">Pidemás</span></div></div>`;
      h+=`<div class="cd"><div class="lbl">Tus datos</div><div class="fld"><label for="pfN">Tu nombre</label><input id="pfN" maxlength="40" value="${E(f.nom)}" data-in="sf:nom"></div><div class="fld"><label for="pfW">WhatsApp de Pidemás</label><input id="pfW" type="tel" inputmode="numeric" maxlength="15" value="${E(f.wa)}" data-in="sf:wa"></div><span style="font-size:13px;color:#6B5E55">A este número los motorizados envían la guía y clave de las encomiendas y los avisos de problemas.</span><div class="fld"><label>Correo</label><input value="${E(d.email||'')}" disabled></div></div>`;
      h+=`<button type="button" class="tl" data-sa="clave:abrir"><span class="ic">${CAN}</span><span class="tx"><b>Contraseña</b><span>Cambia la clave de tu panel</span></span>${IC.chev}</button>`;
      if(window.PdAvisos)h+=window.PdAvisos.card('data-sa','Suena cuando entra un pedido nuevo.');
      if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
      h+=`<button type="button" class="b o" data-sa="guardar">Guardar cambios</button>`;
      h+=`<button type="button" class="b" style="height:54px;font-size:16px;color:#B42318;border-color:#F4C7C3;background:#FFFFFF" data-a="salir">${IC.logout}Cerrar sesión</button>`;
      return {body:h}},
    /* Cambiar contraseña: página propia, igual que en el panel del negocio */
    clave(){const f=SF['__perfil'],t=f.ver?'text':'password';
      const ojo='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
      const cmp=(id,l,c,ac)=>`<div class="fld"><label for="${id}">${l}</label><input id="${id}" type="${t}" autocomplete="${ac}" maxlength="72" value="${E(f[c]||'')}" data-in="sf:${c}"></div>`;
      let h=`<div class="cd">${cmp('pfP1','Nueva contraseña','p1','new-password')}${cmp('pfP2','Repite la nueva contraseña','p2','new-password')}<button type="button" class="b" style="height:42px" data-sa="clave:ver">${ojo}${f.ver?'Ocultar contraseñas':'Mostrar contraseñas'}</button><span style="font-size:13px;color:#6B5E55">Usa al menos 6 caracteres. Al cambiarla, entrarás con la nueva clave en todos tus teléfonos.</span></div>`;
      if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
      return {head:top3('Seguridad','Cambiar contraseña').replace('data-a="volver"','data-sa="clave:salir"'),body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="clave:guardar">Guardar contraseña</button>`}},
    async a(x){const k='__perfil',f=SF[k],d=C2['s:'+k]&&C2['s:'+k].data;f.msg='';
      if(x.startsWith('avs:')){if(window.PdAvisos)await window.PdAvisos.accion(x.slice(4));return}
      if(x==='foto:quitar'){if(!(await conf('¿Quitar tu foto de perfil?')))return;const uid=d&&d.uid;if(!uid)return;
        const q=await D().from('perfiles').update({foto_url:null}).eq('id',uid).select('id').maybeSingle();if(q.error){f.msg='No se pudo quitar la foto: '+q.error.message;return}
        if(d.p)d.p.foto_url=null;f.prev='';window.__pdAdminFoto='';try{localStorage.setItem('pdAdminFoto','')}catch(_){}ok('Foto eliminada');return}
      if(x==='clave:abrir'){f.vista='clave';f.p0='';f.p1='';f.p2='';f.ver=false;try{history.pushState({pdApp:1,pdClave:1},'')}catch(_){}return}
      if(x==='clave:salir'){f.vista=null;f.p0='';f.p1='';f.p2='';if(history.state&&history.state.pdClave){ignorarPop=true;history.back()}return}
      if(x==='clave:ver'){f.ver=!f.ver;return}
      if(x==='clave:guardar'){const n=String(f.p1||''),r=String(f.p2||'');
        if(n.length<6){f.msg='La nueva contraseña debe tener al menos 6 caracteres.';return}if(n!==r){f.msg='Las contraseñas no coinciden.';return}
        try{await accInvocar('cambiar-mi-password',{password:n})}catch(e){f.msg=e.message||String(e);return}
        f.p0='';f.p1='';f.p2='';f.vista=null;if(history.state&&history.state.pdClave){ignorarPop=true;history.back()}ok('Contraseña actualizada');return}
      if(x==='guardar'){const n=String(f.nom||'').trim();if(!n){f.msg='Escribe tu nombre.';return}const w=String(f.wa||'').replace(/\D/g,'');if(w&&w.length!==9&&w.length!==11){f.msg='El WhatsApp de Pidemás debe tener 9 dígitos.';return}
        if(d.uid){const q=await D().from('perfiles').update({nombre_completo:n}).eq('id',d.uid).select('id').maybeSingle();if(q.error){f.msg='No se pudo guardar: '+q.error.message;return}}
        try{localStorage.setItem('pd_admin_name',n)}catch(_){}window.__pdAdminNombre=n;
        const cfg=await leerCfg();if(cfg&&(cfg.whatsapp_admin||'')!==w){cfg.whatsapp_admin=w;cfg.actualizado_en=new Date().toISOString();try{await guardarCfg(cfg)}catch(e){f.msg='Se guardó tu nombre, pero no el WhatsApp: '+(e.message||e);return}}
        ok('Cambios guardados');recargar(k);f.nom=null;return}
      if(x==='clave'){if(String(f.p1).length<6){f.msg='La contraseña debe tener al menos 6 caracteres.';return}if(f.p1!==f.p2){f.msg='Las dos contraseñas no coinciden.';return}
        try{await accInvocar('cambiar-mi-password',{password:f.p1})}catch(e){f.msg=e.message||String(e);return}f.p1='';f.p2='';ok('Contraseña actualizada')}}};

  /* --- Planilla de sueldos --- */
  SEC['planilla de sueldos']={g:'Control de caja y sueldos',t:'Planilla de sueldos',rf:1,
    load:async()=>{const Sx=window.PdSueldo,key=SF['planilla de sueldos'].k;const [mr,sr,cr]=await Promise.all([D().from('motorizados').select('*').order('nombre_completo'),D().from('control_sueldos').select('*'),D().from('quincenas_cerradas').select('*').eq('periodo',key)]);if(mr.error)throw mr.error;if(sr.error)throw sr.error;
      const by=new Map();(sr.data||[]).forEach(r=>{const k=String(r.motorizado_id);if(!by.has(k))by.set(k,[]);by.get(k).push(r)});
      const F=(mr.data||[]).map(m=>{let res;try{res=Sx.calc(m,by.get(String(m.id))||[])}catch(e){return null}if(!res||!res.ok)return null;const P=res.periods.find(p=>p.key===key);if(!P||(P.earned<0.005&&P.paid<0.005))return null;
        const gas=res.hourly?r2(P.gasTotal):r2(P.gasDays*Sx.GAS),q=(cr.data||[]).find(c=>String(c.motorizado_id)===String(m.id));return {n:m.nombre_completo||'Motorizado',sueldo:r2(P.earned-gas-(P.bono||0)),gas,bono:r2(P.bono||0),ganado:r2(P.earned),desc:r2(P.desc),pag:r2(P.paid),pend:r2(Math.max(0,P.balance)),q}}).filter(Boolean);return {key,F}},
    v(){const k='planilla de sueldos',f=SF[k],Sx=window.PdSueldo;if(!Sx)return {body:'<div class="load">Cargando…</div>'};const hoy=Sx.todayIso(),cur=Sx.periodOf(hoy),prev=Sx.periodOf(Sx.iso(new Date(Sx.parse(cur.start).getTime()-864e5))),prev2=Sx.periodOf(Sx.iso(new Date(Sx.parse(prev.start).getTime()-864e5)));
      f.k=f.k||cur.key;const c=datos(k,this.load);
      let h=`<div class="opts">${[cur,prev,prev2].map(o=>`<button type="button" class="opt${o.key===f.k?' on':''}" data-sa="k:${E(o.key)}"><b>${E(o.label)}</b></button>`).join('')}</div>`;
      if(!c.data||c.data.key!==f.k)return {body:h+cargando(c)};const F=c.data.F,T=x=>r2(F.reduce((s,y)=>s+y[x],0)),lab=([cur,prev,prev2].find(o=>o.key===f.k)||cur).label;
      h+=`<div class="amt"><div class="k">Total ganado</div><div class="n">${M(T('ganado'))}</div><div class="pill">Pendiente de pagar ${M(T('pend'))}</div></div><div class="g2"><div class="kp"><span>Sueldos</span><b>${M(T('sueldo'))}</b></div><div class="kp"><span>Gasolina</span><b>${M(T('gas'))}</b></div><div class="kp"><span>Descuentos</span><b>${M(T('desc'))}</b></div><div class="kp"><span>Pagado</span><b>${M(T('pag'))}</b></div></div>`;
      h+=F.length?F.map(x=>`<div class="cd"><div class="row"><b style="flex:1 1 0%;font-size:16px">${E(x.n)}</b><span class="pl${x.q?' g':' n'}">${x.q?'Cerrada':'Abierta'}</span></div><div class="li"><span>Sueldo</span><b>${M(x.sueldo)}</b></div><div class="li"><span>Gasolina</span><b>${M(x.gas)}</b></div>${x.bono>0?`<div class="li"><span>Bono por pedidos</span><b>${M(x.bono)}</b></div>`:''}<div class="li"><span>Descuentos</span><b>− ${M(x.desc)}</b></div><div class="li"><span>Pagado</span><b>${M(x.pag)}</b></div><div class="li" style="border-top:1px solid #F1E4DA;padding-top:8px"><span>Pendiente</span><b style="font-size:17px">${M(x.pend)}</b></div></div>`).join(''):vacio('Sin sueldos en esta quincena.');
      const csv=['Motorizado;Sueldo;Gasolina;Bono pedidos;Ganado;Descuentos;Pagado;Pendiente;Estado',...F.map(x=>[x.n,x.sueldo,x.gas,x.bono,x.ganado,x.desc,x.pag,x.pend,x.q?(x.q.recibido_conforme_en?'Cerrada - conforme':'Cerrada'):'Abierta'].join(';')),['TOTAL',T('sueldo'),T('gas'),T('bono'),T('ganado'),T('desc'),T('pag'),T('pend'),''].join(';')].join('\n');
      const txt=['*Planilla · '+lab+'*','',...F.map(x=>'*'+x.n+'*: ganado '+M(x.ganado)+' · desc. '+M(x.desc)+' · pagado '+M(x.pag)+' · pendiente '+M(x.pend)),'','*Total ganado: '+M(T('ganado'))+'*','*Total pendiente: '+M(T('pend'))+'*'].join('\n');
      return {body:h,foot:`<div class="btns b2"><a class="b" download="planilla-${E(f.k)}.csv" href="data:text/csv;charset=utf-8,${encodeURIComponent('﻿'+csv)}">${IC.list}Excel (CSV)</a><a class="b g" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">${U.I.wa}Compartir</a></div>`}},
    async a(x){SF['planilla de sueldos'].k=x.slice(2);recargar('planilla de sueldos')}};

  /* --- Solicitudes de afiliación --- */
  const ESTS={nueva:'Nueva',revision:'En revisión',aprobada:'Aprobada',rechazada:'Rechazada'};
  const solMapa=r=>{let la=Number(r.latitud),ln=Number(r.longitud),url=r.maps_url||'';if(!(la&&ln)){const m=String(r.referencia||'').match(/https?:\/\/\S*?q=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);if(m){la=Number(m[1]);ln=Number(m[2]);url=m[0]}}if(!(la&&ln))return null;return {lat:la,lng:ln,url:url||('https://www.google.com/maps?q='+la+','+ln)}};
  SEC['solicitudes de afiliación']={g:'Negocios',t:'Solicitudes de afiliación',rf:1,
    load:async()=>{const r=await D().from('solicitudes_afiliacion').select('*').order('created_at',{ascending:false}).limit(500);if(r.error)throw r.error;return r.data||[]},
    v(){const k='solicitudes de afiliación',c=datos(k,this.load),f=SF[k];f.f=f.f||'nueva';f.ab=f.ab||{};f.nota=f.nota||{};if(!c.data)return {body:cargando(c)};const R=c.data;
      const n={nueva:0,revision:0,aprobada:0,rechazada:0,todas:R.length};R.forEach(r=>{if(n[r.estado]!=null)n[r.estado]++});
      let h=`<div class="chips" style="flex-wrap:wrap">${[['nueva','Nuevas'],['revision','En revisión'],['aprobada','Aprobadas'],['rechazada','Rechazadas'],['todas','Todas']].map(x=>`<button type="button" class="${f.f===x[0]?'on':''}" data-sa="f:${x[0]}">${x[1]} · ${n[x[0]]}</button>`).join('')}</div>`;
      const V=R.filter(r=>f.f==='todas'||r.estado===f.f);
      /* sin enlaces de mapa en el texto (la ubicación va en botones); los textos largos van debajo de su título */
      const par=(a,b)=>{if(b===null||b===undefined||b==='')return '';let v=String(Array.isArray(b)?b.join(', '):b).split(/\s*[·|]\s*/).filter(x=>!/^ubicaci[oó]n\s*:/i.test(x.trim())).join(' · ').replace(/https?:\/\/\S+/g,'').replace(/[\s·,|-]+$/,'').trim();if(!v)return '';
        return v.length>26?`<div style="display:flex;flex-direction:column;gap:2px;padding:6px 0"><span style="font-size:14px;color:#6B5E55">${E(a)}</span><b style="font-size:16px;line-height:1.4;white-space:normal;overflow-wrap:anywhere">${E(v)}</b></div>`:`<div class="li" style="align-items:flex-start"><span>${E(a)}</span><b style="white-space:normal;text-align:right">${E(v)}</b></div>`};
      h+=V.length?V.map(r=>{const ab=!!f.ab[r.id],w=telW(r.rep_celular),u=solMapa(r);
        return `<div class="cd"><div class="row"><span class="ic" style="flex:0 0 44px;width:44px;height:44px;border-radius:12px;background:#FDEBDF;color:#C4410C;display:flex;align-items:center;justify-content:center;font-weight:800">${E((String(r.nombre_negocio||'?').trim()[0]||'?').toUpperCase())}</span><div style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:16px">${E(r.nombre_negocio||'Negocio')}</b><span style="font-size:13px;color:#6B5E55">${E([r.categoria,r.distrito||r.ciudad].filter(Boolean).join(' · '))}</span></div><span class="pl${r.estado==='aprobada'?' g':r.estado==='rechazada'?' r':''}">${E(ESTS[r.estado]||r.estado)}</span></div>
          ${par('Contacto',r.rep_nombre)}${par('Celular',r.rep_celular)}${par('Recibida',fecha(r.created_at))}
          <button type="button" class="b" style="height:42px" data-sa="ab:${E(r.id)}">${ab?'Ocultar detalle':'Ver detalle'}</button>
          ${ab?`<div class="lbl">Negocio</div>${par('Razón social',r.razon_social)}${par('RUC',r.ruc)}${par('Tipo',r.categoria)}${par('Dirección',r.direccion)}${par('Distrito',r.distrito)}${par('Ciudad',r.ciudad)}${par('Referencia',r.referencia)}${par('Redes / web',r.redes)}${u?`<div class="btns b2"><a class="b" style="height:46px" href="${E(u.url)}" target="_blank" rel="noopener">${IC.pin}Ver en el mapa</a><a class="b" style="height:46px" href="https://www.google.com/maps/dir/?api=1&destination=${u.lat},${u.lng}" target="_blank" rel="noopener">Cómo llegar</a></div>`:''}
            <div class="lbl">Representante</div>${par('Nombre',r.rep_nombre)}${par('DNI',r.rep_dni)}${par('Cargo',r.rep_cargo)}${par('Celular',r.rep_celular)}${par('Correo',r.rep_correo)}
            <div class="lbl">Productos</div>${par('Productos',r.productos)}${par('Cantidad en carta',r.num_productos)}${par('Stock aproximado',r.stock_aprox)}${par('Controla inventario',r.maneja_stock)}${par('Fotos / catálogo',r.tiene_fotos)}
            <div class="lbl">Atención</div>${par('Horario',r.horario)}${par('Pedidos por día',r.pedidos_dia)}${par('Preparación',r.tiempo_prep?r.tiempo_prep+' min':'')}${par('Repartidores propios',r.delivery_propio)}${par('Pagos',r.pagos)}${par('Comentarios',r.comentarios)}
            <div class="fld"><label>Notas internas</label><textarea data-in="sf:n_${E(r.id)}" style="width:100%;min-height:80px;border-radius:14px;border:1.5px solid #F1E4DA;padding:12px;font:500 15px PdInter,Inter,sans-serif;box-sizing:border-box">${E(f['n_'+r.id]!=null?f['n_'+r.id]:r.notas_admin||'')}</textarea></div><button type="button" class="b o" style="height:42px" data-sa="nota:${E(r.id)}">Guardar nota</button>`:''}
          ${w?`<a class="b g" style="display:flex;width:100%;box-sizing:border-box;justify-content:center;gap:8px" href="https://wa.me/${w}?text=${encodeURIComponent(['Hola'+(r.rep_nombre?' '+String(r.rep_nombre).split(' ')[0]:'')+' 👋','Te escribimos de *Pidemás* por tu *solicitud de afiliación*.','','Negocio: *'+(r.nombre_negocio||'tu negocio')+'*'].join('\n'))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.65-3.8A9 9 0 1 1 7.6 19.6L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/></svg>Escribir por WhatsApp</a>`:''}
          <div class="lbl" style="margin:4px 0 -2px">Estado de la solicitud</div>
          <div class="btns" style="grid-template-columns:repeat(${[r.estado!=='revision',r.estado!=='rechazada',r.estado!=='aprobada'].filter(Boolean).length||1},minmax(0,1fr))">${r.estado!=='revision'?`<button type="button" class="b" data-sa="est:${E(r.id)}:revision">Revisión</button>`:''}${r.estado!=='rechazada'?`<button type="button" class="b" style="color:#B42318;border-color:#F4C7C3" data-sa="est:${E(r.id)}:rechazada">Rechazar</button>`:''}${r.estado!=='aprobada'?`<button type="button" class="b o" data-sa="est:${E(r.id)}:aprobada">Aprobar</button>`:''}</div>
          <button type="button" class="b o" data-sa="crear:${E(r.id)}">${IC.store}Crear negocio con estos datos</button><button type="button" class="b" style="height:40px;color:#B42318;border:0;background:transparent" data-sa="del:${E(r.id)}">Eliminar solicitud</button></div>`}).join(''):vacio('No hay solicitudes en esta lista.');
      return {body:h}},
    async a(x){const k='solicitudes de afiliación',f=SF[k],R=C2['s:'+k].data,p=x.split(':'),r=R.find(y=>String(y.id)===p[1]);
      if(p[0]==='f'){f.f=p[1];return}if(!r)return;
      if(p[0]==='ab'){f.ab[r.id]=!f.ab[r.id];return}
      const upd=async(cb,msg)=>{const q=await D().from('solicitudes_afiliacion').update(cb).eq('id',r.id);if(q.error){mal('No se pudo guardar el cambio.');return}Object.assign(r,cb);ok(msg)};
      if(p[0]==='est')return upd({estado:p[2]},'Solicitud marcada como '+ESTS[p[2]].toLowerCase());
      if(p[0]==='nota')return upd({notas_admin:String(f['n_'+r.id]??r.notas_admin??'').trim()||null},'Nota guardada');
      if(p[0]==='del'){if(!(await conf('¿Eliminar esta solicitud? No se puede deshacer.')))return;const q=await D().from('solicitudes_afiliacion').delete().eq('id',r.id);if(q.error){mal('No se pudo eliminar.');return}C2['s:'+k].data=R.filter(y=>y!==r);ok('Solicitud eliminada');return}
      if(p[0]==='crear'){const u=solMapa(r);SF['crear negocio']=cnNuevo({nombre:r.nombre_negocio||'',tel:r.rep_celular||'',dir:[r.direccion,r.distrito].filter(Boolean).join(', '),desc:r.productos||'',tiempo:r.tiempo_prep?r.tiempo_prep+' min':'',cat:CATS_NEG.includes(r.categoria)?r.categoria:'',
          maps:u?u.url:'',lat:u?String(u.lat):'',lng:u?String(u.lng):'',correo:String(r.rep_correo||'').trim().toLowerCase()});abrirSec('crear negocio')}}};


  /* --- Por cobrar (Pidemás): pedidos que el motorizado no cobra (Yape o al final) --- */
  const pcMonto=p=>r2((Number(p.total)||0)+(/recojo/i.test(p.tipo_servicio||'')?Number(p.compras_total)||0:0)+(/encomienda/i.test(p.tipo_servicio||'')&&!p.pago_agencia_cobrado_en&&p.tipo_pago_encomienda==='pago_en_agencia'?Number(p.monto_pagado_agencia)||0:0));
  const pcSvc=p=>{const t=String(p.tipo_servicio||'').toLowerCase();return t.includes('compra')?'Compra':t.includes('encomienda')?'Encomienda':t.includes('recojo')?'Recojo y entrega':'Pedido de tienda'};
  /* quién paga: lo que se eligió al crear el pedido (quien envía o quien recibe) */
  const pcRecibe=p=>String(p.quien_paga||'').toLowerCase()==='recibe'&&!!(p.nombre_receptor||p.telefono_receptor);
  const pcNom=p=>String((pcRecibe(p)?p.nombre_receptor:'')||p.nombre_cliente||p.nombre_remitente||'Cliente').trim();
  const pcTel=p=>dig((pcRecibe(p)?p.telefono_receptor:'')||p.telefono_cliente||p.telefono_remitente||p.telefono_receptor||'').replace(/^51(?=9\d{8}$)/,'');
  const pcKey=p=>p.negocio_id?'n:'+p.negocio_id:p.cliente_id&&!pcRecibe(p)?'c:'+p.cliente_id:pcTel(p)?'t:'+pcTel(p):'x:'+pcNom(p).toLowerCase();
  const pcMet={yape:'Yape',efectivo:'Efectivo',transferencia:'Transferencia',otro:'Otro',anterior:'Antes del cambio'};
  SEC['por cobrar pidemas']={g:'Control de caja y sueldos',t:'Por cobrar (Pidemás)',rf:1,
    load:async()=>{const C='id,tipo_servicio,estado,nombre_cliente,nombre_remitente,telefono_cliente,telefono_remitente,quien_paga,nombre_receptor,telefono_receptor,negocio_id,cliente_id,total,subtotal,costo_delivery,compras_total,metodo_pago,pago_servicio_momento,tipo_pago_encomienda,monto_pagado_agencia,pago_agencia_cobrado_en,creado_en,entregado_en,pidemas_cobrado_en,pidemas_cobro_metodo,pidemas_cobro_ref';
      const [a,b]=await Promise.all([D().from('pedidos').select(C).eq('cobra','pidemas').is('empresa_id',null).is('pidemas_cobrado_en',null).not('estado','in','(cancelado,rechazado)').order('creado_en',{ascending:false}).limit(500),
        D().from('pedidos').select(C).eq('cobra','pidemas').is('empresa_id',null).gte('pidemas_cobrado_en',new Date(Date.now()-14*864e5).toISOString()).order('pidemas_cobrado_en',{ascending:false}).limit(300)]);
      if(a.error)throw a.error;return {P:a.data||[],H:(b.data||[]).filter(p=>p.pidemas_cobro_metodo!=='anterior')}},
    v(){const k='por cobrar pidemas',c=datos(k,this.load),f=SF[k]=SF[k]||{};f.f=f.f||'pend';f.ab=f.ab||{};f.met=f.met||{};if(!c.data)return {body:cargando(c)};const {P,H}=c.data;
      const G=new Map();P.forEach(p=>{const q=pcKey(p);if(!G.has(q))G.set(q,{k:q,nom:pcNom(p),tel:pcTel(p),L:[]});G.get(q).L.push(p)});
      const GS=[...G.values()].map(g=>Object.assign(g,{tot:r2(g.L.reduce((a,p)=>a+pcMonto(p),0)),ent:g.L.filter(p=>est(p)==='entregado').length})).sort((a,b)=>b.tot-a.tot);
      const tot=r2(GS.reduce((a,g)=>a+g.tot,0));
      let h=`<div class="amt"><div class="k">Por cobrar</div><div class="n">${M(tot)}</div><div class="pill">${P.length} pedido${P.length===1?'':'s'} · ${GS.length} cliente${GS.length===1?'':'s'}</div></div>`;
      h+=`<div class="chips"><button type="button" class="${f.f==='pend'?'on':''}" data-sa="f:pend">Pendientes · ${P.length}</button><button type="button" class="${f.f==='hist'?'on':''}" data-sa="f:hist">Cobrados (14 días) · ${H.length}</button></div>`;
      h+=`<div style="font-size:13.5px;color:#6B5E55;line-height:1.45;margin:-2px 2px 2px">Aquí están los pedidos que el motorizado no cobra: el cliente le paga a Pidemás por Yape o al final.</div>`;
      if(f.f==='hist'){h+=H.length?`<div class="cd">${H.map(p=>`<div class="rowb" style="cursor:default"><span class="tx"><b>${E(pcNom(p))} · ${E(ref(p.id))}</b><span>${E(pcSvc(p))} · ${E(pcMet[p.pidemas_cobro_metodo]||p.pidemas_cobro_metodo||'')}${p.pidemas_cobro_ref?' · '+E(p.pidemas_cobro_ref):''} · ${E(fecha(p.pidemas_cobrado_en))}</span></span><b style="white-space:nowrap">${M(pcMonto(p))}</b><button type="button" class="b" style="height:36px;width:auto;padding:0 10px;font-size:13px" data-sa="undo:${E(p.id)}">Deshacer</button></div>`).join('')}</div>`:vacio('Todavía no hay cobros registrados aquí.');return {body:h}}
      if(!GS.length)return {body:h+vacio('No hay nada por cobrar. Todo al día.')};
      h+=GS.map(g=>{const ab=!!f.ab[g.k],w=telW(g.tel),met=f.met[g.k]||'yape';
        const msg=['*pidemas.pe*','Hola'+(g.nom?' '+g.nom.split(' ')[0]:'')+', tienes '+(g.L.length===1?'un pago pendiente':g.L.length+' pagos pendientes')+':',...g.L.map(p=>'• '+pcSvc(p)+' '+ref(p.id)+' · '+M(pcMonto(p))),'*Total: '+M(g.tot)+'*',...yapeTxt(),'Envíanos la captura por aquí. ¡Gracias!'].join('\n');
        return `<div class="cd"><button type="button" class="rowb" data-sa="ab:${E(g.k)}" style="border:0;background:none;padding:0;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer"><span class="tx"><b>${E(g.nom)}</b><span>${g.L.length} pedido${g.L.length===1?'':'s'}${g.ent<g.L.length?' · '+(g.L.length-g.ent)+' en curso':''}${g.tel?' · '+E(g.tel):''}</span></span><b style="font-size:17px;white-space:nowrap">${M(g.tot)}</b></button>
          ${ab?`<div>${g.L.map(p=>`<div class="rowb" style="cursor:default"><span class="tx"><b>${E(pcSvc(p))} · ${E(ref(p.id))}</b><span>${E(fch(p.entregado_en||p.creado_en))} · ${est(p)==='entregado'?'Entregado':'En curso'} · ${String(p.pago_servicio_momento||'')==='al_final'?'Al final':'Yape'}</span></span><b style="white-space:nowrap">${M(pcMonto(p))}</b><button type="button" class="b" style="height:36px;width:auto;padding:0 10px;font-size:13px" data-sa="uno:${E(g.k)}:${E(p.id)}">Cobrado</button></div>`).join('')}</div>
            <div class="lbl" style="margin:6px 0 -2px">¿Cómo te pagó?</div><div class="chips" style="flex-wrap:wrap">${['yape','efectivo','transferencia'].map(m=>`<button type="button" class="${met===m?'on':''}" data-sa="met:${E(g.k)}:${m}">${pcMet[m]}</button>`).join('')}</div>
            <div class="fld" style="margin:0"><label for="pcOp${E(g.k)}">N.º de operación o nota <small>(opcional)</small></label><input id="pcOp${E(g.k)}" data-in="sf:op_${E(g.k)}" value="${E(f['op_'+g.k]||'')}" placeholder="Ej. 12345678" maxlength="60"></div>
            <button type="button" class="b o" style="height:48px" data-sa="todo:${E(g.k)}">Marcar todo cobrado · ${M(g.tot)}</button>`:''}
          ${w?`<a class="b g" style="display:flex;width:100%;box-sizing:border-box;justify-content:center;gap:8px;height:44px;align-items:center" href="https://wa.me/${w}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Recordar por WhatsApp</a>`:''}
          ${ab?'':`<button type="button" class="b" style="height:42px" data-sa="ab:${E(g.k)}">Ver pedidos y marcar cobrado</button>`}</div>`}).join('');
      return {body:h}},
    async a(x){const k='por cobrar pidemas',f=SF[k],c=C2['s:'+k],p=x.split(':');if(!c||!c.data)return;
      if(p[0]==='f'){f.f=p[1];return}
      const gk=p[1]+':'+p[2];
      if(p[0]==='ab'){f.ab[gk]=!f.ab[gk];return}
      if(p[0]==='met'){f.met[gk]=p[3];return}
      if(p[0]==='undo'){const id=p.slice(1).join(':');if(!(await conf('¿Deshacer este cobro? El pedido vuelve a «Por cobrar».')))return;const q=await D().rpc('pidemas_cobro_deshacer',{p_id:id});if(q.error){mal('No se pudo deshacer: '+q.error.message);return}ok('Cobro deshecho');recargar(k);return}
      const L=c.data.P.filter(y=>pcKey(y)===gk);if(!L.length)return;
      const ids=p[0]==='uno'?[p.slice(3).join(':')]:L.map(y=>y.id);const sel=L.filter(y=>ids.includes(y.id));const tot=r2(sel.reduce((a,y)=>a+pcMonto(y),0));const met=f.met[gk]||'yape';
      if(!(await conf('¿Marcar como cobrado '+M(tot)+' de '+pcNom(sel[0])+' ('+sel.length+' pedido'+(sel.length===1?'':'s')+') por '+pcMet[met]+'?')))return;
      const q=await D().rpc('pidemas_cobrar',{p_ids:ids,p_metodo:met,p_ref:String(f['op_'+gk]||'').trim()||null});
      if(q.error){mal('No se pudo registrar: '+q.error.message);return}
      f['op_'+gk]='';ok('Cobro registrado · '+M(tot));recargar(k)}};

  /* --- Postulantes a motorizado (pidemas.pe/trabaja) --- */
  SEC['postulantes motorizados']={g:'Motorizados',t:'Postulantes a motorizado',rf:1,
    load:async()=>{const r=await D().from('postulaciones_motorizados').select('*').order('created_at',{ascending:false}).limit(500);if(r.error)throw r.error;return r.data||[]},
    v(){const k='postulantes motorizados',c=datos(k,this.load),f=SF[k];f.f=f.f||'nueva';f.ab=f.ab||{};if(!c.data)return {body:cargando(c)};const R=c.data;
      const n={nueva:0,revision:0,aprobada:0,rechazada:0,todas:R.length};R.forEach(r=>{if(n[r.estado]!=null)n[r.estado]++});
      const SN=v=>v==='si'?'Sí':v==='no'?'No':v==='tramite'?'En trámite':(v||'');
      const par=(a,b)=>b===null||b===undefined||b===''?'':`<div class="li" style="align-items:flex-start"><span>${E(a)}</span><b style="white-space:normal;text-align:right">${E(b)}</b></div>`;
      let h=`<div class="chips" style="flex-wrap:wrap">${[['nueva','Nuevas'],['revision','En revisión'],['aprobada','Aprobadas'],['rechazada','Rechazadas'],['todas','Todas']].map(x=>`<button type="button" class="${f.f===x[0]?'on':''}" data-sa="f:${x[0]}">${x[1]} · ${n[x[0]]}</button>`).join('')}</div>`;
      const V=R.filter(r=>f.f==='todas'||r.estado===f.f);
      h+=V.length?V.map(r=>{const ab=!!f.ab[r.id],w=telW(r.celular);
        return `<div class="cd"><div class="row"><span class="ic" style="flex:0 0 44px;width:44px;height:44px;border-radius:12px;background:#FDEBDF;color:#C4410C;display:flex;align-items:center;justify-content:center;font-weight:800">${E((String(r.nombre||'?').trim()[0]||'?').toUpperCase())}</span><div style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:16px">${E(r.nombre||'Postulante')}</b><span style="font-size:13px;color:#6B5E55">${E([r.edad?r.edad+' años':'',r.distrito].filter(Boolean).join(' · '))}</span></div><span class="pl${r.estado==='aprobada'?' g':r.estado==='rechazada'?' r':''}">${E(ESTS[r.estado]||r.estado)}</span></div>
          ${par('Celular',r.celular)}${par('Moto propia',SN(r.moto_propia))}${par('Licencia',SN(r.licencia))}${par('Recibida',fecha(r.created_at))}
          <button type="button" class="b" style="height:42px" data-sa="ab:${E(r.id)}">${ab?'Ocultar detalle':'Ver detalle'}</button>
          ${ab?`${par('DNI',r.dni)}${par('SOAT vigente',SN(r.soat))}${par('Celular con internet',SN(r.smartphone))}${par('Experiencia en delivery',SN(r.experiencia))}${par('Horario',r.disponibilidad)}${par('Días',r.dias)}${par('Comentarios',r.comentarios)}
            <div class="fld"><label>Notas internas</label><textarea data-in="sf:n_${E(r.id)}" style="width:100%;min-height:80px;border-radius:14px;border:1.5px solid #F1E4DA;padding:12px;font:500 15px PdInter,Inter,sans-serif;box-sizing:border-box">${E(f['n_'+r.id]!=null?f['n_'+r.id]:r.notas_admin||'')}</textarea></div><button type="button" class="b o" style="height:42px" data-sa="nota:${E(r.id)}">Guardar nota</button>`:''}
          ${w?`<a class="b g" style="display:flex;width:100%;box-sizing:border-box;justify-content:center;gap:8px" href="https://wa.me/${w}?text=${encodeURIComponent(['Hola'+(r.nombre?' '+String(r.nombre).split(' ')[0]:''),'Te escribimos de *Pidemás* por tu *postulación como motorizado*.'].join('\n'))}" target="_blank" rel="noopener">Escribir por WhatsApp</a>`:''}
          <div class="lbl" style="margin:4px 0 -2px">Estado</div>
          <div class="btns" style="grid-template-columns:repeat(${[r.estado!=='revision',r.estado!=='rechazada',r.estado!=='aprobada'].filter(Boolean).length||1},minmax(0,1fr))">${r.estado!=='revision'?`<button type="button" class="b" data-sa="est:${E(r.id)}:revision">Revisión</button>`:''}${r.estado!=='rechazada'?`<button type="button" class="b" style="color:#B42318;border-color:#F4C7C3" data-sa="est:${E(r.id)}:rechazada">Rechazar</button>`:''}${r.estado!=='aprobada'?`<button type="button" class="b o" data-sa="est:${E(r.id)}:aprobada">Aprobar</button>`:''}</div>
          <button type="button" class="b" style="height:40px;color:#B42318;border:0;background:transparent" data-sa="del:${E(r.id)}">Eliminar postulación</button></div>`}).join(''):vacio('No hay postulantes en esta lista.');
      return {body:h}},
    async a(x){const k='postulantes motorizados',f=SF[k],R=C2['s:'+k].data,p=x.split(':'),r=R.find(y=>String(y.id)===p[1]);
      if(p[0]==='f'){f.f=p[1];return}if(!r)return;
      if(p[0]==='ab'){f.ab[r.id]=!f.ab[r.id];return}
      const upd=async(cb,msg)=>{const q=await D().from('postulaciones_motorizados').update(cb).eq('id',r.id);if(q.error){mal('No se pudo guardar el cambio.');return}Object.assign(r,cb);ok(msg)};
      if(p[0]==='est')return upd({estado:p[2]},'Postulación marcada como '+ESTS[p[2]].toLowerCase());
      if(p[0]==='nota')return upd({notas_admin:String(f['n_'+r.id]??r.notas_admin??'').trim()||null},'Nota guardada');
      if(p[0]==='del'){if(!(await conf('¿Eliminar esta postulación? No se puede deshacer.')))return;const q=await D().from('postulaciones_motorizados').delete().eq('id',r.id);if(q.error){mal('No se pudo eliminar.');return}C2['s:'+k].data=R.filter(y=>y!==r);ok('Postulación eliminada');return}}};

  /* --- Códigos de descuento --- */
  const dcSt=p=>{if(p.activo!==true)return 'Inactivo';const now=Date.now(),i=p.fecha_inicio?Date.parse(p.fecha_inicio):null,f=p.fecha_fin?Date.parse(p.fecha_fin):null;if(i&&now<i)return 'Programado';if(f&&now>f)return 'Vencido';const mx=Number(p.max_usos||0);if(mx>0&&Number(p.usos||0)>=mx)return 'Agotado';return 'Activo'};
  const pad2=n=>String(n).padStart(2,'0'),toLoc=v=>{if(!v)return '';const d=new Date(v);if(isNaN(d))return '';return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())+'T'+pad2(d.getHours())+':'+pad2(d.getMinutes())},fromLoc=v=>{if(!v)return null;const d=new Date(v);return isNaN(d)?null:d.toISOString()};
  SEC['códigos de descuento']={g:'Más',t:'Códigos de descuento',rf:1,
    load:async()=>{const r=await D().from('codigos_delivery').select('*');if(r.error)throw r.error;return (r.data||[]).sort((a,b)=>(Date.parse(b.creado_en||b.created_at||b.fecha_inicio||0)||0)-(Date.parse(a.creado_en||a.created_at||a.fecha_inicio||0)||0))},
    v(){const k='códigos de descuento',c=datos(k,this.load),f=SF[k];f.fl=f.fl||'todos';
      if(f.ed)return this.form();if(!c.data)return {body:cargando(c)};const R=c.data,S2=R.map(dcSt);
      let h='';
      h+=`<div class="chips" style="flex-wrap:wrap">${[['todos','Todos'],['Activo','Activos'],['Programado','Programados'],['fin','Vencidos'],['Inactivo','Apagados']].map(x=>`<button type="button" class="${f.fl===x[0]?'on':''}" data-sa="fl:${x[0]}">${x[1]}</button>`).join('')}</div>`;
      const L2=R.filter((p,i)=>f.fl==='todos'||(f.fl==='fin'?['Vencido','Agotado'].includes(S2[i]):S2[i]===f.fl));
      h+=L2.length?L2.map(p=>{const s=dcSt(p),mx=Number(p.max_usos||0),u=Number(p.usos||0);
        return `<div class="cd" style="${s==='Activo'||s==='Programado'?'':'opacity:.7'}"><div class="row"><span style="font:800 18px PdInter,Inter,monospace;letter-spacing:.06em;padding:6px 12px;border-radius:10px;border:1.5px dashed #C4410C;color:#9A330A">${E(p.codigo)}</span><span style="flex:1"></span><span class="pl${s==='Activo'?' g':s==='Programado'?'':' r'}">${E(s)}</span></div>
          <b style="font-size:17px">${p.tipo==='porcentaje'?Number(p.valor||0).toFixed(0)+'% del delivery':M(p.valor)+' menos en el delivery'}</b>
          <span style="font-size:13px;color:#6B5E55">${Number(p.compra_minima||0)>0?'Compra mínima '+M(p.compra_minima):'Sin compra mínima'} · ${p.fecha_fin?(s==='Vencido'?'Venció el ':'Hasta el ')+E(dtl(p.fecha_fin)):'Sin vencimiento'} · usado ${u}${mx>0?' de '+mx:''} ${u===1?'vez':'veces'}</span>
          ${mx>0?`<div class="bar"><s style="width:${Math.min(100,u/mx*100)}%"></s></div>`:''}
          <div class="row"><button type="button" role="switch" aria-checked="${p.activo===true}" aria-label="Encender código" data-sa="sw:${E(p.id)}" style="position:relative;flex:0 0 52px;width:52px;height:32px;border-radius:999px;border:0;background:${p.activo===true?'#C4410C':'#EADFD6'};cursor:pointer"><span style="position:absolute;top:3px;left:${p.activo===true?23:3}px;width:26px;height:26px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 3px rgba(31,26,23,.25)"></span></button><span style="flex:1 1 0%;font-size:14px;color:#6B5E55">${p.activo===true?'Encendido':'Apagado'}</span><button type="button" class="b" style="height:38px;padding:0 12px" data-sa="ed:${E(p.id)}">Editar</button><button type="button" class="b" style="height:38px;padding:0 12px;color:#B42318;border-color:#F4C7C3" data-sa="del:${E(p.id)}">Eliminar</button></div></div>`}).join(''):vacio(R.length?'No hay códigos en este filtro.':'Todavía no hay códigos. Crea el primero.');
      return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="nuevo">${IC.plus}Nuevo código</button>`}},
    form(){const f=SF['códigos de descuento'],e=f.ed;const v=Number(e.valor)||0,mn=Number(e.minimo)||0,mx=Number(e.max)||0;
      let h=`<div class="cd"><div class="fld"><label>Código</label><div class="row"><input style="flex:1;text-transform:uppercase;font-weight:800;letter-spacing:.05em" maxlength="20" placeholder="EJ. ENVIOGRATIS" value="${E(e.codigo)}" data-in="dc:codigo"><button type="button" class="b" style="height:54px;padding:0 14px" data-sa="gen">Generar</button></div></div>
        <div class="fld"><label>Tipo de descuento</label><div class="seg" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button type="button" class="${e.tipo!=='porcentaje'?'on':''}" data-sa="tp:fijo">Monto (S/)</button><button type="button" class="${e.tipo==='porcentaje'?'on':''}" data-sa="tp:porcentaje">Porcentaje (%)</button></div></div>
        <div class="g2"><div class="fld"><label>${e.tipo==='porcentaje'?'Descuento (%)':'Descuento (S/)'}</label><input inputmode="decimal" placeholder="0.00" value="${E(e.valor)}" data-in="dc:valor"></div><div class="fld"><label>Compra mínima (S/)</label><input inputmode="decimal" placeholder="0 = sin mínimo" value="${E(e.minimo)}" data-in="dc:minimo"></div></div>
        <div class="fld"><label>Máximo de usos</label><input inputmode="numeric" placeholder="0 = ilimitado" value="${E(e.max)}" data-in="dc:max"></div></div>
        <div class="cd"><div class="fld"><label>Desde</label><input type="datetime-local" value="${E(e.ini)}" data-in="dc:ini"></div><div class="fld"><label>Hasta</label><input type="datetime-local" value="${E(e.fin)}" data-in="dc:fin"></div><div class="grid4">${[[1,'Solo hoy'],[7,'7 días'],[30,'30 días'],[0,'Sin fin']].map(x=>`<button type="button" data-sa="q:${x[0]}">${x[1]}</button>`).join('')}</div></div>`;
      h+=`<div class="note" style="display:block;padding:12px 14px;border-radius:14px;background:#FFF4EC;font-size:14px;line-height:1.5">Con <b>${E((e.codigo||'CÓDIGO').toUpperCase())}</b> el cliente obtiene <b>${e.tipo==='porcentaje'?(v||0)+'% de descuento':M(v)+' menos'}</b> en el delivery${mn>0?' en compras desde <b>'+M(mn)+'</b>':''}${e.fin?' hasta el <b>'+E(dtl(e.fin))+'</b>':' sin fecha de vencimiento'}. ${mx>0?'Se puede usar <b>'+mx+'</b> veces.':'Usos ilimitados.'}</div>`;
      if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
      return {body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-sa="guardar">${e.id?'Guardar cambios':'Crear código'}</button><button type="button" class="b" style="height:46px" data-sa="cancel">Cancelar</button>`}},
    async a(x){const k='códigos de descuento',f=SF[k],R=(C2['s:'+k]||{}).data||[],p=x.split(':');f.msg='';
      if(p[0]==='fl'){f.fl=p[1];return}
      if(p[0]==='nuevo'){f.ed={id:'',codigo:'',tipo:'fijo',valor:'',minimo:'',max:'',ini:toLoc(new Date()),fin:''};return}
      if(p[0]==='ed'){const r=R.find(y=>String(y.id)===p[1]);if(r)f.ed={id:r.id,codigo:r.codigo,tipo:r.tipo==='porcentaje'?'porcentaje':'fijo',valor:Number(r.valor||0),minimo:Number(r.compra_minima)>0?Number(r.compra_minima):'',max:Number(r.max_usos)>0?Number(r.max_usos):'',ini:toLoc(r.fecha_inicio),fin:toLoc(r.fecha_fin)};return}
      if(p[0]==='cancel'){f.ed=null;return}
      if(p[0]==='gen'){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='PIDE';for(let i=0;i<4;i++)s+=A[Math.floor(Math.random()*A.length)];f.ed.codigo=s;return}
      if(p[0]==='tp'){f.ed.tipo=p[1];return}
      if(p[0]==='q'){const n=+p[1],now=new Date();if(!f.ed.ini)f.ed.ini=toLoc(now);if(!n)f.ed.fin='';else{const d=new Date(now);d.setDate(d.getDate()+n-1);d.setHours(23,59,0,0);f.ed.fin=toLoc(d)}return}
      if(p[0]==='sw'){const r=R.find(y=>String(y.id)===p[1]);if(!r)return;const q=await D().from('codigos_delivery').update({activo:r.activo!==true}).eq('id',r.id);if(q.error){mal('No se pudo cambiar: '+q.error.message);return}r.activo=r.activo!==true;return}
      if(p[0]==='del'){const r=R.find(y=>String(y.id)===p[1]);if(!r||!(await conf('¿Eliminar el código '+r.codigo+'? Los clientes ya no podrán usarlo.')))return;const q=await D().from('codigos_delivery').delete().eq('id',r.id);if(q.error){mal('No se pudo eliminar: '+q.error.message);return}recargar(k);return}
      if(p[0]==='guardar'){const e=f.ed,codigo=String(e.codigo||'').trim().toUpperCase(),valor=Number(String(e.valor).replace(',','.')),minimo=Number(String(e.minimo||0).replace(',','.'))||0,max=Math.floor(Number(e.max)||0),ini=fromLoc(e.ini),fin=fromLoc(e.fin);
        if(!/^[A-Z0-9_-]{3,20}$/.test(codigo)){f.msg='El código debe tener de 3 a 20 letras o números, sin espacios.';return}if(!(valor>0)){f.msg='Escribe un descuento mayor que 0.';return}if(e.tipo==='porcentaje'&&valor>100){f.msg='El porcentaje no puede pasar de 100%.';return}
        if(minimo<0||max<0){f.msg='Los valores no pueden ser negativos.';return}if(ini&&fin&&Date.parse(ini)>Date.parse(fin)){f.msg='La fecha «Hasta» debe ser después de «Desde».';return}if(R.some(r=>r.codigo===codigo&&String(r.id)!==String(e.id))){f.msg='Ya existe un código '+codigo+'.';return}
        const pl={codigo,tipo:e.tipo,valor:r2(valor),compra_minima:r2(minimo),max_usos:max,fecha_inicio:ini,fecha_fin:fin};
        const q=e.id?await D().from('codigos_delivery').update(pl).eq('id',e.id):await D().from('codigos_delivery').insert({...pl,usos:0,activo:true});if(q.error){f.msg='No se pudo guardar: '+q.error.message;return}
        ok(e.id?'Código actualizado':'Código creado');f.ed=null;recargar(k)}}};

  /* =============== PÁGINAS DE SIEMPRE (marco) =============== */
  const DLG='#pdDlg,#pdpeVelo,#pfSheet,#pdYNOv,#pdmmVelo,#pdsmVelo,pd-ventana';
  function paginaVieja(){
    const pm=$('pdmModal');if(pm&&!pm.hidden&&pm.getClientRects().length)return pm.querySelector('.m-card')||pm;
    const hs=$('pdhSheet');if(hs&&!hs.hidden&&hs.getClientRects().length)return hs.querySelector('.h-sheetCard')||hs;
    for(const h of document.querySelectorAll('[data-pdm-hoja]')){if(h.closest(DLG)||h.closest('#pdFhHoja,#pdSelHoja')||!h.getClientRects().length)continue;const c=getComputedStyle(h);if(c.visibility==='hidden'||+c.opacity<0.05)continue;const rr=h.getBoundingClientRect();if(rr.width<200||rr.bottom<=0||rr.top>=innerHeight-60)continue;if(rr.height<160&&!h.closest('[data-pdm-velo]')&&!h.__pdmVelo)continue;if(h.closest('#appView')&&!h.closest('#pdmModal,#pdhSheet'))continue;return h}
    return null;
  }
  function tituloDe(h){const t=h.querySelector('[data-pdm-titulo],#pdmTitle,.h-head strong,[data-pdm-cab] strong,[data-pdm-cab] h2,[data-pdm-cab] h3');return ((t||{}).textContent||h.getAttribute('aria-label')||ultimo||'').trim()}
  function cerrarVieja(){pagHasta=0;
    const h=paginaVieja();if(!h)return;
    if(movido){volverLista();return}
    if(h.closest('#pdmModal')&&window.__pdmClose){window.__pdmClose();return}
    const b=h.querySelector('[data-pdm-cab] :is([data-pdm-cerrar],[data-close],[aria-label^="Cerrar"],.m-x,.h-x)')||h.querySelector('[data-pdm-cerrar],[aria-label^="Cerrar"],.h-x,.m-x,[data-close]');
    if(b){b.click();return}
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  }
  function pintarTop(h){
    if(!topH){topH=document.createElement('pd-app-adm-top');const w=$('pdAppShell');w.appendChild(topH);topR=topH.attachShadow({mode:'open'});
      topR.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;if(a.dataset.a==='volver')cerrarVieja();else if(a.dataset.a==='rf'){const r=paginaVieja();const b=r&&r.querySelector('.m-rf,[aria-label="Actualizar"]');if(b)b.click()}})}
    topH.style.display='';
    const hayRf=!!h.querySelector('[data-pdm-cab] .m-rf:not([hidden]),.m-head .m-rf:not([hidden])');
    const tt=movido?'Pedido '+ref(movido.id):tituloDe(h)||'Sección';
    const k=kick+'|'+tt+'|'+hayRf;if(k===keyTop)return;keyTop=k;
    topR.innerHTML=`<style>${PdPasos.css}${window.__BKU||''}:host{bottom:auto!important;height:auto!important;z-index:2147482600}.app{position:relative;inset:auto;overflow:visible;background:transparent}.back2,.ib{width:44px;height:44px;flex:0 0 44px;border-radius:12px;border:1px solid #F1E4DA;background:#FFFFFF;display:flex;align-items:center;justify-content:center;color:#1F1A17;padding:0;cursor:pointer}</style><div class="app"><div class="top"><div class="row"><button type="button" class="back2" data-a="volver" aria-label="Volver">${IC.back}</button><div class="ttl"><div class="kick">${E(kick)}</div><div class="h1">${E(tt)}</div></div>${hayRf?`<button type="button" class="ib" data-a="rf" aria-label="Actualizar">${IC.refresh}</button>`:''}</div></div></div>`;
    requestAnimationFrame(()=>{document.documentElement.style.setProperty('--pda-top',topH.getBoundingClientRect().height+'px')});
  }
  /* pedidos de servicios (encomienda, compra, recojo): su tarjeta de siempre, como página */
  function abrirVieja(id){
    const t=$('tab-pedidos'),pm=$('pdmModal'),body=$('pdmBody');if(!t||!pm||!body)return;
    try{window.__pdmClose&&window.__pdmClose()}catch(_){}
    const ph=document.createComment('pda-vuelve');t.parentNode.insertBefore(ph,t);movido={t,ph,id:String(id)};
    body.appendChild(t);t.classList.remove('hidden');const av=$('appView');if(av&&pm.parentNode!==av)av.appendChild(pm);pm.hidden=false;
    const s=$('orderSearch');if(s){s.value=String(id).slice(0,8);try{window.renderOrders&&window.renderOrders()}catch(_){}}
    setTimeout(()=>{const c=document.querySelector(`#orderList .adminOrderCard[data-order-id="${CSS.escape(String(id))}"]`);const v=c&&[...c.querySelectorAll('button')].find(b=>/ver más/i.test(b.textContent||''));if(v)v.click()},300);
    kick='Pedidos';marca='inicio';pintar();
  }
  function volverLista(){const m=movido;movido=null;if(!m)return;const pm=$('pdmModal');if(pm)pm.hidden=true;if(m.ph.parentNode){m.ph.parentNode.insertBefore(m.t,m.ph);m.ph.remove()}
    const s=$('orderSearch');if(s){s.value='';try{window.renderOrders&&window.renderOrders()}catch(_){}}document.documentElement.style.overflow='';pintar()}

  /* =============== MENÚ INFERIOR Y PINTADO =============== */
  /* Menú lateral (sin menú inferior): se abre con el botón ☰ de la cabecera */
  let cajon=false,cajonT=0;
  let fabAb=false; /* botón + flotante (abajo a la derecha): servicios y clientes frecuentes */
  let navH=null,navR=null,navKey='',navG='inicio';
  const NAVALTO='calc(70px + env(safe-area-inset-bottom, 0px))';
  /* Abanico de «Nuevo servicio»: [clave, nombre, color, desplazamiento x, altura del centro sobre el borde inferior, ícono] */
  const NUEVOS=[
    ['compra','Compra','#1F6F43',-132,112,S('<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>')],
    ['recojo y entrega','Recojo y entrega','#C4410C',-52,200,IC.swap],
    ['encomienda','Encomienda','#1D4F91',52,200,S('<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>')],
    ['alerta','Alerta','#B45309',132,112,S('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>')]];
  function frecPanel(){const L2=frecs();
    const cab=`<div class="fqh"><b>Clientes frecuentes</b><button type="button" class="fqe" data-frecedit>${L2&&L2.length?'Editar':'Agregar'}</button></div>`;
    if(!L2)return `<div class="fq">${cab}<div class="fqv">${FRCARGA?'Cargando…':'No se pudo cargar. Toca Recojo y entrega otra vez para un pedido nuevo.'}</div></div>`;
    if(!L2.length)return `<div class="fq">${cab}<div class="fqv">Guarda hasta ${FR_MAX} clientes que envían seguido: al tocarlos, sus datos ya están llenos.</div><button type="button" class="fqn" data-frecedit>Agregar cliente frecuente</button></div>`;
    return `<div class="fq">${cab}${L2.map((x,i)=>`<button type="button" class="fqi" data-frec="${i}"><span class="fqa">${E(frIni(x.rnom))}</span><span class="fqt"><b>${E(x.rnom||'Cliente')}</b><span>${E(x.rdir||x.rtel||'')}</span></span>${IC.chev||''}</button>`).join('')}<div class="fqp">Para un pedido nuevo sin cliente frecuente, toca otra vez <b>Recojo y entrega</b>.</div></div>`}
  function pintarNav(show){
    const H=document.documentElement;
    if(!show){nuevoAb=false;if(navH&&navH.style.display!=='none')navH.style.display='none';if(host)host.style.bottom='';if(H.style.getPropertyValue('--pda-nav')!=='0px')H.style.setProperty('--pda-nav','0px');return}
    if(!navH){navH=document.createElement('pd-app-adm-nav');$('pdAppShell').appendChild(navH);navR=navH.attachShadow({mode:'open'});
      navR.addEventListener('click',e=>{
        if(e.target.closest('[data-nuevo]')){nuevoAb=false;frecAb=false;cajon=false;mq='';{const f0=SF[LP_K];if(f0&&f0.res&&f0.res.ok)SF[LP_K]={}}try{if(window.PdPasos&&PdPasos.isOpen())PdPasos.close()}catch(_){}abrirSec(LP_K);return}
        if(e.target.closest('[data-fab]')){const ab=!(nuevoAb&&fabAb);nuevoAb=ab;fabAb=ab;frecAb=false;cajon=false;pintar();return}
        if(e.target.closest('[data-nuevox]')){nuevoAb=false;fabAb=false;frecAb=false;pintar();return}
        if(e.target.closest('[data-svc="frecuentes"]')){frecAb=true;frecs();pintar();return}
        const fq=e.target.closest('[data-frec]');if(fq){const it=(FREC||[])[+fq.dataset.frec];nuevoAb=false;fabAb=false;frecAb=false;cajon=false;pintar();if(it)abrirWebSvc('recojo',it);return}
        if(e.target.closest('[data-frecedit]')){nuevoAb=false;frecAb=false;cajon=false;mq='';abrirSec('clientes frecuentes');return}
        const sv=e.target.closest('[data-svc]');if(sv&&sv.dataset.svc==='rapido'){nuevoAb=false;fabAb=false;frecAb=false;cajon=false;pintar();abrirRapido();return}if(sv&&sv.dataset.svc==='agendar'){nuevoAb=false;fabAb=false;frecAb=false;cajon=false;pintar();abrirAgenda();return}if(sv&&(sv.dataset.svc==='compra'||sv.dataset.svc==='encomienda')){nuevoAb=false;fabAb=false;frecAb=false;cajon=false;pintar();abrirWebSvc(sv.dataset.svc);return}if(sv&&sv.dataset.svc==='cotizar'){nuevoAb=false;fabAb=false;frecAb=false;cajon=false;pintar();if(window.pdAbrirCotizador)window.pdAbrirCotizador();return}if(sv&&sv.dataset.svc==='alerta'){nuevoAb=false;frecAb=false;cajon=false;mq='';pintar();abrirSec('alertas a motorizados');return}if(sv){if(sv.dataset.svc==='recojo y entrega'){if(!frecAb){frecAb=true;frecs();pintar();return}nuevoAb=false;fabAb=false;frecAb=false;cajon=false;pintar();abrirWebSvc('recojo');return}nuevoAb=false;fabAb=false;frecAb=false;cajon=false;pintar();svcNuevo(sv.dataset.svc);return}
        const b=e.target.closest('[data-n]');if(!b)return;cajon=false;nuevoAb=false;mq='';const k=b.dataset.n;if(k===navG&&!sub&&!paginaVieja()&&tab===k){const l=root&&root.querySelector('.list');if(l)l.scrollTo({top:0,behavior:'smooth'});return}ir(k)})}
    if(navH.style.display==='none')navH.style.display='';
    if(host&&host.style.bottom!==NAVALTO)host.style.bottom=NAVALTO;
    if(H.style.getPropertyValue('--pda-nav')!==NAVALTO)H.style.setProperty('--pda-nav',NAVALTO);
    const bts=NAVK.map(k=>{const n=hubBd(k);return `<button type="button" data-n="${k}" class="${navG===k?'on':''}"${navG===k?' aria-current="page"':''}><span class="pi">${IC[HUBS[k].ic]}${n?`<span class="bd">${n>99?'99+':n}</span>`:''}</span><span class="lb">${HUBS[k].t}</span></button>`});
    /* Botón central «Nuevo servicio»: abre los tres servicios en abanico */
    bts.splice(2,0,`<button type="button" class="nw" data-nuevo aria-label="Crear pedido con IA"><span class="c"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg></span><span class="lb">IA</span></button>`);
    const FABM=[['agendar','Agendar pedido','#B45309',S('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17M12 13.5v3l2 1.2"/>')],['rapido','Delivery que hice yo','#15803D',S('<path d="M5 12l5 5L19 7"/>')],['cotizar','Cotizar delivery','#9A330A',S('<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>')],['compra','Compra','#1F6F43',NUEVOS[0][5]],['recojo y entrega','Recojo y entrega','#C4410C',NUEVOS[1][5]],['encomienda','Encomienda','#1D4F91',NUEVOS[2][5]]];
    const fabH=`<button type="button" class="fab${nuevoAb&&fabAb?' on':''}" data-fab aria-label="${nuevoAb&&fabAb?'Cerrar':'Nuevo servicio'}"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`;
    if(nuevoAb&&fabAb){const hm=`<nav aria-label="Menú del admin">${bts.join('')}</nav><div class="fv" data-nuevox></div>`+(frecAb?frecPanel().replace('class="fq"','class="fq fqF"'):`<p class="ft fr0">¿Qué servicio creamos?</p>`)+FABM.map((x,i)=>[x,i]).filter(([x])=>!frecAb||x[0]==='recojo y entrega').map(([x,i])=>`<button type="button" class="fr${frecAb&&x[0]==='recojo y entrega'?' fon':''}" data-svc="${x[0]}" style="bottom:calc(env(safe-area-inset-bottom,0px) + ${70+16+64+14+(frecAb?0:i)*66}px);animation-delay:${(frecAb?0:i)*35}ms"><span class="frl">${x[1]}</span><span class="fc" style="color:${x[2]}">${x[3]}</span></button>`).join('')+fabH;
      if(hm!==navKey){navKey=hm;navR.innerHTML=navCss()+hm}return}
    const h=`<nav aria-label="Menú del admin" class="${nuevoAb?'ab':''}">${bts.join('')}</nav>`+fabH+(nuevoAb?`<div class="fv" data-nuevox></div>`+(frecAb?frecPanel():`<p class="ft">¿Qué servicio creamos?</p>`)+NUEVOS.map((x,i)=>`<button type="button" class="fa${frecAb&&i===1?' fon':''}" data-svc="${x[0]}" style="left:calc(50% + ${x[3]}px - 60px);bottom:calc(env(safe-area-inset-bottom,0px) + ${x[4]}px - 32px);animation-delay:${i*35}ms"><span class="fc" style="color:${x[2]}">${x[5]}</span><span class="fl">${x[1]}</span></button>`).join(''):'');
    if(h===navKey)return;navKey=h;
    navR.innerHTML=navCss()+h;
  }
  function navCss(){return `<style>:host{all:initial;position:fixed;left:0;right:0;bottom:0;z-index:2147482700;display:block;font-family:PdInter,Inter,system-ui,sans-serif}
nav{display:grid;grid-template-columns:repeat(${NAVK.length+1},minmax(0,1fr));align-items:stretch;height:70px;box-sizing:border-box;padding:0 4px env(safe-area-inset-bottom,0px);background:#FFFFFF;border-top:1px solid #F1E4DA;box-shadow:0 -4px 16px rgba(31,26,23,.05)}
button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#6B5E55;font-size:12px;font-weight:700;-webkit-tap-highlight-color:transparent;min-width:0}
.pi{position:relative;width:58px;height:32px;border-radius:999px;display:flex;align-items:center;justify-content:center;transition:background .18s}
.pi svg{width:24px;height:24px;display:block;flex:0 0 auto}
button.on{color:#C4410C;font-weight:800}button.on .pi{background:#FDEBDF}
button:active .pi{transform:scale(.92)}
.bd{position:absolute;top:-5px;right:5px;min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:999px;background:#C4410C;color:#FFFFFF;font-size:11.5px;font-weight:800;display:flex;align-items:center;justify-content:center;border:2px solid #FFFFFF}
.lb{display:block;text-align:center;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
nav{position:relative}
.nw{position:relative;z-index:5}nav.ab .nw{color:#FFFFFF}nav.ab .nw .c{border-color:transparent;box-shadow:0 6px 16px rgba(0,0,0,.35)}
.nw{color:#1F1A17}
.nw .c{width:48px;height:48px;margin-top:-26px;border-radius:50%;border:4px solid #FFF9F5;background:#C4410C;color:#FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(196,65,12,.32);transition:transform .2s,background .2s}
.nw .c svg{width:22px;height:22px;stroke-width:2.6;transition:transform .2s}
nav.ab .nw .c svg{transform:rotate(45deg)}
.nw:active .c{transform:scale(.92)}
.fv{position:fixed;inset:0;z-index:4;background:rgba(31,26,23,.72);animation:fvIn .18s ease-out}
.ft{position:fixed;left:0;right:0;z-index:6;margin:0;text-align:center;bottom:calc(env(safe-area-inset-bottom,0px) + 290px);color:#FFFFFF;font-size:20px;font-weight:800;pointer-events:none;animation:fvIn .18s ease-out}
.fa{position:fixed;z-index:6;width:120px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:0;animation:faIn .22s ease-out both}
.fc{width:64px;height:64px;border-radius:50%;background:#FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(0,0,0,.25)}
.fc svg{width:28px;height:28px}
.fa:active .fc{transform:scale(.94)}
.fl{position:absolute;top:72px;left:0;right:0;text-align:center;color:#FFFFFF;font-size:14px;font-weight:700;line-height:1.2;white-space:normal}
.fon .fc{box-shadow:0 0 0 4px #C4410C,0 6px 16px rgba(0,0,0,.25)}
.fl small{display:block;font-size:12px;font-weight:600;opacity:.85;margin-top:2px}
.fq{position:fixed;z-index:6;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 250px);max-height:calc(100dvh - env(safe-area-inset-bottom,0px) - 270px);overflow:auto;box-sizing:border-box;background:#FFFFFF;border-radius:22px;padding:14px;box-shadow:0 12px 32px rgba(0,0,0,.3);animation:faIn .22s ease-out both;color:#1F1A17}
.fqh{display:flex;align-items:center;gap:8px;margin:0 2px 10px}.fqh b{flex:1;font-size:17px;font-weight:800}
.fqe{height:34px;padding:0 12px;border-radius:999px;border:1.5px solid #F1E4DA;font-size:13.5px;font-weight:800;color:#C4410C;display:flex;flex-direction:row;align-items:center}
.fqi{display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:12px;width:100%;box-sizing:border-box;padding:10px;border-radius:16px;min-height:60px}.fqi:active{background:#FFF4EC}
.fqi+.fqi{border-top:1px solid #F6EDE6}
.fqi svg{width:18px;height:18px;flex:0 0 auto;color:#B9A79A}
.fqa{width:42px;height:42px;flex:0 0 42px;border-radius:50%;background:#FDEBDF;color:#C4410C;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center}
.fqt{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left}.fqt b{font-size:15.5px;color:#1F1A17;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fqt span{font-size:13px;font-weight:500;color:#6B5E55;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fqv{font-size:14px;font-weight:500;color:#6B5E55;text-align:center;padding:6px 4px 12px;line-height:1.4}
.fqp{font-size:13px;font-weight:500;color:#6B5E55;text-align:center;line-height:1.4;padding:10px 6px 2px;border-top:1px solid #F6EDE6;margin-top:4px}.fqp b{color:#C4410C}
.fqn{width:100%;box-sizing:border-box;height:48px;border-radius:14px;background:#C4410C;color:#FFFFFF;font-size:15px;font-weight:800;flex-direction:row}
@keyframes fvIn{from{opacity:0}to{opacity:1}}
@keyframes faIn{from{opacity:0;transform:translateY(24px) scale(.6)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.fv,.ft,.fa{animation:none}.nw .c,.nw .c svg{transition:none}}
.fab{position:fixed;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);z-index:7;width:60px;height:60px;border-radius:50%;background:#FFFFFF;color:#C4410C;border:1.5px solid #F1E4DA;box-sizing:border-box;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(31,26,23,.16);transition:transform .2s}
.fab svg{width:28px;height:28px;transition:transform .2s}.fab.on svg{transform:rotate(45deg)}.fab:active{transform:scale(.92)}
.fr{position:fixed;right:16px;z-index:6;display:flex;flex-direction:row;align-items:center;gap:12px;animation:faIn .22s ease-out both}
.frl{background:#FFFFFF;color:#1F1A17;font-size:15px;font-weight:800;padding:9px 14px;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.2);white-space:nowrap}
.fr .fc{width:56px;height:56px;margin-right:2px}
.fr0{right:16px;left:auto!important;text-align:right!important;bottom:calc(env(safe-area-inset-bottom,0px) + 570px)!important}
.fqF{bottom:calc(env(safe-area-inset-bottom,0px) + 236px)!important;max-height:calc(100dvh - env(safe-area-inset-bottom,0px) - 260px)!important}
.fr.fon .frl{background:#FDEBDF;color:#9A330A;box-shadow:0 0 0 1.5px #EBB896,0 4px 14px rgba(0,0,0,.2)}
</style>`;
  }
  function nav(){
    if(!cajon)return '';
    const m=$('pdMenu'),top=m&&m.querySelector('.m3Top'),nom=top?(top.querySelector('strong')||{}).textContent||'Admin':'Admin',foto=window.__pdAdminFoto||'',nP=L().filter(CH[1][2]).length;
    const act=sub==='sec'?'':tab;
    const it=[['inicio','Pedidos',IC.box,nP],['caja','Cajas',IC.cash],['sueldo','Sueldos',IC.wallet],['clientes','Clientes',IC.group]];
    return `<div class="dwb" data-a="cajon"></div><aside class="dw" aria-label="Menú"><div class="dwh"><button type="button" class="yo" data-a="perfil" style="border:0;padding:0;background:transparent"><span style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:18px">${E(nom)}</b><span style="font-size:13px;color:#6B5E55">Ver mi perfil</span></span></button><button type="button" class="ib" data-a="cajon" aria-label="Cerrar menú">${IC.x}</button></div>
      <div class="dwl"><div class="fld"><label for="mQ" style="position:absolute;width:1px;height:1px;overflow:hidden">Buscar en el menú</label><input id="mQ" type="search" placeholder="Buscar en el menú" value="${E(mq)}" data-in="mq"></div>
      <nav class="dwp">${it.map(x=>`<button type="button" data-t="${x[0]}" class="${act===x[0]?'on':''}">${x[2]}<span>${x[1]}</span>${x[3]?`<span class="bd" style="position:static;border:0">${x[3]}</span>`:''}</button>`).join('')}</nav>
      <div id="mG" style="display:flex;flex-direction:column;gap:10px">${grupos()}</div>
      <button type="button" class="b" style="color:#B42318;border-color:#F4C7C3" data-a="salir">${IC.logout}Cerrar sesión</button></div></aside>`;
  }

  const IGN=new Set(['pdFhHoja','pdSelHoja','pdRfAviso','pdAppShell','appView','loginView','pdFondoHoja','nav','pdMenu','pdMenuShade','pdmModal']);
  function tapada(){
    const W=innerWidth,H=innerHeight;
    for(const el of document.body.children){
      if(IGN.has(el.id)||/^(PD-PASOS-PEDIDO|PD-VENTANA|SCRIPT|STYLE)$/.test(el.tagName)||el.hasAttribute('data-pdm-velo'))continue;
      const cs=getComputedStyle(el);if(cs.position!=='fixed'||cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0||cs.pointerEvents==='none')continue;
      const z=parseInt(cs.zIndex,10)||0;if(z>=2147482000)continue;
      const r=el.getBoundingClientRect();if(r.width*r.height<W*H*0.45)continue;return true;
    }
    return false;
  }
  function visible(){const av=$('appView'),lg=$('loginView');if(!av||av.classList.contains('hidden')||(lg&&!lg.classList.contains('hidden')))return false;return !tapada()}
  function vista(){if(sub!=='pedidoform')volverIA=false;if(sub==='cajamoto')return cajaMoto();if(sub==='sueldomoto')return sueldoMoto();if(sub==='cliente')return cliente();if(sub==='sec')return secVista();if(sub==='clienteform')return clienteForm();if(sub==='pedidoform')return pedidoForm();return HUBS[tab]&&tab!=='inicio'?hubVista(tab):tab==='menu'?hubVista('h:mas'):tab==='caja'?caja():tab==='sueldo'?sueldos():tab==='clientes'?clientes():inicio()}
  const cls=(el,c,on)=>{if(el&&el.classList.contains(c)!==!!on)el.classList.toggle(c,!!on)};

  /* Botón «Pegar» al costado de cada campo de todos los formularios */
  function pegarEn(r){
    r.querySelectorAll('.fld input,.fld textarea').forEach(inp=>{
      const t=(inp.type||'text').toLowerCase();
      if(inp.tagName==='INPUT'&&!['text','tel','number','search','email','url',''].includes(t))return;
      if(inp.readOnly||inp.disabled||inp.closest('.pgw')||inp.dataset.sinPegar!=null)return;
      const w=document.createElement('span');w.className='pgw';inp.before(w);w.appendChild(inp);
      if(inp.tagName==='TEXTAREA')w.style.alignItems='flex-start';
      const b=document.createElement('button');b.type='button';b.className='pgb';b.textContent='Pegar';w.appendChild(b);
      b.addEventListener('click',async ev=>{ev.preventDefault();ev.stopPropagation();
        try{let x=String(await navigator.clipboard.readText()||'').trim();if(!x){inp.focus();return}
          if(t==='number'){const m=x.replace(',','.').match(/-?\d+(?:\.\d+)?/);if(!m){inp.focus();return}x=m[0]}
          if(t==='tel'){const us=/^@?[a-z0-9._]{3,35}$/i.test(x)&&/[a-z@]/i.test(x)?(x.startsWith('@')?x:'@'+x):'';if(us)x=us;else{const d=x.replace(/[^\d+]/g,'');if(d)x=d}}
          inp.value=x;inp.dispatchEvent(new Event('input',{bubbles:true,composed:true}));inp.dispatchEvent(new Event('change',{bubbles:true,composed:true}));inp.focus();
        }catch(e){inp.focus();try{(window.pdAviso||alert)('Tu celular no dejó leer lo copiado. Mantén presionado el campo y elige «Pegar».')}catch(_){}}
      });
    });
  }
  /* Al abrir una sección de siempre: el diseño de página se pone ANTES de que aparezca, así no se ve el diseño viejo ni un instante */
  let pagHasta=0;
  function prepararPag(){const H=document.documentElement;pagHasta=Date.now()+2500;cls(H,'pdaPag',1);if(host)cls(host,'cargaPag',1);try{if(!$('pd-app-adm-css')){const st=document.createElement('style');st.id='pd-app-adm-css';st.textContent=ESTILO_DOC;document.head.appendChild(st)}if(host)pintarTop(document.createElement('div'))}catch(_){}}
  {let intentos=0,rq=0;
    const revisar=()=>{rq=0;const H=document.documentElement;if(!H.classList.contains('pdaApp'))return;
      const hay=document.querySelector('#pdmModal:not([hidden]),#pdhSheet:not([hidden]),[data-pdm-hoja]');
      if(!hay){intentos=0;return}
      if(H.classList.contains('pdaPag')&&Date.now()>=pagHasta&&!paginaVieja.__ok)return;
      if(paginaVieja()){intentos=0;if(!H.classList.contains('pdaPag')||Date.now()<pagHasta){pagHasta=0;key='';pintar()}return}
      if(++intentos<20)rq=requestAnimationFrame(revisar)};
    new MutationObserver(()=>{if(!rq)rq=requestAnimationFrame(revisar);revisarYa()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','data-pdm-hoja','style']});
    function revisarYa(){const H=document.documentElement;if(!H.classList.contains('pdaApp')||H.classList.contains('pdaPag'))return;if(document.querySelector('#pdmModal:not([hidden]),#pdhSheet:not([hidden]),[data-pdm-hoja]')&&paginaVieja())pintar()}
  }
  /* Mantiene la pantalla donde estaba al redibujar: si el contenido quedó más corto, agrega espacio abajo para que no salte */
  function fijarScroll(l,w){if(!l)return;l.querySelectorAll(':scope > .pd-esp').forEach(x=>x.remove());l.scrollTop=w;const falta=w-l.scrollTop;if(falta>1){const d=document.createElement('div');d.className='pd-esp';d.setAttribute('aria-hidden','true');d.style.cssText='height:'+Math.ceil(falta)+'px;flex:0 0 auto';l.appendChild(d);l.scrollTop=w}}
  function pintar(){
    const H=document.documentElement;
    if(!visible()){pintarNav(false);if(host&&host.style.display!=='none'){host.style.display='none';cls(H,'pdaApp',0);cls(H,'pdaPag',0);H.style.overflow='';if(topH)topH.style.display='none'}return}
    if(!$('pd-app-adm-css')){const st=document.createElement('style');st.id='pd-app-adm-css';st.textContent=ESTILO_DOC;document.head.appendChild(st)}
    if(!host){
      host=document.createElement('pd-app-adm');
      const wrap=document.createElement('header');wrap.id='pdAppShell';wrap.style.cssText='display:contents';wrap.appendChild(host);document.body.appendChild(wrap);
      root=host.attachShadow({mode:'open'});{const ocultarViejo=()=>{const t=document.getElementById('pdInicioTop');if(t&&t.style.getPropertyValue('display')!=='none')t.style.setProperty('display','none','important')};ocultarViejo();setInterval(ocultarViejo,1500)}try{PdPasos.flechas(root)}catch(_){}
      root.addEventListener('click',clic);root.addEventListener('input',entrada);root.addEventListener('change',fotosCompraCambio);
      root.addEventListener('pointerdown',()=>{tocando=Date.now()});root.addEventListener('pointerup',()=>setTimeout(()=>{tocando=false},150),true);root.addEventListener('click',()=>setTimeout(()=>{tocando=false},60),true);root.addEventListener('pointercancel',()=>{tocando=false});
    }
    if(host.style.display==='none')host.style.display='';
    cls(H,'pdaApp',1);
    const pv=paginaVieja();
    if(movido&&!pv){movido.ph.parentNode&&(movido.ph.parentNode.insertBefore(movido.t,movido.ph),movido.ph.remove());movido=null}
    cls(host,'cargaPag',!pv&&Date.now()<pagHasta);
    if(pv){cls(H,'pdaPag',1);cls(host,'solo',1);pintarTop(pv)}
    else if(Date.now()<pagHasta){return}
    else{cls(H,'pdaPag',0);cls(host,'solo',0);if(topH&&topH.style.display!=='none')topH.style.display='none';keyTop=''}
    {const vv=pv?null:vista();pintarNav(!movido&&(!(vv&&vv.foot)||!!(window.PdPasos&&PdPasos.isOpen())));}
    if(tocando&&Date.now()-tocando<1500)return;tocando=false;/* un toque que no terminó no deja la pantalla congelada */
    const v=pv?{head:'',body:'',foot:''}:vista();const pag=pv?'vieja':sub==='sueldomoto'?'sl:'+SL.pest+':'+(SL.vista||''):(sub||tab);
    {const act=root.activeElement;if(act&&(act.tagName==='INPUT'||act.tagName==='TEXTAREA'||act.tagName==='SELECT')){if(root.__pag===pag)return;try{act.blur()}catch(_){}}}/* escribiendo: no redibuja; si cambió de página, sí */
    const k=pag+'|'+v.head+v.body+(v.foot||'')+nav();
    if(k===key)return;key=k;
    const lst=root.querySelector('.list');if(lst&&root.__pag)scrollMem[root.__pag]=lst.scrollTop;const chx=[...root.querySelectorAll('.chips')].map(c=>c.scrollLeft);/* las pestañas no vuelven al inicio al marcar */
    root.innerHTML=`<style>${ESTILO}${window.__BKU||''}</style><div class="app">${pv?'':v.head+`<div class="list">${v.body}</div>`+(v.foot?`<div class="foot">${v.foot}</div>`:'')}${nav()}</div>`;
    const nl=root.querySelector('.list'),pk=pag+'|'+String(v.head||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').slice(0,200);if(nl){if(root.__pag===pag&&root.__pk===pk)fijarScroll(nl,scrollMem[pag]||0);else{nl.querySelectorAll(':scope > .pd-esp').forEach(x=>x.remove());nl.scrollTop=0;scrollMem[pag]=0}}root.__pk=pk;if(root.__pag===pag)root.querySelectorAll('.chips').forEach((c,i)=>{if(chx[i])c.scrollLeft=chx[i]});root.__pag=pag;
    if(sub==='pedidoform'&&PE.f&&PE.f.sv)try{pegarEn(root)}catch(_){}
    if(!pv&&H.style.overflow!=='hidden')H.style.overflow='hidden';
  }
  /* Volver a donde se llamó: cada página recuerda de dónde vino (pestaña, sección abierta y menú marcado) */
  var desde=[];var volverIA=false;
  function volverTab(porPop){const d=desde.pop();if(!d){ir(HUBDE[tab]||'inicio');return}
    tab=d.tab;marca=d.tab;navG=d.navG;sub=d.sub;if(d.secK)secK=d.secK;key='';
    if(porPop){if(sub)try{history.pushState({pdApp:1},'')}catch(_){}}
    else if(history.state&&history.state.pdTab){if(sub)try{history.replaceState({pdApp:1},'')}catch(_){}else{ignorarPop=true;history.back()}}
    pintar()}
  function ir(t){
    if(window.PdPasos&&PdPasos.isOpen())PdPasos.close();
    if(paginaVieja())cerrarVieja();
    if(t==='menu')t='h:mas';
    if(!NAVK.includes(t)&&t!==tab){desde.push({tab,sub,secK,navG});
      if(sub){try{history.replaceState({pdApp:1,pdTab:1},'')}catch(_){}}else{try{history.pushState({pdApp:1,pdTab:1},'')}catch(_){}}sub=null}
    else{if(NAVK.includes(t))desde=[];if(sub&&history.state?.pdApp){ignorarPop=true;history.back()}sub=null}
    if(t!=='h:mas')mq='';navG=NAVK.includes(t)?t:(desde.length?navG:(HUBDE[t]||navG));
    tab=t;marca=t;key='';if(t==='caja'&&C2.caja)C2.caja.t=0;if(t==='sueldo'&&C2.sueldo)C2.sueldo.t=0;if(t==='clientes'&&C2.cli)C2.cli.t=0;pintar();
  }
  function abrirPedido(id){
    {const o=L().find(x=>String(x.id)===String(id));if(esRapido(o))return abrirRapido(o)}
    if(typeof window.pdAbrirPasosAdmin==='function')return window.pdAbrirPasosAdmin(id);
    abrirVieja(id);
  }
  /* mientras escribe un monto: actualiza la ayuda y el botón sin redibujar el campo */
  function vivo(){const v=vista();const t=document.createElement('template');t.innerHTML=v.body;const nh=t.content.getElementById('cjHint'),oh=root.getElementById('cjHint');if(nh&&oh)oh.textContent=nh.textContent;const nb=t.content.getElementById('slPagar'),ob=root.getElementById('slPagar');if(nb&&ob&&ob.innerHTML!==nb.innerHTML)ob.innerHTML=nb.innerHTML;const f=root.querySelector('.foot');if(f&&v.foot!=null&&f.innerHTML!==v.foot)f.innerHTML=v.foot}
  /* Copia el archivo elegido a la memoria en ese momento: en Android el archivo de la galería deja de poder leerse después y la subida falla («Failed to fetch») */
  const pdFijar=async fl=>{const b=await fl.arrayBuffer();return new File([b],fl.name||'archivo',{type:fl.type||'application/octet-stream'})};
  /* Buscador de lugares de compra: al escribir el nombre sugiere sitios de Piura y rellena nombre, dirección y punto del mapa */
  let LUG={t:0,r:[],n:0};
  function lugBuscar(el,k){clearTimeout(LUG.t);const fld=el.closest('.fld')||el.parentElement;
    const caja=()=>{let b=fld.nextElementSibling;if(!(b&&b.classList&&b.classList.contains('pdLug'))){b=document.createElement('div');b.className='pdLug';b.style.cssText='display:flex;flex-direction:column;border:1.5px solid #F1E4DA;border-radius:14px;background:#FFF;overflow:hidden;margin:-4px 0 8px';fld.insertAdjacentElement('afterend',b)}return b};
    const v=el.value.trim();if(v.length<3){const b=fld.nextElementSibling;if(b&&b.classList&&b.classList.contains('pdLug'))b.remove();return}
    const n=++LUG.n;LUG.t=setTimeout(async()=>{
      try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&addressdetails=0&accept-language=es&countrycodes=pe&viewbox=-80.78,-5.08,-80.52,-5.30&q='+encodeURIComponent(v+(/piura|castilla|veintis|sullana|paita|catacaos/i.test(v)?'':', Piura')));const j=await r.json();if(n!==LUG.n)return;
        LUG.r=(Array.isArray(j)?j:[]).map(x=>({lat:Number(x.lat),lng:Number(x.lon),nom:String(x.name||String(x.display_name).split(',')[0]).trim(),dir:String(x.display_name).split(',').slice(0,4).join(',').trim()}));
        const b=caja();b.innerHTML=LUG.r.length?LUG.r.map((x,i)=>`<button type="button" data-a="pe:lugsel:${k.replace(/^pe:/,'')}:${i}" style="text-align:left;padding:10px 14px;border:0;border-bottom:1px solid #F1E4DA;background:#FFF;font:inherit;display:flex;flex-direction:column;gap:2px"><b style="font-size:15px">${E(x.nom)}</b><span style="font-size:13px;color:#6B5E55">${E(x.dir)}</span></button>`).join(''):'<div style="padding:10px 14px;font-size:14px;color:#6B5E55">No encontramos ese lugar. Escribe la dirección o márcalo en el mapa.</div>'}catch(_){}},500)}
  /* Factura en compra: si el RUC ya se usó en otro pedido (p. ej. una encomienda) o es de un negocio registrado, se completan razón social y dirección fiscal */
  let RUCN=0;
  async function rucAuto(f,ruc){const n=++RUCN;let raz='',dir='';
    try{const r=await D().from('pedidos').select('observaciones').ilike('observaciones','%DNI/RUC: '+ruc+'%').order('creado_en',{ascending:false}).limit(5);
      for(const o of (r.data||[])){const z=tagDe(o.observaciones,'Razón social'),d=tagDe(o.observaciones,'Dirección fiscal');if(z){raz=z;dir=d;break}}
      if(!raz){const g=await D().from('negocios').select('nombre,direccion').eq('ruc',ruc).limit(1);const x=g.data&&g.data[0];if(x){raz=String(x.nombre||'');dir=String(x.direccion||'')}}}catch(_){return}
    if(n!==RUCN||!raz||String(f.doc||'').replace(/\D/g,'')!==ruc)return;
    if(!String(f.craz||'').trim())f.craz=raz;if(!String(f.cdir||'').trim()&&dir)f.cdir=dir;key='';pintar()}
  function entrada(e){gRuta(e);const el=e.target,k=el.dataset&&el.dataset.in;if(!k)return;
    if(k==='q'){q=el.value;limite=40;const box=root.getElementById('aLista');if(box){const ql=q.trim().toLowerCase();box.innerHTML=lista(L().filter((CH.find(c=>c[0]===chip)||CH[0])[2]).filter(o=>!ql||[o.id,ref(o.id),o.nombre_cliente,o.telefono_cliente,o.nombre_remitente,NEG(o.negocio_id).nombre].join(' ').toLowerCase().includes(ql)))}}
    if(k==='cjq'){CJ.q=el.value;const b=root.getElementById('cjL');if(b)b.innerHTML=cjFilas();return}
    if(k==='cjrec'){CJ.rec=el.value.replace(/[^\d.,]/g,'');vivo();return}
    if(k==='cjrecn'){CJ.recNota=el.value;return}
    if(k==='cjdar'){CJ.dar=el.value.replace(/[^\d.,]/g,'');vivo();return}
    if(k==='cjdarn'){CJ.darNota=el.value;return}
    if(k==='cjcap'){let fl=el.files&&el.files[0];el.value='';if(!fl)return;if(!/^(application\/pdf|image\/(jpeg|png|webp))$/.test(fl.type)){mal('Elige una foto (JPG o PNG) o un PDF.');return}if(fl.size>10*1024*1024){mal('La captura pesa más de 10 MB.');return}pdFijar(fl).then(x=>{CJ.darCap=x;key='';pintar()},e=>mal('No se pudo leer la captura: '+String(e&&e.message||e)));return}
    if(k==='slq'){SL.q=el.value;const b=root.getElementById('slL');if(b)b.innerHTML=slFilas();return}
    if(k==='slm'){SL.monto=el.value.replace(/[^\d.,]/g,'');vivo();return}
    if(k.startsWith('pncap:')&&SF['por pagar a negocios']){let fl=el.files&&el.files[0];el.value='';if(!fl)return;if(!/^(application\/pdf|image\/(jpeg|png|webp))$/.test(fl.type)){mal('Elige una foto (JPG o PNG) o un PDF.');return}if(fl.size>10*1024*1024){mal('La captura pesa más de 10 MB.');return}const f=SF['por pagar a negocios'];f.cap=f.cap||{};pdFijar(fl).then(x=>{f.cap[k.slice(6)]=x;key='';pintar()},e=>mal('No se pudo leer la captura: '+String(e&&e.message||e)));return}
    if(k==='sln'){SL.nota=el.value;return}
    if(k==='slmo'){SL.motx=el.value;return}
    if(k==='slcap'||k.startsWith('slcap:')){let fl=el.files&&el.files[0];el.value='';if(!fl)return;if(!/^(application\/pdf|image\/(jpeg|png|webp))$/.test(fl.type)){const ex=(String(fl.name||'').match(/\.([a-z0-9]+)$/i)||[])[1],mt={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'}[String(ex||'').toLowerCase()];if(!mt){mal('Elige una foto (JPG o PNG) o un PDF. Si es HEIC, haz una captura de pantalla.');return}try{fl=new File([fl],fl.name,{type:mt})}catch(_){}}if(fl.size>10*1024*1024){mal('La captura pesa más de 10 MB.');return}
      if(k==='slcap'){pdFijar(fl).then(x=>{SL.cap=x;key='';pintar()},e=>mal('No se pudo leer la captura: '+String(e&&e.message||e)));return}
      const y=slRows().find(z=>String(z.id)===k.slice(6));if(!y)return;pdFijar(fl).then(x=>slSubirCap(y,x)).then(async()=>{try{await slRe()}catch(_){}SL.ok='Captura subida. El motorizado ya la puede ver en su app.';key='';pintar()},e=>{SL.msg='No se pudo subir la captura: '+String(e&&e.message||e);key='';pintar()});return}
    if(k.startsWith('sx:')){SL.f[k.slice(3)]=el.value;slVivo(k.slice(3),el);return}
    if(k.startsWith('sc:')){if(SL.cfg)SL.cfg[k.slice(3)]=el.value;return}
    if(k==='clq'){CL.q=el.value;CL.lim=60;const b=root.getElementById('clL');if(b)b.innerHTML=clFilas();return}
    if(k.startsWith('cc:')&&SF['crear contadora']){const f=SF['crear contadora'],c=k.slice(3);f[c]=el.value;if(c==='pw')pwVivo(el.value);return}if(k.startsWith('cm:')&&SF['crear motorizado']){const f=SF['crear motorizado'],c=k.slice(3);f[c]=el.value;if(c==='mid'){key='';pintar()}else if(c==='pw')pwVivo(el.value);return}
    if(k==='acc:npw'&&SF[secK]){SF[secK].npw=el.value;pwVivo(el.value);return}
    if(k.startsWith('cn:')&&SF['crear negocio']){const f=SF['crear negocio'],c=k.slice(3);f[c]=el.value;if(c==='nid'||c==='cat')key='';if(c==='nid')pintar();if(c==='pw')pwVivo(el.value);return}
    if(k.startsWith('cnfile:')){const f=SF['crear negocio'],c=k.slice(7),fl=el.files&&el.files[0];el.value='';if(!fl)return;if(fl.size>15*1024*1024){mal('La imagen pesa demasiado (máximo 15 MB).');return}prepImg(fl,c==='portada'?1600:800).then(r=>{f[c]=r.file;f[c+'Prev']=r.prev;key='';pintar()},()=>mal(IMG_MAL));return}
    if(k.startsWith('cx')&&SF['configurar negocios']){const f=SF['configurar negocios'],p=k.split(':');
      if(p[0]==='cx'&&p[1]==='slug'&&f.d){const w=el.value.toLowerCase().replace(/[^a-z0-9]/g,'');if(el.value!==w)el.value=w;f.d.slug=w;cxSlugVivo();return}
      if(p[0]==='cx'){if(p[1]==='nid'){f.nid=el.value;f.d=null;f.e=null;f.P=null;f.acc=undefined;f.dsOpen=false;f.cNew=false;key='';pintar();return}if(p[1]==='q'){f.q=el.value;clearTimeout(entrada.cx);entrada.cx=setTimeout(()=>{key='';pintar();const i=root.querySelector('[data-in="cx:q"]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250);return}if(p[1]==='cn'){f.cn=el.value;return}if(f.d){f.d[p[1]]=el.value;if(p[1]==='cat'){key='';pintar()}}return}
      if(p[0]==='cxh'&&f.d){f.d.H[p[1]][p[2]]=el.value;return}
      if(p[0]==='cxd'&&f.dp){f.dp[p[1]]=el.value;return}
      if(p[0]==='cxx'&&f.dx){const y=f.dx[+p[1]];if(y)y[p[2]]=el.value;return}
      if(p[0]==='cxp'&&f.e){f.e[p[1]]=el.value;if(f.e.lic){const pv=root.getElementById?root.getElementById('licPrevA'):root.querySelector('#licPrevA');if(pv)pv.innerHTML=licPrevHtml(f.e)}return}
      if(p[0]==='cxm'&&f.pm){f.pm[p[1]]=el.value;if(p[1]==='fin')f.pm.fq=null;if(p[1]==='producto_id'){key='';pintar();return}const pv=root.querySelector('#pmPrev');if(pv)pv.innerHTML=pmBanner(cxPmObj(f.pm),f.P);return}
      if(p[0]==='cxl'&&f.e&&f.e.lic){const L=f.e.lic;L[p[1]]=el.value;if(p[1]==='pack'&&!String(el.value).trim())L.pack='1';if(p[1]==='uni'){key='';pintar();return}const pv=root.querySelector('#licPrevA');if(pv)pv.innerHTML=licPrevHtml(f.e);return}
      if(p[0]==='cxpf'&&f.e){const y=f.e.f[+p[1]];if(y)y[p[2]]=el.value;return}
      if(p[0]==='cxa'){f.pw=f.pw||{};f.pw[p[1]+p[2]]=el.value;return}
      if(p[0]==='cxpi'&&f.e){const fl=el.files&&el.files[0];el.value='';if(!fl)return;if(fl.size>15*1024*1024){mal('La imagen pesa demasiado (máximo 15 MB).');return}prepImg(fl,1000).then(r=>{f.e.file=r.file;f.e.prev=r.prev;f.e.quitar=false;key='';pintar()},()=>mal(IMG_MAL));return}
      if(p[0]==='cxf'){const fl=el.files&&el.files[0];el.value='';if(!fl)return;if(fl.size>15*1024*1024){mal('La imagen pesa demasiado (máximo 15 MB).');return}prepImg(fl,p[1]==='portada'?1600:800).then(r=>cxSubirNeg(f,p[1],r.file),()=>mal(IMG_MAL));return}
      return}
    if(k.startsWith('em:')&&SF['empresas']){const f=SF['empresas'],p=k.split(':');if(p[1]==='z'){if(f.ed)f.ed.precios[p[2]]=el.value}else if(p[1]==='lqref')f.lqref=el.value;else if(f.ed)f.ed[p[1]]=el.value;return}
    if(k.startsWith('ag:')&&SF['agencias']){const f=SF['agencias'],p=k.split(':');if(p[1]==='n')f.nuevo.nombre=el.value;else if(p[1]==='d')f.nuevo.ds[+p[2]]=el.value;else if(p[1]==='nd')f.nd[p.slice(2).join(':')]=el.value;return}
    if(k.startsWith('tf:')&&SF['tarifas']&&SF['tarifas'].C){const f=SF['tarifas'],C=f.C,p=k.slice(3).split('.');const v=el.type==='time'?el.value:el.value;
      if(p[0]==='cp'){C.compra=C.compra||{};C.compra[p[1]]=tNum(v);return}
      if(p[0]==='en'){C.encomienda=C.encomienda||{};C.encomienda[p[1]]=String(v).trim()===''?null:tNum(v);return}
      if(p[0]==='web'){C.web=C.web||{};C.web[p[1]]=tNum(v);return}
      if(p[0]==='rfc'){const c=window.pdTarifa.coords(v);C.recargos.fuera_centro=C.recargos.fuera_centro||{};if(c){C.recargos.fuera_centro.lat=c.lat;C.recargos.fuera_centro.lng=c.lng}return}
      if(p[0]==='zc'){f.zc[+p[1]]=v;return}
      if(p[0]==='zrc'){f.zrc[+p[1]]=v;return}
      if(p[0]==='zr'){const z=(C.zonas_recargo||[])[+p[1]];if(z)z[p[2]]=p[2]==='nombre'?v:tNum(v);return}
      if(p[0]==='z'){const z=C.zonas[+p[1]];if(z)z[p[2]]=p[2]==='nombre'?v:tNum(v);return}
      if(p[0]==='r'){C.recargos[p[1]]=C.recargos[p[1]]||{};C.recargos[p[1]][p[2]]=el.type==='time'?v:tNum(v);return}
      C[p[0]]=tNum(v);return}
    if(k.startsWith('av:')&&SF['avisos a negocios']){const f=SF['avisos a negocios'],c=k.slice(3);f[c]=el.value;if(c==='tpl'){const T=AV_TPL[el.value];if(T){f.tit=T.t;f.msg=T.m;f.auto=1}key='';pintar()}return}
    if(k.startsWith('pf:')&&SF[secK]){SF[secK].pf=el.value;return}if(k.startsWith('pm:')&&SF[secK]){const f=SF[secK],c=k.slice(3);if(c==='mid'){f.mid=el.value;f.e=null;key='';pintar();return}if(f.e)f.e[c]=el.value;return}if(k==='np:dia'&&SF['negocios en línea']){if(/^\d{4}-\d{2}-\d{2}$/.test(el.value)){const f=SF['negocios en línea'];f.dia=el.value===dmHoy()?null:el.value;f._rl=Date.now();recargar('negocios en línea');key='';pintar()}return}if(k==='dd:dia'&&SF['deliverys del día']){if(/^\d{4}-\d{2}-\d{2}$/.test(el.value)){SF['deliverys del día'].dia=el.value;SF['deliverys del día'].lim=30;key='';pintar()}return}if(k==='gn:dia'&&SF['ganancia por motorizado']){if(/^\d{4}-\d{2}-\d{2}$/.test(el.value)){SF['ganancia por motorizado'].dia=el.value;key='';pintar()}return}if(k.startsWith('fx:')&&SF[secK]){const f=SF[secK],n=k.slice(3);if(el.type==='file'){let fl=el.files&&el.files[0];el.value='';if(!fl)return;const ok2=/\.(pdf|jpe?g|png|webp|xml|zip)$/i.test(fl.name||'')||/^(application\/(pdf|xml|zip)|image\/(jpeg|png|webp)|text\/xml)$/.test(fl.type||'');if(!ok2||fl.size>15*1024*1024){mal('Elige un PDF, foto, XML o ZIP de menos de 15 MB.');return}pdFijar(fl).then(x=>{f.file=x;key='';pintar()},e=>mal('No se pudo leer el archivo: '+String(e&&e.message||e)));return}f[n]=el.value;if(n==='ver'||n==='mes'){key='';pintar()}return}if(k.startsWith('dm:')){const f=SF[secK]||(SF[secK]={});if(el.type==='file'){let fl=el.files&&el.files[0];el.value='';if(!fl)return;{const ex=(String(fl.name||'').match(/\.([a-z0-9]+)$/i)||[])[1],mt={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'}[String(ex||'').toLowerCase()];if(mt&&(!fl.type||!/^(application\/pdf|image\/(jpeg|png|webp))$/.test(fl.type))){try{fl=new File([fl],fl.name,{type:mt})}catch(_){}}if(!mt&&/^image\/(heic|heif)$/i.test(fl.type)){mal('Esa foto está en formato HEIC. Haz una captura de pantalla o súbela como JPG.');return}}if(!/^(application\/pdf|image\/(jpeg|png|webp))$/.test(fl.type)||fl.size>10*1024*1024){mal('Elige un PDF o una foto (JPG o PNG) de menos de 10 MB.');return}if(k.startsWith('dm:up:')&&SEC[secK].subir){const sk=secK;SEC[sk].subir(k.slice(6),fl).then(()=>{key='';pintar()});return}f.file=fl;key='';pintar();return}f[k.slice(3)]=el.value;key='';pintar();return}if(k==='lpimg'){const fs=[...(el.files||[])];el.value='';lpAgregar(fs);return}if(k.startsWith('cq:')){const C=(SF['pasarela culqi']||{}).C;if(C)C[k.slice(3)]=el.value;return}if(k.startsWith('sf:')&&secK==='alertas a motorizados'){SF[secK][k.slice(3)]=el.value;if(el.tagName==='SELECT'){key='';pintar()}return}if(k==='sf:nom'){const bx=root.getElementById('lpNomSug');if(bx){SF[secK].nomOk=false;clearTimeout(entrada.tn);entrada.tn=setTimeout(()=>{bx.innerHTML=lpSug(el.value)},150)}}if(k.startsWith('sf:')){SF[secK][k.slice(3)]=el.value;const vv=el.dataset.vivo;if(vv&&SEC[secK].lista){clearTimeout(entrada.t);entrada.t=setTimeout(()=>{const b=root.getElementById(vv);if(b)b.innerHTML=SEC[secK].lista()},250)}return}
    if(k.startsWith('pgm:')){pgmInput(k,el);return}
    if(k==='qrfile'){const fl=el.files&&el.files[0];el.value='';if(!fl)return;if(!/^image\//.test(fl.type)||fl.size>5*1024*1024){mal('Elige una imagen (PNG o JPG) de menos de 5 MB.');return}SF['qr yape'].file=fl;SF['qr yape'].prev=URL.createObjectURL(fl);key='';pintar();return}
    if(k==='pfoto'){const fl=el.files&&el.files[0];el.value='';if(!fl)return;const f=SF['__perfil'],c=C2['s:__perfil'],d=c&&c.data;if(!f||!d||!d.uid)return;
      if(!/^image\/(jpeg|png|webp)$/i.test(fl.type)||fl.size>5*1024*1024){mal('La foto debe ser JPG, PNG o WEBP y pesar máximo 5 MB.');return}
      f.prev=URL.createObjectURL(fl);f.subiendo=1;f.msg='';key='';pintar();
      (async()=>{try{const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp'})[fl.type]||'jpg',path=d.uid+'/perfil-'+Date.now()+'.'+ext,bk=D().storage.from('fotos-motorizados');
        const up=await bk.upload(path,fl,{cacheControl:'3600',upsert:false,contentType:fl.type});if(up.error)throw up.error;
        const url=bk.getPublicUrl(path).data.publicUrl;const q=await D().from('perfiles').update({foto_url:url}).eq('id',d.uid).select('id').maybeSingle();if(q.error)throw q.error;
        if(d.p)d.p.foto_url=url;window.__pdAdminFoto=url;try{localStorage.setItem('pdAdminFoto',url)}catch(_){}ok('Foto actualizada')}
        catch(e){f.msg='No se pudo subir la foto: '+(e.message||e)}finally{f.prev='';f.subiendo=0;key='';pintar()}})();return}
    if(k.startsWith('hr:')){const [,d,c]=k.split(':');SF['horario'].C.dias[d][c]=el.value;return}
    if(k.startsWith('dc:')){const f=SF['códigos de descuento'];if(f&&f.ed){let v=el.value;if(k==='dc:codigo'){v=v.toUpperCase().replace(/\s+/g,'');el.value=v}f.ed[k.slice(3)]=v;clearTimeout(entrada.d);entrada.d=setTimeout(()=>{const t=document.createElement('template');t.innerHTML=SEC['códigos de descuento'].form().body;const n=t.content.querySelector('.note'),o=root.querySelector('.list .note:last-of-type');const all=root.querySelectorAll('.list .note');if(n&&all.length)all[all.length-1].innerHTML=n.innerHTML},200)}return}
    if(k.startsWith('cf:')){CL.f[k.slice(3)]=el.value;return}
    if(PE.f&&k==='pe:cq'){PE.f.cq=el.value;const b=root.getElementById('peCl');if(b)b.innerHTML=nsCli(PE.f);return}
    if(PE.f&&k.startsWith('pe:cdx:')){const x=(PE.f.cdx||[])[+k.slice(7)];if(x)x.v=el.value;const su=cdxSuma(PE.f);if(Number.isFinite(su))PE.f.costo=String(su);try{const t=root.getElementById('peCdTot');if(t)t.textContent='Total del servicio: '+(Number.isFinite(su)?M(su):'S/ —')}catch(_){}return}
    if(PE.f&&k.startsWith('pe:pk:')){const [,,i,c]=k.split(':');pkSet(PE.f,+i,c,el.value);if(c==='cd'){PE.f.cMan=1;const su=cdSuma(PE.f);if(Number.isFinite(su))PE.f.costo=String(su);try{const t=(root.getElementById?root:document).getElementById('peCdTot');if(t)t.textContent='Total del servicio: '+(Number.isFinite(su)?M(su):'S/ —')}catch(_){}}return}
     if(PE.f&&k.startsWith('pe:pkag:')){const i=+k.slice(8),f=PE.f,o=pkObj(f,i),v=el.value;if(!o)return;
       if(v==='__otra'){o.agOtra=1;pkSet(f,i,'ag','');pkSet(f,i,'dest','');pkSet(f,i,'agubi','');o.dsOtro=0}
       else if(v){const antes=String(pkGet(f,i,'ag')||'');o.agOtra=0;pkSet(f,i,'ag',v);if(agClave(antes)!==agClave(v)){pkSet(f,i,'dest','');o.dsOtro=0;pkSet(f,i,'agubi',nsAgU(v)||'')}}
       f.msg='';key='';pintar();return}
     if(PE.f&&k.startsWith('pe:pkds:')){const i=+k.slice(8),f=PE.f,o=pkObj(f,i),v=el.value;if(!o)return;
       if(v==='__otro'){o.dsOtro=1;pkSet(f,i,'dest','')}else if(v){o.dsOtro=0;pkSet(f,i,'dest',v)}
       f.msg='';key='';pintar();return}
     if(PE.f&&k.startsWith('pe:cp:')){const [,,i,c]=k.split(':');const q=(PE.f.cps||[])[+i];if(q)q[c]=el.value;return}
     if(PE.f&&k.startsWith('pe:en:')){const [,,i,c]=k.split(':');const q=(PE.f.ents||[])[+i];if(q)q[c]=el.value;return}
     if(PE.f&&k.startsWith('pe:pr:')){const [,,L,j,c]=k.split(':');const P=prodsDe(PE.f,+L);if(P[+j])P[+j][c]=c==='c'?el.value.replace(/\D/g,''):el.value;prodsTxt(PE.f,+L);return}
     if(PE.f&&(k==='pe:ptcd1'||k.startsWith('pe:pt:'))){if(k==='pe:ptcd1')PE.f.cdp=el.value;else{const [,,i,c]=k.split(':');const q=(PE.f.pts||[])[+i];if(q)q[c]=el.value;if(c!=='cd')return}PE.f.cMan=1;
       const su=ptSuma(PE.f);if(Number.isFinite(su))PE.f.costo=String(su);try{const t=root.getElementById('peCdTot');if(t)t.textContent='Total del servicio: '+(Number.isFinite(su)?M(su):'S/ —')}catch(_){}return}
     if(PE.f&&k.startsWith('pe:pq:')){const [,,i,c]=k.split(':');const q=PE.f.paqs[+i];if(q)q[c]=el.value;return}
    if(PE.f&&k==='pe:moto'){PE.f.moto=el.value;key='';pintar();return}
    if(PE.f&&PE.f.tipo==='compra'&&(k==='pe:lugar'||/^pe:pt:\d+:nom$/.test(k)))lugBuscar(el,k);
    if(PE.f&&k==='pe:doc'&&String(PE.f.comp||'').toLowerCase()==='factura'){const ruc=String(el.value||'').replace(/\D/g,'');PE.f.doc=el.value;if(ruc.length===11)rucAuto(PE.f,ruc);peVivo();return}
    if(PE.f&&k.startsWith('pe:')){PE.f[k.slice(3)]=el.value;if(k==='pe:costo')PE.f.cMan=1;peVivo();return}
    if(PE.f&&(k.startsWith('peq:')||k.startsWith('pep:'))){const x=PE.f.items[+k.slice(4)];if(x)x[k[2]==='q'?'q':'p']=el.value;peVivo();return}
    if(k==='mq'){mq=el.value;const g=root.getElementById('mG');if(g)g.innerHTML=HUBS[tab]&&tab!=='inicio'?hubSecs(tab):grupos()}}
  /* servicios combinados en una pantalla: cada formulario agregado está en un [data-gf]; lo que se toca o escribe ahí va a ese formulario */
  function gRuta(e){try{const G=gForms();if(G.length<2||!e||!e.target||!e.target.closest)return;const g=e.target.closest('[data-gf]');const x=g?G[+g.dataset.gf]:G[0];if(x)PE.f=x}catch(_){}}
  async function clic(e){gRuta(e);
    if(e.target.closest('[data-lnk]'))return;/* llamar / WhatsApp del motorizado: abre el enlace sin abrir el pedido */
    tocando=false;
    const t=e.target.closest('[data-t]');if(t){cajon=false;ir(t.dataset.t);return}
    const mc=e.target.closest('[data-mc]');if(mc){motoSel=motoSel===mc.dataset.mc?'':mc.dataset.mc;limite=40;key='';pintar();return}
    const c=e.target.closest('[data-c]');if(c){chip=c.dataset.c;if(chip!=='moto')motoSel='';limite=40;key='';pintar();return}
    const o=e.target.closest('[data-o]');if(o){const s=SEL();if(selModo&&s){const id=String(o.dataset.o);s.has(id)?s.delete(id):s.add(id);key='';pintar();return}{const od=L().find(x=>String(x.id)===String(o.dataset.o));if(od&&porCobrar(od)){alertaCobro(od);return}}abrirPedido(o.dataset.o);return}
    const cm=e.target.closest('[data-cm]');if(cm){const c=C2.caja;const m=c&&c.data&&c.data.motos.find(x=>String(x.id)===cm.dataset.cm);if(m){Object.assign(CJ,{moto:m,pane:'recibir',rec:'',recNota:'',dar:'',darMot:'',darNota:'',msg:'',ok:'',lim:40,abierta:null});sub='cajamoto';key='';try{history.pushState({pdApp:1},'')}catch(_){}pintar()}return}
    const sm=e.target.closest('[data-sm]');if(sm){const c=C2.sueldo;const m=c&&c.data&&c.data.motos.find(x=>String(x.id)===sm.dataset.sm);if(m){Object.assign(SL,{moto:m,per:'',monto:'',nota:'',msg:'',ok:'',pest:'',modo:'pago',vista:null,dia:null,f:{},cfg:null});sub='sueldomoto';key='';try{history.pushState({pdApp:1},'')}catch(_){}pintar()}return}
    const sp=e.target.closest('[data-sp]');if(sp){SL.per=sp.dataset.sp;const r=calcS(SL.moto);const p=r&&(r.periods||[]).find(x=>x.key===SL.per);if(p)SL.monto=Math.max(0,p.balance).toFixed(2);key='';pintar();return}
    const cli=e.target.closest('[data-cli]');if(cli){const x=(C2.cli&&C2.cli.data||[]).find(y=>String(y.id)===cli.dataset.cli);if(x){CL.sel=x;sub='cliente';key='';try{history.pushState({pdApp:1},'')}catch(_){}pintar()}return}
    const en=e.target.closest('[data-env]');if(en){let s2=[];try{s2=JSON.parse(localStorage.getItem('pidemas-admin-masivo-enviados')||'[]')}catch(_){}if(!s2.includes(en.dataset.env)){s2.push(en.dataset.env);try{localStorage.setItem('pidemas-admin-masivo-enviados',JSON.stringify(s2))}catch(_){}}setTimeout(()=>{const b=root.getElementById('mvL');if(b&&SEC[secK]&&SEC[secK].lista)b.innerHTML=SEC[secK].lista()},300);return}
    const sx=e.target.closest('[data-sx]');if(sx){e.preventDefault();if(sx.disabled)return;sx.disabled=true;try{await slAccion(sx.dataset.sx)}catch(err){SL.msg=String(err&&err.message||err)}finally{sx.disabled=false;key='';pintar()}return}
    const sa=e.target.closest('[data-sa]');if(sa&&SEC[secK]){e.preventDefault();if(sa.disabled)return;sa.disabled=true;try{await SEC[secK].a(sa.dataset.sa)}catch(err){mal(String(err&&err.message||err))}finally{sa.disabled=false;key='';pintar()}return}
    const cp=e.target.closest('[data-cp]');if(cp){if(CJ.pane===cp.dataset.cp)return;CJ.pane=cp.dataset.cp;CJ.msg='';CJ.ok='';
      if(C2.caja&&C2.caja.data&&!C2.caja.busy)C2.caja.t=Date.now();
      /* Las dos pestañas ya están en la página: solo se muestra una y se oculta la otra, sin redibujar nada (no salta) */
      if(sub==='cajamoto'&&root.querySelector('[data-pane]')){const want=CJ.pane;const l0=root.querySelector('.list'),w0=l0?l0.scrollTop:0;
        root.querySelectorAll('[data-pane]').forEach(el=>{const on=el.dataset.pane===want;el.style.display=on?(el.tagName==='DIV'?'contents':''):'none'});
        root.querySelectorAll('[data-cp]').forEach(b=>b.classList.toggle('on',b.dataset.cp===want));
        root.querySelectorAll('.list > .err, .list > .msgok').forEach(x=>x.remove());fijarScroll(l0,w0);
        try{const v=vista();key='cajamoto|'+v.head+v.body+(v.foot||'')+nav()}catch(_){}
        return}
      /* cambio de pestaña fluido: no vuelve a descargar la caja y deja las pestañas en el mismo lugar de la pantalla */
      if(C2.caja&&C2.caja.data&&!C2.caja.busy)C2.caja.t=Date.now();
      {const lst=root.querySelector('.list'),sg=cp.closest('.seg');if(lst&&sg){const off=sg.getBoundingClientRect().top-lst.getBoundingClientRect().top+lst.scrollTop;lst.scrollTop=Math.max(0,Math.min(lst.scrollTop,off-12))}}
      key='';pintar();return}
    const dq=e.target.closest('[data-dq]');if(dq){CJ.dar=dq.dataset.dq;key='';pintar();return}
    const mot=e.target.closest('[data-mot]');if(mot){CJ.darMot=mot.dataset.mot;CJ.darPed='';key='';pintar();return}
    const dpd=e.target.closest('[data-dped]');if(dpd){CJ.darPed=CJ.darPed===dpd.dataset.dped?'':dpd.dataset.dped;const xs=(CJ.darPeds||[]).find(y=>y.id===CJ.darPed);if(xs&&xs.cobra!=='moto'&&xs._gasto>0){const deb=P.r2(xs._gasto-(xs._dado||0));if(deb>0)CJ.dar=String(deb)}key='';pintar();return}
    const dmt=e.target.closest('[data-dmet]');if(dmt){CJ.darMet=dmt.dataset.dmet;if(CJ.darMet!=='Yape')CJ.darCap=null;key='';pintar();return}
    const sxd=e.target.closest('[data-sxd]');if(sxd){SL.det=!SL.det;key='';pintar();return}
     const cjf=e.target.closest('[data-cjf]');if(cjf){CJ.fil=cjf.dataset.cjf;key='';pintar();return}
     const cjt=e.target.closest('[data-cjtodo]');if(cjt){CJ.rec=(CJ.recBal||0).toFixed(2);key='';pintar();return}
     const cjn=e.target.closest('[data-cjnota]');if(cjn){CJ.verNota=true;key='';pintar();setTimeout(()=>{const i=root.getElementById('cjRN');if(i)i.focus()},60);return}
     const cjh=e.target.closest('[data-cjh]');if(cjh){const k=cjh.dataset.cjh;if(k==='clall'){CJ.clAll=!CJ.clAll;key='';pintar();return}CJ.hist=CJ.hist===k?null:k;if(CJ.hist==='corr'&&!(CJ.corr&&CJ.moto&&CJ.corr.moto===String(CJ.moto.id))){try{Promise.resolve(cajaAccion('cj:corr')).finally(()=>{key='';pintar()})}catch(_){}}key='';pintar();return}
     const cl=e.target.closest('[data-cl]');if(cl){const i=+cl.dataset.cl;CJ.abierta=CJ.abierta===i?null:i;key='';pintar();return}
    const dl=e.target.closest('[data-del]');if(dl){await cajaBorrar(dl.dataset.del,dl.dataset.cerrada==='1');key='';pintar();return}
    const rv=e.target.closest('[data-rv]');if(rv){e.preventDefault();await cajaRevision(rv.dataset.rv);key='';pintar();return}
    const g=e.target.closest('[data-g]');if(g){abiertoGr=abiertoGr===g.dataset.g?null:g.dataset.g;key='';pintar();return}
    const it=e.target.closest('[data-it]');if(it){cajon=false;nuevoAb=false}if(it&&NSV[it.dataset.it]){const wt={'recojo y entrega':'recojo',compra:'compra',encomienda:'encomienda'}[it.dataset.it];if(wt){pintar();abrirWebSvc(wt);return}svcNuevo(it.dataset.it);return}if(it&&it.dataset.it==='pedidos'){ir('inicio');return}if(it&&(it.dataset.it==='cajas'||it.dataset.it==='sueldos'||it.dataset.it==='clientes')&&!SEC[it.dataset.it]){ir(it.dataset.it==='cajas'?'caja':it.dataset.it==='sueldos'?'sueldo':'clientes');return}if(it&&SEC[it.dataset.it]){abrirSec(it.dataset.it);return}if(it){const b=document.querySelector(`#pdMenu .m3It[data-txt="${CSS.escape(it.dataset.it)}"]`);if(b){marca='menu';kick=it.dataset.gk||'Pidemás';ultimo=((it.querySelector('.tx')||it.querySelector('span')||{}).textContent||'').trim();if(movido)volverLista();prepararPag();b.click();key='';pintar();setTimeout(pintar,80)}return}
    const chm=e.target.closest('[data-chmas]');if(chm){const c=chm.parentNode.querySelector('.chips');if(c){const fin=c.scrollLeft+c.clientWidth>=c.scrollWidth-4;c.scrollTo({left:fin?0:c.scrollLeft+Math.max(160,c.clientWidth*.6),behavior:'smooth'});setTimeout(()=>chm.classList.toggle('fin',c.scrollLeft+c.clientWidth>=c.scrollWidth-4),400)}return}
    const a=e.target.closest('[data-a]');if(!a)return;
    if(a.dataset.a.startsWith('cj:dia:')||a.dataset.a.startsWith('cj:efe:')){if(a.disabled||window.__pdCjBusy)return;a.disabled=true;window.__pdCjBusy=true;try{await cajaAccion(a.dataset.a,a)}catch(er){CJ.msg='No se pudo registrar: '+String(er&&er.message||er)}finally{window.__pdCjBusy=false;key='';pintar()}return}
    if(PE.f&&a.dataset.a.startsWith('pe:cli:')){nsUsarCli(PE.f,a.dataset.a.slice(7));key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:lugsel:')){const P3=a.dataset.a.split(':'),x=LUG.r[+P3[P3.length-1]];if(!x)return;const f=PE.f,link='https://maps.google.com/?q='+x.lat.toFixed(6)+','+x.lng.toFixed(6);
      if(P3[2]==='lugar'){f.lugar=x.nom;f.ldir=x.dir;f.lugarUrl=link}else{const q=(f.pts||[])[+P3[3]];if(!q)return;q.nom=x.nom;q.dir=x.dir;q.ubi=link}
      f.tf=null;LUG.r=[];key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:mapa:')){const [,,k,dk,t]=a.dataset.a.split(':');const f=PE.f;const el2=window.pdMapa&&pdMapa.elegir;if(!el2)return;
      const r=await el2({titulo:decodeURIComponent(t||''),centro:coordsDe(f[k])});if(!r)return;const link='https://maps.google.com/?q='+Number(r.lat).toFixed(6)+','+Number(r.lng).toFixed(6);
      const lin=[r.linea,r.sub].filter(Boolean).join(', ');f[k]=link;if(k==='lugarUrl'){if(!String(f.lugar||'').trim()&&lin)f.lugar=lin;if(!String(f.ldir||'').trim()&&lin)f.ldir=lin}else if(dk&&!String(f[dk]||'').trim()&&lin)f[dk]=lin;f.tf=null;key='';pintar();return}
    if(PE.f&&a.dataset.a==='pe:tarifa'&&PE.f.nuevo){const f=PE.f;f.cMan=0;f._tsig='';f.tf={t:'Calculando…'};tarAuto(f);key='';pintar();return}
    if(PE.f&&a.dataset.a==='pe:tarifa'){const f=PE.f;f.tf={t:'Calculando…'};key='';pintar();
      try{const T=window.pdTarifa;await T.cargar();const dest=coordsDe(f.tipo==='compra'?f.ubi:f.eubi),orig=coordsDe(f.tipo==='compra'?f.lugarUrl:f.rubi);
        if(!dest){f.tf={mal:1,t:'Falta la ubicación de entrega: pega el enlace o márcala en el mapa.'}}
        else{let km=0,aprox=false;if(orig){const d=await T.distanciaRuta(orig,dest);km=d.km;aprox=d.aproximado}
          const t=T.calcular({km,destino:dest,origen:orig,aproximado:aprox});f.costo=t.total.toFixed(2);
          f.tf={t:'<b>'+M(t.total)+'</b>'+(km?' · '+km.toFixed(2)+' km'+(aprox?' (aprox.)':''):'')+(t.zona?' · Zona '+E(t.zona):'')+(orig?'':' · Sin ubicación de '+(f.tipo==='compra'?'la compra':'recojo')+': tarifa base o de zona')}}}
      catch(err){f.tf={mal:1,t:'No se pudo calcular: '+E(err?.message||err)}}key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:fotox:')){const P2=a.dataset.a.split(':'),LG=+P2[2],q=LG>=0?(PE.f.pts||[])[LG]:PE.f;if(q)(q.fotos||[]).splice(+P2[3],1);key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:abrep:')){const v=+a.dataset.a.slice(9);PE.f.abreP=PE.f.abreP===v?-1:v;key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:abre:')){const v=a.dataset.a.slice(8);PE.f.abre=PE.f.abre===v?'-':v;key='';pintar();return}
    if(PE.f&&a.dataset.a==='pe:pt+'){const f=PE.f;f.pts=f.pts||[];if(f.pts.length<5){f.pts.push({nom:'',tel:'',dir:'',ref:'',ubi:'',que:'',anom:'',cd:''});if(f.nuevo)f.paso=nsIdx(f,(f.tipo==='compra'?'Información de la compra · lugar ':'Punto de recojo ')+(f.pts.length+1));f.msg=''}key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:ptx:')){(PE.f.pts||[]).splice(+a.dataset.a.slice(7),1);if(!PE.f.pts.length)PE.f.cdp='';if(+PE.f.pagapt>1+PE.f.pts.length)PE.f.pagapt='1';PE.f.paso=Math.min(PE.f.paso||0,nsPasos(PE.f).length-1);key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:ptmapa:')){const q=(PE.f.pts||[])[+a.dataset.a.slice(10)];const el2=window.pdMapa&&pdMapa.elegir;if(!q||!el2)return;
      const r=await el2({titulo:(PE.f.tipo==='compra'?'Lugar de compra ':'Punto de recojo ')+(+a.dataset.a.slice(10)+2),centro:coordsDe(q.ubi)||coordsDe(PE.f.tipo==='compra'?PE.f.lugarUrl:PE.f.rubi)});if(!r)return;
      q.ubi='https://maps.google.com/?q='+Number(r.lat).toFixed(6)+','+Number(r.lng).toFixed(6);const lin=[r.linea,r.sub].filter(Boolean).join(', ');if(PE.f.tipo==='compra'){if(!String(q.nom||'').trim()&&lin)q.nom=lin;if(!String(q.dir||'').trim()&&lin)q.dir=lin}else if(!String(q.dir||'').trim()&&lin)q.dir=lin;key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:pqmapa:')){const q=PE.f.paqs[+a.dataset.a.slice(10)];const el2=window.pdMapa&&pdMapa.elegir;if(!q||!el2)return;
      const r=await el2({titulo:'Agencia '+String(q.ag||'').trim(),centro:coordsDe(q.agubi)||coordsDe(nsAgU(q.ag))});if(!r)return;
      q.agubi='https://maps.google.com/?q='+Number(r.lat).toFixed(6)+','+Number(r.lng).toFixed(6);key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:pks:')){const [,,i,c,...v]=a.dataset.a.split(':');pkSet(PE.f,+i,c,v.join(':'));key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:pkmapa:')){const i=+a.dataset.a.slice(10),f=PE.f;const el2=window.pdMapa&&pdMapa.elegir;if(!el2||!pkObj(f,i))return;
      const r=await el2({titulo:'Agencia '+String(pkGet(f,i,'ag')||'').trim(),centro:coordsDe(pkGet(f,i,'agubi'))||coordsDe(nsAgU(pkGet(f,i,'ag')))});if(!r)return;
      pkSet(f,i,'agubi','https://maps.google.com/?q='+Number(r.lat).toFixed(6)+','+Number(r.lng).toFixed(6));key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:pr+:')){const L=+a.dataset.a.slice(7);prodsDe(PE.f,L).push({n:'',c:'1'});key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:prx:')){const [,,L,j]=a.dataset.a.split(':');prodsDe(PE.f,+L).splice(+j,1);prodsTxt(PE.f,+L);key='';pintar();return}
    if(PE.f&&PE.f.agG&&a.dataset.a.startsWith('pe:agpq:')){const f=PE.f,gi=+a.dataset.a.slice(8);if(f.agG.reduce((x,y)=>x+y,0)>=8){f.msg='Máximo 8 paquetes por encomienda.';key='';pintar();return}
      const at=f.agG.slice(0,gi+1).reduce((x,y)=>x+y,0);f.paqs.splice(at-1,0,{ag:'',dest:'',tpago:'',tenv:'',ind:'',agubi:'',igual:'',rn:'',rd:'',rt:''});f.agG[gi]++;f.abreP=at;agSync(f);f.msg='';key='';pintar();return}
    if(PE.f&&PE.f.agG&&a.dataset.a.startsWith('pe:agpqx:')){const f=PE.f,k=+a.dataset.a.slice(9);if(k<1)return;let acc=0,gi=0;for(;gi<f.agG.length;gi++){if(k<acc+f.agG[gi])break;acc+=f.agG[gi]}
      if(gi<f.agG.length&&f.agG[gi]>1){f.paqs.splice(k-1,1);f.agG[gi]--}key='';pintar();return}
    if(PE.f&&PE.f.agG&&a.dataset.a.startsWith('pe:agx:')){const f=PE.f,gi=+a.dataset.a.slice(7);if(gi<1||gi>=f.agG.length)return;const st=f.agG.slice(0,gi).reduce((x,y)=>x+y,0);f.paqs.splice(st-1,f.agG[gi]);f.agG.splice(gi,1);f.paso=Math.min(f.paso||0,nsPasos(f).length-1);key='';pintar();return}
    if(PE.f&&PE.f.agG&&a.dataset.a==='pe:ag+'){const f=PE.f;if(f.agG.length<4&&f.agG.reduce((x,y)=>x+y,0)<8){f.agG.push(1);agTotal(f);f.paso=nsIdx(f,'Agencia '+f.agG.length)}key='';pintar();return}
    if(PE.f&&a.dataset.a==='pe:cp+'){const f=PE.f;f.cps=f.cps||[];if(f.cps.length<5){f.cps.push({nom:'',dir:'',ubi:'',que:'',presu:''});f.paso=nsIdx(f,'Compra '+f.cps.length);f.abre='c'+(f.cps.length-1);f.msg=''}key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:cpx:')){const f=PE.f,i=+a.dataset.a.slice(7);if((f.cpsY||[]).some(n=>n>=i+1)){f.msg='Esa compra ya la hizo el motorizado: no se puede quitar.';key='';pintar();return}(f.cps||[]).splice(i,1);f.paso=Math.min(f.paso||0,nsPasos(f).length-1);key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:cpset:')){const [,,i,v]=a.dataset.a.split(':');const q=(PE.f.cps||[])[+i];if(q)q.presu=v;key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:cpmapa:')){const i=+a.dataset.a.slice(10),q=(PE.f.cps||[])[i];const el2=window.pdMapa&&pdMapa.elegir;if(!q||!el2)return;
      const r=await el2({titulo:'Compra '+(i+1),centro:coordsDe(q.ubi)||coordsDe(PE.f.rubi)});if(!r)return;q.ubi='https://maps.google.com/?q='+Number(r.lat).toFixed(6)+','+Number(r.lng).toFixed(6);const lin=[r.linea,r.sub].filter(Boolean).join(', ');if(!String(q.dir||'').trim()&&lin)q.dir=lin;if(!String(q.nom||'').trim()&&r.linea)q.nom=r.linea;key='';pintar();return}
    if(PE.f&&a.dataset.a==='pe:en+'){const f=PE.f;f.ents=f.ents||[];if(f.ents.length<5){f.ents.push({nom:'',tel:'',dir:'',ref:'',ubi:'',que:''});f.paso=nsIdx(f,'Entrega '+(f.ents.length+1))}key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:enx:')){(PE.f.ents||[]).splice(+a.dataset.a.slice(7),1);PE.f.paso=Math.min(PE.f.paso||0,nsPasos(PE.f).length-1);key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:enmapa:')){const i=+a.dataset.a.slice(10),q=(PE.f.ents||[])[i];const el2=window.pdMapa&&pdMapa.elegir;if(!q||!el2)return;
      const r=await el2({titulo:'Entrega '+(i+2),centro:coordsDe(q.ubi)||coordsDe(PE.f.eubi)});if(!r)return;q.ubi='https://maps.google.com/?q='+Number(r.lat).toFixed(6)+','+Number(r.lng).toFixed(6);const lin=[r.linea,r.sub].filter(Boolean).join(', ');if(!String(q.dir||'').trim()&&lin)q.dir=lin;key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:cnt:cps:')){const n=Math.max(0,Math.min(5,+a.dataset.a.slice(11)||0)),f=PE.f;f.cps=f.cps||[];while(f.cps.length<n)f.cps.push({nom:'',dir:'',ubi:'',que:'',presu:''});if(f.cps.length>n)f.cps.splice(n);key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:cnt:')){const [,,k,v]=a.dataset.a.split(':'),n=Math.max(1,+v||1),f=PE.f;
      if(k==='pts'){f.pts=f.pts||[];while(f.pts.length<n-1)f.pts.push({nom:'',tel:'',dir:'',ref:'',ubi:'',que:'',anom:'',cd:'',prods:[{n:'',c:'1'}]});if(f.pts.length>n-1)f.pts.splice(n-1);if(!f.pts.length)f.cdp='';if(+f.pagapt>1+f.pts.length)f.pagapt='1'}
      if(k==='ents'){f.ents=f.ents||[];while(f.ents.length<n-1)f.ents.push({nom:'',tel:'',dir:'',ref:'',ubi:'',que:''});if(f.ents.length>n-1)f.ents.splice(n-1)}
      if(k==='ags'){f.agG=(f.agG||[1]).slice(0,n);while(f.agG.length<n)f.agG.push(1);agTotal(f)}
      if(/^agp\d+$/.test(k)){f.agG=f.agG||[1];const gi=+k.slice(3);if(gi<f.agG.length){f.agG[gi]=n;agTotal(f)}}
      if(k==='paqs'){f.paqs=f.paqs||[];while(f.paqs.length<n-1)f.paqs.push({ag:'',dest:'',tpago:'',tenv:'',ind:'',agubi:'',igual:'',rn:'',rd:'',rt:''});if(f.paqs.length>n-1)f.paqs.splice(n-1)}
      key='';pintar();return}
    if(PE.f&&a.dataset.a==='pe:pqadd'){const f=PE.f;f.paqs=f.paqs||[];if(f.paqs.length<4){f.paqs.push({ag:'',dest:'',tpago:'',tenv:'',ind:'',agubi:'',igual:'',rn:'',rd:'',rt:''});f.paso=nsIdx(f,'Paquete '+(f.paqs.length+1));f.msg=''}key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:cant:')){const n=Math.max(1,Math.min(3,+a.dataset.a.slice(8)||1)),f=PE.f;f.paqs=f.paqs||[];
      while(f.paqs.length<n-1)f.paqs.push({ag:'',dest:'',tpago:'',tenv:'',ind:'',agubi:'',igual:'',rn:'',rd:'',rt:''});
      if(f.paqs.length>n-1)f.paqs.splice(n-1);key='';pintar();return}
    if(PE.f&&a.dataset.a==='pe:pq+'){if(PE.f.paqs.length<2)PE.f.paqs.push({ag:'',dest:'',tpago:'',tenv:'',ind:'',agubi:'',igual:'',rn:'',rd:'',rt:''});key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:pqx:')){PE.f.paqs.splice(+a.dataset.a.slice(7),1);const P=nsPasos(PE.f);PE.f.paso=Math.min(PE.f.paso||0,P.length-1);key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:comb:')){combAgregar(PE.f,a.dataset.a.slice(8));return}
    if(PE.f&&a.dataset.a.startsWith('pe:gtab:')){const g=gForms()[+a.dataset.a.slice(8)];if(g&&g!==PE.f){/* el motorizado elegido vale para todos */const m=PE.f.moto;PE.f=g;if(m&&!g.creado)g.moto=m;g.abre='-';key='';pintar();try{const l=root.querySelector('.list');if(l)l.scrollTop=0}catch(_){}}return}
    if(PE.f&&a.dataset.a==='pe:gab'){PE.f.bOpen=PE.f.bOpen===false;key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:gdel:')){const G=gForms(),i=+a.dataset.a.slice(8),g=G[i];if(!g||g.creado)return;G.splice(i,1);if(PE.f===g)PE.f=G[0];if(G.length<2)PE.g=null;key='';pintar();return}
    if(PE.f&&a.dataset.a==='pe:crear'){if(a.disabled)return;const f=PE.f;
      if(typeof window.pdServicioAbierto==='function'&&!window.pdServicioAbierto()&&!(await conf('Pidemás recibe pedidos de 9:00 a. m. a 9:30 p. m. ¿Quieres registrar este servicio de todas formas?')))return;
      const G=gForms().length>1&&gForms().includes(f)?gForms():[f];
      if(G.length>1){const m=G.map(x=>x.moto).find(Boolean)||'';G.forEach(x=>{if(!x.creado)x.moto=m});if(!PE.g.grupo)PE.g.grupo=(crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16)));G.forEach(x=>x.grupo=PE.g.grupo)}
      a.disabled=true;a.textContent=G.length>1?'Creando pedidos…':'Creando pedido…';const win=G.some(x=>x.moto&&!x.creado)?window.open('about:blank','_blank'):null;let usado=false,mala=null;
      for(const x of G){if(x.creado)continue;
        try{const id=await svcCrear(x,usado?null:win);if(id){x.creado=id;if(x.moto)usado=true}else{mala=x;break}}
        catch(err){x.msg='No se pudo crear: '+(err?.message||err);mala=x;break}}
      if(win&&!usado)try{win.close()}catch(_){}
      if(!mala){const ids=G.map(x=>x.creado);ok(G.length>1?G.length+' pedidos creados y unidos':'Pedido creado');PE.f=null;PE.g=null;sub=null;key='';pintar();setTimeout(()=>{try{window.pdAbrirPasosAdmin&&window.pdAbrirPasosAdmin(ids[0])}catch(_){}},300);return}
      PE.f=mala;if(!mala.msg)mala.msg='Revisa este formulario.';
      key='';pintar();mal((G.length>1?mala.sv+': ':'')+mala.msg);const er=root.querySelector('.err');if(er)er.scrollIntoView({block:'center'});return}
    if(PE.f&&(a.dataset.a==='pe:sig'||a.dataset.a==='pe:atr')){const f=PE.f;f.msg='';
        if(a.dataset.a==='pe:sig'){const m=nsFalta(f);if(m){f.msg=m;key='';pintar();mal(m);const er=root.querySelector('.err');if(er)er.scrollIntoView({block:'center'});return}f.paso=Math.min((f.paso||0)+1,nsPasos(f).length-1)}
        else f.paso=Math.max(0,(f.paso||0)-1);
        key='';pintar();const l=root.querySelector('.list');if(l)l.scrollTop=0;return}
      if(PE.f&&a.dataset.a.startsWith('pe:mo:')){const v=a.dataset.a.slice(6);PE.f.moto=String(PE.f.moto)===v?'':v;key='';pintar();return}
      if(PE.f&&a.dataset.a.startsWith('pe:pqs:')){const [,,i,k,...v]=a.dataset.a.split(':');const q=PE.f.paqs[+i];if(q)q[k]=v.join(':');key='';pintar();return}
      if(PE.f&&/^pe:(ag|ds):\d+$/.test(a.dataset.a)){const [,t,k]=a.dataset.a.split(':'),f=PE.f;
        if(t==='ag'){const x=(PE.ags||[])[+k];if(x){if(String(f.ag).trim().toLowerCase()!==String(x.nombre).trim().toLowerCase()){f.dest='';f.agubi=''}f.ag=x.nombre;const u=nsAgU(x.nombre);if(u&&!coordsDe(f.agubi))f.agubi=u}}
        else{const x=nsDsL(f.ag)[+k];if(x)f.dest=x.destino_final}
        key='';pintar();return}
      if(PE.f&&/^pe:pq(ag|ds):\d+:\d+$/.test(a.dataset.a)){const [,t,i,k]=a.dataset.a.split(':'),q=PE.f.paqs[+i];
        if(q){if(t==='pqag'){const x=(PE.ags||[])[+k];if(x){if(String(q.ag).trim().toLowerCase()!==String(x.nombre).trim().toLowerCase()){q.dest='';q.agubi=''}q.ag=x.nombre;const u=nsAgU(x.nombre);if(u&&!coordsDe(q.agubi))q.agubi=u}}else{const x=nsDsL(q.ag)[+k];if(x)q.dest=x.destino_final}}
        key='';pintar();return}
      if(PE.f&&a.dataset.a.startsWith('pe:set:')){const [,,k,...v]=a.dataset.a.split(':');PE.f[k]=v.join(':');if(k==='costo')PE.f.cMan=1;if(k==='precoj'&&PE.f.precoj==='no')PE.f.prm='';if(k==='prm')PE.f.precoj='si';if(k==='pide'&&PE.f.tipo==='recojo'){PE.f.quien=PE.f.pide;PE.f.cli=null}if(k==='pide'&&PE.f.tipo==='enc'){PE.f.cli=null;PE.f.quien=PE.f.pide}if(k==='para'&&PE.f.tipo==='compra')PE.f.quien='envia';key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:met:')){PE.f.metodo=a.dataset.a.slice(7);key='';pintar();return}
    if(PE.f&&a.dataset.a.startsWith('pe:quitar:')){const i=+a.dataset.a.slice(10),x=PE.f.items[i];if(x&&PE.f.items.length>1){PE.f.quitar.push(x.id);PE.f.items.splice(i,1);key='';pintar()}else if(x){(window.pdAviso||alert)('El pedido debe tener al menos un producto.')}return}
    switch(a.dataset.a){
      case 'hub':volverTab(false);break;
      case 'cajon':if(!cajon&&paginaVieja())cerrarVieja();cajon=!cajon;if(cajon){abiertoGr=null;mq='';cajonT=Date.now();try{history.pushState({pdApp:1,cajon:1},'')}catch(_){}}else if(history.state&&history.state.cajon){ignorarPop=true;history.back()}key='';pintar();break;
      case 'act':{a.classList.add('spin');const r=$('refreshOrders');if(r)r.click();else try{await window.loadOrders()}catch(_){}setTimeout(()=>{key='';pintar()},800);break}
      case 'bell':{SF['__avisos']=SF['__avisos']||{};SF['__avisos'].vis=Number((()=>{try{return localStorage.getItem('pdaAvisosVisto')}catch(_){return 0}})())||0;SF['__avisos'].c='todos';abrirSec('__avisos');setTimeout(()=>{try{window.pdaAvisos&&window.pdaAvisos.marcarVisto()}catch(_){}},1500);break}
      case 'atendidos':chip='entregado';limite=40;tab='inicio';key='';pintar();break;
      case 'nuevo':nuevoAb=false;frecAb=false;cajon=false;mq='';{const f0=SF[LP_K];if(f0&&f0.res&&f0.res.ok)SF[LP_K]={}}try{if(window.PdPasos&&PdPasos.isOpen())PdPasos.close()}catch(_){}abrirSec(LP_K);break;
      case 'nuevoX':nuevoAb=false;key='';pintar();break;
      case 'selmodo':{selModo=!selModo;const s=SEL();if(!selModo&&s)s.clear();key='';pintar();break}
      case 'seleditar':{const s2=SEL();if(!s2||s2.size!==1)break;const id=[...s2][0];selModo=false;s2.clear();await pedidoEditar(id);break}
      case 'movfecha':{const s=SEL();if(!s||!s.size||a.disabled)break;a.disabled=true;try{await moverFechaSel(s)}catch(err){console.error('Mover fecha:',err);(window.pdAviso||alert)('No se pudo mover: '+String(err?.message||err))}finally{a.disabled=false}if(!s.size)selModo=false;key='';pintar();break}
      case 'borrar':{const s=SEL();if(!s||!s.size||a.disabled)break;a.disabled=true;try{await borrarSel(s)}catch(err){console.error('Eliminar pedidos:',err);(window.pdAviso||alert)('No se pudo eliminar: '+String(err?.message||err))}finally{a.disabled=false}if(!s.size)selModo=false;key='';pintar();break}
      case 'mas':limite+=40;key='';pintar();break;
      case 'volver':if(sub==='sec'&&secK==='configurar negocios'&&SF[secK]&&SF[secK].ord){SF[secK].ord=null;key='';pintar();break}if(sub==='pedidoform'&&volverIA){volverIA=false;sub='sec';secK=LP_K;key='';pintar();break}if(sub==='sueldomoto'&&SL.vista){cerrarV();SL.msg='';key='';pintar();break}sub=null;key='';pintar();if(history.state?.pdApp){ignorarPop=true;history.back()}break;
      case 'cj:act':if(C2.caja)C2.caja.t=0;datosCaja(true);key='';pintar();break;
      case 'cj:uno':await recargaMoto();break;
      case 'sl:act':if(C2.sueldo)C2.sueldo.t=0;datosSueldo(true);key='';pintar();break;
      case 'cl:nuevo':if(CL.f&&!CL.f.id&&sub==='clienteform')break;CL.f={id:'',nombre:'',tel:'',dni:'',dir:'',ref:'',ubi:'',lat:null,lng:null,paso:0,msg:''};{const q=CL.q.trim();if(q){if(/^\d[\d\s]{5,}$/.test(q))CL.f.tel=q.replace(/\s/g,'');else CL.f.nombre=q}}if(!sub)try{history.pushState({pdApp:1},'')}catch(_){}sub='clienteform';key='';pintar();break;
      case 'cl:editar':{const x=CL.sel,u0=cliU(x),esU=/^https?:/i.test(u0);CL.f={id:x.id,nombre:cliN(x),tel:cliT(x),dni:x.documento||x.dni||'',dir:x.direccion||'',ref:esU?'':u0,ubi:esU?u0:'',lat:x.latitud??null,lng:x.longitud??null,paso:0,msg:''};sub='clienteform';key='';pintar();break}
      case 'cl:sig':{const f=CL.f;if(!f)break;/* se avanza con los datos que haya; lo que falte se completa después */f.msg='';f.paso=Math.min((f.paso||0)+1,2);key='';pintar();break}
      case 'cl:atras':if(CL.f){CL.f.paso=Math.max((CL.f.paso||0)-1,0);CL.f.msg=''}key='';pintar();break;
      case 'cl:imp':{let sel;try{sel=await agendaElegir(true)}catch(e){if(e&&e.name!=='AbortError'&&e.name!=='InvalidStateError')alert(e.message||String(e));break}
        if(!sel||!sel.length)break;const ya=new Set(((C2.cli&&C2.cli.data)||[]).map(c=>dig(cliT(c)).slice(-9)).filter(Boolean));
        const nuevos=[],vistos=new Set();let sinTel=0,rep2=0;
        for(const c of sel){if(!c.tel){sinTel++;continue}if(ya.has(c.tel)||vistos.has(c.tel)){rep2++;continue}vistos.add(c.tel);nuevos.push({nombre_completo:c.nombre||c.tel,telefono:c.tel,direccion:c.dir||null,activo:true})}
        if(!nuevos.length){CL.imp='No hay contactos nuevos'+(rep2?' ('+rep2+' ya estaban)':'')+(sinTel?' · '+sinTel+' sin celular':'');key='';pintar();break}
        if(!(await (window.pdAdmPregunta||window.pdConfirmar||(t=>Promise.resolve(confirm(t))))('¿Guardar '+nuevos.length+' contacto'+(nuevos.length>1?'s':'')+' como clientes?'+(rep2?'\n'+rep2+' ya estaban y no se duplican.':'')+(sinTel?'\n'+sinTel+' sin celular no se guardan.':''))))break;
        const q=await D().from('clientes').insert(nuevos);
        CL.imp=q.error?'No se pudo importar: '+q.error.message:'Importados '+nuevos.length+' contacto'+(nuevos.length>1?'s':'')+(rep2?' · '+rep2+' ya estaban':'');
        if(C2.cli)C2.cli.t=0;datosCli(true);key='';pintar();break}
      case 'cl:rf':{if(C2.cli)C2.cli.t=0;datosCli(true);try{window.loadClientes&&window.loadClientes()}catch(_){}key='';pintar();break}
      case 'cl:lista':if(sub==='clienteform'){CL.f=null;volverSub()}break;
      case 'cl:sinmapa':if(CL.f){CL.f.lat=null;CL.f.lng=null;CL.f.dirMapa=''}key='';pintar();break;
      case 'cl:mapa':{const f=CL.f,el2=window.pdMapa&&pdMapa.elegir;if(!f)break;if(!el2){(window.pdAviso||alert)('El mapa no está disponible.');break}const r=await el2({titulo:'Ubicación de '+(f.nombre||'el cliente'),centro:f.lat!=null?{lat:+f.lat,lng:+f.lng}:null});if(r&&CL.f===f){f.lat=r.lat;f.lng=r.lng;f.dirMapa=r.direccion||[r.linea,r.sub].filter(Boolean).join(', ');if(!f.dir.trim()&&f.dirMapa)f.dir=f.dirMapa}key='';pintar();break}
      case 'cl:guardar':{if(a.disabled)break;a.disabled=true;try{await cliGuardar()}finally{key='';pintar()}break}
      case 'cl:borrar':await cliBorrar();break;
      case 'pe:guardar':{if(a.disabled)break;a.disabled=true;a.textContent='Guardando…';try{await pedidoGuardar()}catch(err){if(PE.f)PE.f.msg='No se pudo guardar: '+(err?.message||err)}finally{if(PE.f){key='';pintar();if(PE.f.msg){(window.pdAviso||alert)(PE.f.msg);const er=root.querySelector('.err');if(er)er.scrollIntoView({block:'center'})}}}break}
      case 'cl:mas':CL.lim+=60;{const b=root.getElementById('clL');if(b)b.innerHTML=clFilas()}break;
      case 'sec:rf':recargar(secK);key='';pintar();break;
      case 'cj:mas':CJ.lim+=40;key='';pintar();break;
      case 'cj:recibir':case 'cj:dif':case 'cj:dar':{if(a.disabled||window.__pdCjBusy)break;a.disabled=true;window.__pdCjBusy=true;try{await cajaAccion(a.dataset.a,a)}finally{window.__pdCjBusy=false;key='';pintar()}break}
      case 'perfil':{cajon=false;if(SF['__perfil'])SF['__perfil'].vista=null;abrirSec('__perfil');break;ultimo='Mi perfil';marca='menu';kick='Mi cuenta';const b=document.querySelector('#pdMenu .m3Top');if(b)b.click();setTimeout(()=>{key='';pintar()},120);break}
      case 'salir':{if(!(await conf('¿Cerrar sesión en este teléfono? Dejarás de recibir avisos de pedidos aquí.')))break;const b=document.querySelector('#pdMenu .m3Out');if(b)b.click();else document.getElementById('logout')?.click();break}
    }
  }
  addEventListener('popstate',()=>{if(window.__pdPopPropio)return;if(ignorarPop){ignorarPop=false;return}if(sub==='sec'&&secK==='__perfil'&&SF['__perfil']&&SF['__perfil'].vista==='clave'){SF['__perfil'].vista=null;key='';pintar();return}if(cajon){if(Date.now()-cajonT<600)return;cajon=false;key='';pintar();return}if(sub==='sueldomoto'&&SL.vista){SL.vista=null;SL.msg='';key='';pintar();return}if(sub==='pedidoform'&&volverIA){volverIA=false;sub='sec';secK=LP_K;try{history.pushState({pdApp:1},'')}catch(_){}key='';pintar();return}if(sub){sub=null;key='';pintar();return}if(desde.length){volverTab(true)}});
  setInterval(pintar,600);
  /* Aviso cuando un pedido se entrega: dice si el motorizado quedó libre */
  {const FIN=/^(entregado|completado|finalizado)$/,CERR=/^(entregado|completado|finalizado|cancelad[oa]|anulado|rechazado|no_entregado)$/;let prev=null;let th=null,tr=null,tq=0;
    function tostada(t,s2,id){
      if(!th){th=document.createElement('pd-aviso-entrega');th.setAttribute('data-pd-aislado','1');tr=th.attachShadow({mode:'open'});
        tr.innerHTML=`<style>:host{all:initial;position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:2147483600;display:none;font-family:PdInter,Inter,system-ui,sans-serif}
.t{max-width:520px;margin:0 auto;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;border-radius:18px;background:#FFFFFF;border:1px solid #CDEBD8;box-shadow:0 12px 30px rgba(31,26,23,.16);cursor:pointer;animation:a .2s ease-out}
@keyframes a{from{transform:translateY(-8px);opacity:0}to{transform:none;opacity:1}}
.i{flex:0 0 42px;width:42px;height:42px;border-radius:50%;background:#E9F6EE;color:#15803D;display:flex;align-items:center;justify-content:center}
.x{flex:1 1 0%;min-width:0;display:flex;flex-direction:column}.x b{font-size:15.5px;color:#1F1A17}.x span{font-size:13.5px;color:#0F5E2E;font-weight:700}
.c{all:unset;cursor:pointer;width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#6B5E55;font-size:20px}</style>
<div class="t" role="status"><span class="i"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="x"><b></b><span></span></span><button type="button" class="c" aria-label="Cerrar">×</button></div>`;
        tr.querySelector('.c').addEventListener('click',e=>{e.stopPropagation();th.style.display='none'});
        tr.querySelector('.t').addEventListener('click',()=>{th.style.display='none';const i=th.dataset.id;if(i)try{abrirPedido(i)}catch(_){}});
        document.body.appendChild(th)}
      tr.querySelector('.x b').textContent=t;tr.querySelector('.x span').textContent=s2;th.dataset.id=id||'';th.style.display='block';
      clearTimeout(tq);tq=setTimeout(()=>{th.style.display='none'},9000);
      try{if(window.PdSound&&!window.PdSound.on)throw 0;const C=window.AudioContext||window.webkitAudioContext;const c=new C();[0,.16].forEach((d,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=i?1046:784;g.gain.setValueAtTime(.16,c.currentTime+d);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+d+.28);o.connect(g).connect(c.destination);o.start(c.currentTime+d);o.stop(c.currentTime+d+.3)});navigator.vibrate&&navigator.vibrate([120,60,120])}catch(_){}
    }
    setInterval(()=>{const L2=L();if(!L2.length)return;
      if(!prev){prev=new Map(L2.map(o=>[String(o.id),est(o)]));return}
      for(const o of L2){const id=String(o.id),e=est(o),a=prev.get(id);prev.set(id,e);
        if(a&&a!==e&&FIN.test(e)){
          const mid=o.motorizado_id,m=MOTOS().find(x=>String(x.id)===String(mid)),nom=(m&&m.nombre_completo)||o.motorizado_nombre||'El motorizado';
          const quedan=mid?L2.filter(x=>String(x.motorizado_id)===String(mid)&&String(x.id)!==id&&!CERR.test(est(x))).length:-1;
          tostada('Pedido '+ref(id)+' entregado',quedan<0?'Pedido cerrado':quedan===0?nom+' ya está libre':nom+' sigue con '+quedan+' pedido'+(quedan===1?'':'s'),id)}}
    },2000);
    /* Aviso: el motorizado recibió vuelto del local (ya está sumado a su caja) */
    let vlBusy=false;const vlRev=async()=>{if(vlBusy)return;vlBusy=true;try{
      const s=await D().auth.getSession(),uid=s&&s.data&&s.data.session&&s.data.session.user&&s.data.session.user.id;if(!uid)return;
      const r=await D().from('notificaciones').select('id,pedido_id,titulo,mensaje').eq('usuario_id',uid).eq('leida',false).like('titulo','Vuelto del local%').order('creado_en',{ascending:true}).limit(1);
      const n=r.data&&r.data[0];if(!n)return;
      await D().from('notificaciones').update({leida:true,leida_en:new Date().toISOString()}).eq('id',n.id);
      tostada(n.titulo,n.mensaje,n.pedido_id)}catch(_){}finally{vlBusy=false}};
    setInterval(vlRev,12000);setTimeout(vlRev,4000);}
  /* Ubicaciones de los formularios de servicio: la misma tarjeta de mapa del negocio y de la tienda (mapa, dirección, Elegir en el mapa, Estoy aquí) */
setInterval(()=>{try{
  if(!root||!window.pdMapa||!pdMapa.tarjeta)return;
  const bs=[...root.querySelectorAll('button[data-a^="pe:"][data-a*="mapa"]')].filter(b=>!b.dataset.pdmc&&/^pe:(mapa|ptmapa|pqmapa|pkmapa|enmapa):/.test(b.dataset.a));if(!bs.length)return;
  if(!root.getElementById('pdmcCssA')){const css=document.getElementById('pd-mapa-css');const st=document.createElement('style');st.id='pdmcCssA';st.textContent=(css?css.textContent.replace(/^@layer [\w-]+\{([\s\S]*)\}$/,'$1').replace(/html:root body(:not\(#pdZ\))+/g,':host'):'')+'.pdmcH{margin:2px 0 4px}';root.appendChild(st);
    const l=document.createElement('link');l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';root.appendChild(l)}
  bs.forEach(b=>{b.dataset.pdmc='1';const P=b.dataset.a.split(':'),kind=P[1];
    const prev=b.previousElementSibling,u=prev&&prev.matches&&prev.matches('.fld')?prev.querySelector('input'):null;if(!u)return;
    let d=null,tit='Ubicación';
    if(kind==='mapa'){d=P[3]==='lugar'?null:root.querySelector('[data-in="pe:'+P[3]+'"]');try{tit=decodeURIComponent(P.slice(4).join(':'))||tit}catch(_){}}
    else if(kind==='ptmapa'){d=root.querySelector('[data-in="pe:pt:'+P[2]+':dir"]');tit='Lugar '+(+P[2]+2)}
    else if(kind==='enmapa'){d=root.querySelector('[data-in="pe:en:'+P[2]+':dir"]');tit='Entrega '+(+P[2]+2)}
    else if(kind==='pkmapa'){d=root.querySelector('[data-in="pe:pk:'+P[2]+':agdir"]');tit='Agencia'}
    else tit='Agencia';
    const hst=document.createElement('div');hst.className='pdmcH';b.parentNode.insertBefore(hst,b);
    const fD=d&&d.closest('.fld');
    pdMapa.tarjeta(hst,{dir:d||null,maps:u,pegar:true,titulo:tit,etiqueta:tit,tip:'Mueve el mapa hasta el punto exacto'});try{const cd=hst.closest('.cd');if(cd){let ult=hst;[...cd.querySelectorAll('.fld')].filter(x=>x.querySelector('input[data-in$="ref"],textarea[data-in$="ref"]')&&(x.compareDocumentPosition(hst)&Node.DOCUMENT_POSITION_FOLLOWING)).forEach(x=>{ult.after(x);ult=x})}}catch(_){}
    b.style.setProperty('display','none','important');prev.style.setProperty('display','none','important');if(fD&&!fD.contains(d))fD.style.setProperty('display','none','important');
  });
}catch(_){}},400);

/* Ubicaciones sueltas (cliente, agencia, lugar de compra, negocio nuevo, zonas): la tarjeta de mapa nueva (buscador, Estoy aquí, mapa) */
const MAPA_SET={
  cli:r=>{const f=CL.f;if(!f)return;f.lat=r.lat;f.lng=r.lng;f.dirMapa=[r.linea,r.sub].filter(Boolean).join(', ');if(!String(f.dir||'').trim()&&f.dirMapa)f.dir=f.dirMapa},
  lcn:r=>{const f=SF['lugares de compra'];if(f)f.nubi={lat:r.lat,lng:r.lng,direccion:[r.linea,r.sub].filter(Boolean).join(', ')}},
  agn:r=>{const f=SF['agencias'];if(f&&f.nuevo)f.nuevo.ubi={lat:r.lat,lng:r.lng,direccion:[r.linea,r.sub].filter(Boolean).join(', '),linea:r.linea,sub:r.sub}},
  cn:r=>{const f=SF['crear negocio'];if(!f)return;f.lat=Number(r.lat).toFixed(6);f.lng=Number(r.lng).toFixed(6);f.maps='https://maps.google.com/?q='+f.lat+','+f.lng},
  zona:(r,i)=>{const f=SF['tarifas'];if(f&&f.zc)f.zc[+i]=Number(r.lat).toFixed(6)+', '+Number(r.lng).toFixed(6)},
  rfc:r=>{const f=SF['tarifas'],C=f&&f.C;if(!C)return;C.recargos=C.recargos||{};C.recargos.fuera_centro=C.recargos.fuera_centro||{};C.recargos.fuera_centro.lat=+Number(r.lat).toFixed(6);C.recargos.fuera_centro.lng=+Number(r.lng).toFixed(6)},
  in:()=>{}
};
setInterval(()=>{try{
  if(!root||!window.pdMapa||!pdMapa.tarjeta)return;
  const sl=[...root.querySelectorAll('.pdmcSlot')].filter(x=>!x.querySelector('.pdmc'));if(!sl.length)return;
  if(!root.getElementById('pdmcCssA')){const css=document.getElementById('pd-mapa-css');const st=document.createElement('style');st.id='pdmcCssA';st.textContent=(css?css.textContent.replace(/^@layer [\w-]+\{([\s\S]*)\}$/,'$1').replace(/html:root body(:not\(#pdZ\))+/g,':host'):'')+'.pdmcH{margin:2px 0 4px}';root.appendChild(st)}
  if(!root.getElementById('pdmcLfA')){const l=document.createElement('link');l.id='pdmcLfA';l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';root.appendChild(l)}
  if(!root.getElementById('pdmcSlCss')){const st=document.createElement('style');st.id='pdmcSlCss';st.textContent='.lnk0{border:0;background:none;color:#9A330A;font:600 14px PdInter,Inter,system-ui,sans-serif;padding:4px;align-self:center;cursor:pointer;text-decoration:underline}';root.appendChild(st)}
  sl.forEach(h=>{const [kind,arg]=String(h.dataset.k||'').split(':');const set=MAPA_SET[kind];if(!set)return;
    const mk=v=>{const i=document.createElement('input');i.type='hidden';i.value=v||'';h.appendChild(i);return i};
    const mp=h.dataset.maps?root.querySelector('[data-in="'+h.dataset.maps+'"]'):null;
    const la=mp?null:mk(h.dataset.lat),ln=mp?null:mk(h.dataset.lng);
    const d=h.dataset.dir?root.querySelector('[data-in="'+h.dataset.dir+'"]'):null,fD=d&&d.closest('.fld');
    const tit=h.dataset.tit||'Ubicación';
    const t=pdMapa.tarjeta(h,{lat:la,lng:ln,maps:mp,dir:d,titulo:tit,etiqueta:tit,tip:'Mueve el mapa hasta el punto exacto',alConfirmar:r=>{try{set(r,arg)}catch(_){}}});
    if(t&&h.dataset.lin){t.lin=h.dataset.lin;t.firma=''}
    if(fD&&!fD.contains(d))fD.style.setProperty('display','none','important');
  });
}catch(_){}},250);
/* Botones sueltos de mapa (clientes, negocios, zonas, agencias): buscador Pidemás arriba y el botón pasa a «o elegir en el mapa» / «Cambiar en el mapa» */
setInterval(()=>{try{
  if(!root||!window.pdMapa||!pdMapa.buscador)return;
  const bs=[...root.querySelectorAll('button[data-a="cl:mapa"],button[data-sa="nub"],button[data-sa="mapa"],button[data-sa^="zmap:"]')].filter(b=>!b.dataset.pdmcLk);if(!bs.length)return;
  if(!root.getElementById('pdmcCssA')){const css=document.getElementById('pd-mapa-css');const st=document.createElement('style');st.id='pdmcCssA';st.textContent=(css?css.textContent.replace(/^@layer [\w-]+\{([\s\S]*)\}$/,'$1').replace(/html:root body(:not\(#pdZ\))+/g,':host'):'')+'.pdmcH{margin:2px 0 4px}';root.appendChild(st)}
  bs.forEach(b=>{const marcada=/Cambiar/i.test(b.textContent);
    if(!marcada){const w=document.createElement('div');w.className='pdmcH';b.parentNode.insertBefore(w,b);pdMapa.buscador(w,{boton:b})}
    const row=b.closest('.row');if(row&&row.contains(b)&&row.children.length>1){row.style.setProperty('flex-wrap','wrap','important')}
    pdMapa.comoEnlace(b,marcada)});
}catch(_){}},400);
/* Configurar negocios: la misma tarjeta de mapa que usa el negocio en su perfil */
setInterval(()=>{try{
  if(!root||!window.pdMapa||!pdMapa.tarjeta)return;const host=root.getElementById('cxMapa');if(!host||host.querySelector('.pdmc'))return;
  if(!root.getElementById('pdmcCssA')){const css=document.getElementById('pd-mapa-css');const st=document.createElement('style');st.id='pdmcCssA';st.textContent=(css?css.textContent.replace(/^@layer [\w-]+\{([\s\S]*)\}$/,'$1').replace(/html:root body(:not\(#pdZ\))+/g,':host'):'')+'.pdmcH{margin:2px 0 4px}';root.appendChild(st);
    const l=document.createElement('link');l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';root.appendChild(l)}
  const dir=root.querySelector('[data-in="cx:dir"]'),fl=dir&&dir.closest('.fld');
  pdMapa.tarjeta(host,{dir,lat:root.querySelector('[data-in="cx:lat"]'),lng:root.querySelector('[data-in="cx:lng"]'),maps:root.querySelector('[data-in="cx:maps"]'),pegar:true,titulo:'Ubicación del negocio',etiqueta:'Su local',tip:'Mueve el mapa hasta el local',pendTxt:'Toca «Guardar cambios» para guardar la ubicación.',faltaTxt:'Falta marcar el local en el mapa.'});
  if(fl&&!fl.contains(dir))fl.style.display='none';
}catch(_){}},400);
window.pdAbrirCajaMoto=async id=>{try{ir('caja')}catch(_){}for(let i=0;i<40;i++){const c=datosCaja();const m=c&&c.data&&c.data.motos&&c.data.motos.find(x=>String(x.id)===String(id));if(m){Object.assign(CJ,{moto:m,pane:'recibir',rec:'',recNota:'',dar:'',darMot:'',darNota:'',msg:'',ok:'',lim:40,abierta:null,corr:null});sub='cajamoto';key='';try{history.pushState({pdApp:1},'')}catch(_){}pintar();return true}await new Promise(r=>setTimeout(r,250))}return false};
  window.pdAppAdm={pintar,ir,sec:k=>abrirSec(k),navEnDetalle:false,navH:()=>navH&&navH.style.display!=='none'?navH.getBoundingClientRect().height:0};
})();

