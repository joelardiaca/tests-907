# Funcions compartides pels scripts del banc.

suppressPackageStartupMessages({
  library(stringr)
  library(yaml)
})

LLETRES <- c("A", "B", "C", "D")

# Opcions que només tenen sentit en una posició concreta: si n'hi ha, la pregunta
# ha de dur ordre_fix: true (o reformular-se) perquè la web no barregi les opcions.
DEPENEN_ORDRE <- regex(paste(
  "totes les anteriors", "tots els anteriors", "cap de les anteriors", "cap dels anteriors",
  "les dues anteriors", "les tres anteriors", "totes són correctes", "cap és correcta",
  "\\b[a-d]\\) i [a-d]\\)", "\\bles respostes [a-d] i [a-d]\\b", "\\bopcions [a-d] i [a-d]\\b",
  sep = "|"), ignore_case = TRUE)

# --- Escriptura YAML llegible ---------------------------------------------------
# Tots els textos van en blocs literals (|-) perquè el LaTeX no calgui escapar-lo
# i perquè els fitxers es puguin editar a mà.

bloc_literal <- function(text, sagnat) {
  text <- str_replace_all(text, "\t", "    ")
  text <- str_replace_all(text, "[ ]+\n", "\n")
  # Sense espais inicials: així YAML dedueix el sagnat de la primera línia.
  text <- str_trim(text)
  linies <- str_split(text, "\n")[[1]]
  pre <- strrep(" ", sagnat)
  linies <- ifelse(nchar(linies) == 0, "", paste0(pre, linies))
  paste0("|-\n", paste(linies, collapse = "\n"))
}

emet_pregunta <- function(q) {
  out <- c(
    paste0("  - id: ", q$id),
    paste0("    tipus: ", q$tipus),
    paste0("    dificultat: ", q$dificultat),
    paste0("    font: ", q$font)
  )
  if (isTRUE(q$ordre_fix)) out <- c(out, "    ordre_fix: true")
  if (!is.null(q$subtema) && nzchar(q$subtema)) {
    out <- c(out, paste0("    subtema: ", bloc_literal(q$subtema, 6)))
  }
  if (!is.null(q$origen) && nzchar(q$origen)) {
    out <- c(out, paste0("    origen: ", bloc_literal(q$origen, 6)))
  }
  out <- c(out, paste0("    enunciat: ", bloc_literal(q$enunciat, 6)), "    opcions:")
  for (o in q$opcions) out <- c(out, paste0("      - ", bloc_literal(o, 8)))
  out <- c(out, paste0("    correcta: ", q$correcta))
  out <- c(out, paste0("    explicacio: ", bloc_literal(q$explicacio, 6)))
  if (!is.null(q$referencia) && nzchar(q$referencia)) {
    out <- c(out, paste0("    referencia: ", bloc_literal(q$referencia, 6)))
  }
  if (!is.null(q$revisio) && nzchar(q$revisio)) {
    out <- c(out, paste0("    revisio: ", q$revisio))
  }
  paste(out, collapse = "\n")
}

escriu_tema <- function(fitxer, tema, preguntes, comentari = NULL) {
  cap <- c(
    if (!is.null(comentari)) paste0("# ", comentari),
    paste0("tema: ", tema$numero),
    paste0("part: ", tema$part),
    paste0("bloc: ", tema$bloc),
    paste0("titol: ", bloc_literal(tema$titol, 2)),
    "preguntes:"
  )
  cos <- vapply(preguntes, emet_pregunta, character(1))
  con <- file(fitxer, open = "w", encoding = "UTF-8")
  on.exit(close(con))
  writeLines(c(cap, paste(cos, collapse = "\n\n")), con)
}

# El paquet yaml d'R aplica tipatge implícit fins i tot als blocs literals
# ("0,15." -> NA, "no" -> FALSE). Aquí tots els escalars es llegeixen com a text
# i els camps numèrics o booleans es converteixen explícitament.
.tipus_escalars <- c("int", "int#na", "int#hex", "int#oct", "int#base60", "float", "float#na",
                     "float#nan", "float#inf", "float#neginf", "float#fix", "float#exp",
                     "float#base60", "bool#yes", "bool#no", "bool#na", "null",
                     "timestamp#ymd", "timestamp#iso8601", "timestamp#spaced", "timestamp#canonical")
.handlers_text <- setNames(rep(list(function(x) x), length(.tipus_escalars)), .tipus_escalars)

llegeix_yaml <- function(fitxer) {
  yaml::read_yaml(fitxer, handlers = .handlers_text)
}

es_cert <- function(x) isTRUE(as.logical(x))

llegeix_temes <- function(fitxer = "banc/temes.yml") {
  y <- llegeix_yaml(fitxer)
  y$temes <- lapply(y$temes, function(t) { t$numero <- as.integer(t$numero); t })
  y
}

# --- LaTeX de text -> marcatge lleuger (Markdown + fórmules LaTeX) --------------

# Separa el text en trossos de matemàtiques i de text perquè les conversions
# no toquin les fórmules.
trossos_math <- function(s) {
  patro <- "\\$\\$.+?\\$\\$|\\\\\\[.+?\\\\\\]|\\\\\\(.+?\\\\\\)|(?<!\\\\)\\$.+?(?<!\\\\)\\$"
  loc <- str_locate_all(s, regex(patro, dotall = TRUE))[[1]]
  if (nrow(loc) == 0) return(list(text = s, math = FALSE))
  trossos <- character(); es_math <- logical(); ini <- 1
  for (i in seq_len(nrow(loc))) {
    if (loc[i, 1] > ini) {
      trossos <- c(trossos, str_sub(s, ini, loc[i, 1] - 1)); es_math <- c(es_math, FALSE)
    }
    trossos <- c(trossos, str_sub(s, loc[i, 1], loc[i, 2])); es_math <- c(es_math, TRUE)
    ini <- loc[i, 2] + 1
  }
  if (ini <= nchar(s)) {
    trossos <- c(trossos, str_sub(s, ini)); es_math <- c(es_math, FALSE)
  }
  list(text = trossos, math = es_math)
}

