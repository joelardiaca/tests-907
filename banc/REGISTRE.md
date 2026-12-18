# Registre de seguiment del banc

Notes escrites a mà. El recompte automàtic és a `ESTAT.md`.

## Procés per tema

1. Llegir la secció del tema a `Apunts 907/temari_*.tex` (marca `% Part … tema oficial N`) i fer
   un mapa de seccions.
2. Revisar les preguntes dels apunts (`revisio: pendent`): explicació específica, dificultat,
   reformular les opcions "cap/totes les anteriors" si es pot.
3. [General] Integrar el test de 2024 del tema (`banc/_staging/test2024/`): reformular, verificar
   vigència, explicació nova, `font: test2024`, dificultat alta per defecte.
4. Afegir preguntes noves fins a ~50 cobrint totes les seccions
   (~20 % baixa, ~45 % mitjana, ~35 % alta; específic ~50/50 teòrica/pràctica).
5. Verificar amb R tots els càlculs numèrics.
6. `Rscript scripts/construir_banc.R` sense errors; revisar quasi-duplicats.
7. Anotar-ho aquí.

Eina: escriure les noves a `banc/_staging/<TEMA>-esborrany.yml` (sagnat de la llista `preguntes:`)
i tancar el tema amb `Rscript scripts/integra_tema.R E02 --baixa 001,004 --alta 005`: fixa les
dificultats indicades, marca tot el tema com a revisat i hi afegeix l'esborrany (que queda com a
`.integrat`). Una ordre de Bash massa llarga falla a Windows: escriure el YAML amb Write o Edit.

Ordre per defecte: específic (E1 → E2 → E3) i després general (G1 → G6).

## 2026-12-18

- Projecte creat. Importades les 850 preguntes dels apunts (`revisio: pendent`, dificultat
  mitjana). Eliminats automàticament els artefactes de la reescriptura de les generals.
- 35 preguntes generals amb "Cap/Totes les anteriors" marcades amb `ordre_fix: true`.
- Web: test a mida, simulacre (complet i reduït), temari i ajuda. Proves de cap a cap superades.
- Staging dels tests de 2024 (`scripts/importar_tests2024.R`): 40 tests (temes 1–35 + 13bis,
  16bis, 17bis, 27bis, 32bis), 400 preguntes. Clau automàtica a 286 (text "Respuesta correcta"
  o cercle marcat detectat pels píxels; comprovat a mà amb el T12). Sense clau: els tests
  escanejats sense PDF de text (2, 4, 5, 7, 8, 9, 10, 11, 13bis, 14, 16), el 17bis (sense PDF) i 4 preguntes
  ambigües (T22, T23, T25, T34). La clau es completa i es verifica en revisar cada tema.
- Una pregunta del T17 no té 4 opcions al docx: revisar-la en processar el G17.
- L'usuari ha provat la web en local i li agrada tal com està: no cal canviar res abans d'ampliar.

### E01 · Governança de l'estadística catalana (completat)

- Les 10 preguntes dels apunts són correctes. Dificultat: baixa 001, 004 i 006; alta 005; la resta, mitjana.
- 40 preguntes noves (011–050) que cobreixen les cinc seccions del tema. Abans d'integrar-les, s'han
  contrastat amb el temari les afirmacions més delicades. S'ha tret de l'E01-013 una afirmació sobre
  el règim anterior a la reforma, perquè el temari no la recull.
- Resultat: 50 preguntes · B/M/A 9/25/16 · T/P 28/22. Cap avís de quasi-duplicats.

### E02 · Sistemes estadístics estatal i europeu (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 003 i 004; alta 002 i 006; la resta, mitjana.
- 40 noves (011–050) basades només en el temari. Cobreixen la LFEP, l'INE i els òrgans estatals,
  el SEE i les seves reformes, el PEN i els programes, la planificació europea, la cooperació, i
  l'estratègia i la governança de dades (DGA, Data Act, dades d'alt valor, RGPD).
- Resultat: 50 preguntes · B/M/A 9/24/17 · T/P 25/25. Cap avís.

