# Proves de cap a cap de la web renderitzada (docs/) amb Chrome sense finestra.
# Requereix: quarto render previ, paquet chromote i Chrome instal·lat.
# Executar des de l'arrel del projecte: Rscript scripts/prova_web.R [carpeta_captures]
# Obre les pàgines amb file:// (així també es comprova que funcionen sense servidor).

suppressPackageStartupMessages(library(chromote))
# En aquest ordinador Chrome no arrenca en mode headless; Edge sí.
edge <- "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
if (file.exists(edge) && !nzchar(Sys.getenv("CHROMOTE_CHROME"))) Sys.setenv(CHROMOTE_CHROME = edge)
# Les versions recents demanen un directori de dades propi en mode headless.
set_chrome_args(c(default_chrome_args(), paste0("--user-data-dir=", file.path(tempdir(), "chrome-prova"))))

args <- commandArgs(trailingOnly = TRUE)
captures <- if (length(args)) args[1] else NULL
if (!is.null(captures)) dir.create(captures, showWarnings = FALSE, recursive = TRUE)

url_de <- function(pagina) {
  p <- normalizePath(file.path("docs", pagina), winslash = "/")
  paste0("file:///", utils::URLencode(p))
}

fallades <- 0
comprova <- function(cond, msg) {
  if (isTRUE(cond)) cat("  ok   ", msg, "\n") else { cat("  FALLA", msg, "\n"); fallades <<- fallades + 1 }
}

b <- ChromoteSession$new(width = 1100, height = 900)
js <- function(code) {
  r <- b$Runtime$evaluate(code, returnByValue = TRUE, awaitPromise = TRUE)
  if (!is.null(r$exceptionDetails)) stop("Error JS: ", r$exceptionDetails$exception$description)
  invisible(r$result$value)
}
obre <- function(pagina) {
  p <- b$Page$loadEventFired(wait_ = FALSE)
  b$Page$navigate(url_de(pagina), wait_ = FALSE)
  b$wait_for(p)
  Sys.sleep(0.5)
}
captura <- function(nom, selector = "main") {
  if (is.null(captures)) return(invisible())
  invisible(b$screenshot(file.path(captures, nom), selector = selector, show = FALSE))
}

# Errors JS a la consola
errors_js <- character()
b$Runtime$exceptionThrown(callback_ = function(m) {
  errors_js <<- c(errors_js, m$exceptionDetails$exception$description)
})

# ---------------------------------------------------------------------------
cat("\n[1] Nucli (QuizCore) a test.html\n")
obre("test.html")
comprova(js("typeof window.BANC === 'object' && BANC.preguntes.length > 0"), "el banc es carrega amb file://")
comprova(js("typeof window.QuizCore === 'object'"), "QuizCore present")
comprova(js("typeof window.renderMathInElement === 'function'"), "KaTeX local carregat")

r <- js("(function(){
  const qs = BANC.preguntes.slice(0, 10);
  const per = {}; qs.forEach(q => per[q.id] = q);
  const its = qs.map((q, i) => ({ id: q.id, resposta: i < 7 ? q.correcta : (i < 9 ? (q.correcta + 1) % 4 : null) }));
  return QuizCore.puntua(its, per, 0.25);
})()")
comprova(r$encerts == 7 && r$errors == 2 && r$blancs == 1, "puntua: 7 encerts, 2 errors, 1 blanc")
comprova(abs(r$neta - 6.5) < 1e-9 && abs(r$nota - 6.5) < 1e-9, "puntua: neta 6,5 i nota 6,5")
comprova(abs(js("QuizCore.qualificaPart(20, 4, 25, 10)") - 7.6) < 1e-9, "qualificaPart(20, 4, 25, 10) = 7,6")
comprova(js("(function(){ const r = QuizCore.repartiment(25, {G1:6,G2:6,G3:5,G4:4,G5:7,G6:7}); return Object.values(r).reduce((a,b)=>a+b,0); })()") == 25,
         "repartiment suma el total")
comprova(js("QuizCore.filtra(BANC.preguntes, {temes:['E17'], tipus:['practica'], dificultats:['baixa','mitjana','alta']}).length") ==
           js("BANC.preguntes.filter(q => q.tema==='E17' && q.tipus==='practica').length"), "filtra per tema i tipus")
