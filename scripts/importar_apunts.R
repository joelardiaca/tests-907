# Importa les 850 preguntes dels apunts (Apunts 907/preguntes_*.tex) al banc YAML.
# S'executa una sola vegada: després els YAML són la font i s'editen a mà.
# Si un fitxer de tema ja existeix NO es sobreescriu (per no perdre feina),
# llevat que s'executi amb l'argument --forca.
# Executar des de l'arrel del projecte: Rscript scripts/importar_apunts.R

source("scripts/comu.R")

args <- commandArgs(trailingOnly = TRUE)
forca <- "--forca" %in% args

apunts <- "../Apunts 907"
fitxers <- list(
  list(f = "preguntes_general_1_12.tex", part = "general"),
  list(f = "preguntes_general_13_21.tex", part = "general"),
  list(f = "preguntes_general_22_35.tex", part = "general"),
  list(f = "preguntes_especific_01_16.tex", part = "especific"),
  list(f = "preguntes_especific_17_33.tex", part = "especific"),
  list(f = "preguntes_especific_34_50.tex", part = "especific")
)

temes <- llegeix_temes()
tema_info <- function(part, n) {
  for (t in temes$temes) if (t$part == part && t$numero == n) return(t)
  stop("tema desconegut ", part, " ", n)
}

# --- Neteja dels artefactes de la reescriptura automàtica ------------------------
neteja_artefactes <- function(s) {
  s <- str_replace_all(s, "\\\\textit\\{Assenyaleu l’opció que \\\\textbf\\{no\\} contradiu el règim jurídic aplicable\\.\\}", "")
  s <- str_replace_all(s, "\\.(,\\s*(en els termes previstos per la normativa aplicable|d’acord amb el règim general aplicable))+", ".")
  s <- str_replace_all(s, "\\s*Les alternatives restants alteren el subjecte, el pressupòsit, el termini o l’efecte jurídic i, per això, no resolen correctament el cas plantejat\\.", "")
  s <- str_replace_all(s, "\\s*Cal retenir el concepte i el límit que fixa la norma citada\\.", "")
  s <- str_replace_all(s, "En aplicar la normativa vigent,\\s*", "")
  s
}

