// Centre display, software variant 1 "Tiles" (DESIGN 14.2): a tile home screen with navigation (procedural roads, no map data),
// media, climate, vehicle and a phone placeholder, and a status bar with clock and outside temperature.
// Touch targets are at least 12 mm. Edit this file and press Cmd-R to see the change; no build step.
(function () {
  'use strict';
  var ui = TruckHMI.ui;
  var A = TruckHMI.assist;

  var PAGES = ['home', 'nav', 'media', 'climate', 'vehicle', 'phone'];
  var TITLES = { home: 'Home', nav: 'Navigation', media: 'Media', climate: 'Climate', vehicle: 'Vehicle', phone: 'Phone' };

  var MOD = {
    apiVersion: 1,
    id: 'centre-1',
    region: 'centre',
    variant: 1,
    title: 'Tiles',
    pages: PAGES,
    shows: ['outsideTemp', 'clock', 'speed', 'range', 'fuel', 'adblue', 'nav'],
    reads: {
      outsideTempC: 0.5, 'derived.clockMin': null, speedKmh: 1, 'derived.rangeKm': 1, 'fuel.pct': 1, 'adblue.pct': 1,
      hmi: null, climate: null, 'media.volume': null, lights: null, chassis: null, parkingBrake: null, coolantC: 1, odometerKm: 1,
      'world.kind': null, 'nav.nextKm': 0.1, 'nav.nextLabel': null, 'driverSupport.aeb': null, 'derived.ignitionAgeS': 0.05,
    },
    init: function () { return { roads: makeRoads(20161016) }; },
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

  function barH(env) { return Math.max(env.h * 0.105, 7.5 * env.pxPerMm); }

  // A control item: the registry control when the screen is its only place (env.physical lacks it), else the fallback action.
  function ctl(env, id, op, fallback, extra) {
    var it = { rect: null, label: '' };
    if (!env.physical.has(id)) { it.controlId = id; it.op = op; } else it.action = fallback;
    for (var key in extra) it[key] = extra[key];
    return it;
  }

  // Everything touchable or drawn as a widget on a page, in one place: draw, targets and hit all read this list.
  function itemsFor(page, s, env) {
    var W = env.w, H = env.h, k = env.pxPerMm;
    var m = Math.round(2.4 * k);
    var bh = barH(env);
    var y0 = bh + m, ch = H - y0 - m, cw = W - 2 * m;
    var items = [];
    function add(rect, label, base) { var it = base || {}; it.rect = rect; it.label = label; items.push(it); return it; }
    if (page !== 'home') add([m, Math.round(bh * 0.14), Math.round(bh * 1.9), Math.round(bh * 0.72)], 'Home', { action: { type: 'page', value: 'home' }, kind: 'back' });

    if (page === 'home') {
      var tw = (cw - 2 * m) / 3, th = (ch - m) / 2;
      var apps = [['nav', 'Navigation'], ['media', 'Media'], ['climate', 'Climate'], ['vehicle', 'Vehicle'], ['phone', 'Phone']];
      apps.forEach(function (a, i) {
        add([m + (i % 3) * (tw + m), y0 + Math.floor(i / 3) * (th + m), tw, th], a[1], { action: { type: 'page', value: a[0] }, kind: 'tile', page: a[0] });
      });
      add([m + 2 * (tw + m), y0 + th + m, tw, th], 'Trip', { kind: 'info' });
    } else if (page === 'media') {
      var vx = m + cw * 0.64, vw = cw * 0.36;
      add([m, y0, cw * 0.62, ch], 'Now playing', { kind: 'player' });
      var bw = Math.min(vw * 0.3, ch * 0.28);
      var vol = [
        ctl(env, 'volume', 'prev', { type: 'step', path: 'media.volume', delta: -1 }, {}),
        ctl(env, 'volume', 'next', { type: 'step', path: 'media.volume', delta: 1 }, {}),
      ];
      add([vx, y0 + ch * 0.5, bw, bw], 'Volume down', vol[0]).kind = 'vol-';
      add([vx + vw - bw, y0 + ch * 0.5, bw, bw], 'Volume up', vol[1]).kind = 'vol+';
      add([vx, y0, vw, ch * 0.42], 'Volume', { kind: 'volume' });
    } else if (page === 'climate') {
      var colW = (cw - 2 * m) / 3;
      var rowA = ch * 0.5;
      var bw2 = colW * 0.46, bh2 = rowA * 0.36;
      var cols = [
        ['Driver', 'climate.tempL', 0.5, null],
        ['Fan', 'climate.fan', 1, 'fan'],
        ['Passenger', 'climate.tempR', 0.5, null],
      ];
      cols.forEach(function (c, i) {
        var x = m + i * (colW + m);
        add([x, y0, colW, rowA * 0.58], c[0], { kind: 'readout', path: c[1] });
        var minus = c[3] ? ctl(env, c[3], 'prev', { type: 'step', path: c[1], delta: -c[2] }, {}) : { action: { type: 'step', path: c[1], delta: -c[2] } };
        var plus = c[3] ? ctl(env, c[3], 'next', { type: 'step', path: c[1], delta: c[2] }, {}) : { action: { type: 'step', path: c[1], delta: c[2] } };
        add([x, y0 + rowA * 0.62, bw2, bh2], c[0] + ' less', minus).kind = 'minus';
        add([x + colW - bw2, y0 + rowA * 0.62, bw2, bh2], c[0] + ' more', plus).kind = 'plus';
      });
      var bw3 = (cw - 3 * m) / 4, yb = y0 + rowA + m, hb = ch - rowA - m;
      [['ac', 'A/C', 'climate.ac'], ['recirc', 'Recirculation', 'climate.recirc'], ['defrost', 'Defrost', 'climate.defrost'], ['climate_auto', 'Auto', 'climate.auto']].forEach(function (b, i) {
        var it = ctl(env, b[0], 'activate', { type: 'toggle', path: b[2] }, {});
        it.kind = 'toggle'; it.path = b[2]; it.icon = b[0] === 'climate_auto' ? 'auto' : b[0];
        add([m + i * (bw3 + m), yb, bw3, hb], b[1], it);
      });
    } else if (page === 'vehicle') {
      var gw = cw * 0.64;
      var cols2 = 4;
      var tw2 = (gw - (cols2 - 1) * m) / cols2, th2 = (ch - m) / 2;
      var toggles = [
        ['fog_front', 'Front fog', 'lights.fogFront'], ['fog_rear', 'Rear fog', 'lights.fogRear'], ['work_light', 'Work light', 'lights.workLight'], ['beacon', 'Beacon', 'lights.beacon'],
        ['diff_lock', 'Diff lock', 'chassis.diffLock'], ['esc_off', 'ESC off', 'chassis.escOff'], ['ride_height', 'Ride height', 'chassis.rideHeight'],
      ];
      toggles.forEach(function (t, i) {
        var it = ctl(env, t[0], 'activate', null, {});
        it.kind = 'toggle'; it.path = t[2]; it.icon = t[0];
        if (!it.controlId) delete it.action; // physical in this variant: shown, not touchable
        add([m + (i % cols2) * (tw2 + m), y0 + Math.floor(i / cols2) * (th2 + m), tw2, th2], t[1], it);
      });
      add([m + 3 * (tw2 + m), y0 + th2 + m, tw2, th2], 'Parking brake', { kind: 'park' });
      add([m + gw + m, y0, cw - gw - m, ch], 'Vehicle status', { kind: 'status' });
    } else if (page === 'phone') {
      add([m, y0, cw * 0.46, ch], 'Keypad', { kind: 'keypad' });
      add([m + cw * 0.5, y0, cw * 0.5, ch], 'Phone', { kind: 'phone' });
    } else if (page === 'nav') {
      add([m, y0, cw, ch], 'Map', { kind: 'map' });
    }
    return items;
  }

  function makeRoads(seed) {
    var a = seed;
    function rnd() { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }
    var roads = [];
    var i, j, pts;
    for (i = 0; i < 7; i++) {
      pts = [];
      for (j = 0; j <= 5; j++) pts.push([j / 5, (i + 0.5) / 7 + (rnd() - 0.5) * 0.08]);
      roads.push({ pts: pts, w: i % 3 === 0 ? 1 : 0.6 });
    }
    for (i = 0; i < 9; i++) {
      pts = [];
      for (j = 0; j <= 5; j++) pts.push([(i + 0.5) / 9 + (rnd() - 0.5) * 0.06, j / 5]);
      roads.push({ pts: pts, w: i % 4 === 0 ? 1 : 0.6 });
    }
    roads.push({ pts: [[0, 0.9], [0.35, 0.62], [0.7, 0.4], [1, 0.1]], w: 1.4 });
    return roads;
  }

  function draw(g, s, env) {
    var p = TruckHMI.palette(env.night);
    var W = env.w, H = env.h, k = env.pxPerMm;
    var page = s.hmi.centrePage;
    var moving = A.isMotorway(s);
    function txt(str, x, y, px, o) { o = o || {}; o.sizeMm = px / k; return ui.text(g, str, x, y, o); }
    g.fillStyle = p.bg;
    g.fillRect(0, 0, W, H);
    if (A.startup(s)) { A.startScreen(g, p, W, H, s); return; } // the start-up sequence of S18: a plain mark for 2.5 s, then the page
    var bh = barH(env);

    // ---- status bar ----
    g.fillStyle = p.panel;
    g.fillRect(0, 0, W, bh);
    txt(TITLES[page], W * 0.5, bh * 0.5, bh * 0.46, { weight: 700, align: 'center', color: p.fg });
    txt(clock(s.derived.clockMin), W - 2.4 * k, bh * 0.5, bh * 0.5, { weight: 700, align: 'right', color: p.fg });
    txt(fmt(s.outsideTempC, 1) + ' \u00b0C', W - 2.4 * k - bh * 3.2, bh * 0.5, bh * 0.42, { align: 'right', color: p.dim });
    var alertBanner = A.banner(s);
    if (alertBanner) {
      g.fillStyle = p.red;
      g.fillRect(0, 0, W, bh);
      txt(alertBanner, W * 0.5, bh * 0.5, bh * 0.52, { weight: 700, align: 'center', color: '#1b0b00' });
    }

    var items = itemsFor(page, s, env);
    items.forEach(function (it) { drawItem(it); });

    function drawItem(it) {
      var r = it.rect;
      var x = r[0], y = r[1], w = r[2], h = r[3];
      var cx = x + w / 2, cy = y + h / 2;
      switch (it.kind) {
        case 'back':
          ui.roundRect(g, x, y, w, h, h * 0.3, { fill: p.panel2, stroke: p.line, lineWidth: 1 });
          g.strokeStyle = p.fg; g.lineWidth = Math.max(2, h * 0.09); g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(x + h * 0.55, y + h * 0.28); g.lineTo(x + h * 0.3, cy); g.lineTo(x + h * 0.55, y + h * 0.72); g.stroke();
          txt('Home', x + h * 0.78, cy, h * 0.42, { weight: 600, color: p.fg });
          break;
        case 'tile':
          ui.roundRect(g, x, y, w, h, h * 0.08, { fill: p.panel, stroke: p.line, lineWidth: Math.max(1, k * 0.3) });
          tileGlyph(it.page, cx, y + h * 0.4, Math.min(w, h) * 0.34);
          txt(it.label, cx, y + h * 0.82, h * 0.13, { weight: 600, align: 'center', color: p.fg });
          break;
        case 'info':
          ui.roundRect(g, x, y, w, h, h * 0.08, { fill: p.panel2, stroke: p.line, lineWidth: Math.max(1, k * 0.3) });
          txt('Range', x + w * 0.08, y + h * 0.22, h * 0.12, { color: p.dim });
          txt(fmt(s.derived.rangeKm) + ' km', x + w * 0.92, y + h * 0.22, h * 0.16, { weight: 700, align: 'right', color: p.fg });
          txt('Fuel', x + w * 0.08, y + h * 0.5, h * 0.12, { color: p.dim });
          txt(fmt(s.fuel.pct) + ' %', x + w * 0.92, y + h * 0.5, h * 0.16, { weight: 700, align: 'right', color: s.fuel.pct <= 10 ? p.amber : p.fg });
          txt('AdBlue', x + w * 0.08, y + h * 0.78, h * 0.12, { color: p.dim });
          txt(fmt(s.adblue.pct) + ' %', x + w * 0.92, y + h * 0.78, h * 0.16, { weight: 700, align: 'right', color: s.adblue.pct <= 10 ? p.amber : p.fg });
          break;
        case 'map': drawMap(x, y, w, h); break;
        case 'player': drawPlayer(x, y, w, h); break;
        case 'volume':
          ui.roundRect(g, x, y, w, h, h * 0.1, { fill: p.panel, stroke: p.line, lineWidth: 1 });
          txt('Volume', x + w * 0.08, y + h * 0.25, h * 0.2, { color: p.dim });
          txt(String(s.media.volume), x + w * 0.92, y + h * 0.25, h * 0.3, { weight: 700, align: 'right', color: p.fg });
          ui.bar(g, x + w * 0.08, y + h * 0.62, w * 0.84, h * 0.16, s.media.volume / 30, { color: p.accent, bg: p.panel2 });
          break;
        case 'vol-': case 'vol+': drawPlusMinus(it, it.kind === 'vol+'); break;
        case 'minus': case 'plus': drawPlusMinus(it, it.kind === 'plus'); break;
        case 'readout': {
          ui.roundRect(g, x, y, w, h, h * 0.08, { fill: p.panel, stroke: p.line, lineWidth: Math.max(1, k * 0.3) });
          txt(it.label, cx, y + h * 0.2, h * 0.14, { align: 'center', color: p.dim });
          var v = s.climate[it.path.split('.')[1]];
          if (it.path === 'climate.fan') {
            for (var i = 0; i < 7; i++) {
              ui.roundRect(g, x + w * (0.12 + i * 0.113), y + h * (0.86 - 0.08 * (i + 1)) - h * 0.02, w * 0.075, h * 0.08 * (i + 1) + h * 0.02, w * 0.01, { fill: i < v ? p.accent : p.panel2 });
            }
            txt(String(v), cx, y + h * 0.3, h * 0.2, { weight: 700, align: 'center', color: p.fg });
          } else {
            txt(fmt(v, 1) + '\u00b0', cx, y + h * 0.55, h * 0.3, { weight: 700, align: 'center', color: p.fg });
          }
          break;
        }
        case 'toggle': {
          var on = it.path === 'chassis.rideHeight' ? s.chassis.rideHeight !== 'normal' : Boolean(valueAt(s, it.path));
          ui.roundRect(g, x, y, w, h, h * 0.1, { fill: on ? p.accent : p.panel, stroke: it.controlId ? p.accent : p.line, lineWidth: Math.max(1, k * 0.35) });
          var fg = on ? '#04141a' : p.fg;
          TruckHMI.icons.draw(g, it.icon, cx, y + h * 0.4, Math.min(w, h) * 0.4 / k, { color: fg });
          var label = it.path === 'chassis.rideHeight' ? it.label + ': ' + s.chassis.rideHeight : it.label;
          txt(label, cx, y + h * 0.82, h * 0.13, { weight: 600, align: 'center', color: fg, maxW: w * 0.92 });
          break;
        }
        case 'park':
          ui.roundRect(g, x, y, w, h, h * 0.1, { fill: s.parkingBrake ? p.panel2 : p.panel, stroke: p.line, lineWidth: 1 });
          TruckHMI.icons.draw(g, 'park_brake', cx, y + h * 0.4, Math.min(w, h) * 0.4 / k, { color: s.parkingBrake ? p.red : p.dim });
          txt(s.parkingBrake ? 'Applied' : 'Released', cx, y + h * 0.82, h * 0.13, { weight: 600, align: 'center', color: p.fg });
          break;
        case 'status':
          ui.roundRect(g, x, y, w, h, h * 0.04, { fill: p.panel, stroke: p.line, lineWidth: 1 });
          [['Range', fmt(s.derived.rangeKm) + ' km'], ['Fuel', fmt(s.fuel.pct) + ' %'], ['AdBlue', fmt(s.adblue.pct) + ' %'], ['Coolant', fmt(s.coolantC) + ' \u00b0C'], ['Odometer', String(Math.round(s.odometerKm)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009') + ' km']].forEach(function (row, i) {
            txt(row[0], x + w * 0.08, y + h * (0.12 + i * 0.17), h * 0.065, { color: p.dim });
            txt(row[1], x + w * 0.92, y + h * (0.12 + i * 0.17), h * 0.07, { weight: 700, align: 'right', color: p.fg });
          });
          break;
        case 'keypad':
          for (var q = 0; q < 12; q++) {
            var bx = x + (q % 3) * (w / 3), by = y + Math.floor(q / 3) * (h / 4);
            ui.roundRect(g, bx + w * 0.015, by + h * 0.01, w / 3 - w * 0.03, h / 4 - h * 0.02, h * 0.04, { fill: p.panel2, stroke: p.line, lineWidth: 1 });
            txt(['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'][q], bx + w / 6, by + h / 8, h * 0.09, { weight: 600, align: 'center', color: p.fg });
          }
          break;
        case 'phone':
          ui.roundRect(g, x, y, w, h, h * 0.04, { fill: p.panel, stroke: p.line, lineWidth: 1 });
          tileGlyph('phone', cx, y + h * 0.33, h * 0.2);
          txt('No phone connected', cx, y + h * 0.62, h * 0.08, { weight: 600, align: 'center', color: p.fg });
          txt('Placeholder screen', cx, y + h * 0.74, h * 0.06, { align: 'center', color: p.dim });
          break;
        default: break;
      }
    }

    function valueAt(snap, path) { var v = snap; path.split('.').forEach(function (part) { v = v[part]; }); return v; }

    function drawPlusMinus(it, plus) {
      var r = it.rect;
      var cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2, u = Math.min(r[2], r[3]);
      ui.roundRect(g, r[0], r[1], r[2], r[3], u * 0.2, { fill: p.panel2, stroke: it.controlId ? p.accent : p.line, lineWidth: Math.max(1, k * 0.35) });
      g.strokeStyle = p.fg; g.lineWidth = Math.max(3, u * 0.08); g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - u * 0.22, cy); g.lineTo(cx + u * 0.22, cy); g.stroke();
      if (plus) { g.beginPath(); g.moveTo(cx, cy - u * 0.22); g.lineTo(cx, cy + u * 0.22); g.stroke(); }
    }

    function tileGlyph(kind, cx, cy, size) {
      g.save();
      g.strokeStyle = p.accent; g.fillStyle = p.accent; g.lineWidth = Math.max(3, size * 0.1); g.lineCap = 'round'; g.lineJoin = 'round';
      if (kind === 'nav') {
        g.beginPath(); g.moveTo(cx, cy - size); g.lineTo(cx + size * 0.7, cy + size * 0.8); g.lineTo(cx, cy + size * 0.4); g.lineTo(cx - size * 0.7, cy + size * 0.8); g.closePath(); g.fill();
      } else if (kind === 'media') {
        g.beginPath(); g.arc(cx - size * 0.35, cy + size * 0.5, size * 0.3, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.moveTo(cx - size * 0.08, cy + size * 0.5); g.lineTo(cx - size * 0.08, cy - size * 0.8); g.lineTo(cx + size * 0.6, cy - size * 0.5); g.stroke();
      } else if (kind === 'climate') {
        TruckHMI.icons.draw(g, 'fan', cx, cy, size * 2 / k, { color: p.accent });
      } else if (kind === 'vehicle') {
        TruckHMI.icons.draw(g, 'ride_height', cx, cy, size * 2 / k, { color: p.accent });
      } else if (kind === 'phone') {
        ui.roundRect(g, cx - size * 0.45, cy - size * 0.9, size * 0.9, size * 1.8, size * 0.15, { stroke: p.accent, lineWidth: Math.max(3, size * 0.1) });
        g.beginPath(); g.arc(cx, cy + size * 0.65, size * 0.08, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }

    function drawPlayer(x, y, w, h) {
      ui.roundRect(g, x, y, w, h, h * 0.04, { fill: p.panel, stroke: p.line, lineWidth: 1 });
      ui.roundRect(g, x + w * 0.05, y + h * 0.08, h * 0.38, h * 0.38, h * 0.04, { fill: p.panel2, stroke: p.line, lineWidth: 1 });
      tileGlyph('media', x + w * 0.05 + h * 0.19, y + h * 0.27, h * 0.1);
      txt('Open Road', x + w * 0.05 + h * 0.46, y + h * 0.18, h * 0.1, { weight: 700, color: p.fg });
      txt('Radio FM 98.4', x + w * 0.05 + h * 0.46, y + h * 0.32, h * 0.07, { color: p.dim });
      ui.bar(g, x + w * 0.05, y + h * 0.62, w * 0.9, h * 0.035, 0.38, { color: p.accent, bg: p.panel2 });
      ['Radio', 'Bluetooth', 'USB'].forEach(function (src, i) {
        ui.roundRect(g, x + w * 0.05 + i * w * 0.3, y + h * 0.74, w * 0.27, h * 0.16, h * 0.04, { fill: i === 0 ? p.accent : p.panel2 });
        txt(src, x + w * 0.05 + i * w * 0.3 + w * 0.135, y + h * 0.82, h * 0.07, { weight: 600, align: 'center', color: i === 0 ? '#04141a' : p.fg });
      });
    }

    function drawMap(x, y, w, h) {
      g.save();
      g.beginPath(); g.rect(x, y, w, h); g.clip();
      g.fillStyle = env.night ? '#0a0f14' : '#121a22';
      g.fillRect(x, y, w, h);
      var roads = env.mem.roads;
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (var pass = 0; pass < 2; pass++) {
        roads.forEach(function (rd) {
          g.beginPath();
          rd.pts.forEach(function (pt, i) { if (i === 0) g.moveTo(x + pt[0] * w, y + pt[1] * h); else g.lineTo(x + pt[0] * w, y + pt[1] * h); });
          g.lineWidth = (pass === 0 ? 2.4 : 1.2) * rd.w * k * 1.6;
          g.strokeStyle = pass === 0 ? '#2a3542' : '#1b2430';
          g.stroke();
        });
      }
      // route and position
      var route = [[0.5, 1.02], [0.5, 0.72], [0.62, 0.56], [0.62, 0.32], [0.46, 0.12], [0.46, -0.02]];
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
      // guidance card and speed
      if (moving) {
        ui.roundRect(g, x + w * 0.03, y + h * 0.05, w * 0.42, h * 0.16, h * 0.03, { fill: p.panel });
        txt(A.navText(s), x + w * 0.06, y + h * 0.13, h * 0.075, { weight: 700, color: p.fg, maxW: w * 0.36 });
      } else {
      ui.roundRect(g, x + w * 0.03, y + h * 0.05, w * 0.34, h * 0.2, h * 0.03, { fill: p.panel });
      txt('12 km', x + w * 0.06, y + h * 0.12, h * 0.085, { weight: 700, color: p.fg });
      txt('Exit 24, then left', x + w * 0.06, y + h * 0.2, h * 0.055, { color: p.dim, maxW: w * 0.29 });
      }
      ui.roundRect(g, x + w * 0.86, y + h * 0.05, w * 0.11, h * 0.18, h * 0.03, { fill: p.panel });
      txt(fmt(s.speedKmh), x + w * 0.915, y + h * 0.14, h * 0.09, { weight: 700, align: 'center', color: p.fg });
      txt('km/h', x + w * 0.915, y + h * 0.2, h * 0.04, { align: 'center', color: p.dim });
    }
  }

  TruckHMI.register(MOD);
})();
