/* =========================================================
   Prototipo: supervisione di un agente AI
   Dati di esempio di un'azienda inventata (Energia Demo).
   L'AI non è reale: bozze, fonti e livelli di sicurezza sono simulati.
   ========================================================= */

const STATI = {
  pronta:      { label: 'Pronta',        icon: '✓', hint: "L'agente è sicuro" },
  verificare:  { label: 'Da verificare', icon: '!', hint: "L'agente non è sicuro" },
  non_gestita: { label: 'Non gestita',   icon: '–', hint: "L'agente ha passato la richiesta a te" },
  errore:      { label: 'Errore',        icon: '×', hint: "L'agente non è riuscito a completare" }
};

const CATEGORIE = ['Fatturazione', 'Guasto', 'Contratto', 'Reclamo', 'Pagamenti', 'Trasloco'];

const KB = [
  { titolo: 'Condizioni generali contratto luce', sezione: 'Art. 4 · Fatturazione' },
  { titolo: 'FAQ: come leggere la bolletta', sezione: 'Consumi stimati e conguaglio' },
  { titolo: 'Procedura rateizzazione', sezione: 'Requisiti e importo minimo' },
  { titolo: 'Guida voltura e subentro', sezione: 'Documenti richiesti' },
  { titolo: 'Procedura guasti e pronto intervento', sezione: 'Tempi di intervento' },
  { titolo: 'Politica rimborsi', sezione: 'Doppio addebito' }
];

let richieste = [
  {
    id: 'R-1042', cliente: 'Marco Bianchi', email: 'marco.bianchi@example.com',
    oggetto: 'Bolletta di novembre troppo alta', categoria: 'Fatturazione', arrivata: '08:47', scadenzaOre: 2, priorita: 'Alta',
    stato: 'pronta', motivo: 'Basata su 2 documenti',
    testo: "Buongiorno,\nla bolletta di novembre è quasi il doppio del solito. Non ho cambiato abitudini. Potete verificare?\n\nMarco Bianchi",
    bozza: "Gentile Marco,\ngrazie per averci scritto. La bolletta di novembre include un conguaglio: nei mesi precedenti i consumi erano stimati, mentre ora è arrivata la lettura reale del contatore. La differenza è quindi relativa ai consumi già effettuati.\n\nSe preferisce, può chiedere la rateizzazione dell'importo rispondendo a questa email.\n\nUn saluto,\nAssistenza Energia Demo",
    fonti: [KB[1], KB[2]],
    evidenze: [{ testo: 'La bolletta di novembre include un conguaglio', fonte: 0 }, { testo: "può chiedere la rateizzazione dell'importo", fonte: 1 }],
    simili: [{ titolo: 'Conguaglio dopo lettura reale', quando: 'risolta il 2 dic' }, { titolo: 'Bolletta più alta del solito', quando: 'risolta il 28 nov' }]
  },
  {
    id: 'R-1043', cliente: 'Lucia Esposito', email: 'l.esposito@example.com',
    oggetto: 'Doppio addebito e richiesta rimborso', categoria: 'Pagamenti', arrivata: '09:05', scadenzaOre: 3, priorita: 'Alta',
    stato: 'verificare', motivo: 'Nessuna fonte trovata sui rimborsi per doppio addebito su carta',
    testo: "Salve,\nmi avete addebitato due volte la stessa bolletta sulla carta di credito. Voglio il rimborso entro questa settimana.\n\nLucia Esposito",
    bozza: "Gentile Lucia,\nci scusiamo per il disagio. Abbiamo preso in carico la sua segnalazione e provvederemo al rimborso dell'importo addebitato due volte entro 5 giorni lavorativi.\n\nUn saluto,\nAssistenza Energia Demo",
    fonti: [],
    dubbi: [{ testo: "provvederemo al rimborso dell'importo addebitato due volte entro 5 giorni lavorativi", nota: 'Nessun documento conferma questa promessa né i tempi di rimborso' }],
    simili: [{ titolo: 'Doppio addebito su domiciliazione', quando: 'risolta il 30 nov' }]
  },
  {
    id: 'R-1044', cliente: 'Giovanni Russo', email: 'g.russo@example.com',
    oggetto: 'Posso pagare a rate?', categoria: 'Pagamenti', arrivata: '09:21', scadenzaOre: 6, priorita: 'Media',
    stato: 'pronta', motivo: 'Basata su 1 documento',
    testo: "Buongiorno, vorrei sapere se posso pagare l'ultima bolletta a rate. Grazie.",
    bozza: "Gentile Giovanni,\nsì, può chiedere la rateizzazione per le bollette superiori a 150 €. Le basta rispondere a questa email indicando il numero della bolletta: le invieremo il piano di rate.\n\nUn saluto,\nAssistenza Energia Demo",
    fonti: [KB[2]],
    evidenze: [{ testo: 'può chiedere la rateizzazione per le bollette superiori a 150 €', fonte: 0 }],
    simili: [{ titolo: 'Rateizzazione bolletta gas', quando: 'risolta ieri' }]
  },
  {
    id: 'R-1045', cliente: 'Studio Ferri srl', email: 'amministrazione@ferri.example.com',
    oggetto: 'Contestazione formale e diffida', categoria: 'Reclamo', arrivata: '09:40', scadenzaOre: 4, priorita: 'Alta',
    stato: 'non_gestita', motivo: "Richiesta delicata con riferimenti legali: l'agente non prepara bozze per le diffide",
    testo: "Spettabile Energia Demo,\ncon la presente contestiamo formalmente le fatture di settembre e ottobre e vi diffidiamo dal procedere con la sospensione della fornitura.\n\nStudio Ferri srl",
    bozza: '', fonti: [], simili: []
  },
  {
    id: 'R-1046', cliente: 'Anna Romano', email: 'anna.romano@example.com',
    oggetto: 'Allego la foto del contatore', categoria: 'Fatturazione', arrivata: '10:02', scadenzaOre: 8, priorita: 'Bassa',
    stato: 'errore', motivo: "Impossibile leggere l'allegato: il file è danneggiato o in un formato non supportato",
    testo: "Buongiorno, vi allego la foto del contatore per l'autolettura come richiesto.\n\n[Allegato: contatore.heic]",
    bozza: '', fonti: [], simili: [],
    bozzaDopoRiprova: "Gentile Anna,\ngrazie per l'autolettura. Abbiamo registrato il valore indicato nella foto: verrà usato nella prossima bolletta.\n\nUn saluto,\nAssistenza Energia Demo"
  },
  {
    id: 'R-1047', cliente: 'Paolo Greco', email: 'p.greco@example.com',
    oggetto: 'Trasloco a fine mese: cosa devo fare?', categoria: 'Fatturazione', arrivata: '10:15', scadenzaOre: 24, priorita: 'Media',
    stato: 'verificare', motivo: 'Categoria incerta: la richiesta potrebbe riguardare Trasloco',
    testo: "Salve, a fine mese mi trasferisco in un'altra città. Come faccio a spostare il contratto luce?",
    bozza: "Gentile Paolo,\nper spostare la fornitura nella nuova casa può richiedere una voltura o un subentro. Le serviranno il codice POD della nuova abitazione e un documento d'identità.\n\nUn saluto,\nAssistenza Energia Demo",
    fonti: [KB[3]],
    evidenze: [{ testo: "Le serviranno il codice POD della nuova abitazione e un documento d'identità", fonte: 0 }],
    simili: [{ titolo: 'Subentro in nuova abitazione', quando: 'risolta il 1 dic' }]
  },
  {
    id: 'R-1048', cliente: 'Chiara Conti', email: 'chiara.conti@example.com',
    oggetto: 'Manca la corrente da stamattina', categoria: 'Guasto', arrivata: '10:31', scadenzaOre: 1, priorita: 'Alta',
    stato: 'pronta', motivo: 'Basata su 1 documento',
    testo: "Da stamattina non ho corrente in casa. I vicini invece ce l'hanno. Cosa devo fare?",
    bozza: "Gentile Chiara,\nse i vicini hanno corrente, il problema potrebbe essere all'interno della sua abitazione: controlli prima che il contatore non sia scattato. Se il problema continua, chiami il pronto intervento al numero verde indicato in bolletta, attivo 24 ore su 24.\n\nUn saluto,\nAssistenza Energia Demo",
    fonti: [KB[4]],
    evidenze: [{ testo: 'chiami il pronto intervento al numero verde indicato in bolletta, attivo 24 ore su 24', fonte: 0 }],
    simili: []
  },
  {
    id: 'R-1049', cliente: 'Roberto Marino', email: 'r.marino@example.com',
    oggetto: 'Cambio IBAN per domiciliazione', categoria: 'Pagamenti', arrivata: '11:02', scadenzaOre: 30, priorita: 'Bassa',
    stato: 'pronta', motivo: 'Basata su 1 documento',
    testo: "Buongiorno, ho cambiato banca. Come aggiorno l'IBAN per l'addebito delle bollette?",
    bozza: "Gentile Roberto,\npuò aggiornare l'IBAN dall'area clienti, nella sezione Pagamenti. La modifica sarà attiva dalla prossima bolletta.\n\nUn saluto,\nAssistenza Energia Demo",
    fonti: [KB[0]],
    evidenze: [{ testo: "può aggiornare l'IBAN dall'area clienti, nella sezione Pagamenti", fonte: 0 }],
    simili: [{ titolo: 'Modifica dati di pagamento', quando: 'risolta il 29 nov' }]
  }
];

