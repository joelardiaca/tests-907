/* Servei de sincronització de l'historial de la web de tests 907.
 *
 * Google Apps Script vinculat a un full de càlcul de Google (al full: Extensions → Apps Script),
 * publicat com a aplicació web: «Executa com a: jo», «Qui hi té accés: qualsevol usuari».
 * Instruccions: _apps-script/README.md.
 *
 * Fulls del llibre:
 *   usuaris  alias | pin | nom     el propietari hi escriu qui pot entrar (la columna pin, en text)
 *   tests    una fila per test acabat; la crea i l'omple aquest script
 *
 * Petició (POST; el cos és JSON enviat com a text pla, perquè el navegador no faci preflight):
 *   { "accio": "sincronitza", "alias": "…", "pin": "…", "tests": [ …tests nous… ] }
 * Resposta:
 *   { "ok": true, "alias": "…", "tests": [ …tots els tests de l'àlies… ] }   o   { "ok": false, "error": "…" }
 *
 * La lògica és a processa(), que no depèn de SpreadsheetApp: les proves de la web (prova_web.R)
 * la fan servir amb un magatzem en memòria.
 */

var VERSIO = 1;
var COLUMNES = ["id", "alias", "data", "mode", "n", "encerts", "errors", "blancs", "penalitzacio",
  "neta", "nota", "punts", "punts_max", "apte", "durada_s", "respostes", "rebut"];
var NUMERIQUES = ["n", "encerts", "errors", "blancs", "penalitzacio", "neta", "nota", "punts",
  "punts_max", "durada_s"];
var COLUMNES_TEXT = ["id", "data", "respostes", "rebut"]; // que el full no les converteixi
var MODES = ["test", "simulacre", "repas"];
var MAX_INTENTS = 5;          // intents fallits seguits abans de bloquejar l'àlies…
var MINUTS_BLOQUEIG = 15;     // …durant aquests minuts des de l'últim intent fallit
var MAX_TESTS_PETICIO = 200;
var MAX_RESPOSTES = 40000;    // caràcters (una cel·la de Google Sheets n'admet 50.000)

// ---- Lògica (independent de Google) --------------------------------------------
function processa(peticio, magatzem, ara) {
  var t = ara || Date.now();
  if (!peticio || peticio.accio !== "sincronitza") return { ok: false, error: "Petició no vàlida." };
  var alias = String(peticio.alias || "").trim().toLowerCase();
  var pin = String(peticio.pin || "").trim();
  if (!alias || !pin) return { ok: false, error: "Cal l'àlies i el PIN." };

  var intents = magatzem.intents(alias) || { n: 0, darrer: 0 };
  var recent = t - intents.darrer < MINUTS_BLOQUEIG * 60000;
  if (recent && intents.n >= MAX_INTENTS) {
    return { ok: false, error: "Massa intents fallits. Torna-ho a provar d'aquí a " + MINUTS_BLOQUEIG + " minuts." };
  }
  var usuari = magatzem.usuaris().filter(function (u) {
    return String(u.alias).trim().toLowerCase() === alias;
  })[0];
  if (!usuari || String(usuari.pin).trim() !== pin) {
    magatzem.posaIntents(alias, { n: recent ? intents.n + 1 : 1, darrer: t });
    return { ok: false, error: "L'àlies o el PIN no són correctes." };
  }
  if (intents.n) magatzem.posaIntents(alias, null);

  var existents = magatzem.tests(alias);
  var ids = {};
  existents.forEach(function (x) { ids[x.id] = true; });
  var nous = [];
  (Array.isArray(peticio.tests) ? peticio.tests.slice(0, MAX_TESTS_PETICIO) : []).forEach(function (r) {
    var net = neteja(r, alias, t);
    if (net && !ids[net.id]) { ids[net.id] = true; nous.push(net); }
  });
  if (nous.length) magatzem.afegeix(nous);
  return { ok: true, versio: VERSIO, alias: alias, tests: existents.concat(nous) };
}

// Només camps coneguts, amb el tipus que toca: cap text lliure arriba al full
// (així no s'hi pot colar cap fórmula).
function neteja(r, alias, ara) {
  if (!r || typeof r !== "object") return null;
  var id = String(r.id || "");
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(id)) return null;
  var data = String(r.data || "");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/.test(data)) data = new Date(ara).toISOString();
  var respostes = typeof r.respostes === "string" ? r.respostes : "";
  if (!respostes || respostes.length > MAX_RESPOSTES) return null;
  try {
    var obj = JSON.parse(respostes);
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
    var bo = Object.keys(obj).every(function (k) {
      return /^[A-Z][0-9]{2}-[0-9]{3}$/.test(k) && ["+", "x", "-"].indexOf(obj[k]) >= 0;
    });
    if (!bo) return null;
  } catch (e) {
    return null;
  }
  var out = { id: id, alias: alias, data: data, mode: MODES.indexOf(r.mode) >= 0 ? r.mode : "test" };
  NUMERIQUES.forEach(function (c) {
    var v = Number(r[c]);
    out[c] = (r[c] === null || r[c] === undefined || r[c] === "" || !isFinite(v)) ? "" : v;
  });
  out.apte = r.apte === true ? true : (r.apte === false ? false : "");
  out.respostes = respostes;
  out.rebut = new Date(ara).toISOString();
  return out;
}

