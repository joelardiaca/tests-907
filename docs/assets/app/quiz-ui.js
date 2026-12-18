/* Interfície dels tests. Fa servir window.BANC (dades/banc.js) i window.QuizCore.
 * Una mateixa aplicació per a dues pàgines, segons data-mode del contenidor:
 *   data-mode="test"       test a mida
 *   data-mode="simulacre"  simulacre amb el format oficial
 * El test en curs es desa a sessionStorage, perquè no es perdi si es recarrega la pàgina
 * (s'esborra en tancar la pestanya). Els tests acabats van a l'historial (assets/app/historial.js).
 */
(function () {
  "use strict";

  const root = document.getElementById("quiz-app");
  if (!root) return;
  const C = window.QuizCore;
  const BANC = window.BANC;
  if (!BANC || !C) {
    root.innerHTML = '<div class="alert alert-danger">No s\'ha pogut carregar el banc de preguntes ' +
      '(<code>dades/banc.js</code>). Executeu <code>Rscript scripts/construir_banc.R</code> i torneu a renderitzar.</div>';
    return;
  }

  const MODE = root.dataset.mode === "simulacre" ? "simulacre" : "test";
  const CLAU = "web-tests-907:" + MODE;
  const PEN_DEFECTE = 0.25;
  const MINUTS_PER_PREGUNTA = 2.55; // ritme de l'examen: 255 min / 100 preguntes

  const perId = {};
  BANC.preguntes.forEach(function (q) { perId[q.id] = q; });
  const temaPer = {};
  BANC.temes.forEach(function (t) { temaPer[t.id] = t; });
  const blocPer = {};
  BANC.blocs.forEach(function (b) { blocPer[b.id] = b; });

  const NOM_DIF = { baixa: "Baixa", mitjana: "Mitjana", alta: "Alta" };
  const NOM_TIPUS = { teorica: "Teòrica", practica: "Pràctica" };
  const NOM_FONT = { apunts: "Apunts", test2024: "Tests de 2024", nova: "Noves" };
  const ICONA = { encert: "✓", error: "✗", blanc: "–" };

  let state = null;       // test en curs o acabat
  let ultimaCfg = null;   // última configuració usada
  let rellotge = null;
  let minutsTocats = false; // l'usuari ha escrit els minuts a mà

  // ---- Utilitats -------------------------------------------------------------
  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function $(sel, el) { return (el || root).querySelector(sel); }
  function $$(sel, el) { return Array.from((el || root).querySelectorAll(sel)); }
  function lletra(k) { return "ABCD"[k]; }
  function nomTema(id) { const t = temaPer[id]; return t ? id + " · " + t.titol : id; }
  function nomBloc(id) { const b = blocPer[id]; return b ? id + " · " + b.nom : id; }
  function matematiques(el) {
    if (typeof window.renderMathInElement !== "function") return;
    window.renderMathInElement(el, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false },
        { left: "$", right: "$", display: false }
      ],
      throwOnError: false
    });
    // fórmules en bloc massa amples per a la pantalla (mòbil): assets/app/formules.js
    if (window.QuizFormules) window.QuizFormules.ajusta(el);
  }
  function desa() {
    try {
      sessionStorage.setItem(CLAU, JSON.stringify(state));
      if (ultimaCfg) sessionStorage.setItem(CLAU + ":cfg", JSON.stringify(ultimaCfg));
    } catch (e) { /* sense emmagatzematge: no passa res */ }
  }
  function esborraDesat() {
    try { sessionStorage.removeItem(CLAU); } catch (e) { /* res */ }
  }
  function puja() { root.scrollIntoView({ behavior: "smooth", block: "start" }); }
  function atura() { if (rellotge) { clearInterval(rellotge); rellotge = null; } }

  // ===========================================================================
  // CONFIGURACIÓ: TEST A MIDA
  // ===========================================================================
  function cfgPerDefecte() {
    return {
      abast: "tot",
      temes: BANC.temes.map(function (t) { return t.id; }),
      tipus: ["teorica", "practica"],
      dificultats: ["baixa", "mitjana", "alta"],
      fonts: ["apunts", "test2024", "nova"],
      n: 10, immediata: true, pen: PEN_DEFECTE, barreja: true,
      ambTemps: false, minuts: Math.ceil(10 * MINUTS_PER_PREGUNTA), minutsTocats: false
    };
  }

  function renderConfigTest() {
    atura();
    const cfg = ultimaCfg || cfgPerDefecte();
    minutsTocats = !!cfg.minutsTocats;
    const blocsHtml = BANC.blocs.map(function (b) {
      const temes = b.temes.map(function (tid) {
        const t = temaPer[tid];
        return '<label class="qz-tema" title="' + esc(t.oficial) + '">' +
          '<input type="checkbox" class="form-check-input" data-tema="' + tid + '"' +
          (cfg.temes.indexOf(tid) >= 0 ? " checked" : "") + '> ' +
          '<span><span class="qz-num">' + t.numero + '.</span> ' + esc(t.titol) + '</span>' +
          '<span class="qz-n" data-n-tema="' + tid + '"></span></label>';
      }).join("");
      return '<div class="qz-bloc" data-bloc-part="' + b.part + '">' +
        '<div class="qz-bloc-cap">' +
        '<label><input type="checkbox" class="form-check-input" data-bloc="' + b.id + '"> ' +
        '<strong>' + b.id + '</strong> ' + esc(b.nom) + '</label>' +
        '<span class="qz-n" data-n-bloc="' + b.id + '"></span>' +
        '<button type="button" class="btn btn-sm btn-link qz-desplega" aria-expanded="false" data-desplega="' + b.id + '">Temes ▾</button>' +
        '</div><div class="qz-temes" data-temes-de="' + b.id + '" hidden>' + temes + '</div></div>';
    }).join("");

    const chk = function (grup, val, etiqueta, actius) {
      return '<label class="form-check form-check-inline"><input class="form-check-input" type="checkbox" data-' +
        grup + '="' + val + '"' + (actius.indexOf(val) >= 0 ? " checked" : "") + '> ' +
        '<span class="form-check-label">' + etiqueta + ' <span class="qz-n" data-n-' + grup + '="' + val + '"></span></span></label>';
    };

    root.innerHTML =
      bannerReprendre() +
      '<form class="qz-config" novalidate>' +
      '<section class="qz-card"><h2 class="qz-h">1. Què vols repassar?</h2>' +
      '<div class="qz-abast" role="radiogroup" aria-label="Abast">' +
      ["tot", "general", "especific"].map(function (a) {
        const et = { tot: "Tot el temari", general: "Part general", especific: "Part específica" }[a];
        return '<input type="radio" class="btn-check" name="abast" id="abast-' + a + '" value="' + a + '"' +
          (cfg.abast === a ? " checked" : "") + '><label class="btn btn-outline-primary" for="abast-' + a + '">' + et + '</label>';
      }).join("") + '</div>' +
      '<p class="qz-ajuda">Marca blocs sencers o obre’ls per triar temes concrets.</p>' +
      '<div class="qz-blocs">' + blocsHtml + '</div>' +
      '<div class="qz-fila"><button type="button" class="btn btn-sm btn-outline-secondary" data-accio="tots">Marca-ho tot</button> ' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-accio="cap">Desmarca-ho tot</button></div>' +
      '</section>' +

      '<section class="qz-card"><h2 class="qz-h">2. Tipus i dificultat</h2>' +
      '<div class="qz-fila" data-fila-tipus><span class="qz-etiqueta">Tipus (part específica):</span>' +
      chk("tipus", "teorica", "Teòriques", cfg.tipus) + chk("tipus", "practica", "Pràctiques", cfg.tipus) + '</div>' +
      '<div class="qz-fila"><span class="qz-etiqueta">Dificultat:</span>' +
      chk("dif", "baixa", "Baixa", cfg.dificultats) + chk("dif", "mitjana", "Mitjana", cfg.dificultats) +
      chk("dif", "alta", "Alta", cfg.dificultats) + '</div>' +
      '</section>' +

      '<section class="qz-card"><h2 class="qz-h">3. Format</h2>' +
      '<div class="qz-fila"><span class="qz-etiqueta">Nombre de preguntes:</span>' +
      [10, 25, 50, 100].map(function (n) {
        return '<button type="button" class="btn btn-sm btn-outline-primary qz-xip" data-n="' + n + '">' + n + '</button>';
      }).join(" ") +
      ' <button type="button" class="btn btn-sm btn-outline-primary qz-xip" data-n="totes">Totes</button>' +
      ' <input type="number" class="form-control form-control-sm qz-num-input" min="1" step="1" value="' + cfg.n + '" aria-label="Nombre de preguntes" data-camp="n"></div>' +
      '<div class="qz-fila"><span class="qz-etiqueta">Correcció:</span>' +
      '<label class="form-check form-check-inline"><input class="form-check-input" type="radio" name="correccio" value="immediata"' + (cfg.immediata ? " checked" : "") + '> <span class="form-check-label">Immediata, pregunta a pregunta</span></label>' +
      '<label class="form-check form-check-inline"><input class="form-check-input" type="radio" name="correccio" value="final"' + (!cfg.immediata ? " checked" : "") + '> <span class="form-check-label">Al final, com a l’examen</span></label></div>' +
      '<div class="qz-fila"><label class="qz-etiqueta" for="qz-pen">Penalització per error:</label>' +
      '<select id="qz-pen" class="form-select form-select-sm qz-select" data-camp="pen">' +
      [[0.25, "−0,25 (la de l’examen)"], [1 / 3, "−1/3"], [0, "Sense penalització"]].map(function (o) {
        return '<option value="' + o[0] + '"' + (Math.abs(cfg.pen - o[0]) < 1e-9 ? " selected" : "") + '>' + o[1] + '</option>';
      }).join("") + '</select></div>' +
      '<details class="qz-avancat"><summary>Opcions avançades</summary>' +
      '<div class="qz-fila"><label class="form-check"><input class="form-check-input" type="checkbox" data-camp="barreja"' + (cfg.barreja ? " checked" : "") + '> <span class="form-check-label">Barreja l’ordre de les opcions</span></label></div>' +
      '<div class="qz-fila"><label class="form-check form-check-inline"><input class="form-check-input" type="checkbox" data-camp="ambTemps"' + (cfg.ambTemps ? " checked" : "") + '> <span class="form-check-label">Amb temps límit:</span></label>' +
      '<input type="number" class="form-control form-control-sm qz-num-input" min="1" step="1" value="' + cfg.minuts + '" data-camp="minuts" aria-label="Minuts"> minuts ' +
      '<span class="qz-ajuda">(per defecte, el ritme de l’examen: 2,55 min per pregunta)</span></div>' +
      '<div class="qz-fila"><span class="qz-etiqueta">Origen de les preguntes:</span>' +
      chk("font", "apunts", "Apunts", cfg.fonts) + chk("font", "test2024", "Tests de 2024", cfg.fonts) + chk("font", "nova", "Noves", cfg.fonts) + '</div>' +
      '</details></section>' +

      '<div class="qz-peu"><div class="qz-disponibles" aria-live="polite"></div>' +
      '<button type="submit" class="btn btn-primary btn-lg" data-accio="comenca">Comença el test</button></div>' +
      '</form>';

    lligaReprendre();
    const form = $(".qz-config");
    aplicaAbast(cfg.abast, false);
    actualitzaConfig();

    form.addEventListener("change", function (ev) {
      const t = ev.target;
      if (t.name === "abast") { aplicaAbast(t.value, true); }
      if (t.dataset.bloc) {
        $$('[data-temes-de="' + t.dataset.bloc + '"] input[data-tema]').forEach(function (c) { c.checked = t.checked; });
      }
      if (t.dataset.camp === "minuts") minutsTocats = true;
      actualitzaConfig();
    });
    form.addEventListener("input", function (ev) {
      if (ev.target.dataset.camp === "n" || ev.target.dataset.camp === "minuts") {
        if (ev.target.dataset.camp === "minuts") minutsTocats = true;
        actualitzaConfig();
      }
    });
    form.addEventListener("click", function (ev) {
      const b = ev.target.closest("button");
      if (!b) return;
      if (b.dataset.desplega) {
        const cont = $('[data-temes-de="' + b.dataset.desplega + '"]');
        const obert = cont.hidden;
        cont.hidden = !obert;
        b.setAttribute("aria-expanded", String(obert));
        b.textContent = obert ? "Temes ▴" : "Temes ▾";
      } else if (b.dataset.accio === "tots" || b.dataset.accio === "cap") {
        $$(".qz-bloc:not([hidden]) input[data-tema]").forEach(function (c) { c.checked = b.dataset.accio === "tots"; });
        actualitzaConfig();
      } else if (b.dataset.n) {
        const inp = $('[data-camp="n"]');
        inp.value = b.dataset.n === "totes" ? String(Math.max(1, disponiblesActuals().length)) : b.dataset.n;
        actualitzaConfig();
      }
    });
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      const cfgNova = llegeixConfig();
      const pool = C.filtra(BANC.preguntes, cfgNova);
      if (!pool.length) return;
      ultimaCfg = cfgNova;
      comencaTest(cfgNova);
    });
  }


  function aplicaAbast(abast, remarca) {
    $$(".qz-bloc").forEach(function (b) {
      const visible = abast === "tot" || b.dataset.blocPart === abast;
      b.hidden = !visible;
      if (remarca) $$("input[data-tema]", b).forEach(function (c) { c.checked = visible; });
    });
    const filaTipus = $("[data-fila-tipus]");
    if (filaTipus) filaTipus.hidden = abast === "general";
  }

  function llegeixConfig() {
    const abast = ($('input[name="abast"]:checked') || {}).value || "tot";
    const temes = $$(".qz-bloc:not([hidden]) input[data-tema]:checked").map(function (c) { return c.dataset.tema; });
    const tipus = $$("input[data-tipus]:checked").map(function (c) { return c.dataset.tipus; });
    const dificultats = $$("input[data-dif]:checked").map(function (c) { return c.dataset.dif; });
    const fonts = $$("input[data-font]:checked").map(function (c) { return c.dataset.font; });
    const n = Math.max(1, Math.floor(Number($('[data-camp="n"]').value) || 10));
    const minuts = Math.max(1, Math.floor(Number($('[data-camp="minuts"]').value) || 1));
    return {
      abast: abast, temes: temes, tipus: tipus, dificultats: dificultats, fonts: fonts, n: n,
      immediata: ($('input[name="correccio"]:checked') || {}).value !== "final",
      pen: Number($('[data-camp="pen"]').value),
      barreja: $('[data-camp="barreja"]').checked,
      ambTemps: $('[data-camp="ambTemps"]').checked,
      minuts: minuts,
      minutsTocats: minutsTocats
    };
  }

  function disponiblesActuals() { return C.filtra(BANC.preguntes, llegeixConfig()); }

  function actualitzaConfig() {
    const cfg = llegeixConfig();
    // recomptes per tema (amb els filtres de tipus, dificultat i origen)
    const base = C.filtra(BANC.preguntes, Object.assign({}, cfg, { temes: BANC.temes.map(function (t) { return t.id; }) }));
    const perTema = {};
    base.forEach(function (q) { perTema[q.tema] = (perTema[q.tema] || 0) + 1; });
    $$("[data-n-tema]").forEach(function (s) { s.textContent = perTema[s.dataset.nTema] || 0; });
    BANC.blocs.forEach(function (b) {
      const caixes = $$('[data-temes-de="' + b.id + '"] input[data-tema]');
      const marcats = caixes.filter(function (c) { return c.checked; }).length;
      const cb = $('input[data-bloc="' + b.id + '"]');
      cb.checked = marcats === caixes.length;
      cb.indeterminate = marcats > 0 && marcats < caixes.length;
      const n = b.temes.reduce(function (s, t) { return s + (perTema[t] || 0); }, 0);
      $('[data-n-bloc="' + b.id + '"]').textContent = n + " preg.";
    });
    // recomptes per tipus, dificultat i origen dins dels temes triats
    const triats = BANC.preguntes.filter(function (q) { return cfg.temes.indexOf(q.tema) >= 0; });
    const compta = function (camp, val) { return triats.filter(function (q) { return q[camp] === val; }).length; };
    $$("[data-n-tipus]").forEach(function (s) { s.textContent = "(" + compta("tipus", s.dataset.nTipus) + ")"; });
    $$("[data-n-dif]").forEach(function (s) { s.textContent = "(" + compta("dificultat", s.dataset.nDif) + ")"; });
    $$("[data-n-font]").forEach(function (s) { s.textContent = "(" + compta("font", s.dataset.nFont) + ")"; });
    $$("[data-n]").forEach(function (b) {
      b.classList.toggle("active", b.dataset.n === String(cfg.n));
    });

    const pool = C.filtra(BANC.preguntes, cfg);
    const n = Math.min(cfg.n, pool.length);
    if (!cfg.minutsTocats) {
      const m = Math.max(1, Math.ceil(n * MINUTS_PER_PREGUNTA));
      $('[data-camp="minuts"]').value = m;
    }
    const disp = $(".qz-disponibles");
    if (!pool.length) {
      disp.innerHTML = '<strong>Cap pregunta</strong> amb aquests filtres. Marca algun tema o relaxa els filtres.';
    } else {
      disp.innerHTML = '<strong>' + pool.length + '</strong> preguntes disponibles · el test en tindrà <strong>' + n + '</strong>' +
        (cfg.n > pool.length ? ' (no n’hi ha ' + cfg.n + ')' : '');
    }
    $('[data-accio="comenca"]').disabled = !pool.length;
  }

  function comencaTest(cfg) {
    const pool = C.filtra(BANC.preguntes, cfg);
    const tria = C.mostreja(pool, Math.min(cfg.n, pool.length), "tema");
    iniciaRunner({
      mode: "test", cfg: cfg,
      items: C.preparaItems(tria, cfg.barreja),
      immediata: cfg.immediata, pen: cfg.pen,
      minuts: cfg.ambTemps ? cfg.minuts : null,
      parts: null
    });
  }

  // ===========================================================================
  // CONFIGURACIÓ: SIMULACRE
  // ===========================================================================
  function renderConfigSimulacre() {
    atura();
    const cfg = ultimaCfg || { mida: "complet", ambTemps: true };
    const parts = C.PARTS_SIMULACRE.map(function (p) {
      const disponibles = BANC.preguntes.filter(function (q) {
        return q.part === p.part && (!p.tipus || q.tipus === p.tipus);
      }).length;
      return '<tr><td>' + esc(p.nom) + '</td><td class="text-end">' + p.n + '</td><td class="text-end">' +
        Math.round(p.n * 0.4) + '</td><td class="text-end">' + p.P + '</td><td class="text-end">' + p.minim +
        '</td><td class="text-end">' + disponibles + '</td></tr>';
    }).join("");
    root.innerHTML =
      bannerReprendre() +
      '<form class="qz-config" novalidate>' +
      '<section class="qz-card"><h2 class="qz-h">Format de l’exercici</h2>' +
      '<div class="table-responsive"><table class="table table-sm qz-taula"><thead><tr><th>Part</th><th class="text-end">Complet</th>' +
      '<th class="text-end">Reduït</th><th class="text-end">Punts</th><th class="text-end">Mínim</th><th class="text-end">Al banc</th></tr></thead>' +
      '<tbody>' + parts + '</tbody></table></div>' +
      '<p class="qz-ajuda">Cada part es qualifica per separat amb Q = (A − E/4) · P / N. Per ser apte cal arribar al mínim de cada part i a 30 punts sobre 60 en total. ' +
      'Les preguntes es reparteixen entre els blocs en proporció al nombre de temes de cada bloc.</p>' +
      '</section>' +
      '<section class="qz-card"><h2 class="qz-h">Opcions</h2>' +
      Object.keys(C.MIDES_SIMULACRE).map(function (m) {
        return '<div class="form-check"><input class="form-check-input" type="radio" name="mida" id="mida-' + m + '" value="' + m + '"' +
          (cfg.mida === m ? " checked" : "") + '><label class="form-check-label" for="mida-' + m + '">' + C.MIDES_SIMULACRE[m].etiqueta + '</label></div>';
      }).join("") +
      '<div class="form-check mt-2"><input class="form-check-input" type="checkbox" id="sim-temps"' + (cfg.ambTemps ? " checked" : "") +
      '><label class="form-check-label" for="sim-temps">Amb temps límit</label></div>' +
      '<p class="qz-ajuda">La correcció es fa al final, com a l’examen. Pots deixar preguntes en blanc i marcar-ne per revisar.</p>' +
      '<div class="qz-error" role="alert"></div>' +
      '</section>' +
      '<div class="qz-peu"><div></div><button type="submit" class="btn btn-primary btn-lg">Comença el simulacre</button></div>' +
      '</form>';
    lligaReprendre();
    $(".qz-config").addEventListener("submit", function (ev) {
      ev.preventDefault();
      const mida = ($('input[name="mida"]:checked') || {}).value || "complet";
      const ambTemps = $("#sim-temps").checked;
      ultimaCfg = { mida: mida, ambTemps: ambTemps };
      try {
        comencaSimulacre(ultimaCfg);
      } catch (e) {
        $(".qz-error").innerHTML = '<div class="alert alert-warning">' + esc(e.message) + '</div>';
      }
    });
  }

  function comencaSimulacre(cfg) {
    const blocs = C.muntaSimulacre(BANC, cfg.mida);
    let items = [];
    const parts = blocs.map(function (b) {
      const its = C.preparaItems(b.preguntes, true);
      its.forEach(function (it) { it.part = b.part.id; });
      items = items.concat(its);
      return { id: b.part.id, nom: b.part.nom, n: b.part.n, P: b.part.P, minim: b.part.minim };
    });
    iniciaRunner({
      mode: "simulacre", cfg: cfg, items: items, immediata: false, pen: PEN_DEFECTE,
      minuts: cfg.ambTemps ? C.MIDES_SIMULACRE[cfg.mida].minuts : null, parts: parts
    });
  }

  // ---- Test desat a la sessió --------------------------------------------------
  function bannerReprendre() {
    return '<div class="qz-reprendre" hidden></div>';
  }
  function lligaReprendre() {
    let desat = null;
    try { desat = JSON.parse(sessionStorage.getItem(CLAU)); } catch (e) { desat = null; }
    const cont = $(".qz-reprendre");
    if (!cont || !desat || !desat.items || !desat.items.length) return;
    const valid = desat.items.every(function (it) { return perId[it.id]; });
    if (!valid) { esborraDesat(); return; }
    const respostes = desat.items.filter(function (it) { return it.resposta !== null; }).length;
    cont.hidden = false;
    cont.innerHTML = '<div class="alert alert-info d-flex flex-wrap align-items-center gap-2">' +
      '<span>' + (desat.acabat ? 'Tens els resultats de l’últim test d’aquesta pestanya.' :
        'Tens un test a mitges: ' + respostes + ' respostes de ' + desat.items.length + ' preguntes.') + '</span>' +
      '<button type="button" class="btn btn-sm btn-primary" data-reprendre="si">' + (desat.acabat ? 'Mostra’ls' : 'Continua’l') + '</button>' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-reprendre="no">Descarta’l</button></div>';
    cont.addEventListener("click", function (ev) {
      const b = ev.target.closest("[data-reprendre]");
      if (!b) return;
      if (b.dataset.reprendre === "si") {
        state = desat;
        if (state.acabat) renderResultats(); else { iniciaRellotge(); renderPregunta(); }
      } else {
        esborraDesat();
        cont.hidden = true;
      }
    });
  }

  // ===========================================================================
  // EXECUCIÓ DEL TEST
  // ===========================================================================
  function iniciaRunner(opts) {
    state = {
      mode: opts.mode, cfg: opts.cfg, items: opts.items, i: 0,
      immediata: opts.immediata, pen: opts.pen, parts: opts.parts,
      tipus: opts.tipus || null, // "repas": preguntes fallades d'abans
      inici: Date.now(), limit: opts.minuts ? Date.now() + opts.minuts * 60000 : null,
      fi: null, acabat: false
    };
    desa();
    iniciaRellotge();
    renderPregunta();
    puja();
  }

  function iniciaRellotge() {
    atura();
    rellotge = setInterval(function () {
      if (!state || state.acabat) { atura(); return; }
      const el = $(".qz-temps");
      if (state.limit) {
        const resta = (state.limit - Date.now()) / 1000;
        if (el) {
          el.textContent = "⏱ " + C.temps(resta);
          el.classList.toggle("qz-temps-poc", resta < 300);
        }
        if (resta <= 0) {
          finalitza(true);
        }
      } else if (el) {
        el.textContent = "⏱ " + C.temps((Date.now() - state.inici) / 1000);
      }
    }, 1000);
  }

  function partDe(item) {
    if (!state.parts || !item.part) return null;
    return state.parts.find(function (p) { return p.id === item.part; });
  }

  function renderPregunta() {
    const it = state.items[state.i];
    const q = perId[it.id];
    const N = state.items.length;
    const respostes = state.items.filter(function (x) { return x.resposta !== null || x.bloquejada; }).length;
    const mostraCorreccio = state.immediata && it.bloquejada;
    const part = partDe(it);
    const t = temaPer[q.tema];

    const opcions = it.ordre.map(function (orig, k) {
      let cls = "qz-opcio";
      if (it.resposta === orig) cls += " qz-triada";
      let marca = "";
      if (mostraCorreccio) {
        if (orig === q.correcta) { cls += " qz-bona"; marca = '<span class="qz-marca" aria-label="correcta">✓</span>'; }
        else if (it.resposta === orig) { cls += " qz-dolenta"; marca = '<span class="qz-marca" aria-label="incorrecta">✗</span>'; }
      }
      return '<label class="' + cls + '">' +
        '<input type="radio" name="opcio" value="' + orig + '"' + (it.resposta === orig ? " checked" : "") +
        (mostraCorreccio ? " disabled" : "") + '>' +
        '<span class="qz-lletra">' + lletra(k) + '</span><span class="qz-text">' + q.opcions[orig] + '</span>' + marca + '</label>';
    }).join("");

    let feedback = "";
    if (mostraCorreccio) {
      const e = C.estat(it, q);
      const kCorr = it.ordre.indexOf(q.correcta);
      const cap = { encert: "Correcte!", error: "Incorrecte.", blanc: "En blanc." }[e];
      feedback = '<div class="qz-feedback qz-fb-' + e + '"><p class="qz-fb-cap"><span aria-hidden="true">' + ICONA[e] + '</span> ' + cap +
        (e !== "encert" ? ' La resposta correcta és la <strong>' + lletra(kCorr) + '</strong>.' : '') + '</p>' +
        '<div class="qz-explicacio">' + q.explicacio + '</div>' +
        (q.referencia ? '<p class="qz-ref">Referència: ' + esc(q.referencia) + '</p>' : '') + '</div>';
    }

    const darrera = state.i === N - 1;
    let botons = '<button type="button" class="btn btn-outline-secondary" data-accio="anterior"' + (state.i === 0 ? " disabled" : "") + '>← Anterior</button>';
    if (state.immediata) {
      if (!it.bloquejada) {
        botons += '<button type="button" class="btn btn-outline-secondary" data-accio="blanc">Deixa-la en blanc</button>' +
          '<button type="button" class="btn btn-primary" data-accio="comprova"' + (it.resposta === null ? " disabled" : "") + '>Comprova</button>';
      } else {
        botons += darrera ? '<button type="button" class="btn btn-primary" data-accio="finalitza">Veure els resultats</button>' :
          '<button type="button" class="btn btn-primary" data-accio="seguent">Següent →</button>';
      }
    } else {
      botons += '<button type="button" class="btn btn-outline-secondary" data-accio="marca" aria-pressed="' + it.marcada + '">' +
        (it.marcada ? "★ Marcada" : "☆ Marca per revisar") + '</button>' +
        '<button type="button" class="btn btn-outline-secondary" data-accio="esborra"' + (it.resposta === null ? " disabled" : "") + '>Esborra la resposta</button>' +
        (darrera ? '' : '<button type="button" class="btn btn-primary" data-accio="seguent">Següent →</button>');
    }
    botons += '<button type="button" class="btn ' + (darrera && !state.immediata ? "btn-primary" : "btn-outline-primary") +
      ' ms-auto" data-accio="finalitza">Finalitza</button>';

    root.innerHTML =
      '<div class="qz-quiz">' +
      '<div class="qz-capcalera"><span>' + (part ? '<strong>' + esc(part.nom) + '</strong> · ' : '') +
      'Pregunta <strong>' + (state.i + 1) + '</strong> de ' + N + '</span>' +
      '<span class="qz-temps" aria-live="off"></span></div>' +
      '<div class="progress qz-progress" role="progressbar" aria-label="Progrés" aria-valuenow="' + respostes + '" aria-valuemin="0" aria-valuemax="' + N + '">' +
      '<div class="progress-bar" style="width:' + (100 * respostes / N) + '%"></div></div>' +
      '<article class="qz-pregunta">' +
      '<div class="qz-meta"><span class="badge qz-badge-tema" title="' + esc(t ? t.oficial : "") + '">' + esc(nomTema(q.tema)) + '</span>' +
      '<span class="badge qz-dif qz-dif-' + q.dificultat + '">' + NOM_DIF[q.dificultat] + '</span>' +
      (q.part === "especific" ? '<span class="badge qz-badge-tipus">' + NOM_TIPUS[q.tipus] + '</span>' : '') +
      '</div>' +
      '<div class="qz-enunciat">' + q.enunciat + '</div>' +
      '<fieldset class="qz-opcions"><legend class="visually-hidden">Opcions de resposta</legend>' + opcions + '</fieldset>' +
      feedback +
      '</article>' +
      '<div class="qz-accions">' + botons + '</div>' +
      '<p class="qz-teclat">Teclat: A–D o 1–4 per triar · Enter per ' + (state.immediata ? 'comprovar o continuar' : 'continuar') + ' · ← → per moure’t.</p>' +
      mapaHtml() +
      '</div>';

    const temps = $(".qz-temps");
    if (temps) {
      temps.textContent = "⏱ " + (state.limit ? C.temps((state.limit - Date.now()) / 1000) : C.temps((Date.now() - state.inici) / 1000));
    }
    matematiques($(".qz-pregunta"));

    $(".qz-opcions").addEventListener("change", function (ev) {
      if (ev.target.name !== "opcio") return;
      tria(Number(ev.target.value));
    });
    $(".qz-accions").addEventListener("click", function (ev) {
      const b = ev.target.closest("[data-accio]");
      if (b) accio(b.dataset.accio);
    });
    const mapa = $(".qz-mapa");
    if (mapa) mapa.addEventListener("click", function (ev) {
      const b = ev.target.closest("[data-va]");
      if (!b) return;
      state.i = Number(b.dataset.va);
      desa();
      renderPregunta();
    });
  }

  function mapaHtml() {
    const obert = state.items.length <= 30 ? " open" : "";
    const boto = function (it, idx) {
      const q = perId[it.id];
      let cls = "qz-cela", txt = String(idx + 1), et = "Pregunta " + (idx + 1);
      if (state.immediata && it.bloquejada) {
        const e = C.estat(it, q);
        cls += " qz-cela-" + e; txt += ICONA[e]; et += ": " + { encert: "encert", error: "error", blanc: "en blanc" }[e];
      } else if (it.resposta !== null) {
        cls += " qz-cela-resposta"; et += ": resposta";
      }
      if (it.marcada) { cls += " qz-cela-marcada"; txt += "★"; et += ", marcada"; }
      if (idx === state.i) cls += " qz-cela-actual";
      return '<button type="button" class="' + cls + '" data-va="' + idx + '" aria-label="' + et + '"' +
        (idx === state.i ? ' aria-current="true"' : '') + '>' + txt + '</button>';
    };
    let cos = "";
    if (state.parts) {
      state.parts.forEach(function (p) {
        cos += '<div class="qz-mapa-part">' + esc(p.nom) + '</div><div class="qz-graella">';
        state.items.forEach(function (it, idx) { if (it.part === p.id) cos += boto(it, idx); });
        cos += '</div>';
      });
    } else {
      cos = '<div class="qz-graella">' + state.items.map(boto).join("") + '</div>';
    }
    const respostes = state.items.filter(function (x) { return x.resposta !== null; }).length;
    const marcades = state.items.filter(function (x) { return x.marcada; }).length;
    return '<details class="qz-mapa"' + obert + '><summary>Mapa de preguntes · ' + respostes + ' respostes' +
      (marcades ? ' · ' + marcades + ' marcades' : '') + '</summary>' + cos + '</details>';
  }

  function tria(valor) {
    const it = state.items[state.i];
    if (state.immediata && it.bloquejada) return;
    it.resposta = valor;
    desa();
    renderPregunta();
  }

  function accio(a) {
    const it = state.items[state.i];
    const N = state.items.length;
    if (a === "anterior" && state.i > 0) state.i--;
    else if (a === "seguent" && state.i < N - 1) state.i++;
    else if (a === "comprova" && it.resposta !== null) it.bloquejada = true;
    else if (a === "blanc") { it.resposta = null; it.bloquejada = true; }
    else if (a === "marca") it.marcada = !it.marcada;
    else if (a === "esborra") it.resposta = null;
    else if (a === "finalitza") { finalitza(false); return; }
    desa();
    renderPregunta();
    if (a === "anterior" || a === "seguent") puja();
  }

  function finalitza(perTemps) {
    if (!perTemps) {
      // preguntes sense resposta que encara no s'han deixat en blanc expressament
      const blancs = state.items.filter(function (x) { return x.resposta === null && !x.bloquejada; }).length;
      const marcades = state.items.filter(function (x) { return x.marcada; }).length;
      const pl = function (n, s, p) { return n + " " + (n === 1 ? s : p); };
      let avis = "";
      if (blancs) avis += "Tens " + pl(blancs, "pregunta sense resposta", "preguntes sense resposta") + ". ";
      if (marcades && !state.immediata) avis += "Tens " + pl(marcades, "pregunta marcada", "preguntes marcades") + " per revisar. ";
      if (avis && !window.confirm(avis + "Vols finalitzar el test?")) return;
    }
    state.items.forEach(function (x) { x.bloquejada = true; });
    state.acabat = true;
    state.fi = Date.now();
    state.perTemps = !!perTemps;
    atura();
    registraResultat();
    desa();
    renderResultats();
    puja();
  }

  // ---- Historial ---------------------------------------------------------------------
  const arrod = function (x) { return x === null || x === undefined ? null : Math.round(x * 1000) / 1000; };
  function registraResultat() {
    if (!window.Historial || state.idRegistre) return;
    const r = C.puntua(state.items, perId, state.pen);
    const respostes = {};
    state.items.forEach(function (it) {
      respostes[it.id] = { encert: "+", error: "x", blanc: "-" }[C.estat(it, perId[it.id])];
    });
    const q = qualificacio(state.items);
    state.idRegistre = window.Historial.registra({
      data: new Date(state.inici).toISOString(), mode: state.tipus || state.mode,
      n: r.n, encerts: r.encerts, errors: r.errors, blancs: r.blancs, penalitzacio: state.pen,
      neta: arrod(r.neta), nota: arrod(r.nota),
      punts: q ? arrod(q.total) : null, punts_max: q ? q.PT : null, apte: q ? q.apte : null,
      durada_s: Math.round(((state.fi || Date.now()) - state.inici) / 1000), respostes: respostes
    });
  }
  // Línia «desat a l'historial» dels resultats; si cal, l'envia al full de càlcul.
  function estatDesat() {
    const el = $(".qz-desat");
    if (!el || !window.Historial || !state.idRegistre) return;
    const e = window.Historial.estat();
    const enllac = ' <a href="estadistiques.html">Estadístiques</a>';
    if (!e.perfil) {
      el.innerHTML = "Desat a l’historial d’aquest dispositiu." + enllac +
        (e.configurat ? " · Identifica’t per veure’l també des dels altres dispositius." : "");
      return;
    }
    const nom = "<strong>" + esc(e.perfil.alias) + "</strong>";
    if (e.pendents.indexOf(state.idRegistre) < 0) { el.innerHTML = "✓ Desat a l’historial de " + nom + "." + enllac; return; }
    el.innerHTML = "Desant a l’historial de " + nom + "…";
    const id = state.idRegistre;
    window.Historial.sincronitza().then(function () {
      if (!state || state.idRegistre !== id || !document.body.contains(el)) return;
      const pendent = window.Historial.estat().pendents.indexOf(id) >= 0;
      el.innerHTML = (pendent ? "Desat en aquest dispositiu; s’enviarà a l’historial de " + nom + " quan hi hagi connexió." :
        "✓ Desat a l’historial de " + nom + ".") + enllac;
    });
  }

  // Tecles
  document.addEventListener("keydown", function (ev) {
    if (!state || state.acabat || !$(".qz-quiz")) return;
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const tag = (ev.target.tagName || "").toLowerCase();
    if (tag === "input" && ev.target.type !== "radio") return;
    if (tag === "textarea" || tag === "select") return;
    const it = state.items[state.i];
    const k = ev.key.toLowerCase();
    const idx = "abcd".indexOf(k) >= 0 ? "abcd".indexOf(k) : ("1234".indexOf(k) >= 0 ? "1234".indexOf(k) : -1);
    if (idx >= 0) { ev.preventDefault(); tria(it.ordre[idx]); return; }
    if (ev.key === "Enter") {
      ev.preventDefault();
      if (state.immediata && !it.bloquejada) { if (it.resposta !== null) accio("comprova"); }
      else if (state.i < state.items.length - 1) accio("seguent");
      else if (state.immediata) accio("finalitza");
      return;
    }
    if (ev.key === "ArrowRight" && state.i < state.items.length - 1) { ev.preventDefault(); accio("seguent"); }
    if (ev.key === "ArrowLeft" && state.i > 0) { ev.preventDefault(); accio("anterior"); }
  });

  // ===========================================================================
  // RESULTATS
  // ===========================================================================
  function barraApilada(g) {
    const seg = function (cls, n, et) {
      return n ? '<span class="qz-seg qz-seg-' + cls + '" style="flex-grow:' + n + '" title="' + et + ': ' + n + '"></span>' : '';
    };
    return '<div class="qz-apilada" role="img" aria-label="' + g.encerts + ' encerts, ' + g.errors + ' errors, ' + g.blancs + ' en blanc">' +
      seg("encert", g.encerts, "Encerts") + seg("error", g.errors, "Errors") + seg("blanc", g.blancs, "En blanc") + '</div>';
  }

  function taulaDesglossament(grups, nomFn, pen) {
    const files = grups.map(function (g) {
      const neta = g.encerts - pen * g.errors;
      return '<tr><td>' + esc(nomFn(g.clau)) + '</td><td class="text-end">' + g.n + '</td>' +
        '<td class="text-end">' + g.encerts + '</td><td class="text-end">' + g.errors + '</td><td class="text-end">' + g.blancs + '</td>' +
        '<td class="text-end">' + C.num(10 * neta / g.n) + '</td><td class="qz-col-barra">' + barraApilada(g) + '</td></tr>';
    }).join("");
    return '<div class="table-responsive"><table class="table table-sm qz-taula qz-desglossament"><thead><tr>' +
      '<th>Grup</th><th class="text-end">Preg.</th><th class="text-end">✓</th><th class="text-end">✗</th><th class="text-end">–</th>' +
      '<th class="text-end">Nota</th><th>Repartiment</th></tr></thead><tbody>' + files + '</tbody></table></div>';
  }

  function qualificacio(items) {
    if (!state.parts) return null;
    const qualif = { total: 0, apte: true, PT: 0, files: [] };
    state.parts.forEach(function (p) {
      const its = items.filter(function (x) { return x.part === p.id; });
      const rp = C.puntua(its, perId, 0.25);
      const Q = C.qualificaPart(rp.encerts, rp.errors, its.length, p.P);
      qualif.total += Q;
      qualif.PT += p.P;
      if (Q < p.minim) qualif.apte = false;
      qualif.files.push({ p: p, n: its.length, r: rp, Q: Q });
    });
    if (qualif.total < qualif.PT / 2) qualif.apte = false;
    return qualif;
  }

  function renderResultats() {
    atura();
    const items = state.items;
    const r = C.puntua(items, perId, state.pen);
    const durada = ((state.fi || Date.now()) - state.inici) / 1000;

    // Simulacre: qualificació oficial per parts
    const qualif = qualificacio(items);

    let tiles =
      '<div class="qz-tiles">' +
      (qualif ? tile(C.num(qualif.total), "Punts sobre " + qualif.PT, "qz-tile-hero") :
        tile(C.num(r.nota), "Nota sobre 10", "qz-tile-hero") + tile(C.num(r.neta) + " / " + r.n, "Puntuació neta")) +
      tile(ICONA.encert + " " + r.encerts, "Encerts", "qz-tile-encert") +
      tile(ICONA.error + " " + r.errors, "Errors", "qz-tile-error") +
      tile(ICONA.blanc + " " + r.blancs, "En blanc", "qz-tile-blanc") +
      tile(C.temps(durada), "Temps") +
      '</div>' +
      (qualif ? '<p class="qz-formula">Qualificació = suma de les tres parts, cadascuna amb Q = (A − E/4) · P / N.' +
        (state.perTemps ? ' <strong>S’ha acabat el temps.</strong>' : '') + '</p>' :
      '<p class="qz-formula">Neta = encerts − ' + C.num(state.pen, state.pen === 0.25 ? 2 : 3) + ' × errors = ' + r.encerts +
      ' − ' + C.num(state.pen * r.errors) + ' = <strong>' + C.num(r.neta) + '</strong>. Nota = 10 × neta / preguntes.' +
      (state.perTemps ? ' <strong>S’ha acabat el temps.</strong>' : '') + '</p>');

    let simulacre = "";
    if (qualif) {
      const total = qualif.total, apte = qualif.apte;
      const files = qualif.files.map(function (f) {
        const p = f.p, rp = f.r, Q = f.Q;
        const ok = Q >= p.minim;
        return '<tr><td>' + esc(p.nom) + '</td><td class="text-end">' + f.n + '</td><td class="text-end">' + rp.encerts +
          '</td><td class="text-end">' + rp.errors + '</td><td class="text-end">' + rp.blancs + '</td><td class="text-end"><strong>' +
          C.num(Q) + '</strong> / ' + p.P + '</td><td class="text-end">' + p.minim + '</td><td>' +
          (ok ? '<span class="qz-estat qz-estat-ok">✓ Superada</span>' : '<span class="qz-estat qz-estat-ko">✗ No superada</span>') + '</td></tr>';
      }).join("");
      const PT = qualif.PT;
      const minTotal = PT / 2;
      simulacre =
        '<section class="qz-card"><h2 class="qz-h">Qualificació per parts</h2>' +
        '<div class="qz-veredicte ' + (apte ? "qz-veredicte-ok" : "qz-veredicte-ko") + '">' +
        (apte ? "✓ APTE" : "✗ NO APTE") + ' · ' + C.num(total) + ' punts sobre ' + PT + ' (mínim ' + C.num(minTotal, 0) + ')</div>' +
        '<div class="table-responsive"><table class="table table-sm qz-taula"><thead><tr><th>Part</th><th class="text-end">Preg.</th>' +
        '<th class="text-end">✓</th><th class="text-end">✗</th><th class="text-end">–</th><th class="text-end">Q</th><th class="text-end">Mínim</th><th>Estat</th></tr></thead>' +
        '<tbody>' + files + '</tbody></table></div>' +
        '<p class="qz-ajuda">Q = (A − E/4) · P / N per a cada part. Cal arribar al mínim de cada part i a la meitat dels punts en total.</p></section>';
    }

    const ordreDif = ["baixa", "mitjana", "alta"];
    const perBloc = C.desglossa(items, perId, function (q) { return q.bloc; })
      .sort(function (a, b) { return BANC.blocs.findIndex(function (x) { return x.id === a.clau; }) - BANC.blocs.findIndex(function (x) { return x.id === b.clau; }); });
    const perTema = C.desglossa(items, perId, function (q) { return q.tema; })
      .sort(function (a, b) { return BANC.temes.findIndex(function (x) { return x.id === a.clau; }) - BANC.temes.findIndex(function (x) { return x.id === b.clau; }); });
    const perDif = C.desglossa(items, perId, function (q) { return q.dificultat; })
      .sort(function (a, b) { return ordreDif.indexOf(a.clau) - ordreDif.indexOf(b.clau); });
    const perTipus = C.desglossa(items, perId, function (q) { return q.part === "general" ? "general" : q.tipus; });
    const nomTipus = function (c) { return { general: "Part general", teorica: "Específica · teòriques", practica: "Específica · pràctiques" }[c] || c; };

    const pestanyes = [
      ["bloc", "Per bloc", taulaDesglossament(perBloc, nomBloc, state.pen)],
      ["tema", "Per tema", taulaDesglossament(perTema, nomTema, state.pen)],
      ["dif", "Per dificultat", taulaDesglossament(perDif, function (c) { return NOM_DIF[c]; }, state.pen)],
      ["tipus", "Per tipus", taulaDesglossament(perTipus, nomTipus, state.pen)]
    ];
    const desg =
      '<section class="qz-card"><h2 class="qz-h">On has encertat i on has fallat</h2>' +
      '<div class="qz-llegenda"><span><i class="qz-mostra qz-seg-encert"></i>✓ Encerts</span>' +
      '<span><i class="qz-mostra qz-seg-error"></i>✗ Errors</span><span><i class="qz-mostra qz-seg-blanc"></i>– En blanc</span></div>' +
      '<div class="qz-pestanyes" role="tablist">' + pestanyes.map(function (p, k) {
        return '<button type="button" role="tab" class="btn btn-sm ' + (k === 0 ? "btn-primary" : "btn-outline-primary") +
          '" data-pestanya="' + p[0] + '" aria-selected="' + (k === 0) + '">' + p[1] + '</button>';
      }).join("") + '</div>' +
      pestanyes.map(function (p, k) {
        return '<div class="qz-panell" data-panell="' + p[0] + '" role="tabpanel"' + (k === 0 ? "" : " hidden") + '>' + p[2] + '</div>';
      }).join("") +
      '<p class="qz-ajuda">La nota de cada grup aplica la mateixa penalització que el test.</p></section>';

    const errorsIBlancs = items.filter(function (x) { return C.estat(x, perId[x.id]) !== "encert"; }).length;
    const accions =
      '<div class="qz-accions qz-accions-resultat">' +
      (errorsIBlancs ? '<button type="button" class="btn btn-primary" data-accio="repeteix">Repeteix els errors i els blancs (' + errorsIBlancs + ')</button>' : '') +
      '<button type="button" class="btn btn-outline-primary" data-accio="nou">' + (state.mode === "simulacre" ? "Nou simulacre" : "Nou test amb la mateixa configuració") + '</button>' +
      '<button type="button" class="btn btn-outline-secondary" data-accio="config">' + (state.mode === "simulacre" ? "Torna a les opcions" : "Canvia la configuració") + '</button></div>';

    const revisio =
      '<section class="qz-card"><h2 class="qz-h">Revisió de les preguntes</h2>' +
      '<div class="qz-pestanyes" role="group" aria-label="Filtre">' +
      [["totes", "Totes"], ["fallades", "Errors i blancs"], ["encerts", "Encerts"]].map(function (f, k) {
        return '<button type="button" class="btn btn-sm ' + (k === 0 ? "btn-primary" : "btn-outline-primary") + '" data-filtre="' + f[0] + '">' + f[1] + '</button>';
      }).join("") + '</div>' +
      '<div class="qz-revisio">' + items.map(revisioHtml).join("") + '</div></section>';

    root.innerHTML = '<div class="qz-resultats">' +
      '<section class="qz-card"><h2 class="qz-h">Resultats</h2>' + tiles + '<p class="qz-desat"></p></section>' +
      simulacre + accions + desg + revisio + accions + '</div>';

    matematiques($(".qz-revisio"));
    estatDesat();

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
    root.querySelectorAll("[data-filtre]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("[data-filtre]").forEach(function (x) {
          const act = x === b;
          x.classList.toggle("btn-primary", act); x.classList.toggle("btn-outline-primary", !act);
        });
        $$(".qz-rev").forEach(function (el) {
          const e = el.dataset.estat;
          el.hidden = b.dataset.filtre === "fallades" ? e === "encert" : (b.dataset.filtre === "encerts" ? e !== "encert" : false);
        });
      });
    });
    $$(".qz-accions-resultat").forEach(function (cont) {
      cont.addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-accio]");
        if (!b) return;
        if (b.dataset.accio === "repeteix") {
          const qs = items.filter(function (x) { return C.estat(x, perId[x.id]) !== "encert"; }).map(function (x) { return perId[x.id]; });
          iniciaRunner({
            mode: state.mode, tipus: "repas", cfg: state.cfg, items: C.preparaItems(C.barreja(qs), true),
            immediata: state.mode === "simulacre" ? true : state.immediata, pen: state.pen, minuts: null, parts: null
          });
        } else if (b.dataset.accio === "nou") {
          if (state.mode === "simulacre") {
            try { comencaSimulacre(state.cfg); } catch (e) { window.alert(e.message); }
          } else {
            comencaTest(state.cfg);
          }
        } else if (b.dataset.accio === "config") {
          esborraDesat();
          state = null;
          if (MODE === "simulacre") renderConfigSimulacre(); else renderConfigTest();
          puja();
        }
      });
    });
  }

  function tile(valor, etiqueta, cls) {
    return '<div class="qz-tile ' + (cls || "") + '"><div class="qz-tile-valor">' + valor + '</div><div class="qz-tile-etiqueta">' + etiqueta + '</div></div>';
  }

  function revisioHtml(it, idx) {
    const q = perId[it.id];
    const e = C.estat(it, q);
    const opcions = it.ordre.map(function (orig, k) {
      let cls = "qz-opcio qz-opcio-rev", marca = "";
      if (orig === q.correcta) { cls += " qz-bona"; marca = '<span class="qz-marca">✓</span>'; }
      else if (it.resposta === orig) { cls += " qz-dolenta"; marca = '<span class="qz-marca">✗</span>'; }
      if (it.resposta === orig) cls += " qz-triada";
      return '<div class="' + cls + '"><span class="qz-lletra">' + lletra(k) + '</span><span class="qz-text">' + q.opcions[orig] + '</span>' + marca + '</div>';
    }).join("");
    const kCorr = it.ordre.indexOf(q.correcta);
    const resum = e === "encert" ? "Has encertat." :
      (e === "error" ? "Has triat la " + lletra(it.ordre.indexOf(it.resposta)) + "; la correcta és la " + lletra(kCorr) + "." :
        "L’has deixada en blanc; la correcta és la " + lletra(kCorr) + ".");
    return '<details class="qz-rev qz-rev-' + e + '" data-estat="' + e + '"' + (e !== "encert" ? " open" : "") + '>' +
      '<summary><span class="qz-rev-icona" aria-label="' + { encert: "Encert", error: "Error", blanc: "En blanc" }[e] + '">' + ICONA[e] + '</span>' +
      '<span class="qz-rev-num">' + (idx + 1) + '.</span><span class="qz-rev-tema">' + esc(nomTema(q.tema)) + '</span>' +
      '<span class="badge qz-dif qz-dif-' + q.dificultat + '">' + NOM_DIF[q.dificultat] + '</span></summary>' +
      '<div class="qz-rev-cos"><div class="qz-enunciat">' + q.enunciat + '</div>' + opcions +
      '<div class="qz-feedback qz-fb-' + e + '"><p class="qz-fb-cap">' + resum + '</p><div class="qz-explicacio">' + q.explicacio + '</div>' +
      (q.referencia ? '<p class="qz-ref">Referència: ' + esc(q.referencia) + '</p>' : '') +
      '<p class="qz-id">' + esc(q.id) + ' · ' + NOM_FONT[q.font] + '</p></div></div></details>';
  }

  // ===========================================================================
  // INICI
  // ===========================================================================
  try { ultimaCfg = JSON.parse(sessionStorage.getItem(CLAU + ":cfg")); } catch (e) { ultimaCfg = null; }
  if (MODE === "test" && ultimaCfg && !Array.isArray(ultimaCfg.temes)) ultimaCfg = null;
  if (MODE === "simulacre" && ultimaCfg && !ultimaCfg.mida) ultimaCfg = null;
  // Test de repàs enviat des de la pàgina d'estadístiques (llista d'ids a sessionStorage)
  let repas = null;
  try { repas = JSON.parse(sessionStorage.getItem("web-tests-907:repas")); } catch (e) { repas = null; }
  try { sessionStorage.removeItem("web-tests-907:repas"); } catch (e) { /* res */ }
  const qsRepas = MODE === "test" && Array.isArray(repas) ? repas.map(function (id) { return perId[id]; }).filter(Boolean) : [];
  if (qsRepas.length) {
    iniciaRunner({
      mode: "test", tipus: "repas", cfg: ultimaCfg || cfgPerDefecte(), items: C.preparaItems(C.barreja(qsRepas), true),
      immediata: true, pen: PEN_DEFECTE, minuts: null, parts: null
    });
  } else if (MODE === "simulacre") renderConfigSimulacre(); else renderConfigTest();
})();