/* ---------- Icone (16 px, stile Carbon) ---------- */
const ICON = {
  pronta: '<path d="M8 1a7 7 0 100 14A7 7 0 008 1zM7 11.2L4.3 8.5l.9-.9L7 9.4l3.8-3.8.9.9z"/>',
  verificare: '<path d="M8 1.5L.9 14.5h14.2zM7.3 6h1.4v4.5H7.3zM8 13.2a.9.9 0 110-1.8.9.9 0 010 1.8z"/>',
  non_gestita: '<path d="M8 1a7 7 0 100 14A7 7 0 008 1zm3.5 7.6h-7V7.4h7z"/>',
  errore: '<path d="M8 1a7 7 0 100 14A7 7 0 008 1zm2.7 8.8l-.9.9L8 8.9l-1.8 1.8-.9-.9L7.1 8 5.3 6.2l.9-.9L8 7.1l1.8-1.8.9.9L8.9 8z"/>',
  scadenza: '<path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 12.6A5.6 5.6 0 1113.6 8 5.6 5.6 0 018 13.6zM8.7 4H7.3v4.3l3 3 1-1-2.6-2.6z"/>',
  info: '<path d="M8 1a7 7 0 100 14A7 7 0 008 1zm.7 11H7.3V7h1.4zM8 5.6a.9.9 0 110-1.8.9.9 0 010 1.8z"/>',
  modifica: '<path d="M1 13h14v1H1zM12.7 4.5L10.5 2.3a.8.8 0 00-1.1 0L3 8.7V12h3.3l6.4-6.4a.8.8 0 000-1.1zM5.9 11H4V9.1l4.5-4.5 1.9 1.9z"/>',
  search: '<path d="M15 14.3L10.7 10a5.5 5.5 0 10-.7.7l4.3 4.3zM2 6.5a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0z"/>',
  chevron: '<path d="M8 11L3 6l.7-.7L8 9.6l4.3-4.3.7.7z"/>',
  close: '<path d="M12 4.7L11.3 4 8 7.3 4.7 4 4 4.7 7.3 8 4 11.3l.7.7L8 8.7l3.3 3.3.7-.7L8.7 8z"/>',
  back: '<path d="M7 13l.7-.7L4.4 9H14V7.6H4.4l3.3-3.3L7 3.6 2.4 8.3z"/>',
  doc: '<path d="M12.5 5.3L9.7 2.5A.5.5 0 009.4 2.4H4a1 1 0 00-1 1v9.2a1 1 0 001 1h8a1 1 0 001-1V5.6a.5.5 0 00-.5-.3zM9.6 3.8l2 2h-2zM12 12.6H4V3.4h4.6v2.9a.5.5 0 00.5.5H12z"/>',
  play: '<path d="M4.5 2.5v11l9-5.5z"/>',
  skip: '<path d="M3 2.5v11l8-5.5zM12 2.5h1.5v11H12z"/>',
  history: '<path d="M8.5 2A5.5 5.5 0 003 7.5V8l-1.3-1.3-.7.7L3.5 10 6 7.4l-.7-.7L4 8v-.5A4.5 4.5 0 118.5 12v1A5.5 5.5 0 008.5 2zM8 5v3.7l2.6 2.6.7-.7L9 8.3V5z"/>'
};
const svg = (name, cls = '', size = 16) =>
  `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true" focusable="false">${ICON[name]}</svg>`;

