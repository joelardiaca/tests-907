/* Fórmules en bloc a pantalles estretes (mòbil). Fa servir window.katex.
 * Quan una fórmula en bloc no cap a la columna:
 *   1. si n'hi ha prou de reduir-la una mica (fins al 80 %), es redueix;
 *   2. si no, es parteix en línies: per les separacions (\qquad, \quad), per les comes d'una
 *      llista o, si és una cadena d'igualtats, per cada relació (=, ≈, ≤…) alineades, com
 *      s'escriuria a mà, i si cal també per les sumes i restes de cada membre;
 *   3. el que encara no hi cap es redueix fins al 60 % i, si cal, es llisca: la vora dreta
 *      queda esvaïda fins que s'arriba al final (classe qz-desplaca, a quiz.css).
 * Es torna a calcular quan canvia l'amplada de la finestra (p. ex. en girar el mòbil).
 * Exposa window.QuizFormules = { ajusta, parteix }.
 */
(function () {
  "use strict";

  // REDUCCIO_SUAU: per sobre, només es redueix; ACCEPTABLE: una alternativa partida que hi cap
  // reduïda com a molt fins aquí es tria sense provar-ne més; REDUCCIO_MAX: mida mínima.
  const REDUCCIO_SUAU = 0.8, ACCEPTABLE = 0.85, REDUCCIO_MAX = 0.6;
  const RELACIONS = new Set(["=", "<", ">", "\\approx", "\\le", "\\leq", "\\ge", "\\geq", "\\neq", "\\ne",
    "\\equiv", "\\simeq", "\\Rightarrow", "\\Leftrightarrow", "\\implies", "\\iff"]);
  const SEPARADORS = new Set(["\\qquad", "\\quad"]);
  const OBRE = new Set(["(", "[", "\\{", "\\lbrace", "\\langle"]);
  const TANCA = new Set([")", "]", "\\}", "\\rbrace", "\\rangle"]);

  // Fitxes del TeX; top = fora de qualsevol grup ({}, \left…\right, \begin…\end, parèntesis).
  function fitxes(tex) {
    const out = [];
    let claus = 0, lr = 0, env = 0, par = 0, i = 0;
    while (i < tex.length) {
      let s;
      if (tex[i] === "\\") {
        const m = /^\\([A-Za-z]+|.)/.exec(tex.slice(i));
        s = m ? m[0] : "\\";
      } else {
        s = tex[i];
      }
      const top = claus === 0 && lr === 0 && env === 0 && par === 0;
      // el delimitador que segueix \left, \middle o \right forma part de l'ordre: no compta
      let ant = out.length - 1;
      while (ant >= 0 && out[ant].s === " ") ant--;
      const delimitador = ant >= 0 && /^\\(left|right|middle)$/.test(out[ant].s);
      out.push({ s: s, top: top });
      i += s.length;
      if (delimitador) continue;
      if (s === "{") claus++;
      else if (s === "}") claus--;
      else if (s === "\\left") lr++;
      else if (s === "\\right") lr--;
      else if (s === "\\begin") env++;
      else if (s === "\\end") env--;
      else if (OBRE.has(s) && claus === 0 && lr === 0 && env === 0) par++;
      else if (TANCA.has(s) && claus === 0 && lr === 0 && env === 0) par--;
    }
    return out;
  }
  function trossos(f, esTall) {
    const t = [[]];
    f.forEach(function (x) { if (esTall(x)) t.push([]); else t[t.length - 1].push(x); });
    return t;
  }
  const txt = function (fs) { return fs.map(function (x) { return x.s; }).join("").trim(); };
  const esDigit = function (x) { return !!x && /^[0-9]$/.test(x.s); };
  // coma decimal sense claus (0,98): no separa res
  const esDecimal = function (f, k) { return esDigit(f[k - 1]) && esDigit(f[k + 1]); };
  // argument {…} de l'ordre de la posició k (p. ex. \text{…})
  function argument(f, k) {
    let j = k + 1, nivell = 0, s = "";
    while (j < f.length && f[j].s === " ") j++;
    if (!f[j] || f[j].s !== "{") return "";
    for (; j < f.length; j++) {
      if (f[j].s === "{") { if (nivell++ === 0) continue; }
      else if (f[j].s === "}") { if (--nivell === 0) break; }
      s += f[j].s;
    }
    return s;
  }
  const ORDRES_TEXT = /^\\(text|textrm|mathrm|mbox)$/;
  const CONNECTORS = /^(i|o|si|and|or|per|amb|on|en lloc de|és a dir|per tant|llavors|aleshores|amb\s.*)$/i;
  const linies = function (env, files) { return "\\begin{" + env + "}" + files.join("\\\\") + "\\end{" + env + "}"; };

  // Talla un membre per les sumes i restes de nivell superior: "a+b-c" → ["a", "+ b", "- c"].
  function termes(fs) {
    const t = [[]];
    fs.forEach(function (x, k) {
      const abans = t[t.length - 1].filter(function (y) { return y.s !== " "; });
      const ant = abans[abans.length - 1];
      if (x.top && (x.s === "+" || x.s === "-") && ant && !/^(\^|_|\\cdot|\\times|\+|-|\{)$/.test(ant.s)) t.push([]);
      t[t.length - 1].push(x);
    });
    return t.map(txt).filter(Boolean);
  }

  // Alternatives partides en línies, de la més compacta a la que més parteix,
  // o [] si no es pot partir amb seguretat.
  function parteix(tex) {
    const f = fitxes(tex);
    if (f.some(function (x) { return x.top && (x.s === "\\\\" || x.s === "&" || x.s === "\\tag"); })) return [];
    // 1) Llista separada per \qquad o \quad: una peça per línia, centrades.
    if (f.some(function (x) { return x.top && SEPARADORS.has(x.s); })) {
      const peces = trossos(f, function (x) { return x.top && SEPARADORS.has(x.s); }).map(txt).filter(Boolean);
      return peces.length > 1 ? [linies("gathered", peces)] : [];
    }
    let segs = [[]];
    const rels = [];
    f.forEach(function (x) {
      if (x.top && RELACIONS.has(x.s)) { rels.push(x.s); segs.push([]); } else segs[segs.length - 1].push(x);
    });
    // els espais al voltant d'una relació ("\;\Rightarrow\;") no compten: es treuen de cada membre
    const esEspai = function (x) { return /^(\s|\\[,;:! ]|\\quad|\\qquad)$/.test(x.s); };
    segs = segs.map(function (sg) {
      let a = 0, z = sg.length;
      while (a < z && esEspai(sg[a])) a++;
      while (z > a && esEspai(sg[z - 1])) z--;
      return sg.slice(a, z);
    });
    // 2) Sense relacions: llista separada per comes ("4.200 (A),\; 3.000 (B),\; …"),
    //    amb tants elements per línia com sigui possible.
    if (!rels.length) {
      const peces = [[]];
      f.forEach(function (x, k) {
        peces[peces.length - 1].push(x);
        if (x.top && (x.s === "," || x.s === ";") && !esDecimal(f, k)) peces.push([]);
      });
      const items = peces.map(function (p) { return txt(p).replace(/^(\\[,;: ]|\\quad|\\qquad|\s)+/, ""); }).filter(Boolean);
      const alts = [];
      for (let n = items.length - 1; n >= 1 && items.length > 1; n--) {
        const files = [];
        for (let k = 0; k < items.length; k += n) files.push(items.slice(k, k + n).join("\\; "));
        alts.push(linies("gathered", files));
      }
      return alts;
    }
    // 3) Cadena de relacions: a = b = c → una relació per línia. Si entre dues relacions hi ha
    //    un connector ("x = 1 \text{ i } y = 2") o una llista ("a = 1,\; b = 2"), no és una cadena.
    const noEsCadena = segs.slice(1, -1).some(function (sg) {
      return sg.some(function (x, k) {
        if (!x.top) return false;
        if (x.s === "," || x.s === ";") return !esDecimal(sg, k);
        if (/^\\([;: ]|quad|qquad)$/.test(x.s)) return true;
        if (ORDRES_TEXT.test(x.s)) {
          const a = argument(sg, k);
          return /^\s.*\s$/.test(a) || CONNECTORS.test(a.trim());
        }
        return false;
      });
    });
    const seg = segs.map(txt);
    if (noEsCadena || !seg[0] || seg.slice(1).some(function (s) { return !s; })) return [];
    // Les sumes i restes només es parteixen als membres llargs ("= 9+4-2\cdot3" es queda sencer).
    const est = seg.map(llargada), maxEst = Math.max.apply(null, est);
    const termesSeg = segs.map(function (sg, k) { return k > 0 && est[k] >= 0.5 * maxEst ? termes(sg) : [seg[k]]; });
    const maxTermes = Math.max.apply(null, termesSeg.map(function (t) { return t.length; }));
    // files de la cadena si cada membre es pot partir com a molt en r línies
    const files = function (r) {
      const out = [];
      rels.forEach(function (rel, k) {
        (r > 1 ? agrupa(termesSeg[k + 1], r) : [seg[k + 1]]).forEach(function (t, j) { out.push(j ? "&\\quad " + t : "&" + rel + " " + t); });
      });
      return out;
    };
    const alts = [];
    for (let r = 1; r <= Math.min(maxTermes, 6); r++) {
      const fs = files(r);
      // a) "a = b" a la primera línia i "= c", "= d"… a sota (si no és la fórmula original)
      if (rels.length > 1 || r > 1) alts.push(linies("aligned", [seg[0] + " " + fs[0]].concat(fs.slice(1))));
      // b) el primer membre sol a la primera línia
      alts.push(linies("aligned", ["&" + seg[0]].concat(fs)));
    }
    return alts;
  }

  // Amplada aproximada d'un tros de TeX (caràcters visibles), per equilibrar les línies.
  function llargada(s) {
    return s.replace(/\\(operatorname|mathrm|textrm|text|mbox|hat|widehat|bar|overline|tilde|left|right|bigl|bigr|Bigl|Bigr|[,;:! ]|quad|qquad)(?![A-Za-z])/g, "")
      .replace(/\\[A-Za-z]+/g, "x").replace(/[{}^_\s]/g, "").length;
  }
  // Reparteix els termes en n línies com a molt, de llargada semblant.
  function agrupa(ts, n) {
    if (n <= 1 || ts.length <= 1) return [ts.join(" ")];
    const ll = ts.map(llargada), total = ll.reduce(function (a, b) { return a + b; }, 0);
    const out = [];
    let fila = [], acumulat = 0;
    ts.forEach(function (t, k) {
      if (fila.length && out.length < n - 1 && acumulat + ll[k] / 2 > total * (out.length + 1) / n) {
        out.push(fila.join(" ")); fila = [];
      }
      fila.push(t); acumulat += ll[k];
    });
    out.push(fila.join(" "));
    return out;
  }

  function renderitza(d, tex) {
    const tmp = document.createElement("span");
    window.katex.render(tex, tmp, { displayMode: true, throwOnError: false });
    if (tmp.querySelector(".katex-error") || !tmp.firstChild) return false;
    d.innerHTML = tmp.firstChild.innerHTML;
    return true;
  }
  const rati = function (d) { return d.clientWidth / d.scrollWidth; };
  const originals = new WeakMap(); // HTML de KaTeX original de cada fórmula, per tornar-hi
  const escoltant = new WeakSet();  // fórmules que ja tenen l'avís de final de desplaçament

  function ajustaUna(d) {
    if (!originals.has(d)) originals.set(d, d.innerHTML);
    else d.innerHTML = originals.get(d);
    d.style.fontSize = "";
    d.classList.remove("qz-desplaca", "qz-final", "qz-partida");
    if (!d.clientWidth || d.scrollWidth <= d.clientWidth) return;
    if (rati(d) < REDUCCIO_SUAU && window.katex) {
      const ann = d.querySelector('annotation[encoding="application/x-tex"]');
      const alternatives = ann ? parteix(ann.textContent) : [];
      // la primera alternativa que hi cap amb poca reducció o, si cap, la que hi queda més a prop
      let millor = null, rMillor = rati(d);
      for (let k = 0; k < alternatives.length; k++) {
        if (!renderitza(d, alternatives[k])) continue;
        const rk = rati(d);
        if (rk >= ACCEPTABLE) { millor = alternatives[k]; break; }
        if (rk > rMillor + 0.02) { millor = alternatives[k]; rMillor = rk; }
      }
      if (millor) { renderitza(d, millor); d.classList.add("qz-partida"); }
      else d.innerHTML = originals.get(d);
    }
    if (d.scrollWidth <= d.clientWidth) return;
    // reducció: primer la proporció que falta i després de 2 en 2 punts, per l'arrodoniment
    let mida = Math.max(REDUCCIO_MAX, Math.floor(rati(d) * 100) / 100);
    d.style.fontSize = mida + "em";
    while (d.scrollWidth > d.clientWidth && mida > REDUCCIO_MAX) {
      mida = Math.max(REDUCCIO_MAX, Math.round((mida - 0.02) * 100) / 100);
      d.style.fontSize = mida + "em";
    }
    if (d.scrollWidth <= d.clientWidth) return;
    d.classList.add("qz-desplaca");
    if (!escoltant.has(d)) {
      escoltant.add(d);
      d.addEventListener("scroll", function () {
        d.classList.toggle("qz-final", d.scrollLeft + d.clientWidth >= d.scrollWidth - 2);
      }, { passive: true });
    }
  }

  function ajusta(el) {
    (el || document).querySelectorAll(".katex-display").forEach(ajustaUna);
  }

  let espera = null, ampladaAnterior = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth === ampladaAnterior) return; // només canvis d'amplada (no la barra del mòbil)
    ampladaAnterior = window.innerWidth;
    clearTimeout(espera);
    espera = setTimeout(function () { ajusta(document); }, 150);
  });

  // Les fonts de KaTeX es baixen la primera vegada que es fan servir: fins aleshores les
  // fórmules es mesuren amb una font de reserva. Quan s'acaben de carregar, es torna a mesurar.
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener("loadingdone", function () { ajusta(document); });
  }

  window.QuizFormules = { ajusta: ajusta, parteix: parteix };
})();
