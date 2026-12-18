# Sincronització de l'historial amb Google Sheets

La web desa l'historial de cada persona al navegador. Perquè el mateix historial es vegi des de
diversos dispositius (ordinador, mòbil…), la web l'envia a un full de càlcul de Google a través
d'un Apps Script publicat com a aplicació web (`Codi.gs`). Cada persona entra amb un àlies i un
PIN que el propietari del full ha donat d'alta.

La carpeta comença amb `_` perquè Quarto no la publiqui.

## Posada en marxa (una sola vegada)

Amb el **compte personal** de Google (no el de la feina):

1. Crea un full de càlcul nou (<https://sheets.new>) i posa-li un nom, per exemple
   «Tests 907 · historial».
2. Al full: **Extensions → Apps Script**. Esborra el que hi ha a `Codi.gs`, enganxa-hi tot el
   contingut de `_apps-script/Codi.gs` d'aquest repositori i desa (icona del disquet). Posa nom
   al projecte, per exemple `tests-907`.
3. Al desplegable de funcions de la barra de dalt, tria **`configura`** i fes clic a
   **Executa**. Google demanarà permisos: tria el compte → «Google no ha verificat aquesta
   aplicació» → **Configuració avançada** → **Ves a tests-907 (no segur)** → **Permet**. És el
   teu propi script: només pot tocar aquest full. Es creen els fulls `usuaris` i `tests`.
4. Al full **`usuaris`**, una fila per persona:
   - `alias`: en minúscules i sense espais (p. ex. `joel`). És el que s'escriu per entrar.
   - `pin`: de 6 xifres o més, que no es faci servir enlloc més. La columna ja és de text,
     així que els zeros inicials es mantenen.
   - `nom`: opcional, només per a tu.
5. Publica-la: **Implementa → Implementació nova** (*Deploy → New deployment*) → a la roda
   dentada, **Aplicació web** (*Web app*):
   - Descripció: `v1`
   - **Executa com a: Jo** (*Execute as: Me*)
   - **Qui hi té accés: Qualsevol usuari** (*Who has access: Anyone*)
   - **Implementa**, i copia l'**URL de l'aplicació web** (acaba en `/exec`).
6. Comprova-la: obre l'URL al navegador. Ha de mostrar
   `{"ok":true,"servei":"tests-907","versio":1}`.
7. L'URL va a `assets/app/config.js` (`urlSincronitzacio`). No és secreta: es veurà al
   repositori públic. El que protegeix les dades és l'àlies amb el PIN, i després de 5 intents
   fallits l'àlies queda bloquejat 15 minuts.

## Què es desa i qui ho veu

- Full `tests`: una fila per test acabat, amb l'àlies, la data, el tipus (test, simulacre o
  repàs), el nombre de preguntes, els encerts, els errors i els blancs, la nota, el temps i les
  respostes (`{"E17-009":"+","E17-010":"x",…}`: `+` encert, `x` error, `-` en blanc).
- El propietari del full veu les dades de tothom. Cal que les altres persones ho sàpiguen (la
  pàgina d'estadístiques i «Com funciona» ho diuen).
- Per treure l'accés a algú, esborra la seva fila de `usuaris`. Si esborres files de `tests`,
  desapareixen de l'historial d'aquella persona la propera vegada que sincronitzi.

## Si canvies `Codi.gs` més endavant

**Implementa → Gestiona les implementacions** → llapis → Versió: **Versió nova** →
**Implementa**. Així l'URL es manté. Una «implementació nova» faria una URL diferent, i
caldria canviar-la a `config.js`.
