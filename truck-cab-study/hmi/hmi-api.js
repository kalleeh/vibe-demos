// TruckHMI: the screen-module registry and drawing helpers (DESIGN 14.2 to 14.4). A classic script: no imports, no network,
// no timers. Loaded after app/data/*.js and before icons.js and the screens; the host in the bundle (hmi-host.js) calls draw.
//
//   TruckHMI.register(module) -> boolean   validates a module (every rejection logs one console.error and returns false)
//   TruckHMI.SHOWS, TruckHMI.SHOW_PATHS    the closed list of things a variant must show and their canonical state paths
//   TruckHMI.OPTIONAL_SHOWS                extra ids a module may list in `shows`: brakeAir, coolant, assist (the ads.* paths), nav (the nav.* paths)
//   TruckHMI.modules                       Map id -> registered module; TruckHMI.rejected -> list of rejection messages
//   TruckHMI.fonts, TruckHMI.palette(night), TruckHMI.ui.{text, roundRect, dial, arc, bar, button, inRect}
//   TruckHMI.assist                        the moving-world drawing helpers of DESIGN 26.12 shared by the four screens (see its header below)
// Drawing helpers take pixel coordinates; sizes called `sizeMm` are converted with g.pxPerMm, which the host sets before every draw.
(function (root) {
  'use strict';

  var SHOWS = ['speed', 'rpm', 'gear', 'fuel', 'adblue', 'range', 'outsideTemp', 'clock', 'warnings', 'driverSupport', 'telltales', 'cruise'];
  var SHOW_PATHS = {
    speed: ['speedKmh'], rpm: ['rpm'], gear: ['derived.gearLabel'], fuel: ['fuel.pct'], adblue: ['adblue.pct'],
    range: ['derived.rangeKm'], outsideTemp: ['outsideTempC'], clock: ['derived.clockMin'], warnings: ['derived.warnings'],
    driverSupport: ['driverSupport'], telltales: ['lights', 'derived.blinkOn', 'derived.headLamp', 'parkingBrake', 'retarder'],
    cruise: ['cruise'],
  };
  var OPTIONAL_SHOWS = { brakeAir: ['brakeAir'], coolant: ['coolantC'], assist: ['ads'], nav: ['nav'] };
  // `assist` and `nav` name a subtree: a module covers them with any reads key at or below the path (it needs a threshold per leaf).
  var SUBTREE_SHOWS = { assist: true, nav: true };
  var FONTS = {
    sans: 'system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
    mono: 'ui-monospace, Menlo, monospace',
  };

  var modules = new Map();
  var rejected = [];

  function statePaths() {
    var data = root.TRUCK_DATA;
    return data && data.state && data.state.fields ? Object.keys(data.state.fields) : null;
  }

  function isPathOrPrefix(paths, key) {
    for (var i = 0; i < paths.length; i++) {
      if (paths[i] === key || paths[i].indexOf(key + '.') === 0) return true;
    }
    return false;
  }

  function covers(key, path) { return path === key || path.indexOf(key + '.') === 0; }

  function reject(id, reason) {
    var text = 'TruckHMI.register rejected "' + id + '": ' + reason;
    rejected.push(text);
    console.error(text);
    return false;
  }

  /** 14.3: every rejection is one console.error; a duplicate id replaces the earlier module with one console.warn. */
  function register(mod) {
    var id = mod && typeof mod.id === 'string' ? mod.id : String(mod && mod.id);
    if (!mod || typeof mod !== 'object') return reject(id, 'the module is not an object');
    if (mod.apiVersion !== 1) return reject(id, 'apiVersion ' + mod.apiVersion + ' is not supported (expected 1)');
    var match = /^(cluster|centre)-([12])$/.exec(id);
    if (!match) return reject(id, 'id must match ^(cluster|centre)-[12]$');
    if (mod.region !== match[1]) return reject(id, 'region "' + mod.region + '" does not match the id');
    if (mod.variant !== Number(match[2])) return reject(id, 'variant ' + mod.variant + ' does not match the id');
    if (typeof mod.draw !== 'function') return reject(id, 'draw is missing');
    if (mod.region === 'centre') {
      if (typeof mod.targets !== 'function') return reject(id, 'a centre module needs targets');
      if (typeof mod.hit !== 'function') return reject(id, 'a centre module needs hit');
      if (!Array.isArray(mod.pages) || !mod.pages.length) return reject(id, 'a centre module needs pages');
    }
    var shows = mod.shows;
    if (!Array.isArray(shows)) return reject(id, 'shows must be an array');
    for (var i = 0; i < shows.length; i++) {
      if (SHOWS.indexOf(shows[i]) < 0 && !Object.prototype.hasOwnProperty.call(OPTIONAL_SHOWS, shows[i])) return reject(id, 'unknown shows id "' + shows[i] + '"');
    }
    var reads = mod.reads;
    if (!reads || typeof reads !== 'object') return reject(id, 'reads must be an object');
    var keys = Object.keys(reads);
    var paths = statePaths();
    if (paths) {
      for (var k = 0; k < keys.length; k++) {
        if (!isPathOrPrefix(paths, keys[k])) return reject(id, 'reads key "' + keys[k] + '" is not a state path or prefix');
      }
    }
    for (var s = 0; s < shows.length; s++) {
      var canonical = SHOW_PATHS[shows[s]] || OPTIONAL_SHOWS[shows[s]];
      for (var c = 0; c < canonical.length; c++) {
        var ok = false;
        for (var j = 0; j < keys.length; j++) {
          if (covers(keys[j], canonical[c]) || (SUBTREE_SHOWS[shows[s]] && keys[j].indexOf(canonical[c] + '.') === 0)) { ok = true; break; }
        }
        if (!ok) return reject(id, 'shows "' + shows[s] + '" but reads does not cover ' + canonical[c]);
      }
    }
    if (modules.has(id)) console.warn('TruckHMI.register: module "' + id + '" replaces an earlier registration');
    modules.set(id, mod);
    return true;
  }

  // ---- palette -------------------------------------------------------------------------------------------------
  var DAY = {
    bg: '#0b0e12', panel: '#141a21', panel2: '#1c2531', line: '#2c3746', fg: '#f2f5f9', dim: '#8e9aaa',
    amber: '#ffb02e', red: '#ff4d3d', green: '#3ddc84', blue: '#4aa3ff', accent: '#35c7d9',
  };
  var NIGHT = {
    bg: '#06080b', panel: '#0e1218', panel2: '#151c25', line: '#222b37', fg: '#d3dae3', dim: '#6b7787',
    amber: '#e39a22', red: '#e5463a', green: '#33c071', blue: '#3f8fe0', accent: '#2eaebf',
  };
  function palette(night) { return night ? NIGHT : DAY; }

  // ---- drawing helpers -----------------------------------------------------------------------------------------
  function pxOf(g, mm) { return mm * (g.pxPerMm || 1); }

  /** Draws text and returns its width in px. Options: sizeMm, weight, align, baseline, color, font ('sans'|'mono'), maxW (px). */
  function text(g, str, x, y, o) {
    o = o || {};
    var size = pxOf(g, o.sizeMm || 4);
    var weight = o.weight || 500;
    var family = o.font === 'mono' ? FONTS.mono : FONTS.sans;
    g.font = weight + ' ' + size + 'px ' + family;
    str = String(str);
    if (o.maxW) {
      var w = g.measureText(str).width;
      if (w > o.maxW) { size = size * o.maxW / w; g.font = weight + ' ' + size + 'px ' + family; }
    }
    g.textAlign = o.align || 'left';
    g.textBaseline = o.baseline || 'middle';
    g.fillStyle = o.color || '#ffffff';
    g.fillText(str, x, y);
    return g.measureText(str).width;
  }

  function roundRectPath(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.arcTo(x + w, y, x + w, y + r, r);
    g.lineTo(x + w, y + h - r);
    g.arcTo(x + w, y + h, x + w - r, y + h, r);
    g.lineTo(x + r, y + h);
    g.arcTo(x, y + h, x, y + h - r, r);
    g.lineTo(x, y + r);
    g.arcTo(x, y, x + r, y, r);
    g.closePath();
  }

  /** Rounded rectangle; o = {fill, stroke, lineWidth}. */
  function roundRect(g, x, y, w, h, r, o) {
    o = o || {};
    roundRectPath(g, x, y, w, h, r);
    if (o.fill) { g.fillStyle = o.fill; g.fill(); }
    if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.lineWidth || 1; g.stroke(); }
  }

  var RAD = Math.PI / 180;
  // Angles in degrees, 0 at 12 o'clock, clockwise positive.
  function canvasAngle(deg) { return (deg - 90) * RAD; }

  /** Arc stroke from a0 to a1 degrees (0 = 12 o'clock, clockwise). o = {width, color, cap}. */
  function arc(g, cx, cy, r, a0, a1, o) {
    o = o || {};
    g.beginPath();
    g.arc(cx, cy, r, canvasAngle(a0), canvasAngle(a1), false);
    g.lineWidth = o.width || 2;
    g.lineCap = o.cap || 'butt';
    g.strokeStyle = o.color || '#ffffff';
    g.stroke();
  }

  /** Horizontal (or vertical) bar. frac 0..1. o = {color, bg, radius, vertical, border}. */
  function bar(g, x, y, w, h, frac, o) {
    o = o || {};
    frac = Math.max(0, Math.min(1, frac));
    var r = o.radius === undefined ? Math.min(w, h) / 2 : o.radius;
    roundRect(g, x, y, w, h, r, { fill: o.bg || '#1c2531', stroke: o.border, lineWidth: 1 });
    if (frac <= 0) return;
    g.save();
    roundRectPath(g, x, y, w, h, r);
    g.clip();
    g.fillStyle = o.color || '#3ddc84';
    if (o.vertical) g.fillRect(x, y + h * (1 - frac), w, h * frac);
    else g.fillRect(x, y, w * frac, h);
    g.restore();
  }

  /**
   * Dial face with ticks, labels and a needle. o = {min, max, value, startDeg (-135), endDeg (135), major, minor,
   * labels (function(v) -> string or null), labelSizeMm, color (needle), tick, face, zones: [{from, to, color}], night}.
   */
  function dial(g, cx, cy, r, o) {
    o = o || {};
    var p = palette(o.night);
    var start = o.startDeg === undefined ? -135 : o.startDeg;
    var end = o.endDeg === undefined ? 135 : o.endDeg;
    var min = o.min, max = o.max;
    var frac = function (v) { return (Math.max(min, Math.min(max, v)) - min) / (max - min); };
    var angleOf = function (v) { return start + (end - start) * frac(v); };
    if (o.face !== false) {
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fillStyle = p.panel;
      g.fill();
      g.lineWidth = Math.max(2, r * 0.03);
      g.strokeStyle = p.line;
      g.stroke();
    }
    var zones = o.zones || [];
    for (var z = 0; z < zones.length; z++) {
      arc(g, cx, cy, r * 0.9, angleOf(zones[z].from), angleOf(zones[z].to), { width: r * 0.045, color: zones[z].color });
    }
    var tickColor = o.tick || p.fg;
    var step = o.minor || o.major;
    var n = Math.round((max - min) / step);
    for (var i = 0; i <= n; i++) {
      var v = min + i * step;
      var isMajor = o.major && Math.abs(v / o.major - Math.round(v / o.major)) < 1e-6;
      var a = canvasAngle(angleOf(v));
      var r0 = r * (isMajor ? 0.76 : 0.82);
      var r1 = r * 0.88;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      g.lineWidth = isMajor ? Math.max(2, r * 0.028) : Math.max(1, r * 0.014);
      g.strokeStyle = isMajor ? tickColor : p.dim;
      g.stroke();
      if (isMajor && o.labels) {
        var label = o.labels(v);
        if (label !== null && label !== undefined) {
          text(g, label, cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6, { sizeMm: o.labelSizeMm || 4.5, weight: 600, align: 'center', color: p.fg });
        }
      }
    }
    // needle
    var na = canvasAngle(angleOf(o.value === undefined ? min : o.value));
    var len = r * 0.84;
    var half = r * 0.035;
    var nx = Math.cos(na), ny = Math.sin(na);
    g.beginPath();
    g.moveTo(cx + nx * len, cy + ny * len);
    g.lineTo(cx - ny * half - nx * r * 0.12, cy + nx * half - ny * r * 0.12);
    g.lineTo(cx + ny * half - nx * r * 0.12, cy - nx * half - ny * r * 0.12);
    g.closePath();
    g.fillStyle = o.color || p.amber;
    g.fill();
    g.beginPath();
    g.arc(cx, cy, r * 0.075, 0, Math.PI * 2);
    g.fillStyle = p.panel2;
    g.fill();
    g.lineWidth = Math.max(1, r * 0.012);
    g.strokeStyle = p.line;
    g.stroke();
  }

  function inRect(x, y, rect) {
    return x >= rect[0] && y >= rect[1] && x < rect[0] + rect[2] && y < rect[1] + rect[3];
  }

  /** Touch button with a centred label (and optional icon id). o = {active, sizeMm, night, icon, radius, danger}. */
  function button(g, rect, label, o) {
    o = o || {};
    var p = palette(o.night);
    var r = o.radius === undefined ? Math.min(rect[2], rect[3]) * 0.18 : o.radius;
    roundRect(g, rect[0], rect[1], rect[2], rect[3], r, { fill: o.active ? (o.activeFill || p.accent) : p.panel2, stroke: o.active ? p.accent : p.line, lineWidth: Math.max(1, pxOf(g, 0.3)) });
    var fg = o.active ? '#04141a' : p.fg;
    var cx = rect[0] + rect[2] / 2;
    var cy = rect[1] + rect[3] / 2;
    var icons = root.TruckHMI && root.TruckHMI.icons;
    if (o.icon && icons) {
      var isz = Math.min(rect[2], rect[3]) * 0.46;
      icons.draw(g, o.icon, cx, label ? cy - rect[3] * 0.14 : cy, isz / (g.pxPerMm || 1), { color: fg });
      if (label) text(g, label, cx, rect[1] + rect[3] * 0.78, { sizeMm: o.sizeMm || 3.4, weight: 600, align: 'center', color: fg, maxW: rect[2] * 0.9 });
    } else if (label) {
      text(g, label, cx, cy, { sizeMm: o.sizeMm || 4, weight: 600, align: 'center', color: fg, maxW: rect[2] * 0.9 });
    }
  }


  // ---- assist helpers (DESIGN 26.12) ---------------------------------------------------------------------------------
  // TruckHMI.assist: shared by the four screens, so the moving-world drawings look the same in both software variants.
  //   isMotorway(s)            world.kind is 'motorway'. Every drawing of 26.12 except the start-up sequence and the engine
  //                            telltale is gated by it: in the yard the screens draw only what they drew before the moving world.
  //   startup(s), telltalesLit(s), sweep(s)   the instrument start-up sequence (S18) from derived.ignitionAgeS: true below 2.5 s,
  //                            every telltale lit below 2.0 s, the sweep fraction 0..1..0 of the gauges
  //   q(v, step)               quantise to the redraw threshold, so a drawing never depends on a change below its threshold
  //   lead(s), egoPos(s), gapText(s), wipersLabel(s), overLimit(s), banner(s), cardIcon(id)   readouts of the ads/nav state
  //   ribbon(g, p, s, x, y, w, h, top)    (top = where the road starts, as a fraction of h, default 0.1)  lane lines, lead vehicle, blind-spot bars and the ego vehicle of a motorway in a box
  //   chip(g, p, x, y, h, label, color, align) -> width     a pill with a coloured outline
  //   limitDisc(g, p, cx, cy, r, limit)    a white disc with a red ring and the number
//   startScreen(g, p, w, h, s), navText(s), alongRoute(route, t)   the centre start screen, the guidance line, a point and heading on the route
  var LANE_W_M = 3.75;
  var STARTUP_S = 2.5;
  var TELLTALES_S = 2.0;
  var LEAD_FULL_M = 120;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function quant(v, step) { return Math.round(v / step) * step; }
  function isMotorway(s) { return Boolean(s.world && s.world.kind === 'motorway'); }
  function ageOf(s) { var a = s.derived && s.derived.ignitionAgeS; return typeof a === 'number' ? a : 3; }
  function startup(s) { return ageOf(s) < STARTUP_S; }
  function telltalesLit(s) { return ageOf(s) < TELLTALES_S; }
  /** 0 to 1 and back over the start-up sequence, eased. */
  function sweep(s) {
    var half = STARTUP_S / 2;
    var a = ageOf(s);
    var f = clamp(a < half ? a / half : (STARTUP_S - a) / half, 0, 1);
    return f * f * (3 - 2 * f);
  }

  function lead(s) {
    var l = s.ads && s.ads.lead;
    if (!l || !l.present) return null;
    return { dist: quant(l.distanceM, 1), speed: quant(l.speedKmh, 0.5), ttc: quant(l.ttcS, 0.25) };
  }

  /** Lateral position of the ego in lane units, left positive, lane 2 (the middle one) at 0; the clamped readout is extended while a lane change runs. */
  function egoPos(s) {
    var ads = s.ads;
    var lane = clamp(Math.round(ads.egoLane) || 1, 1, 3);
    var off = quant(ads.lane.offsetM, 0.05);
    if (ads.laneChange !== 'none' && Math.abs(off) >= 2.99) off = (off < 0 ? -1 : 1) * 3.5;
    return (lane - 2) + off / LANE_W_M;
  }

  function gapText(s) {
    var acc = s.cruise.mode === 'acc';
    if (!acc) return 'Cruise off';
    var l = lead(s);
    return 'Gap ' + s.cruise.gap + (l ? ' \u00b7 ' + Math.round(l.dist) + ' m' : '');
  }

  function wipersLabel(s) {
    if (s.derived && s.derived.wipersAuto) return 'Wipers auto';
    var m = s.wipers && s.wipers.mode;
    return m === 'low' ? 'Wipers low' : m === 'high' ? 'Wipers high' : m === 'int' ? 'Wipers interval' : null;
  }

  function overLimit(s) {
    var lim = s.ads ? s.ads.speedLimitKmh : 0;
    return isMotorway(s) && lim > 0 && s.speedKmh > lim + 3;
  }

  /** The centre banner of 26.12: forward-collision warning and emergency braking, motorway only. */
  function banner(s) {
    if (!isMotorway(s)) return null;
    var a = s.driverSupport.aeb;
    if (a === 'warning') return 'Collision warning';
    if (a === 'braking') return 'Emergency braking';
    return null;
  }

  /** Icon of a contextual card. The first five rules are the ones the clusters had before the moving world. */
  function cardIcon(id) {
    if (id.indexOf('adblue') === 0) return 'adblue';
    if (id.indexOf('fuel') === 0) return 'fuel';
    if (id === 'door-open') return 'door_open';
    if (id === 'brake-air') return 'brake_fault';
    if (id.indexOf('brake') === 0 || id.indexOf('aeb') === 0) return 'aeb';
    if (id.indexOf('bsd') === 0) return 'blind_spot';
    if (id.indexOf('lane') === 0) return 'lka';
    if (id === 'power-reduced') return 'engine';
    return 'hazard';
  }

  /** The centre display's start screen of the start-up sequence: a plain ring that closes over the 2.5 s, no maker mark. */
  function startScreen(g, p, w, h, s) {
    g.fillStyle = p.bg;
    g.fillRect(0, 0, w, h);
    var r = Math.min(w, h) * 0.13;
    var frac = clamp(ageOf(s) / STARTUP_S, 0, 1);
    arc(g, w / 2, h / 2, r, 0, 360, { width: r * 0.14, color: p.panel2 });
    if (frac > 0.005) arc(g, w / 2, h / 2, r, 0, 360 * frac, { width: r * 0.14, color: p.accent, cap: 'round' });
    g.beginPath();
    g.arc(w / 2, h / 2, r * 0.16, 0, Math.PI * 2);
    g.fillStyle = p.accent;
    g.fill();
  }

  /** The nav guidance line of a motorway: "<label> · N.N km" (the label may be empty). */
  function navText(s) {
    var km = quant(s.nav.nextKm, 0.1);
    var label = s.nav.nextLabel;
    if (!label && km <= 0) return 'No route set';   // 26.23 (review N8): a scenario without a route does not count "0.0 km"
    return (label ? label + ' \u00b7 ' : '') + km.toFixed(1) + ' km';
  }

  /** Position and heading on a polyline of [x, y] points (fractions) at fraction t of its length: {x, y, dx, dy}. */
  function alongRoute(route, t) {
    var total = 0, i;
    var lens = [];
    for (i = 1; i < route.length; i++) { lens.push(Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1])); total += lens[i - 1]; }
    var want = clamp(t, 0, 1) * total;
    for (i = 0; i < lens.length; i++) {
      if (want <= lens[i] || i === lens.length - 1) {
        var f = lens[i] > 0 ? clamp(want / lens[i], 0, 1) : 0;
        var a = route[i], b = route[i + 1];
        return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, dx: b[0] - a[0], dy: b[1] - a[1] };
      }
      want -= lens[i];
    }
    return { x: route[0][0], y: route[0][1], dx: 0, dy: -1 };
  }

  function chip(g, p, x, y, h, label, color, align) {
    var px = h * 0.56;
    g.font = '600 ' + px + 'px ' + FONTS.sans;
    var w = g.measureText(label).width + h * 0.9;
    var left = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    roundRect(g, left, y - h / 2, w, h, h / 2, { fill: p.panel2, stroke: color, lineWidth: Math.max(1, h * 0.07) });
    text(g, label, left + w / 2, y, { sizeMm: px / (g.pxPerMm || 1), weight: 600, align: 'center', color: color });
    return w;
  }

  function limitDisc(g, p, cx, cy, r, limit) {
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fillStyle = '#f4f6f8';
    g.fill();
    g.beginPath();
    g.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
    g.lineWidth = r * 0.24;
    g.strokeStyle = p.red;
    g.stroke();
    var digits = String(limit).length;
    text(g, String(limit), cx, cy + r * 0.03, { sizeMm: r * (digits >= 3 ? 0.62 : 0.8) / (g.pxPerMm || 1), weight: 800, align: 'center', color: '#10141a' });
  }

  /**
   * The motorway ribbon: three lanes in perspective, the lane lines of the ego lane in the lane-keeping colour, the corrected side amber
   * and thick during an intervention, the lead vehicle at t = clamp(distance / 120, 0, 1) of the ribbon (outlined green while ACC holds
   * the gap, red during the forward-collision warning), blind-spot bars, the ego vehicle at its lateral position.
   */
  function ribbon(g, p, s, x, y, w, h, top) {
    var ads = s.ads;
    var ds = s.driverSupport;
    var lane = clamp(Math.round(ads.egoLane) || 1, 1, 3);
    var lc = lane - 2;
    var vx = x + w / 2, vy = y + h * (top === undefined ? 0.1 : top), bot = y + h * 0.985;
    var lw0 = w * 0.026, lw1 = w * 0.25;
    function laneW(t) { return lw0 + (lw1 - lw0) * t; }
    function px(t, L) { return vx - L * laneW(t); }
    function py(t) { return vy + (bot - vy) * t; }
    function seg(L0, t0, L1, t1, width, color) {
      g.beginPath();
      g.moveTo(px(t0, L0), py(t0));
      g.lineTo(px(t1, L1), py(t1));
      g.lineWidth = width;
      g.strokeStyle = color;
      g.stroke();
    }
    var lka = ds.lka;
    var laneColor = lka === 'active' ? p.green : lka === 'standby' ? p.dim : p.line;
    var base = Math.max(2, w * 0.016);
    var steering = ads.lane.state === 'steering';
    var warning = ads.lane.state === 'warning';
    var side = ads.lane.side;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    // road and the ego lane
    g.beginPath();
    g.moveTo(px(0, 1.5), py(0)); g.lineTo(px(0, -1.5), py(0)); g.lineTo(px(1, -1.5), py(1)); g.lineTo(px(1, 1.5), py(1)); g.closePath();
    g.fillStyle = p.bg;
    g.fill();
    g.beginPath();
    g.moveTo(px(0, lc + 0.5), py(0)); g.lineTo(px(0, lc - 0.5), py(0)); g.lineTo(px(1, lc - 0.5), py(1)); g.lineTo(px(1, lc + 0.5), py(1)); g.closePath();
    g.fillStyle = p.panel2;
    g.fill();
    // the four lines: solid at the road edges, dashed between lanes
    g.lineCap = 'round';
    var lines = [-1.5, -0.5, 0.5, 1.5];
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i];
      var mine = Math.abs(L - lc) === 0.5;
      var color = mine ? laneColor : p.line;
      var width = mine ? base * 1.15 : base * 0.8;
      var corrected = (steering || warning) && ((side === 'left' && L === lc + 0.5) || (side === 'right' && L === lc - 0.5));
      if (corrected) { color = p.amber; width = steering ? base * 2.4 : base * 1.5; }
      if (Math.abs(L) === 1.5 || corrected) seg(L, 0, L, 1, width, color);
      else for (var d = 0; d < 6; d++) { var t0 = 0.1 + d * 0.16; seg(L, t0, L, t0 + 0.08, width, color); }
    }
    // blind-spot bars on the neighbouring lane edge
    if (ds.bsd.left) seg(lc + 0.62, 0.45, lc + 0.62, 0.98, base * 2.4, p.amber);
    if (ds.bsd.right) seg(lc - 0.62, 0.45, lc - 0.62, 0.98, base * 2.4, p.amber);
    // lead vehicle
    var l = lead(s);
    if (l) {
      var f = clamp(l.dist / LEAD_FULL_M, 0, 1);
      var tl = 0.86 - 0.74 * f;
      var lw = laneW(tl) * 0.62;
      var lx = px(tl, lc), ly = py(tl);
      var warn = ds.aeb === 'warning' || ds.aeb === 'braking';
      var acc = s.cruise.mode === 'acc';
      roundRect(g, lx - lw / 2, ly - lw * 0.42, lw, lw * 0.5, lw * 0.1, { fill: warn ? p.red : p.fg, stroke: !warn && acc ? p.green : null, lineWidth: Math.max(2, lw * 0.1) });
      roundRect(g, lx - lw * 0.38, ly - lw * 0.62, lw * 0.76, lw * 0.26, lw * 0.08, { fill: warn ? p.red : p.dim });
    }
    // ego vehicle
    var te = 0.86;
    var ew = laneW(te) * 0.62;
    var ex = px(te, egoPos(s)), ey = py(te);
    roundRect(g, ex - ew / 2, ey - ew * 0.5, ew, ew * 0.9, ew * 0.14, { fill: p.accent });
    roundRect(g, ex - ew * 0.34, ey - ew * 0.72, ew * 0.68, ew * 0.3, ew * 0.1, { fill: p.panel2 });
    g.restore();
  }

  root.TruckHMI = {
    apiVersion: 1,
    SHOWS: SHOWS,
    SHOW_PATHS: SHOW_PATHS,
    OPTIONAL_SHOWS: OPTIONAL_SHOWS,
    fonts: FONTS,
    modules: modules,
    rejected: rejected,
    register: register,
    palette: palette,
    ui: { text: text, roundRect: roundRect, dial: dial, arc: arc, bar: bar, button: button, inRect: inRect },
    assist: {
      isMotorway: isMotorway, startup: startup, telltalesLit: telltalesLit, sweep: sweep, q: quant, lead: lead, egoPos: egoPos, gapText: gapText,
      wipersLabel: wipersLabel, overLimit: overLimit, banner: banner, cardIcon: cardIcon, ribbon: ribbon, chip: chip, limitDisc: limitDisc,
      startScreen: startScreen, navText: navText, alongRoute: alongRoute,
      STARTUP_S: STARTUP_S, TELLTALES_S: TELLTALES_S,
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
