
(function(){
  var busca=document.getElementById('busca');
  var chips=[].slice.call(document.querySelectorAll('.chip'));
  var secoes=[].slice.call(document.querySelectorAll('.cat'));
  var vazio=document.getElementById('vazio');
  var filtro='todos';
  function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
  function aplicar(){
    var q=norm(busca.value.trim());
    var algum=false;
    secoes.forEach(function(sec){
      var visivelCat=(filtro==='todos'||sec.dataset.cat===filtro);
      var visiveis=0;
      [].forEach.call(sec.querySelectorAll('.card'),function(card){
        var ok=visivelCat&&(!q||norm(card.dataset.name).indexOf(q)>-1);
        card.style.display=ok?'':'none';
        if(ok)visiveis++;
      });
      sec.style.display=visiveis?'':'none';
      if(visiveis)algum=true;
    });
    vazio.style.display=algum?'none':'block';
  }

  // Links externos: a pagina compartilhada roda dentro de um quadro (iframe),
  // ex.: no navegador interno do WhatsApp, e a loja bloqueia ser exibida em
  // quadro. Por isso todo link externo navega a JANELA PRINCIPAL (_top),
  // nunca so dentro do quadro. Os links tambem levam target="_top" no HTML,
  // entao funcionam mesmo sem este script.
  document.addEventListener('click',function(e){
    var a=e.target.closest?e.target.closest('a[href^="https://"]'):null;
    if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    var url=a.href;
    function fallback(){
      var win=null;
      try{win=window.open(url,'_blank');}catch(err){win=null;}
      if(win){try{win.opener=null;}catch(err){}}
      else{window.location.href=url;}
    }
    try{
      if(window.top&&window.top!==window){
        // Se o quadro bloquear a navegacao da janela principal sem lancar
        // erro, o fallback roda em seguida; se navegar, a pagina sai e o
        // temporizador e cancelado no pagehide.
        var timer=setTimeout(fallback,900);
        window.addEventListener('pagehide',function(){clearTimeout(timer);},{once:true});
        window.top.location.href=url;
        return;
      }
    }catch(err){/* janela principal inacessivel: cai no fallback abaixo */}
    fallback();
  });
  busca.addEventListener('input',aplicar);
  chips.forEach(function(chip){
    chip.addEventListener('click',function(){
      chips.forEach(function(c){c.classList.remove('active');});
      chip.classList.add('active');
      filtro=chip.dataset.filter;
      aplicar();
      if(filtro!=='todos'){var el=document.getElementById(filtro); if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}
    });
  });
})();
