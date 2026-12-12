# Editorul de pe pagină (`?edit`)

Proprietarul deschide site-ul real cu `?edit` la capătul adresei. Lângă tot ce se poate schimba apare un contur punctat și o **lupă**. Atinge lupa, schimbă textul, poza sau linkul, iar pagina arată **pe loc** cum iese. La final apasă **„Salvează”** (jos): site-ul se reconstruiește și se publică singur în aproximativ două minute.

- **Adresa:** https://rocketknife1.github.io/sodoberki-hub/?edit (sau `…/admin/`, care duce tot acolo). Prima dată cere cheia de acces (mai jos).
- **Demo:** `…/?edit&demo` merge fără cheie și nu salvează nimic. Bun de arătat clienților.
- Designul rămâne în cod: editorul schimbă doar conținutul (`src/data/site.json` și pozele). Nu se poate strica aspectul din el.

## Ce se poate face

- **Texte, poze, linkuri:** lupa de lângă ele. Linkurile primesc doar `https://`, `steam://` sau o cale din site (`/community/`); altceva e refuzat și pe pagină nu ajunge.
- **Liste** (lumi, proiecte, butoane, funcții, rânduri din „pe scurt”, pași, capturi, comenzi, detalii tehnice, etichete): la capătul fiecărei liste e un card **„+ …”**. Elementul nou apare chiar acolo (copie a primului element, cu textele lui) și se deschide pe loc.
- **Ordinea:** lupa elementului → „← Mută” / „Mută →”. **Copie**, **Șterge**, iar la proiecte **Ascunde** (îl vezi estompat, vizitatorii deloc).
- **Meniul (☰):** „Texte generale”, „Linkuri (Discord, Steam, Instagram)”, „Lumi și proiecte” (tot conținutul, inclusiv proiectele ascunse), ascunde lupele, Istoric (readuci orice salvare), Mentenanță, ajutor, ieșire.
- Ce n-ai salvat te urmează când treci pe altă pagină a site-ului (linkurile păstrează `?edit`) și nu se pierde la reîncărcare (stă în sesiunea browserului până la „Salvează” sau „Renunță”).
- **Ce nu are unde să se vadă pe pagina curentă** (o lume nouă, un proiect nou, starea „Live/Beta”, ilustrația, cifrele calculate, planetele) apare după publicare. Fereastra o spune când e cazul. Paginile noi (lume / proiect nou) există abia după publicare; clic pe cardul unui element nou nu duce nicăieri până atunci.

## Cum funcționează

- Conținutul stă în **`src/data/site.json`** (pe `main`). Pozele sunt căi relative la `src/assets` (ex. `projects/sodoquizz/1-acasa.png`); cele urcate din editor ajung în `src/assets/uploads/`, micșorate în browser (max 1600 px, JPEG; PNG-urile mici rămân PNG), iar build-ul Astro le optimizează (WebP, mărimi).
- `src/data/universe.ts` citește JSON-ul și îl **verifică**: textele ies escapate, linkurile trec doar `https://` / `steam://` / interne, culorile doar `#hex` / `rgb(a)`, slug-urile sunt curățate și unice, o poză lipsă se sare (avertisment în build), câmpurile lipsă primesc valori implicite. O greșeală în conținut nu oprește build-ul.
- „Salvează” face **un singur commit** pe `main` prin API-ul GitHub (JSON + poze noi), cu autorul și committer-ul din schemă (`commitAs`: pseudonimul), nu cu contul cheii. Dacă fișierul s-a schimbat între timp din altă parte, nu scrie peste: cere reîncărcare.
- **`.github/workflows/deploy.yml`** rulează la fiecare push pe `main`: `scripts/deploy.mjs` face build-ul și urcă `dist/` pe `gh-pages`, păstrând `maintenance.json` de acolo (Organizatorul și editorul pornesc mentenanța direct pe `gh-pages`). Push-ul e „force-with-lease”: dacă `gh-pages` s-a schimbat chiar atunci, reia (de 3 ori).
- Pagina e statică. Editorul (`public/admin/edit.js`, `edit.css`) se încarcă **doar** cu `?edit` (vizitatorii primesc un singur `<script>` de două rânduri). Stă într-un Shadow DOM, ca stilurile lui și ale site-ului să nu se amestece.
- La deschidere, editorul citește `admin/content.json` (copia conținutului din care s-a construit pagina) și conținutul de pe GitHub (sau ce n-ai salvat), apoi **aduce pagina la zi fără reîncărcare**: rescrie textele / pozele / linkurile schimbate, mută, scoate sau adaugă elemente în liste. `admin/images.json` dă miniaturile pozelor deja publicate.

