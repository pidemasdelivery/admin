/* Pidemás · estilo único de botones (juego A)
   Principal: naranja Pidemás #C4410C sólido con texto blanco. Sin botones ni pastillas negras (pasan a naranja).
   Secundario y de acción: fondo blanco, borde gris #E9DFD6 y texto oscuro (los durazno #FDEBDF de antes pasan a este estilo).
   El cambio se hace en el mismo instante en que el botón aparece (antes de pintarse),
   también dentro de las ventanas (shadow DOM). El estilo original se guarda y se respeta. */
(function(){
  if(window.__pdBotonA)return;window.__pdBotonA=1;
  /* CSS base: los botones de acción conocidos ya nacen con el estilo nuevo */
  /* Ningún botón lleva sombra (solo el anillo de foco al usar teclado) */
  var CSS='button:not(:focus-visible):not(#pd0):not(#pd1),.b:not(:focus-visible):not(#pd0):not(#pd1),.btn:not(:focus-visible):not(#pd0):not(#pd1),[role=button]:not(:focus-visible):not(#pd0):not(#pd1),a.bp:not(#pd0):not(#pd1),input[type=submit]:not(#pd0):not(#pd1),input[type=button]:not(#pd0):not(#pd1){box-shadow:none!important}'+
    '.b.o,.o.b,button.o,a.o,.btn.pri,.pri.btn,.ckPri,.pdPri{background:#C4410C!important;background-image:none!important;color:#FFFFFF!important;-webkit-text-fill-color:#FFFFFF!important;border:0!important;box-shadow:none!important;text-shadow:none!important}'+
    '.vmas{display:flex!important;align-items:center;justify-content:center;width:100%!important;min-height:48px!important;height:auto!important;margin:12px 0 2px!important;padding:0 16px!important;background:#fff!important;background-image:none!important;border:1px solid #E9DFD6!important;border-radius:14px!important;color:#1F1A17!important;font-family:inherit!important;font-size:16px!important;font-weight:700!important;line-height:1.2!important;box-shadow:none!important;cursor:pointer;-webkit-tap-highlight-color:transparent}.vmas:active{background:#FBF6F2!important}';
  function css(root){try{var c0=root===document?(document.head||document.documentElement):root;if(c0.querySelector&&c0.querySelector('style[data-pd-a]'))return;root.__pdACss=1;var st=document.createElement('style');st.setAttribute('data-pd-a','');st.textContent=CSS;(root===document?(document.head||document.documentElement):root).appendChild(st)}catch(e){}}
  css(document);
  function rgb(s){var m=/rgba?\(([^)]+)\)/.exec(s||'');if(!m)return null;var p=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
  function naranja(c){return c&&c.a>0.6&&c.r>=160&&c.r<=250&&c.g>=40&&c.g<=125&&c.b<=60&&c.r-c.g>=90}
  function durazno(c){return c&&c.a>0.6&&Math.abs(c.r-253)<=3&&Math.abs(c.g-235)<=4&&Math.abs(c.b-223)<=4}
  function negro(c){return c&&c.a>0.45&&c.r<75&&c.g<75&&c.b<75}
  var PROPS=['background','background-color','background-image','color','-webkit-text-fill-color','border','box-shadow','text-shadow'];
  var NUEVO={'background':'#C4410C','background-color':'#C4410C','background-image':'none','color':'#FFFFFF','-webkit-text-fill-color':'#FFFFFF','border':'0','box-shadow':'none','text-shadow':'none'};
  var ACCION={'background':'#FFFFFF','background-color':'#FFFFFF','background-image':'none','color':'#1F1A17','-webkit-text-fill-color':'#1F1A17','border':'1px solid #E9DFD6','box-shadow':'none','text-shadow':'none'};
  function poner(el,EST){EST=EST||NUEVO;
    if(!el.__pdOrig){el.__pdOrig={};PROPS.forEach(function(p){el.__pdOrig[p]=[el.style.getPropertyValue(p),el.style.getPropertyPriority(p)]})}
    PROPS.forEach(function(p){el.style.setProperty(p,EST[p],'important')});el.__pdA=1;
  }
  function devolver(el){
    var o=el.__pdOrig;if(!o)return;
    PROPS.forEach(function(p){var v=o[p];if(v&&v[0])el.style.setProperty(p,v[0],v[1]);else el.style.removeProperty(p)});
    el.__pdA=0;el.__pdOrig=null;
  }
  function esPastilla(el){
    if(el.closest&&el.closest('.leaflet-container,.leaflet-pane,svg'))return false;
    var t=(el.textContent||'').trim();if(!t||t.length>40||el.children.length>3)return false;
    var r=el.getBoundingClientRect();if(!r.width||r.height>60||r.width>320)return false;
    return parseFloat(getComputedStyle(el).borderTopLeftRadius)>=8;
  }
  var SEL_B='button,a.b,a[role=button],[role=button],label.b,.b,input[type=submit],input[type=button]';
  function revisar(el,pastilla){
    try{
      if(!el||el.nodeType!==1||(el.dataset&&el.dataset.pdNoA!=null))return;
      if(el.closest&&el.closest('.leaflet-container'))return;
      if(el.__pdA)devolver(el);
      var cs0=getComputedStyle(el);
      /* sin sombra en ningún botón */
      if(!pastilla&&cs0.boxShadow&&cs0.boxShadow!=='none'&&!(el.matches&&el.matches(':focus-visible')))el.style.setProperty('box-shadow','none','important');
      if(/url\(/.test(cs0.backgroundImage||''))return;
      var c=rgb(cs0.backgroundColor);
      if(negro(c)){if(pastilla&&!esPastilla(el))return;poner(el)}else if(!pastilla&&durazno(c))poner(el,ACCION)
    }catch(e){}
  }
  var PIS=/background|#000|#1f1a17|#111|#222|rgba\(0|rgb\(0|dark|negro|pill|chip|tag|\bpl\b|ampliar|centrar/i;
  function revisarArbol(n){
    if(!n||(n.nodeType!==1&&n.nodeType!==11))return;
    if(n.nodeType===1&&n.matches(SEL_B))revisar(n,false);
    var bs=n.querySelectorAll(SEL_B);for(var i=0;i<bs.length;i++)revisar(bs[i],false);
    var ps=n.querySelectorAll('span,small,b,label,div');
    for(var k=0;k<ps.length;k++){var el=ps[k];if(el.__pdA||el.children.length>3)continue;
      if(!PIS.test((el.getAttribute('style')||'')+' '+(typeof el.className==='string'?el.className:'')))continue;
      var c=rgb(getComputedStyle(el).backgroundColor);if(negro(c))revisar(el,true)}
    if(n.shadowRoot)vigilar(n.shadowRoot);
    var hs=n.querySelectorAll('*');for(var j=0;j<hs.length;j++)if(hs[j].shadowRoot){vigilar(hs[j].shadowRoot);css(hs[j].shadowRoot)}
  }
  /* MutationObserver: corre antes de que el navegador pinte, así no se ve el naranja ni un instante */
  function alCambiar(ms){
    for(var i=0;i<ms.length;i++){var m=ms[i];
      if(m.type==='childList'&&m.target&&m.target.nodeType===11)css(m.target);
      if(m.type==='childList'){for(var j=0;j<m.addedNodes.length;j++)revisarArbol(m.addedNodes[j])}
      else if(m.type==='attributes'){var t=m.target;if(t.matches&&t.matches(SEL_B))revisar(t,false);else if(t.__pdA)revisar(t,true)}}
  }
  var OPT={subtree:true,childList:true,attributes:true,attributeFilter:['class','disabled','aria-pressed','aria-selected']};
  function vigilar(root){if(!root||root.__pdAObs)return;root.__pdAObs=1;css(root);try{new MutationObserver(alCambiar).observe(root,OPT)}catch(e){}revisarArbol(root===document?document.documentElement:root)}
  vigilar(document);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){revisarArbol(document.documentElement)});
  /* respaldo: por si algo cambió de color sin cambiar la página (estilos que cargan tarde) */
  setInterval(function(){if(!document.hidden)revisarArbol(document.documentElement)},4000);
})();
/* Pidemás · el teclado nunca se abre solo: un campo de texto solo se activa cuando la persona lo toca */
(function(){
  if(window.__pdSinFoco)return;window.__pdSinFoco=1;
  var t0=0,tgt=null;
  addEventListener('pointerdown',function(e){t0=Date.now();try{tgt=e.composedPath?e.composedPath()[0]:e.target}catch(_){tgt=e.target}},true);
  function campo(el){if(!el||el.nodeType!==1)return false;if(el.isContentEditable||el.tagName==='TEXTAREA')return true;
    if(el.tagName==='INPUT'){var ty=String(el.getAttribute('type')||'text').toLowerCase();return /^(text|search|tel|email|number|password|url)$/.test(ty)}return false}
  function tocado(el){if(!tgt||Date.now()-t0>900)return false;
    try{if(tgt===el||el.contains(tgt))return true;
      var c=el.closest&&el.closest('label,.sq,.fld,.dfI,.busca,.pdMp,.lp-card,[data-pd-foco]');if(c&&c.contains(tgt)&&!(tgt.closest&&tgt.closest('button,a,[role=button]')))return true;
      var lb=tgt.closest&&tgt.closest('label');if(lb&&lb.control===el)return true}catch(_){}return false}
  var of=HTMLElement.prototype.focus;
  HTMLElement.prototype.focus=function(){if(campo(this)&&!this.hasAttribute('data-pd-foco')&&!tocado(this))return;return of.apply(this,arguments)};
  /* autofocus de HTML: se quita */
  function sinAuto(n){try{if(n.nodeType!==1)return;if(n.hasAttribute&&n.hasAttribute('autofocus'))n.removeAttribute('autofocus');var L=n.querySelectorAll?n.querySelectorAll('[autofocus]'):[];for(var i=0;i<L.length;i++)L[i].removeAttribute('autofocus')}catch(_){}}
  try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)for(var j=0;j<ms[i].addedNodes.length;j++)sinAuto(ms[i].addedNodes[j])}).observe(document.documentElement,{childList:true,subtree:true})}catch(_){}
  /* si algo quedó activo sin que la persona lo tocara (p. ej. el navegador al abrir una ventana), se suelta */
  addEventListener('focusin',function(e){var el=e.composedPath?e.composedPath()[0]:e.target;if(campo(el)&&!el.hasAttribute('data-pd-foco')&&!tocado(el)){if(Date.now()-t0>900&&!window.__pdTeclaT)try{el.blur()}catch(_){}}},true);
  addEventListener('keydown',function(e){if(e.key==='Tab'){window.__pdTeclaT=1;setTimeout(function(){window.__pdTeclaT=0},500)}},true);
})();