# --- Lectura d'un fitxer de preguntes ----------------------------------------------
llegeix_fitxer <- function(def) {
  x <- readLines(file.path(apunts, def$f), encoding = "UTF-8", warn = FALSE)
  x <- x[seq(grep("\\\\begin\\{document\\}", x)[1], length(x))]
  isol <- grep("^\\\\chapter\\{Solucionari\\}", x)[1]
  preg <- x[seq_len(isol - 1)]
  sol <- x[seq(isol, length(x))]

  # Capítol inicial
  ini <- as.integer(str_match(paste(preg, collapse = "\n"), "\\\\setcounter\\{chapter\\}\\{(\\d+)\\}")[, 2])
  if (is.na(ini)) ini <- 0

  # Recorregut línia a línia per saber tema i secció de cada pregunta
  tema <- ini; seccio <- "teorica"; dins <- FALSE; buf <- character(); res <- list()
  for (l in preg) {
    if (!dins) {
      if (str_detect(l, "^\\\\(temacomu|chapter)\\{")) { tema <- tema + 1; seccio <- "teorica"; next }
      if (str_detect(l, "^\\\\section\\{Preguntes teòriques\\}")) { seccio <- "teorica"; next }
      if (str_detect(l, "^\\\\section\\{Preguntes pràctiques\\}")) { seccio <- "practica"; next }
      if (str_detect(l, "^\\\\begin\\{pregunta\\}")) { dins <- TRUE; buf <- l; next }
    } else {
      buf <- c(buf, l)
      if (str_detect(l, "^\\\\end\\{pregunta\\}")) {
        res[[length(res) + 1]] <- list(tema = tema, tipus = seccio, cos = paste(buf, collapse = "\n"))
        dins <- FALSE
      }
    }
  }

  # Solucionari: \paragraph{Pregunta \ref{LABEL}. Resposta X.} + explicació
  st <- paste(sol, collapse = "\n")
  st <- str_replace_all(st, "\\\\addcontentsline\\{toc\\}\\{section\\}\\s*\\{[^}]*\\}", "")
  st <- str_replace_all(st, "\\\\section\\*\\{[^}]*\\}", "")
  st <- str_replace_all(st, "\\\\chapter\\{Solucionari\\}", "")
  st <- str_replace_all(st, "\\\\(backmatter|end\\{document\\})", "")
  pat <- "\\\\paragraph\\{Pregunta\\s*\\\\ref\\{([^}]+)\\}\\.\\s*Resposta\\s*([A-D])\\.\\s*\\}"
  loc <- str_locate_all(st, pat)[[1]]
  caps <- str_match_all(st, pat)[[1]]
  sols <- list()
  for (i in seq_len(nrow(loc))) {
    fi <- if (i < nrow(loc)) loc[i + 1, 1] - 1 else nchar(st)
    sols[[caps[i, 2]]] <- list(resp = caps[i, 3], expl = str_sub(st, loc[i, 2] + 1, fi))
  }

  lapply(res, function(r) {
    cos <- r$cos
    titol <- str_match(cos, "^\\\\begin\\{pregunta\\}\\{([^}]*)\\}")[, 2]
    label <- str_match(cos, "\\\\label\\{([^}]+)\\}")[, 2]
    cos <- str_replace(cos, "^\\\\begin\\{pregunta\\}\\{[^}]*\\}", "")
    cos <- str_replace(cos, "\\\\end\\{pregunta\\}\\s*$", "")
    m <- str_match(cos, regex("^(.*?)\\\\begin\\{opcions\\}(.*?)\\\\end\\{opcions\\}(.*)$", dotall = TRUE))
    if (is.na(m[1, 1])) stop("sense opcions: ", label)
    enun <- paste(m[1, 2], m[1, 4], sep = "\n\n")
    ops <- str_split(m[1, 3], "\\\\item\\b")[[1]][-1]
    if (length(ops) != 4) stop("no té 4 opcions: ", label)
    s <- sols[[label]]
    if (is.null(s)) stop("sense solució: ", label)
    list(
      tema = r$tema, tipus = r$tipus, label = label,
      subtema = latex_a_marcatge(neteja_artefactes(titol)),
      enunciat = latex_a_marcatge(neteja_artefactes(enun)),
      opcions = vapply(ops, function(o) latex_a_marcatge(neteja_artefactes(o)), character(1), USE.NAMES = FALSE),
      correcta = s$resp,
      explicacio = latex_a_marcatge(neteja_artefactes(s$expl))
    )
  })
}

# --- Execució ------------------------------------------------------------------------
total <- 0
for (def in fitxers) {
  qs <- llegeix_fitxer(def)
  per_tema <- split(qs, vapply(qs, `[[`, numeric(1), "tema"))
  for (nt in names(per_tema)) {
    t <- tema_info(def$part, as.integer(nt))
    dir <- if (def$part == "general") "banc/general" else "banc/especific"
    fitxer <- file.path(dir, paste0(t$id, ".yml"))
    if (file.exists(fitxer) && !forca) {
      message("Ja existeix, no es toca: ", fitxer)
      next
    }
    l <- per_tema[[nt]]
    # ordre: teòriques i després pràctiques (tal com als apunts)
    l <- l[order(vapply(l, function(q) q$tipus == "practica", logical(1)))]
    preguntes <- lapply(seq_along(l), function(i) {
      q <- l[[i]]
      list(
        id = sprintf("%s-%03d", t$id, i), tipus = q$tipus, dificultat = "mitjana",
        font = "apunts", ordre_fix = any(str_detect(q$opcions, DEPENEN_ORDRE)),
        subtema = q$subtema, origen = paste0("apunts: ", q$label),
        enunciat = q$enunciat, opcions = q$opcions, correcta = q$correcta,
        explicacio = q$explicacio, revisio = "pendent"
      )
    })
    escriu_tema(fitxer, t, preguntes,
                comentari = paste0(t$id, " · ", t$titol, " · importat de ", def$f))
    total <- total + length(preguntes)
  }
}
cat("Preguntes importades:", total, "\n")
