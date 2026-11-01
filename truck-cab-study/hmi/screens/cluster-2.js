// Instrument cluster, software variant 2 "Focused" (DESIGN 14.2): a large digital speed, rpm as a thin arc, a driver-support
// ribbon (lane lines, lead vehicle, gap bars) and one contextual card for the top warning. Our own neutral visual language.
// In a motorway world (DESIGN 26.12) the ribbon shows three lanes, the lead vehicle and the lane-keeping state, and the speed limit,
// the wipers and the start-up sequence appear; with world.kind 'yard' the screen draws what it drew before the moving world.
// Edit this file and press Cmd-R to see the change; no build step.
(function () {
  'use strict';
  var ui = TruckHMI.ui;
  var A = TruckHMI.assist;

  var MOD = {
    apiVersion: 1,
    id: 'cluster-2',
    region: 'cluster',
    variant: 2,
    title: 'Focused',
    shows: ['speed', 'rpm', 'gear', 'fuel', 'adblue', 'range', 'outsideTemp', 'clock', 'warnings', 'driverSupport', 'telltales', 'cruise', 'brakeAir', 'coolant', 'assist'],
    reads: {
      speedKmh: 0.5, rpm: 10, 'derived.gearLabel': null, 'fuel.pct': 0.5, 'adblue.pct': 0.5, 'derived.rangeKm': 1,
      outsideTempC: 0.5, 'derived.clockMin': null, 'derived.warnings': null, driverSupport: null, lights: null,
      'derived.blinkOn': null, 'derived.headLamp': null, parkingBrake: null, retarder: null, cruise: null,
      brakeAir: null, coolantC: 1, body: null,
      'world.kind': null, 'ads.lead.present': null, 'ads.lead.distanceM': 1, 'ads.lead.speedKmh': 0.5, 'ads.lead.ttcS': 0.25,
      'ads.lane.offsetM': 0.05, 'ads.lane.state': null, 'ads.lane.side': null, 'ads.egoLane': null, 'ads.laneChange': null,
      'ads.speedLimitKmh': null, 'derived.powerReduced': null, 'derived.wipersAuto': null, 'wipers.mode': null, 'derived.ignitionAgeS': 0.05,
    },
    draw: draw,
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(min) { return pad(Math.floor(min / 60)) + ':' + pad(min % 60); }
  function fmt(n, d) { return Number(n).toFixed(d === undefined ? 0 : d); }

  function draw(g, s, env) {
    var p = TruckHMI.palette(env.night);
    var W = env.w, H = env.h, k = env.pxPerMm;
    var d = s.derived;
    var moving = A.isMotorway(s);
    var booting = A.startup(s);
    var sw = A.sweep(s);
    var rpm = booting ? sw * 2600 : s.rpm;
    var speed = booting ? Math.round(sw * 120) : s.speedKmh;
    function txt(str, x, y, px, o) { o = o || {}; o.sizeMm = px / k; return ui.text(g, str, x, y, o); }

    g.fillStyle = p.bg;
    g.fillRect(0, 0, W, H);

    // ---- speed block with the rpm arc ----
    var r = Math.min(H * 0.4, W * 0.19);
    var cx = W * 0.07 + r;
    var cy = H * 0.47;
    ui.arc(g, cx, cy, r, -135, 135, { width: r * 0.05, color: p.panel2, cap: 'round' });
    var frac = Math.max(0, Math.min(1, rpm / 2600));
    var rpmColor = rpm > 2200 ? p.red : rpm >= 1000 && rpm <= 1500 ? p.green : p.accent;
    if (frac > 0.005) ui.arc(g, cx, cy, r, -135, -135 + 270 * frac, { width: r * 0.05, color: rpmColor, cap: 'round' });
    txt('r/min ' + fmt(rpm), cx, cy + r * 0.88, r * 0.12, { align: 'center', color: p.dim });
    txt(fmt(speed), cx, cy - r * 0.05, r * 0.66, { weight: 700, align: 'center', color: A.overLimit(s) ? p.amber : p.fg });
    txt('km/h', cx, cy + r * 0.42, r * 0.14, { align: 'center', color: p.dim });
    if (moving && s.ads.speedLimitKmh > 0) A.limitDisc(g, p, cx + r * 0.58, cy - r * 0.58, r * 0.15, s.ads.speedLimitKmh);
    txt(d.gearLabel, cx, cy - r * 0.62, r * 0.2, { weight: 700, align: 'center', color: p.accent });

    // ---- cruise chip under the speed ----
    var acc = s.cruise.mode === 'acc';
    var chipY = H * 0.9;
    TruckHMI.icons.draw(g, 'acc', cx - r * 0.55, chipY, r * 0.2 / k, { color: acc ? p.green : p.dim });
    txt(acc ? 'Set ' + s.cruise.setKmh : 'Cruise off', cx - r * 0.38, chipY, r * 0.15, { weight: 600, color: acc ? p.green : p.dim });
    for (var gI = 1; gI <= 5; gI++) {
      ui.roundRect(g, cx + r * 0.42 + gI * r * 0.1, chipY - r * 0.04 - gI * r * 0.025, r * 0.07, r * 0.08 + gI * r * 0.05, r * 0.01, { fill: acc && gI <= s.cruise.gap ? p.green : p.panel2 });
    }

    // ---- driver-support ribbon ----
    var rx = W * 0.4, ry = H * 0.08, rw = W * 0.31, rh = H * 0.74;
    ui.roundRect(g, rx, ry, rw, rh, rw * 0.04, { fill: p.panel, stroke: p.line, lineWidth: Math.max(1, k * 0.3) });
    if (moving) drawMotorwayRibbon(rx, ry, rw, rh); else drawRibbon(rx, ry, rw, rh);

    // ---- contextual card ----
    var cardX = W * 0.735, cardW = W * 0.245;
    var top = d.warnings[0];
    var alert = s.driverSupport.alert;
    var card = alert || top;
    if (card) {
      var col = card.level === 'red' ? p.red : card.level === 'amber' ? p.amber : p.blue;
      var cardH = H * 0.3;
      ui.roundRect(g, cardX, ry, cardW, cardH, cardW * 0.05, { fill: col });
      var wid = A.cardIcon(card.id);
      TruckHMI.icons.draw(g, wid, cardX + cardW * 0.14, ry + cardH * 0.34, cardH * 0.36 / k, { color: '#1b0b00' });
      txt(card.level === 'red' ? 'WARNING' : card.level === 'amber' ? 'ATTENTION' : 'INFO', cardX + cardW * 0.3, ry + cardH * 0.2, cardH * 0.1, { weight: 700, color: '#1b0b00' });
      wrapText(card.text, cardX + cardW * 0.06, ry + cardH * 0.64, cardW * 0.88, cardH * 0.13, '#1b0b00');
      if (d.warnings.length + (alert ? 1 : 0) > 1) txt('+' + (d.warnings.length + (alert ? 1 : 0) - 1) + ' more', cardX + cardW * 0.94, ry + cardH * 0.9, cardH * 0.1, { align: 'right', color: '#1b0b00' });
    } else {
      ui.roundRect(g, cardX, ry, cardW, H * 0.3, cardW * 0.05, { fill: p.panel, stroke: p.line, lineWidth: Math.max(1, k * 0.3) });
      TruckHMI.icons.draw(g, 'seat_belt', cardX + cardW * 0.5, ry + H * 0.12, H * 0.14 / k, { color: p.dim });
      txt('No messages', cardX + cardW * 0.5, ry + H * 0.25, H * 0.055, { align: 'center', color: p.dim });
    }

    // ---- system chips under the card ----
    var chips = [
      ['lka', 'LKA ' + s.driverSupport.lka, s.driverSupport.lka === 'active' ? p.green : p.dim],
      ['lka', 'LDW ' + (s.driverSupport.ldw ? 'on' : 'off'), s.driverSupport.ldw ? p.fg : p.dim],
      ['aeb', 'AEB ' + s.driverSupport.aeb, s.driverSupport.aeb === 'ready' ? p.fg : s.driverSupport.aeb === 'off' ? p.dim : p.red],
      ['blind_spot', 'BSD ' + (s.driverSupport.bsd.left || s.driverSupport.bsd.right ? (s.driverSupport.bsd.left ? 'left' : 'right') : 'clear'), s.driverSupport.bsd.left || s.driverSupport.bsd.right ? p.amber : p.dim],
    ];
    var rowStep = moving ? H * 0.08 : H * 0.1;
    var row0 = moving ? H * 0.43 : H * 0.44;
    if (moving && s.ads.lane.state === 'steering') chips[0] = ['lka', 'LKA steering', p.amber];
    chips.forEach(function (c, i) {
      var y = row0 + i * rowStep;
      TruckHMI.icons.draw(g, c[0], cardX + H * 0.04, y, H * 0.075 / k, { color: c[2] });
      txt(c[1], cardX + H * 0.1, y, H * 0.058, { color: c[2], maxW: cardW - H * 0.1 });
    });
    var wipers = moving ? A.wipersLabel(s) : null;
    if (wipers) A.chip(g, p, cardX, row0 + chips.length * rowStep, H * 0.062, wipers, p.fg, 'left');

    // ---- bottom strip: tell-tales, bars, range, clock ----
    var by = H * 0.935;
    var tt = [
      ['indicator_left', p.green, d.blinkOn && (s.lights.indicator === 'left' || s.lights.hazard)],
      ['beam_low', p.green, d.headLamp === 'low'],
      ['beam_high', p.blue, d.headLamp === 'high'],
      ['position', p.green, s.lights.switch === 'park' || s.lights.switch === 'low' || d.headLamp === 'low' || d.headLamp === 'high'],
      ['fog_front', p.green, s.lights.fogFront],
      ['hazard', p.red, d.blinkOn && s.lights.hazard],
      ['park_brake', p.red, s.parkingBrake],
      ['brake_fault', p.red, Math.min(s.brakeAir.c1Bar, s.brakeAir.c2Bar) < 6.5],
      ['retarder', p.amber, s.retarder > 0],
      ['door_open', p.red, s.body.doorL || s.body.doorR],
      ['indicator_right', p.green, d.blinkOn && (s.lights.indicator === 'right' || s.lights.hazard)],
    ];
    var ts = H * 0.07;
    var tx0 = W * 0.4;
    var slot = W * 0.58 / tt.length;
    var lit = A.telltalesLit(s);
    tt.forEach(function (t, i) {
      TruckHMI.icons.draw(g, t[0], tx0 + i * slot + ts / 2, by, ts / k, { color: lit || t[2] ? t[1] : p.line });
    });
    // the engine telltale (derived.powerReduced) has its own place after the row, so the row never moves
    if (d.powerReduced || lit) TruckHMI.icons.draw(g, 'engine', tx0 + tt.length * slot + ts / 2, by, ts / k, { color: p.amber });
    // fuel / AdBlue / range / outside / clock column (left of the speed block would crowd it, so it sits above the strip)
    var colX = W * 0.735;
    var colY = H * 0.84;
    txt(clock(d.clockMin), W * 0.98, H * 0.065, H * 0.07, { weight: 600, align: 'right', color: p.fg });
    TruckHMI.icons.draw(g, 'fuel', colX + H * 0.03, colY - H * 0.02, H * 0.06 / k, { color: s.fuel.pct <= 10 ? p.amber : p.green });
    ui.bar(g, colX + H * 0.075, colY - H * 0.045, cardW * 0.3, H * 0.05, s.fuel.pct / 100, { color: s.fuel.pct <= 10 ? p.amber : p.green, bg: p.panel2 });
    txt(fmt(s.fuel.pct) + '%', colX + H * 0.075 + cardW * 0.32, colY - H * 0.02, H * 0.05, { color: p.fg });
    TruckHMI.icons.draw(g, 'adblue', colX + H * 0.03, colY + H * 0.045, H * 0.06 / k, { color: s.adblue.pct <= 10 ? p.amber : p.blue });
    ui.bar(g, colX + H * 0.075, colY + H * 0.02, cardW * 0.3, H * 0.05, s.adblue.pct / 100, { color: s.adblue.pct <= 10 ? p.amber : p.blue, bg: p.panel2 });
    txt(fmt(s.adblue.pct) + '%', colX + H * 0.075 + cardW * 0.32, colY + H * 0.045, H * 0.05, { color: p.fg });
    txt(fmt(d.rangeKm) + ' km', W * 0.98, colY - H * 0.02, H * 0.052, { weight: 600, align: 'right', color: p.fg });
    txt(fmt(s.outsideTempC, 1) + ' \u00b0C', W * 0.98, colY + H * 0.045, H * 0.052, { align: 'right', color: p.fg });
    txt('Air ' + fmt(Math.min(s.brakeAir.c1Bar, s.brakeAir.c2Bar), 1) + ' bar \u00b7 ' + fmt(s.coolantC) + ' \u00b0C', W * 0.02, H * 0.065, H * 0.052, { color: p.dim });
    txt(MOD.title, W * 0.02, H * 0.97, H * 0.04, { color: p.line });

    function wrapText(str, x, y, w, px, color) {
      var words = String(str).split(' ');
      var lines = [];
      var cur = '';
      g.font = '700 ' + px + 'px ' + TruckHMI.fonts.sans;
      words.forEach(function (wd) {
        var next = cur ? cur + ' ' + wd : wd;
        if (cur && g.measureText(next).width > w) { lines.push(cur); cur = wd; } else cur = next;
      });
      if (cur) lines.push(cur);
      lines.slice(0, 3).forEach(function (line, i) { txt(line, x, y + i * px * 1.25, px, { weight: 700, color: color }); });
    }

    // the motorway ribbon of 26.12: three lanes, the lead vehicle at its distance, the lane-keeping state
    function drawMotorwayRibbon(x, y, w, h) {
      var ads = s.ads;
      var lka = s.driverSupport.lka;
      A.ribbon(g, p, s, x, y, w, h, 0.27);
      txt(A.gapText(s), x + w * 0.5, y + h * 0.05, h * 0.06, { weight: 600, align: 'center', color: s.cruise.mode === 'acc' ? p.fg : p.dim, maxW: w * 0.9 });
      var line2 = ads.laneChange !== 'none' ? 'Lane change' : ads.lane.state === 'steering' ? 'LKA steering' : 'Lane ' + (lka === 'active' ? 'kept' : lka);
      txt(line2, x + w * 0.5, y + h * 0.1, h * 0.045, { align: 'center', color: ads.lane.state === 'steering' ? p.amber : lka === 'active' ? p.green : lka === 'standby' ? p.dim : p.line });
      var l = A.lead(s);
      if (l) {
        txt(Math.round(l.speed) + ' km/h', x + w * 0.5, y + h * 0.15, h * 0.04, { align: 'center', color: p.dim });
        if (l.ttc < 8) txt('TTC ' + fmt(l.ttc, 1) + ' s', x + w * 0.5, y + h * 0.2, h * 0.04, { align: 'center', color: s.driverSupport.aeb === 'warning' || s.driverSupport.aeb === 'braking' ? p.red : p.amber });
      }
    }

    // lane lines in perspective, lead vehicle at the gap distance, ego vehicle at the bottom
    function drawRibbon(x, y, w, h) {
      var lka = s.driverSupport.lka;
      var laneColor = lka === 'active' ? p.green : lka === 'standby' ? p.dim : p.line;
      var vx = x + w / 2, vy = y + h * 0.16;
      var bl = x + w * 0.12, br = x + w * 0.88, by2 = y + h * 0.95;
      var spread = 0.26;
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.strokeStyle = laneColor;
      g.lineWidth = Math.max(2, w * 0.016);
      g.lineCap = 'round';
      [[vx - w * spread * 0.18, vy, bl, by2], [vx + w * spread * 0.18, vy, br, by2]].forEach(function (l) {
        g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke();
      });
      // dashed centre marks
      g.strokeStyle = p.line;
      g.lineWidth = Math.max(1, w * 0.01);
      for (var i = 0; i < 6; i++) {
        var t0 = 0.12 + i * 0.15, t1 = t0 + 0.07;
        g.beginPath();
        g.moveTo(vx, vy + (by2 - vy) * t0);
        g.lineTo(vx, vy + (by2 - vy) * t1);
        g.stroke();
      }
      // blind-spot hints on the lane edges
      if (s.driverSupport.bsd.left) { g.strokeStyle = p.amber; g.lineWidth = w * 0.03; g.beginPath(); g.moveTo(bl + w * 0.02, by2 - h * 0.55); g.lineTo(bl + w * 0.04, by2); g.stroke(); }
      if (s.driverSupport.bsd.right) { g.strokeStyle = p.amber; g.lineWidth = w * 0.03; g.beginPath(); g.moveTo(br - w * 0.02, by2 - h * 0.55); g.lineTo(br - w * 0.04, by2); g.stroke(); }
      // lead vehicle: nearer for small gaps; hidden with cruise off
      if (acc) {
        var t = 0.22 + (6 - s.cruise.gap) * 0.1;
        var lx = vx, ly = vy + (by2 - vy) * t, lw = w * (0.08 + 0.2 * t);
        var warn = s.driverSupport.aeb === 'warning' || s.driverSupport.aeb === 'braking';
        ui.roundRect(g, lx - lw / 2, ly - lw * 0.42, lw, lw * 0.5, lw * 0.1, { fill: warn ? p.red : p.fg });
        ui.roundRect(g, lx - lw * 0.38, ly - lw * 0.62, lw * 0.76, lw * 0.26, lw * 0.08, { fill: warn ? p.red : p.dim });
      }
      // ego vehicle
      var ew = w * 0.22, ex = vx, ey = y + h * 0.88;
      ui.roundRect(g, ex - ew / 2, ey - ew * 0.5, ew, ew * 0.9, ew * 0.14, { fill: p.accent });
      ui.roundRect(g, ex - ew * 0.34, ey - ew * 0.72, ew * 0.68, ew * 0.3, ew * 0.1, { fill: p.panel2 });
      g.restore();
      txt(acc ? 'Gap ' + s.cruise.gap : 'Cruise off', x + w * 0.5, y + h * 0.07, h * 0.06, { weight: 600, align: 'center', color: acc ? p.fg : p.dim });
      txt('Lane ' + (lka === 'active' ? 'kept' : lka), x + w * 0.5, y + h * 0.13, h * 0.05, { align: 'center', color: laneColor });
    }
  }

  TruckHMI.register(MOD);
})();