// Fila del full ↔ objecte
function objecteAFila(o) {
  return COLUMNES.map(function (c) {
    if (c === "apte") return o.apte === true ? "sí" : (o.apte === false ? "no" : "");
    return o[c] === undefined || o[c] === null ? "" : o[c];
  });
}
function filaAObjecte(f) {
  var o = {};
  COLUMNES.forEach(function (c, k) {
    var v = f[k];
    if (Object.prototype.toString.call(v) === "[object Date]") v = v.toISOString();
    if (NUMERIQUES.indexOf(c) >= 0) v = (v === "" || v === null || v === undefined) ? null : Number(v);
    else if (c === "apte") v = v === "sí" ? true : (v === "no" ? false : null);
    else v = v === null || v === undefined ? "" : String(v);
    o[c] = v;
  });
  return o;
}

// ---- Google Apps Script ------------------------------------------------------------
function doPost(e) {
  var resposta;
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    resposta = processa(JSON.parse(e.postData.contents), magatzemFull());
  } catch (err) {
    resposta = { ok: false, error: "Error del servidor: " + (err && err.message ? err.message : err) };
  } finally {
    try { lock.releaseLock(); } catch (e2) { /* res */ }
  }
  return ContentService.createTextOutput(JSON.stringify(resposta)).setMimeType(ContentService.MimeType.JSON);
}

// Per comprovar l'adreça al navegador: ha de mostrar {"ok":true,"servei":"tests-907",…}
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, servei: "tests-907", versio: VERSIO }))
    .setMimeType(ContentService.MimeType.JSON);
}

function magatzemFull() {
  var llibre = SpreadsheetApp.getActiveSpreadsheet();
  var props = PropertiesService.getScriptProperties();
  return {
    usuaris: function () {
      var full = llibre.getSheetByName("usuaris");
      if (!full || full.getLastRow() < 2) return [];
      return full.getRange(2, 1, full.getLastRow() - 1, 2).getDisplayValues()
        .filter(function (f) { return f[0]; })
        .map(function (f) { return { alias: f[0], pin: f[1] }; });
    },
    tests: function (alias) {
      var full = fullTests(llibre);
      if (full.getLastRow() < 2) return [];
      return full.getRange(2, 1, full.getLastRow() - 1, COLUMNES.length).getValues()
        .filter(function (f) { return String(f[1]).toLowerCase() === alias; })
        .map(filaAObjecte);
    },
    afegeix: function (tests) {
      var full = fullTests(llibre);
      full.getRange(full.getLastRow() + 1, 1, tests.length, COLUMNES.length).setValues(tests.map(objecteAFila));
    },
    intents: function (alias) {
      var s = props.getProperty("intents:" + alias);
      return s ? JSON.parse(s) : null;
    },
    posaIntents: function (alias, v) {
      if (v) props.setProperty("intents:" + alias, JSON.stringify(v));
      else props.deleteProperty("intents:" + alias);
    }
  };
}

function fullTests(llibre) {
  var full = llibre.getSheetByName("tests");
  if (full) return full;
  full = llibre.insertSheet("tests");
  full.getRange(1, 1, 1, COLUMNES.length).setValues([COLUMNES]).setFontWeight("bold");
  full.setFrozenRows(1);
  COLUMNES_TEXT.forEach(function (c) {
    full.getRange(1, COLUMNES.indexOf(c) + 1, full.getMaxRows(), 1).setNumberFormat("@");
  });
  return full;
}

// Executeu-la una vegada des de l'editor (botó ▷ Executa): crea els fulls i demana els permisos.
function configura() {
  var llibre = SpreadsheetApp.getActiveSpreadsheet();
  var usuaris = llibre.getSheetByName("usuaris");
  if (!usuaris) {
    usuaris = llibre.insertSheet("usuaris");
    usuaris.getRange(1, 1, 1, 3).setValues([["alias", "pin", "nom"]]).setFontWeight("bold");
    usuaris.setFrozenRows(1);
  }
  usuaris.getRange(1, 2, usuaris.getMaxRows(), 1).setNumberFormat("@"); // PIN com a text (zeros inicials)
  fullTests(llibre);
}
