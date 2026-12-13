'use strict';
const $ = (id) => document.getElementById(id);
window.desktop.getConfig().then((c) => {
  $('url').value = c.serverUrl || '';
  $('ver').textContent = c.version;
});
$('back').addEventListener('click', () => window.desktop.retry());
$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('err').textContent = '';
  $('save').disabled = true;
  $('save').textContent = 'Conectando…';
  const r = await window.desktop.setServer($('url').value);
  if (!r.ok) {
    $('err').textContent = r.error;
    $('save').disabled = false;
    $('save').textContent = 'Conectar';
  }
});
