{
	module: "MMM-WetterRadarSuedwest",
	position: "bottom_center", // z. B. "bottom_center", "top_center" oder "middle_center"
	config: {
		apiUrl: "https://api.librewxr.net",
		tileSize: 256,
		windowHours: 2,
		refreshInterval: 5 * 60 * 1000, // 5 Minuten
		frameInterval: 700,             // ms pro Radar-Frame
		lat: 48.45,
		lon: 10.25,
		zoom: 8,
		minZoom: 5,
		maxZoom: 14,
		colorScheme: "4",
		width: "100%",
		height: "360px",
		autoPlay: true,
		preloadTiles: false,            // Auf Raspberry Pi 4 auf false lassen
		showTimeBar: true,              // Zeitbalken mit Uhrzeit direkt in der Karte
		showRadar: true,
		showAlerts: false,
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
