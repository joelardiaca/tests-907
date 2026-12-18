# Bolca les preguntes d'un tema en format compacte per revisar-ne les opcions.
# Ús (des de web-tests-907/): Rscript scripts/bolca_revisio.R E01 [totes] > fitxer.txt
# Per defecte: totes les d'alta i les de mitjana marcades (*). Una pregunta es marca quan la
# correcta és més d'1,5 vegades més llarga que la mitjana dels distractors (r) o quan 2 o més
# distractors contenen absoluts (abs: sempre, mai, només, cap…). La marca és orientativa.
args <- commandArgs(trailingOnly = TRUE)
tema <- args[1]
fitxer <- file.path("banc", if (startsWith(tema, "G")) "general" else "especific", paste0(tema, ".yml"))
source("scripts/comu.R")
d <- llegeix_yaml(fitxer)$preguntes
abs_re <- "\\b(sempre|mai|només|cap|qualsevol|tots|totes|exclusivament|automàticament|necessàriament|únicament|exactament|res)\\b"
for (q in d) {
  ops <- unlist(q$opcions); k <- match(q$correcta, LETTERS)
  len <- nchar(ops); ratio <- len[k] / mean(len[-k])
  nabs <- sum(grepl(abs_re, tolower(ops[-k]), perl = TRUE))
  flag <- ratio > 1.5 || nabs >= 2
  if (!(q$dificultat == "alta" || (q$dificultat == "mitjana" && flag) || length(args) > 1)) next
  cat(sprintf("=== %s [%s|%s] r=%.1f abs=%d%s\n", q$id, substr(q$dificultat, 1, 1),
              substr(q$tipus, 1, 1), ratio, nabs, if (flag) " *" else ""))
  cat("Q:", gsub("\n+", " / ", q$enunciat), "\n")
  for (i in 1:4) cat(sprintf(" %s%s %s\n", LETTERS[i], if (i == k) "*" else " ", gsub("\n+", " / ", ops[i])))
  cat("E:", gsub("\n+", " / ", q$explicacio), "\n")
}
