/* ============================================================
   IMPOSTAZIONI DEL SITO – modifica qui nomi, testi e contatti.
   Regole: cambia solo ciò che sta tra "virgolette";
   non cancellare virgole e parentesi.
   Gli ARTICOLI non stanno qui: si scrivono dal pannello /admin/.
   ============================================================ */
const CONFIG = {

  // --- LA REDAZIONE (compare in "Chi siamo") ---
  proprietario: "Gabry",
  caporedattore: "Matteo",
  giornalisti: ["Nico", "Carne", "Fillo", "Francy", "Greta", "Alexeii", "Ludovico", "Samu", "Frasso", "Tommy", "Gabry", "Matte"],
  direttoreResponsabile: "",   // se vuoto non compare
  registrazione: "",           // es. numero di registrazione in Tribunale; se vuoto non compare

  // --- CONTATTI (se vuoti non compaiono) ---
  email: "redazione@ilquotidiano.it",   // ESEMPIO: metti la vostra email vera
  telefono: "",
  sede: "",

  // --- TESTI "CHI SIAMO" (un elemento = un paragrafo) ---
  presentazione: "Il Quotidiano è una testata giornalistica indipendente, nata nel 2026 per raccontare tutto ciò che conta: dall'attualità alla cultura, dall'economia allo sport.",
  chiSiamo: [
    "Crediamo in un'informazione chiara, verificata e accessibile a tutti.",
    "Se hai una segnalazione, una storia da raccontare o vuoi collaborare con noi, scrivici."
  ],

  // --- LOGHI PARTNER: metti le immagini in assets/ ---
  // esempio: partner: ["assets/partner1.png", "assets/partner2.png"],
  partner: []
};
