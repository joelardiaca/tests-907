# Valida el banc de preguntes i genera els fitxers que fa servir la web.
#   dades/banc.js       window.BANC = {...}
#   _generat/resum.md   recomptes per a la portada
#   _generat/temari.md  taula de temes
#   banc/ESTAT.md       estat del banc per tema (per reprendre la feina)
# Executar des de l'arrel del projecte: Rscript scripts/construir_banc.R
# Quarto també l'executa abans de renderitzar (pre-render).

source("scripts/comu.R")
suppressPackageStartupMessages({
  library(jsonlite)
  library(commonmark)
})

OBJECTIU <- 50
TIPUS <- c("teorica", "practica")
DIFICULTATS <- c("baixa", "mitjana", "alta")
FONTS <- c("apunts", "test2024", "nova")
REVISIO <- c("pendent", "revisada")

PROHIBITS <- c(
  "En aplicar la normativa vigent",
  "en els termes previstos per la normativa aplicable",
  "d’acord amb el règim general aplicable",
  "Assenyaleu l’opció que",
  "Les alternatives restants alteren",
  "Cal retenir el concepte i el límit",
  "Solucionari",
  "docs\\.google\\.com",
  "forms\\.gle",
  "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}"
)
# DEPENEN_ORDRE és a comu.R

errors <- character()
avisos <- character()
err <- function(id, msg) errors <<- c(errors, paste0("[", id, "] ", msg))
avis <- function(id, msg) avisos <<- c(avisos, paste0("[", id, "] ", msg))

# --- Text: marcatge lleuger -> HTML, protegint codi i fórmules ----------------------
PAT_CODI <- regex("```.*?```|`[^`\n]+`", dotall = TRUE)
PAT_MATH <- regex("\\\\\\[.+?\\\\\\]|\\\\\\(.+?\\\\\\)|(?<!\\\\)\\$.+?(?<!\\\\)\\$", dotall = TRUE)

escapa_html <- function(s) {
  s <- str_replace_all(s, "&", "&amp;")
  s <- str_replace_all(s, "<", "&lt;")
  str_replace_all(s, ">", "&gt;")
}

protegeix <- function(s, patro, prefix) {
  trobats <- str_extract_all(s, patro)[[1]]
  for (k in seq_along(trobats)) {
    s <- str_replace(s, fixed(trobats[k]), sprintf("%s%04dZ", prefix, k))
  }
  list(s = s, trobats = trobats)
}

a_html <- function(s, en_linia = FALSE) {
  if (is.null(s) || !nzchar(s)) return("")
  pc <- protegeix(s, PAT_CODI, "QXCODI")
  pm <- protegeix(pc$s, PAT_MATH, "QXMATH")
  t <- pm$s
  for (k in seq_along(pc$trobats)) t <- str_replace(t, fixed(sprintf("QXCODI%04dZ", k)), pc$trobats[k])
  if (en_linia) {
    # Una opció mai és una llista: «13.» o «- text» a l'inici no han de fer <ol>/<ul>.
    t <- str_replace(t, "^(\\s*)(\\d{1,9})([.)])(?=\\s|$)", "\\1\\2\\\\\\3")
    t <- str_replace(t, "^(\\s*)([-*+])(?=\\s)", "\\1\\\\\\2")
  }
  h <- markdown_html(t, extensions = c("table", "strikethrough"), smart = FALSE)
  for (k in seq_along(pm$trobats)) {
    h <- str_replace(h, fixed(sprintf("QXMATH%04dZ", k)), escapa_html(pm$trobats[k]))
  }
  h <- str_trim(h)
  if (en_linia) {
    # un sol paràgraf -> sense <p>
    if (str_count(h, "<p>") == 1 && str_detect(h, "^<p>.*</p>$")) {
      h <- str_replace_all(h, "^<p>|</p>$", "")
    }
  }
  h
}

