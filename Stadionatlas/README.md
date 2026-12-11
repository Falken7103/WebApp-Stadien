# Stadionatlas Deutschland

Interaktive Web-App mit 87 Fußballstadien in Deutschland (mehr als 5.000 Plätze).

## Starten

Doppelklick auf `index.html` genügt. Die Karte braucht Internet für den
Kartenhintergrund (OpenStreetMap). Leaflet und die Daten liegen lokal im Ordner.

Alternativ mit lokalem Server: `python3 -m http.server 8000` und dann
http://localhost:8000 öffnen.

## Funktionen

- Karte mit Kreisen nach Kapazität (4 Größenklassen)
- Suche nach Stadion, Stadt oder Verein
- Filter: Bundesland, Mindestkapazität, Größenklasse
- Sortierung nach Kapazität, Stadion oder Stadt
- Klick auf Karte oder Liste zeigt Details und zoomt zum Stadion
- Export der aktuellen Auswahl als CSV

## Struktur

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css`, `app.js` | Oberfläche und Logik |
| `data/stadien.geojson` | Daten als GeoJSON (Punkte mit Eigenschaften) |
| `data/stadien.js` | dieselben Daten als Skript, damit `index.html` ohne Server läuft |
| `vendor/` | Leaflet 1.9.4 (BSD-2-Clause) |

## Daten und Grenzen

Kapazitäten nach Wikipedia (Liste der Fußballstadien in Deutschland),
fussballdaten.de und Vereinsangaben, jeweils Gesamtkapazität. Koordinaten sind
auf etwa 1 km genau und nicht amtlich geprüft. Unter 10.000 Plätzen ist die
Liste eine Auswahl. Der Jahn-Sportpark Berlin fehlt (Abriss).
