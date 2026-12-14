# Steuerrücklagen-Rechner 2026

Eine kleine Browser-App zur Planung von Steuerrücklagen für Deutschland. Sie schätzt die Einkommensteuer für das Veranlagungsjahr 2026 und berechnet, welchen Betrag du in den verbleibenden Monaten zurücklegen kannst.

## Lokal verwenden

Lade das Repository herunter und öffne `index.html` in einem aktuellen Desktop-Browser. Die App benötigt keine Installation, kein Konto und keinen Server. Mit `python3 render.py` kannst du optional eine HTML-Einzeldatei erzeugen.

Gib Beträge in ganzen Euro ohne Trennzeichen ein, etwa `40000`. Im Gewinnmodus sind Einnahmen und Betriebsausgaben Pflicht, wobei `0` erlaubt ist. Das Feld für bereits gezahlte oder zurückgelegte Beträge darf leer bleiben.

Fiktives Beispiel: 40.000 € zu versteuerndes Einkommen, Einzelveranlagung, keine Kirchensteuer, 5 % Puffer, 1.000 € bereits zurückgelegt und sechs Monate zum Ansparen. Ergebnis: 7.209 € Einkommensteuer und 1.094,91 € monatliche Rücklage.

## Umfang und Grenzen

Die App enthält den 2026er Einkommensteuertarif für Einzel- und Zusammenveranlagung, eine vereinfachte Soli-Schätzung, optional eine pauschale Kirchensteuerschätzung und drei Einkommensszenarien. Gewinn und zu versteuerndes Einkommen sind nicht dasselbe. Kinderfreibeträge, Sonderfälle, Umsatz- und Gewerbesteuer sind nicht berücksichtigt. Das Ergebnis dient der Planung und ist weder Steuerberatung noch Steuerbescheid.

## Datenschutz

Die App sendet beim Rechnen keine Eingaben und speichert sie nicht dauerhaft. Die Online-Fassung wird über GitHub Pages geladen. GitHub protokolliert dabei die IP-Adresse zu Sicherheitszwecken. Beim Öffnen der amtlichen Quellen verlässt du die App. Ein selbst gedrucktes oder als PDF gespeichertes Ergebnis enthält die angezeigten Finanzwerte.

## Amtliche Quellen und Tests

- [§ 32a EStG, Fassung für 2026](https://esth.bundesfinanzministerium.de/lsth/2026/A-Einkommensteuergesetz/IV-Tarif-31-34b/Paragraf-32a/paragraf-32a.html)
- [§§ 3 und 4 SolzG 1995](https://www.gesetze-im-internet.de/solzg_1995/BJNR097500993.html)
- `node --test tests/calculator.test.cjs` prüft unter anderem Tarifgrenzen, Splitting, Soli, Eingabevalidierung und Rücklagenplanung mit fiktiven Zahlen.