# Comprovacions del text (fora de codi i fórmules)
text_sense_math <- function(s) {
  s <- str_replace_all(s, PAT_CODI, " ")
  str_replace_all(s, PAT_MATH, " ")
}
comprova_text <- function(id, camp, s) {
  for (p in PROHIBITS) if (str_detect(s, regex(p, ignore_case = TRUE))) err(id, paste0(camp, ": text prohibit («", p, "»)"))
  nm <- str_replace_all(s, PAT_CODI, " ")
  n_dolars <- str_count(nm, "(?<!\\\\)\\$")
  if (n_dolars %% 2 != 0) err(id, paste0(camp, ": nombre senar de $"))
  resta <- text_sense_math(s)
  cmds <- unique(str_extract_all(resta, "\\\\[A-Za-z]+")[[1]])
  if (length(cmds)) avis(id, paste0(camp, ": ordres LaTeX fora de fórmula: ", paste(cmds, collapse = " ")))
}

# --- Lectura i validació --------------------------------------------------------------
temes <- llegeix_temes()
tema_per_id <- setNames(temes$temes, vapply(temes$temes, `[[`, "", "id"))
bloc_per_id <- setNames(temes$blocs, vapply(temes$blocs, `[[`, "", "id"))

fitxers <- c(sort(list.files("banc/general", "\\.yml$", full.names = TRUE)),
             sort(list.files("banc/especific", "\\.yml$", full.names = TRUE)))

trigrames <- function(s) {
  w <- str_split(str_squish(str_to_lower(str_replace_all(s, "[^\\p{L}\\p{N} ]", " "))), " ")[[1]]
  if (length(w) < 3) return(w)
  paste(w[-c(length(w) - 1, length(w))], w[-c(1, length(w))], w[-c(1, 2)])
}

preguntes <- list()
ids_vistos <- character()
for (f in fitxers) {
  y <- tryCatch(llegeix_yaml(f), error = function(e) { err(basename(f), paste("YAML invàlid:", conditionMessage(e))); NULL })
  if (is.null(y)) next
  tid <- sprintf("%s%02d", if (identical(y$part, "general")) "G" else "E", as.integer(y$tema))
  t <- tema_per_id[[tid]]
  if (is.null(t)) { err(basename(f), "tema/part desconeguts"); next }
  if (!identical(paste0(tid, ".yml"), basename(f))) err(basename(f), paste("el nom del fitxer no correspon al tema", tid))
  if (!identical(y$bloc, t$bloc)) err(basename(f), paste("bloc", y$bloc, "≠", t$bloc))
  tris <- list()
  for (q in y$preguntes) {
    id <- if (is.null(q$id)) "(sense id)" else q$id
    if (!str_detect(id, paste0("^", tid, "-\\d{3}$"))) err(id, paste("id no vàlid per al tema", tid))
    if (id %in% ids_vistos) err(id, "id duplicat")
    ids_vistos <- c(ids_vistos, id)
    for (camp in c("tipus", "dificultat", "font", "enunciat", "opcions", "correcta", "explicacio")) {
      if (is.null(q[[camp]])) err(id, paste("falta el camp", camp))
    }
    if (!is.null(q$tipus) && !q$tipus %in% TIPUS) err(id, paste("tipus no vàlid:", q$tipus))
    if (identical(t$part, "general") && identical(q$tipus, "practica")) err(id, "la part general no té pràctiques")
    if (!is.null(q$dificultat) && !q$dificultat %in% DIFICULTATS) err(id, paste("dificultat no vàlida:", q$dificultat))
    if (!is.null(q$font) && !q$font %in% FONTS) err(id, paste("font no vàlida:", q$font))
    if (!is.null(q$revisio) && !q$revisio %in% REVISIO) err(id, paste("revisio no vàlida:", q$revisio))
    if (!is.null(q$correcta) && !q$correcta %in% LLETRES) err(id, paste("correcta ha de ser A-D:", q$correcta))
    ops <- unlist(q$opcions)
    if (length(ops) != 4) {
      err(id, paste("ha de tenir 4 opcions i en té", length(ops)))
    } else {
      if (any(!nzchar(str_trim(ops)))) err(id, "opció buida")
      if (anyDuplicated(str_to_lower(str_squish(ops)))) err(id, "opcions repetides")
      if (any(str_detect(ops, DEPENEN_ORDRE)) && !es_cert(q$ordre_fix)) {
        err(id, "una opció depèn de l'ordre (totes/cap de les anteriors…): cal ordre_fix: true o reformular-la")
      }
    }
    if (!is.null(q$enunciat) && nchar(q$enunciat) < 15) err(id, "enunciat massa curt")
    if (!is.null(q$explicacio) && nchar(q$explicacio) < 40) err(id, "explicació massa curta")
    for (camp in c("enunciat", "explicacio")) if (!is.null(q[[camp]])) comprova_text(id, camp, q[[camp]])
    for (o in ops) comprova_text(id, "opció", o)
    tris[[id]] <- trigrames(paste(q$enunciat, paste(ops, collapse = " ")))
    preguntes[[length(preguntes) + 1]] <- list(
      id = id, tema = tid, part = t$part, bloc = t$bloc,
      tipus = q$tipus, dificultat = q$dificultat, font = q$font,
      ordre_fix = es_cert(q$ordre_fix), revisio = if (is.null(q$revisio)) "revisada" else q$revisio,
      subtema = q$subtema, referencia = q$referencia,
      enunciat = q$enunciat, opcions = ops, correcta = q$correcta, explicacio = q$explicacio
    )
  }
  # quasi-duplicats dins del tema
  ids <- names(tris)
  if (length(ids) > 1) {
    for (i in seq_along(ids)) for (j in seq_along(ids)) {
      if (j <= i) next
      a <- tris[[i]]; b <- tris[[j]]
      if (!length(a) || !length(b)) next
      jac <- length(intersect(a, b)) / length(union(a, b))
      if (jac > 0.8) avis(ids[i], paste0("quasi-duplicat de ", ids[j], " (", round(jac, 2), ")"))
    }
  }
}

