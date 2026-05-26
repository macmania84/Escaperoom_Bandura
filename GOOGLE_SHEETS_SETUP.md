# Google Sheets Integration - Setup-Anleitung

## Überblick

Die Rangliste wird automatisch in eine Google Sheet gespeichert. Damit das funktioniert, musst du einen Google Apps Script Webhook einrichten.

---

## Schritt 1: Google Sheet erstellen

1. Öffne [Google Sheets](https://sheets.google.com)
2. Klicke auf "Neue Tabelle erstellen"
3. Benenne die Tabelle: `Escaperoom Rangliste`
4. In der ersten Zeile füge diese Spalten-Header ein:
   - A1: `Name`
   - B1: `Zeit (Minuten)`
   - C1: `Datum`

Das war's! Merke dir die URL der Google Sheet (z.B. `https://docs.google.com/spreadsheets/d/1ABC123XYZ/edit`).

---

## Schritt 2: Google Apps Script erstellen

1. Öffne deine Google Sheet
2. Klick auf **Erweiterungen** → **Apps Script**
3. Es öffnet sich ein neues Fenster
4. **Lösche** den vorhandenen Code komplett
5. **Kopiere** diesen Code rein:

```javascript
function doPost(e) {
  // Daten aus POST-Request auslesen
  const data = JSON.parse(e.postData.contents);
  
  // Google Sheet öffnen
  const sheet = SpreadsheetApp.getActiveSheet();
  
  // Neue Zeile mit Spieler-Daten anhängen
  sheet.appendRow([
    data.name,
    data.time,
    data.date
  ]);
  
  // Erfolgs-Response zurückgeben
  return ContentService.createTextOutput('OK')
    .setMimeType(ContentService.MimeType.TEXT);
}

function doGet() {
  // Alle Daten aus der Google Sheet auslesen
  const sheet = SpreadsheetApp.getActiveSheet();
  const data = sheet.getDataRange().getValues();
  
  // Als JSON zurückgeben
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
```

6. **Speichere** das Script: `Strg+S` (oder Cmd+S auf Mac)

---

## Schritt 3: Script deployen

1. Klick auf **"Neuer Deployment"** (oben rechts)
2. Dropdown: Wähle **"Web-App"**
3. Einstellungen:
   - **Neue Version ausführen**: `Version 1`
   - **Führen aus als**: (Wähle deinen Google-Account)
   - **Zugriff für**: `Jeder mit Link`
4. Klick **"Deploy"**
5. Es erscheint eine lange URL - **diese URL brauchst du!**
6. Kopiere diese URL (sie sieht so äus: `https://script.google.com/macros/d/ABC123XYZ/userweb`)

---

## Schritt 4: URL in game.js eintragen

1. Öffne die Datei `game.js` im Demo-Ordner mit einem Texteditor
2. Suche diese Zeile (ca. Zeile 5):
   ```javascript
   GOOGLE_SHEETS_URL: 'https://script.google.com/macros/d/YOUR_SCRIPT_ID/userweb?v=1',
   ```
3. Ersetze `https://script.google.com/macros/d/YOUR_SCRIPT_ID/userweb?v=1` mit **deiner kopierten URL**
4. Speichere `game.js`

**Beispiel:**
```javascript
GOOGLE_SHEETS_URL: 'https://script.google.com/macros/d/1qwERT123YUI890PAS/userweb',
```

---

## Testen

1. Öffne `index.html` im Browser
2. Gib deinen Namen ein und starte das Spiel
3. Löse alle Rätsel und gib den Mastercode ein
4. Am Ende sollte eine Meldung sagen: "Ergebnis zu Google Sheets übermittelt"
5. Öffne deine Google Sheet - dein Eintrag sollte da sein!

---

## Fehlerbehebung

### "Rangliste konnte nicht geladen werden"
- Überprüfe, dass die URL in `game.js` richtig ist
- Google Apps Script braucht ~5 Sekunden zum Deployen - warte kurz
- Öffne die URL direkt im Browser - sie sollte `[]` zurückgeben oder eine Fehler zeigen

### "Script ist nicht autorisiert"
- Apps Script braucht Google-Autorisierung
- Beim ersten Aufruf wird eine Genehmigungsanfrage angezeigt - autorisiere sie

### Daten werden nicht gespeichert
- Überprüfe die Browser-Konsole (F12 → Console) auf Fehler
- Stelle sicher, dass "Zugriff für" auf "Jeder mit Link" gesetzt ist
- Versuche den Apps Script neu zu deployen

---

## Was passiert beim Spiel?

1. **Spielstart (index.html):**
   - Spieler-Name wird in `localStorage` gespeichert
   - Timer startet (Startzeit in `localStorage`)

2. **Während des Spiels:**
   - Jeder gelöste Code wird in `localStorage` gesammelt

3. **Spielende (final.html):**
   - Alle Codes werden zu einem Mastercode zusammengesetzt
   - Zeit wird berechnet (aktuelle Zeit - Startzeit)
   - Name, Zeit und Datum werden zu Google Sheets POST gesendet
   - Apps Script speichert es in der Google Sheet

4. **Rangliste (rangliste.html):**
   - Laden Sie alle Daten aus der Google Sheet (via Apps Script GET)
   - Sortiere nach Zeit (schnellste zuerst)
   - Zeige Rang, Name, Zeit, Datum

---

## Datenschutz

⚠️ **Wichtig:** Deine Google Sheet mit den Spieler-Namen ist öffentlich zugreifbar!
- Nutze keine echten Nachnamen
- Erinnere Spieler, nur Vornamen oder Spitznamen zu benutzen
- Wenn nötig, kann die Google Sheet privat gemacht werden

---

**Fragen?** Überprüfe die Browser-Konsole (F12) auf Fehler!
