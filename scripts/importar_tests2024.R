# Importa en brut els qüestionaris de la part comuna de 2024 a banc/_staging/test2024/.
# - Text: docx de "tests en blanc" (UTF-8 net, sense respostes).
# - Clau: PDFs contestats (exportació de Google Forms):
#     * preguntes fallades (0/1): el text "Respuesta correcta" seguit de l'opció;
#     * preguntes encertades (1/1): l'opció amb el cercle omplert (es detecta pels píxels).
#   Els PDFs escanejats no tenen text: la clau queda buida i es determina en revisar el tema.
# El staging NO es publica (és a .gitignore): conté text de tercers que s'ha de reformular.
# Executar des de l'arrel del projecte: Rscript scripts/importar_tests2024.R

source("scripts/comu.R")
suppressPackageStartupMessages({
  library(xml2)
  library(pdftools)
})

dir_tests <- "../Part comuna/Tests part comuna"
dir_blanc <- file.path(dir_tests, "tests en blanc")
sortida <- "banc/_staging/test2024"
dir.create(sortida, recursive = TRUE, showWarnings = FALSE)

# --- Docx -> preguntes ----------------------------------------------------------
paragrafs_docx <- function(f) {
  tmp <- tempfile(); dir.create(tmp)
  unzip(f, files = "word/document.xml", exdir = tmp)
  x <- read_xml(file.path(tmp, "word/document.xml"))
  ns <- xml_ns(x)
  ps <- xml_find_all(x, "//w:body//w:p", ns)
  t <- vapply(ps, function(p) paste(xml_text(xml_find_all(p, ".//w:t", ns)), collapse = ""), "")
  t <- str_squish(str_replace_all(t, " ", " "))
  t[nzchar(t)]
}

PAT_Q <- "^(\\d{1,2})\\s*(?:\\.\\s*-?|-|\\))\\s*(.*)$"
PAT_O <- "^([a-dA-D])\\s*[).]\\s*(.*)$"

# Text d'un PDF contestat, com a línies (per als tests sense docx en blanc)
linies_pdf <- function(f) {
  l <- str_squish(unlist(str_split(paste(pdf_text(f), collapse = "\n"), "\n")))
  l <- l[nzchar(l)]
  l <- l[!str_detect(l, "docs\\.google|^\\d+/\\d+/\\d+ \\d+:\\d+|@|^Correo|^Puntos totales|^Temari Cos superior$|Part comuna Temari|^Este formulario|Denunciar abuso|^Formularios$|^Google Forms$")]
  l <- str_replace(l, "\\s+[01]/1$", "")
  # treu els blocs "Respuesta correcta" (repeteixen l'opció correcta) fins a la pregunta següent
  fora <- logical(length(l)); dins <- FALSE
  for (i in seq_along(l)) {
    if (l[i] == "Respuesta correcta") dins <- TRUE
    else if (dins && str_detect(l[i], PAT_Q)) dins <- FALSE
    fora[i] <- dins
  }
  l[!fora]
}

preguntes_docx <- function(f, ps = NULL) {
  if (is.null(ps)) ps <- paragrafs_docx(f)
  qs <- list(); cur <- NULL; ult <- NULL
  tanca <- function() { if (!is.null(cur)) qs[[length(qs) + 1]] <<- cur }
  for (p in ps) {
    if (str_detect(p, "^Qüestionari|^Part comuna Temari|^Cadascuna de les preguntes")) next
    mq <- str_match(p, PAT_Q)
    mo <- str_match(p, PAT_O)
    if (!is.na(mq[1, 1]) && (is.null(cur) || length(cur$opcions) >= 4)) {
      tanca()
      cur <- list(num = as.integer(mq[1, 2]), enunciat = mq[1, 3], opcions = character())
      ult <- "enunciat"
    } else if (!is.na(mo[1, 1]) && !is.null(cur) && length(cur$opcions) < 4 &&
               tolower(mo[1, 2]) == letters[length(cur$opcions) + 1]) {
      cur$opcions <- c(cur$opcions, mo[1, 3]); ult <- "opcio"
    } else if (!is.null(cur)) {
      if (ult == "opcio") cur$opcions[length(cur$opcions)] <- paste(cur$opcions[length(cur$opcions)], p)
      else cur$enunciat <- paste(cur$enunciat, p)
    }
  }
  tanca()
  qs
}