/* ---------- Stato dell'interfaccia ---------- */
const ui = {
  vista: 'lista',
  filtroKpi: null,
  cerca: '',
  categoria: '',
  selezionate: new Set(),
  apertaId: null,
  modifica: false,
  bozzaModificata: false,
  manuale: false,
  riassegna: false,
  caricamento: false,
  coda: null            // lavoro in sequenza: elenco di id nell'ordine della lista
};

const main = document.getElementById('main');

/* ---------- Notifiche: il cerchio del feedback ----------
   L'operatore vede che le sue correzioni e segnalazioni servono:
   l'amministratore le gestisce e l'agente migliora. */
const notifiche = [
  { titolo: 'Segnalazione risolta', testo: "Hai segnalato \"Categoria sbagliata\" sulle richieste di trasloco. L'amministratore ha aggiunto la categoria Trasloco all'agente.", quando: 'Oggi, 09:30', letta: false },
  { titolo: 'Nuova regola dell\'agente', testo: 'Approvata la tua correzione: "Indicare sempre il numero verde per i guasti urgenti".', quando: 'Ieri, 17:12', letta: false },
  { titolo: "Aggiornate le fonti dell'agente", testo: 'Aggiunto il documento "Politica rimborsi". Le bozze sui rimborsi potrebbero cambiare.', quando: 'Ieri, 11:40', letta: true }
];
const contatori = { regole: 12, segnalazioni: 3 };

function renderNotifiche() {
  const nonLette = notifiche.filter((n) => !n.letta).length;
  document.getElementById('notif-badge').textContent = nonLette || '';
  document.getElementById('notif-btn').setAttribute('aria-label', nonLette ? `Notifiche, ${nonLette} non lette` : 'Notifiche');
  document.getElementById('notif-list').innerHTML = notifiche.map((n) => `
    <li class="${n.letta ? '' : 'is-unread'}">
      <p class="app-notif-item__title">${esc(n.titolo)}${n.letta ? '' : '<span class="cds--visually-hidden"> (non letta)</span>'}</p>
      <p class="app-notif-item__text">${esc(n.testo)}</p>
      <p class="app-notif-item__time">${esc(n.quando)}</p>
    </li>`).join('');
  document.getElementById('nav-regole').textContent = contatori.regole;
  document.getElementById('nav-segnalazioni').textContent = contatori.segnalazioni;
}
function aggiungiNotifica(titolo, testo) {
  notifiche.unshift({ titolo, testo, quando: 'Adesso', letta: false });
  renderNotifiche();
}
(function initNotifiche() {
  const btn = document.getElementById('notif-btn');
  const panel = document.getElementById('notif-panel');
  const chiudi = () => { panel.hidden = true; panel.classList.remove('cds--header-panel--expanded'); btn.setAttribute('aria-expanded', 'false'); btn.classList.remove('cds--header__action--active'); };
  btn.addEventListener('click', () => {
    const aperto = !panel.hidden;
    if (aperto) { chiudi(); return; }
    panel.hidden = false; panel.classList.add('cds--header-panel--expanded');
    btn.setAttribute('aria-expanded', 'true'); btn.classList.add('cds--header__action--active');
    panel.querySelector('button')?.focus();
  });
  document.getElementById('notif-read').addEventListener('click', () => { notifiche.forEach((n) => { n.letta = true; }); renderNotifiche(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { chiudi(); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) chiudi(); });
})();

/* ---------- Utilità ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const aperte = () => richieste.filter((r) => !r.esito);
const inScadenza = (r) => r.scadenzaOre <= 2;
const scadenzaTesto = (ore) => ore < 24 ? `${ore} h` : `${Math.round(ore / 24)} g`;

// Tag di stato della bozza: colore + icona + etichetta (componente Tag di Carbon)
const TAG_TIPO = { pronta: 'cds--tag--green', verificare: 'app-tag--warning', non_gestita: 'cds--tag--gray', errore: 'cds--tag--red' };
function tagStato(stato) {
  return `<span class="cds--tag ${TAG_TIPO[stato]}">${svg(stato, 'cds--tag__custom-icon')}<span class="cds--tag__label">${STATI[stato].label}</span></span>`;
}
function tagPriorita(p) {
  return `<span class="cds--tag ${p === 'Alta' ? 'cds--tag--red' : 'cds--tag--outline'}"><span class="cds--tag__label">${p}</span></span>`;
}
function notifica(tipo, titolo, testo, ruolo = 'status') {
  const icona = tipo === 'error' ? 'errore' : 'info';
  return `
    <div class="cds--inline-notification cds--inline-notification--${tipo} cds--inline-notification--low-contrast" role="${ruolo}">
      <div class="cds--inline-notification__details">
        ${svg(icona, 'cds--inline-notification__icon', 20)}
        <div class="cds--inline-notification__text-wrapper">
          <div class="cds--inline-notification__title">${esc(titolo)}</div>
          <div class="cds--inline-notification__subtitle">${esc(testo)}</div>
        </div>
      </div>
    </div>`;
}

/* Notifica a comparsa (Toast di Carbon) */
function toast(titolo, testo) {
  const region = document.querySelector('.app-toasts');
  const el = document.createElement('div');
  el.className = 'cds--toast-notification cds--toast-notification--success cds--toast-notification--low-contrast';
  el.setAttribute('role', 'status');
  el.innerHTML = `${svg('pronta', 'cds--toast-notification__icon', 20)}
    <div class="cds--toast-notification__details">
      <div class="cds--toast-notification__title">${esc(titolo)}</div>
      ${testo ? `<div class="cds--toast-notification__subtitle">${esc(testo)}</div>` : ''}
    </div>`;
  region.appendChild(el);
  setTimeout(() => el.remove(), 4500);
}

/* Finestra modale (Modal di Carbon) con gestione di focus ed Esc */
function apriModale(id) {
  return new Promise((resolve) => {
    const modal = document.getElementById(id);
    const prima = document.activeElement;
    const focusabili = () => [...modal.querySelectorAll('button, input, textarea, select')].filter((el) => !el.disabled);
    modal.classList.add('is-visible');
    setTimeout(() => focusabili().find((el) => el.dataset.choice !== '' || el.tagName !== 'BUTTON')?.focus(), 50);

    const chiudi = (scelta) => {
      modal.classList.remove('is-visible');
      modal.removeEventListener('click', onClick);
      modal.removeEventListener('keydown', onKey);
      prima?.focus();
      resolve(scelta);
    };
    const onClick = (e) => {
      const b = e.target.closest('[data-choice]');
      if (b) chiudi(b.dataset.choice || null);
      else if (e.target === modal) chiudi(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); chiudi(null); }
      if (e.key === 'Tab') {
        const els = focusabili(); const primo = els[0], ultimo = els[els.length - 1];
        if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
      }
    };
    modal.addEventListener('click', onClick);
    modal.addEventListener('keydown', onKey);
  });
}