### E03 · Secret estadístic i control de la revelació (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 002 i 007; alta 008 i 010; la resta, mitjana.
- 40 noves (011–050) sobre el marc legal, els tipus de revelació, la protecció de taules, el
  k-anonimat, els mètodes per a microdades i la pèrdua d'informació. Càlculs verificats amb R:
  - dominància 92%;
  - p% amb un error del 20% (límit del 25%);
  - supressió secundària: la cel·la queda a $[0, 10]$;
  - diferència 3;
  - k = 3;
  - Var = 500;
  - MSE = 4,25.
- Primeres preguntes amb taules Markdown a l'enunciat. S'ha afegit l'estil de taula a `quiz.css`
  i s'ha comprovat visualment.
- Resultat: 50 preguntes · B/M/A 10/22/18 · T/P 26/24. Cap avís. Web renderitzada i proves de cap
  a cap superades amb 970 preguntes.

### E04 · Avaluació de polítiques públiques (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 002 i 009; alta 001 i 007; la resta, mitjana.
- 40 noves (011–050) sobre tipus i moments, criteris, avaluació econòmica, Ivàlua i la Llei 27/2022,
  resultats potencials, experiments, mètodes quasiexperimentals, interpretació i mètodes
  qualitatius i mixtos. Càlculs verificats amb R:
  - VAN = 5.000;
  - ATE = 2 i ATT = 3;
  - biaix de selecció = 10;
  - diferència de mitjanes = 7;
  - efecte local (Wald) = 8;
  - DiD = 3.
- Resultat: 50 preguntes · B/M/A 9/23/18 · T/P 23/27. Cap avís. Comprovat visualment (taula amb
  fórmules a la capçalera).

### E05 · Difusió i visualització de la informació estadística (completat)

- Les 10 dels apunts són correctes. S'ha corregit l'errata "Confón" de l'E05-010. Dificultat: baixa
  002, 004 i 006; alta 008; la resta, mitjana.
- 40 noves (011–050) sobre canals, calendari, revisions, embargament, comunicació, metadades,
  SDMX i DCAT, elecció de gràfics, percepció, color i escales, incertesa, índexs, mapes, xarxes,
  dades obertes, FAIR, WCAG i RD 1112/2018. Càlculs verificats amb R:
  - −3 pp i −25%;
  - densitats 2 i 1,5;
  - escala logarítmica;
  - índex 100, 110, 125;
  - radi ×2.
- Resultat: 50 preguntes · B/M/A 11/23/16 · T/P 25/25. Cap avís.

### E06 · Recollida de dades i gestió del treball de camp (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 001 i 002; alta 007; la resta, mitjana.
- 40 noves (011–050) sobre planificació, disseny del qüestionari, escales, validacions, pretest,
  traducció, canals (CATI, CAPI, CAWI, CASI), multimode, paradades, indicadors, gestió activa,
  incentius, dissenys responsius, qualitat de la resposta, grups de discussió, entrevistes i
  Delphi. Càlculs verificats amb R:
  - contacte 75%, cooperació 60% i resposta 45%;
  - abandonament 15%.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís.

