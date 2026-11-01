// Centre display, software variant 2 "Split" (DESIGN 14.2): a launcher rail and the current app on top, a persistent climate
// bar below, larger touch targets (at least 15 mm). Our own neutral visual language, no map data.
// Edit this file and press Cmd-R to see the change; no build step.
(function () {
  'use strict';
  var ui = TruckHMI.ui;
  var A = TruckHMI.assist;

  var PAGES = ['home', 'nav', 'media', 'climate', 'vehicle', 'phone'];
  var TITLES = { home: 'Home', nav: 'Navigation', media: 'Media', climate: 'Climate', vehicle: 'Vehicle', phone: 'Phone' };
  var RAIL = [['nav', 'Navigation'], ['media', 'Media'], ['climate', 'Climate'], ['vehicle', 'Vehicle'], ['phone', 'Phone']];

  var MOD = {
    apiVersion: 1,
    id: 'centre-2',
    region: 'centre',
    variant: 2,
    title: 'Split',
    pages: PAGES,
    shows: ['outsideTemp', 'clock', 'speed', 'range', 'fuel', 'adblue', 'nav'],
    reads: {
      outsideTempC: 0.5, 'derived.clockMin': null, speedKmh: 1, 'derived.rangeKm': 1, 'fuel.pct': 1, 'adblue.pct': 1,
      hmi: null, climate: null, 'media.volume': null, lights: null, chassis: null, parkingBrake: null, coolantC: 1,
      'world.kind': null, 'nav.nextKm': 0.1, 'nav.nextLabel': null, 'driverSupport.aeb': null, 'derived.ignitionAgeS': 0.05,
    },
    init: function () { return { roads: makeRoads(7771) }; },
    draw: draw,
    targets: function (s, env) {
      return itemsFor(s.hmi.centrePage, s, env).filter(function (it) { return it.controlId; }).map(function (it) {
        return { controlId: it.controlId, op: it.op, rect: it.rect, label: it.label };
      });
    },
    hit: function (x, y, s, env) {
      var items = itemsFor(s.hmi.centrePage, s, env);
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it.action && !it.controlId) continue;
        if (ui.inRect(x, y, it.rect)) {
          if (it.controlId) return { type: 'control', id: it.controlId, op: it.op, value: it.value };
          return it.action;
        }
      }
      return null;
    },
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(min) { return pad(Math.floor(min / 60)) + ':' + pad(min % 60); }
  function fmt(n, d) { return Number(n).toFixed(d === undefined ? 0 : d); }

  function ctl(env, id, op, fallback) {
    var it = {};
    if (!env.physical.has(id)) { it.controlId = id; it.op = op; } else it.action = fallback;
    return it;
  }

  function geometry(env) {
    var k = env.pxPerMm;
    var m = Math.round(2.4 * k);
    var bar = Math.max(env.h * 0.075, 6.5 * k);
    var climH = env.h * 0.21;
    var railW = env.w * 0.17;
    return { k: k, m: m, bar: bar, climH: climH, railW: railW, mainX: railW + 2 * m, mainY: bar + m, mainW: env.w - railW - 3 * m, mainH: env.h - bar - climH - 3 * m, climY: env.h - climH - m };
  }

  function itemsFor(page, s, env) {
    var G = geometry(env);
    var m = G.m;
    var items = [];
    function add(rect, label, base) { var it = base || {}; it.rect = rect; it.label = label; items.push(it); return it; }

    add([m, Math.round(G.bar * 0.1), Math.round(G.bar * 2.3), Math.round(G.bar * 0.8)], 'Home', { action: { type: 'page', value: 'home' }, kind: 'home' });
    var rh = (G.mainH - 4 * m * 0.5) / 5;
    RAIL.forEach(function (r, i) {
      add([m, G.mainY + i * (rh + m * 0.5), G.railW, rh], r[1], { action: { type: 'page', value: r[0] }, kind: 'rail', page: r[0] });
    });

    var x = G.mainX, y = G.mainY, w = G.mainW, h = G.mainH;
    if (page === 'home') {
      var cw = (w - 2 * m) / 3;
      [['nav', 'Navigation'], ['media', 'Media'], ['vehicle', 'Vehicle']].forEach(function (c, i) {
        add([x + i * (cw + m), y, cw, h], c[1], { action: { type: 'page', value: c[0] }, kind: 'card', page: c[0] });
      });
    } else if (page === 'nav') {
      add([x, y, w, h], 'Map', { kind: 'map' });
    } else if (page === 'media') {
      add([x, y, w * 0.6, h], 'Now playing', { kind: 'player' });
      var vw = w * 0.4 - m;
      var vx = x + w * 0.6 + m;
      var bw = Math.min(vw * 0.36, h * 0.3);
      add([vx, y, vw, h * 0.4], 'Volume', { kind: 'volume' });
      add([vx, y + h * 0.5, bw, bw], 'Volume down', ctl(env, 'volume', 'prev', { type: 'step', path: 'media.volume', delta: -1 })).kind = 'minus';
      add([vx + vw - bw, y + h * 0.5, bw, bw], 'Volume up', ctl(env, 'volume', 'next', { type: 'step', path: 'media.volume', delta: 1 })).kind = 'plus';
    } else if (page === 'climate') {
      var half = (w - m) / 2;
      add([x, y, half, h * 0.5 - m / 2], 'Driver', { kind: 'readout', path: 'climate.tempL' });
      add([x + half + m, y, half, h * 0.5 - m / 2], 'Passenger', { kind: 'readout', path: 'climate.tempR' });
      var tw = (w - m) / 2;
      [['recirc', 'Recirculation', 'climate.recirc'], ['climate_auto', 'Auto', 'climate.auto']].forEach(function (b, i) {
        var it = ctl(env, b[0], 'activate', { type: 'toggle', path: b[2] });
        it.kind = 'toggle'; it.path = b[2]; it.icon = b[0] === 'climate_auto' ? 'auto' : b[0];
        add([x + i * (tw + m), y + h * 0.5 + m / 2, tw, h * 0.5 - m / 2], b[1], it);
      });
    } else if (page === 'vehicle') {
      var cols = 4;
      var tw2 = (w - (cols - 1) * m) / cols, th2 = (h - m) / 2;
      [
        ['fog_front', 'Front fog', 'lights.fogFront'], ['fog_rear', 'Rear fog', 'lights.fogRear'], ['work_light', 'Work light', 'lights.workLight'], ['beacon', 'Beacon', 'lights.beacon'],
        ['diff_lock', 'Diff lock', 'chassis.diffLock'], ['esc_off', 'ESC off', 'chassis.escOff'], ['ride_height', 'Ride height', 'chassis.rideHeight'],
      ].forEach(function (t, i) {
        var it = ctl(env, t[0], 'activate', null);
        it.kind = 'toggle'; it.path = t[2]; it.icon = t[0];
        if (!it.controlId) delete it.action;
        add([x + (i % cols) * (tw2 + m), y + Math.floor(i / cols) * (th2 + m), tw2, th2], t[1], it);
      });
      add([x + 3 * (tw2 + m), y + th2 + m, tw2, th2], 'Status', { kind: 'status' });
    } else if (page === 'phone') {
      add([x, y, w, h], 'Phone', { kind: 'phone' });
    }

    // persistent climate bar: driver temperature, fan, A/C, defrost, passenger temperature
    var cy = G.climY, ch = G.climH;
    var gap = m * 0.6;
    var unit = (env.w - 2 * m - 10 * gap) / 11;
    var cx = m;
    function slot(span) { var r = [cx, cy + ch * 0.06, unit * span, ch * 0.88]; cx += unit * span + gap; return r; }
    add(slot(1), 'Driver temperature less', { action: { type: 'step', path: 'climate.tempL', delta: -0.5 } }).kind = 'minus';
    add(slot(1), 'Driver temperature', { kind: 'cbar-temp', path: 'climate.tempL' });
    add(slot(1), 'Driver temperature more', { action: { type: 'step', path: 'climate.tempL', delta: 0.5 } }).kind = 'plus';
    add(slot(1), 'Fan less', ctl(env, 'fan', 'prev', { type: 'step', path: 'climate.fan', delta: -1 })).kind = 'minus';
    add(slot(1), 'Fan', { kind: 'cbar-fan' });
    add(slot(1), 'Fan more', ctl(env, 'fan', 'next', { type: 'step', path: 'climate.fan', delta: 1 })).kind = 'plus';
    var ac = ctl(env, 'ac', 'activate', { type: 'toggle', path: 'climate.ac' });
    ac.kind = 'toggle'; ac.path = 'climate.ac'; ac.icon = 'ac'; ac.compact = true;
    add(slot(1), 'A/C', ac);
    var df = ctl(env, 'defrost', 'activate', { type: 'toggle', path: 'climate.defrost' });
    df.kind = 'toggle'; df.path = 'climate.defrost'; df.icon = 'defrost'; df.compact = true;
    add(slot(1), 'Defrost', df);
    add(slot(1), 'Passenger temperature less', { action: { type: 'step', path: 'climate.tempR', delta: -0.5 } }).kind = 'minus';
    add(slot(1), 'Passenger temperature', { kind: 'cbar-temp', path: 'climate.tempR' });
    add(slot(1), 'Passenger temperature more', { action: { type: 'step', path: 'climate.tempR', delta: 0.5 } }).kind = 'plus';
    return items;
  }

  function makeRoads(seed) {
    var a = seed;
    function rnd() { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }
    var roads = [];
    var i, j, pts;
    for (i = 0; i < 6; i++) {
      pts = [];
      for (j = 0; j <= 5; j++) pts.push([j / 5, (i + 0.5) / 6 + (rnd() - 0.5) * 0.09]);
      roads.push({ pts: pts, w: i % 2 === 0 ? 1 : 0.6 });
    }
    for (i = 0; i < 8; i++) {
      pts = [];
      for (j = 0; j <= 5; j++) pts.push([(i + 0.5) / 8 + (rnd() - 0.5) * 0.07, j / 5]);
      roads.push({ pts: pts, w: i % 3 === 0 ? 1 : 0.6 });
    }
    roads.push({ pts: [[0.05, 0.95], [0.4, 0.6], [0.75, 0.45], [1, 0.05]], w: 1.4 });
    return roads;
  }

  function draw(g, s, env) {
    var p = TruckHMI.palette(env.night);
    var W = env.w, H = env.h;
    var G = geometry(env);
    var k = G.k;
    var page = s.hmi.centrePage;
    var moving = A.isMotorway(s);
    function txt(str, x, y, px, o) { o = o || {}; o.sizeMm = px / k; return ui.text(g, str, x, y, o); }
    g.fillStyle = p.bg;
    g.fillRect(0, 0, W, H);
    if (A.startup(s)) { A.startScreen(g, p, W, H, s); return; } // the start-up sequence of S18: a plain mark for 2.5 s, then the page

    // status bar
    g.fillStyle = p.panel;
    g.fillRect(0, 0, W, G.bar);
    txt(TITLES[page], W * 0.5, G.bar * 0.5, G.bar * 0.5, { weight: 700, align: 'center', color: p.fg });
    txt(clock(s.derived.clockMin), W - G.m, G.bar * 0.5, G.bar * 0.52, { weight: 700, align: 'right', color: p.fg });
    txt(fmt(s.outsideTempC, 1) + ' \u00b0C', W - G.m - G.bar * 3.4, G.bar * 0.5, G.bar * 0.44, { align: 'right', color: p.dim });
    var alertBanner = A.banner(s);
    if (alertBanner) {
      g.fillStyle = p.red;
      g.fillRect(0, 0, W, G.bar);
      txt(alertBanner, W * 0.5, G.bar * 0.5, G.bar * 0.52, { weight: 700, align: 'center', color: '#1b0b00' });
    }

    itemsFor(page, s, env).forEach(drawItem);

    function valueAt(path) { var v = s; path.split('.').forEach(function (part) { v = v[part]; }); return v; }

    function drawItem(it) {
      var r = it.rect;
      var x = r[0], y = r[1], w = r[2], h = r[3];
      var cx = x + w / 2, cy = y + h / 2;
      switch (it.kind) {
        case 'home':
          ui.roundRect(g, x, y, w, h, h * 0.25, { fill: page === 'home' ? p.accent : p.panel2, stroke: p.line, lineWidth: 1 });
          txt('Home', cx, cy, h * 0.46, { weight: 700, align: 'center', color: page === 'home' ? '#04141a' : p.fg });
          break;
        case 'rail': {
          var on = it.page === page;
          ui.roundRect(g, x, y, w, h, h * 0.14, { fill: on ? p.accent : p.panel, stroke: on ? p.accent : p.line, lineWidth: Math.max(1, k * 0.3) });
          glyph(it.page, x + h * 0.5, cy, h * 0.3, on ? '#04141a' : p.accent);
          txt(it.label, x + h * 0.95, cy, h * 0.24, { weight: 600, color: on ? '#04141a' : p.fg, maxW: w - h * 1.0 });
          break;
        }
        case 'card':
          ui.roundRect(g, x, y, w, h, h * 0.04, { fill: p.panel, stroke: p.line, lineWidth: Math.max(1, k * 0.3) });
          glyph(it.page, cx, y + h * 0.28, Math.min(w, h) * 0.2, p.accent);
          txt(it.label, cx, y + h * 0.55, h * 0.07, { weight: 700, align: 'center', color: p.fg });
          cardLine(it, x, y, w, h);
          break;
        case 'map': drawMap(x, y, w, h); break;
        case 'player':
          ui.roundRect(g, x, y, w, h, h * 0.04, { fill: p.panel, stroke: p.line, lineWidth: 1 });
          glyph('media', x + w * 0.5, y + h * 0.3, h * 0.14, p.accent);
          txt('Open Road', cx, y + h * 0.6, h * 0.085, { weight: 700, align: 'center', color: p.fg });
          txt('Radio FM 98.4', cx, y + h * 0.72, h * 0.06, { align: 'center', color: p.dim });
          ui.bar(g, x + w * 0.08, y + h * 0.86, w * 0.84, h * 0.03, 0.38, { color: p.accent, bg: p.panel2 });
          break;
        case 'volume':
          ui.roundRect(g, x, y, w, h, h * 0.08, { fill: p.panel, stroke: p.line, lineWidth: 1 });
          txt('Volume', x + w * 0.08, y + h * 0.28, h * 0.2, { color: p.dim });
          txt(String(s.media.volume), x + w * 0.92, y + h * 0.28, h * 0.3, { weight: 700, align: 'right', color: p.fg });
          ui.bar(g, x + w * 0.08, y + h * 0.64, w * 0.84, h * 0.14, s.media.volume / 30, { color: p.accent, bg: p.panel2 });
          break;
        case 'minus': case 'plus': {
          var u = Math.min(w, h);
          ui.roundRect(g, x, y, w, h, u * 0.18, { fill: p.panel2, stroke: it.controlId ? p.accent : p.line, lineWidth: Math.max(1, k * 0.35) });
          g.strokeStyle = p.fg; g.lineWidth = Math.max(3, u * 0.09); g.lineCap = 'round';
          g.beginPath(); g.moveTo(cx - u * 0.22, cy); g.lineTo(cx + u * 0.22, cy); g.stroke();
          if (it.kind === 'plus') { g.beginPath(); g.moveTo(cx, cy - u * 0.22); g.lineTo(cx, cy + u * 0.22); g.stroke(); }
          break;
        }
        case 'readout': {
          ui.roundRect(g, x, y, w, h, h * 0.06, { fill: p.panel, stroke: p.line, lineWidth: 1 });
          txt(it.label, cx, y + h * 0.2, h * 0.12, { align: 'center', color: p.dim });
          txt(fmt(valueAt(it.path), 1) + '\u00b0', cx, y + h * 0.58, h * 0.34, { weight: 700, align: 'center', color: p.fg });
          break;
        }
        case 'cbar-temp':
          ui.roundRect(g, x, y, w, h, h * 0.12, { fill: p.panel, stroke: p.line, lineWidth: 1 });
          txt(fmt(valueAt(it.path), 1) + '\u00b0', cx, cy, h * 0.3, { weight: 700, align: 'center', color: p.fg, maxW: w * 0.9 });
          break;
        case 'cbar-fan':
          ui.roundRect(g, x, y, w, h, h * 0.12, { fill: p.panel, stroke: p.line, lineWidth: 1 });
          for (var i = 0; i < 7; i++) ui.roundRect(g, x + w * (0.12 + i * 0.11), y + h * (0.8 - 0.07 * (i + 1)), w * 0.07, h * 0.07 * (i + 1), w * 0.01, { fill: i < s.climate.fan ? p.accent : p.panel2 });
          break;
        case 'toggle': {
          var onT = it.path === 'chassis.rideHeight' ? s.chassis.rideHeight !== 'normal' : Boolean(valueAt(it.path));
          ui.roundRect(g, x, y, w, h, Math.min(w, h) * 0.12, { fill: onT ? p.accent : p.panel, stroke: it.controlId ? p.accent : p.line, lineWidth: Math.max(1, k * 0.35) });
          var fg = onT ? '#04141a' : p.fg;
          if (it.compact) {
            TruckHMI.icons.draw(g, it.icon, cx, cy, Math.min(w, h) * 0.5 / k, { color: fg });
          } else {
            TruckHMI.icons.draw(g, it.icon, cx, y + h * 0.4, Math.min(w, h) * 0.38 / k, { color: fg });
            txt(it.path === 'chassis.rideHeight' ? it.label + ': ' + s.chassis.rideHeight : it.label, cx, y + h * 0.82, h * 0.12, { weight: 600, align: 'center', color: fg, maxW: w * 0.94 });
          }
          break;
        }
        case 'status':
          ui.roundRect(g, x, y, w, h, h * 0.06, { fill: p.panel, stroke: p.line, lineWidth: 1 });
          [['Range', fmt(s.derived.rangeKm) + ' km'], ['Fuel', fmt(s.fuel.pct) + ' %'], ['AdBlue', fmt(s.adblue.pct) + ' %'], ['Park', s.parkingBrake ? 'applied' : 'released']].forEach(function (row, n) {
            txt(row[0], x + w * 0.1, y + h * (0.16 + n * 0.22), h * 0.1, { color: p.dim });
            txt(row[1], x + w * 0.9, y + h * (0.16 + n * 0.22), h * 0.12, { weight: 700, align: 'right', color: p.fg });
          });
          break;
        case 'phone':
          ui.roundRect(g, x, y, w, h, h * 0.04, { fill: p.panel, stroke: p.line, lineWidth: 1 });
          glyph('phone', cx, y + h * 0.35, h * 0.16, p.accent);
          txt('No phone connected', cx, y + h * 0.66, h * 0.08, { weight: 600, align: 'center', color: p.fg });
          txt('Placeholder screen', cx, y + h * 0.78, h * 0.06, { align: 'center', color: p.dim });
          break;
        default: break;
      }
    }

    function cardLine(it, x, y, w, h) {
      var cx = x + w / 2;
      if (it.page === 'nav') { txt(moving ? A.navText(s) : '12 km \u00b7 Exit 24', cx, y + h * 0.7, h * 0.06, { align: 'center', color: p.dim, maxW: moving ? w * 0.92 : undefined }); }
      else if (it.page === 'media') { txt('Radio FM 98.4', cx, y + h * 0.7, h * 0.06, { align: 'center', color: p.dim }); }
      else { txt('Range ' + fmt(s.derived.rangeKm) + ' km', cx, y + h * 0.7, h * 0.06, { align: 'center', color: p.dim }); txt('Fuel ' + fmt(s.fuel.pct) + ' %  \u00b7  AdBlue ' + fmt(s.adblue.pct) + ' %', cx, y + h * 0.8, h * 0.05, { align: 'center', color: p.dim, maxW: w * 0.92 }); }
    }

    function glyph(kind, cx, cy, size, color) {
      g.save();
      g.strokeStyle = color; g.fillStyle = color; g.lineWidth = Math.max(2.5, size * 0.1); g.lineCap = 'round'; g.lineJoin = 'round';
      if (kind === 'nav') {
        g.beginPath(); g.moveTo(cx, cy - size); g.lineTo(cx + size * 0.7, cy + size * 0.8); g.lineTo(cx, cy + size * 0.4); g.lineTo(cx - size * 0.7, cy + size * 0.8); g.closePath(); g.fill();
      } else if (kind === 'media') {
        g.beginPath(); g.arc(cx - size * 0.35, cy + size * 0.5, size * 0.3, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.moveTo(cx - size * 0.08, cy + size * 0.5); g.lineTo(cx - size * 0.08, cy - size * 0.8); g.lineTo(cx + size * 0.6, cy - size * 0.5); g.stroke();
      } else if (kind === 'climate') TruckHMI.icons.draw(g, 'fan', cx, cy, size * 2 / k, { color: color });
      else if (kind === 'vehicle') TruckHMI.icons.draw(g, 'ride_height', cx, cy, size * 2 / k, { color: color });
      else if (kind === 'phone') {
        ui.roundRect(g, cx - size * 0.45, cy - size * 0.9, size * 0.9, size * 1.8, size * 0.15, { stroke: color, lineWidth: Math.max(2.5, size * 0.1) });
        g.beginPath(); g.arc(cx, cy + size * 0.65, size * 0.08, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }

    function drawMap(x, y, w, h) {
      g.save();
      g.beginPath(); g.rect(x, y, w, h); g.clip();
      g.fillStyle = env.night ? '#0a0f14' : '#121a22';
      g.fillRect(x, y, w, h);
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (var pass = 0; pass < 2; pass++) {
        env.mem.roads.forEach(function (rd) {
          g.beginPath();
          rd.pts.forEach(function (pt, i) { if (i === 0) g.moveTo(x + pt[0] * w, y + pt[1] * h); else g.lineTo(x + pt[0] * w, y + pt[1] * h); });
          g.lineWidth = (pass === 0 ? 2.4 : 1.2) * rd.w * k * 1.6;
          g.strokeStyle = pass === 0 ? '#2a3542' : '#1b2430';
          g.stroke();
        });
      }
      var route = [[0.5, 1.02], [0.5, 0.7], [0.64, 0.55], [0.64, 0.3], [0.48, 0.1], [0.48, -0.02]];
      g.beginPath();
      route.forEach(function (pt, i) { if (i === 0) g.moveTo(x + pt[0] * w, y + pt[1] * h); else g.lineTo(x + pt[0] * w, y + pt[1] * h); });
      g.lineWidth = 2.2 * k * 1.6; g.strokeStyle = p.accent; g.stroke();
      var ax = x + w * 0.5, ay = y + h * 0.78, as = h * 0.06;
      var heading = 0;
      if (moving) { // the ego arrow follows the route as the distance to the next point counts down; the end of the route is marked
        var at = A.alongRoute(route, Math.max(0.12, Math.min(0.88, 1 - A.q(s.nav.nextKm, 0.1) / 6)));
        ax = x + at.x * w; ay = y + at.y * h; heading = Math.atan2(at.dx * w, -at.dy * h);
        var end = route[route.length - 2];
        g.beginPath(); g.arc(x + end[0] * w, y + end[1] * h, as * 0.42, 0, Math.PI * 2);
        g.fillStyle = p.amber; g.fill();
      }
      g.fillStyle = p.fg;
      if (moving) { g.save(); g.translate(ax, ay); g.rotate(heading); g.translate(-ax, -ay); }
      g.beginPath(); g.moveTo(ax, ay - as); g.lineTo(ax + as * 0.7, ay + as * 0.8); g.lineTo(ax, ay + as * 0.4); g.lineTo(ax - as * 0.7, ay + as * 0.8); g.closePath(); g.fill();
      if (moving) g.restore();
      g.restore();
      if (moving) {
        ui.roundRect(g, x + w * 0.03, y + h * 0.05, w * 0.42, h * 0.16, h * 0.03, { fill: p.panel });
        txt(A.navText(s), x + w * 0.06, y + h * 0.13, h * 0.075, { weight: 700, color: p.fg, maxW: w * 0.36 });
      } else {
      ui.roundRect(g, x + w * 0.03, y + h * 0.05, w * 0.36, h * 0.2, h * 0.03, { fill: p.panel });
      txt('12 km', x + w * 0.06, y + h * 0.12, h * 0.085, { weight: 700, color: p.fg });
      txt('Exit 24, then left', x + w * 0.06, y + h * 0.2, h * 0.055, { color: p.dim, maxW: w * 0.3 });
      }
    }
  }

  TruckHMI.register(MOD);
})();
