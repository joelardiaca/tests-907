/* Pàgina d'estadístiques: l'historial de tests de la persona (window.Historial), amb el resum,
 * l'evolució de la nota, el desglossament per bloc, tema, dificultat i tipus, les preguntes per
 * repassar i la llista de tests. Fa servir window.BANC i window.QuizCore.
 */
(function () {
  "use strict";

  const root = document.getElementById("stats-app");
  if (!root) return;
  const C = window.QuizCore, BANC = window.BANC, H = window.Historial;
  if (!BANC || !C || !H) {
    root.innerHTML = '<div class="alert alert-danger">No s’ha pogut carregar la pàgina (falta el banc o l’aplicació).</div>';
    return;
  }

  const perId = {};
  BANC.preguntes.forEach(function (q) { perId[q.id] = q; });
  const temaPer = {}, blocPer = {};
  BANC.temes.forEach(function (t) { temaPer[t.id] = t; });
  BANC.blocs.forEach(function (b) { blocPer[b.id] = b; });
  const NOM_DIF = { baixa: "Baixa", mitjana: "Mitjana", alta: "Alta" };
  const NOM_MODE = { test: "Test", simulacre: "Simulacre", repas: "Repàs" };
  const NOM_TIPUS = { general: "Part general", teorica: "Específica · teòriques", practica: "Específica · pràctiques" };
  const ORDRE_DIF = ["baixa", "mitjana", "alta"], ORDRE_TIPUS = ["general", "teorica", "practica"];
  const MAX_PUNTS = 50, FILES_HISTORIAL = 15;
  const BORDEUS = "#6D071A";

  const claus = {
    bloc: function (q) { return q.bloc; },
    tema: function (q) { return q.tema; },
    dif: function (q) { return q.dificultat; },
    tipus: function (q) { return q.part === "general" ? "general" : q.tipus; }
  };
  // preguntes del banc per grup (per a la cobertura)
  const alBanc = {};
  Object.keys(claus).forEach(function (k) {
    alBanc[k] = {};
    BANC.preguntes.forEach(function (q) { const c = claus[k](q); alBanc[k][c] = (alBanc[k][c] || 0) + 1; });
  });

  let tests = [];
  let totsHistorial = false;
  let missatge = null; // {text, tipus}

  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function $(sel) { return root.querySelector(sel); }
  function $$(sel) { return Array.from(root.querySelectorAll(sel)); }
  function data(iso, ambHora) {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    const o = { day: "2-digit", month: "2-digit", year: "numeric" };
    if (ambHora) { o.hour = "2-digit"; o.minute = "2-digit"; }
    return d.toLocaleString("ca-ES", o);
  }
  function pc(a, b) { return b ? Math.round(100 * a / b) + " %" : "–"; }
  // nota sobre 10 de qualsevol test (un simulacre: punts sobre el màxim, passats a 10)
  function nota10(t) { return t.punts_max ? 10 * t.punts / t.punts_max : t.nota; }

  // ---- Càlculs --------------------------------------------------------------------
  function agrega(ts) {
    const grups = {};
    Object.keys(claus).forEach(function (k) { grups[k] = new Map(); });
    const darrera = {}; // id de pregunta → darrera resposta ("+", "x", "-")
    const tot = { n: 0, encerts: 0, errors: 0, blancs: 0 };
    ts.forEach(function (t) { // ordre cronològic
      const rs = t.respostes || {};
      Object.keys(rs).forEach(function (id) {
        const q = perId[id];
        if (!q) return; // pregunta que ja no és al banc
        const r = rs[id], camp = r === "+" ? "encerts" : (r === "x" ? "errors" : "blancs");
        darrera[id] = r;
        tot.n++; tot[camp]++;
        Object.keys(claus).forEach(function (k) {
          const c = claus[k](q), m = grups[k];
          if (!m.has(c)) m.set(c, { clau: c, n: 0, encerts: 0, errors: 0, blancs: 0, vistes: new Set() });
          const g = m.get(c);
          g.n++; g[camp]++; g.vistes.add(id);
        });
      });
    });
    return { tot: tot, grups: grups, darrera: darrera };
  }

  // ---- Peces ------------------------------------------------------------------------
  function tile(valor, etiqueta, cls) {
    return '<div class="qz-tile ' + (cls || "") + '"><div class="qz-tile-valor">' + valor + '</div><div class="qz-tile-etiqueta">' + etiqueta + '</div></div>';
  }
  function barraApilada(g) {
    const seg = function (cls, n, et) {
      return n ? '<span class="qz-seg qz-seg-' + cls + '" style="flex-grow:' + n + '" title="' + et + ': ' + n + '"></span>' : '';
    };
    return '<div class="qz-apilada" role="img" aria-label="' + g.encerts + ' encerts, ' + g.errors + ' errors, ' + g.blancs + ' en blanc">' +
      seg("encert", g.encerts, "Encerts") + seg("error", g.errors, "Errors") + seg("blanc", g.blancs, "En blanc") + '</div>';
  }
  function taula(k, grups, nomFn, ordre) {
    // al mòbil el nom del grup va en una fila pròpia, a tota l'amplada (vegeu quiz.css)
    const files = Array.from(grups.values()).sort(ordre).map(function (g) {
      const nom = esc(nomFn(g.clau));
      return '<tr class="st-fila-nom"><td colspan="7">' + nom + '</td></tr>' +
        '<tr><td class="st-nom">' + nom + '</td><td class="text-end">' + g.n + '</td>' +
        '<td class="text-end">' + g.encerts + '</td><td class="text-end">' + g.errors + '</td><td class="text-end">' + g.blancs + '</td>' +
        '<td class="text-end">' + C.num(10 * (g.encerts - 0.25 * g.errors) / g.n) + '</td>' +
        '<td class="text-end">' + g.vistes.size + '/' + (alBanc[k][g.clau] || 0) + '</td>' +
        '<td class="qz-col-barra">' + barraApilada(g) + '</td></tr>';
    }).join("");
    return '<div class="table-responsive"><table class="table table-sm qz-taula qz-desglossament st-desg"><thead><tr>' +
      '<th class="st-nom">Grup</th><th class="text-end" title="Respostes">Resp.</th><th class="text-end">✓</th><th class="text-end">✗</th><th class="text-end">–</th>' +
      '<th class="text-end">Nota</th><th class="text-end" title="Preguntes diferents vistes / preguntes del banc">Vistes</th><th>Repartiment</th></tr></thead><tbody>' +
      files + '</tbody></table></div>';
  }
  const perOrdre = function (llista) {
    return function (a, b) { return llista.indexOf(a.clau) - llista.indexOf(b.clau); };
  };

  function textSync(e) {
    let t = e.sync ? "Darrera sincronització: " + data(e.sync, true) + "." : "Encara no s’ha sincronitzat.";
    if (e.pendents.length) t += " " + e.pendents.length + (e.pendents.length === 1 ? " test pendent" : " tests pendents") + " d’enviar.";
    return t;
  }

  function seccioPerfil() {
    const e = H.estat();
    let h = '<section class="qz-card st-perfil"><h2 class="qz-h">' +
      (e.perfil ? "Historial de " + esc(e.perfil.alias) : "El teu historial") + '</h2>';
    if (!e.configurat) {
      h += '<p class="qz-ajuda">Els resultats es desen només en aquest navegador: no es veuen des d’altres dispositius.</p>';
    } else if (!e.perfil) {
      h += '<p>Identifica’t per desar els resultats al teu historial i veure’ls des de qualsevol dispositiu (ordinador, mòbil…).</p>' +
        '<form class="st-entra" novalidate><div class="st-camps">' +
        '<label>Àlies<input class="form-control" name="alias" autocomplete="username" autocapitalize="none" spellcheck="false"></label>' +
        '<label>PIN<input class="form-control" name="pin" type="password" autocomplete="current-password"></label>' +
        '<button type="submit" class="btn btn-primary">Entra</button></div></form>' +
        '<p class="qz-ajuda">L’historial es desa en un full de càlcul de Google del propietari de la web, que el pot veure. ' +
        'Només s’hi desen l’àlies i els resultats dels tests. Sense identificar-te, els resultats es desen només en aquest navegador.</p>';
    } else {
      h += '<p class="st-sync">' + textSync(e) + '</p>' +
        '<div class="qz-accions"><button type="button" class="btn btn-sm btn-outline-primary" data-st="sincronitza">Sincronitza ara</button>' +
        '<button type="button" class="btn btn-sm btn-outline-secondary" data-st="surt">Surt d’aquest dispositiu</button></div>' +
        '<p class="qz-ajuda">L’historial es desa en un full de càlcul de Google del propietari de la web, que el pot veure.</p>';
    }
    if (missatge) h += '<div class="alert alert-' + missatge.tipus + ' st-missatge" role="status">' + esc(missatge.text) + '</div>';
    return h + '</section>';
  }

  function seccioResum(ag) {
    const darrers = tests.slice(-10).map(nota10);
    const mitjana = darrers.reduce(function (s, x) { return s + x; }, 0) / darrers.length;
    const vistes = Object.keys(ag.darrera).length;
    return '<section class="qz-card"><h2 class="qz-h">Resum</h2><div class="qz-tiles">' +
      tile(C.num(mitjana), "Nota mitjana dels " + (darrers.length === 1 ? "darrer test" : darrers.length + " darrers tests"), "qz-tile-hero") +
      tile(tests.length, tests.length === 1 ? "Test fet" : "Tests fets") +
      tile(ag.tot.n, "Preguntes respostes") +
      tile(pc(ag.tot.encerts, ag.tot.n), "Encerts", "qz-tile-encert") +
      tile(pc(vistes, BANC.preguntes.length), "Del banc vist (" + vistes + " de " + BANC.preguntes.length + ")") +
      '</div><p class="qz-ajuda">Nota sobre 10, amb la penalització de cada test. Els simulacres es passen a una escala sobre 10.</p></section>';
  }

  function seccioEvolucio() {
    const n = Math.min(tests.length, MAX_PUNTS);
    return '<section class="qz-card"><h2 class="qz-h">Evolució de la nota</h2>' +
      '<div class="st-grafic" data-grafic></div>' +
      '<p class="qz-ajuda">' + (tests.length > MAX_PUNTS ? "Darrers " + MAX_PUNTS + " tests. " : "") +
      'Cada punt és un test (' + n + '); passa-hi per sobre o toca’l per veure’n el detall. La línia discontínua marca el 5.</p></section>';
  }

  function seccioDesglossament(ag) {
    const ordreBloc = perOrdre(BANC.blocs.map(function (b) { return b.id; }));
    const ordreTema = perOrdre(BANC.temes.map(function (t) { return t.id; }));
    const pestanyes = [
      ["bloc", "Per bloc", taula("bloc", ag.grups.bloc, function (c) { return blocPer[c] ? c + " · " + blocPer[c].nom : c; }, ordreBloc)],
      ["tema", "Per tema", taula("tema", ag.grups.tema, function (c) { return temaPer[c] ? c + " · " + temaPer[c].titol : c; }, ordreTema)],
      ["dif", "Per dificultat", taula("dif", ag.grups.dif, function (c) { return NOM_DIF[c] || c; }, perOrdre(ORDRE_DIF))],
      ["tipus", "Per tipus", taula("tipus", ag.grups.tipus, function (c) { return NOM_TIPUS[c] || c; }, perOrdre(ORDRE_TIPUS))]
    ];
    return '<section class="qz-card"><h2 class="qz-h">On encertes i on falles</h2>' +
      '<div class="qz-llegenda"><span><i class="qz-mostra qz-seg-encert"></i>✓ Encerts</span>' +
      '<span><i class="qz-mostra qz-seg-error"></i>✗ Errors</span><span><i class="qz-mostra qz-seg-blanc"></i>– En blanc</span></div>' +
      '<div class="qz-pestanyes" role="tablist">' + pestanyes.map(function (p, k) {
        return '<button type="button" role="tab" class="btn btn-sm ' + (k === 0 ? "btn-primary" : "btn-outline-primary") +
          '" data-pestanya="' + p[0] + '" aria-selected="' + (k === 0) + '">' + p[1] + '</button>';
      }).join("") + '</div>' +
      pestanyes.map(function (p, k) {
        return '<div class="qz-panell" data-panell="' + p[0] + '" role="tabpanel"' + (k === 0 ? "" : " hidden") + '>' + p[2] + '</div>';
      }).join("") +
      '<p class="qz-ajuda">Totes les respostes de l’historial (una pregunta feta dues vegades compta dues vegades). ' +
      'Nota: sobre 10, amb −0,25 per error. Vistes: preguntes diferents que has fet, de les que té el banc.</p></section>';
  }

  function seccioRepas(ag) {
    const ids = Object.keys(ag.darrera).filter(function (id) { return ag.darrera[id] !== "+"; });
    let h = '<section class="qz-card"><h2 class="qz-h">Preguntes per repassar</h2>';
    if (!ids.length) {
      return h + '<p>Cap pregunta pendent: la darrera vegada que les vas fer, les vas encertar totes.</p></section>';
    }
    const gen = ids.filter(function (id) { return perId[id].part === "general"; }).length;
    h += '<p><strong>' + ids.length + '</strong> ' + (ids.length === 1 ? "pregunta que la darrera vegada vas fallar o deixar en blanc" :
      "preguntes que la darrera vegada vas fallar o deixar en blanc") + ' (' + gen + ' de la part general i ' + (ids.length - gen) + ' de l’específica).</p>' +
      '<div class="qz-fila"><span class="st-camp"><label class="qz-etiqueta" for="st-part">De</label><select id="st-part" class="form-select form-select-sm qz-select">' +
      '<option value="totes">tot el temari (' + ids.length + ')</option>' +
      (gen ? '<option value="general">la part general (' + gen + ')</option>' : '') +
      (ids.length - gen ? '<option value="especific">la part específica (' + (ids.length - gen) + ')</option>' : '') + '</select></span>' +
      '<span class="st-camp"><label class="qz-etiqueta" for="st-quantes">Quantes</label><select id="st-quantes" class="form-select form-select-sm qz-select">' +
      [10, 25, 50].filter(function (k) { return k < ids.length; }).map(function (k) { return '<option value="' + k + '">' + k + '</option>'; }).join("") +
      '<option value="0">totes</option></select></span></div>' +
      '<div class="qz-accions"><button type="button" class="btn btn-primary" data-st="repas">Fes un test de repàs</button></div>' +
      '<p class="qz-ajuda">Correcció pregunta a pregunta i −0,25 per error. Si l’encertes, la pregunta surt d’aquesta llista.</p></section>';
    return h;
  }

  function seccioHistorial() {
    const e = H.estat();
    const pendents = new Set(e.pendents);
    const llista = tests.slice().reverse();
    const mostra = totsHistorial ? llista : llista.slice(0, FILES_HISTORIAL);
    const files = mostra.map(function (t) {
      const resultat = t.punts_max ?
        C.num(t.punts) + " / " + t.punts_max + (t.apte === true ? " · APTE" : (t.apte === false ? " · NO APTE" : "")) :
        C.num(t.nota);
      return '<tr><td>' + data(t.data, true) + (pendents.has(t.id) ? ' <span class="st-pendent" title="Encara no s’ha enviat al full de càlcul">· pendent</span>' : '') +
        '</td><td>' + (NOM_MODE[t.mode] || t.mode) + '</td><td class="text-end">' + t.n + '</td><td class="text-end">' + t.encerts +
        '</td><td class="text-end">' + t.errors + '</td><td class="text-end">' + t.blancs + '</td><td class="text-end">' + resultat +
        '</td><td class="text-end">' + (t.durada_s !== null && t.durada_s !== undefined ? C.temps(t.durada_s) : "") + '</td></tr>';
    }).join("");
    return '<section class="qz-card"><h2 class="qz-h">Historial</h2>' +
      '<div class="table-responsive"><table class="table table-sm qz-taula st-historial"><thead><tr><th>Data</th><th>Tipus</th>' +
      '<th class="text-end">Preg.</th><th class="text-end">✓</th><th class="text-end">✗</th><th class="text-end">–</th>' +
      '<th class="text-end">Nota</th><th class="text-end">Temps</th></tr></thead><tbody>' + files + '</tbody></table></div>' +
      (llista.length > FILES_HISTORIAL && !totsHistorial ? '<button type="button" class="btn btn-sm btn-outline-primary" data-st="tots">Mostra’ls tots (' + llista.length + ')</button>' : '') +
      '<p class="qz-ajuda">Nota sobre 10; als simulacres, punts sobre el total de l’exercici.</p></section>';
  }

  // ---- Gràfic d'evolució (SVG) ---------------------------------------------------------
  function dibuixaGrafic() {
    const cont = $("[data-grafic]");
    if (!cont) return;
    const ts = tests.slice(-MAX_PUNTS);
    const W = Math.max(260, Math.round(cont.clientWidth)), Ht = 220;
    const m = { l: 30, r: 12, t: 14, b: 26 };
    const vals = ts.map(nota10);
    const ymin = Math.min(0, Math.floor(Math.min.apply(null, vals))), ymax = 10;
    const pas = ts.length > 1 ? (W - m.l - m.r) / (ts.length - 1) : 0;
    const x = function (i) { return ts.length > 1 ? m.l + i * pas : (m.l + W - m.r) / 2; };
    const y = function (v) { return m.t + (ymax - v) * (Ht - m.t - m.b) / (ymax - ymin); };
    const marques = [0, 5, 10].concat(ymin < 0 ? [ymin] : []);
    let s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" width="' + W + '" height="' + Ht + '" role="img" aria-label="Evolució de la nota: ' +
      ts.length + ' tests; el darrer, ' + C.num(vals[vals.length - 1]) + ' sobre 10">';
    marques.forEach(function (v) {
      s += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (v === 5 ? "#b8b8b8" : "#e6e6e6") + '"' +
        (v === 5 ? ' stroke-dasharray="4 4"' : '') + ' stroke-width="1"/>' +
        '<text x="' + (m.l - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="st-eix">' + v + '</text>';
    });
    const etiquetes = ts.length > 2 ? [0, Math.floor((ts.length - 1) / 2), ts.length - 1] : ts.map(function (t, i) { return i; });
    etiquetes.forEach(function (i, k) {
      const anc = ts.length === 1 ? "middle" : (k === 0 ? "start" : (i === ts.length - 1 ? "end" : "middle"));
      s += '<text x="' + x(i) + '" y="' + (Ht - 6) + '" text-anchor="' + anc + '" class="st-eix">' + data(ts[i].data).slice(0, 5) + '</text>';
    });
    if (ts.length > 1) {
      s += '<polyline fill="none" stroke="' + BORDEUS + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="' +
        vals.map(function (v, i) { return x(i).toFixed(1) + "," + y(v).toFixed(1); }).join(" ") + '"/>';
    }
    s += '<line class="st-guia" x1="0" x2="0" y1="' + m.t + '" y2="' + (Ht - m.b) + '" stroke="#5c5c5c" stroke-width="1" visibility="hidden"/>';
    vals.forEach(function (v, i) {
      s += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="4" fill="' + BORDEUS + '" stroke="#fff" stroke-width="2" data-i="' + i + '"/>';
    });
    s += '<rect class="st-capa" x="0" y="0" width="' + W + '" height="' + Ht + '" fill="transparent"/></svg>' +
      '<div class="st-tooltip" hidden></div>';
    cont.innerHTML = s;

    const svg = cont.querySelector("svg"), capa = cont.querySelector(".st-capa");
    const guia = cont.querySelector(".st-guia"), tip = cont.querySelector(".st-tooltip");
    function mostra(ev) {
      const r = svg.getBoundingClientRect();
      const px = (ev.clientX - r.left) * W / r.width;
      const i = ts.length > 1 ? Math.max(0, Math.min(ts.length - 1, Math.round((px - m.l) / pas))) : 0;
      const t = ts[i];
      guia.setAttribute("x1", x(i)); guia.setAttribute("x2", x(i)); guia.setAttribute("visibility", "visible");
      cont.querySelectorAll("circle").forEach(function (c) { c.setAttribute("r", Number(c.dataset.i) === i ? 6 : 4); });
      tip.innerHTML = '<strong>' + data(t.data, true) + '</strong><br>' + (NOM_MODE[t.mode] || t.mode) + ' · ' + t.n + ' preguntes<br>' +
        (t.punts_max ? C.num(t.punts) + ' punts de ' + t.punts_max + (t.apte === true ? ' · APTE' : (t.apte === false ? ' · NO APTE' : '')) :
          'Nota: ' + C.num(t.nota)) + ' · ✓ ' + t.encerts + ' ✗ ' + t.errors + ' – ' + t.blancs;
      tip.hidden = false;
      const esq = x(i) * r.width / W, amp = tip.offsetWidth;
      tip.style.left = Math.max(amp / 2, Math.min(r.width - amp / 2, esq)) + "px";
      tip.style.top = (y(vals[i]) * r.height / Ht) + "px";
    }
    function amaga() {
      tip.hidden = true; guia.setAttribute("visibility", "hidden");
      cont.querySelectorAll("circle").forEach(function (c) { c.setAttribute("r", 4); });
    }
    capa.addEventListener("pointermove", mostra);
    capa.addEventListener("pointerdown", mostra);
    capa.addEventListener("pointerleave", amaga);
  }

  // ---- Pàgina ---------------------------------------------------------------------------
  function render() {
    tests = H.tests();
    let h = seccioPerfil();
    if (!tests.length) {
      h += '<section class="qz-card"><h2 class="qz-h">Encara no hi ha cap test</h2>' +
        '<p>Quan acabis un <a href="test.html">test</a> o un <a href="simulacre.html">simulacre</a>, el resultat apareixerà aquí.</p></section>';
    } else {
      const ag = agrega(tests);
      h += seccioResum(ag) + seccioEvolucio() + seccioRepas(ag) + seccioDesglossament(ag) + seccioHistorial();
    }
    root.innerHTML = h;
    lliga();
    dibuixaGrafic();
  }

  function avisa(text, tipus) { missatge = text ? { text: text, tipus: tipus || "info" } : null; }

  function lliga() {
    const form = $(".st-entra");
    if (form) {
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        const boto = form.querySelector("button");
        boto.disabled = true; boto.textContent = "Comprovant…";
        H.entra(form.alias.value, form.pin.value).then(function (res) {
          if (!res.ok) { avisa(res.error, "warning"); render(); return; }
          avisa(null);
          const pregunta = "Hi ha " + res.locals + (res.locals === 1 ? " test fet" : " tests fets") +
            " en aquest dispositiu sense identificar-te. Els vols afegir al teu historial?";
          if (res.locals && window.confirm(pregunta)) {
            render();
            H.adoptaLocals().then(function (r) { if (!r.ok) avisa(r.error, "warning"); render(); });
          } else {
            render();
          }
        });
      });
    }
    root.querySelectorAll("[data-st]").forEach(function (b) {
      b.addEventListener("click", function () {
        const a = b.dataset.st;
        if (a === "sincronitza") {
          b.disabled = true; b.textContent = "Sincronitzant…";
          H.sincronitza().then(function (r) { avisa(r.ok ? null : r.error, "warning"); render(); });
        } else if (a === "surt") {
          const p = H.estat().pendents.length;
          if (p && !window.confirm("Hi ha " + p + (p === 1 ? " test que encara no s’ha enviat i es perdrà" : " tests que encara no s’han enviat i es perdran") +
            ". Vols sortir igualment?")) return;
          H.surt(); avisa(null); render();
        } else if (a === "tots") {
          totsHistorial = true; render();
        } else if (a === "repas") {
          const ag = agrega(tests);
          const part = $("#st-part").value, quantes = Number($("#st-quantes").value);
          const qs = Object.keys(ag.darrera).filter(function (id) {
            return ag.darrera[id] !== "+" && (part === "totes" || perId[id].part === part);
          }).map(function (id) { return perId[id]; });
          const tria = C.mostreja(qs, quantes ? Math.min(quantes, qs.length) : qs.length, "tema");
          try { sessionStorage.setItem("web-tests-907:repas", JSON.stringify(tria.map(function (q) { return q.id; }))); } catch (e) { /* res */ }
          window.location.href = "test.html";
        }
      });
    });
    root.querySelectorAll("[data-pestanya]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("[data-pestanya]").forEach(function (x) {
          const act = x === b;
          x.classList.toggle("btn-primary", act); x.classList.toggle("btn-outline-primary", !act);
          x.setAttribute("aria-selected", String(act));
        });
        $$("[data-panell]").forEach(function (p) { p.hidden = p.dataset.panell !== b.dataset.pestanya; });
      });
    });
  }

  let amplada = window.innerWidth, espera = null;
  window.addEventListener("resize", function () {
    if (window.innerWidth === amplada) return;
    amplada = window.innerWidth;
    clearTimeout(espera);
    espera = setTimeout(dibuixaGrafic, 150);
  });

  render();
  // en obrir la pàgina, porta l'historial actualitzat del full de càlcul
  if (H.estat().perfil) {
    H.sincronitza().then(function (r) {
      if (!r.ok && r.motiu !== "sense-compte") avisa(r.error, "warning");
      render();
    });
  }
})();
