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

## Bloc E2: fonaments i mètodes estadístics (temes 17–33)

Fórmules pensades per al mòbil: cadenes d'igualtats, `\qquad` entre fórmules independents i les
frases llargues fora de `\text{}` (`formules.js` les parteix o les redueix si cal).

### E17 · Probabilitat (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 002 i 004; alta 009; la resta, mitjana.
- 40 noves (011–050): espai mostral, sigma-àlgebra, propietats deduïdes dels axiomes,
  subadditivitat, De Morgan i diferència, probabilitat zero ≠ impossible, principi multiplicatiu,
  seleccions ordenades i combinacions (amb repetició: resultats no equiprobables), definició de
  la condicionada, complements condicionats, regla del producte per a tres, independència
  (complements, simetria, dos a dos ≠ mútua), probabilitat total com a mitjana ponderada,
  Bayes (a priori/a posteriori), taxa base, sensibilitat/especificitat i valors predictius;
  pràctiques de daus (suma, màxim, «almenys un 6»), coincidència de mesos, mostres sense
  reemplaçament, no-resposta per zones i errors per mode d'entrevista.
- Verificat amb R (amb simulació a la coincidència de mesos): 1/12; 0,43; 0,29; Bayes 0,44;
  15,5%; VPP 0,162 (190/1.170); VPN 97,6%; 0,68; 7/36; 1/11; 108/220.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.530 preguntes.
  Proper tema: E18 (`temari_especific_17_33.tex`, a partir de la línia 325).

### E18 · Distribucions de probabilitat (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 001 i 002; alta 010; la resta, mitjana.
- 40 noves (011–050): propietats i salts de $F_X$, $F(b)-F(a)$, $\operatorname{Var}(a+bX)$,
  linealitat de l'esperança amb dependència, $\operatorname{Var}(X\pm Y)$ amb covariància,
  independència ⇒ incorrelació (no al revés), Poisson ($E=\operatorname{Var}$, procés escalat,
  aproximació a la binomial), geomètrica (convenció de R, $P(X>k)$), exponencial (taxa/escala,
  manca de memòria), normal (simetria, 68–95–99,7, estandardització, quantil, diferència de
  normals), sense reemplaçament ≠ binomial, Txebixov (supòsits, $k\leq1$, mitjana mostral),
  LGN vs TCL, abast del TCL, correcció de continuïtat, TCL per a proporcions i per a errors
  uniformes, khi-quadrat, graus de llibertat $n-1$, moments de la $t$, $T^2\sim F_{1,\nu}$ i $1/F$.
- Verificat amb R (simulació a la 048 i la 050): 0,1353; 0,0668; 12,96; 0,4219; 0,3020; 0,49;
  0,0228; 37; 0,1841 (exacta i amb correcció); 0,25; 0,8009; 2.184; 0,1587; 0,4912; 0,5488; 0,0455.
- Mòbil: a 360 px, cap fórmula a lliscar; la més petita al 80% (E18-003). Les explicacions amb
  dues fórmules llargues separades per `\qquad` es parteixen millor en blocs `\[…\]` separats.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.570 preguntes.
  Proper tema: E19 (`temari_especific_17_33.tex`, a partir de la línia 754).

### Correcció: opcions que el Markdown convertia en llistes (2026-12-18)

- Les opcions formades només per «enter + punt» (p. ex. «13.») es convertien en `<ol start="13">`
  buides: 46 preguntes afectades (E05–E36, sobretot pràctiques amb resultats enters).
- `construir_banc.R` (`a_html`, només per a opcions) ara escapa un número o un guió inicial, i el
  build s'atura si alguna opció torna a generar un bloc HTML (llista, títol…). Les llistes dels
  enunciats i de les explicacions són volgudes i no es toquen.

### E19 · Estimació estadística (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 001 i 008; alta 010; la resta, mitjana.
- 40 noves (011–050): paràmetre/estadístic, error estàndard, biaix i EQM, robustesa (mediana,
  punt de ruptura, mitjana retallada, MAD), mètodes vs propietats, i.i.d. vs MAS sense
  reemplaçament, eficiència, Cramér-Rao, consistència (condició suficient, $X_1$ i
  $\bar X_n+1/n$), suficiència (Bernoulli, factorització), Rao-Blackwell, versemblança i
  log-versemblança, moments (normal amb dos moments, uniforme), MV (Poisson, uniforme a la
  frontera, límits), asimptòtica (error estàndard amb $I_1$), Bayes (pèrdua, Beta, pes de la
  inicial segons $n$), combinació d'estimadors i estimador esbiaixat amb menys EQM.
- Verificat amb R (simulació a 042, 049 i 050): 32,67/16; 9; 6,67; 2; 2/7; 0,0229; 7,375;
  0,0016; 0,2; 0,275; 0,556/0,593; MAD 2; 11,2/9,1; 0,0401; 1,25; 3,56.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.610 preguntes.
  Proper tema: E20 (`temari_especific_17_33.tex`, línies 1070–1347).

### E20 · Intervals de confiança (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 004 i 010; alta 008; la resta, mitjana.
- 40 noves (011–050): què és aleatori, marge d'error, cobertura exacta/conservadora/asimptòtica,
  interpretació d'un interval observat (incl. la trampa de les mitjanes futures), quantitat
  pivotal, inversió de contrastos, Wald i els seus límits (proporció prop de 0, Wilson),
  bootstrap amb conglomerats, distribució de referència, interval per a $\sigma^2$ i $\sigma$,
  cotes unilaterals ($z$ i $t$), bilateral 90% ↔ unilateral 95%, credibilitat vs confiança,
  regió de Wald (el·lipse, $\chi^2_{0{,}95,2}$), Bonferroni (cobertura conjunta i quantil),
  grandària (mitjana, proporció amb i sense informació prèvia, ×4 per reduir el marge a la
  meitat, població finita, DEFF, no-resposta), cobertura estimada per simulació.
- Verificat amb R (simulació de la cobertura de Wald a la 047, ≈86%): [112,01; 127,99];
  [190,13; 209,87]; [0,255; 0,345]; 601; 166; 462; 76,71; 1,94; [11,83; 83,33]; 2,394; 750;
  788; 246; [−0,014; 0,094] (Wilson [0,011; 0,135]); 0,0069; 47,50.
- De pas: E41-006 tornava a sortir com a «cal lliscar» a 360 px; el text «milions de tones» ha
  sortit de la fórmula.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.650 preguntes.
  Proper tema: E21 (`temari_especific_17_33.tex`, a partir de la línia 1348).

### E21 · Contrastos d'hipòtesis (completat)