### E07 · Error total d'enquesta (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 001 i 002; alta 009; la resta, mitjana.
- 40 noves (011–050) sobre l'abast de l'error total, les dues branques de Groves, biaix i EQM,
  precisió i biaix, compromís cost–qualitat, validesa i mesura, efecte entrevistador,
  processament, cobertura, intervals i biaix, no-resposta d'unitat i d'ítem, depuració (micro,
  macro, selectiva, regles d'edició, Fellegi–Holt), imputació i ponderació. Càlculs verificats amb R:
  - inflació per entrevistador 1,40 (ρ = 0,01, m = 41); 1,98 i 1,38 (m = 50 i 20);
  - no-resposta: desviació 2 (r = 0,8; 30 i 20); 5 i 3 (enquestes A i B); mitjana dels
    no-responents 48;
  - EQM 25 i 20; error estàndard 5 a partir d'EQM 29 i biaix 2; el biaix és el 98% de l'EQM;
  - pes de disseny 50; postestratificació 150 i 66,7; variància 83,3 → 50 en imputar per la mitjana.
- Resultat: 50 preguntes · B/M/A 10/24/16 · T/P 25/25. Cap avís.

### E08 · Fonts administratives i integració (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 001 i 006; alta 002 i 005; la resta, mitjana.
- 40 noves (011–050) sobre finalitat, avantatges i limitacions de les fonts administratives,
  referències temporals, normalització, acords amb el productor, controls de recepció, sistema de
  registres (Registre de població de Catalunya, cens basat en registres), harmonització,
  pseudonimització, enllaç determinista i probabilístic, bloqueig, errors d'enllaç, discrepàncies,
  fusió estadística, mostres no probabilístiques (propensió, calibratge, imputació massiva),
  grandària efectiva, diagnòstics i incertesa. Càlculs verificats amb R:
  - 120 falsos enllaços i 270 perduts (precisió 90%, sensibilitat 80%);
  - ràtios de Fellegi–Sunter 95 i 1,96; ràtio conjunta 144 (independència condicional);
  - bloqueig: 10⁸ → 2.000.000 parelles;
  - postestratificació 32 → 26; imputació massiva 14,5; $n_{\mathrm{ef}}=3{,}2$.
- E08-038 aplica la independència condicional entre camps, que el temari no esmenta: s'indica a
  l'enunciat com a supòsit habitual del model.
- Resultat: 50 preguntes · B/M/A 10/24/16 · T/P 25/25. Cap avís.

### E09 · Classificacions i nomenclatures (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 001 i 003; alta 008 i 009; la resta, mitjana.
- 40 noves (011–050) sobre classificació i nomenclatura, requisits i categories residuals, codis
  com a identificadors, normalització i harmonització, famílies (activitats, productes, ocupacions,
  educació), codificació, correspondències, activitat principal (procediment jeràrquic),
  CCAE-2025 (Decret 99/2025, nivells, NACE Rev. 2.1), IAE, CCPA-2014 i CPA 2.2, PRODCOM,
  Nomenclatura combinada i CUCI, CCO-2011 i grans grups, CCED-2020, COICOP i CIM, territori i
  entitats, codis municipals, NUTS (nivells, ES5/ES51/ES511–514, NUTS 2024/2027), segregacions i
  codis postals. Càlculs senzills: secció G 55% davant C 45%; correspondència molts-a-un
  120 + 80 = 200; conversió 700/300; repartiment per superfície 2.000.
- Les dates sensibles (NUTS 2024 vigent, NUTS 2027 des de l'1-1-2027) es formulen «segons el
  temari (situació a novembre de 2026)»: cal revisar E09-048 quan canviï la situació.
- Resultat: 50 preguntes · B/M/A 10/25/15 · T/P 25/25. Cap avís.

### E10 · Informació geogràfica (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 003 i 007; alta 006; la resta, mitjana.
- 40 noves (011–050) sobre components de la informació geogràfica, el·lipsoide i geoide, SRC,
  coordenades geogràfiques (ordre d'eixos), propietats i famílies de projeccions, UTM, ETRS89 /
  WGS84 / ED50 / REGCAN95, codis EPSG, escala, resolució i exactitud, SIG, ràster i NoData,
  geocodificació i georeferenciació, serveis OGC, IDE, normativa (INSPIRE, LISIGE, Llei 16/2005),
  índexs espacials, reixes estadístiques, autocorrelació, metadades, enllaç per atributs i espacial,
  topologia, operacions de superposició, buffer i xarxes, agregació, canvi de zonificació,
  fal·làcia ecològica i confidencialitat. Càlculs verificats amb R:
  - escales: 4 cm a 1:25.000 = 1 km; 2 km a 1:10.000 = 20 cm;
  - distància plana 5.000 m; mitjana ràster 12 (9 si NoData = 0);
  - clau repetida 9.000 en lloc de 6.000; renda mitjana conjunta 27.500 (simple 25.000);
  - repartiment per superfície 300 i per habitatges 720.
- E10-035 (eixos intercanviats): Catalunya 40,5–43° N i 0–3,5° E → a prop de l'equador, a
  l'Àfrica oriental.
- Resultat: 50 preguntes · B/M/A 10/24/16 · T/P 25/25. Cap avís.

### E11 · Metadades i estàndards estadístics (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 001 i 002; alta 007 i 008; la resta, mitjana.
- 40 noves (011–050) sobre tipus de metadades (estructurals, de procés, de referència), definició i
  execució de regles, paradades i llinatge, producció dirigida per metadades, GSBPM 5.2 (fases,
  subprocessos 1.2, 1.5, 2.4/4.1, 2.5/3.2, 3.5/3.6, 5.1, 5.5, 5.6/5.7, 6.2, 6.4, 7.1, 7.5, 8.3,
  aspectes transversals), GSIM 2.0 (grups, variables), SDMX (DSD, MSD, dataflow, atributs), DDI,
  XML ben format i vàlid, JSON-stat (mida i ordre dens, zero i `null`), DCAT. Càlculs verificats
  amb R: cub 5·2·3 = 30 cel·les; posició de (B, 2025) = 7.
- Les pràctiques d'aquest tema són sobretot casos d'assignació a subprocessos i estàndards.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís.

### E12 · Bases de dades i sistemes de gestió (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 003 i 004; alta 007 i 009; la resta, mitjana.
- 40 noves (011–050) sobre base de dades i SGBD, esquema i estat, nivells i independència, disseny,
  integritat i qualitat, bases distribuïdes (fragmentació, replicació, consistència eventual, CAP,
  2PC), tres capes, injecció SQL, components del gestor, ACID, anomalies de concurrència, índexs,
  seguretat, claus, granularitat, formes normals (1FN, 2FN, 3FN), anomalies, SQL (WHERE/HAVING,
  GRANT/REVOKE, ORDER BY, NULL), unions, OLTP/OLAP, esquema en estrella, NoSQL, fragmentació per
  clau, còpies de seguretat i criteris d'elecció. Resultats verificats amb R (base R; RSQLite no
  està instal·lat): consulta agregada → A (2) i C (3); `LEFT JOIN` 6 files (`INNER` 4);
  actualització perduda 6 en lloc de 7.
- **Convenció de taules:** les columnes de les taules s'alineen a la dreta (dades numèriques), tret de
  la primera. Per a taules de text, cal escriure el separador amb alineació explícita
  (`|:---|:---|`); `quiz.css` respecta ara `align="left"` i `align="center"`. Aplicat a E12-038.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Web renderitzada amb 1.330
  preguntes.

### E13 · Programació orientada a objectes (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 001, 002 i 006; alta 010; la resta, mitjana.
- 40 noves (011–050): 20 teòriques (abstracció, constructor, estat, encapsulació i ocultació,
  invariant, visibilitat, composició, substitució, diamant, sobrecàrrega i redefinició, tipus i
  enllaç estàtic/dinàmic, plantilles, mètodes abstractes, interfícies, vtable, RTTI,
  `dynamic_cast`, Java/Python, S3 de R) i 20 pràctiques de lectura de codi Python i C++ (estat
  propi, invariant, classe abstracta, polimorfisme, MRO, `isinstance`, mètode no virtual,
  `dynamic_cast` → `nullptr`, sobrecàrrega, diamant no virtual, plantilles, `protected`, duck
  typing, scikit-learn).
- No hi ha Python ni compilador C++: tots els fragments s'han traçat a mà. Cap enunciat fa
  referència a «l'exemple anterior» (les preguntes surten en ordre aleatori).
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Comprovat visualment
  (blocs de codi amb sagnat).

### E14 · Programari per a la producció i l'anàlisi estadística (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 001, 005 i 007; alta 003; la resta, mitjana.
- 40 noves (011–050): interfície gràfica i sintaxi, macros, reproduïbilitat, SAS (DATA/PROC,
  variables de macro `%LET`/`&`), SPSS (sintaxi enganxada, `DEFINE`/`!ENDDEFINE`), pesos i mostres
  complexes (`PROC SURVEY…`, Complex Samples), R i paquets, biblioteques de Python, quaderns, git i
  `renv`/`conda`, llavor aleatòria, JDemetra+ (v2/v3, `rjd3`), estacionalitat i calendari,
  revisions, mu/tau-ARGUS i sdcMicro/sdcTable, revelació indirecta, VTL i
  validate/errorlocate/simputation, fastLink/Splink/RELAIS, `sampling`/`PROC SURVEYSELECT`,
  survey/ReGenesees/CALMAR (no mantingut per Insee) i eines per fase del GSBPM.
- Verificat amb R: E14-036 → 30; E14-037 → 28 (33 amb `> 18`, 24,75 sense filtre);
  E14-044 → cel·la oculta 180.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Comprovat visualment (codi SAS,
  R i Python; `$` dins de codi en línia no es pren com a fórmula).

### E15 · Big data i processament de dades massives (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 001, 002 i 006; alta 005; la resta, mitjana.
- 40 noves (011–050): definició i V, tipus de dades, aplicacions i context europeu (ESSnet, Trusted
  Smart Statistics, Web Intelligence Hub), origen i representativitat, canvis en la font,
  normalització (dates, unitats, harmonització conceptual, estandardització), enllaç determinista i
  probabilístic, bloqueig, escalabilitat, MapReduce, Hadoop/Spark, tolerància a fallades, lots i
  flux, combinació de mitjanes, seguretat, RGPD (art. 5, 25, 32, 35, 89), anonimització, PET i ENS.
- Verificat amb R: 70.000 € de diferència; $z=2{,}5$; bloqueig $6\cdot10^8 \to 3\cdot10^6$;
  mitjana amb absents 19 (17,5 simple, 13,6 amb 14 registres); shuffle A [10, 7], B [5, 2], C [3];
  partició desequilibrada ≈ 1,43 vegades.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís.

### E16 · Intel·ligència artificial i aprenentatge automàtic (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 001 i 006; alta 010; la resta, mitjana.
- 40 noves (011–050): IA i regles, algoritme/model, tipus d'aprenentatge, IA generativa i
  al·lucinacions, regressió logística, arbres, SVM, $k$-means/ACP, veïns més propers, paràmetres i
  hiperparàmetres, validació creuada i sèries temporals, fuita d'informació, sobreajustament,
  mesures de rendiment, neurona, descens del gradient, èpoques, arquitectures, biaixos, equitat,
  supervisió humana, transparència, Reglament d'IA (art. 5, proveïdor/desplegament, calendari) i
  art. 22 RGPD.
- **Dates a revisar si canvia la situació:** E16-049 (calendari del Reglament (UE) 2024/1689
  modificat pel 2026/1744: annex III, 2-12-2027; annex I, 2-8-2028).
- Verificat amb R: kNN 220; llindars 2 i 3; sensibilitat 80% i precisió 66,7%; EAM 2 i EQM 6;
  pes 1,95; 500 actualitzacions; ReLU 0.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís.
- **Bloc E1 (temes 1–16) acabat: 1.490 preguntes al banc.** Web renderitzada i proves de cap a cap
  superades. Proper tema: E17 (`temari_especific_17_33.tex`).

## Revisió de distractors E01–E16 (acabada el 2026-12-18)

L'usuari ha demanat, abans de continuar amb l'E17, revisar les opcions de resposta dels temes 1–16:
algunes preguntes «difícils» es resolien descartant opcions evidents.

**Criteri.** A les d'**alta**, cada distractor ha de requerir un detall concret per descartar-lo:
òrgan, article, data, termini o terme proper intercanviat, o una afirmació gairebé correcta amb un
sol detall erroni. Les quatre opcions han de tenir una llargada i un to semblants; la correcta no
pot ser l'única llarga o matisada. Cal evitar absoluts fàcils de descartar («sempre», «només»,
«cap», «qualsevol») i opcions absurdes. Les de **mitjana** marcades es corregeixen si tenen opcions
òbvies. Es manté la lletra correcta (la distribució per lletres no canvia). Si canvien els
distractors, s'actualitza l'explicació perquè no en citi de vells.

**Procediment per tema:**

1. `Rscript scripts/bolca_revisio.R ENN > <scratchpad>/bolca_ENN.txt` i llegir-lo (alta + mitjana
   marcades, amb la correcta indicada per `*`).
2. Escriure `banc/_staging/ENN-revisio.yml` (amb Write) amb una entrada per pregunta a canviar:
   `id` i els camps nous (`opcions` amb les 4 opcions, `explicacio`; també s'admeten `enunciat`,
   `correcta` i `dificultat`). Format: el mateix que els esborranys (`- |-`).
3. `Rscript scripts/revisa_preguntes.R ENN`: substitueix els camps per id conservant el format, i
   reanomena la revisió a `.aplicat`.
4. `Rscript scripts/construir_banc.R` sense errors. Anotar el tema a la llista de sota.
5. En acabar els 16 temes: `quarto render` i `Rscript scripts/prova_web.R`.

**Progrés** (alta revisades + mitjana marcades revisades):

- [x] E01: 16 canviades (alta 014, 016, 020, 027, 036, 037, 039, 043, 044, 046, 048; mitjana 015,
  017, 023, 026, 038). Les altres alta (005, 019, 029, 030, 033) ja tenien distractors de detall.
- [x] E02 (15: alta 006, 014, 018, 029, 033, 034, 043, 049; mitjana 007, 009, 020, 040, 041, 044, 050) · [x] E03 (20: alta 017, 020, 026, 030, 032, 034, 037, 047, 050; mitjana 012, 016, 021, 025, 027, 028, 035, 036, 038, 041, 045) · [x] E04 (22: alta 001, 015, 016, 018, 025, 030, 032, 034, 036, 044; mitjana 005, 017, 021, 023, 026, 029, 035, 037, 038, 041, 042, 043) · [x] E05 (23: alta 014, 015, 019, 022, 026, 028, 029, 038, 040, 045, 050; mitjana 005, 009, 013, 024, 030, 031, 033, 034, 035, 041, 044, 048) · [x] E06 (29: alta 007, 020, 021, 022, 024, 027, 031, 035, 039, 042, 044, 045, 047, 050; mitjana 005, 008, 009, 013, 015, 017, 023, 025, 028, 032, 036, 040, 046, 048, 049) · [x] E07 (8: alta 016, 018, 029, 047; mitjana 003, 015, 026, 030) · [x] E08 (18: alta 018, 021, 025, 027, 029, 045, 047, 050; mitjana 003, 009, 013, 014, 017, 022, 026, 030, 032, 035) · [x] E09 (20: alta 008, 009, 016, 022, 023, 025, 035, 042, 046, 049; mitjana 010, 015, 019, 027, 028, 030, 038, 040, 045, 050) · [x] E10 (31: alta 006, 015, 017, 020, 023, 026, 027, 029, 034, 037, 039, 041, 044, 047, 049; mitjana 002, 004, 005, 012, 013, 014, 016, 022, 024, 025, 028, 030, 036, 040, 042, 048)
- [x] E11 (21: alta 016, 017, 021, 023, 025, 027, 029, 035, 037, 049; mitjana 005, 014, 015, 018, 022, 024, 026, 028, 030, 045) · [x] E12 (29: alta 009, 015, 017, 019, 020, 021, 022, 027, 030, 033, 034, 046, 047, 048; mitjana 014, 016, 018, 023, 025, 026, 028, 029, 032, 036, 037, 040, 042, 044, 050) · [x] E13 (30: alta 016, 018, 019, 021, 022, 024, 026, 027, 028, 036, 038, 040, 041, 045, 047, 050; mitjana 003, 004, 014, 015, 020, 023, 025, 029, 033, 035, 042, 044, 046, 048) · [x] E14 (31: alta 003, 013, 015, 017, 018, 022, 025, 028, 029, 030, 033, 039, 042, 044, 046, 049; mitjana 009, 012, 014, 016, 020, 021, 024, 026, 027, 032, 038, 041, 043, 047, 050) · [x] E15 (22: alta 005, 014, 016, 017, 019, 022, 024, 026, 029, 033, 037, 040, 047, 049; mitjana 004, 018, 023, 025, 030, 032, 034, 048) · [x] E16 (28: alta 018, 019, 022, 023, 025, 026, 029, 030, 033, 037, 039, 040, 048; mitjana 002, 004, 005, 007, 009, 013, 016, 017, 021, 027, 032, 036, 038, 047, 050)

**Tancament (2026-12-18).** Els 16 temes revisats: 362 preguntes canviades en total (E01 16,
E02 15, E03 20, E04 22, E05 23, E06 29, E07 8, E08 18, E09 20, E10 31, E11 20, E12 29, E13 30,
E14 31, E15 22, E16 28). Lletres correctes comprovades sense canvis en cada tema; el banc continua
amb 1.490 preguntes; `quarto render` correcte i `prova_web.R`: totes les proves superades.
Els temes nous (E17 en endavant) s'han d'escriure directament amb aquest criteri.

## Publicació de la web, pas 1 (2026-12-18)

Decisió: repositori públic propi `tests-907` a GitHub, amb GitHub Pages des de `main` → `/docs`
(<https://joelardiaca.github.io/tests-907/>), que després es pot enllaçar des de la web personal.
La faran servir dues persones, cadascuna amb el seu PC i també amb el mòbil. Git el porta
l'usuari: Claude no executa cap ordre de git (només en dona les instruccions).

Fet en aquest pas:

- `noindex, nofollow` a totes les pàgines (`_quarto.yml`, `include-in-header`) i `.nojekyll`
  (es copia a `docs/`). El README explica la publicació i ja no té camins amb el nom d'usuari.
- Mòbil: les taules amples (Inici, Temari, resultats) es desplacen dins del seu espai
  (`assets/estil.scss`); el codi en línia es pot partir (`quiz.css`); les fórmules en bloc que no
  caben es parteixen en línies o es redueixen amb `assets/app/formules.js` (es recalcula en carregar
  les fonts de KaTeX i en girar el mòbil). A 390 i 360 px cap pàgina ni cap fórmula del banc
  desborda (a 320 px, 8 fórmules es llisquen, amb la vora esvaïda com a avís).
- Contingut retocat perquè hi càpiga: E10-033 (diferències de coordenades a part), E40-008 i
  E41-006 (el text llarg fora de la fórmula). **En escriure temes nous:** càlculs com a cadenes
  d'igualtats, fórmules independents separades amb `\qquad` i frases fora de `\text{}`.
- `prova_web.R` comprova també el noindex, `.nojekyll`, el mòbil a totes les pàgines (i als
  resultats del simulacre) i la partició de fórmules: 51 proves superades.

Pendent (passos 2–4): estadístiques per persona i dispositiu. Pla: desament local (localStorage
amb prefix propi, perquè totes les webs `*.github.io` comparteixen origen) i sincronització amb un
Google Sheets del compte personal de l'usuari mitjançant un Apps Script publicat com a aplicació
web (àlies + PIN, llista blanca d'usuaris). Cal preguntar si volen la vista comparativa entre
tots dos i el botó «notifica un error»: **resposta (2026-12-18): no cal cap dels dos.**

## Publicació de la web, pas 2: historial i estadístiques (2026-12-18)

- `assets/app/historial.js`: cada test acabat (test, simulacre o repàs) es desa a `localStorage`.
  Amb àlies i PIN, es sincronitza amb el full de càlcul: el servidor mana, i els tests fets sense
  connexió queden pendents fins que es poden enviar. En entrar, els tests fets abans d'identificar-se
  en aquell dispositiu es poden afegir al compte.
- Pàgina `estadistiques.qmd` (menú «Estadístiques») amb el resum, l'evolució de la nota, les
  preguntes per repassar (la darrera resposta va ser un error o un blanc), on encertes i on falles
  (per bloc, tema, dificultat i tipus, amb les preguntes vistes de cada grup) i l'historial.
  La línia «Desat a l'historial…» surt als resultats de cada test.
- Servidor: `_apps-script/Codi.gs`, amb els fulls `usuaris` (llista blanca: àlies i PIN) i
  `tests`. Bloqueja un àlies 15 minuts després de 5 intents fallits i només deixa passar camps
  validats (no hi pot arribar cap fórmula). Instruccions: `_apps-script/README.md`.
- `config.js` encara té l'URL buida: fins al pas 4, l'historial es desa només al navegador.
- `prova_web.R`: 72 proves superades, entre elles l'historial amb un servidor simulat que executa
  `processa()` de `Codi.gs`.

Pendent: pas 3 (l'usuari crea el full i publica l'script) i pas 4 (posar l'URL a
`assets/app/config.js`, renderitzar, provar-ho contra el servidor real i fer push).

## Publicació de la web, passos 3 i 4 (2026-12-18)

- Pas 3 (usuari): full «Tests 907 · historial» al compte personal, Apps Script `tests-907` amb
  `Codi.gs`, `configura` executada, usuaris donats d'alta i aplicació web publicada.
- Pas 4: l'URL és a `assets/app/config.js`. Comprovat: el GET torna `{"ok":true,…}`, i una
  petició buida des de la web oberta amb `file://` arriba al servidor i torna la resposta (no
  hi ha problema de CORS; a github.io serà igual). `prova_web.R` no toca mai el full real: força
  l'URL buida i, a la secció [10], fa servir el servidor simulat. 73 proves superades.
- Falta la prova amb un àlies i un PIN reals, que la fa l'usuari: entrar a Estadístiques, fer
  un test, veure'n la fila al full `tests` i entrar des del mòbil.
- Si es canvia `Codi.gs`: Implementar → Gestionar implementaciones → versió nova (es manté l'URL).