# Substitueix \cmd{...} (sense claus imbricades a dins) repetidament.
subst_cmd <- function(s, cmd, ini, fi) {
  patro <- paste0("\\\\", cmd, "\\{([^{}]*)\\}")
  repeat {
    nou <- str_replace_all(s, patro, paste0(ini, "\\1", fi))
    if (identical(nou, s)) break
    s <- nou
  }
  s
}

conv_text <- function(s) {
  s <- subst_cmd(s, "textbf", "**", "**")
  s <- subst_cmd(s, "textit", "*", "*")
  s <- subst_cmd(s, "emph", "*", "*")
  s <- subst_cmd(s, "texttt", "`", "`")
  s <- subst_cmd(s, "text", "", "")
  s <- str_replace_all(s, "``", "“")
  s <- str_replace_all(s, "''", "”")
  s <- str_replace_all(s, "---", "—")
  s <- str_replace_all(s, "--", "–")
  s <- str_replace_all(s, "(?<!\\\\)~", " ")
  s <- str_replace_all(s, "\\\\%", "%")
  s <- str_replace_all(s, "\\\\&", "&")
  s <- str_replace_all(s, "\\\\_", "_")
  s <- str_replace_all(s, "\\\\#", "#")
  s <- str_replace_all(s, "\\\\ldots\\b|\\\\dots\\b", "…")
  s <- str_replace_all(s, "\\\\\\\\", "\n")
  s <- str_replace_all(s, "\\\\[,;: ]", " ")
  s
}

latex_a_marcatge <- function(s) {
  if (is.null(s) || is.na(s)) return("")
  # comentaris (% no escapat) fins a final de línia
  s <- str_replace_all(s, "(?<!\\\\)%[^\n]*", "")
  s <- str_replace_all(s, "\\\\label\\{[^}]*\\}", "")
  # verbatim -> bloc de codi (es protegeix de la resta de conversions)
  codis <- character()
  s <- str_replace_all(s, regex("\\\\begin\\{verbatim\\}\\n?(.*?)\\\\end\\{verbatim\\}", dotall = TRUE),
                       function(m) {
                         cos <- str_match(m, regex("\\\\begin\\{verbatim\\}\\n?(.*?)\\\\end\\{verbatim\\}", dotall = TRUE))[, 2]
                         codis <<- c(codis, paste0("```\n", str_trim(cos, "right"), "\n```"))
                         paste0("\n\n@@CODI", length(codis), "@@\n\n")
                       })
  # llistes
  s <- str_replace_all(s, regex("\\\\begin\\{itemize\\}(.*?)\\\\end\\{itemize\\}", dotall = TRUE),
                       function(m) {
                         cos <- str_match(m, regex("\\\\begin\\{itemize\\}(.*?)\\\\end\\{itemize\\}", dotall = TRUE))[, 2]
                         its <- str_squish(str_split(cos, "\\\\item\\b")[[1]][-1])
                         paste0("\n\n", paste0("- ", its, collapse = "\n"), "\n\n")
                       })
  s <- str_replace_all(s, regex("\\\\begin\\{enumerate\\}(.*?)\\\\end\\{enumerate\\}", dotall = TRUE),
                       function(m) {
                         cos <- str_match(m, regex("\\\\begin\\{enumerate\\}(.*?)\\\\end\\{enumerate\\}", dotall = TRUE))[, 2]
                         its <- str_squish(str_split(cos, "\\\\item\\b")[[1]][-1])
                         paste0("\n\n", paste0(seq_along(its), ". ", its, collapse = "\n"), "\n\n")
                       })
  # $$...$$ -> \[...\]
  s <- str_replace_all(s, regex("\\$\\$(.+?)\\$\\$", dotall = TRUE), "\\\\[\\1\\\\]")
  # conversió només fora de les fórmules
  tr <- trossos_math(s)
  for (i in seq_along(tr$text)) {
    if (tr$math[i]) {
      tr$text[i] <- str_squish(tr$text[i])
    } else {
      tr$text[i] <- conv_text(tr$text[i])
    }
  }
  s <- paste(tr$text, collapse = "")
  # reflux: els salts simples dins d'un paràgraf passen a espai,
  # excepte als elements de llista i a les fórmules en display
  s <- str_replace_all(s, "\r", "")
  blocs <- str_split(s, "\n[ \t]*\n")[[1]]
  blocs <- vapply(blocs, function(b) {
    lin <- str_trim(str_split(b, "\n")[[1]])
    lin <- lin[nzchar(lin)]
    if (length(lin) == 0) return("")
    if (any(str_detect(lin, "^@@CODI"))) return(paste(lin, collapse = "\n"))
    out <- lin[1]
    for (l in lin[-1]) {
      if (str_detect(l, "^(- |\\d+\\. )")) out <- paste0(out, "\n", l) else out <- paste(out, l)
    }
    out
  }, character(1))
  blocs <- blocs[nzchar(blocs)]
  s <- paste(blocs, collapse = "\n\n")
  # display math en línia pròpia
  s <- str_replace_all(s, " *(\\\\\\[.+?\\\\\\]) *", "\n\n\\1\n\n")
  s <- str_replace_all(s, "\n{3,}", "\n\n")
  for (k in seq_along(codis)) s <- str_replace(s, fixed(paste0("@@CODI", k, "@@")), codis[k])
  s <- str_replace_all(s, "[ ]{2,}", " ")
  str_trim(s)
}
