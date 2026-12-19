# Tanca la revisió d'un tema:
#   1. Fixa la dificultat de les preguntes indicades (la resta es queda com està).
#   2. Marca com a revisades totes les preguntes del tema (no ho fa amb --sense-revisio).
#   3. Si existeix banc/_staging/<TEMA>-esborrany.yml, n'afegeix les preguntes al final del fitxer
#      del tema i el reanomena a .integrat (per no afegir-lo dues vegades).
#
# Ús: Rscript scripts/integra_tema.R E01 [--baixa 001,004] [--mitjana 002] [--alta 005] [--sense-revisio]
# Edita per línies: conserva el format, els comentaris i els blocs literals del YAML.

args <- commandArgs(trailingOnly = TRUE)
if (!length(args) || !grepl("^[GE]\\d{2}$", args[1])) {
  stop("Ús: Rscript scripts/integra_tema.R E01 [--baixa 001,004] [--mitjana ...] [--alta ...]")
}
tema <- args[1]
fitxer <- file.path("banc", if (startsWith(tema, "G")) "general" else "especific",
                    paste0(tema, ".yml"))
esborrany <- file.path("banc", "_staging", paste0(tema, "-esborrany.yml"))
stopifnot(file.exists(fitxer))

# Dificultats demanades: id -> nivell
noves_dif <- character()
for (nivell in c("baixa", "mitjana", "alta")) {
  i <- match(paste0("--", nivell), args)
  if (!is.na(i)) {
    nums <- strsplit(args[i + 1], ",")[[1]]
    noves_dif[sprintf("%s-%03d", tema, as.integer(nums))] <- nivell
  }
}

linies <- readLines(fitxer, encoding = "UTF-8")
id_actual <- NA_character_
canvis_dif <- 0L
for (k in seq_along(linies)) {
  m <- regmatches(linies[k], regexec("^  - id: (\\S+)$", linies[k]))[[1]]
  if (length(m)) id_actual <- m[2]
  if (!is.na(id_actual) && id_actual %in% names(noves_dif) &&
      grepl("^    dificultat: ", linies[k])) {
    linies[k] <- paste0("    dificultat: ", noves_dif[[id_actual]])
    canvis_dif <- canvis_dif + 1L
  }
}
falten <- setdiff(names(noves_dif), regmatches(linies, regexpr("(?<=^  - id: )\\S+$", linies, perl = TRUE)))
if (length(falten)) stop("Ids inexistents: ", paste(falten, collapse = ", "))
n_rev <- 0L
if (!("--sense-revisio" %in% args)) {
  n_rev <- sum(linies == "    revisio: pendent")
  linies[linies == "    revisio: pendent"] <- "    revisio: revisada"
}

n_nous <- 0L
if (file.exists(esborrany)) {
  nous <- readLines(esborrany, encoding = "UTF-8")
  nous <- nous[seq(match(TRUE, !grepl("^#|^\\s*$", nous)), length(nous))]
  ids_nous <- regmatches(nous, regexpr("(?<=^  - id: )\\S+$", nous, perl = TRUE))
  ids_vells <- regmatches(linies, regexpr("(?<=^  - id: )\\S+$", linies, perl = TRUE))
  if (any(ids_nous %in% ids_vells)) {
    stop("L'esborrany repeteix ids que ja són al banc: ",
         paste(intersect(ids_nous, ids_vells), collapse = ", "))
  }
  while (length(linies) && linies[length(linies)] == "") linies <- linies[-length(linies)]
  linies <- c(linies, "", nous)
  n_nous <- length(ids_nous)
}

con <- file(fitxer, open = "wb")
writeLines(enc2utf8(linies), con, useBytes = TRUE)
close(con)
if (n_nous) invisible(file.rename(esborrany, paste0(esborrany, ".integrat")))

cat(sprintf("%s: %d dificultats canviades, %d preguntes marcades com a revisades, %d preguntes noves.\n",
            tema, canvis_dif, n_rev, n_nous))
