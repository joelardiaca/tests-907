# Aplica revisions a preguntes existents, per id, sense tocar la resta del fitxer.
#
# Ús: Rscript scripts/revisa_preguntes.R E01
# Llegeix banc/_staging/<TEMA>-revisio.yml, una llista de preguntes amb `id` i qualsevol dels
# camps enunciat, opcions, correcta, explicacio, dificultat, i els substitueix al fitxer del tema.
# Edita per línies: conserva el format, els comentaris i els blocs literals del YAML.
# En acabar, reanomena la revisió a .aplicat.

args <- commandArgs(trailingOnly = TRUE)
if (!length(args) || !grepl("^[GE]\\d{2}$", args[1])) stop("Ús: Rscript scripts/revisa_preguntes.R E01")
tema <- args[1]
fitxer <- file.path("banc", if (startsWith(tema, "G")) "general" else "especific", paste0(tema, ".yml"))
revisio <- file.path("banc", "_staging", paste0(tema, "-revisio.yml"))
stopifnot(file.exists(fitxer), file.exists(revisio))

source("scripts/comu.R")
canvis <- llegeix_yaml(revisio)
if (!is.null(canvis$preguntes)) canvis <- canvis$preguntes
linies <- readLines(fitxer, encoding = "UTF-8")

bloc_literal <- function(camp, text) {
  t <- strsplit(text, "\n", fixed = TRUE)[[1]]
  c(paste0("    ", camp, ": |-"), ifelse(nzchar(t), paste0("      ", t), ""))
}
bloc_opcions <- function(ops) {
  stopifnot(length(ops) == 4)
  unlist(lapply(ops, function(o) {
    t <- strsplit(o, "\n", fixed = TRUE)[[1]]
    c("      - |-", ifelse(nzchar(t), paste0("        ", t), ""))
  }))
}

for (c in canvis) {
  ids <- which(grepl("^  - id: ", linies))
  ini <- ids[linies[ids] == paste0("  - id: ", c$id)]
  if (length(ini) != 1) stop("Id no trobat (o repetit): ", c$id)
  fi <- c(ids[ids > ini], length(linies) + 1)[1] - 1
  for (camp in intersect(c("enunciat", "opcions", "correcta", "explicacio", "dificultat"), names(c))) {
    camps <- which(grepl("^    [a-z_]+:", linies[ini:fi])) + ini - 1
    k <- camps[startsWith(linies[camps], paste0("    ", camp, ":"))]
    if (length(k) != 1) stop(c$id, ": camp no trobat: ", camp)
    seg <- c(camps[camps > k], fi + 1)[1]
    # Les línies en blanc al final del bloc pertanyen a la separació entre preguntes
    while (seg - 1 > k && linies[seg - 1] == "") seg <- seg - 1
    nou <- switch(camp,
      opcions = c("    opcions:", bloc_opcions(unlist(c$opcions))),
      correcta = paste0("    correcta: ", c$correcta),
      dificultat = paste0("    dificultat: ", c$dificultat),
      bloc_literal(camp, c[[camp]]))
    linies <- c(linies[seq_len(k - 1)], nou, linies[seg:length(linies)])
    fi <- fi + length(nou) - (seg - k)
  }
}

con <- file(fitxer, open = "wb")
writeLines(enc2utf8(linies), con, useBytes = TRUE)
close(con)
invisible(file.rename(revisio, paste0(revisio, ".aplicat")))
cat(sprintf("%s: %d preguntes revisades.\n", tema, length(canvis)))
