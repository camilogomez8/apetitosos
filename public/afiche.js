/* Apetitosos · afiche con QR para pegar en el local. El QR lleva a /?lugar=ID&qr=1: abre la ficha del sitio
   y marca lo que se vote o anote en esa visita como llegado por el afiche. El QR se genera aquí mismo
   (public/vendor/qrcode.js, licencia MIT): el enlace no pasa por ningún servicio externo. */
'use strict';
const $ = (id) => document.getElementById(id);
let lugares = [], config = {};

function escapar(t) { return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function sinTildes(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
function base() { return (config.urlApp || location.origin + '/').replace(/\/?$/, '/'); }

function mostrar(l) {
  const enlace = base() + '?lugar=' + encodeURIComponent(l.id) + '&qr=1';
  const qr = qrcode(0, 'M');      // corrección M: aguanta un afiche algo manchado o arrugado
  qr.addData(enlace); qr.make();
  $('a-qr').innerHTML = qr.createSvgTag({ cellSize: 8, margin: 0, scalable: true });
  $('a-nombre').textContent = l.nombre;
  $('a-barrio').textContent = l.barrio || 'Bogotá';
  $('a-url').textContent = enlace.replace(/^https?:\/\//, '').replace(/&qr=1$/, '');
  $('probar').href = enlace.replace(/&qr=1$/, '');
  $('afiche').hidden = false; $('botones').hidden = false;
  $('resultados').innerHTML = ''; $('buscar').value = '';
  history.replaceState(null, '', location.pathname + '?lugar=' + encodeURIComponent(l.id));
  document.title = 'Afiche · ' + l.nombre;
}
function buscar() {
  const q = sinTildes($('buscar').value.trim());
  if (!q) { $('resultados').innerHTML = ''; return; }
  const r = lugares.filter((l) => sinTildes(l.nombre + ' ' + (l.barrio || '')).includes(q)).slice(0, 12);
  $('resultados').innerHTML = r.length
    ? r.map((l) => '<li><button type="button" data-id="' + escapar(l.id) + '"><strong>' + escapar(l.nombre) + '</strong> <small>' + escapar(l.barrio || 'Bogotá') + '</small></button></li>').join('')
    : '<li style="color:var(--gris);padding:8px 4px">No encontramos ese sitio. Primero hay que marcarlo en el mapa de la app.</li>';
}

async function iniciar() {
  try {
    config = await (await fetch('/api/config', { cache: 'no-store' })).json();
    lugares = await (await fetch('/api/lugares?plato=' + encodeURIComponent(config.plato || 'buñuelo'), { cache: 'no-store' })).json();
  } catch { $('explicacion').textContent = 'No pudimos cargar los sitios. Revisa tu conexión y recarga la página.'; return; }
  const aliado = config.aliado || (new URLSearchParams(location.search).get('aliado') === 'alpina' ? { nombre: 'Alpina', logo: '/img/aliados/alpina.webp' } : null);
  if (aliado && aliado.logo) { $('a-aliado-logo').src = aliado.logo; $('a-aliado-logo').alt = aliado.nombre; $('a-aliado').hidden = false; }
  const id = new URLSearchParams(location.search).get('lugar');
  const l = id && lugares.find((x) => x.id === id);
  if (l) mostrar(l); else $('buscar').focus();
}
$('buscar').addEventListener('input', buscar);
$('resultados').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-id]');
  const l = b && lugares.find((x) => x.id === b.dataset.id);
  if (l) mostrar(l);
});
$('imprimir').addEventListener('click', () => window.print());
$('otro').addEventListener('click', () => { $('afiche').hidden = true; $('botones').hidden = true; history.replaceState(null, '', location.pathname); $('buscar').focus(); });
iniciar();