# --- PDF contestat -> claus ----------------------------------------------------------
claus_pdf <- function(f) {
  dades <- pdf_data(f)
  info <- pdf_pagesize(f)
  # paraules amb pàgina, en ordre de lectura
  w <- do.call(rbind, lapply(seq_along(dades), function(p) {
    d <- dades[[p]]
    if (!nrow(d)) return(NULL)
    d$pagina <- p
    d[order(d$y, d$x), ]
  }))
  w$linia <- paste(w$pagina, round(w$y / 3))
  # primera paraula de cada línia
  inici <- !duplicated(w$linia)
  preg <- list(); cur <- NULL; esperant_resposta <- FALSE
  for (i in seq_len(nrow(w))) {
    t <- w$text[i]
    if (str_detect(t, "^[01]/1$")) {
      if (!is.null(cur)) preg[[length(preg) + 1]] <- cur
      cur <- list(punts = t, opcions = list(), clau = NA_character_)
      esperant_resposta <- FALSE
      next
    }
    if (is.null(cur)) next
    if (t == "Respuesta" && i < nrow(w) && w$text[i + 1] == "correcta") { esperant_resposta <- TRUE; next }
    if (inici[i] && str_detect(t, "^[a-d]\\)")) {
      ll <- substr(t, 1, 1)
      if (esperant_resposta) { cur$clau <- ll; esperant_resposta <- FALSE; next }
      if (length(cur$opcions) < 4 && ll == letters[length(cur$opcions) + 1]) {
        cur$opcions[[ll]] <- list(pagina = w$pagina[i], x = w$x[i], y = w$y[i])
      }
    }
  }
  if (!is.null(cur)) preg[[length(preg) + 1]] <- cur

  # cercle omplert: píxels foscos a l'esquerra de l'etiqueta de cada opció
  dpi <- 100; k <- dpi / 72
  pagines <- list()
  bitmap <- function(p) {
    if (is.null(pagines[[as.character(p)]])) {
      bm <- pdf_render_page(f, page = p, dpi = dpi, numeric = TRUE)
      pagines[[as.character(p)]] <<- 0.299 * bm[, , 1] + 0.587 * bm[, , 2] + 0.114 * bm[, , 3]
    }
    pagines[[as.character(p)]]
  }
  for (j in seq_along(preg)) {
    q <- preg[[j]]
    if (q$punts != "1/1" || length(q$opcions) != 4) next
    foscos <- numeric(4)
    for (o in 1:4) {
      op <- q$opcions[[o]]
      g <- bitmap(op$pagina)
      seg <- if (o < 4 && q$opcions[[o + 1]]$pagina == op$pagina) q$opcions[[o + 1]]$y else op$y + 40
      # (y del pdf_data: part superior de la paraula, en punts)
      y0 <- max(1, floor((op$y - 4) * k)); y1 <- min(nrow(g), ceiling((seg - 1) * k))
      x0 <- max(1, floor((op$x - 24) * k)); x1 <- max(x0 + 1, floor((op$x - 3) * k))
      foscos[o] <- sum(g[y0:y1, x0:x1] < 0.45)
    }
    ord <- sort(foscos, decreasing = TRUE)
    if (ord[1] > 0 && ord[1] >= 1.25 * ord[2]) {
      preg[[j]]$clau <- letters[which.max(foscos)]
      preg[[j]]$origen <- "pdf: opció marcada en una pregunta encertada"
    } else {
      preg[[j]]$origen <- paste("pdf: marca ambigua", paste(foscos, collapse = "/"))
    }
  }
  for (j in seq_along(preg)) {
    if (preg[[j]]$punts == "0/1") preg[[j]]$origen <- "pdf: «Respuesta correcta» d'una pregunta fallada"
  }
  preg
}