comprova(js("(function(){ const p = BANC.preguntes.filter(q => q.tema==='G01' || q.tema==='G02');
                         const t = QuizCore.mostreja(p, 10, 'tema'); const n1 = t.filter(q=>q.tema==='G01').length;
                         return n1 === 5 && t.length === 10; })()"), "mostreja reparteix igual entre temes")
comprova(js("(function(){ const q = BANC.preguntes.find(q => q.ordreFix); if (!q) return true;
                         for (let k=0;k<20;k++){ const it = QuizCore.preparaItems([q], true)[0]; if (it.ordre.join()!=='0,1,2,3') return false; } return true; })()"),
         "ordre_fix: les opcions no es barregen")
for (mida in c("complet", "reduit")) {
  r <- js(sprintf("(function(){ const s = QuizCore.muntaSimulacre(BANC, '%s');
                    const ids = s.flatMap(x => x.preguntes.map(q => q.id));
                    const ok = s.every(x => x.preguntes.every(q => q.part === x.part.part && (!x.part.tipus || q.tipus === x.part.tipus)));
                    return { n: s.map(x => x.preguntes.length), unics: new Set(ids).size === ids.length, ok: ok }; })()", mida))
  esperat <- if (mida == "complet") c(25, 30, 45) else c(10, 12, 18)
  comprova(identical(as.numeric(unlist(r$n)), esperat) && r$unics && r$ok,
           paste0("simulacre ", mida, ": ", paste(unlist(r$n), collapse = "/"), ", sense repetides i de la part correcta"))
}

# ---------------------------------------------------------------------------
cat("\n[2] Configurador\n")
total <- js("BANC.preguntes.length")
comprova(grepl(paste0(total, "</strong> preguntes disponibles"), js("document.querySelector('.qz-disponibles').innerHTML")),
         paste("disponibles inicials =", total))
captura("01_configuracio.png")
js("document.querySelector('#abast-general').click()")
n_gen <- js("BANC.preguntes.filter(q => q.part === 'general').length")
comprova(grepl(paste0(n_gen, "</strong> preguntes"), js("document.querySelector('.qz-disponibles').innerHTML")),
         paste("abast part general =", n_gen))
comprova(js("document.querySelector('[data-fila-tipus]').hidden === true"), "la fila de tipus s'amaga a la part general")
js("document.querySelector('#abast-especific').click()")
js("document.querySelector('[data-accio=cap]').click()")
comprova(js("document.querySelector('[data-accio=comenca]').disabled"), "sense temes, el botó està desactivat")
js("(function(){ const c = document.querySelector('input[data-tema=E17]'); c.checked = true; c.dispatchEvent(new Event('change', {bubbles:true})); })()")
n17 <- js("BANC.preguntes.filter(q => q.tema === 'E17').length")
comprova(grepl(paste0(n17, "</strong> preguntes"), js("document.querySelector('.qz-disponibles').innerHTML")), paste("només E17 =", n17))
comprova(js("document.querySelector('input[data-bloc=E2]').indeterminate"), "el bloc E2 queda indeterminat")

