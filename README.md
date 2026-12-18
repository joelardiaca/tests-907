# Tests oposició 907

Banc de preguntes tipus test i web Quarto per preparar l'oposició a l'escala d'estadística i
d'anàlisi (A1) de la Generalitat de Catalunya (convocatòria 907).

## Ús ràpid

Des d'aquesta carpeta (Git Bash):

```bash
Q=quarto              # si no és al PATH: el quarto.exe que porta Positron, a
                      # %LOCALAPPDATA%\Programs\Positron\resources\app\quarto\bin\
"$Q" preview          # servidor local amb recàrrega automàtica
"$Q" render           # genera docs/ (valida el banc abans de renderitzar)
```

També es pot obrir `docs/index.html` directament amb el navegador: funciona sense servidor i
sense connexió.

`quarto render` executa primer `scripts/construir_banc.R` (pre-render). Si el banc té errors,
el render s'atura i els llista. Quarto troba l'R amb `_environment` (`QUARTO_R`).

## Estructura

| Camí | Contingut |
|---|---|
| `banc/temes.yml` | Els 85 temes i 9 blocs (títol curt dels apunts i títol oficial del DOGC). |
| `banc/general/GNN.yml`, `banc/especific/ENN.yml` | **Font de veritat**: les preguntes de cada tema. |
| `banc/ESTAT.md` | Generat: recompte per tema, font, dificultat, tipus i revisió. |
| `banc/REGISTRE.md` | Notes de seguiment escrites a mà (què s'ha fet a cada tema). |
| `banc/_staging/` | Material de treball (tests de 2024 en brut). No es publica. |
| `scripts/construir_banc.R` | Valida el banc i genera `dades/banc.js` i `_generat/*.md`. |
| `scripts/prova_web.R` | Proves de cap a cap amb Edge/Chrome sense finestra (chromote). |
| `scripts/importar_*.R`, `scripts/crear_temes.R` | Importacions d'una sola vegada. |
| `assets/app/` | Aplicació (JS sense dependències) i estils: `quiz-core.js` (càlculs), `quiz-ui.js` (tests i simulacres), `formules.js` (fórmules al mòbil), `historial.js` (historial i sincronització), `estadistiques.js` (pàgina d'estadístiques), `config.js` (URL de sincronització). |
| `_apps-script/` | Servidor de l'historial (Google Apps Script sobre un full de càlcul) i instruccions per posar-lo en marxa. No es publica a la web. |
| `assets/vendor/katex/` | KaTeX 0.19.1 local (llicència MIT). |
| `docs/` | Web generada (llesta per a GitHub Pages des de `docs/`). |

## Format d'una pregunta

```yaml
  - id: E17-012            # tema + número de 3 xifres, únic
    tipus: practica        # teorica | practica (la part general és sempre teorica)
    dificultat: alta       # baixa | mitjana | alta
    font: nova             # apunts | test2024 | nova
    ordre_fix: true        # opcional: si una opció depèn de l'ordre ("cap de les anteriors")
    subtema: |-            # opcional
      Teorema de Bayes
    enunciat: |-
      Text en Markdown. Fórmules amb $...$ o \[...\]; codi amb `...` o ```.
    opcions:
      - |-
        Primera opció
      - |-
        Segona opció
      - |-
        Tercera opció
      - |-
        Quarta opció
    correcta: C
    explicacio: |-
      Per què és la C i per què fallen les altres.
    referencia: |-         # opcional
      art. 26 Llei 19/2013
    revisio: revisada      # pendent | revisada
```

Tots els textos van en blocs literals (`|-`) per no haver d'escapar el LaTeX. L'script llegeix
tots els valors com a text (el paquet `yaml` d'R convertiria `0,15.` o `no` en números o
booleans).

Fórmules i mòbil: una fórmula en bloc (`\[...\]`) que no cap a la pantalla es parteix sola
(`assets/app/formules.js`) per les relacions (`a = b = c`, una per línia), per `\qquad` o pels
`+`/`−` dels membres llargs, i si cal es redueix. Per això convé escriure els càlculs com a
cadenes d'igualtats o separar les fórmules independents amb `\qquad`, i deixar les frases
llargues fora de `\text{...}` (no es poden partir).

## Criteris de dificultat

- **baixa**: un concepte central o definició; distractors clarament erronis.
- **mitjana**: coneixement precís, distincions entre conceptes propers, o un càlcul d'un pas.
- **alta**: detall fi (terminis, majories, articles, excepcions), distractors molt plausibles,
  casos que combinen normes, o càlculs de diversos passos.

## Proves

```bash
"/c/Program Files/R/R-4.5.2/bin/Rscript.exe" scripts/prova_web.R [carpeta_captures]
```

Inclou les comprovacions de publicació (noindex a totes les pàgines, `docs/.nojekyll`), de
mòbil (cap pàgina més ampla que la pantalla a 390 px) i de l'historial: sense sincronització,
i amb un servidor simulat que executa la lògica real de `_apps-script/Codi.gs` sobre un full en
memòria (àlies i PIN, tests pendents sense connexió, un segon dispositiu, repàs, bloqueig
després d'intents fallits).

## Historial i estadístiques

Cada test acabat es desa al navegador (`localStorage`, claus `web-tests-907:…`). Si
`assets/app/config.js` té l'URL de l'Apps Script i la persona entra amb àlies i PIN a
*Estadístiques*, l'historial es desa també al full de càlcul i es veu des de qualsevol
dispositiu. Posada en marxa del full: `_apps-script/README.md`.

## Publicació

Repositori públic `tests-907` a GitHub, servit amb GitHub Pages des de la branca `main`,
carpeta `/docs`: <https://joelardiaca.github.io/tests-907/>.

- **Web no llistada, no privada.** Qui tingui l'enllaç la pot obrir, i el repositori (banc
  inclòs) és públic. Totes les pàgines porten `<meta name="robots" content="noindex, nofollow">`
  (a `_quarto.yml`) perquè els cercadors no la indexin.
- `.nojekyll` (copiat a `docs/` en renderitzar) fa que GitHub publiqui `docs/` tal com és.
- `banc/_staging/` és a `.gitignore`: no es puja mai.
- Tots els camins són relatius: la web funciona igual sota `/tests-907/`, en local i amb `file://`.

Per actualitzar-la: `quarto render`, `scripts/prova_web.R` (ha d'acabar amb «TOTES LES PROVES
SUPERADES») i després `git add -A`, `git commit` i `git push`. GitHub Pages la torna a
publicar en un o dos minuts.