# --- Informe de validació ------------------------------------------------------------
if (length(avisos)) {
  cat("AVISOS (", length(avisos), "):\n", paste0("  ", head(avisos, 60), collapse = "\n"), "\n", sep = "")
  if (length(avisos) > 60) cat("  … i ", length(avisos) - 60, " més\n", sep = "")
}
if (length(errors)) {
  cat("ERRORS (", length(errors), "):\n", paste0("  ", head(errors, 100), collapse = "\n"), "\n", sep = "")
  stop("El banc té errors: no s'ha generat res.", call. = FALSE)
}

# --- Taules de recompte ---------------------------------------------------------------
df <- data.frame(
  id = vapply(preguntes, `[[`, "", "id"),
  tema = vapply(preguntes, `[[`, "", "tema"),
  part = vapply(preguntes, `[[`, "", "part"),
  bloc = vapply(preguntes, `[[`, "", "bloc"),
  tipus = vapply(preguntes, `[[`, "", "tipus"),
  dificultat = vapply(preguntes, `[[`, "", "dificultat"),
  font = vapply(preguntes, `[[`, "", "font"),
  revisio = vapply(preguntes, `[[`, "", "revisio"),
  correcta = vapply(preguntes, `[[`, "", "correcta"),
  stringsAsFactors = FALSE
)
n_de <- function(d, col, val) sum(d[[col]] == val)

# Avís de repartiment de dificultat (temes amb prou preguntes)
for (tid in unique(df$tema)) {
  d <- df[df$tema == tid, ]
  if (nrow(d) >= 30) {
    p <- table(factor(d$dificultat, DIFICULTATS)) / nrow(d)
    if (any(p < 0.10 | p > 0.60)) {
      cat("AVÍS [", tid, "] repartiment de dificultat poc equilibrat: ",
          paste(names(p), sprintf("%.0f%%", 100 * p), collapse = ", "), "\n", sep = "")
    }
  }
}