# ---------------------------------------------------------------------------
cat("\n[3] Test de 10 preguntes amb correcció immediata\n")
js("(function(){ const i = document.querySelector('[data-camp=n]'); i.value = 10; i.dispatchEvent(new Event('input', {bubbles:true})); })()")
js("document.querySelector('[data-accio=comenca]').click()")
Sys.sleep(0.3)
comprova(js("!!document.querySelector('.qz-pregunta')"), "es mostra la primera pregunta")
# Respon: 7 correctes, 2 errors, 1 en blanc (la darrera)
for (i in 0:9) {
  if (i == 9) {
    js("document.querySelector('[data-accio=blanc]').click()")
  } else {
    js(sprintf("(function(){ const st = JSON.parse(sessionStorage.getItem('web-tests-907:test'));
                 const it = st.items[st.i]; const q = BANC.preguntes.find(x => x.id === it.id);
                 const v = %s ? q.correcta : (q.correcta + 1) %% 4;
                 const inp = document.querySelector('input[name=opcio][value=\"' + v + '\"]'); inp.click(); })()",
               if (i < 7) "true" else "false"))
    js("document.querySelector('[data-accio=comprova]').click()")
  }
  Sys.sleep(0.15)
  if (i == 0) {
    comprova(js("!!document.querySelector('.qz-feedback .qz-explicacio')"), "retroacció i explicació després de comprovar")
    comprova(js("document.querySelectorAll('.qz-pregunta .katex').length > 0") ||
               !js("/\\$|\\\\\\(|\\\\\\[/.test(document.querySelector('.qz-pregunta').textContent)"),
             "les fórmules es renderitzen amb KaTeX")
  }
  if (i == 7) captura("02_pregunta_error.png")
  if (i < 9) js("document.querySelector('[data-accio=seguent]').click()") else js("document.querySelector('[data-accio=finalitza]').click()")
  Sys.sleep(0.15)
}
Sys.sleep(0.3)
comprova(js("!!document.querySelector('.qz-resultats')"), "es mostren els resultats")
nota <- js("document.querySelector('.qz-tile-hero .qz-tile-valor').textContent")
comprova(nota == "6,50", paste("nota mostrada:", nota))
comprova(grepl("6,50", js("document.querySelector('.qz-formula').textContent")), "fórmula: neta 6,50")
comprova(js("document.querySelectorAll('.qz-rev').length") == 10, "revisió amb 10 preguntes")
captura("03_resultats.png")
js("document.querySelector('[data-filtre=fallades]').click()")
comprova(js("document.querySelectorAll('.qz-rev:not([hidden])').length") == 3, "filtre errors i blancs: 3")
js("document.querySelector('[data-accio=repeteix]').click()")
Sys.sleep(0.2)
comprova(js("JSON.parse(sessionStorage.getItem('web-tests-907:test')).items.length") == 3, "repeteix errors i blancs: test de 3")

# ---------------------------------------------------------------------------
cat("\n[4] Test desat a la sessió\n")
obre("test.html")
comprova(js("!document.querySelector('.qz-reprendre').hidden"), "després de recarregar, s'ofereix continuar el test")
js("document.querySelector('[data-reprendre=si]').click()")
Sys.sleep(0.2)
comprova(js("!!document.querySelector('.qz-pregunta')"), "es reprèn el test")

# ---------------------------------------------------------------------------
cat("\n[5] Correcció al final\n")
js("sessionStorage.clear()")
obre("test.html")
js("document.querySelector('input[name=correccio][value=final]').click()")
js("document.querySelector('[data-accio=comenca]').click()")
Sys.sleep(0.2)
js("document.querySelector('input[name=opcio][value=\"0\"]').click()")
comprova(js("!document.querySelector('.qz-feedback')"), "no es mostra la correcció abans d'acabar")
js("document.querySelector('[data-accio=marca]').click()")
comprova(js("document.querySelector('.qz-cela-actual').classList.contains('qz-cela-marcada')"), "marca per revisar")
js("window.confirm = () => true")
js("document.querySelector('[data-accio=finalitza]').click()")
Sys.sleep(0.3)
comprova(js("!!document.querySelector('.qz-resultats')"), "finalitza amb preguntes en blanc")
comprova(js("Number(document.querySelector('.qz-tile-blanc .qz-tile-valor').textContent.replace(/\\D/g,''))") == 9, "9 en blanc")

# ---------------------------------------------------------------------------
cat("\n[6] Simulacre reduït\n")
js("sessionStorage.clear()")
obre("simulacre.html")
captura("04_simulacre_opcions.png")
js("document.querySelector('#mida-reduit').click()")
js("document.querySelector('.qz-config button[type=submit]').click()")
Sys.sleep(0.3)
comprova(js("JSON.parse(sessionStorage.getItem('web-tests-907:simulacre')).items.length") == 40, "40 preguntes")
comprova(js("document.querySelectorAll('.qz-mapa-part').length") == 3, "mapa agrupat en 3 parts")
# respon totes les de la part comuna bé, i la resta en blanc
js("(function(){ const st = JSON.parse(sessionStorage.getItem('web-tests-907:simulacre'));
                 st.items.forEach(it => { if (it.part === 'comuna') it.resposta = BANC.preguntes.find(q => q.id === it.id).correcta; });
                 sessionStorage.setItem('web-tests-907:simulacre', JSON.stringify(st)); })()")
