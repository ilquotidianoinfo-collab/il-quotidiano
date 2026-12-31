# Il Quotidiano – guida rapida

## Dove modificare
| Voglio cambiare... | Dove |
|---|---|
| Articoli, foto, categorie | pannello **/admin/** (login con invito) |
| Nomi, ruoli, contatti, "Chi siamo", partner | `js/config.js` |
| Colori e grafica | `css/style.css` (variabili in cima) |
| Logo | `assets/logo.png` (testata), `assets/logo-completo.png` (footer, Chi siamo) |
| Icona app | `assets/icons/` |
| Campi del pannello | `admin/config.yml` |

Ogni articolo è un file in `content/articles/`. `build.js` li unisce in `content/articles.json` (Netlify lo fa da solo; in locale: `node build.js`).

## Pubblicare con il pannello
Il sito deve essere in un repository GitHub collegato a Netlify (non basta trascinare la cartella su Netlify Drop).
Vedi le istruzioni nella conversazione, sezione "Setup Netlify".

## Note
- Le notifiche ad app chiusa richiedono un servizio push esterno (il gestore è già in `sw.js`).
- Prova in locale con `python3 -m http.server 8000`: il sito legge gli articoli dal file JSON, quindi serve un server (non basta aprire il file).
