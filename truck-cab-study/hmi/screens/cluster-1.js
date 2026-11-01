// Instrument cluster, software variant 1 "Classic" (DESIGN 14.2): two round dials with needles, a centre info panel with
// pages, tell-tale rows, fuel and AdBlue bars, air pressure and coolant gauges. Our own neutral visual language.
// Edit this file and press Cmd-R to see the change; no build step. Contract: apiVersion 1, see DESIGN 14.2 and README.
// In a motorway world (DESIGN 26.12) the drive page gets a compact ribbon with the lead vehicle, the speed limit and the wipers show,
// and the contextual cards appear; with world.kind 'yard' the screen draws what it drew before the moving world.
(function () {
  'use strict';
  var ui = TruckHMI.ui;
  var A = TruckHMI.assist;

  var MOD = {
    apiVersion: 1,
    id: 'cluster-1',
    region: 'cluster',
    variant: 1,
    title: 'Classic',
    shows: ['speed', 'rpm', 'gear', 'fuel', 'adblue', 'range', 'outsideTemp', 'clock', 'warnings', 'driverSupport', 'telltales', 'cruise', 'brakeAir', 'coolant', 'assist'],
    reads: {
      speedKmh: 0.5, rpm: 10, 'derived.gearLabel': null, 'fuel.pct': 0.5, 'adblue.pct': 0.5, 'derived.rangeKm': 1,
      outsideTempC: 0.5, 'derived.clockMin': null, 'derived.warnings': null, driverSupport: null, lights: null,
      'derived.blinkOn': null, 'derived.headLamp': null, parkingBrake: null, retarder: null, cruise: null,
      brakeAir: null, coolantC: 1, hmi: null, tripKm: 0.1, odometerKm: 1,
      'lighting.dashBacklight': null, body: null, 'gear.selector': null,
      'world.kind': null, 'ads.lead.present': null, 'ads.lead.distanceM': 1, 'ads.lead.speedKmh': 0.5, 'ads.lead.ttcS': 0.25,
      'ads.lane.offsetM': 0.05, 'ads.lane.state': null, 'ads.lane.side': null, 'ads.egoLane': null, 'ads.laneChange': null,
      'ads.speedLimitKmh': null, 'derived.powerReduced': null, 'derived.wipersAuto': null, 'wipers.mode': null, 'derived.ignitionAgeS': 0.05,
    },
    draw: draw,
  };

  var PAGES = ['drive', 'trip', 'vehicle', 'assist', 'settings'];
  var PAGE_TITLES = { drive: 'Drive', trip: 'Trip', vehicle: 'Vehicle', assist: 'Driver assist', settings: 'Settings' };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(min) { return pad(Math.floor(min / 60)) + ':' + pad(min % 60); }
  function fmt(n, d) { return Number(n).toFixed(d === undefined ? 0 : d); }
  function thousands(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009'); }

  function draw(g, s, env) {
    var p = TruckHMI.palette(env.night);
    var W = env.w, H = env.h;
    var k = env.pxPerMm;
    var moving = A.isMotorway(s);
    var booting = A.startup(s);
    var sw = A.sweep(s);
    var speed = booting ? Math.round(sw * 120) : s.speedKmh;
    var rpm = booting ? Math.round(sw * 2600) : s.rpm;
    function txt(str, x, y, px, o) {
      o = o || {};
      o.sizeMm = px / k;
      return ui.text(g, str, x, y, o);
    }

    g.fillStyle = p.bg;
    g.fillRect(0, 0, W, H);

    // ---- tell-tale strip (top) ----
    var stripH = H * 0.15;
    drawTellTales(g, s, env, p, W, stripH);

    // ---- dials ----
    var R = Math.min(H * 0.41, W * 0.165);
    var cy = stripH + (H - stripH) / 2;
    var cxL = R + W * 0.02;
    var cxR = W - R - W * 0.02;
    var lampBlue = p.blue;
    ui.dial(g, cxL, cy, R, {
      min: 0, max: 120, value: speed, major: 20, minor: 10, labels: function (v) { return String(v); },
      labelSizeMm: R * 0.15 / k, color: p.amber, night: env.night,
      zones: [{ from: 0, to: 90, color: p.green }],
    });
    txt(fmt(speed), cxL, cy + R * 0.4, R * 0.3, { weight: 700, align: 'center', color: A.overLimit(s) ? p.amber : p.fg });
    txt('km/h', cxL, cy + R * 0.66, R * 0.11, { align: 'center', color: p.dim });
    if (moving && s.ads.speedLimitKmh > 0) A.limitDisc(g, p, cxL + R * 0.74, cy + R * 0.76, R * 0.19, s.ads.speedLimitKmh);

    ui.dial(g, cxR, cy, R, {
      min: 0, max: 2600, value: rpm, major: 500, minor: 100, labels: function (v) { return String(v / 100); },
      labelSizeMm: R * 0.15 / k, color: p.amber, night: env.night,
      zones: [{ from: 1000, to: 1500, color: p.green }, { from: 2200, to: 2600, color: p.red }],
    });
    txt(fmt(rpm), cxR, cy + R * 0.4, R * 0.24, { weight: 700, align: 'center', color: p.fg });
    txt('r/min \u00d7 100', cxR, cy + R * 0.66, R * 0.1, { align: 'center', color: p.dim });
    void lampBlue;

    // ---- centre info panel ----
    var px = cxL + R + W * 0.018;
    var pw = cxR - R - W * 0.018 - px;
    var py = stripH + H * 0.02;
    var ph = H - py - H * 0.03;
    ui.roundRect(g, px, py, pw, ph, ph * 0.04, { fill: p.panel, stroke: p.line, lineWidth: Math.max(1, k * 0.35) });
    var pad4 = pw * 0.05;
    var ix = px + pad4, iw = pw - 2 * pad4;
    var rowH = ph * 0.105;

    // header: gear, cruise chip, clock
    txt(s.derived.gearLabel, ix, py + ph * 0.075, ph * 0.12, { weight: 700, color: p.fg });
    txt(clock(s.derived.clockMin), ix + iw, py + ph * 0.075, ph * 0.085, { weight: 600, align: 'right', color: p.fg });

    // warning banner
    var bannerY = py + ph * 0.15;
    var bannerH = ph * 0.12;
    var top = s.derived.warnings[0];
    if (moving && s.driverSupport.alert) top = s.driverSupport.alert; // the contextual cards of 26.12 share the warning area
    if (top) {
      var col = top.level === 'red' ? p.red : top.level === 'amber' ? p.amber : p.blue;
      ui.roundRect(g, ix, bannerY, iw, bannerH, bannerH * 0.2, { fill: col });
      var wid = top.id.indexOf('adblue') === 0 ? 'adblue' : top.id.indexOf('fuel') === 0 ? 'fuel' : top.id === 'door-open' ? 'door_open' : top.id === 'brake-air' ? 'brake_fault' : top.id === 'power-reduced' ? 'engine' : null;
      if (moving && s.driverSupport.alert && top === s.driverSupport.alert) wid = A.cardIcon(top.id);
      var tx = ix + bannerH * 0.3;
      if (wid) { TruckHMI.icons.draw(g, wid, ix + bannerH * 0.6, bannerY + bannerH / 2, bannerH * 0.64 / k, { color: '#1b0b00' }); tx = ix + bannerH * 1.15; }
      txt(top.text, tx, bannerY + bannerH / 2, bannerH * 0.46, { weight: 700, color: '#1b0b00', maxW: ix + iw - tx - bannerH * 0.2 });
      var more = (moving && s.driverSupport.alert ? s.derived.warnings.length : s.derived.warnings.length - 1);
      if (more > 0) txt('+' + more, ix + iw - bannerH * 0.2, bannerY + bannerH / 2, bannerH * 0.42, { weight: 700, align: 'right', color: '#1b0b00' });
    }

    // page area
    var areaY = bannerY + bannerH + ph * 0.02;
    var areaH = py + ph - areaY - ph * 0.12;
    var page = s.hmi.clusterPage;
    drawPage(page, ix, areaY, iw, areaH);

    // footer: page dots and the module title
    var dotY = py + ph - ph * 0.06;
    for (var i = 0; i < PAGES.length; i++) {
      g.beginPath();
      g.arc(ix + ph * 0.035 + i * ph * 0.07, dotY, ph * (PAGES[i] === page ? 0.021 : 0.014), 0, Math.PI * 2);
      g.fillStyle = PAGES[i] === page ? p.accent : p.line;
      g.fill();
    }
    txt(MOD.title, ix + iw, dotY, ph * 0.055, { align: 'right', color: p.dim });

    function drawPage(name, x, y, w, h) {
      txt(PAGE_TITLES[name].toUpperCase(), x, y + h * 0.05, h * 0.075, { weight: 700, color: p.dim });
      var top0 = y + h * 0.14;
      var rowsH = h - h * 0.14;
      if (name === 'drive') return drawDrive(x, top0, w, rowsH);
      var items = listFor(name);
      var rh = Math.min(rowsH / 4, rowsH / Math.max(items.length, 1));
      var sel = Math.min(s.hmi.menuIndex, items.length - 1);
      items.forEach(function (it, idx) {
        var ry = top0 + idx * rh;
        var on = idx === sel;
        if (on) {
          ui.roundRect(g, x - w * 0.02, ry, w * 1.04, rh * 0.92, rh * 0.18, { fill: p.panel2 });
          ui.roundRect(g, x - w * 0.02, ry + rh * 0.12, w * 0.012, rh * 0.68, w * 0.006, { fill: p.accent });
        }
        txt(it[0], x + w * 0.03, ry + rh * 0.46, rh * 0.42, { color: on ? p.fg : p.dim, maxW: w * 0.58 });
        txt(it[1], x + w, ry + rh * 0.46, rh * 0.46, { weight: 600, align: 'right', color: it[2] || p.fg, maxW: w * 0.4 });
      });
    }

    function listFor(name) {
      var cr = s.cruise;
      if (name === 'trip') {
        return [['Trip A (OK resets)', fmt(s.tripKm, 1) + ' km'], ['Odometer', thousands(s.odometerKm) + ' km'], ['Range', thousands(s.derived.rangeKm) + ' km']];
      }
      if (name === 'vehicle') {
        return [
          ['Fuel', fmt(s.fuel.pct) + ' %', s.fuel.pct <= 10 ? p.amber : p.fg],
          ['AdBlue', fmt(s.adblue.pct) + ' %', s.adblue.pct <= 10 ? p.amber : p.fg],
          ['Brake air C1 / C2', fmt(s.brakeAir.c1Bar, 1) + ' / ' + fmt(s.brakeAir.c2Bar, 1) + ' bar', Math.min(s.brakeAir.c1Bar, s.brakeAir.c2Bar) < 6.5 ? p.red : p.fg],
          ['Coolant', fmt(s.coolantC) + ' \u00b0C', s.coolantC > 105 ? p.red : p.fg],
        ];
      }
      if (name === 'assist') {
        return [
          ['Adaptive cruise', cr.mode === 'acc' ? cr.setKmh + ' km/h \u00b7 gap ' + cr.gap : 'Off', cr.mode === 'acc' ? p.green : p.dim],
          ['Lane departure (OK)', s.driverSupport.ldw ? 'On' : 'Off', s.driverSupport.ldw ? p.green : p.dim],
          ['Lane keeping', s.driverSupport.lka, s.driverSupport.lka === 'active' ? p.green : p.dim],
          ['Emergency braking', s.driverSupport.aeb, s.driverSupport.aeb === 'ready' ? p.fg : s.driverSupport.aeb === 'off' ? p.dim : p.red],
        ];
      }
      var bl = s.lighting.dashBacklight;
      return [['Backlight', bl === 'auto' ? 'Auto' : fmt(bl * 100) + ' %'], ['Units', 'km \u00b7 \u00b0C'], ['Language', 'English']];
    }

    function drawDrive(x, y, w, h) {
      var rows = 6;
      var rh = h / rows;
      // range and outside temperature
      txt('Range', x, y + rh * 0.45, rh * 0.4, { color: p.dim });
      txt(thousands(s.derived.rangeKm) + ' km', x + w * 0.4, y + rh * 0.45, rh * 0.46, { weight: 700, color: p.fg });
      txt(fmt(s.outsideTempC, 1) + ' \u00b0C', x + w, y + rh * 0.45, rh * 0.46, { weight: 600, align: 'right', color: p.fg });
      if (moving) drawMotorwayMiddle(x, y, w, rh);
      else {
      // fuel and AdBlue bars
      bar(x, y + rh * 1.0, w, rh * 0.8, 'fuel', s.fuel.pct, s.fuel.pct <= 10 ? p.amber : p.green);
      bar(x, y + rh * 1.9, w, rh * 0.8, 'adblue', s.adblue.pct, s.adblue.pct <= 10 ? (s.adblue.pct <= 3 ? p.red : p.amber) : p.blue);
      // air pressure C1 / C2 and coolant
      var low = Math.min(s.brakeAir.c1Bar, s.brakeAir.c2Bar) < 6.5;
      txt('Air', x, y + rh * 3.2, rh * 0.4, { color: p.dim });
      miniBar(x + w * 0.14, y + rh * 2.98, w * 0.34, rh * 0.18, s.brakeAir.c1Bar / 12.5, low ? p.red : p.green);
      miniBar(x + w * 0.14, y + rh * 3.26, w * 0.34, rh * 0.18, s.brakeAir.c2Bar / 12.5, low ? p.red : p.green);
      txt(fmt(s.brakeAir.c1Bar, 1) + ' | ' + fmt(s.brakeAir.c2Bar, 1) + ' bar', x + w, y + rh * 3.2, rh * 0.4, { align: 'right', color: low ? p.red : p.fg });
      TruckHMI.icons.draw(g, 'coolant', x + rh * 0.4, y + rh * 4.15, rh * 0.62 / k, { color: s.coolantC > 105 ? p.red : p.dim });
      miniBar(x + w * 0.14, y + rh * 4.05, w * 0.34, rh * 0.2, (s.coolantC - 40) / 80, s.coolantC > 105 ? p.red : p.green);
      txt(fmt(s.coolantC) + ' \u00b0C', x + w, y + rh * 4.15, rh * 0.42, { weight: 600, align: 'right', color: p.fg });
      }
      // cruise and cab temperature
      var acc = s.cruise.mode === 'acc';
      TruckHMI.icons.draw(g, 'acc', x + rh * 0.4, y + rh * 5.2, rh * 0.62 / k, { color: acc ? p.green : p.dim });
      txt(acc ? 'ACC ' + s.cruise.setKmh + ' \u00b7 gap ' + s.cruise.gap : 'ACC off', x + rh * 0.9, y + rh * 5.2, rh * 0.4, { color: acc ? p.green : p.dim });
      txt('Cab ' + fmt(s.derived.cabTempC, 1) + ' \u00b0C', x + w, y + rh * 5.2, rh * 0.4, { align: 'right', color: p.dim });
    }

    // the middle rows of the drive page in a motorway world: the compact ribbon on the left, fuel, AdBlue, the gap and the chips on the right
    function drawMotorwayMiddle(x, y, w, rh) {
      var ads = s.ads;
      var rw = w * 0.4;
      ui.roundRect(g, x, y + rh * 0.95, rw, rh * 4.05, rh * 0.18, { fill: p.panel2 });
      A.ribbon(g, p, s, x, y + rh * 0.95, rw, rh * 4.05);
      if (ads.lane.state === 'steering') A.chip(g, p, x + rw / 2, y + rh * 1.3, rh * 0.62, 'LKA steering', p.amber, 'center');
      else if (ads.laneChange !== 'none') A.chip(g, p, x + rw / 2, y + rh * 1.3, rh * 0.62, 'Lane change', p.fg, 'center');
      var cx0 = x + w * 0.45, cw = w * 0.55;
      bar(cx0, y + rh * 1.0, cw, rh * 0.8, 'fuel', s.fuel.pct, s.fuel.pct <= 10 ? p.amber : p.green);
      bar(cx0, y + rh * 1.9, cw, rh * 0.8, 'adblue', s.adblue.pct, s.adblue.pct <= 10 ? (s.adblue.pct <= 3 ? p.red : p.amber) : p.blue);
      var warn = s.driverSupport.aeb === 'warning' || s.driverSupport.aeb === 'braking';
      var holding = s.cruise.mode === 'acc' && A.lead(s) && !warn;
      txt(A.gapText(s), cx0, y + rh * 3.2, rh * 0.42, { weight: 600, color: warn ? p.red : holding ? p.green : s.cruise.mode === 'acc' ? p.fg : p.dim, maxW: cw });
      var cwd = 0;
      if (s.cruise.mode === 'acc') cwd = A.chip(g, p, cx0, y + rh * 4.15, rh * 0.7, 'Set ' + s.cruise.setKmh, p.green, 'left') + rh * 0.2;
      var wl = A.wipersLabel(s);
      if (wl) A.chip(g, p, cx0 + cwd, y + rh * 4.15, rh * 0.7, wl, p.fg, 'left');
    }

    function bar(x, y, w, h, icon, pct, color) {
      TruckHMI.icons.draw(g, icon, x + h * 0.5, y + h * 0.5, h * 0.9 / k, { color: color });
      var bx = x + h * 1.25;
      var bw = w - h * 1.25 - w * 0.2;
      ui.bar(g, bx, y + h * 0.18, bw, h * 0.64, pct / 100, { color: color, bg: p.panel2 });
      txt(fmt(pct) + ' %', x + w, y + h * 0.5, h * 0.78, { weight: 700, align: 'right', color: p.fg });
    }
    function miniBar(x, y, w, h, frac, color) { ui.bar(g, x, y, w, h, frac, { color: color, bg: p.panel2 }); }
  }

  // Tell-tale icons of the strip: [icon id, colour name, state function]. Dim when off, so the layout never moves.
  function drawTellTales(g, s, env, p, W, stripH) {
    var d = s.derived;
    var blink = d.blinkOn;
    var hz = s.lights.hazard;
    var pos = s.lights.switch === 'park' || s.lights.switch === 'low' || d.headLamp === 'low' || d.headLamp === 'high';
    var door = (s.body.doorL || s.body.doorR);
    var left = [
      ['indicator_left', p.green, blink && (s.lights.indicator === 'left' || hz)],
      ['beam_low', p.green, d.headLamp === 'low'],
      ['beam_high', p.blue, d.headLamp === 'high'],
      ['position', p.green, pos],
      ['fog_front', p.green, s.lights.fogFront],
      ['fog_rear', p.amber, s.lights.fogRear],
      ['hazard', p.red, blink && hz],
    ];
    var right = [
      ['park_brake', p.red, s.parkingBrake],
      ['brake_fault', p.red, Math.min(s.brakeAir.c1Bar, s.brakeAir.c2Bar) < 6.5],
      ['acc', p.green, s.cruise.mode === 'acc'],
      ['lka', s.driverSupport.lka === 'active' ? p.green : p.amber, s.driverSupport.lka !== 'off' && s.driverSupport.lka === 'active'],
      ['aeb', s.driverSupport.aeb === 'warning' || s.driverSupport.aeb === 'braking' ? p.red : p.amber, s.driverSupport.aeb === 'warning' || s.driverSupport.aeb === 'braking'],
      ['blind_spot', p.amber, s.driverSupport.bsd.left || s.driverSupport.bsd.right],
      ['retarder', p.amber, s.retarder > 0],
      ['door_open', p.red, door],
      ['indicator_right', p.green, blink && (s.lights.indicator === 'right' || hz)],
    ];
    var size = Math.min(stripH * 0.62, W * 0.46 / (right.length * 1.5));
    var gap = size * 0.5;
    var y = stripH * 0.5;
    var off = p.line;
    var lit = A.telltalesLit(s);
    left.forEach(function (t, i) {
      TruckHMI.icons.draw(g, t[0], size * 0.8 + i * (size + gap), y, size / env.pxPerMm, { color: lit || t[2] ? t[1] : off });
    });
    right.forEach(function (t, i) {
      TruckHMI.icons.draw(g, t[0], W - size * 0.8 - (right.length - 1 - i) * (size + gap), y, size / env.pxPerMm, { color: lit || t[2] ? t[1] : off });
    });
    // the engine telltale (derived.powerReduced) has its own place beside the right group, so the groups never move
    if (d.powerReduced || lit) TruckHMI.icons.draw(g, 'engine', W - size * 0.8 - right.length * (size + gap), y, size / env.pxPerMm, { color: p.amber });
  }

  TruckHMI.register(MOD);
})();