## Cheia de acces (o singură dată pe fiecare telefon sau calculator; rămâne doar în browser)

1. GitHub, contul repo-ului: *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token* (butonul „Creează cheia” din editor deschide direct pagina).
2. *Repository access*: **Only select repositories** → `sodoberki-hub`.
3. *Permissions → Contents*: **Read and write**. Nimic altceva.
4. *Generate token*, apoi cheia (`github_pat_…`) se lipește în editor.

Cheia nu ajunge niciodată în repo. Opțional, o aplicație care deschide editorul o poate trimite în `#t=…` (partea de după `#` nu pleacă pe internet); editorul o scoate imediat din adresă.

## Atributele din pagină (tot ce leagă desenul de conținut)

Căile sunt ca în JSON, cu `/`: `site/motto`, `categories/2/name`, `categories/2/projects/0/features/3/title`. În Astro, fiecare categorie și proiect are `path` (vezi `universe.ts`), ca să nu calculezi indici de mână.

| Atribut | Ce face |
| --- | --- |
| `data-edit="cale"` | lupă; dacă valoarea e simplă, elementul îi arată și textul (la `<img>`: poza). Pe un obiect (`categories/2`) deschide tot obiectul. |
| `data-edit-live="cale"` | doar textul, fără lupă (meniu, subsol, alte locuri unde apare același nume) |
| `data-edit-src`, `data-edit-alt` | poza și textul alternativ al unui `<img>` |
| `data-edit-href` | linkul unui `<a>` (verificat) |
| `data-edit-imghref` | un `<a>` care duce la o poză (galerie) |
| `data-edit-format="number"` | numărul se scrie cu separatori (`16,690`) |
| `data-edit-list="cale"` | o listă; copiii direcți cu `data-edit-item="cale/i"` sunt elementele ei (în ordine, unul lângă altul) |
| `data-edit-if="cheie"` / `"!cheie"` | lista arată doar elementele cu / fără cheia aceea (ex. comenzile de staff) |
| `data-edit-skip="cale"` | lista sare peste elementul acela (ex. „More in …” fără proiectul deschis) |
| `data-edit-noadd`, `data-edit-add-label="Funcție"` | fără card „+”, sau alt text pe el |
| `data-edit-title`, `data-edit-fields="a,b"` | titlul ferestrei; doar unele câmpuri |

Reguli: textul legat stă într-un element fără alți copii (un `<span>` în jurul textului dintr-un buton cu iconiță). Un element nou dintr-o listă e o copie a primului element de la deschidere, deci o listă goală la publicare nu are model: elementele noi din ea apar după publicare. Editorul pune pe `<html>` clasa `site-editing`; regulile site-ului doar pentru editare stau în `public/admin/site-edit.css` (aici: animațiile de apariție `.reveal` nu ascund elementele noi).

## Schema (`public/admin/schema.json`)

Aceeași schemă o citește și **Organizatorul** (aplicația de telefon), de pe `gh-pages`: el folosește doar `name`, `liveUrl`, `imageDir`, `imagePublicPath` și `files` (aici doar `maintenance.json`, care e pe `gh-pages`). Cheile editorului sunt în plus și aplicația le ignoră:

