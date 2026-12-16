/* Pidemás · estilo único de botones (opción A)
   Botón de acción: fondo durazno #FDEBDF, borde #EBB896, texto #9A330A.
   Sin rellenos naranja completos ni botones o pastillas negras: se convierten solos,
   también dentro de las ventanas (shadow DOM) y en lo que se dibuja después. */
(function(){
  if(window.__pdBotonA)return;window.__pdBotonA=1;
  var BG='rgb(253, 235, 223)';
  function rgb(s){var m=/rgba?\(([^)]+)\)/.exec(s||'');if(!m)return null;var p=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
  /* naranja de relleno (familia #C4410C) */
  function naranja(c){return c&&c.a>0.6&&c.r>=160&&c.r<=250&&c.g>=40&&c.g<=125&&c.b<=60&&c.r-c.g>=90}
  /* negro o casi negro */
  function negro(c){return c&&c.a>0.45&&c.r<75&&c.g<75&&c.b<75}
  var PROPS=['background','background-color','background-image','color','border','box-shadow','text-shadow'];
  function quitar(el){PROPS.forEach(function(p){el.style.removeProperty(p)})}
  function poner(el){
    el.style.setProperty('background','#FDEBDF','important');
    el.style.setProperty('background-color','#FDEBDF','important');
    el.style.setProperty('background-image','none','important');
    el.style.setProperty('color','#9A330A','important');
    el.style.setProperty('border','1.5px solid #EBB896','important');
    el.style.setProperty('box-shadow','none','important');
    el.style.setProperty('text-shadow','none','important');
  }
  function esPastilla(el){
    if(el.closest('.leaflet-container,.leaflet-pane,svg'))return false;
    var t=(el.textContent||'').trim();if(!t||t.length>40)return false;
    var r=el.getBoundingClientRect();if(!r.width||r.height>60||r.width>320)return false;
    var cs=getComputedStyle(el);return parseFloat(cs.borderTopLeftRadius)>=8;
  }
  function revisar(el,pastilla){
    try{
      if(el.dataset&&el.dataset.pdNoA!=null)return;
      if(el.__pdA){quitar(el);el.__pdA=0}
      var cs=getComputedStyle(el);if(cs.display==='none')return;
      var c=rgb(cs.backgroundColor);
      if(naranja(c)||negro(c)){
        if(pastilla&&!esPastilla(el))return;
        if(!pastilla&&el.closest('.leaflet-container'))return;
        poner(el);el.__pdA=1;
      }
    }catch(e){}
  }
  var SEL_B='button,a.b,a[role=button],[role=button],label.b,.b,input[type=submit],input[type=button]';
  var SEL_P='span,div,small,b,label';
  function raices(){var out=[document];var todo=document.querySelectorAll('*');for(var i=0;i<todo.length;i++){var s=todo[i].shadowRoot;if(s){out.push(s);var sub=s.querySelectorAll('*');for(var j=0;j<sub.length;j++)if(sub[j].shadowRoot)out.push(sub[j].shadowRoot)}}return out}
  var ocupado=false,vuelta=0;
  function pasar(){
    if(ocupado||document.hidden)return;ocupado=true;
    try{
      raices().forEach(function(R){
        var bs=R.querySelectorAll(SEL_B);for(var i=0;i<bs.length;i++)revisar(bs[i],false);
        /* pastillas negras (no botones): fondo oscuro con poco texto */
        if(vuelta%3)return;var ps=R.querySelectorAll(SEL_P);for(var k=0;k<ps.length;k++){var el=ps[k];if(el.__pdA||el.children.length>3)continue;var c=rgb(getComputedStyle(el).backgroundColor);if(negro(c))revisar(el,true)}
      });
    }catch(e){}
    vuelta++;ocupado=false;
  }
  var t=null;function pronto(){if(t)return;t=setTimeout(function(){t=null;pasar()},120)}
  try{new MutationObserver(pronto).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','disabled','aria-pressed','aria-selected']})}catch(e){}
  setInterval(pasar,900);
  document.addEventListener('click',function(){setTimeout(pasar,60)},true);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pasar);else pasar();
})();
