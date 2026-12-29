/* Spanish with Mo contrato UX: badge de version + dialog accesible patron
   Radix Primitives (radix-ui/primitives) con <dialog> nativo.
   Iconos: Lucide (lucide-icons/lucide) SVG inline. Sin librerias. */
(function(){
 if(document.querySelector('.swm-build-badge'))return;
 var b=document.createElement('div');b.className='swm-build-badge';
 b.textContent='Contrato UX · 28 dic · v4';b.setAttribute('aria-hidden','true');
 document.body.appendChild(b);
 document.querySelectorAll('dialog').forEach(function(d){
  d.addEventListener('click',function(e){if(e.target===d)d.close()});
  d.addEventListener('close',function(){var t=d.dataset.returnFocus&&document.getElementById(d.dataset.returnFocus);if(t)t.focus()});
 });
})();
