```markdown
# MMM-WetterRadarSuedwest

[Deutsch](#deutsch) | [English](#english)

---

## Deutsch

Ein interaktives Wetterradar-Modul für [MagicMirror²](https://magicmirror.builders/) auf Basis von **OpenStreetMap** und der **LibreWXR-API** (`api.librewxr.net`). Das Modul zeigt animierte Niederschlagsradar-Frames der letzten Stunden, Unwetterwarnungen, Sturmzellen inklusive Zugrichtung, Blitzeinschläge sowie einen konfigurierbaren Standort-PIN (standardmäßig **71149 Bondorf**).

### Features

- **Animiertes Niederschlagsradar** mit Zeitraffer-Steuerung (Play/Pause, Zeitleiste, automatische Aktualisierung alle 5 Minuten)
- **Wählbare Farbschemata** (The Weather Channel, Universal Blue, Titan, NEXRAD Level III, Dark Sky, Windy)
- **Unwetterwarnungen** als GeoJSON-Polygone nach Schweregrad (`extreme`, `severe`, `moderate`, `minor`)
- **Sturmzellen & Zugrichtung** inklusive Intensität und Bewegungsvektor
- **Blitzeinschläge** der letzten 2 Stunden
- **Konfigurierbarer Standort-PIN** (Klick auf den PIN zentriert die Karte direkt auf den Zielort)
- **Interaktive Kartensteuerung** (Verschieben per Maus/Touch, Zoom per Scrollrad oder `+/−`-Buttons)
- **Ressourcenschonend** durch automatisches Pausieren bei ausgeblendetem Modul (`suspend` / `resume`)

### Installation

1. Wechsle in das `modules`-Verzeichnis deiner MagicMirror²-Installation:
   ```bash
   cd ~/MagicMirror/modules

