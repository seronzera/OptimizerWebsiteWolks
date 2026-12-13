'use strict';
const q = new URLSearchParams(location.search);
document.getElementById('server').textContent = q.get('server') || 'não configurada';
document.getElementById('retry').addEventListener('click', () => window.desktop.retry());
document.getElementById('config').addEventListener('click', () => window.desktop.openConfig());
let left = 30;
const t = document.getElementById('t');
setInterval(() => {
  left -= 1;
  if (left <= 0) window.desktop.retry();
  else t.textContent = String(left);
}, 1000);
