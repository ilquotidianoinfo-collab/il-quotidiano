/* Il Quotidiano – logica del sito (pagine, ricerca, app, notifiche).
   Gli articoli arrivano da content/articles.json, gestito dal pannello /admin/. */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = d => new Date(d).toLocaleDateString('it-IT', {day:'numeric', month:'long', year:'numeric'});
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

let sorted = [];  // articoli, dal più recente
let CATS = [];    // categorie presenti

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 3500); }

// Prepara gli articoli: testo in paragrafi, ordine per data
function preparaArticoli(lista) {
  return lista.map(a => ({
    ...a,
    id: a.id || slug(a.titolo || 'articolo'),
    testo: String(a.testo || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
  })).sort((x, y) => String(y.data).localeCompare(String(x.data)));
}

async function caricaArticoli() {
  try {
    const r = await fetch('content/articles.json', { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const dati = await r.json();
    sorted = preparaArticoli(dati.articles || []);
  } catch (e) {
    sorted = [];
    console.error('Articoli non caricati:', e);
  }
  const ordine = ['Attualità', 'Economia', 'Tecnologia', 'Cultura', 'Sport', 'Scienza'];  // ordine fisso del menu
  CATS = [...new Set(sorted.map(a => a.cat).filter(Boolean))].sort((a, b) => ordine.indexOf(a) - ordine.indexOf(b));
}

// Copertina: immagine caricata dal pannello, oppure gradiente oro con emoji
const copertina = a => a.immagine
  ? `<div class="thumb" aria-hidden="true"><img src="${esc(a.immagine)}" alt=""></div>`
  : `<div class="thumb" style="--c:${esc(a.colore || '#c9a227')}" aria-hidden="true">${esc(a.emoji || '📰')}</div>`;

const card = a => `<a class="card" href="#/articolo/${a.id}">${copertina(a)}
  <span class="tag">${esc(a.cat)}</span><h3>${esc(a.titolo)}</h3>
  <p>${esc(a.sommario)}</p><span class="meta">${fmt(a.data)} · di ${esc(a.autore)}</span></a>`;

function nav(active) {
  $('#nav').innerHTML = `<a href="#/" class="${active ? '' : 'on'}">Home</a>` +
    CATS.map(c => `<a href="#/sezione/${encodeURIComponent(c)}" class="${active === c ? 'on' : ''}">${esc(c)}</a>`).join('') +
    `<a href="#/chi-siamo" class="${active === 'Chi siamo' ? 'on' : ''}">Chi siamo</a>`;
}

function home() {
  nav();
  if (!sorted.length) { $('#app').innerHTML = '<p class="vuoto">Nessun articolo disponibile.</p>'; return; }
  const [h, ...rest] = sorted;
  $('#app').innerHTML = `<section class="hero">
    <a class="main" href="#/articolo/${h.id}">${copertina(h)}
      <h1>${esc(h.titolo)}</h1><p>${esc(h.sommario)}</p><span class="meta">${esc(h.cat)} · ${fmt(h.data)}</span></a>
    <aside class="latest"><h2>Ultime notizie</h2>${rest.slice(0, 5).map(a =>
      `<a href="#/articolo/${a.id}"><span class="meta">${esc(a.cat)} · ${fmt(a.data)}</span><strong>${esc(a.titolo)}</strong></a>`).join('')}</aside>
  </section>` + CATS.map(c => `<h2 class="sec">${esc(c)} <a href="#/sezione/${encodeURIComponent(c)}">Vedi tutte ›</a></h2><div class="grid">${
    sorted.filter(a => a.cat === c).slice(0, 3).map(card).join('')}</div>`).join('');
}

function sezione(c) {
  nav(c); const l = sorted.filter(a => a.cat === c);
  $('#app').innerHTML = `<h2 class="sec">${esc(c)}</h2>` + (l.length ? `<div class="grid">${l.map(card).join('')}</div>` : '<p class="vuoto">Nessun articolo in questa sezione.</p>');
}

function articolo(id) {
  const a = sorted.find(x => x.id === id); nav(a && a.cat);
  if (!a) { $('#app').innerHTML = '<p class="vuoto">Articolo non trovato. <a href="#/">Torna alla home</a></p>'; return; }
  document.title = a.titolo + ' – Il Quotidiano';
  const minuti = Math.max(1, Math.round(a.testo.join(' ').split(/\s+/).length / 200));
  const altri = sorted.filter(x => x.cat === a.cat && x.id !== a.id).slice(0, 3);
  $('#app').innerHTML = `<article class="art"><a class="back" href="#/">‹ Home</a><br><span class="tag">${esc(a.cat)}</span>
    <h1>${esc(a.titolo)}</h1><p class="meta">${fmt(a.data)} · di ${esc(a.autore)} · ${minuti} min di lettura</p>
    ${copertina(a)}
    <p class="lead">${esc(a.sommario)}</p>${a.testo.map(p => `<p>${esc(p)}</p>`).join('')}
    <button onclick="condividi('${a.id}')">Condividi</button></article>` +
    (altri.length ? `<section class="correlati"><h2 class="sec">Leggi anche</h2><div class="grid">${altri.map(card).join('')}</div></section>` : '');
}

// Pagina "Chi siamo": testi e nomi si cambiano in js/config.js
const riga = (etichetta, valore) => valore ? `<p><strong>${etichetta}:</strong> ${esc(valore)}</p>` : '';

function chiSiamo() {
  nav('Chi siamo'); document.title = 'Chi siamo – Il Quotidiano';
  $('#app').innerHTML = `<article class="art"><a class="back" href="#/">‹ Home</a>
    <img class="logo-grande" src="assets/logo-completo.png" alt="Il Quotidiano, dal 2026">
    <h1>Chi siamo</h1>
    <p class="lead">${esc(CONFIG.presentazione)}</p>
    ${CONFIG.chiSiamo.map(t => `<p>${esc(t)}</p>`).join('')}
    <h2>La redazione</h2>
    ${riga('Proprietario', CONFIG.proprietario)}
    ${riga('Direttore responsabile', CONFIG.direttoreResponsabile)}
    ${riga('Caporedattore', CONFIG.caporedattore)}
    <p><strong>Giornalisti:</strong></p>
    <ul class="squadra">${CONFIG.giornalisti.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
    <h2>Contatti</h2>
    ${riga('Email', CONFIG.email)}${riga('Telefono', CONFIG.telefono)}${riga('Sede', CONFIG.sede)}</article>`;
}

function piePagina() {
  $('#info').textContent = [
    CONFIG.direttoreResponsabile && 'Direttore responsabile: ' + CONFIG.direttoreResponsabile,
    CONFIG.registrazione,
    CONFIG.email && 'Contatti: ' + CONFIG.email
  ].filter(Boolean).join(' · ');
  if (CONFIG.partner.length) $('.logos').innerHTML = CONFIG.partner.map(p => `<img src="${esc(p)}" alt="Partner">`).join('');
}

function cerca(q) {
  nav(); const t = q.toLowerCase();
  const l = sorted.filter(a => (a.titolo + a.sommario + a.testo.join(' ')).toLowerCase().includes(t));
  $('#app').innerHTML = `<h2 class="sec">Risultati per “${esc(q)}”</h2>` + (l.length ? `<div class="grid">${l.map(card).join('')}</div>` : '<p class="vuoto">Nessun risultato. Prova con un’altra parola.</p>');
}

// Evita errori con indirizzi scritti male
const decodifica = s => { try { return decodeURIComponent(s || ''); } catch (e) { return s; } };

function route() {
  document.title = 'Il Quotidiano – Tutto quello che conta, ogni giorno';
  const [, r, p] = location.hash.split('/');
  $('#q').value = r === 'cerca' ? decodifica(p) : '';
  if (r === 'chi-siamo') chiSiamo();
  else if (r === 'articolo') articolo(p);
  else if (r === 'sezione') sezione(decodifica(p));
  else if (r === 'cerca') cerca(decodifica(p));
  else home();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
$('#cerca').addEventListener('submit', e => { e.preventDefault(); const q = $('#q').value.trim(); if (q) { location.hash = '#/cerca/' + encodeURIComponent(q); $('#q').blur(); } });
$('#btn-search').onclick = () => { const f = $('#cerca'); f.classList.toggle('open'); if (f.classList.contains('open')) $('#q').focus(); };

window.condividi = async id => {
  const a = sorted.find(x => x.id === id); if (!a) return;
  const url = location.href.split('#')[0] + '#/articolo/' + id;
  if (navigator.share) { try { await navigator.share({title: a.titolo, text: a.sommario, url}); } catch (e) {} }
  else { try { await navigator.clipboard.writeText(url); toast('Link copiato negli appunti'); } catch (e) { toast('Copia il link dalla barra degli indirizzi'); } }
};

/* ---- App: installazione e notifiche ---- */
let installEvt;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('#btn-install').hidden = false; });
$('#btn-install').onclick = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('#btn-install').hidden = true; };

// Alcuni browser (es. Safari su iPhone non installato) non hanno le notifiche
const puoNotificare = 'Notification' in window && 'serviceWorker' in navigator;
const memoria = {
  leggi() { try { return JSON.parse(localStorage.getItem('visti')) || []; } catch (e) { return []; } },
  salva() { try { localStorage.setItem('visti', JSON.stringify(sorted.map(a => a.id))); } catch (e) {} }
};

async function notifica(titolo, a) {
  const reg = await navigator.serviceWorker.ready;
  reg.showNotification(titolo, {body: a.titolo, icon: 'assets/icons/icon-192.png', data: location.href.split('#')[0] + '#/articolo/' + a.id});
}
function statoNotifiche() {
  const b = $('#btn-notify');
  if (!puoNotificare) { b.hidden = true; return; }
  if (Notification.permission === 'default') return;
  const testo = Notification.permission === 'granted' ? 'Notifiche attive' : 'Notifiche bloccate';
  $('#btn-notify .lbl').textContent = testo; b.setAttribute('aria-label', testo); b.disabled = true;
}
$('#btn-notify').onclick = async () => {
  if (await Notification.requestPermission() === 'granted') {
    toast('Notifiche attivate');
    if (sorted.length) notifica('Benvenuto su Il Quotidiano', sorted[0]);
    memoria.salva();
  }
  statoNotifiche();
};
// Alla riapertura: avvisa se c'è un articolo mai visto
function controllaNovita() {
  if (!puoNotificare || Notification.permission !== 'granted') return;
  const visti = memoria.leggi(), nuovo = sorted.find(a => !visti.includes(a.id));
  if (visti.length && nuovo) notifica('Nuova notizia', nuovo);
  memoria.salva();
}

// Avvio: prima carico gli articoli, poi mostro la pagina
caricaArticoli().then(() => {
  piePagina(); statoNotifiche(); route();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(controllaNovita);
});
