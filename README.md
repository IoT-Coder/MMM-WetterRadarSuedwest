# MMM-WetterRadarSuedwest

![MMM-WetterRadar](MMM-WetterRadar_example.png "example view")

[Deutsch](#deutsch) | [English](#english)

---

## Deutsch

Ein minimalistisches, interaktives Wetterradar-Modul für [MagicMirror²](https://magicmirror.builders/) auf Basis von **OpenStreetMap** und der **LibreWXR-API** (`api.librewxr.net`), optimiert für den Betrieb mit **Chromium auf dem Raspberry Pi 4**. Das Modul zeigt ausschließlich die Karte mit den über die `config.js` aktivierten Overlays – darunter animiertes Niederschlagsradar, Unwetterwarnungen, Sturmzellen inklusive Zugrichtung, Blitzeinschläge sowie einen konfigurierbaren Standort-PIN (standardmäßig **71149 Bondorf**).

### Features

- **Reine Karten- & Overlay-Ansicht** ohne störende Bedienleisten – alle Layer und Optionen werden sauber über die `config.js` gesteuert
- **Animiertes Niederschlagsradar** mit automatischer Aktualisierung und Cache-Busting
- **Unwetterwarnungen** als GeoJSON-Polygone nach Schweregrad (`extreme`, `severe`, `moderate`, `minor`) mit `evenodd`-Füllung und Ausreißer-Filter
- **Sturmzellen & Zugrichtung** inklusive Intensität und Bewegungsvektor
- **Blitzeinschläge** der letzten 2 Stunden
- **Konfigurierbarer Standort-PIN** (Klick auf den PIN zentriert die Karte direkt auf den Zielort)
- **Interaktive Kartensteuerung** (Verschieben per Maus/Touch, Zoom per Scrollrad)
- **Raspberry-Pi-4-freundlich** durch optionale Tile-Vorladung (`preloadTiles: false`), gedeckelten `devicePixelRatio` und automatisches Pausieren bei ausgeblendetem Modul (`suspend` / `resume`)

### Installation

1. Wechsle in das `modules`-Verzeichnis deiner MagicMirror²-Installation:
```bash
cd ~/MagicMirror/modules
```

2. Klone das Repository (oder lege den Ordner `MMM-WetterRadarSuedwest` manuell an und kopiere die Dateien hinein): 
```bash
git clone https://github.com/IoT-Coder/MMM-WetterRadarSuedwest.git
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
    width: "900px",
    height: "520px",
    lat: 48.45,
    lon: 10.25,
    zoom: 8,
    refreshInterval: 5 * 60 * 1000,
    frameInterval: 700,
    colorScheme: "4",
    autoPlay: true,
    preloadTiles: false,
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
| `frameInterval` | `number` | `700` | Abspielgeschwindigkeit der Radar-Animation in Millisekunden pro Frame. |
| `lat` | `number` | `48.45` | Start-Breitengrad (Latitude) des Kartenzentrums. |
| `lon` | `number` | `10.25` | Start-Längengrad (Longitude) des Kartenzentrums. |
| `zoom` | `number` | `8` | Start-Zoomstufe der Karte. |
| `minZoom` | `number` | `5` | Minimal erlaubte Zoomstufe. |
| `maxZoom` | `number` | `14` | Maximal erlaubte Zoomstufe. |
| `colorScheme` | `string` | `"4"` | Farbschema des Niederschlagsradars (`"4"` = The Weather Channel, `"2"` = Universal Blue, `"3"` = Titan, `"6"` = NEXRAD Level III, `"8"` = Dark Sky, `"14"` = Windy). |
| `width` | `string` | `"900px"` | Breite des Modul-Containers (CSS-Wert, z. B. `"900px"` oder `"100%"`). |
| `height` | `string` | `"520px"` | Höhe des Kartenbereichs (CSS-Wert, z. B. `"520px"`). |
| `autoPlay` | `boolean` | `true` | Startet die Radar-Animation automatisch beim Laden. |
| `preloadTiles` | `boolean` | `false` | Lädt Kacheln aller Frames im Voraus (`false` empfohlen auf Raspberry Pi 4, um RAM und Netzwerk zu schonen). |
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
* Alle Overlays und Layer werden ausschließlich über die `config.js` gesteuert; in der Kartenansicht selbst sind keine Umschalter oder Bedienleisten eingeblendet.

---

## English

A minimalist, interactive weather radar module for [MagicMirror²](https://magicmirror.builders/) built on **OpenStreetMap** and the **LibreWXR API** (`api.librewxr.net`), tuned for **Chromium on a Raspberry Pi 4**. It displays only the map along with the overlays enabled in `config.js`—including animated precipitation radar, weather alerts, storm cells with motion vectors, lightning strikes, and a configurable location pin (defaulting to **71149 Bondorf**).

### Features

* **Clean map-only view** without extra control bars—all layers and settings are configured via `config.js`
* **Animated precipitation radar** with automatic updates and cache busting
* **Weather alerts** rendered as GeoJSON polygons by severity (`extreme`, `severe`, `moderate`, `minor`) with `evenodd` filling and outlier filtering
* **Storm cells & motion vectors** showing intensity and movement direction
* **Lightning strikes** from the last 2 hours
* **Configurable location pin** (clicking the pin centers the map on the pinned location)
* **Interactive map controls** (pan via mouse/touch, zoom via scroll wheel)
* **Raspberry Pi 4 friendly** via optional tile preloading (`preloadTiles: false`), capped `devicePixelRatio`, and automatic pausing when hidden (`suspend` / `resume`)

### Installation

1. Navigate to your MagicMirror² `modules` directory:
```bash
cd ~/MagicMirror/modules

```


2. Clone the repository (or create the `MMM-WetterRadarSuedwest` folder manually and copy the files into it):
```bash
git clone https://github.com/IoT-Coder/MMM-WetterRadarSuedwest.git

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
    width: "900px",
    height: "520px",
    lat: 48.45,
    lon: 10.25,
    zoom: 8,
    refreshInterval: 5 * 60 * 1000,
    frameInterval: 700,
    colorScheme: "4",
    autoPlay: true,
    preloadTiles: false,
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
| `frameInterval` | `number` | `700` | Radar animation playback speed in milliseconds per frame. |
| `lat` | `number` | `48.45` | Initial map center latitude. |
| `lon` | `number` | `10.25` | Initial map center longitude. |
| `zoom` | `number` | `8` | Initial map zoom level. |
| `minZoom` | `number` | `5` | Minimum allowed zoom level. |
| `maxZoom` | `number` | `14` | Maximum allowed zoom level. |
| `colorScheme` | `string` | `"4"` | Radar color scheme (`"4"` = The Weather Channel, `"2"` = Universal Blue, `"3"` = Titan, `"6"` = NEXRAD Level III, `"8"` = Dark Sky, `"14"` = Windy). |
| `width` | `string` | `"900px"` | Width of the module container (CSS value, e.g. `"900px"` or `"100%"`). |
| `height` | `string` | `"520px"` | Height of the map viewport (CSS value, e.g. `"520px"`). |
| `autoPlay` | `boolean` | `true` | Starts radar playback automatically on load. |
| `preloadTiles` | `boolean` | `false` | Preloads tiles for all frames (`false` recommended on Raspberry Pi 4 to save memory and network bandwidth). |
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
* All layers and overlays are controlled solely via `config.js`; no on-screen toggles or control bars are rendered over the map.

```
