'use strict';
const q = new URLSearchParams(location.search);
document.getElementById('server').textContent = q.get('server') || '';
// no plano gratuito a central pode "acordar" na primeira abertura do dia
setTimeout(() => {
  document.getElementById('hint').textContent = 'A primeira abertura do dia pode levar até 1 minuto. Já está quase.';
}, 6000);