```

2. Klone das Repository (oder lege den Ordner `MMM-WetterRadarSuedwest` manuell an und kopiere die Dateien hinein):
```bash
git clone [https://github.com/](https://github.com/)<DEIN-GITHUB-USER>/MMM-WetterRadarSuedwest.git

```


3. Prüfe, ob folgende Dateien im Modulordner vorhanden sind:
```text
~/MagicMirror/modules/MMM-WetterRadarSuedwest/
├── MMM-WetterRadarSuedwest.js
├── MMM-WetterRadarSuedwest.css
└── README.md

```


*(Es werden keine zusätzlichen `npm`-Pakete benötigt.)*
4. Trage das Modul in deiner `~/MagicMirror/config/config.js` ein und starte MagicMirror² neu.

### Konfiguration

Füge folgenden Block in das `modules`-Array deiner `config/config.js` ein:

```javascript
{
  module: "MMM-WetterRadarSuedwest",
  position: "top_center", // z. B. "top_center", "middle_center" oder "fullscreen_above"
  config: {
    width: "960px",
    height: "540px",
    lat: 48.45,
    lon: 10.25,
    zoom: 8,
    colorScheme: "4",
    autoPlay: true,
    showRadar: true,
    showAlerts: true,
    showCells: true,
    showLightning: true,
    showPin: true,
    pin: {
      lat: 48.52064,
      lon: 8.83704,
      label: "📍 71149 Bondorf",
      title: "71149 Bondorf (48.5206° N, 8.8370° E)"
    }
  }
}

```

### Konfigurationsoptionen

| Option | Typ | Standardwert | Beschreibung |
| --- | --- | --- | --- |
| `apiUrl` | `string` | `"https://api.librewxr.net"` | Basis-URL der LibreWXR-Datenquelle. |
| `tileSize` | `number` | `256` | Kachelgröße in Pixeln für OSM- und Radar-Tiles. |
| `windowHours` | `number` | `2` | Rückblick-Zeitraum für Radar-Frames in Stunden. |
| `refreshInterval` | `number` | `300000` | Aktualisierungsintervall für Radar- und Overlay-Daten in Millisekunden (`300000` = 5 Minuten). |
| `frameInterval` | `number` | `550` | Abspielgeschwindigkeit der Radar-Animation in Millisekunden pro Frame. |
| `lat` | `number` | `48.45` | Start-Breitengrad (Latitude) des Kartenzentrums. |
| `lon` | `number` | `10.25` | Start-Längengrad (Longitude) des Kartenzentrums. |
| `zoom` | `number` | `8` | Start-Zoomstufe der Karte. |
| `minZoom` | `number` | `5` | Minimal erlaubte Zoomstufe. |
| `maxZoom` | `number` | `14` | Maximal erlaubte Zoomstufe. |
| `colorScheme` | `string` | `"4"` | Farbschema des Niederschlagsradars (`"4"` = The Weather Channel, `"2"` = Universal Blue, `"3"` = Titan, `"6"` = NEXRAD Level III, `"8"` = Dark Sky, `"14"` = Windy). |
| `width` | `string` | `"100%"` | Breite des Modul-Containers (CSS-Wert, z. B. `"960px"` oder `"100%"`). |
| `height` | `string` | `"520px"` | Höhe des Kartenbereichs (CSS-Wert, z. B. `"540px"`). |
| `autoPlay` | `boolean` | `true` | Startet die Radar-Animation automatisch beim Laden. |
| `showRadar` | `boolean` | `true` | Blendet den Niederschlagsradar-Layer beim Start ein (`true`) oder aus (`false`). |
| `showAlerts` | `boolean` | `true` | Blendet Unwetterwarnungen beim Start ein oder aus. |
| `showCells` | `boolean` | `true` | Blendet erkannte Sturmzellen inklusive Zugrichtung ein oder aus. |
| `showLightning` | `boolean` | `true` | Blendet Blitzeinschläge der letzten 2 Stunden ein oder aus. |
| `showPin` | `boolean` | `true` | Blendet den Standort-PIN beim Start ein oder aus. |
| `pin` | `object` | *siehe unten* | Konfiguration für den Standort-PIN auf der Karte. |

#### Optionen für `pin`

| Eigenschaft | Typ | Standardwert | Beschreibung |
| --- | --- | --- | --- |
| `pin.lat` | `number` | `48.52064` | Breitengrad des PIN-Standorts. |
| `pin.lon` | `number` | `8.83704` | Längengrad des PIN-Standorts. |
| `pin.label` | `string` | `"📍 71149 Bondorf"` | Sichtbarer Beschriftungstext über dem PIN. |
| `pin.title` | `string` | `"71149 Bondorf (48.5206° N, 8.8370° E)"` | Tooltip-Text beim Überfahren des PINs mit der Maus. |

### Datenquellen & Hinweise

* **Kartendaten:** © [OpenStreetMap](https://www.openstreetmap.org/copyright)-Mitwirkende
* **Wetter-, Warn-, Sturmzellen- & Blitzdaten:** [LibreWXR API](https://api.librewxr.net)
* Alle Layer lassen sich auch zur Laufzeit direkt über die Checkboxen in der Legende des Moduls ein- und ausschalten.

---

## English

An interactive weather radar module for [MagicMirror²](https://magicmirror.builders/) built on **OpenStreetMap** and the **LibreWXR API** (`api.librewxr.net`). It displays animated precipitation radar frames from the past hours, weather alerts, storm cells with motion vectors, lightning strikes, and a configurable location pin (defaulting to **71149 Bondorf**).

### Features

* **Animated precipitation radar** with playback controls (Play/Pause, timeline scrubber, automatic refresh every 5 minutes)
* **Selectable color schemes** (The Weather Channel, Universal Blue, Titan, NEXRAD Level III, Dark Sky, Windy)
* **Weather alerts** rendered as GeoJSON polygons by severity (`extreme`, `severe`, `moderate`, `minor`)
* **Storm cells & motion vectors** showing intensity and movement direction
* **Lightning strikes** from the last 2 hours
* **Configurable location pin** (clicking the pin centers the map on the pinned location)
* **Interactive map controls** (pan via mouse/touch, zoom via scroll wheel or `+/−` buttons)
* **Resource-friendly lifecycle** automatically pausing timers when hidden (`suspend` / `resume`)

### Installation

1. Navigate to your MagicMirror² `modules` directory:
```bash
cd ~/MagicMirror/modules

```


2. Clone the repository (or create the `MMM-WetterRadarSuedwest` folder manually and copy the files into it):
```bash
git clone [https://github.com/](https://github.com/)<YOUR-GITHUB-USER>/MMM-WetterRadarSuedwest.git

```


3. Verify that the following files exist inside the module folder:
```text
~/MagicMirror/modules/MMM-WetterRadarSuedwest/
├── MMM-WetterRadarSuedwest.js
├── MMM-WetterRadarSuedwest.css
└── README.md

```


*(No additional `npm` packages are required.)*
4. Add the module to your `~/MagicMirror/config/config.js` file and restart MagicMirror².

### Configuration

Add the following entry to the `modules` array in your `config/config.js`:

```javascript
{
  module: "MMM-WetterRadarSuedwest",
  position: "top_center", // e.g. "top_center", "middle_center", or "fullscreen_above"
  config: {
    width: "960px",
    height: "540px",
    lat: 48.45,
    lon: 10.25,
    zoom: 8,
    colorScheme: "4",
    autoPlay: true,
    showRadar: true,
    showAlerts: true,
    showCells: true,
    showLightning: true,
    showPin: true,
    pin: {
      lat: 48.52064,
      lon: 8.83704,
      label: "📍 71149 Bondorf",
      title: "71149 Bondorf (48.5206° N, 8.8370° E)"
    }
  }
}

```

### Configuration Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `apiUrl` | `string` | `"https://api.librewxr.net"` | Base URL of the LibreWXR data API. |
| `tileSize` | `number` | `256` | Tile size in pixels for OSM and radar tiles. |
| `windowHours` | `number` | `2` | Historical time window for radar frames in hours. |
| `refreshInterval` | `number` | `300000` | Refresh interval for radar and overlay data in milliseconds (`300000` = 5 minutes). |
| `frameInterval` | `number` | `550` | Radar animation playback speed in milliseconds per frame. |
| `lat` | `number` | `48.45` | Initial map center latitude. |
| `lon` | `number` | `10.25` | Initial map center longitude. |
| `zoom` | `number` | `8` | Initial map zoom level. |
| `minZoom` | `number` | `5` | Minimum allowed zoom level. |
| `maxZoom` | `number` | `14` | Maximum allowed zoom level. |
| `colorScheme` | `string` | `"4"` | Radar color scheme (`"4"` = The Weather Channel, `"2"` = Universal Blue, `"3"` = Titan, `"6"` = NEXRAD Level III, `"8"` = Dark Sky, `"14"` = Windy). |
| `width` | `string` | `"100%"` | Width of the module container (CSS value, e.g. `"960px"` or `"100%"`). |
| `height` | `string` | `"520px"` | Height of the map viewport (CSS value, e.g. `"540px"`). |
| `autoPlay` | `boolean` | `true` | Starts radar playback automatically on load. |
| `showRadar` | `boolean` | `true` | Shows (`true`) or hides (`false`) the precipitation radar layer on load. |
| `showAlerts` | `boolean` | `true` | Shows or hides weather alerts on load. |
| `showCells` | `boolean` | `true` | Shows or hides storm cells and motion vectors on load. |
| `showLightning` | `boolean` | `true` | Shows or hides lightning strikes from the last 2 hours on load. |
| `showPin` | `boolean` | `true` | Shows or hides the location pin on load. |
| `pin` | `object` | *see below* | Configuration for the location pin on the map. |

#### `pin` Options

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `pin.lat` | `number` | `48.52064` | Latitude of the pinned location. |
| `pin.lon` | `number` | `8.83704` | Longitude of the pinned location. |
| `pin.label` | `string` | `"📍 71149 Bondorf"` | Visible label displayed above the pin. |
| `pin.title` | `string` | `"71149 Bondorf (48.5206° N, 8.8370° E)"` | Tooltip text shown on hover. |

### Data Sources & Notes

* **Map tiles:** © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
* **Weather, alert, storm cell & lightning data:** [LibreWXR API](https://api.librewxr.net)
* All layers can also be toggled at runtime via the checkboxes in the module legend.

```

```