- Les 10 dels apunts són correctes. Dificultat: baixa 002 i 008; alta 005; la resta, mitjana.
- 40 noves (011–050): errors de tipus I/II, hipòtesis simples i compostes, no rebutjar ≠
  demostrar, regla $p\leq\alpha$, factors de la potència, significació vs importància pràctica,
  dualitat amb els intervals, dades aparellades, $t$ combinada vs Welch, variàncies ($\chi^2$ i
  $F$ bilateral, sensibles a la no-normalitat), ANOVA (graus, $F$ a partir de SC), raó de
  versemblances generalitzada, homogeneïtat vs independència, ajustament amb paràmetres estimats
  ($k-1-r$), K-S amb paràmetres estimats, ratxes, signes (recompte i valor $p$), Mann-Whitney
  (= Wilcoxon de suma de rangs; nul·la d'igualtat de distribucions), comparacions múltiples
  ($1-0{,}95^m$, Bonferroni, Holm, BH, Tukey), proporcions (una i dues, $Z^2=Q$), potència
  planificada i absència d'evidència.
- Verificat amb R (`p.adjust` per a Holm i BH; `chisq.test` per a $Z^2=Q$): $T=1{,}6$; $Z=3$;
  42; $T=2$; 0,2262; 2 de 8; $Q=30$; $Q=2{,}67$; potència 0,8038; Bonferroni 1 / Holm 4; BH 2;
  $Z=1{,}71$; 3 gl; $F=3$; $p=0{,}0215$; [1,04; 4,96] i [−4,84; 10,84].
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.690 preguntes.
  Proper tema: E22 (`temari_especific_17_33.tex`, línies 1674–2053).

### E22 · Mostreig d'unitats elementals (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 002,007 --alta 010`.
- 40 noves (011–050): marc, cobertura, quotes, pes N/n, estratificació, inferència de disseny,
  π per extracció vs inclusió, periodicitat, DEFF, afixacions (proporcional, uniforme, Neyman,
  òptima amb costos), FPC, condicions de HT, π_ij, Hansen–Hurwitz, variància del sistemàtic,
  biaix de cobertura, unitats amb certesa.
- Verificat amb R (`calc_e22.R`): HT 125 i 170 (N=20, mitjana 8,5); HH 493,3; SE total 3.899;
  SE 46,7; Neyman 20/40/40; òptima 60/80; n=323; n_ef=800; SE estratificat 1,90; πps pes 3,33;
  π_ij 1/19; semiamplada 3,53; proporció ponderada 0,85; 4×385=1.540.
- E22-014: el validador compara opcions sense distingir majúscules («$n/N$» = «$N/n$»):
  s'hi va afegir una justificació diferent a cada opció.
- Escaneig a 360 px: cap LLISCA (mínim 0,8em: 034, 043, 048). `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.730 preguntes.
  Proper tema: E23 (`temari_especific_17_33.tex`, línies 2054–2336).

### E23 · Conglomerats, etapes i panells (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 002,004 --alta 010`.
- 40 noves (011–050): conglomerats d'una etapa, UPM, atrició, condicionament, transversal vs
  longitudinal, autoponderació (πg=cMg, m fix; no implica independència), DEFF≈1+(b−1)ρ i el seu
  abast, repartiment entre conglomerats, pesos transversals/longitudinals, jackknife, bootstrap
  (rèpliques, conglomeració), linealització i BRR, poques UPM, ajustos a les rèpliques.
- Verificat amb R (`calc_e23.R`): π 0,0125; pes PPS 1.000; HT dues etapes 350; m=30; n_ef 600,
  490/828; 1.200 entrevistes; 100 conglomerats; igual pressupost 271 vs 276; SE canvi 3,58;
  z=2,32; superposicions 1/2 (anual, +2) i 1/6 (trimestral, +5); jackknife 30 rèpliques i
  v_JK 1,67; SE bootstrap 1,58; SE total conglomerats 42,6 (simulació: v̂ insesgat).
- Escaneig a 360 px: cap LLISCA; E23-034 (0,79em) escurçada. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.770 preguntes.
  Proper tema: E24 (`temari_especific_17_33.tex`, línies 2337–2618).

### E24 · Estimació assistida i integració de dades (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 001,010 --alta 005`.
- 40 noves (011–050): informació auxiliar, raó (biaix, ECM), regressió i GREG, guany de precisió,
  postestratificació (moment, totals conjunts, cel·les buides), raking (marginals, iteracions),
  calibratge (constant, distàncies, pesos negatius/extrems, retall, quotes), harmonització, fusió
  (independència condicional, límits), acarament (determinista, errors, selecció).
- Verificat amb R (`calc_e24.R`): raó 36/48/37,5; regressió 46/34,5/460; mitjana reg. 53;
  GREG 110; postestratificació 1,25, 12,5/8,33, 25, 3.800, 11%; raking 1,11 i 48 joves;
  retall+recalibratge 42,9; omesos 80; correlació 0,50→0,45 amb 10% de falsos (simulació);
  fusió 6% amb límits [0; 0,20]; estrangers enllaçats 15,6%.
- Incidència: un `perl -e` amb `$5…` a la substitució va interpolar variables i va esborrar
  text de dues explicacions (033, 049); detectat per l'avís de LaTeX i corregit amb Edit.
  Per a substitucions amb `$`, fer servir Edit, no perl/sed.
- Escaneig a 360 px: cap LLISCA (mínim 0,81em). `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.810 preguntes.
  Proper tema: E25 (`temari_especific_17_33.tex`, línies 2619–3002).

### E25 · Regressió lineal (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 006,008 --alta 004`.
- 40 noves (011–050): rang de Pearson, residu vs error, MQO, linealitat en paràmetres,
  normalitat, R² i R² ajustat, Gauss–Markov, autocorrelació (DW, Breusch–Godfrey, HAC),
  heteroscedasticitat (ventall, MQP), multicol·linealitat (VIF), endogeneïtat, variables
  omeses/irrellevants, RESET, Chow (variàncies diferents), palanca/influència, Spearman/Kendall,
  khi-quadrat i Fisher.
- Verificat amb R (`calc_e25.R`): t=3; r=0,8; canvi d'unitats 0,02 i t=4; R²aj 0,56; F=t² 6,25;
  IC [0,28; 1,32]; F global 11,11; Chow F=6; VIF 5 i 5,26 (√=2,29); residu 100; DW 0,8
  (simulació); biaix per omissió 100 (simulació); semiamplada predicció 20,9; τ=0,6 (ρs=0,8);
  χ²=4; interacció 500; efecte marginal 30; t=2,5 per a H0: β=1.
- Escaneig a 360 px: cap LLISCA (mínim 0,81em). `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.850 preguntes.
  Proper tema: E26 (`temari_especific_17_33.tex`, línies 3003–3445).

### E26 · Models per a variables qualitatives (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 001,004 --alta 010`.
- 40 noves (011–050): variables fictícies i referència, interaccions (diferència de
  diferències, rectes), ANOVA (variació entre/dins, Welch, Tukey), ANCOVA (diferència ajustada),
  lògit (odds, raó d'odds, efecte marginal, separació), pròbit (Φ, punt de partida), multinomial
  (raó respecte de la referència, IIA), log-lineals (independència, saturat), supervivència
  (censura, S(t), risc, KM, log-rank, Cox, riscos proporcionals, censura informativa).
- Verificat amb R (`calc_e26.R`): odds 3; p=0,8; OR 0,61 (−39%); HR 2,72 i 2,01; ANCOVA 5 vs 13;
  interacció 4; KM 0,72; h·Δt 0,02; multinomial 0,50; OR 3 → 0,67; pròbit 9,2 pp; X=30;
  χ² 16,67 (Yates 15,04; Neyman 20,83); condicional 0,30; efecte marginal 0,15; F=3;
  canvi de referència 8 (comprovat amb lm).
- Escaneig a 360 px: cap LLISCA (mínim 0,84em). `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.890 preguntes.
  Proper tema: E27 (`temari_especific_17_33.tex`, línies 3446–3836).

### E27 · Reducció de dimensionalitat i agrupament (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 004,008 --alta 002`.
- 40 noves (011–050): no supervisat, valors propis, estandardització, criteri λ>1, càrregues vs
  coeficients, abast de l'ACP; correspondències (perfils, masses, inèrcia, distància χ²,
  contribució vs cosinus², proximitat fila–columna); conglomerats (dendrograma i tall, enllaços
  simple/complet/mitjà, Ward, k-means i inicialització, Gower i k-medoides, silueta, validació,
  agrupament de variables amb r o |r|).
- Verificat amb R (`calc_e27.R`): 60%; perfil 0,2/0,3/0,5; d=5; 45%; 3 components (80%);
  puntuació 0,2; massa 0,20; silueta 0,6; centre (3,3); enllaços 3/7/5; residu 6,32; tall 4 grups;
  Ward +6; inèrcia 0,40 (χ²=120); càrrega 0,80; comunalitat 0,73; SSW 6; distància χ² 1,02.
- Escaneig a 360 px: cap LLISCA (mínim 0,81em). `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.930 preguntes.
  Proper tema: E28 (`temari_especific_17_33.tex`, línies 3837–4249).

### E28 · Anàlisi factorial i discriminant (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 004,008 --alta 009`.
- 40 noves (011–050): discriminant vs agrupament, comunalitat/unicitat, càrregues, supòsits,
  factor principal, màxima versemblança i unicitats negatives, anàlisi paral·lela, rotació
  (varimax, obliqua, patró vs estructura, comunalitat amb factors oblics), puntuacions factorials;
  LDA/QDA, a priori, costos, posteriors, eixos min(p, G−1), matriu de confusió, validació.
- Verificat amb R (`calc_e28.R`): ψ=0,4; encert 70%; llindar 25; h²=0,65; 2 factors; h² 0,65
  conservada; factor 29%; posteriors 0,73 i 0,40 (simulació 0,402); llindars 10,61 i 11,31;
  encert 75%/C 50%; correlació reproduïda 0,50; càrrega rotada 0,12; QDA 30 paràmetres; 82%/B 30%.
- Escaneig a 360 px: cap LLISCA (mínim 0,85em). `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 1.970 preguntes.
  Proper tema: E29 (`temari_especific_17_33.tex`, línies 4250–4629).

### E29 · Nombres índexs (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 008,009 --alta 002`.
- 40 noves (011–050): taxes i índexs simples, % vs punts percentuals, taxa mitjana acumulativa,
  Laspeyres/Paasche/Fisher, índexs de quantitats i de valor (descomposició P_L·Q_P), reversibilitat
  temporal i factorial, transitivitat i encadenament, referència vs ponderacions, deflació i elecció
  del deflactor, enllaç de sèries, agregats elementals (Jevons/Carli/Dutot), IPC com a Lowe
  encadenat, variació mitjana anual vs desembre/desembre, desacceleració vs deflació.
- Verificat amb R (`calc_e29.R`): P_L 125, P_P 119,51, P_F 122,23, Q_L 102,5, Q_P 98, I_V 122,5;
  15%; 125; 120; −4%; 10%; enllaç 154; real 0%; encadenat 109,26; Jevons 106,07; mitjana anual 4%
  (des./des. 3%); Laspeyres invers 83,67; PIB real 4,96%; enllaç 10,7%; Laspeyres ponderat 116;
  nivell 108,15.
- Escaneig a 360 px: cap LLISCA (mínim 0,8em). `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.010 preguntes.
  Proper tema: E30 (`temari_especific_17_33.tex`, línies 4630–5199).

### E30 · Models de sèries temporals (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 001,007 --alta 005`.
- 40 noves (011–050): soroll blanc (i independència), passeig aleatori, ordres ARIMA/SARIMA,
  validació temporal, estacionarietat estricta/feble, FACP, invertibilitat, Ljung–Box, tendència
  determinista vs estocàstica, Granger, regressió espúria, ADF+KPSS, Engle–Granger (valors crítics),
  rang de Johansen, Cholesky, canvi estructural, VAR en diferències vs VECM, sobrediferenciació.
- Verificat amb R (`calc_e30.R`, amb simulació per a la variància AR(1) i la FAC MA(1)): ρ(2)=0,64;
  μ=c/(1−φ)=5; var 1,5625; ρ(1) MA 0,40; predicció 2 passos 12; 13 observacions perdudes; ECM −1 i
  −0,5; deriva 102; arrels AR(2) 2 i 1,43; vida mitjana 7 (φ=0,9); MA(1) 23 i 20; Ljung–Box 10 gl;
  VAR 39 coeficients; ΔΔ12=5; impuls–resposta 0,343 i acumulat 3,33.
- Escaneig a 360 px: cap LLISCA (mínim 0,81em). `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.050 preguntes.
  Proper tema: E31 (`temari_especific_17_33.tex`, línies 5200–5593).

### E31 · Ajust estacional i intervencions (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 001,006 --alta 003`.
- 40 noves (011–050): objectiu de l'ajust, irregularitat a la sèrie ajustada, pols/esglaó/rampa,
  additiu vs multiplicatiu, TRAMO, AO/LS/TC, Pasqua, atípics reals, regARIMA en logaritmes,
  desestacionalitzada vs tendència–cicle, taxes interanuals i calendari, descomposició canònica,
  Wiener–Kolmogorov, filtres 3×3/3×5, M1–M11 i Q, ajust concurrent, directe vs indirecte, QS i
  espectre.
- Verificat amb R (`calc_e31.R`): 120; 110; 350; 1,5; 196; 468; e^0,02−1=2,02%; TC 6,86;
  variació ajustada −1,2%; filtres (1,2,3,2,1)/9 i (1,2,3,3,3,2,1)/15; transferència acumulada 12,5;
  e^0,05−1=5,13%; calendari+estacional 620; log 200,00; indirecte 250; rampa 15.
- Escaneig a 360 px: cap LLISCA (mínim 0,85em). `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.090 preguntes.
  Proper tema: E32 (`temari_especific_17_33.tex`, línies 5594–5996).

### E32 · Models de dades de panell (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 001,006 --alta 008`.
- 40 noves (011–050): definició i panell equilibrat, λ_t i a_i, within, variables constants absorbides,
  factors omesos variables, significat d'«aleatori», covariància σ_a², avantatges i risc dels efectes
  aleatoris, intercept aleatori/multinivell, pooled, exogeneïtat estricta, primeres diferències vs
  within (T=2 i T=3), Hausman, errors agrupats (pocs grups), panells dinàmics, atrició, trampa dels
  indicadors, Mundlak.
- Verificat amb R (`calc_e32.R`, amb lm() i simulació de la correlació intraindividual): 1.000; 5,8;
  0,2; −2/0/2; 49; FD 1,2 (pooled 2,04); ρ=0,4; 15 coeficients; Mundlak 5,9; within 1,5 (pooled
  1,85); 5 i 2; 198 gl; FD 0,80 vs within 0,93 amb T=3; 6,5.
- Escaneig a 360 px: cap LLISCA (mínim 0,89em). `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.130 preguntes.
  Proper tema: E33 (`temari_especific_17_33.tex`, línies 5997–6273).

### E33 · Inferència causal i experiments (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 001,006 --alta 008`.
- 40 noves (011–050): τ_i i ATE, associació vs causalitat, assignació vs selecció aleatòria,
  heterogeneïtat, interferència, blocs, factorials, ajust per variables prèvies vs posteriors,
  contaminació, preespecificació i multiplicitat, abans–després, consistència, RDD, DiD, Wald
  (complidors), comparació segons tractament rebut, braços i precisió, decisió pública.
- Verificat amb R (`calc_e33.R`, amb simulació de l'estimador de Wald): 5; 6 pp; 3; ITT 8; Wald 12 i
  8 (amb participació al control); MDE 5,6; ×4 mostra; interacció 6; efecte mitjà 9; relatiu 20%;
  1−0,95^20=64%; MDE conglomerats 5,6 i 4,24 (DEFF 2); ITT 8 vs participants 20; EE +15%; DiD 4;
  IC [3,1; 16,9].
- Escaneig a 360 px: cap LLISCA (mínim 0,91em). `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.170 preguntes.
  **Bloc E2 (E17–E33) complet.** Proper tema: E34 (`temari_especific_34_50.tex`, línies 32–681).

### E34 · Demografia (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 001,006 --alta 008`.
- 40 noves (011–050): estocs i fluxos, saldos, generació, densitat, piràmide, edat mediana, lectura del
  Lexis, cohort fictícia, intensitat i calendari, saldo migratori nul, límits de la dependència, sexe i
  gènere, estandardització directa i indirecta, efectes edat-període-cohort, ICF quinquennal, LO 3/2007
  art. 20, sobreenvelliment, creuaments i confidencialitat, interseccionalitat.
- Verificat amb R (`calc_e34.R`): 180; 300 hab./km²; R_M 92,3; TBN 9,00; I_E 150; ICF 1,205;
  creixement 4,5‰; RME 117,6 i 89,3; dependència gent gran 40; 29 anys complerts; 5,5 persones-any;
  taxa estandarditzada 13,4‰; mediana 43,3; correcció 120; I_D 66,7 i I_E 166,7.
- Nota: opcions numèriques amb coma («6,0.») es llegeixen com a nombre si no van entre `$…$`.
- Escaneig a 360 px: cap LLISCA. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.210 preguntes.
  Proper tema: E35 (`temari_especific_34_50.tex`, línies 682–1481).

### E35 · Moviment natural i migracions (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 007,008 --alta 006`. Retocada l'explicació
  d'E35-009 (fórmula a 0,65em → partida en suma prèvia + fracció curta).
- 40 noves (011–050): MNP, nascut viu, migració vs mobilitat, l_x, matrimonis i població, mort fetal
  tardana (500 g / 22 setmanes), descendència final, taxa neta de reproducció, 2,1 fills, TMI de període,
  neonatal/postneonatal/perinatal, denominadors de primera nupcialitat, ràtio de divorcis, EMM,
  Sullivan, Reglament 862/2007 (12 mesos), EMCR des de 2021, Rogers–Castro, models gravitatoris.
- Verificat amb R (`calc_e35.R`): 6 nascuts; TFG 50; SN −130; TMI 3; q=0,0488; L_70 79.200;
  Sullivan 76.000; IE −40 i 2,0/25,0; taxa d'immigració 20; e_80 6,95; flux gravitatori ×0,5; EMM 29,5;
  perinatal 21/6.012; TBNup 4; l_2 99.650.
- Escaneig complet a 360 px: cap LLISCA. `prova_web.R` superat.
- Pendents de format (fórmules < 0,8em, preguntes d'apunts): E04-028, E07-036, E08-036, E16-046,
  E17-003, E18-003, E19-005 (temes anteriors); E38-004, E40-003, E44-001 (arreglar en fer el tema).
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.250 preguntes.
  Proper tema: E36 (`temari_especific_34_50.tex`, línies 1482–2262).

### E36 · Estructura i projeccions de població (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 006,009 --alta 002`.
- 40 noves (011–050): estocs vs fluxos, cens, llar vs nucli familiar, estimació vs projecció, taxes
  d'activitat/ocupació/atur, nivell de formació (CINE), atur registrat vs EPA, llindars DEGURBA,
  postcensal vs intercensal, ETCA (1/365), població estacional negativa, vinculada vs total, Cens
  2021 i cens anual, inèrcia, matriu de Leslie, escenaris d'Idescat, taxes de persones de referència,
  llars vs habitatges.
- Verificat amb R (`calc_e36.R`): grandària 2,5; 30 ETCA; lineal 8.600; atur 10%; ocupació 60%;
  geomètric 58.027; k=0,0296; logística K/2; llars 1.530; +500 llars; activitat 50%; Leslie (110; 80);
  naixements 760; logística 9.507; ETCA 7.600 i 8.000; grandària sense col·lectius 2,5;
  intercensal 103.000; DEGURBA semidensa; exponencial continu 12.214.
- `escaneja4.R`: afegit `timeout_ = 600` a `Runtime$evaluate` (amb 2.290 preguntes superava els 10 s).
  Escaneig complet a 360 px: cap LLISCA; noves ≥ 0,81em. `prova_web.R` superat.
- Pendents de format (< 0,8em): E04-028, E07-036, E08-036, E16-046, E17-003 (E38-004, E40-003 i E44-001 ja corregides).
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.290 preguntes.
  Proper tema: E37 (`temari_especific_34_50.tex`, línies 2263–3011).

### E37 · Condicions de vida i protecció social (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 004,007 --alta 009`.
- 40 noves (011–050): benestar, llindar del 60% de la mediana equivalent, escala OCDE modificada
  (i antiga), temps social, protecció social vs serveis socials, AROPE, Gini vs S80/S20, revisió IIG
  2025, IST (components principals, fal·làcia ecològica), lloguer imputat a l'EPF, IPC (variació
  acumulada), funcions SEEPROS, 33% de discapacitat, graus de dependència, fluxos de sol·licituds,
  titularitat i finançament (EECESS), AROPE infantil, persones sense llar.
- Verificat amb R (`calc_e37.R`): IPC 2,5%; temps social 30 min; 2,3 UC; S80/S20 5; renda eq. 15.000;
  acumulada 2,0%; real −1,92%; 8 ETC; 21,1% del PIB; cobertura 8%; AROPE amb solapaments 25,5%;
  Gini 0,30; 11.429 > 10.800; temps de participants 2,62 h; pendents 3.000; 1.000 persones i 1.300
  prestacions; IPC ponderat 2,3%; viuen soles 22,5%.
- E37-046: fórmula a 0,75em passada a text en línia. Escaneig complet a 360 px: cap LLISCA; noves
  ≥ 0,83em. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.330 preguntes.
  Proper tema: E38 (`temari_especific_34_50.tex`, línies 3012–3649). Arreglar també E38-004 (0,64em).

### E38 · Mercat de treball i salaris (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 002,006 --alta 010`. E38-004: fórmula de la taxa
  de temporalitat (0,64em) reescrita amb símbols curts.
- 40 noves (011–050): persones vs contractes, EPA (INE, trimestral, rotació d'una sisena part, error
  de mostreig), ocupat amb 1 hora, cerca 4 setmanes i disponibilitat 2, residència vs centre de
  treball, atur registrat, fixos discontinus, TO=TA(1−TU/100), parcialitat involuntària, ETCL vs EES,
  llarga durada (incidència vs taxa), bretxa no ajustada, relacions laborals, sinistralitat.
- Verificat amb R (`calc_e38.R`): TA 60%; cost 2.340; bretxa 20%; TO 51%; TT 25%; real 1,94%;
  involuntària 40%; 80 dobles afiliacions; mitjana 2.400 i mediana 1.500; 15 vs 17 €/h; índexs 1.500 i
  2.000; TU 14,3% i 6,25%; bretxa per hora 12,5%; real −2,0%; composició +5,3%; 40% i 4,8%; juvenil
  25%; elevació 23.500.
- Escaneig complet a 360 px: cap LLISCA; noves ≥ 0,84em. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.370 preguntes.
  Proper tema: E39 (`temari_especific_34_50.tex`, línies 3650–4331).

### E39 · Salut i sanitat (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 002,007 --alta 010`.
- 40 noves (011–050): salut vs sanitat, ESCA (contínua des de 2010, component geriàtric 2024),
  gradient social, prevalença, densitat d'incidència, letalitat, mortalitat proporcional, diagnòstic
  principal, CMBD, CIE-10/CIE-11, excés de mortalitat, tipus d'indicadors, ocupació de llits, llista
  d'espera, equitat, meritació, SHA, Registre de mortalitat vs INE, associació vs causalitat.
- Verificat amb R (`calc_e39.R`): prevalença 7,5%; 30 per 100.000; 45 APVP; IO 85%; TI 2,5 per
  1.000 p-a; letalitat 3%; 1.500 €/hab.; 6,31% del PIB; 50 persones amb tres altes; MP 32%; 3,5 metges;
  10% i 2,5%; APVP 128; IO amb llits variables 85%; estandarditzada 525; espera conjunta 102 dies;
  consolidada 700; real 2,86%; meritació 3 M; raons O/E 1,2 i 0,89.
- E39-045: afegida l'estructura del territori perquè el distractor de la taxa bruta (240) surti de
  les dades. Escaneig complet a 360 px: cap LLISCA; noves ≥ 0,82em. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.410 preguntes.
  Proper tema: E40 (`temari_especific_34_50.tex`, línies 4332–4638). Arreglar també E40-003 (0,64em).

### E40 · Educació, cultura i llengua (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 005,008 --alta 010`. E40-003 (0,64em) i E40-006:
  fórmules amb `\qquad` separades en dos blocs i amb símbols curts.
- 40 noves (011–050): titulació vs nivell assolit, matrícules vs alumnes, titularitat vs
  finançament, ràtio vs mida de classe, abandonament prematur (18–24, CINE 0–2), CINE nivell/camp,
  mobilitat per estudis, enquesta de l'ensenyament privat (quinquennal, mostral + censal), cohorts,
  inserció (AQU i Idescat), taxa bruta > 100%, idoneïtat, participació cultural (14+), EULP
  (quinquennal, 15+), llengua inicial/identificació/habitual, efectes de composició.
- Verificat amb R (`calc_e40.R`): 85%; rendiment 75%; 6.000 €/alumne; neta 95% i bruta 105,6%;
  60% i 75%; abandonament 9,2% i 12%; 8.000 visitants; idoneïtat 82%; 600 amb dues llicències;
  7.200 i 9.000 €; 84,2%; 80% (persones, no matrícules); èxit 90% vs rendiment 54%; cohort 65%;
  unió de tres activitats 91%; biblioteques 5 vs 6,7 i 20 vs 10 m²; composició lingüística 38→34%;
  27,5% federats.
- Escaneig complet a 360 px: cap LLISCA; noves ≥ 0,8em. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.450 preguntes.
  Proper tema: E41 (`temari_especific_34_50.tex`, línies 4639–4973).

### E41 · Medi ambient i sector agrari (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 003,004 --alta 009`. E41-009: `\qquad` separat en
  dos blocs.
- 40 noves (011–050): estocs vs fluxos, comptes satèl·lit, MW vs MWh, economia circular, Agenda 2030
  (17/169/231), impostos ambientals (base imposable), SEEA, compte d'emissions (residència) vs
  inventari (territorial), CDM vs petjada material, jerarquia de residus, objectius 55/60/65%,
  Reglament 2024/3024, intensitat energètica en volum, taxa d'ús circular, UTA, producció estàndard,
  Cens agrari 2020, subvencions als productes, VAB vs volum de negoci, indicadors ODS.
- Verificat amb R (`calc_e41.R`): CDM 70; 12 MWh; 500 kg/hab.; 500 kg/persona ETCA; intensitat
  −2,88% i −2,80%; 0,4 kg/€; desacoblament X/Y/Z; 2,25 UTA; VAB 1.100 i VAN 950; volum −3,6%; 40% i
  30% del camí; reciclatge efectiu 35,6%; compte 56 i inventari 52 Mt; renda 840; 115 UR;
  productivitat +7,1%; VAB blau 3 M; 75% per canvi de llindar.
- Escaneig complet a 360 px: cap LLISCA; noves ≥ 0,83em. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.490 preguntes.
  Proper tema: E42 (`temari_especific_34_50.tex`, línies 4974–5421).

### E42 · Estadístiques electorals i opinió pública (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 001,006 --alta 009`.
- 40 noves (011–050): vots vàlids, 135 escons (85/17/15/18), barrera del 3% dels vàlids, record vs
  intenció vs simpatia, abstenció, art. 69 LOREG (5 dies), indecisió/abstenció/no-resposta,
  percentatges per fila i per columna, perspectives (sociopsicològica), vot estratègic, baròmetre
  vs panel, marge màxim de la fitxa tècnica, volatilitat (canvi net), REO (Llei 6/2007, Decret
  14/2010; accés 1/3/10 mesos; tramesa 3 mesos), ajust pel record.
- Verificat amb R (`calc_e42.R`): participació 65%; fidelitat 70%; ±2,0, ±2,6 punts; 30% de vots a
  candidatures; D'Hondt A3 B1 C0; VT 6; NEP 2,63, i 2,74 (vots) / 1,92 (escons); abstenció 30%;
  pes 0,80; saldo 30 per a B; barrera 1.500 (E fora, 1.470 sense blancs) i A3 B2 C1; Gallagher 15;
  11,4% d'A prové de l'abstenció; +25% declarada; 42,9% sobre 700; n = 2.401; tramesa 30/4 i accés
  30/11; CERA: B guanya per 200.
- Llargades: 6 opcions reequilibrades (perl amb accents necessita `-Mutf8`, a més de `-CSD`).
- Escaneig complet a 360 px (s'ha d'executar des de `web-tests-907/`): cap LLISCA; noves ≥ 0,91em.
  `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.530 preguntes.
  Proper tema: E43 (`temari_especific_34_50.tex`, línies 5422–5794).

### E43 · Macroeconomia i sector públic (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 003,008 --alta 006`.
- 40 noves (011–050): deflació vs desinflació, PIB per la demanda, residència econòmica, Eurosistema
  vs SEBC, dèficit (flux) vs deute (estoc), atur i inactivitat, pensió ≠ G, IPCA, balança comercial,
  remeses (renda secundària), accions (compte financer), tipus de canvi real, Consell de Govern,
  saldo financer BPM6, posició d'inversió internacional, BPM6/BPM7, facilitat de dipòsit, pressió
  fiscal sense canvis normatius, despesa primària neta (2024), dèficit SEC (meritació).
- Verificat amb R (`calc_e43.R`): real −2%; creixement 5%; atur 10%; PIB 1.000; IPC 3,0%; volum
  3,77%; Okun +1 punt; comercial −30 i corrent −10; 125→110 $; execució 90% i 80 pendents; pressió
  35,7%; estructural −3,3%; capacitat 8 i errors i omissions −3; productivitat 0% per hora i +7,1%
  per ocupat; IPC ponderat 4,4%; deute 1.070; tipus efectiu 20%; ràtio 60%; recaptació líquida
  1.050; exportador 183,33 € (−8,3%).
- Escaneig complet a 360 px: cap LLISCA; noves ≥ 0,83em. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.570 preguntes.
  Proper tema: E44 (`temari_especific_34_50.tex`, línies 5795–6107). Corregir E44-001 (0,61em).

### E44 · Comptabilitat nacional i regional (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 006,009 --alta 003`. **E44-001 corregida** (fórmula a
  0,61em): els impostos i subvencions sobre els productes ara són $T_P$ i $S_P$ i la fórmula és curta.
- 40 noves (011–050): PIB brut, VAB, Reglament 549/2013, resta del món, meritació, actius fixos,
  remuneració d'assalariats, EBE, renda mixta, índex vs taxa, preus corrents per a pesos, RNB,
  producció no de mercat, impostos de l'oferta vs de les rendes, any de referència, revisions, saldo
  exterior regional (inclou resta de l'Estat), Chow–Lin, taxes trimestrals, desestacionalitzada ≠ volum.
- Verificat amb R (`calc_e44.R`): PIB 120 (mina–foneria–fàbrica); deflactor 110; índex +4%; rendes
  1.000; demanda amb existències 1.050; volum 5% (nominal 23%, deflactor 17,1%); RNB 970; trimestres
  132/144/156/168; deflactor +2,86%; desestacionalitzada 0%; encadenat 104,5; PIB 64 (blat–pa amb
  impost i subvenció); EBE 340; territorial A 600, C 200, B 0; deflactor any 2 111,06; VAB 270 amb
  existències; volum 4,90% (deflactor, no IPC); revisió proporcional 280,8; PIB 550 i indústria 30%;
  índex 2024 +5% i acumulat 15,5%.
- Escaneig complet a 360 px: cap LLISCA; noves ≥ 0,87em. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.610 preguntes.
  Proper tema: E45 (`temari_especific_34_50.tex`, línies 6108–6535).

### E45 · Marc input-output (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 003,006 --alta 007`. E45-007: els dos `\qquad`
  ($m_1$/$m_2$ i $BL_1$/$BL_2$) separats en blocs.
- 40 noves (011–050): taula d'origen, lectura per files, demanda final, classificació per l'ús,
  inversa de Leontief, equilibri per producte, preus bàsics vs adquisició, tecnologia de producte,
  denominador del coeficient tècnic, multiplicador (columna de L), Ghosh, tipologia de sectors,
  turisme al compte satèl·lit, model tancat (tipus II), $A^d=A-A^m$, taula simètrica amb hipòtesis,
  model de preus, RAS, hipòtesis del model obert, sector clau ≠ prioritari.
- Economia base de les pràctiques: Z = [60 20; 20 40], y = (120; 40), x = (200; 100), PIB 160,
  A = [0,3 0,2; 0,1 0,4], L = [1,5 0,5; 0,25 1,75], v = (0,6; 0,4).
- Verificat amb R (`calc_e45.R`): $a_{21}$ 0,10; VAB 160; Δx (5; 17,5), indirecte 12,5; $BL_2$ 1,125;
  columna (0,2; 0,4); $l_{22}$ 1,75; 97,5 llocs; usos finals 390; primera ronda 40 i total 175; 280
  turístics ja dins el PIB; multiplicador de VAB 1,0; interior 1,33; preus +15% i +5%; tipus II
  10/12,5/6,5; $a_{12}$ 0,2 i $b_{12}$ 0,1; L = [1,4 0,6; 0,2 1,2] → 1 base i 2 impulsor; 44,8; (35; 22,5);
  satèl·lits 15,5%.
- Escaneig complet a 360 px: cap LLISCA; cap fórmula nova partida ni reduïda. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.650 preguntes.
  Proper tema: E46 (`temari_especific_34_50.tex`, línies 6536–6802).

### E46 · Estadístiques estructurals d'empreses (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 005,006 --alta 001`.
- 40 noves (011–050): estructurals vs conjunturals, establiment, Reglament 2019/2152 (i d'execució
  2020/1197), volum de negoci, grup empresarial, estocs i fluxos del DIRCE, activitat principal (VAB),
  morts provisionals (reactivacions), estrats exhaustius ≠ cens, compres vs consums, EBE ≠ benefici,
  facturació del comerç, serveis 2021 (educació i sanitat), construcció 2024 (empresa estadística),
  ruptura DIRCE 2023, empreses complexes, Enquesta industrial de productes (establiments), nova
  PRODCOM 2025, secret estadístic, denominador de les taxes (actives durant l'any).
- Verificat amb R (`calc_e46.R`): dimensió 6; natalitat 8%; 700 €/t; EBE 240.000; comerç amb
  existències 110.000; supervivència 63%; productivitat 60.000; cost mitjà 42.000; natalitat 8,26%
  (sobre 10.900); quantitats 0%; valor unitari +25% sense preus; construcció VAB 600; activitat
  principal per VAB; 150 € i 1.800.000; taxes corregides 6,5/5/1,5%; indústria 60.000 vs comerç
  40.000; mitjana 4,7 i mediana 1; VAB 600.000 i 40.000; dues cohorts 61%; preus 5% i composició 25%.
- Escaneig complet a 360 px: cap LLISCA; cap fórmula nova partida ni reduïda. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.690 preguntes.
  Proper tema: E47 (`temari_especific_34_50.tex`, línies 6803–7075).

### E47 · Recerca, innovació i societat digital (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 001,007 --alta 008`.
- 40 noves (011–050): Frascati, novetat per a l'empresa (Oslo), bretxa digital, 16–74 anys, comerç
  electrònic (procediment de la comanda), cinc criteris de Frascati, R+D en ciències socials, recerca
  aplicada, despesa interna, personal (investigador/tècnic/suport), empresa innovadora vs amb activitats,
  períodes de l'enquesta d'innovació, empreses TIC vs usuàries, intensitat (recursos, PIB), sectors
  d'execució, límits del desenvolupament experimental, ruptura d'Oslo 2018, període de les vendes
  electròniques, petites àrees, Índex de maduresa digital (compost).
- Verificat amb R (`calc_e47.R`): intensitat 1,5%; 3 EJC; 30% innovadores; interna 1.000; corrent
  85%; intensitat d'innovació 3%; 19 persones i 8 EJC; usuaris 84%; 25% i 7,5%; 39 punts i 65%; 15% i
  3 tràmits/usuari; finançament públic 40,9% i execució 13,6%; 2,0 investigadors EJC per mil; 30% de
  10+ ocupats; 19,2% ponderat; resta 95,3%; interna 800 i capital 12,5%; 1,32% i 17,4%; comerç
  electrònic 100.000; 62,4% de la població total.
- Escaneig complet a 360 px: cap LLISCA; cap fórmula nova partida ni reduïda. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.730 preguntes.
  Proper tema: E48 (`temari_especific_34_50.tex`, línies 7076–7381).

### E48 · Indicadors conjunturals i habitatge (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 002,008 --alta 006`.
- 40 noves (011–050): IPI (volum), detall vs engròs, tones-km, fiances de l'Incasòl, saldo, dades
  corregides per a mesos consecutius, IPRI i IPC, ponderacions de l'IPI, ICN, producció dels serveis
  (VAB deflactat), compravendes = transmissions, IPV (notarial), habitatges buits, ICEH > 100 amb saldo
  negatiu, índex de referència del lloguer (Llei 12/2023), passatgers ≠ persones, PMI 50 i ESI 100,
  hipoteques ≠ compravendes, visats i certificats finals d'obra, nivell vs variació del saldo.
- Verificat amb R (`calc_e48.R`): mensual 1,72%; 8.000 t-km; saldo +20; interanual 6,12%; volum 3,92%;
  90.000 v-km i 36 km; esforç 35%; renda vigent 808; 7.500 hipoteques i 60%; saldo +8 (neutres al
  denominador); ICEH 106,5 (CE 2,36, base −10); IPI ponderat 99; deflactor específic 2,86%; saldos 0
  amb distribucions diferents; preu mitjà +21,2% i índex fix +5%; 20 viatges i 20%; esforç 32%; IPV
  4%; 12 milions de passatgers residents.
- Escaneig complet a 360 px: cap LLISCA; cap fórmula nova partida ni reduïda. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.770 preguntes.
  Proper tema: E49 (`temari_especific_34_50.tex`, línies 7382–7654).

### E49 · Inversió i comerç exterior (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 001,006 --alta 010`. Fórmules llargues d'E49-005 i
  E49-008 reescrites amb símbols curts ($F$, $R$, $A$, $D$).
- 40 noves (011–050): expedicions, FOB/CIF, cobertura, inversió rebuda i neta, origen vs procedència,
  comerç declarat sense estimacions de llindar ni no-resposta, SA de 6 dígits, producte vs activitat de
  l'exportador, C-intereg, clima exportador (trimestral i qualitatiu), comandes ajornables, cartera vs
  directa (10%), RD 571/2023 i Ordre ECM/57/2024, DataInvex amb finançament intragrup des de 2024,
  ETVE, RIE vs Banc d'Espanya, duanes vs balança de pagaments, duana de sortida, seu vs activitat.
- Verificat amb R (`calc_e49.R`): cobertura 80%; saldo +20; neta 750; preus 5,77%; 8+4=12% directa;
  posició 2.080; cobertura CIF 90% i FOB 94,7%; saldos −10 i +10; valor unitari +20% per composició;
  p⁻ 35%; cobertura 80→84,6%; residu mirall 5; 750 i 600 comparable; immediat 100 i últim 550; sense
  ETVE 800 i 60%; revaloració per tipus de canvi 100 i posició 1.155; declarat 950 i total 1.000;
  volum −1,82%; ajustos 200; valor 1,85%.
- Escaneig complet a 360 px: cap LLISCA; fórmules noves ≥ 0,8em. `prova_web.R` superat.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.810 preguntes.
  Proper tema: E50 (`temari_especific_34_50.tex`, línies 7655–7966).

### E50 · Turisme (completat)

- Apunts: totes 10 correctes; dificultat `--baixa 003,006 --alta 007`.
- 40 noves (011–050): excursionista, pernoctació, estada mitjana, emissor, ADR, residència vs
  nacionalitat, oferta registrada vs oberta, habitatges d'ús turístic (estadística experimental de
  l'INE), FRONTUR, turisme nacional, despesa de negocis, viatgers ≠ persones, ocupació i oferta,
  Reglament (UE) 692/2011, mes de finalització, despesa ≠ VAB, excursionistes sense pernoctacions,
  mitjanes agregades, impost sobre les estades, taxa de funció turística.
- Verificat amb R (`calc_e50.R`): ocupació 70%; EM 3,5; ocupació amb capacitat variable 75%; interior
  80 i nacional 50; 120 €/dia i 5 nits; mitjana ponderada 800; funció 25% i intensitat 60; 100 vs 150
  €/dia; receptor 24 M (75% estranger); ADR 90 i RevPAR 72; internacional 3 (Catalunya) i 2 (Espanya);
  ocupació 70→80% amb pernoctacions −14,3%; despesa 1.500 i atribuïble 900; estacionalitat 2,4 i 36,7%;
  1.200 turistes diaris (40%); despesa nominal +22,4%; 100 vs 125 €; 8 i 3 nits a l'agost; 1.600
  viatges (1,6).
- Escaneig complet a 360 px: cap LLISCA; fórmules noves ≥ 0,8em. `prova_web.R` superat.
- L'escaneig marca per primer cop E18-003 (0,74em) i E19-005 (0,79em): queden com a pendents de
  format, igual que les cinc anteriors.
- Resultat: 50 preguntes · B/M/A 10/23/17 · T/P 25/25. Cap avís. Banc: 2.850 preguntes.
- **Part específica completa (E01–E50, 50 preguntes per tema).**

## Part general: preguntes dels tests de 2024

L'usuari demana integrar primer només les preguntes dels tests de 2024 (`banc/_staging/test2024/`)
a cada tema general, sense inventar-ne de noves encara. Procediment per tema:

1. Llegir `banc/_staging/test2024/TN.yml` (i `TNbis.yml` si n'hi ha).
2. Verificar cada clau i la vigència amb grep al tema del temari general (no cal llegir-lo sencer).
   Les claus que falten (tests escanejats) es dedueixen del temari.
3. Reformular enunciat i opcions (són d'un tercer), eliminar "totes/cap de les anteriors", repartir
   les lletres correctes i escriure una explicació pròpia. `font: test2024`, `origen: test2024: tema N,
   pregunta K`, dificultat segons el contingut (alta per defecte).
4. Esborrany a `banc/_staging/GNN-esborrany.yml` amb ids GNN-011 en endavant.
5. `Rscript scripts/integra_tema.R GNN --sense-revisio`: afegeix l'esborrany sense marcar com a
   revisades les 10 dels apunts (opció nova; aquestes queden `pendent` fins que es revisin).
6. `construir_banc.R`, `quarto render`, `prova_web.R`; anotar-ho aquí.

### G01–G04 · tests de 2024 integrats (2026-12-19)

- G01 (10, claus del PDF): la pregunta 9 tenia una clau discutible (l'art. 65 LTC sí que inclou la
  millora continuada de la qualitat dels serveis); reformulada sobre els principis de l'art. 65.
- G02 (10, escanejat; claus del temari): la pregunta 4 citava un òrgan que ja no és a l'estructura
  del temari; reformulada sobre les funcions dels actors actuals (Consorci AOC). Les preguntes 5 i 7
  coincidien amb G02-003 i G02-007: plantejades des d'un altre angle.
- G03 (10, claus del PDF): 2, 8 i 10 coincidien amb G03-001, 006 i 009 → altre angle (LTE com a
  mínim exigible, publicació dissociada, BDNS).
- G04 (10, escanejat; claus del temari): 1, 4, 6, 7 i 9 coincidien amb els apunts → altre angle
  (avaluació externa del Síndic, institucions que insten, límits que sí figuren a l'art. 21.1,
  ponderació de l'art. 24.2, silenci amb límits).
- Les 10 preguntes dels apunts de cada tema continuen `pendent`. Banc: 2.890 preguntes.
- G05 (10, escanejat; claus del temari): la pregunta 4 (DA 7a LOPDGDD) es formula sobre la
  publicació d'actes (nom i cognoms + 4 xifres aleatòries), perquè G05-003 ja tracta els anuncis.
- G06 (10, claus del PDF, coherents amb el temari: Síndic 3/5 i 6 anys; APDCAT 3/5 o absoluta i 5
  anys renovables un cop; OAC a proposta del president, 6 anys no renovables). 3, 4, 5, 7 i 9
  coincidien amb els apunts → altre angle i una altra resposta correcta. Banc: 2.910.
- G07 (10, escanejat): 1 i 9 coincidien amb G07-002 i G07-010 → altre angle (desconcentració no
  és de l'art. 9.3; presidència i mandat del CGPJ).
- G08 (10, escanejat): la 3 era ambigua (arts. 2.2 i 2.3 EAC) → reformulada sobre els ens locals;
  4 i 9 coincidien amb G08-003 i G08-007 → deure de conèixer el català i incís anul·lat de l'art. 111.
- G09 (10, escanejat): la 2 (llei electoral) duplicava G09-001 → cas numèric (85 de 135 vots); la
  5 depenia d'una dada que el temari no recull → qui declara i qui és el cap de l'oposició. CGE:
  mandat de 6 anys no renovable (temari).
- G10 (10, escanejat): G10-001…010 reprodueixen gairebé tot el test → cada pregunta convertida en una
  de complementària del mateix passatge (duplicació d'òrgans, conseller primer/vicepresident,
  subdirector general no és alt càrrec, negociats, membres nats de la CJA, coordinació de les
  delegacions…). Banc: 2.950.

### G11–G27 · tests de 2024 integrats (2026-12-19 i 2026-12-20)

Mateix procediment. Cada esborrany (`banc/_staging/GNN-esborrany.yml.integrat`) porta a la capçalera
les coincidències amb els apunts i les claus corregides. Com que els apunts es van fer a partir dels
tests de 2024, la majoria de preguntes duplicaven GNN-001…010 → s'hi pregunta des d'un angle
complementari del mateix passatge del temari.

- G11, G12 (10 cada un; G12-017 era `practica` → `teorica`). G13: T13 + T13bis (20). G14: la 10
  (signatura de sancions) venia de la Llei 30/1992 → reformulada. G15 (10).
- G16: T16 + T16bis (20). G17: T17 + T17bis (20); la 4 (oncle polític = afinitat 3r grau) i la
  T17bis 3, 4 i 10 tenien claus discutibles → reformulades amb el temari. G18, G19, G20 (10 cada un).
- G21: la 4 (asseguradora: és codemandada, art. 21.1.c LJCA) tenia la clau errònia; la 2 i la 10
  s'adapten a la LO 1/2025 (seccions dels tribunals d'instància). G22 (10). G23: 5 i 6 ambigües.
- G24: llindars SARA de 2024–2025 (143.000/221.000) → 140.000/216.000 des de 2026 (Ordre
  HAC/1517/2025). G25: la 1 sense clau i la 5 amb «totes ho són» → resposta única. G26: la 5 amb
  «totes» → legislació estatal (art. 149.1.18 CE). G27: T27 + T27bis (20); reincidència exigeix
  resolució ferma (art. 29.3.d Llei 40/2015).
- Avisos del build (només avisos): repartiment de dificultat poc equilibrat a G13, G16 i G17 (poques
  baixes). Es corregirà en afegir-hi les preguntes noves.
- Banc: 3.160 preguntes. Falten G28–G35 (T32bis inclòs) i, després, preguntes noves fins a 50/tema.

### G28–G35 · tests de 2024 integrats (2026-12-20)

- G28 (10). G29 (10; G29-020 reequilibrada). G30 (10; fórmula de l'IVA amb `1{,}21`).
- G31: la 5 (matrícules) tenia la clau «taxes» → segons l'art. 57 LO 2/2023 són preus públics i drets,
  ingressos de la universitat.
- G32: T32 + T32bis (20). La T32bis 4: l'atribució legal és del titular del departament competent en
  funció pública (art. 6.1.i DL 1/1997); la T32bis 7 → declaració d'ofici de l'art. 62 bis; la T32bis
  10 (torn lliure) complementa G32-010 (promoció interna).
- G33 (10). G34: la 9 no tenia clau (25 % del DIL) i la 10 tenia opcions repetides.
- G35: la 2 confonia exempció (art. 20) i extinció (art. 130) → eximent incompleta com a atenuant;
  la 10 tenia «totes» → falsedat ideològica (art. 390.1.4t, no aplicable a particulars).
- **Tests de 2024 acabats a tots els temes generals.** Banc: 3.250 preguntes.

### Part general: preguntes noves fins a 50 per tema

Petició de l'usuari del 20-12-2026. Estat de partida: 10 dels apunts (`revisio: pendent`) + 10 del
test de 2024 (20 als temes bis G13, G16, G17, G27, G32) → calen 30 noves per tema (20 als bis).
- Ids: des de GNN-021 (GNN-031 als bis). `font: nova`, `tipus: teorica`, sense camp `origen`.
- Dificultat: total del tema cap a 10/23/17 B/M/A, tenint en compte les que ja hi ha.
- Lletres correctes equilibrades a les noves (8/8/7/7 o 5/5/5/5). Distractors amb el criteri
  [[distractors-plausibles]] i `llargades.R` net.
- Repartir-les per tots els apartats del tema al temari i evitar repetir les 20/30 existents.
- `scripts/integra_tema.R GNN --sense-revisio` i `construir_banc.R`; una línia per tema aquí.
- G01: 30 noves (G01-021…050; B9 M9 A12) → 50. Banc: 3.280.
- G02: 30 noves (G02-021…050; B10 M7 A13) → 50. Banc: 3.310.
- G03: 30 noves (G03-021…050; B9 M9 A12) → 50. Banc: 3.340.
- G04: 30 noves (G04-021…050; B9 M11 A10) → 50. Banc: 3.370.
- G05: 30 noves (G05-021…050; B9 M9 A12) → 50. Banc: 3.400.
- G06: 30 noves (G06-021…050; B9 M10 A11) → 50. Banc: 3.430.
- G07: 30 noves (G07-021…050; B9 M10 A11) → 50. Banc: 3.460.
- G08: 30 noves (G08-021…050; B10 M10 A10) → 50. Banc: 3.490.
- G09: 30 noves (G09-021…050; B8 M9 A13) → 50. Banc: 3.520.
- G10: 30 noves (G10-021…050; B10 M10 A10) → 50. Banc: 3.550.
- G11: 30 noves (G11-021…050; B9 M10 A11) → 50. Banc: 3.580.
- G12: 30 noves (G12-021…050; B6 M11 A13) → 50. Banc: 3.610.
- G13: 20 noves (G13-031…050; B8 M4 A8) → 50. Banc: 3.630.
- G14: 30 noves (G14-021…050; B10 M10 A10) → 50. Banc: 3.660.
- G15: 30 noves (G15-021…050; B10 M9 A11) → 50. Banc: 3.690.
- G16: 20 noves (G16-031…050; B8 M6 A6) → 50. Banc: 3.710.
- G17: 20 noves (G17-031…050; B9 M3 A8) → 50. Banc: 3.730.
- G18: 30 noves (G18-021…050; B9 M8 A13) → 50. Banc: 3.760.
- G19: 30 noves (G19-021…050; B8 M10 A12) → 50. Banc: 3.790.
- G20: 30 noves (G20-021…050; B9 M9 A12) → 50. Banc: 3.820.
- G21: 30 noves (G21-021…050; B10 M11 A9) → 50. Banc: 3.850.
- G22: 30 noves (G22-021…050; B8 M7 A15) → 50. Banc: 3.880.
- G23: 30 noves (G23-021…050; B9 M7 A14) → 50. Banc: 3.910.
- G24: 30 noves (G24-021…050; B8 M9 A13) → 50. Banc: 3.940.
- G25: 30 noves (G25-021…050; B8 M9 A13) → 50. Banc: 3.970. (G24-049 substituïda després d'integrar-la: repetia G25-016 sobre la durada de la concessió; ara llindar harmonitzat d'obres.)
- G26: 30 noves (G26-021…050; B8 M10 A12) → 50. Banc: 4.000.
- G27: 20 noves (G27-031…050; B6 M4 A10) → 50. Banc: 4.020.
- G28: 30 noves (G28-021…050; B8 M9 A13) → 50. Banc: 4.050.
- G29: 30 noves (G29-021…050; B8 M8 A14) → 50. Banc: 4.080.
- G30: 30 noves (G30-021…050; B8 M9 A13) → 50. Banc: 4.110.
- G31: 30 noves (G31-021…050; B8 M9 A13) → 50. Banc: 4.140.
- G32: 20 noves (G32-031…050; B6 M4 A10) → 50. Banc: 4.160.
- G33: 30 noves (G33-021…050; B8 M9 A13) → 50. Banc: 4.190.
- G34: 30 noves (G34-021…050; B8 M9 A13) → 50. Banc: 4.220.
- G35: 30 noves (G35-021…050; B8 M9 A13) → 50. Banc: 4.250. Banc general complet (35 temes × 50).