# --- dades/banc.js ---------------------------------------------------------------------
pj <- lapply(preguntes, function(q) {
  list(
    id = q$id, tema = q$tema, part = q$part, bloc = q$bloc,
    tipus = q$tipus, dificultat = q$dificultat, font = q$font,
    ordreFix = q$ordre_fix,
    subtema = if (is.null(q$subtema)) NULL else q$subtema,
    referencia = if (is.null(q$referencia)) NULL else q$referencia,
    enunciat = a_html(q$enunciat),
    opcions = vapply(q$opcions, a_html, "", en_linia = TRUE, USE.NAMES = FALSE),
    correcta = match(q$correcta, LLETRES) - 1L,
    explicacio = a_html(q$explicacio)
  )
})
for (q in pj) {
  if (any(str_detect(q$opcions, "<(ol|ul|h[1-6]|blockquote|pre)\\b"))) {
    stop("[", q$id, "] una opció s'ha convertit en un bloc HTML (llista, títol…): revisa'n l'inici.")
  }
}
tj <- lapply(temes$temes, function(t) {
  list(id = t$id, part = t$part, numero = t$numero, bloc = t$bloc, titol = t$titol,
       oficial = t$oficial, n = sum(df$tema == t$id))
})
bj <- lapply(temes$blocs, function(b) {
  ts <- Filter(function(t) t$bloc == b$id, temes$temes)
  list(id = b$id, part = b$part, nom = b$nom,
       nomOficial = if (is.null(b$nom_oficial)) NULL else b$nom_oficial,
       temes = vapply(ts, `[[`, "", "id"))
})
generat <- format(Sys.time(), "%Y-%m-%d %H:%M")
banc <- list(generat = generat, blocs = bj, temes = tj, preguntes = pj)
js <- paste0("// Fitxer generat per scripts/construir_banc.R. No l'editeu a mà.\n",
             "window.BANC = ", toJSON(banc, auto_unbox = TRUE, null = "null"), ";\n")
dir.create("dades", showWarnings = FALSE)
con <- file("dades/banc.js", open = "w", encoding = "UTF-8"); writeLines(js, con); close(con)

# --- _generat/resum.md -----------------------------------------------------------------
fila_resum <- function(nom, d) {
  sprintf("| %s | %d | %d | %d | %d |", nom, nrow(d),
          n_de(d, "dificultat", "baixa"), n_de(d, "dificultat", "mitjana"), n_de(d, "dificultat", "alta"))
}
resum <- c(
  "| | Preguntes | Baixa | Mitjana | Alta |",
  "|---|---:|---:|---:|---:|",
  fila_resum("Part general", df[df$part == "general", ]),
  fila_resum("Part específica · teòriques", df[df$part == "especific" & df$tipus == "teorica", ]),
  fila_resum("Part específica · pràctiques", df[df$part == "especific" & df$tipus == "practica", ]),
  fila_resum("**Total**", df),
  "",
  sprintf(": Contingut del banc (actualitzat el %s) {.striped}", generat)
)
dir.create("_generat", showWarnings = FALSE)
con <- file("_generat/resum.md", open = "w", encoding = "UTF-8"); writeLines(resum, con); close(con)