obre("simulacre.html")
js("document.querySelector('[data-reprendre=si]').click()")
Sys.sleep(0.2)
js("window.confirm = () => true")
js("document.querySelector('[data-accio=finalitza]').click()")
Sys.sleep(0.3)
comprova(js("document.querySelectorAll('.qz-resultats table')[0].querySelectorAll('tbody tr').length") == 3, "taula de 3 parts")
ver <- js("document.querySelector('.qz-veredicte').textContent")
comprova(grepl("NO APTE", ver) && grepl("10,00 punts", ver), paste("veredicte:", ver))
captura("05_simulacre_resultats.png")

# ---------------------------------------------------------------------------
cat("\n[7] Altres pàgines\n")
obre("com-funciona.html")
comprova(js("document.querySelectorAll('main .katex').length") >= 4, "les fórmules de Com funciona es renderitzen")
obre("temari.html")
comprova(js("document.querySelectorAll('table.taula-temari tbody tr').length") == 85, "el temari té 85 files")
obre("index.html")
captura("06_inici.png")

# ---------------------------------------------------------------------------
cat("\n[8] Publicació\n")
pagines <- list.files("docs", pattern = "\\.html$", full.names = TRUE)
noindex <- vapply(pagines, function(p) any(grepl('name="robots" content="noindex, nofollow"', readLines(p, warn = FALSE), fixed = TRUE)), logical(1))
comprova(all(noindex), sprintf("totes les pàgines porten noindex (%d de %d)", sum(noindex), length(pagines)))
comprova(file.exists("docs/.nojekyll"), "hi ha docs/.nojekyll")

# ---------------------------------------------------------------------------
cat("\n[9] Mòbil\n")
b$Emulation$setDeviceMetricsOverride(width = 390, height = 844, deviceScaleFactor = 2, mobile = TRUE)
for (p in c("index.html", "temari.html", "com-funciona.html")) {
  obre(p)
  comprova(js("document.documentElement.scrollWidth <= window.innerWidth + 1"), paste("sense desbordament horitzontal al mòbil:", p))
}
obre("test.html")
captura("07_mobil_configuracio.png", "body")
js("document.querySelector('[data-accio=comenca]').click()")
Sys.sleep(0.3)
comprova(js("document.documentElement.scrollWidth <= window.innerWidth + 1"), "sense desbordament horitzontal al mòbil: pregunta")
captura("08_mobil_pregunta.png", "body")
# fórmules massa amples: es parteixen per les relacions o pels separadors (assets/app/formules.js)
parts <- js("[QuizFormules.parteix('a=b+c=d')[0], QuizFormules.parteix('x=1,\\\\qquad y=2')[0],
              QuizFormules.parteix('x = 1 \\\\text{ i } y = 2').length, QuizFormules.parteix('\\\\left(1-\\\\frac12\\\\right)=\\\\frac12=0{,}5')[0]]")
comprova(identical(parts[[1]], "\\begin{aligned}a &= b+c\\\\&= d\\end{aligned}"), "una cadena d'igualtats es parteix en línies alineades")
comprova(identical(parts[[2]], "\\begin{gathered}x=1,\\\\y=2\\end{gathered}"), "una llista separada per \\qquad es parteix en línies")
comprova(identical(parts[[3]], 0L), "dues igualtats unides per un connector no es parteixen")
comprova(identical(parts[[4]], "\\begin{aligned}\\left(1-\\frac12\\right) &= \\frac12\\\\&= 0{,}5\\end{aligned}"), "\\left( … \\right) no confon la partició")
js("sessionStorage.clear()"); obre("simulacre.html")
js("document.querySelector('#mida-reduit').click()"); js("document.querySelector('.qz-config button[type=submit]').click()"); Sys.sleep(0.4)
js("window.confirm = () => true"); js("document.querySelector('[data-accio=finalitza]').click()"); Sys.sleep(0.6)
comprova(js("document.documentElement.scrollWidth <= window.innerWidth + 1"), "sense desbordament horitzontal al mòbil: resultats del simulacre")

comprova(length(errors_js) == 0, paste("cap error JS a la consola", if (length(errors_js)) paste(":", errors_js[1]) else ""))
b$close()
cat("\n", if (fallades == 0) "TOTES LES PROVES SUPERADES" else paste(fallades, "PROVES FALLADES"), "\n")
quit(status = if (fallades == 0) 0 else 1)
