/* Pidemás: no se puede seleccionar ni copiar el texto de la página.
   Los campos donde se escribe (inputs, textarea) siguen funcionando normal. */
(function(){
  if(window.__pdSinCopiar)return;window.__pdSinCopiar=1;
  var css='html,body{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}'+
    'input,textarea,select,[contenteditable]:not([contenteditable="false"]),[contenteditable]:not([contenteditable="false"]) *{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important}'+
    'img{-webkit-user-drag:none;user-drag:none}';
  var st=document.createElement('style');st.id='pdSinCopiar';st.textContent=css;
  (document.head||document.documentElement).appendChild(st);
  function editable(e){
    var p;try{p=e.composedPath()}catch(_){p=[e.target]}
    for(var i=0;i<p.length;i++){var n=p[i];if(!n||n.nodeType!==1)continue;
      var t=n.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT'||n.isContentEditable)return true}
    return false;
  }
  ['copy','cut','selectstart','dragstart'].forEach(function(ev){
    document.addEventListener(ev,function(e){if(!editable(e))e.preventDefault()},true);
  });
  document.addEventListener('contextmenu',function(e){if(!editable(e))e.preventDefault()},true);
})();