# --- Correspondència de fitxers ------------------------------------------------------
# id del test -> docx, pdfs contestats
tests <- list()
for (f in list.files(dir_blanc, "\\.docx$")) {
  id <- str_replace(f, "\\.docx$", "")
  tests[[id]] <- list(docx = file.path(dir_blanc, f), pdfs = character())
}
pdf_id <- c("3" = "3", "6" = "6", "12" = "12", "13" = "13", "15" = "15", "16bis" = "16bis",
            "17" = "17", "18" = "18", "19" = "19", "20" = "20", "21" = "21", "tema21pcs" = "21",
            "22" = "22", "23" = "23", "24" = "24", "25" = "25", "26" = "26", "27" = "27",
            "27bis" = "27bis", "28" = "28", "29" = "29", "30" = "30", "31" = "31", "32" = "32",
            "32_2" = "32bis", "33" = "33", "34" = "34", "35" = "35", "test1" = "1")
for (nm in names(pdf_id)) {
  id <- pdf_id[[nm]]
  if (is.null(tests[[id]])) tests[[id]] <- list(docx = NA_character_, pdfs = character())
  tests[[id]]$pdfs <- c(tests[[id]]$pdfs, file.path(dir_tests, paste0(nm, ".pdf")))
}
# 32.docx conté el 32 i el 32 bis (20 preguntes): es parteix en dos
escanejats <- c("2", "4", "5", "7", "8", "9", "10", "11", "13bis", "14", "16", "17", "20")

resum <- character()
for (id in names(tests)) {
  t <- tests[[id]]
  qs <- if (!is.na(t$docx)) preguntes_docx(t$docx) else
    if (length(t$pdfs) && id != "32bis") preguntes_docx(NULL, linies_pdf(t$pdfs[1])) else list()
  if (id == "32") {
    tests[["32bis"]]$docx_qs <- qs[11:length(qs)]
    qs <- qs[1:10]
  }
  if (id == "32bis") qs <- t$docx_qs
  if (is.null(qs)) qs <- list()
  # claus de cada PDF contestat
  claus <- lapply(t$pdfs, claus_pdf)
  for (k in seq_along(qs)) {
    qs[[k]]$clau <- NA_character_; qs[[k]]$origen_clau <- NA_character_
    for (cp in claus) {
      if (k <= length(cp) && !is.na(cp[[k]]$clau)) {
        if (is.na(qs[[k]]$clau)) {
          qs[[k]]$clau <- toupper(cp[[k]]$clau); qs[[k]]$origen_clau <- cp[[k]]$origen
        } else if (qs[[k]]$clau != toupper(cp[[k]]$clau)) {
          qs[[k]]$origen_clau <- paste(qs[[k]]$origen_clau, "| CONFLICTE amb un altre PDF:", toupper(cp[[k]]$clau))
        }
      }
    }
  }
  tema <- as.integer(str_extract(id, "^\\d+"))
  out <- c(
    paste0("# Test 2024 de la part comuna, tema ", id, ". Material de treball: NO es publica tal qual."),
    paste0("test: '", id, "'"),
    paste0("tema: ", tema),
    paste0("docx: '", basename(ifelse(is.na(t$docx), "", t$docx)), "'"),
    paste0("pdfs: [", paste0("'", basename(t$pdfs), "'", collapse = ", "), "]"),
    paste0("escanejat: ", if (id %in% escanejats) "true" else "false"),
    "preguntes:"
  )
  for (q in qs) {
    out <- c(out,
             paste0("  - num: ", q$num),
             paste0("    enunciat: ", bloc_literal(q$enunciat, 6)),
             "    opcions:",
             vapply(q$opcions, function(o) paste0("      - ", bloc_literal(o, 8)), ""),
             paste0("    clau: ", ifelse(is.na(q$clau), "''", q$clau)),
             paste0("    origen_clau: ", ifelse(is.na(q$origen_clau), "''", bloc_literal(q$origen_clau, 6))),
             "")
  }
  con <- file(file.path(sortida, paste0("T", id, ".yml")), open = "w", encoding = "UTF-8")
  writeLines(out, con); close(con)
  amb_clau <- sum(vapply(qs, function(q) !is.na(q$clau), TRUE))
  n4 <- sum(vapply(qs, function(q) length(q$opcions) == 4, TRUE))
  resum <- c(resum, sprintf("T%-6s preguntes=%2d  amb 4 opcions=%2d  amb clau=%2d  pdfs=%d%s",
                            id, length(qs), n4, amb_clau, length(t$pdfs), if (id %in% escanejats) "  (escanejat)" else ""))
}
cat(sort(resum), sep = "\n")
