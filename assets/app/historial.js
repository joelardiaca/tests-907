/* Historial de tests acabats i sincronització entre dispositius. Exposa window.Historial.
 *
 * Cada test acabat es desa al navegador (localStorage). Si hi ha una adreça de sincronització
 * (assets/app/config.js) i la persona s'ha identificat amb àlies i PIN, també s'envia al full
 * de càlcul (_apps-script/Codi.gs), que torna tot l'historial de l'àlies: així es veu el mateix
 * des de qualsevol dispositiu. Sense connexió, els tests queden pendents i s'envien més tard.
 *
 * Claus (totes les webs *.github.io comparteixen localStorage: prefix propi):
 *   web-tests-907:perfil                {alias, pin}
 *   web-tests-907:historial:local       tests fets sense identificar-se
 *   web-tests-907:historial:compte:ALIES {tests: {id: test}, pendents: [ids], sync: data ISO}
 *
 * Un test: {id, data, mode (test|simulacre|repas), n, encerts, errors, blancs, penalitzacio,
 *           neta, nota, punts, punts_max, apte, durada_s, respostes: {idPregunta: "+"|"x"|"-"}}
 */
(function () {
  "use strict";

  const P = "web-tests-907:";
  const URL = (window.TESTS907_CONFIG || {}).urlSincronitzacio || "";
  const ERROR_XARXA = "No s’ha pogut connectar amb el servidor. Els tests queden desats en aquest dispositiu i s’enviaran més tard.";

  function llegeix(k, def) {
    try { const v = JSON.parse(localStorage.getItem(P + k)); return v === null ? def : v; } catch (e) { return def; }
  }
  function escriu(k, v) {
    try { localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function esborra(k) { try { localStorage.removeItem(P + k); } catch (e) { /* res */ } }

  function perfil() {
    const p = llegeix("perfil", null);
    return p && p.alias && p.pin ? p : null;
  }
  function compteActual() { const p = perfil(); return p ? "compte:" + p.alias : "local"; }
  function dades(compte) {
    const d = llegeix("historial:" + (compte || compteActual()), null);
    return d && d.tests ? d : { tests: {}, pendents: [], sync: null };
  }
  function desaDades(d, compte) { return escriu("historial:" + (compte || compteActual()), d); }

  function nouId() { return "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  // Format d'enviament i de recepció (al full, les respostes són un text JSON)
  function perEnviar(t) { return Object.assign({}, t, { respostes: JSON.stringify(t.respostes || {}) }); }
  function deServidor(t) {
    let r = {};
    try { r = JSON.parse(t.respostes || "{}"); } catch (e) { return null; }
    const out = Object.assign({}, t, { respostes: r });
    delete out.alias; delete out.rebut;
    return out;
  }

  function crida(cos) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const espera = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
    // cos en text pla: petició «simple», sense preflight CORS (Apps Script no el respon)
    return fetch(URL, { method: "POST", body: JSON.stringify(cos), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .finally(function () { clearTimeout(espera); });
  }

  // El servidor mana: l'historial local passa a ser el del servidor més els pendents d'enviar.
  function aplica(res, compte) {
    const d = dades(compte);
    const nous = {};
    (res.tests || []).forEach(function (t) { const r = deServidor(t); if (r) nous[r.id] = r; });
    d.pendents = d.pendents.filter(function (id) { return !nous[id] && d.tests[id]; });
    d.pendents.forEach(function (id) { nous[id] = d.tests[id]; });
    d.tests = nous;
    d.sync = new Date().toISOString();
    desaDades(d, compte);
    return d;
  }

  // ---- API ---------------------------------------------------------------------------
  function registra(t) {
    const d = dades();
    t.id = t.id || nouId();
    d.tests[t.id] = t;
    if (URL && perfil() && d.pendents.indexOf(t.id) < 0) d.pendents.push(t.id);
    desaDades(d);
    return t.id;
  }

  let enCurs = null;
  function sincronitza() {
    const p = perfil();
    if (!URL || !p) return Promise.resolve({ ok: false, motiu: "sense-compte" });
    if (enCurs) return enCurs;
    const compte = compteActual();
    const d = dades(compte);
    const envia = d.pendents.map(function (id) { return d.tests[id]; }).filter(Boolean).map(perEnviar);
    enCurs = crida({ accio: "sincronitza", alias: p.alias, pin: p.pin, tests: envia })
      .then(function (res) {
        if (!res || !res.ok) return { ok: false, motiu: "servidor", error: (res && res.error) || "Resposta no vàlida del servidor." };
        aplica(res, compte);
        return { ok: true };
      }, function () { return { ok: false, motiu: "xarxa", error: ERROR_XARXA }; })
      .finally(function () { enCurs = null; });
    return enCurs;
  }

  function entra(alias, pin) {
    const a = String(alias || "").trim().toLowerCase(), p = String(pin || "").trim();
    if (!URL) return Promise.resolve({ ok: false, error: "La sincronització no està configurada." });
    if (!a || !p) return Promise.resolve({ ok: false, error: "Escriu l’àlies i el PIN." });
    return crida({ accio: "sincronitza", alias: a, pin: p, tests: [] }).then(function (res) {
      if (!res || !res.ok) return { ok: false, error: (res && res.error) || "Resposta no vàlida del servidor." };
      escriu("perfil", { alias: a, pin: p });
      aplica(res, "compte:" + a);
      return { ok: true, alias: a, locals: Object.keys(dades("local").tests).length };
    }, function () {
      return { ok: false, error: "No s’ha pogut connectar amb el servidor. Comprova la connexió i torna-ho a provar." };
    });
  }

  // Passa els tests fets sense identificar-se en aquest dispositiu a l'historial del compte.
  function adoptaLocals() {
    if (!perfil()) return Promise.resolve({ ok: false });
    const loc = dades("local"), d = dades();
    Object.keys(loc.tests).forEach(function (id) {
      d.tests[id] = loc.tests[id];
      if (d.pendents.indexOf(id) < 0) d.pendents.push(id);
    });
    desaDades(d);
    esborra("historial:local");
    return sincronitza();
  }

  // Tanca la sessió en aquest dispositiu i n'esborra la còpia local de l'historial.
  function surt() {
    const p = perfil();
    if (p) esborra("historial:compte:" + p.alias);
    esborra("perfil");
  }

  function tests() {
    const d = dades();
    return Object.keys(d.tests).map(function (id) { return d.tests[id]; })
      .sort(function (a, b) { return a.data < b.data ? -1 : (a.data > b.data ? 1 : 0); });
  }

  function estat() {
    const d = dades();
    return {
      configurat: !!URL, perfil: perfil(), pendents: d.pendents.slice(), sync: d.sync,
      locals: perfil() ? Object.keys(dades("local").tests).length : 0
    };
  }

  window.Historial = {
    registra: registra, sincronitza: sincronitza, entra: entra, adoptaLocals: adoptaLocals,
    surt: surt, tests: tests, estat: estat
  };

  // Envia els pendents en carregar la pàgina i quan torna la connexió
  if (URL && perfil() && dades().pendents.length) sincronitza();
  window.addEventListener("online", function () { if (URL && perfil() && dades().pendents.length) sincronitza(); });
})();