# --- _generat/temari.md ------------------------------------------------------------------
tm <- character()
for (b in temes$blocs) {
  ts <- Filter(function(t) t$bloc == b$id, temes$temes)
  nums <- vapply(ts, `[[`, 0L, "numero")
  part_nom <- if (b$part == "general") "Part general" else "Part específica"
  tm <- c(tm, sprintf("## %s · %s {#bloc-%s}", b$id, b$nom, b$id), "",
          sprintf("%s, temes %d–%d.%s", part_nom, min(nums), max(nums),
                  if (!is.null(b$nom_oficial)) paste0(" Nom oficial del bloc: *", b$nom_oficial, "*.") else ""),
          "")
  esp <- b$part == "especific"
  tm <- c(tm, if (esp) "| Tema | Títol | Total | Baixa | Mitjana | Alta | Teòriques | Pràctiques |" else
                "| Tema | Títol | Total | Baixa | Mitjana | Alta |",
          if (esp) "|---:|---|---:|---:|---:|---:|---:|---:|" else "|---:|---|---:|---:|---:|---:|")
  for (t in ts) {
    d <- df[df$tema == t$id, ]
    titol <- sprintf("**%s**<br><span class=\"oficial\">%s</span>", t$titol, t$oficial)
    fila <- sprintf("| %d | %s | %d | %d | %d | %d |", t$numero, titol, nrow(d),
                    n_de(d, "dificultat", "baixa"), n_de(d, "dificultat", "mitjana"), n_de(d, "dificultat", "alta"))
    if (esp) fila <- paste0(fila, sprintf(" %d | %d |", n_de(d, "tipus", "teorica"), n_de(d, "tipus", "practica")))
    tm <- c(tm, fila)
  }
  tm <- c(tm, "", ": {.striped .taula-temari}", "")
}
con <- file("_generat/temari.md", open = "w", encoding = "UTF-8"); writeLines(tm, con); close(con)

# --- banc/ESTAT.md ---------------------------------------------------------------------------
es <- c(
  "# Estat del banc de preguntes",
  "",
  sprintf("Generat automàticament per `scripts/construir_banc.R` el %s. No l'editeu a mà:", generat),
  "les notes de seguiment van a `banc/REGISTRE.md`.",
  "",
  sprintf("- Total: **%d** preguntes (objectiu inicial: %d per tema, %d en total).",
          nrow(df), OBJECTIU, OBJECTIU * length(temes$temes)),
  sprintf("- Per font: apunts %d · test2024 %d · nova %d.",
          n_de(df, "font", "apunts"), n_de(df, "font", "test2024"), n_de(df, "font", "nova")),
  sprintf("- Per dificultat: baixa %d · mitjana %d · alta %d.",
          n_de(df, "dificultat", "baixa"), n_de(df, "dificultat", "mitjana"), n_de(df, "dificultat", "alta")),
  sprintf("- Pendents de revisió: %d.", n_de(df, "revisio", "pendent")),
  sprintf("- Posició de la correcta: A %d · B %d · C %d · D %d.",
          n_de(df, "correcta", "A"), n_de(df, "correcta", "B"), n_de(df, "correcta", "C"), n_de(df, "correcta", "D")),
  "",
  "| Tema | Títol | Total | Falten | Apunts | Test 2024 | Noves | B/M/A | T/P | Pendents |",
  "|---|---|---:|---:|---:|---:|---:|---|---|---:|"
)
for (t in temes$temes) {
  d <- df[df$tema == t$id, ]
  es <- c(es, sprintf("| %s | %s | %d | %d | %d | %d | %d | %d/%d/%d | %d/%d | %d |",
                      t$id, t$titol, nrow(d), max(0, OBJECTIU - nrow(d)),
                      n_de(d, "font", "apunts"), n_de(d, "font", "test2024"), n_de(d, "font", "nova"),
                      n_de(d, "dificultat", "baixa"), n_de(d, "dificultat", "mitjana"), n_de(d, "dificultat", "alta"),
                      n_de(d, "tipus", "teorica"), n_de(d, "tipus", "practica"),
                      n_de(d, "revisio", "pendent")))
}
con <- file("banc/ESTAT.md", open = "w", encoding = "UTF-8"); writeLines(es, con); close(con)

cat(sprintf("Banc correcte: %d preguntes, %d temes. Generats dades/banc.js, _generat/*.md i banc/ESTAT.md.\n",
            nrow(df), length(unique(df$tema))))