- `editor`: `{ "branch": "main", "files": [{ "path": "src/data/site.json", "url": "admin/content.json", "sections": [...] }] }` – fișierul din repo, unde e publicată copia lui, și câmpurile. Secțiunile cu `"menu": true` apar în meniu.
- `commitAs`: `{ "name", "email" }` – autorul commit-urilor (pseudonimul).
- `maintenance`: `{ "path", "branch" }` – unde stă mentenanța (aici `gh-pages`).
- `images`: `{ "root": "src/assets", "uploads": "uploads", "thumbs": "admin/images.json" }`.
- `editCss`, `accent`, `repo` (folosit când site-ul nu e pe `cont.github.io/repo/`).

Tipuri de câmp: `text`, `longtext`, `link`, `number`, `money`, `bool`, `select` (`"display": "chips"`), `date`, `time`, `color`, `image`, `imageList`, `stringList` (`"multiline": true`), `slug` (`"from": "name"`), `hours`, `weekdays`, `list` (`itemTitle`, `itemSubtitle`, `itemImage`, `newItem`, `addLabel`, `fixedLength`, `newItemFirst`), `group` (`"optional": true` + `newItem`), `readonly`. `showIf`: `{ "key", "equals" }`, `{ "key", "in": [...] }` sau `{ "key", "empty" }`. Câmpul `{"key": "hidden", "type": "bool"}` într-o listă = butonul „Ascunde”.

## Pe alt site (trusă de vândut)

**Site construit (Astro sau alt generator static):**

1. Copiezi `public/admin/edit.js`, `edit.css`, `index.html` și scrii `schema.json` + (opțional) `site-edit.css`.
2. Conținutul într-un JSON (ex. `src/data/site.json`), citit și verificat la build ca în `universe.ts`. Publici o copie a lui (ca `src/pages/admin/content.json.ts`) și, dacă are poze din `src/assets`, harta de miniaturi (`images.json.ts`).
3. În layout, la final: `<script is:inline data-editor={url('/admin/edit.js')}>if (/[?&]edit(&|=|$)/.test(location.search)) import(document.currentScript.dataset.editor).then((m) => m.start());</script>`.
4. Marchezi bucățile cu atributele de mai sus.
5. Workflow-ul de publicare (`deploy.yml` + `scripts/deploy.mjs`, sau GitHub Pages din Actions dacă site-ul nu are mentenanță pe `gh-pages`).

**Site desenat în browser** (ca Bloom): `CONTENT = await (await import("admin/edit.js")).start()` înainte să desenezi, `rendered()` după; fișierul din schemă fără `url`. GitHub Pages publică direct din `main`, fără workflow.

**Când vinzi site-ul:** *Settings → Transfer ownership*. Editorul își ia repo-ul din adresa `cont.github.io/repo/`; cu domeniu propriu, schimbi `repo` în schemă. Schimbi și `commitAs` (numele și emailul noreply ale cumpărătorului) și `name` / `accent`. Cumpărătorul își face cheia lui după pașii de mai sus.

## Securitatea cheii

- Toate site-urile unui cont de pe `*.github.io` au aceeași origine, deci aceeași memorie de browser: o cheie
  ținută minte poate fi citită de scripturile oricăruia dintre ele. De aceea „Ține-mă minte” e debifat acolo.
- La un site vândut: domeniu propriu (sau contul GitHub al clientului), nu un subfolder lângă alte site-uri.
- Se folosește doar cheie „fine-grained”, limitată la repo-ul site-ului, cu `Contents: Read and write`.
  Cheile clasice dau acces la toate repo-urile contului și nu sunt propuse de editor.

## Mai multe limbi

- Fiecare limbă are fișierul ei de conținut, cu aceeași structură (`src/data/site.json` = engleză, `site.ro.json` = română).
  Paginile în română sunt la `/ro/...`; textele fixe (butoane, titluri de secțiuni) sunt în `src/data/ui.ts`.
- În `schema.json`, fișierul limbii a doua are `"page": "ro/"` (editorul îl folosește doar pe paginile de sub `/ro/`) și
  `"sectionsFrom": "src/data/site.json"` (aceleași câmpuri). Pe `/ro/?edit` schimbi textul românesc, pe `/?edit` pe cel englezesc.
- Un proiect sau o poză nouă se adaugă în fiecare limbă (sunt fișiere separate).