function render() {
  document.getElementById('nav-count').textContent = aperte().length;
  if (ui.vista === 'dettaglio') renderDettaglio(); else renderLista();
}

/* =========================================================
   SCHERMATA 1 · Le mie richieste
   ========================================================= */
function filtrate() {
  return aperte()
    .filter((r) => {
      if (ui.filtroKpi === 'scadenza') return inScadenza(r);
      if (ui.filtroKpi === 'non_gestita') return r.stato === 'non_gestita' || r.stato === 'errore';
      if (ui.filtroKpi) return r.stato === ui.filtroKpi;
      return true;
    })
    .filter((r) => !ui.categoria || r.categoria === ui.categoria)
    .filter((r) => !ui.cerca || `${r.cliente} ${r.oggetto}`.toLowerCase().includes(ui.cerca.toLowerCase()))
    .sort((a, b) => a.scadenzaOre - b.scadenzaOre);
}

function renderLista() {
  const open = aperte();
  const kpi = [
    { id: 'scadenza', label: 'In scadenza', icon: 'scadenza', color: 'var(--cds-support-error)', n: open.filter(inScadenza).length, hint: 'entro 2 ore' },
    { id: 'verificare', label: 'Da verificare', icon: 'verificare', color: '#b28600', n: open.filter((r) => r.stato === 'verificare').length, hint: "l'agente non è sicuro" },
    { id: 'pronta', label: 'Da approvare', icon: 'pronta', color: 'var(--cds-support-success)', n: open.filter((r) => r.stato === 'pronta').length, hint: 'bozze pronte' },
    { id: 'non_gestita', label: 'Non gestite / Errori', icon: 'non_gestita', color: 'var(--cds-icon-secondary)', n: open.filter((r) => r.stato === 'non_gestita' || r.stato === 'errore').length, hint: 'da gestire a mano' }
  ];
  const righe = filtrate();
  const kpiAttivo = kpi.find((k) => k.id === ui.filtroKpi);
  const selez = [...ui.selezionate].map((id) => richieste.find((r) => r.id === id)).filter(Boolean);
  const tuttePronte = selez.length > 0 && selez.every((r) => r.stato === 'pronta');
  const tutteSelezionate = righe.length > 0 && righe.every((r) => ui.selezionate.has(r.id));

  main.innerHTML = `
    <h1 class="app-title">Le mie richieste</h1>
    <p class="app-subtitle">Martedì 15 dicembre · ${open.length} richieste aperte assegnate a te dall'agente</p>

    <section class="app-kpis" aria-label="Panoramica: seleziona un numero per filtrare la lista">
      ${kpi.map((k) => `
        <button class="cds--tile cds--tile--clickable" data-kpi="${k.id}" aria-pressed="${ui.filtroKpi === k.id}">
          <span class="app-kpi__label"><span style="fill:${k.color}">${svg(k.icon)}</span>${k.label}</span>
          <span class="app-kpi__value">${k.n}</span>
          <span class="app-kpi__hint">${k.hint}</span>
        </button>`).join('')}
    </section>

    <div class="cds--data-table-container">
      <div class="cds--data-table-header">
        <h2 class="cds--data-table-header__title">Richieste${kpiAttivo ? ` · ${kpiAttivo.label}` : ''}</h2>
        <p class="cds--data-table-header__description">Ordinate per scadenza. Le bozze vanno controllate prima dell'invio.</p>
      </div>

      <section class="cds--table-toolbar" aria-label="Strumenti della tabella">
        <div class="cds--batch-actions ${selez.length ? 'cds--batch-actions--active' : ''}" aria-hidden="${selez.length ? 'false' : 'true'}">
          <div class="cds--batch-summary">
            <p class="cds--batch-summary__para"><span>${selez.length} selezionate</span>
            ${selez.length && !tuttePronte ? `<span class="app-batch-hint">· in blocco si approvano solo le bozze Pronte</span>` : ''}</p>
          </div>
          <div class="cds--action-list">
            <button class="cds--btn cds--btn--primary" data-batch="approva" ${tuttePronte ? '' : 'disabled'} tabindex="${selez.length ? 0 : -1}">Approva e invia</button>
            <button class="cds--btn cds--btn--primary" data-batch="alta" tabindex="${selez.length ? 0 : -1}">Priorità alta</button>
            <button class="cds--btn cds--btn--primary cds--batch-summary__cancel" data-batch="annulla" tabindex="${selez.length ? 0 : -1}">Annulla</button>
          </div>
        </div>
        <div class="cds--toolbar-content app-toolbar-content" aria-hidden="${selez.length ? 'true' : 'false'}">
          ${kpiAttivo ? `<button class="cds--tag cds--tag--filter cds--tag--blue app-filter-tag" data-clear-kpi aria-label="Rimuovi il filtro ${kpiAttivo.label}"><span class="cds--tag__label">${kpiAttivo.label}</span>${svg('close')}</button>` : ''}
          <div class="cds--search" role="search">
            ${svg('search', 'cds--search-magnifier-icon')}
            <label class="cds--label" for="cerca">Cerca per cliente o oggetto</label>
            <input class="cds--search-input" id="cerca" type="text" placeholder="Cerca cliente o oggetto" value="${esc(ui.cerca)}">
          </div>
          <div class="cds--select cds--select--inline">
            <label class="cds--label cds--visually-hidden" for="filtro-cat">Filtra per categoria</label>
            <div class="cds--select-input__wrapper">
              <select class="cds--select-input" id="filtro-cat">
                <option value="">Tutte le categorie</option>
                ${CATEGORIE.map((c) => `<option ${ui.categoria === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
              ${svg('chevron', 'cds--select__arrow')}
            </div>
          </div>
          <button class="cds--btn cds--btn--primary app-play" data-play ${righe.length ? '' : 'disabled'}>Lavora in sequenza ${svg('play', 'cds--btn__icon')}</button>
        </div>
      </section>

      ${righe.length ? `
      <div class="app-table-scroll">
      <table class="cds--data-table cds--data-table--lg">
        <thead><tr>
          <th scope="col" class="cds--table-column-checkbox">
            <div class="cds--checkbox--inline">
              <input class="cds--checkbox" type="checkbox" id="sel-tutte" ${tutteSelezionate ? 'checked' : ''} aria-label="Seleziona tutte">
              <label class="cds--checkbox-label" for="sel-tutte"></label>
            </div>
          </th>
          ${['Cliente', 'Oggetto', 'Categoria', 'Arrivata', 'Priorità', 'Scadenza', 'Bozza AI'].map((h) => `<th scope="col"><div class="cds--table-header-label">${h}</div></th>`).join('')}
        </tr></thead>
        <tbody>
          ${righe.map((r) => `
          <tr data-id="${r.id}" class="${ui.selezionate.has(r.id) ? 'cds--data-table--selected' : ''}">
            <td class="cds--table-column-checkbox">
              <div class="cds--checkbox--inline">
                <input class="cds--checkbox" type="checkbox" id="sel-${r.id}" data-sel="${r.id}" ${ui.selezionate.has(r.id) ? 'checked' : ''} aria-label="Seleziona ${esc(r.oggetto)}">
                <label class="cds--checkbox-label" for="sel-${r.id}"></label>
              </div>
            </td>
            <td>${esc(r.cliente)}</td>
            <td class="app-oggetto"><button class="app-oggetto-link" data-open="${r.id}">${esc(r.oggetto)}</button></td>
            <td>${r.categoria}</td>
            <td>${r.arrivata}</td>
            <td>${tagPriorita(r.priorita)}</td>
            <td class="${inScadenza(r) ? 'app-urgente' : ''}">${scadenzaTesto(r.scadenzaOre)}</td>
            <td>${tagStato(r.stato)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
      </div>` : renderVuoto()}
    </div>`;

  bindLista();
}

function renderVuoto() {
  if (!aperte().length) {
    return `<div class="app-empty"><p class="app-empty__title">Hai gestito tutte le richieste</p><p>Le nuove richieste compariranno qui appena l'agente le avrà preparate.</p></div>`;
  }
  return `<div class="app-empty"><p class="app-empty__title">Nessuna richiesta con questi filtri</p><p>Prova a cambiare la ricerca o a rimuovere un filtro.</p><button class="cds--btn cds--btn--tertiary" data-reset>Mostra tutte</button></div>`;
}

function bindLista() {
  main.querySelectorAll('[data-kpi]').forEach((b) => b.addEventListener('click', () => {
    ui.filtroKpi = ui.filtroKpi === b.dataset.kpi ? null : b.dataset.kpi;
    ui.selezionate.clear();
    render();
  }));
  main.querySelector('[data-clear-kpi]')?.addEventListener('click', () => { ui.filtroKpi = null; render(); });
  main.querySelector('[data-reset]')?.addEventListener('click', () => { ui.filtroKpi = null; ui.cerca = ''; ui.categoria = ''; render(); });

  main.querySelector('#cerca')?.addEventListener('input', (e) => {
    ui.cerca = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const nuovo = main.querySelector('#cerca');
    nuovo.focus(); nuovo.setSelectionRange(pos, pos);
  });
  main.querySelector('#filtro-cat')?.addEventListener('change', (e) => { ui.categoria = e.target.value; render(); });

  main.querySelectorAll('[data-sel]').forEach((c) => c.addEventListener('change', () => {
    const id = c.dataset.sel;
    c.checked ? ui.selezionate.add(id) : ui.selezionate.delete(id);
    render();
    main.querySelector(`#sel-${id}`)?.focus();
  }));
  main.querySelector('#sel-tutte')?.addEventListener('change', (e) => {
    const ids = filtrate().map((r) => r.id);
    if (e.target.checked) ids.forEach((id) => ui.selezionate.add(id)); else ui.selezionate.clear();
    render();
  });

  main.querySelectorAll('tbody tr').forEach((tr) => tr.addEventListener('click', (e) => {
    if (e.target.closest('.cds--table-column-checkbox')) return;
    apriDettaglio(tr.dataset.id);
  }));

  main.querySelector('[data-batch="approva"]')?.addEventListener('click', () => {
    const n = ui.selezionate.size;
    ui.selezionate.forEach((id) => { richieste.find((r) => r.id === id).esito = 'inviata'; });
    ui.selezionate.clear();
    render();
    toast(`${n} risposte inviate`, 'Le bozze approvate sono state inviate ai clienti.');
  });
  main.querySelector('[data-batch="alta"]')?.addEventListener('click', () => {
    const n = ui.selezionate.size;
    ui.selezionate.forEach((id) => { richieste.find((r) => r.id === id).priorita = 'Alta'; });
    ui.selezionate.clear();
    render();
    toast('Priorità aggiornata', `${n} richieste ora hanno priorità Alta.`);
  });
  main.querySelector('[data-play]')?.addEventListener('click', () => {
    const ids = filtrate().map((r) => r.id);
    if (!ids.length) return;
    ui.coda = ids;
    apriDettaglio(ids[0], true);
  });
  main.querySelector('[data-batch="annulla"]')?.addEventListener('click', () => { ui.selezionate.clear(); render(); });
}

/* =========================================================
   SCHERMATA 2 · Dettaglio della richiesta
   ========================================================= */
function apriDettaglio(id, inCoda = false) {
  if (!inCoda) ui.coda = null;
  Object.assign(ui, { vista: 'dettaglio', apertaId: id, modifica: false, bozzaModificata: false, manuale: false, riassegna: false, caricamento: false });
  ui.selezionate.clear();
  render();
  window.scrollTo(0, 0);
  main.focus();
}

function tornaAllaLista() {
  ui.vista = 'lista';
  ui.apertaId = null;
  ui.coda = null;
  render();
  main.focus();
}

function prossimaInCoda(dopoId) {
  if (!ui.coda) return null;
  const i = ui.coda.indexOf(dopoId);
  return ui.coda.slice(i + 1).find((id) => !richieste.find((r) => r.id === id).esito) || null;
}

function chiudiRichiesta(r, esito, titolo, testo) {
  r.esito = esito;
  const next = prossimaInCoda(r.id);
  if (next) {
    apriDettaglio(next, true);
    toast(titolo, `${testo} Si apre la richiesta successiva.`);
  } else {
    const eraInCoda = !!ui.coda;
    tornaAllaLista();
    toast(titolo, eraInCoda ? `${testo} Hai finito la sequenza.` : testo);
  }
}

const listaFonti = (items, icona) => `<ul class="app-list">${items.map((d) => `
  <li><span class="app-list__title">${svg(icona)}<a class="cds--link" href="#" data-finta>${esc(d.titolo)}</a></span><span class="app-list__meta">${esc(d.sezione || d.quando)}</span></li>`).join('')}</ul>`;

function renderDettaglio() {
  const r = richieste.find((x) => x.id === ui.apertaId);
  const conBozza = (r.stato === 'pronta' || r.stato === 'verificare') && !ui.manuale;
  const draftClass = ui.manuale ? 'non_gestita' : r.stato;

  main.innerHTML = `
    <div class="app-detail-top">
      <button class="cds--btn cds--btn--ghost app-back" data-back>${svg('back')}&nbsp; Le mie richieste</button>
      ${ui.coda ? `
        <div class="app-sequence" role="status">
          <span><strong>Richiesta ${ui.coda.indexOf(r.id) + 1} di ${ui.coda.length}</strong> · dopo l'invio si apre la successiva</span>
          ${prossimaInCoda(r.id) ? `<button class="cds--btn cds--btn--ghost cds--btn--sm" data-salta>Salta ${svg('skip', 'cds--btn__icon')}</button>` : ''}
        </div>` : ''}
    </div>
    <h1 class="cds--visually-hidden">Dettaglio richiesta ${r.id}</h1>
    <div class="app-detail">

      <aside aria-label="Dati della richiesta">
        <div class="app-panel">
          <h2 class="app-panel__title">Richiesta ${r.id}</h2>
          <dl class="app-meta">
            <dt>Cliente</dt><dd>${esc(r.cliente)}</dd>
            <dt>Email</dt><dd>${esc(r.email)}</dd>
            <dt>Categoria (assegnata dall'agente)</dt><dd>${r.categoria}</dd>
            <dt>Priorità</dt><dd>${tagPriorita(r.priorita)}</dd>
            <dt>Scadenza</dt><dd class="${inScadenza(r) ? 'app-urgente' : ''}">tra ${scadenzaTesto(r.scadenzaOre)}</dd>
            <dt>Arrivata</dt><dd>oggi alle ${r.arrivata}</dd>
          </dl>
          ${ui.riassegna ? `
            <form class="app-reassign" id="form-riassegna">
              <div class="cds--select">
                <label class="cds--label" for="nuova-cat">Categoria corretta</label>
                <div class="cds--select-input__wrapper">
                  <select class="cds--select-input" id="nuova-cat">
                    ${CATEGORIE.filter((c) => c !== r.categoria).map((c) => `<option>${c}</option>`).join('')}
                  </select>
                  ${svg('chevron', 'cds--select__arrow')}
                </div>
              </div>
              <div class="cds--form-item cds--checkbox-wrapper">
                <input class="cds--checkbox" type="checkbox" id="segnala-anche" checked>
                <label class="cds--checkbox-label" for="segnala-anche"><span class="cds--checkbox-label-text">Segnala l'errore all'amministratore</span></label>
              </div>
              <div class="app-actions">
                <button type="button" class="cds--btn cds--btn--secondary cds--btn--sm" data-riassegna-annulla>Annulla</button>
                <button type="submit" class="cds--btn cds--btn--primary cds--btn--sm">Riassegna</button>
              </div>
            </form>` : `<button class="cds--btn cds--btn--tertiary app-block-btn" data-riassegna>Riassegna</button>`}
        </div>
      </aside>

      <section aria-label="Conversazione">
        <article class="app-panel">
          <div class="app-email__head">
            <h2 class="app-email__subject">${esc(r.oggetto)}</h2>
            <p class="app-email__from">Da ${esc(r.cliente)} &lt;${esc(r.email)}&gt; · oggi alle ${r.arrivata}</p>
          </div>
          <p class="app-email__body">${esc(r.testo)}</p>
        </article>
        <div class="app-panel app-draft app-draft--${draftClass}">
          ${renderBozza(r, conBozza)}
        </div>
      </section>

      <aside aria-label="Perché questa risposta">
        <div class="app-panel">
          <h2 class="app-panel__title">Perché questa risposta</h2>
          <h3 class="cds--label">Fonti usate dall'agente</h3>
          ${r.fonti.length ? `<ol class="app-list app-list--numbered">${r.fonti.map((d, i) => `
            <li id="fonte-${i + 1}"><span class="app-list__title"><span class="app-cite-num" aria-hidden="true">${i + 1}</span><a class="cds--link" href="#" data-finta>${esc(d.titolo)}</a></span><span class="app-list__meta">${esc(d.sezione)}</span></li>`).join('')}</ol>`
          : `<p class="app-muted">Nessuna fonte trovata.</p>`}
        </div>
        <div class="app-panel">
          <h3 class="cds--label">Richieste simili già risolte</h3>
          ${r.simili.length ? listaFonti(r.simili, 'history') : `<p class="app-muted">Nessuna richiesta simile.</p>`}
        </div>
        <div class="app-panel">
          <h3 class="cds--label" aria-hidden="true">Cerca nella knowledge base</h3>
          <div class="cds--search" role="search">
            ${svg('search', 'cds--search-magnifier-icon')}
            <label class="cds--label" for="kb-cerca">Cerca nella knowledge base</label>
            <input class="cds--search-input" id="kb-cerca" type="text" placeholder="Es. rimborsi, rate, voltura">
          </div>
          <div class="app-kb-results" id="kb-results" aria-live="polite"></div>
        </div>
        <div class="app-panel">
          <button class="cds--btn cds--btn--ghost app-block-btn" style="margin-block-start:0" data-segnala>Segnala errore dell'agente</button>
        </div>
      </aside>
    </div>`;

  bindDettaglio(r);
}

function renderBozza(r, conBozza) {
  if (ui.caricamento) {
    return `<div class="app-loading" role="status">
      <div class="cds--inline-loading"><div class="cds--inline-loading__animation"><div class="cds--loading cds--loading--small"><svg class="cds--loading__svg" viewBox="0 0 100 100"><circle class="cds--loading__background" cx="50%" cy="50%" r="42"/><circle class="cds--loading__stroke" cx="50%" cy="50%" r="42"/></svg></div></div>
      <div class="cds--inline-loading__text">L'agente sta rianalizzando la richiesta…</div></div></div>`;
  }

  if (r.stato === 'errore' && !ui.manuale) {
    return `
      <div class="app-draft__head"><span class="app-draft__label">Bozza AI</span>${tagStato('errore')}</div>
      ${notifica('error', "L'agente non è riuscito a preparare la bozza", r.motivo, 'alert')}
      <div class="app-actions">
        <button class="cds--btn cds--btn--secondary" data-manuale>Rispondi a mano</button>
        <button class="cds--btn cds--btn--primary" data-riprova>Riprova analisi</button>
      </div>`;
  }

  if (!conBozza) {
    const intro = ui.manuale
      ? `<div class="app-draft__head"><span class="app-draft__label">La tua risposta</span></div>`
      : `<div class="app-draft__head"><span class="app-draft__label">Bozza AI</span>${tagStato('non_gestita')}</div>
         ${notifica('info', "L'agente ha passato a te questa richiesta", r.motivo)}`;
    return `
      ${intro}
      <div class="cds--form-item">
        <label class="cds--label" for="risposta">Scrivi la risposta al cliente</label>
        <div class="cds--text-area__wrapper"><textarea class="cds--text-area" id="risposta" rows="8" placeholder="Scrivi qui la risposta…"></textarea></div>
      </div>
      <div class="app-actions">
        ${ui.manuale && (r.stato === 'pronta' || r.stato === 'verificare') ? `<button class="cds--btn cds--btn--secondary" data-torna-bozza>Torna alla bozza dell'agente</button>` : ''}
        <button class="cds--btn cds--btn--primary" data-invia-manuale>Invia</button>
      </div>`;
  }

  return `
    <div class="app-draft__head">
      <span class="app-draft__label">Bozza AI</span>
      ${tagStato(r.stato)}
      ${ui.bozzaModificata ? `<span class="cds--tag cds--tag--blue">${svg('modifica', 'cds--tag__custom-icon')}<span class="cds--tag__label">Modificata da te</span></span>` : ''}
    </div>
    <p class="app-draft__reason">${r.stato === 'verificare' ? 'Da controllare: ' : ''}${esc(r.motivo)}</p>
    ${ui.modifica ? `
    <div class="cds--form-item">
      <label class="cds--label cds--visually-hidden" for="bozza">Testo della bozza</label>
      <div class="cds--text-area__wrapper"><textarea class="cds--text-area" id="bozza" rows="9">${esc(r.bozzaCorrente ?? r.bozza)}</textarea></div>
    </div>` : `
    ${r.dubbi?.length && !r.bozzaCorrente ? `<div class="app-dubbi">${r.dubbi.map((d, i) => `
      <p class="app-dubbio-nota" id="dubbio-${i}">${svg('verificare')}<span><strong>Frase evidenziata da controllare.</strong> ${esc(d.nota)}</span></p>`).join('')}</div>` : ''}
    <div class="app-draft-text" id="bozza-testo" tabindex="0" aria-label="Testo della bozza">${testoConEvidenze(r)}</div>`}
    <div class="app-actions">
      <button class="cds--btn cds--btn--danger--ghost" data-rifiuta>Rifiuta e rispondi a mano</button>
      <span class="app-spacer"></span>
      ${ui.modifica
        ? `<button class="cds--btn cds--btn--secondary" data-annulla-modifica>Annulla modifiche</button>`
        : `<button class="cds--btn cds--btn--secondary" data-modifica>Modifica</button>`}
      <button class="cds--btn cds--btn--primary" data-approva>Approva e invia</button>
    </div>`;
}

// Testo della bozza: le frasi con una fonte ricevono il numero della fonte,
// quelle senza fonte vengono evidenziate come dubbi da controllare.
function testoConEvidenze(r) {
  let html = esc(r.bozzaCorrente ?? r.bozza);
  if (r.bozzaCorrente) return html; // dopo una modifica le evidenze non valgono più
  (r.evidenze || []).forEach((e) => {
    const t = esc(e.testo);
    html = html.replace(t, `${t}<a class="app-cite" href="#fonte-${e.fonte + 1}" aria-label="fonte ${e.fonte + 1}: ${esc(r.fonti[e.fonte].titolo)}">${e.fonte + 1}</a>`);
  });
  (r.dubbi || []).forEach((d, i) => {
    const t = esc(d.testo);
    html = html.replace(t, `<mark class="app-dubbio" tabindex="0" aria-describedby="dubbio-${i}">${t}</mark>`);
  });
  return html;
}

function bindDettaglio(r) {
  main.querySelector('[data-back]').addEventListener('click', tornaAllaLista);
  main.querySelector('[data-salta]')?.addEventListener('click', () => {
    const next = prossimaInCoda(r.id);
    if (next) { apriDettaglio(next, true); toast('Richiesta saltata', `${r.oggetto} resta nella lista.`); }
  });
  main.querySelectorAll('.app-cite').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const li = main.querySelector(a.getAttribute('href'));
    li.classList.add('is-highlighted'); li.scrollIntoView({ block: 'nearest' });
    li.querySelector('a')?.focus();
    setTimeout(() => li.classList.remove('is-highlighted'), 1600);
  }));
  main.querySelectorAll('[data-finta]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); toast('Documento non incluso', 'Nel prototipo i documenti non si aprono.'); }));

  // Riassegna
  main.querySelector('[data-riassegna]')?.addEventListener('click', () => { ui.riassegna = true; render(); main.querySelector('#nuova-cat').focus(); });
  main.querySelector('[data-riassegna-annulla]')?.addEventListener('click', () => { ui.riassegna = false; render(); });
  main.querySelector('#form-riassegna')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cat = main.querySelector('#nuova-cat').value;
    const segnala = main.querySelector('#segnala-anche').checked;
    if (segnala) { contatori.segnalazioni += 1; renderNotifiche(); }
    chiudiRichiesta(r, 'riassegnata', 'Richiesta riassegnata',
      `Spostata in ${cat}${segnala ? ". L'errore è stato segnalato all'amministratore." : '.'}`);
  });

  // Bozza
  const area = main.querySelector('#bozza');
  main.querySelector('[data-modifica]')?.addEventListener('click', () => {
    ui.modifica = true; render();
    const t = main.querySelector('#bozza'); t.focus(); t.setSelectionRange(t.value.length, t.value.length);
  });
  area?.addEventListener('input', () => {
    r.bozzaCorrente = area.value;
    if (!ui.bozzaModificata) {
      ui.bozzaModificata = true;
      main.querySelector('.app-draft__head').insertAdjacentHTML('beforeend',
        `<span class="cds--tag cds--tag--blue">${svg('modifica', 'cds--tag__custom-icon')}<span class="cds--tag__label">Modificata da te</span></span>`);
    }
  });
  main.querySelector('[data-annulla-modifica]')?.addEventListener('click', () => {
    delete r.bozzaCorrente; ui.modifica = false; ui.bozzaModificata = false; render();
  });
  main.querySelector('[data-approva]')?.addEventListener('click', async () => {
    if (!ui.bozzaModificata) {
      chiudiRichiesta(r, 'inviata', 'Risposta inviata', `La bozza dell'agente è stata inviata a ${r.cliente}.`);
      return;
    }
    const scelta = await apriModale('m-ricorda');
    if (!scelta) return; // finestra chiusa: si resta sulla bozza
    if (scelta === 'remember') {
      aggiungiNotifica('Correzione inviata per approvazione', "La tua correzione diventerà una regola dell'agente dopo il controllo dell'amministratore.");
    }
    chiudiRichiesta(r, 'inviata', 'Risposta inviata',
      scelta === 'remember' ? "La correzione è stata inviata all'amministratore per diventare una regola." : 'La correzione vale solo per questa risposta.');
  });
  main.querySelector('[data-rifiuta]')?.addEventListener('click', () => { ui.manuale = true; ui.modifica = false; render(); main.querySelector('#risposta').focus(); });
  main.querySelector('[data-torna-bozza]')?.addEventListener('click', () => { ui.manuale = false; render(); });

  // Errore e risposta manuale
  main.querySelector('[data-manuale]')?.addEventListener('click', () => { ui.manuale = true; render(); main.querySelector('#risposta').focus(); });
  main.querySelector('[data-riprova]')?.addEventListener('click', () => {
    ui.caricamento = true; render();
    setTimeout(() => {
      ui.caricamento = false;
      r.stato = 'verificare';
      r.motivo = "Allegato riconvertito: controlla che la lettura del contatore sia corretta";
      r.bozza = r.bozzaDopoRiprova;
      r.fonti = [KB[1]];
      r.evidenze = [{ testo: 'verrà usato nella prossima bolletta', fonte: 0 }];
      r.dubbi = [{ testo: 'Abbiamo registrato il valore indicato nella foto', nota: "Il valore letto dall'allegato riconvertito potrebbe non essere corretto" }];
      render();
      toast('Analisi completata', "Ora c'è una bozza da verificare.");
    }, 1600);
  });
  main.querySelector('[data-invia-manuale]')?.addEventListener('click', () => {
    const t = main.querySelector('#risposta');
    if (!t.value.trim()) { t.setAttribute('aria-invalid', 'true'); t.focus(); toast('Scrivi una risposta', 'Il messaggio è vuoto.'); return; }
    chiudiRichiesta(r, 'inviata', 'Risposta inviata', `Hai risposto a ${r.cliente}.`);
  });

  // Knowledge base
  main.querySelector('#kb-cerca').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    const box = main.querySelector('#kb-results');
    if (!q) { box.innerHTML = ''; return; }
    const res = KB.filter((d) => `${d.titolo} ${d.sezione}`.toLowerCase().includes(q));
    box.innerHTML = res.length ? listaFonti(res, 'doc') : `<p class="app-muted">Nessun documento trovato.</p>`;
    box.querySelectorAll('[data-finta]').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); toast('Documento non incluso', 'Nel prototipo i documenti non si aprono.'); }));
  });

  // Segnala errore
  main.querySelector('[data-segnala]').addEventListener('click', async () => {
    document.getElementById('mot-1').checked = true;
    document.getElementById('segnala-nota').value = '';
    const scelta = await apriModale('m-segnala');
    if (scelta !== 'send') return;
    const motivo = document.querySelector('input[name="motivo"]:checked').value;
    contatori.segnalazioni += 1;
    renderNotifiche();
    toast('Segnalazione inviata', `"${motivo}" è stata inviata all'amministratore dell'agente.`);
  });
}

/* ---------- Avvio ---------- */
renderNotifiche();
document.querySelectorAll('[data-nav="lista"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); tornaAllaLista(); }));
render();
