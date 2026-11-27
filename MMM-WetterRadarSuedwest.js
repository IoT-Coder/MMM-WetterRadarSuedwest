/* global Module */

Module.register("MMM-WetterRadarSuedwest", {
  defaults: {
    apiUrl: "https://api.librewxr.net",
    tileSize: 256,
    windowHours: 2,
    refreshInterval: 5 * 60 * 1000, // 5 Minuten
    frameInterval: 550,             // ms pro Radar-Frame
    lat: 48.45,
    lon: 10.25,
    zoom: 8,
    minZoom: 5,
    maxZoom: 14,
    colorScheme: "4",
    width: "100%",
    height: "520px",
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
  },

  getStyles() {
    return ["MMM-WetterRadarSuedwest.css"];
  },

  start() {
    this.view = {
      lat: this.config.lat,
      lon: this.config.lon,
      zoom: this.config.zoom
    };
    this.colorScheme = String(this.config.colorScheme);
    this.playing = Boolean(this.config.autoPlay);
    this.show = {
      radar: Boolean(this.config.showRadar),
      alerts: Boolean(this.config.showAlerts),
      cells: Boolean(this.config.showCells),
      lightning: Boolean(this.config.showLightning),
      pin: Boolean(this.config.showPin)
    };

    this.frames = [];
    this.currentIdx = 0;
    this.alerts = [];
    this.stormCells = [];
    this.lightning = [];
    this.tileCache = new Map();
    this.drag = null;
    this.animTimer = null;
    this.refreshTimer = null;
    this.panTimer = null;
    this.zoomTimer = null;
  },

  getDom() {
    const wrapper = document.createElement("div");
    wrapper.className = "mwr-root";
    wrapper.style.width = this.config.width;

    // Header
    const header = document.createElement("div");
    header.className = "mwr-header";
    header.innerHTML = `
      <span class="mwr-title">🌧️ WetterRadar Südwest</span>
      <span class="mwr-meta">Südwestdeutschland · Schweiz · Österreich · letzte ${this.config.windowHours} h</span>
      <span class="mwr-status">Lade Radar-Frames …</span>
    `;
    wrapper.appendChild(header);

    // Legend & Layer-Toggles
    const legend = document.createElement("div");
    legend.className = "mwr-legend";
    legend.innerHTML = `
      <span><b>Quelle:</b> api.librewxr.net</span>
      <span><b>Update:</b> alle 5 min</span>
      <label class="mwr-toggle"><input type="checkbox" class="tg-radar" ${this.show.radar ? "checked" : ""} /><span class="mwr-dot" style="background:#60a5fa"></span>Radar</label>
      <label class="mwr-toggle"><input type="checkbox" class="tg-alerts" ${this.show.alerts ? "checked" : ""} /><span class="mwr-dot" style="background:#ef4444"></span>Warnungen</label>
      <label class="mwr-toggle"><input type="checkbox" class="tg-cells" ${this.show.cells ? "checked" : ""} /><span class="mwr-dot" style="background:#f97316"></span>Sturmzellen</label>
      <label class="mwr-toggle"><input type="checkbox" class="tg-lightning" ${this.show.lightning ? "checked" : ""} /><span class="mwr-dot" style="background:#fde047"></span>Blitze</label>
      <label class="mwr-toggle"><input type="checkbox" class="tg-pin" ${this.show.pin ? "checked" : ""} /><span class="mwr-dot" style="background:#38bdf8"></span>71149 Bondorf</label>
      <span class="mwr-overlay-info"></span>
    `;
    wrapper.appendChild(legend);

    // Map Container
    const mapEl = document.createElement("div");
    mapEl.className = "mwr-map";
    mapEl.style.height = this.config.height;

    const baseLayer = document.createElement("div");
    baseLayer.className = "mwr-layer mwr-base";

    const radarLayer = document.createElement("div");
    radarLayer.className = "mwr-layer mwr-radar";

    const overlayCanvas = document.createElement("canvas");
    overlayCanvas.className = "mwr-overlay";

    const pinLayer = document.createElement("div");
    pinLayer.className = "mwr-pin-layer";

    const pinEl = document.createElement("div");
    pinEl.className = "mwr-pin";
    pinEl.title = `${this.config.pin.title} – Klick zum Zentrieren`;
    pinEl.innerHTML = `
      <span class="mwr-pin-label">${this.config.pin.label}</span>
      <span class="mwr-pin-head"></span>
    `;
    pinLayer.appendChild(pinEl);

    mapEl.appendChild(baseLayer);
    mapEl.appendChild(radarLayer);
    mapEl.appendChild(overlayCanvas);
    mapEl.appendChild(pinLayer);
    wrapper.appendChild(mapEl);

    // Controls
    const controls = document.createElement("div");
    controls.className = "mwr-controls";
    controls.innerHTML = `
      <button type="button" class="mwr-play">${this.playing ? "⏸ Pause" : "▶ Play"}</button>
      <span class="mwr-timestamp">–</span>
      <input type="range" class="mwr-timeline" min="0" max="0" value="0" step="1" />
      <button type="button" class="mwr-zoom-out">−</button>
      <button type="button" class="mwr-zoom-in">+</button>
      <select class="mwr-scheme" title="Farbschema">
        <option value="4">The Weather Channel</option>
        <option value="2">Universal Blue</option>
        <option value="3">Titan</option>
        <option value="6">NEXRAD Level III</option>
        <option value="8">Dark Sky</option>
        <option value="14">Windy</option>
      </select>
    `;
    wrapper.appendChild(controls);

    this.domRefs = {
      wrapper,
      mapEl,
      baseLayer,
      radarLayer,
      overlayCanvas,
      pinEl,
      statusEl: header.querySelector(".mwr-status"),
      overlayInfoEl: legend.querySelector(".mwr-overlay-info"),
      playBtn: controls.querySelector(".mwr-play"),
      timestampEl: controls.querySelector(".mwr-timestamp"),
      timeline: controls.querySelector(".mwr-timeline"),
      zoomInBtn: controls.querySelector(".mwr-zoom-in"),
      zoomOutBtn: controls.querySelector(".mwr-zoom-out"),
      schemeSelect: controls.querySelector(".mwr-scheme"),
      tgRadar: legend.querySelector(".tg-radar"),
      tgAlerts: legend.querySelector(".tg-alerts"),
      tgCells: legend.querySelector(".tg-cells"),
      tgLightning: legend.querySelector(".tg-lightning"),
      tgPin: legend.querySelector(".tg-pin")
    };

    this.domRefs.schemeSelect.value = this.colorScheme;
    this.bindEvents();

    requestAnimationFrame(() => {
      this.render();
      this.drawOverlay();
      this.loadFrames();
      this.loadOverlays();
      this.startTimers();
    });

    return wrapper;
  },

  suspend() {
    this.stopTimers();
  },

  resume() {
    this.render();
    this.drawOverlay();
    this.loadFrames();
    this.loadOverlays();
    this.startTimers();
  },

  startTimers() {
    this.stopTimers();
    this.animTimer = setInterval(() => {
      if (!this.playing || !this.frames.length) return;
      this.showFrame((this.currentIdx + 1) % this.frames.length);
    }, this.config.frameInterval);

    this.refreshTimer = setInterval(() => {
      this.loadFrames();
      this.loadOverlays();
    }, this.config.refreshInterval);
  },

  stopTimers() {
    clearInterval(this.animTimer);
    clearInterval(this.refreshTimer);
    this.animTimer = null;
    this.refreshTimer = null;
  },

  // ---------- Web-Mercator Helfer ----------
  lon2x(lon, z) {
    return ((lon + 180) / 360) * Math.pow(2, z) * this.config.tileSize;
  },

  lat2y(lat, z) {
    const s = Math.sin((lat * Math.PI) / 180);
    return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * Math.pow(2, z) * this.config.tileSize;
  },

  x2lon(x, z) {
    return (x / (this.config.tileSize * Math.pow(2, z))) * 360 - 180;
  },

  y2lat(y, z) {
    const n = Math.PI - (2 * Math.PI * y) / (this.config.tileSize * Math.pow(2, z));
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  },

  ll2px(lon, lat) {
    const { mapEl } = this.domRefs;
    const w = mapEl.clientWidth;
    const h = mapEl.clientHeight;
    return [
      this.lon2x(lon, this.view.zoom) - (this.lon2x(this.view.lon, this.view.zoom) - w / 2),
      this.lat2y(lat, this.view.zoom) - (this.lat2y(this.view.lat, this.view.zoom) - h / 2)
    ];
  },

  // ---------- Events ----------
  bindEvents() {
    const {
      mapEl,
      pinEl,
      playBtn,
      timeline,
      zoomInBtn,
      zoomOutBtn,
      schemeSelect,
      tgRadar,
      tgAlerts,
      tgCells,
      tgLightning,
      tgPin
    } = this.domRefs;

    mapEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".mwr-pin")) return;
      this.drag = { x: e.clientX, y: e.clientY };
      mapEl.setPointerCapture(e.pointerId);
      mapEl.classList.add("dragging");
    });

    mapEl.addEventListener("pointermove", (e) => {
      if (!this.drag) return;
      const dx = e.clientX - this.drag.x;
      const dy = e.clientY - this.drag.y;
      this.drag = { x: e.clientX, y: e.clientY };
      const cx = this.lon2x(this.view.lon, this.view.zoom) - dx;
      const cy = this.lat2y(this.view.lat, this.view.zoom) - dy;
      this.view.lon = this.x2lon(cx, this.view.zoom);
      this.view.lat = Math.max(-85, Math.min(85, this.y2lat(cy, this.view.zoom)));
      this.render();
    });

    mapEl.addEventListener("pointerup", () => {
      this.drag = null;
      mapEl.classList.remove("dragging");
      clearTimeout(this.panTimer);
      this.panTimer = setTimeout(() => this.loadOverlays(), 400);
    });

    mapEl.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.setZoom(this.view.zoom + (e.deltaY < 0 ? 1 : -1));
      },
      { passive: false }
    );

    zoomInBtn.addEventListener("click", () => this.setZoom(this.view.zoom + 1));
    zoomOutBtn.addEventListener("click", () => this.setZoom(this.view.zoom - 1));

    pinEl.addEventListener("click", (e) => {
      e.stopPropagation();
      this.view.lat = this.config.pin.lat;
      this.view.lon = this.config.pin.lon;
      if (this.view.zoom < 10) this.view.zoom = 10;
      this.render();
      this.loadOverlays();
    });

    playBtn.addEventListener("click", () => {
      this.playing = !this.playing;
      playBtn.textContent = this.playing ? "⏸ Pause" : "▶ Play";
    });

    timeline.addEventListener("input", () => {
      this.playing = false;
      playBtn.textContent = "▶ Play";
      this.showFrame(+timeline.value);
    });

    schemeSelect.addEventListener("change", (e) => {
      this.colorScheme = e.target.value;
      this.tileCache.clear();
      this.render();
      this.preloadAll();
    });

    tgRadar.addEventListener("change", (e) => {
      this.show.radar = e.target.checked;
      this.render();
    });

    tgAlerts.addEventListener("change", (e) => {
      this.show.alerts = e.target.checked;
      this.drawOverlay();
    });

    tgCells.addEventListener("change", (e) => {
      this.show.cells = e.target.checked;
      this.drawOverlay();
    });

    tgLightning.addEventListener("change", (e) => {
      this.show.lightning = e.target.checked;
      this.drawOverlay();
    });

    tgPin.addEventListener("change", (e) => {
      this.show.pin = e.target.checked;
      this.renderPin();
    });

    this.resizeHandler = () => {
      this.render();
      this.drawOverlay();
    };
    window.addEventListener("resize", this.resizeHandler);
  },

  setZoom(z) {
    this.view.zoom = Math.max(this.config.minZoom, Math.min(this.config.maxZoom, z));
    this.render();
    clearTimeout(this.zoomTimer);
    this.zoomTimer = setTimeout(() => this.loadOverlays(), 400);
  },

  // ---------- Karten- & PIN-Rendering ----------
  makeImg(src, key) {
    let img = this.tileCache.get(key);
    if (!img) {
      img = document.createElement("img");
      img.dataset.key = key;
      this.tileCache.set(key, img);
    }
    if (img.dataset.src !== src) {
      img.dataset.src = src;
      img.src = src;
    }
    return img;
  },

  renderPin() {
    const { mapEl, pinEl } = this.domRefs;
    if (!this.show.pin) {
      pinEl.style.display = "none";
      return;
    }
    const [x, y] = this.ll2px(this.config.pin.lon, this.config.pin.lat);
    const w = mapEl.clientWidth;
    const h = mapEl.clientHeight;
    const visible = x >= -120 && x <= w + 120 && y >= -120 && y <= h + 120;
    pinEl.style.display = visible ? "flex" : "none";
    if (visible) {
      pinEl.style.left = `${x}px`;
      pinEl.style.top = `${y}px`;
    }
  },

  render() {
    if (!this.domRefs) return;
    const { mapEl, baseLayer, radarLayer } = this.domRefs;
    const tileSize = this.config.tileSize;
    const w = mapEl.clientWidth;
    const h = mapEl.clientHeight;
    const cx = this.lon2x(this.view.lon, this.view.zoom);
    const cy = this.lat2y(this.view.lat, this.view.zoom);
    const left = cx - w / 2;
    const top = cy - h / 2;
    const x0 = Math.floor(left / tileSize);
    const x1 = Math.floor((left + w) / tileSize);
    const y0 = Math.floor(top / tileSize);
    const y1 = Math.floor((top + h) / tileSize);
    const maxTiles = Math.pow(2, this.view.zoom);

    const drawInto = (el, urlFn, layerKey) => {
      const wanted = new Set();
      for (let ty = y0; ty <= y1; ty++) {
        if (ty < 0 || ty >= maxTiles) continue;
        for (let tx = x0; tx <= x1; tx++) {
          const wx = ((tx % maxTiles) + maxTiles) % maxTiles;
          const src = urlFn(this.view.zoom, wx, ty);
          const key = `${layerKey}/${this.view.zoom}/${wx}/${ty}`;
          wanted.add(key);
          const img = this.makeImg(src, key);
          img.style.left = `${tx * tileSize - left}px`;
          img.style.top = `${ty * tileSize - top}px`;
          if (img.parentNode !== el) el.appendChild(img);
        }
      }
      for (const img of Array.from(el.children)) {
        if (!wanted.has(img.dataset.key)) el.removeChild(img);
      }
    };

    drawInto(baseLayer, (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`, "base");

    if (this.show.radar && this.frames.length) {
      radarLayer.style.display = "block";
      drawInto(
        radarLayer,
        (z, x, y) =>
          `${this.config.apiUrl}${this.frames[this.currentIdx].path}/${tileSize}/${z}/${x}/${y}/${this.colorScheme}/1_1.png`,
        "radar"
      );
    } else {
      radarLayer.style.display = "none";
    }

    this.renderPin();
    this.drawOverlay();
  },

  // ---------- Overlays ----------
  viewBbox(pad = 0.25) {
    const { mapEl } = this.domRefs;
    const w = mapEl.clientWidth;
    const h = mapEl.clientHeight;
    const west = this.x2lon(this.lon2x(this.view.lon, this.view.zoom) - w / 2 - w * pad, this.view.zoom);
    const east = this.x2lon(this.lon2x(this.view.lon, this.view.zoom) + w / 2 + w * pad, this.view.zoom);
    const south = this.y2lat(this.lat2y(this.view.lat, this.view.zoom) + h / 2 + h * pad, this.view.zoom);
    const north = this.y2lat(this.lat2y(this.view.lat, this.view.zoom) - h / 2 - h * pad, this.view.zoom);
    return `${west.toFixed(3)},${Math.max(-85, south).toFixed(3)},${east.toFixed(3)},${Math.min(85, north).toFixed(3)}`;
  },

  async loadOverlays() {
    if (!this.domRefs) return;
    const api = this.config.apiUrl;
    const bbox = this.viewBbox();
    const [aRes, cRes, lRes] = await Promise.allSettled([
      fetch(`${api}/v2/alerts?bbox=${bbox}&simplify=2000`).then((r) => (r.ok ? r.json() : null)),
      fetch(`${api}/v2/storm-cells?lat=${this.view.lat}&lon=${this.view.lon}&radius_km=600&format=geojson`).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(`${api}/v2/lightning?bbox=${bbox}&minutes=120&limit=3000`).then((r) => (r.ok ? r.json() : null))
    ]);

    this.alerts = aRes.status === "fulfilled" && aRes.value?.features ? aRes.value.features : [];
    this.stormCells = cRes.status === "fulfilled" && cRes.value?.features ? cRes.value.features : [];
    this.lightning = lRes.status === "fulfilled" && lRes.value?.features ? lRes.value.features : [];

    this.domRefs.overlayInfoEl.textContent = `${this.alerts.length} Warnungen · ${this.stormCells.length} Sturmzellen · ${this.lightning.length} Blitze`;
    this.drawOverlay();
  },

  drawOverlay() {
    if (!this.domRefs) return;
    const { mapEl, overlayCanvas } = this.domRefs;
    const dpr = window.devicePixelRatio || 1;
    const w = mapEl.clientWidth;
    const h = mapEl.clientHeight;
    if (!w || !h) return;

    if (overlayCanvas.width !== w * dpr || overlayCanvas.height !== h * dpr) {
      overlayCanvas.width = w * dpr;
      overlayCanvas.height = h * dpr;
      overlayCanvas.style.width = `${w}px`;
      overlayCanvas.style.height = `${h}px`;
    }

    const ctx = overlayCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const sevStyle = {
      extreme: { stroke: "#ef4444", fill: "rgba(239, 68, 68, 0.14)" },
      severe: { stroke: "#f97316", fill: "rgba(249, 115, 22, 0.12)" },
      moderate: { stroke: "#eab308", fill: "rgba(234, 179, 8, 0.09)" },
      minor: { stroke: "#3b82f6", fill: "rgba(59, 130, 246, 0.03)" },
      other: { stroke: "#a3a3a3", fill: "rgba(163, 163, 163, 0.05)" }
    };

    if (this.show.alerts) {
      for (const f of this.alerts) {
        if (!f.geometry) continue;
        const sev = (f.properties?.severity || "other").toLowerCase();
        const style = sevStyle[sev] || sevStyle.other;
        const polys =
          f.geometry.type === "Polygon"
            ? [f.geometry.coordinates]
            : f.geometry.type === "MultiPolygon"
              ? f.geometry.coordinates
              : [];

        for (const poly of polys) {
          let minX = Infinity,
            maxX = -Infinity,
            minY = Infinity,
            maxY = -Infinity;
          let valid = true;

          ctx.beginPath();
          for (const ring of poly) {
            if (!Array.isArray(ring) || ring.length < 3) continue;
            ring.forEach(([lon, lat], i) => {
              if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
                valid = false;
                return;
              }
              const [x, y] = this.ll2px(lon, lat);
              if (!Number.isFinite(x) || !Number.isFinite(y)) {
                valid = false;
                return;
              }
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
              i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            });
            ctx.closePath();
          }

          if (!valid) continue;
          if (maxX - minX > w * 2.5 && maxY - minY > h * 2.5) continue;

          ctx.fillStyle = style.fill;
          ctx.fill("evenodd");
          ctx.strokeStyle = style.stroke;
          ctx.lineWidth = sev === "minor" ? 1 : 1.75;
          ctx.stroke();
        }
      }
    }

    if (this.show.cells) {
      for (const f of this.stormCells) {
        const [lon, lat] = f.geometry?.coordinates || [];
        if (lon == null) continue;
        const [x, y] = this.ll2px(lon, lat);
        const p = f.properties || {};
        const inten = Math.min(1, Math.max(0.25, (p.max_dbz ?? 50) / 70));
        ctx.beginPath();
        ctx.arc(x, y, 8 + 6 * inten, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(249,115,22,${0.25 + 0.35 * inten})`;
        ctx.fill();
        ctx.strokeStyle = "#fb923c";
        ctx.lineWidth = 2;
        ctx.stroke();
        if (p.motion_dir_deg != null && p.motion_speed_kmh > 1) {
          const rad = (p.motion_dir_deg * Math.PI) / 180;
          const len = Math.min(60, p.motion_speed_kmh * 1.2);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.sin(rad) * len, y - Math.cos(rad) * len);
          ctx.strokeStyle = "#fdba74";
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
    }

    if (this.show.lightning) {
      for (const f of this.lightning) {
        const [lon, lat] = f.geometry?.coordinates || [];
        if (lon == null) continue;
        const [x, y] = this.ll2px(lon, lat);
        const energy = Math.min(1, Math.max(0.15, (f.properties?.energy ?? 0) / 500));
        ctx.beginPath();
        ctx.arc(x, y, 2.5 + 3 * energy, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(253,224,71,${0.35 + 0.6 * energy})`;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.55)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
  },

  // ---------- Radar-Frames ----------
  fmtTime(ts) {
    return (
      new Date(ts * 1000).toLocaleTimeString("de-DE", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Berlin"
      }) + " Uhr"
    );
  },

  async loadFrames() {
    if (!this.domRefs) return;
    const { statusEl, timeline } = this.domRefs;
    try {
      statusEl.textContent = "Aktualisiere …";
      const res = await fetch(`${this.config.apiUrl}/public/weather-maps.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const cutoff = Math.floor(Date.now() / 1000) - this.config.windowHours * 3600;
      const past = (data.radar?.past || []).filter((f) => f.time >= cutoff);
      if (!past.length) throw new Error("keine Frames");
      this.frames = past;
      timeline.max = this.frames.length - 1;
      if (this.playing) this.currentIdx = this.frames.length - 1;
      timeline.value = this.currentIdx;
      statusEl.textContent = `${this.frames.length} Frames · aktualisiert ${this.fmtTime(Date.now() / 1000)}`;
      this.preloadAll();
      this.render();
      this.updateTimeLabel();
    } catch (err) {
      statusEl.textContent = `Fehler: ${err.message} (nächster Versuch in 5 min)`;
    }
  },

  preloadAll() {
    const { mapEl } = this.domRefs;
    const tileSize = this.config.tileSize;
    const w = mapEl.clientWidth;
    const h = mapEl.clientHeight;
    const cx = this.lon2x(this.view.lon, this.view.zoom);
    const cy = this.lat2y(this.view.lat, this.view.zoom);
    const x0 = Math.floor((cx - w / 2) / tileSize);
    const x1 = Math.floor((cx + w / 2) / tileSize);
    const y0 = Math.floor((cy - h / 2) / tileSize);
    const y1 = Math.floor((cy + h / 2) / tileSize);
    const n = Math.pow(2, this.view.zoom);

    for (const f of this.frames) {
      for (let ty = Math.max(0, y0); ty <= y1; ty++) {
        if (ty >= n) break;
        for (let tx = Math.max(0, x0); tx <= x1; tx++) {
          const wx = ((tx % n) + n) % n;
          const img = new Image();
          img.src = `${this.config.apiUrl}${f.path}/${tileSize}/${this.view.zoom}/${wx}/${ty}/${this.colorScheme}/1_1.png`;
        }
      }
    }
  },

  updateTimeLabel() {
    if (!this.frames.length || !this.domRefs) return;
    const f = this.frames[this.currentIdx];
    const now = Date.now() / 1000;
    const diffMin = Math.round((f.time - now) / 60);
    const rel = diffMin >= 0 ? `+${diffMin} min (Vorhersage)` : `${diffMin} min`;
    this.domRefs.timestampEl.textContent = `${this.fmtTime(f.time)} · ${rel}`;
  },

  showFrame(i) {
    if (!this.frames.length || !this.domRefs) return;
    this.currentIdx = Math.max(0, Math.min(this.frames.length - 1, i));
    this.domRefs.timeline.value = this.currentIdx;
    this.render();
    this.updateTimeLabel();
  }
});