/* Nucli del test: funcions pures (sense DOM).
 * Selecció de preguntes, barreja, puntuació i desglossaments.
 * S'exposa com a window.QuizCore.
 */
(function (global) {
  "use strict";

  // ---- Aleatorietat ---------------------------------------------------------
  function barreja(arr, rng) {
    const r = rng || Math.random;
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---- Filtre ---------------------------------------------------------------
  // cfg: { temes: Set|Array d'ids de tema, tipus: [...], dificultats: [...], fonts: [...] }
  function filtra(preguntes, cfg) {
    const temes = new Set(cfg.temes || []);
    const tipus = new Set(cfg.tipus || ["teorica", "practica"]);
    const dif = new Set(cfg.dificultats || ["baixa", "mitjana", "alta"]);
    const fonts = cfg.fonts ? new Set(cfg.fonts) : null;
    return preguntes.filter(function (q) {
      if (!temes.has(q.tema)) return false;
      if (!dif.has(q.dificultat)) return false;
      if (q.part === "especific" && !tipus.has(q.tipus)) return false;
      if (fonts && !fonts.has(q.font)) return false;
      return true;
    });
  }

  // ---- Mostreig estratificat per una clau (per defecte, el tema) ------------
  // Reparteix n preguntes tan igual com es pugui entre els grups; si un grup
  // s'esgota, la resta es reparteix entre els altres.
  function mostreja(pool, n, clau, rng) {
    const k = clau || "tema";
    if (n >= pool.length) return barreja(pool, rng);
    const grups = new Map();
    barreja(pool, rng).forEach(function (q) {
      const g = q[k];
      if (!grups.has(g)) grups.set(g, []);
      grups.get(g).push(q);
    });
    // ordre aleatori dels grups perquè el residu no afavoreixi sempre els mateixos
    const cues = barreja(Array.from(grups.values()), rng);
    const tria = [];
    while (tria.length < n) {
      let algun = false;
      for (const c of cues) {
        if (tria.length >= n) break;
        if (c.length) { tria.push(c.pop()); algun = true; }
      }
      if (!algun) break;
    }
    return barreja(tria, rng);
  }

  // Repartiment proporcional (residu més gran). pesos: {clau: pes}
  function repartiment(total, pesos) {
    const claus = Object.keys(pesos);
    const suma = claus.reduce(function (s, c) { return s + pesos[c]; }, 0);
    const base = {}, residus = [];
    let assignat = 0;
    claus.forEach(function (c) {
      const exacte = total * pesos[c] / suma;
      base[c] = Math.floor(exacte);
      assignat += base[c];
      residus.push([c, exacte - base[c]]);
    });
    residus.sort(function (a, b) { return b[1] - a[1]; });
    for (let i = 0; assignat < total; i++, assignat++) base[residus[i % residus.length][0]]++;
    return base;
  }

  // ---- Preparació dels ítems d'un test --------------------------------------
  function preparaItems(preguntes, barrejaOpcions, rng) {
    return preguntes.map(function (q) {
      const ordre = (barrejaOpcions && !q.ordreFix) ? barreja([0, 1, 2, 3], rng) : [0, 1, 2, 3];
      return { id: q.id, ordre: ordre, resposta: null, bloquejada: false, marcada: false };
    });
  }

  // ---- Puntuació ------------------------------------------------------------
  function estat(item, q) {
    if (item.resposta === null || item.resposta === undefined) return "blanc";
    return item.resposta === q.correcta ? "encert" : "error";
  }

  function puntua(items, perId, penalitzacio) {
    let encerts = 0, errors = 0, blancs = 0;
    items.forEach(function (it) {
      const e = estat(it, perId[it.id]);
      if (e === "encert") encerts++; else if (e === "error") errors++; else blancs++;
    });
    const n = items.length;
    const neta = encerts - penalitzacio * errors;
    return { n: n, encerts: encerts, errors: errors, blancs: blancs, neta: neta,
             nota: n ? 10 * neta / n : 0 };
  }

  // Desglossament per una funció de clau (tema, bloc, dificultat…)
  function desglossa(items, perId, fnClau) {
    const m = new Map();
    items.forEach(function (it) {
      const q = perId[it.id];
      const c = fnClau(q);
      if (!m.has(c)) m.set(c, { clau: c, n: 0, encerts: 0, errors: 0, blancs: 0 });
      const g = m.get(c);
      g.n++;
      g[{ encert: "encerts", error: "errors", blanc: "blancs" }[estat(it, q)]]++;
    });
    return Array.from(m.values());
  }

  // Qualificació oficial d'una part: Q = (A − E/4) · P / N
  function qualificaPart(A, E, N, P) {
    if (!N) return 0;
    return (A - E / 4) * P / N;
  }

  // ---- Simulacre -------------------------------------------------------------
  // Parts de l'exercici de la convocatòria 907 (torn lliure).
  const PARTS_SIMULACRE = [
    { id: "comuna", nom: "Part comuna", part: "general", tipus: null, n: 25, P: 10, minim: 5 },
    { id: "especifica", nom: "Part específica", part: "especific", tipus: "teorica", n: 30, P: 18, minim: 9 },
    { id: "practica", nom: "Supòsits pràctics", part: "especific", tipus: "practica", n: 45, P: 32, minim: 16 }
  ];
  const MIDES_SIMULACRE = {
    complet: { factor: 1, minuts: 255, etiqueta: "Complet (100 preguntes, 4 h 15 min)" },
    reduit: { factor: 0.4, minuts: 102, etiqueta: "Reduït (40 preguntes, 1 h 42 min)" }
  };

  // Torna [{part, preguntes:[...]}] o llança un error si no n'hi ha prou.
  function muntaSimulacre(banc, mida, rng) {
    const f = MIDES_SIMULACRE[mida].factor;
    return PARTS_SIMULACRE.map(function (p) {
      const n = Math.round(p.n * f);
      const pool = banc.preguntes.filter(function (q) {
        return q.part === p.part && (!p.tipus || q.tipus === p.tipus);
      });
      if (pool.length < n) {
        throw new Error("No hi ha prou preguntes per a «" + p.nom + "»: en calen " + n +
                        " i n'hi ha " + pool.length + ".");
      }
      // pes de cada bloc = nombre de temes del bloc
      const blocs = banc.blocs.filter(function (b) { return b.part === p.part; });
      const pesos = {};
      blocs.forEach(function (b) { pesos[b.id] = b.temes.length; });
      const quota = repartiment(n, pesos);
      let tria = [];
      blocs.forEach(function (b) {
        const pb = pool.filter(function (q) { return q.bloc === b.id; });
        tria = tria.concat(mostreja(pb, Math.min(quota[b.id], pb.length), "tema", rng));
      });
      // si algun bloc no arribava a la quota, completa amb la resta
      if (tria.length < n) {
        const ja = new Set(tria.map(function (q) { return q.id; }));
        const resta = pool.filter(function (q) { return !ja.has(q.id); });
        tria = tria.concat(mostreja(resta, n - tria.length, "tema", rng));
      }
      return { part: Object.assign({}, p, { n: n }), preguntes: barreja(tria, rng) };
    });
  }

  // ---- Format ---------------------------------------------------------------
  function num(x, dec) {
    const d = dec === undefined ? 2 : dec;
    return x.toLocaleString("ca-ES", { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function temps(segons) {
    const s = Math.max(0, Math.round(segons));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    const dd = function (x) { return String(x).padStart(2, "0"); };
    return h ? h + ":" + dd(m) + ":" + dd(ss) : m + ":" + dd(ss);
  }

  global.QuizCore = {
    barreja: barreja, filtra: filtra, mostreja: mostreja, repartiment: repartiment,
    preparaItems: preparaItems, estat: estat, puntua: puntua, desglossa: desglossa,
    qualificaPart: qualificaPart, muntaSimulacre: muntaSimulacre,
    PARTS_SIMULACRE: PARTS_SIMULACRE, MIDES_SIMULACRE: MIDES_SIMULACRE,
    num: num, temps: temps
  };
})(window);
