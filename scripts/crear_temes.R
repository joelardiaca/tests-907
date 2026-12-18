# Genera banc/temes.yml (s'executa una sola vegada; després temes.yml és la font).
# Títol curt: capítols dels fitxers de preguntes dels apunts.
# Títol oficial: temaris publicats al DOGC (carpeta Normativa).
# Executar des de l'arrel del projecte: Rscript scripts/crear_temes.R

suppressPackageStartupMessages({
  library(stringr)
  library(yaml)
})

apunts <- "../Apunts 907"
normativa <- "../Normativa"

# --- Títols curts dels apunts -------------------------------------------------
titols_curts <- function(fitxer) {
  x <- readLines(file.path(apunts, fitxer), encoding = "UTF-8", warn = FALSE)
  fi <- grep("\\\\chapter\\{Solucionari\\}", x)[1]
  if (!is.na(fi)) x <- x[seq_len(fi - 1)]
  m <- str_match(x, "^\\\\(?:temacomu|chapter)\\{(.+)\\}\\s*$")[, 2]
  m[!is.na(m)]
}
curts_g <- c(titols_curts("preguntes_general_1_12.tex"),
             titols_curts("preguntes_general_13_21.tex"),
             titols_curts("preguntes_general_22_35.tex"))
curts_e <- c(titols_curts("preguntes_especific_01_16.tex"),
             titols_curts("preguntes_especific_17_33.tex"),
             titols_curts("preguntes_especific_34_50.tex"))
stopifnot(length(curts_g) == 35, length(curts_e) == 50)

# --- Títols oficials del DOGC ------------------------------------------------
text_pdf <- function(fitxer) {
  t <- paste(pdftools::pdf_text(file.path(normativa, fitxer)), collapse = "\n")
  t <- str_replace_all(t, "https://www\\.gencat\\.cat/dogc", " ")
  t <- str_replace_all(t, "DL B 38014-2007", " ")
  t <- str_replace_all(t, "ISSN 1988-298X", " ")
  t <- str_replace_all(t, "Diari Oficial de la Generalitat de Catalunya", " ")
  t <- str_replace_all(t, "Núm\\. \\d+ - [0-9.]+", " ")
  t <- str_replace_all(t, "CVE-DOGC-[A-Z0-9-]+", " ")
  t <- str_replace_all(t, "\\b\\d+/\\d+\\b", " ")
  str_squish(t)
}

oficials <- function(text, n, talls = character()) {
  for (tl in talls) text <- str_replace_all(text, fixed(tl), " ")
  pos <- str_locate_all(text, "Tema (\\d+)\\.? ")[[1]]
  nums <- as.integer(str_match(str_sub(text, pos[, 1], pos[, 2]), "\\d+"))
  # primera seqüència 1..n en ordre
  sel <- integer(); seg <- 1
  for (i in seq_along(nums)) {
    if (nums[i] == seg) { sel <- c(sel, i); seg <- seg + 1 }
    if (seg > n) break
  }
  stopifnot(length(sel) == n)
  out <- character(n)
  for (k in seq_len(n)) {
    ini <- pos[sel[k], 2] + 1
    fi <- if (k < n) pos[sel[k + 1], 1] - 1 else nchar(text)
    out[k] <- str_squish(str_sub(text, ini, fi))
  }
  out
}

tg <- text_pdf("2025estc (1).pdf")
og <- oficials(tg, 35)
og[35] <- str_replace(og[35], "(Delicte de falsedat\\.).*$", "\\1")

blocs_oficials_e <- c(
  "Governança, cicle de la producció estadística i processament de dades",
  "Inferència, modelització i anàlisi estadística",
  "Principals conceptes i fonts de dades per a l’anàlisi"
)
te <- text_pdf("2025este (1).pdf")
te <- str_replace(te, "^.*?ANNEX", "")
oe <- oficials(te, 50, talls = blocs_oficials_e)

# --- Blocs (noms dels apunts) ------------------------------------------------
blocs <- list(
  list(id = "G1", part = "general", nom = "Bon govern, transparència i protecció de dades", temes = 1:6),
  list(id = "G2", part = "general", nom = "Marc constitucional, estatutari i institucional", temes = 7:12),
  list(id = "G3", part = "general", nom = "Organització, potestats i procediment administratiu", temes = 13:17),
  list(id = "G4", part = "general", nom = "Administració electrònica, revisió i control jurisdiccional", temes = 18:21),
  list(id = "G5", part = "general", nom = "Polítiques públiques i actuació administrativa", temes = 22:28),
  list(id = "G6", part = "general", nom = "Finances, personal i responsabilitat penal", temes = 29:35),
  list(id = "E1", part = "especific", nom = "Marc institucional, producció estadística i gestió de dades",
       nom_oficial = blocs_oficials_e[1], temes = 1:16),
  list(id = "E2", part = "especific", nom = "Fonaments i mètodes estadístics",
       nom_oficial = blocs_oficials_e[2], temes = 17:33),
  list(id = "E3", part = "especific", nom = "Estadístiques demogràfiques, socials i econòmiques",
       nom_oficial = blocs_oficials_e[3], temes = 34:50)
)

bloc_de <- function(part, n) {
  for (b in blocs) if (b$part == part && n %in% b$temes) return(b$id)
  stop("sense bloc")
}

temes <- c(
  lapply(1:35, function(n) list(
    id = sprintf("G%02d", n), part = "general", numero = n, bloc = bloc_de("general", n),
    titol = curts_g[n], oficial = og[n])),
  lapply(1:50, function(n) list(
    id = sprintf("E%02d", n), part = "especific", numero = n, bloc = bloc_de("especific", n),
    titol = curts_e[n], oficial = oe[n]))
)

blocs_out <- lapply(blocs, function(b) {
  b$temes <- NULL
  b
})

cap <- c(
  "# Temes i blocs del temari 907.",
  "# Generat una vegada per scripts/crear_temes.R; ara és font: es pot editar a mà.",
  ""
)
writeLines(c(cap, as.yaml(list(blocs = blocs_out, temes = temes),
                          indent.mapping.sequence = TRUE, line.sep = "\n")),
           "banc/temes.yml", useBytes = TRUE)
cat("banc/temes.yml escrit:", length(temes), "temes\n")
