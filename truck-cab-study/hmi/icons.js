// TruckHMI.icons: every tell-tale and switch-legend icon of DESIGN 14.4 as a small vector drawing (our own, no maker artwork).
// A classic script loaded after hmi-api.js. Each icon is drawn in a unit box (-1..1) with strokes of width 0.14.
//
//   TruckHMI.icons.ids              list of icon ids
//   TruckHMI.icons.has(id)
//   TruckHMI.icons.draw(g, id, x, y, size, {color, lineWidth}) -> boolean   centre x,y; `size` is the icon's full width in
//        the units of the canvas pixels divided by g.pxPerMm (so the screens give mm and the legend atlas gives px with pxPerMm 1).
(function (root) {
  'use strict';
  var TAU = Math.PI * 2;

  function line(g, pts) {
    g.beginPath();
    g.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.stroke();
  }
  function poly(g, pts, fill) {
    g.beginPath();
    g.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath();
    if (fill) g.fill(); else g.stroke();
  }
  function circle(g, x, y, r, fill) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    if (fill) g.fill(); else g.stroke();
  }
  function rect(g, x, y, w, h, fill) {
    g.beginPath();
    g.rect(x, y, w, h);
    if (fill) g.fill(); else g.stroke();
  }
  function arcs(g, x, y, r, a0, a1) {
    g.beginPath();
    g.arc(x, y, r, a0, a1);
    g.stroke();
  }

  // headlamp "D" with its flat side at x = fx and the bulge to the right; beams leave to the left
  function lampD(g, fx) {
    g.beginPath();
    g.moveTo(fx, -0.62);
    g.lineTo(fx, 0.62);
    g.arc(fx, 0, 0.62, Math.PI / 2, -Math.PI / 2, true);
    g.closePath();
    g.stroke();
  }
  function beams(g, slant, x0) {
    for (var i = -1; i <= 1; i++) {
      var y = i * 0.42;
      line(g, [x0, y, x0 - 0.5, y + slant]);
    }
  }
  function car(g, y) {
    // rear view of a car: body, roof and two wheels
    g.beginPath();
    g.moveTo(-0.7, y + 0.35);
    g.lineTo(-0.7, y);
    g.lineTo(-0.45, y - 0.35);
    g.lineTo(0.45, y - 0.35);
    g.lineTo(0.7, y);
    g.lineTo(0.7, y + 0.35);
    g.closePath();
    g.stroke();
    circle(g, -0.4, y + 0.38, 0.14, true);
    circle(g, 0.4, y + 0.38, 0.14, true);
  }
  function arrowHead(g, x, y, dx, dy, s) {
    var nx = -dy, ny = dx;
    poly(g, [x + dx * s, y + dy * s, x - dx * s * 0.2 + nx * s * 0.8, y - dy * s * 0.2 + ny * s * 0.8, x - dx * s * 0.2 - nx * s * 0.8, y - dy * s * 0.2 - ny * s * 0.8], true);
  }

  var ICONS = {
    blank: function () {},
    indicator_left: function (g) { poly(g, [-0.95, 0, -0.15, -0.75, -0.15, -0.32, 0.95, -0.32, 0.95, 0.32, -0.15, 0.32, -0.15, 0.75], true); },
    indicator_right: function (g) { g.scale(-1, 1); ICONS.indicator_left(g); },
    beam_low: function (g) { lampD(g, -0.05); beams(g, 0.22, -0.3); },
    beam_high: function (g) { lampD(g, -0.05); beams(g, 0, -0.3); },
    position: function (g) {
      circle(g, 0, 0, 0.3, false);
      for (var i = 0; i < 8; i++) {
        var a = i * TAU / 8;
        line(g, [Math.cos(a) * 0.55, Math.sin(a) * 0.55, Math.cos(a) * 0.9, Math.sin(a) * 0.9]);
      }
    },
    fog_front: function (g) {
      lampD(g, -0.05);
      beams(g, 0, -0.3);
      g.beginPath();
      g.moveTo(-0.62, -0.7);
      g.bezierCurveTo(-0.9, -0.35, -0.35, -0.2, -0.62, 0.1);
      g.bezierCurveTo(-0.9, 0.4, -0.35, 0.5, -0.62, 0.7);
      g.stroke();
    },
    fog_rear: function (g) { g.scale(-1, 1); ICONS.fog_front(g); },
    hazard: function (g) {
      poly(g, [0, -0.88, 0.92, 0.72, -0.92, 0.72], false);
      poly(g, [0, -0.38, 0.5, 0.46, -0.5, 0.46], false);
    },
    park_brake: function (g) {
      circle(g, 0, 0, 0.52, false);
      line(g, [-0.17, -0.3, -0.17, 0.32]);
      g.beginPath();
      g.moveTo(-0.17, -0.3);
      g.lineTo(0.05, -0.3);
      g.arc(0.05, -0.1, 0.2, -Math.PI / 2, Math.PI / 2);
      g.lineTo(-0.17, 0.1);
      g.stroke();
      arcs(g, 0, 0, 0.85, Math.PI * 0.72, Math.PI * 1.28);
      arcs(g, 0, 0, 0.85, -Math.PI * 0.28, Math.PI * 0.28);
    },
    brake_fault: function (g) {
      circle(g, 0, 0, 0.52, false);
      line(g, [0, -0.3, 0, 0.08]);
      circle(g, 0, 0.28, 0.07, true);
      arcs(g, 0, 0, 0.85, Math.PI * 0.72, Math.PI * 1.28);
      arcs(g, 0, 0, 0.85, -Math.PI * 0.28, Math.PI * 0.28);
    },
    adblue: function (g) {
      g.beginPath();
      g.moveTo(0, -0.9);
      g.bezierCurveTo(0.75, 0, 0.62, 0.88, 0, 0.88);
      g.bezierCurveTo(-0.62, 0.88, -0.75, 0, 0, -0.9);
      g.stroke();
      g.beginPath();
      g.moveTo(-0.34, 0.12);
      g.bezierCurveTo(-0.15, -0.08, 0, 0.3, 0.17, 0.1);
      g.bezierCurveTo(0.26, 0, 0.3, 0.05, 0.34, 0.1);
      g.stroke();
    },
    fuel: function (g) {
      rect(g, -0.62, -0.82, 0.78, 1.64, false);
      rect(g, -0.46, -0.66, 0.46, 0.5, false);
      g.beginPath();
      g.moveTo(0.16, -0.25);
      g.lineTo(0.55, -0.25);
      g.lineTo(0.55, 0.45);
      g.arc(0.72, 0.45, 0.17, Math.PI, 0, true);
      g.lineTo(0.89, -0.45);
      g.stroke();
      line(g, [-0.85, 0.82, 0.3, 0.82]);
    },
    engine: function (g) {
      rect(g, -0.5, -0.25, 1.0, 0.75, false);
      rect(g, -0.22, -0.52, 0.44, 0.27, false);
      line(g, [-0.5, 0, -0.8, 0, -0.8, 0.5, -0.5, 0.5]);
      line(g, [0.5, 0.05, 0.8, 0.05, 0.8, 0.45, 0.5, 0.45]);
      line(g, [-0.15, -0.52, -0.15, -0.72, 0.15, -0.72, 0.15, -0.52]);
    },
    coolant: function (g) {
      line(g, [-0.15, -0.8, -0.15, 0.2]);
      line(g, [0.15, -0.8, 0.15, 0.2]);
      line(g, [-0.15, -0.8, 0.15, -0.8]);
      circle(g, 0, 0.4, 0.3, false);
      line(g, [0, -0.5, 0, 0.3]);
      line(g, [0.3, -0.5, 0.55, -0.5]);
      line(g, [0.3, -0.2, 0.55, -0.2]);
      g.beginPath();
      g.moveTo(-0.9, 0.78);
      g.bezierCurveTo(-0.6, 0.55, -0.45, 1, -0.15, 0.78);
      g.stroke();
    },
    battery: function (g) {
      rect(g, -0.85, -0.45, 1.7, 1.05, false);
      rect(g, -0.6, -0.65, 0.3, 0.2, true);
      rect(g, 0.3, -0.65, 0.3, 0.2, true);
      line(g, [-0.55, 0.08, -0.15, 0.08]);
      line(g, [0.35, 0.08, 0.7, 0.08]);
      line(g, [0.525, -0.1, 0.525, 0.26]);
    },
    esc: function (g) {
      car(g, -0.25);
      g.beginPath();
      g.moveTo(-0.75, 0.55);
      g.bezierCurveTo(-0.4, 0.3, -0.1, 0.9, 0.25, 0.6);
      g.stroke();
      g.beginPath();
      g.moveTo(-0.3, 0.9);
      g.bezierCurveTo(0, 0.7, 0.2, 1, 0.55, 0.8);
      g.stroke();
    },
    esc_off: function (g) {
      ICONS.esc(g);
      g.lineWidth = 0.18;
      line(g, [-0.9, 0.9, 0.9, -0.9]);
    },
    diff_lock: function (g) {
      circle(g, -0.55, 0, 0.32, false);
      circle(g, 0.55, 0, 0.32, false);
      line(g, [-0.23, 0, 0.23, 0]);
      line(g, [-0.9, 0.62, 0.9, 0.62]);
      rect(g, -0.22, -0.78, 0.44, 0.34, true);
      arcs(g, 0, -0.78, 0.15, Math.PI, 0);
    },
    acc: function (g) {
      arcs(g, 0, 0.5, 0.95, Math.PI * 1.15, Math.PI * 1.85);
      arcs(g, 0, 0.5, 0.66, Math.PI * 1.15, Math.PI * 1.85);
      car(g, 0.35);
    },
    lka: function (g) {
      line(g, [-0.85, 0.85, -0.38, -0.85]);
      line(g, [0.85, 0.85, 0.38, -0.85]);
      rect(g, -0.22, -0.1, 0.44, 0.6, false);
      line(g, [-0.22, 0.12, 0.22, 0.12]);
    },
    aeb: function (g) {
      car(g, 0.3);
      line(g, [-0.5, -0.55, -0.7, -0.85]);
      line(g, [0, -0.6, 0, -0.95]);
      line(g, [0.5, -0.55, 0.7, -0.85]);
    },
    blind_spot: function (g) {
      g.beginPath();
      g.moveTo(-0.62, 0.7);
      g.lineTo(-0.62, -0.35);
      g.quadraticCurveTo(-0.62, -0.75, -0.3, -0.75);
      g.lineTo(0, -0.75);
      g.quadraticCurveTo(0.2, -0.75, 0.2, -0.35);
      g.lineTo(0.2, 0.7);
      g.closePath();
      g.stroke();
      arcs(g, 0.2, 0, 0.45, -Math.PI * 0.32, Math.PI * 0.32);
      arcs(g, 0.2, 0, 0.78, -Math.PI * 0.32, Math.PI * 0.32);
    },
    work_light: function (g) {
      poly(g, [-0.4, -0.85, 0.4, -0.85, 0.5, -0.35, -0.5, -0.35], false);
      line(g, [-0.35, -0.1, -0.7, 0.8]);
      line(g, [0, -0.1, 0, 0.85]);
      line(g, [0.35, -0.1, 0.7, 0.8]);
    },
    beacon: function (g) {
      g.beginPath();
      g.arc(0, 0.3, 0.5, Math.PI, 0);
      g.closePath();
      g.stroke();
      rect(g, -0.7, 0.3, 1.4, 0.3, false);
      line(g, [0, -0.5, 0, -0.9]);
      line(g, [-0.55, -0.3, -0.85, -0.55]);
      line(g, [0.55, -0.3, 0.85, -0.55]);
    },
    ride_height: function (g) {
      rect(g, -0.9, -0.15, 1.25, 0.55, false);
      circle(g, -0.55, 0.5, 0.17, true);
      circle(g, 0.05, 0.5, 0.17, true);
      line(g, [0.7, -0.62, 0.7, 0.62]);
      arrowHead(g, 0.7, -0.62, 0, -1, 0.3);
      arrowHead(g, 0.7, 0.62, 0, 1, 0.3);
    },
    ac: function (g) {
      for (var i = 0; i < 3; i++) {
        var a = i * Math.PI / 3;
        var c = Math.cos(a), s = Math.sin(a);
        line(g, [-c * 0.9, -s * 0.9, c * 0.9, s * 0.9]);
        for (var sign = -1; sign <= 1; sign += 2) {
          var bx = c * 0.62 * sign, by = s * 0.62 * sign;
          line(g, [bx - s * 0.22, by + c * 0.22, bx + s * 0.22, by - c * 0.22]);
        }
      }
    },
    recirc: function (g) {
      g.beginPath();
      g.moveTo(-0.85, 0.5);
      g.lineTo(-0.85, 0.05);
      g.quadraticCurveTo(-0.85, -0.55, -0.2, -0.55);
      g.lineTo(0.3, -0.55);
      g.quadraticCurveTo(0.85, -0.5, 0.85, 0.05);
      g.lineTo(0.85, 0.5);
      g.closePath();
      g.stroke();
      arcs(g, 0, -0.02, 0.3, -Math.PI * 0.2, Math.PI * 1.4);
      arrowHead(g, Math.cos(-Math.PI * 0.2) * 0.3, -0.02 + Math.sin(-Math.PI * 0.2) * 0.3, 0.9, 0.55, 0.22);
    },
    defrost: function (g) {
      poly(g, [-0.9, 0.35, -0.58, -0.55, 0.58, -0.55, 0.9, 0.35], false);
      for (var i = -1; i <= 1; i++) {
        var x = i * 0.38;
        g.beginPath();
        g.moveTo(x, 0.22);
        g.bezierCurveTo(x - 0.2, 0.05, x + 0.2, -0.1, x, -0.3);
        g.stroke();
      }
      line(g, [-0.7, 0.8, 0.7, 0.8]);
    },
    fan: function (g) {
      for (var i = 0; i < 3; i++) {
        g.save();
        g.rotate(i * TAU / 3);
        g.beginPath();
        g.moveTo(0, -0.1);
        g.bezierCurveTo(-0.55, -0.35, -0.5, -0.95, 0.1, -0.9);
        g.bezierCurveTo(0.35, -0.85, 0.3, -0.45, 0, -0.1);
        g.fill();
        g.restore();
      }
      circle(g, 0, 0, 0.1, true);
    },
    auto: function (g) {
      line(g, [-0.55, 0.75, 0, -0.75, 0.55, 0.75]);
      line(g, [-0.28, 0.2, 0.28, 0.2]);
      arcs(g, 0, 0.1, 0.98, Math.PI * 0.62, Math.PI * 0.92);
      arcs(g, 0, 0.1, 0.98, Math.PI * 0.08, Math.PI * 0.38);
    },
    seat_belt: function (g) {
      circle(g, 0, -0.62, 0.2, true);
      line(g, [-0.35, -0.3, 0.35, -0.3]);
      line(g, [0, -0.3, 0, 0.35]);
      line(g, [-0.3, 0.85, 0, 0.35, 0.3, 0.85]);
      g.lineWidth = 0.2;
      line(g, [-0.5, -0.25, 0.5, 0.45]);
    },
    door_open: function (g) {
      rect(g, -0.85, -0.8, 1.0, 1.6, false);
      poly(g, [0.15, -0.8, 0.9, -0.55, 0.9, 0.55, 0.15, 0.8], false);
      line(g, [0.45, -0.05, 0.62, -0.05]);
    },
    retarder: function (g) {
      circle(g, 0, 0, 0.62, false);
      circle(g, 0, 0, 0.22, false);
      for (var i = 0; i < 8; i++) {
        var a = i * TAU / 8 + 0.2;
        line(g, [Math.cos(a) * 0.32, Math.sin(a) * 0.32, Math.cos(a) * 0.52, Math.sin(a) * 0.52]);
      }
      arcs(g, 0, 0, 0.9, Math.PI * 0.75, Math.PI * 1.25);
      arcs(g, 0, 0, 0.9, -Math.PI * 0.25, Math.PI * 0.25);
    },
    start_stop: function (g) {
      arcs(g, 0, 0.1, 0.62, -Math.PI * 0.32, Math.PI * 1.32);
      line(g, [0, -0.85, 0, -0.1]);
    },
    // --- legend icons of the static switch caps (our own neutral pictograms) ---
    phone: function (g) {
      poly(g, [-0.5, -0.85, -0.1, -0.85, 0.05, -0.35, -0.25, -0.1, 0.25, 0.4, 0.5, 0.15, 1.0, 0.3, 1.0, 0.7, 0.6, 0.9, 0.1, 0.8, -0.4, 0.4, -0.8, -0.2], false);
    },
    camera: function (g) {
      rect(g, -0.85, -0.45, 1.7, 1.15, false);
      poly(g, [-0.35, -0.45, -0.2, -0.75, 0.2, -0.75, 0.35, -0.45], false);
      circle(g, 0, 0.13, 0.38, false);
    },
    display: function (g) {
      rect(g, -0.9, -0.65, 1.8, 1.1, false);
      line(g, [-0.35, 0.8, 0.35, 0.8]);
      line(g, [0, 0.45, 0, 0.8]);
    },
    setup: function (g) {
      circle(g, 0, 0, 0.3, false);
      for (var i = 0; i < 8; i++) {
        var a = i * TAU / 8;
        line(g, [Math.cos(a) * 0.5, Math.sin(a) * 0.5, Math.cos(a) * 0.85, Math.sin(a) * 0.85]);
      }
      circle(g, 0, 0, 0.55, false);
    },
    radio: function (g) {
      circle(g, -0.35, 0.55, 0.12, true);
      line(g, [-0.35, 0.55, 0.35, -0.8]);
      arcs(g, -0.35, 0.55, 0.45, -Math.PI * 0.55, -Math.PI * 0.05);
      arcs(g, -0.35, 0.55, 0.85, -Math.PI * 0.55, -Math.PI * 0.05);
    },
    media: function (g) {
      circle(g, -0.4, 0.5, 0.28, true);
      line(g, [-0.12, 0.5, -0.12, -0.7, 0.75, -0.9, 0.75, 0.2]);
      circle(g, 0.45, 0.2, 0.28, true);
    },
    traffic: function (g) {
      poly(g, [0, -0.85, 0.9, 0.75, -0.9, 0.75], false);
      line(g, [0, -0.3, 0, 0.25]);
      circle(g, 0, 0.5, 0.06, true);
    },
    navi: function (g) {
      poly(g, [0, -0.9, 0.55, 0.8, 0, 0.45, -0.55, 0.8], false);
    },
    seat_heat: function (g) {
      poly(g, [-0.6, -0.85, -0.1, -0.85, 0.05, 0.1, 0.8, 0.1, 0.8, 0.5, -0.4, 0.5], false);
      line(g, [0.1, 0.85, 0.8, 0.85]);
      line(g, [-0.55, 0.75, -0.5, 0.6]);
    },
    seat_heat_r: function (g) { g.scale(-1, 1); ICONS.seat_heat(g); },
    rear_heat: function (g) {
      rect(g, -0.9, -0.55, 1.8, 1.1, false);
      for (var i = -1; i <= 1; i++) arcs(g, i * 0.5, 0.15, 0.2, Math.PI, Math.PI * 2);
      line(g, [-0.9, 0.35, 0.9, 0.35]);
    },
    mirror_heat: function (g) {
      poly(g, [-0.85, -0.5, 0.35, -0.5, 0.85, -0.1, 0.85, 0.5, -0.85, 0.5], false);
      arcs(g, 0, 0.0, 0.3, Math.PI, Math.PI * 2);
      line(g, [-0.3, 0.2, 0.3, 0.2]);
    },
    cab_light: function (g) {
      arcs(g, 0, -0.15, 0.55, Math.PI * 0.8, Math.PI * 2.2);
      line(g, [-0.3, 0.7, 0.3, 0.7]);
      line(g, [-0.22, 0.45, 0.22, 0.45]);
      line(g, [0, -0.95, 0, -0.85]);
    },
    aux_heat: function (g) {
      for (var i = -1; i <= 1; i++) {
        line(g, [i * 0.5, 0.8, i * 0.5 + 0.18, 0.3, i * 0.5 - 0.18, -0.2, i * 0.5, -0.8]);
      }
    },
    trailer: function (g) {
      rect(g, -0.4, -0.6, 1.3, 1.0, false);
      line(g, [-0.4, 0.2, -0.9, 0.2]);
      circle(g, 0.1, 0.65, 0.18, false);
      circle(g, 0.65, 0.65, 0.18, false);
    },
    pto: function (g) {
      circle(g, -0.3, 0, 0.45, false);
      for (var i = 0; i < 6; i++) {
        var a = i * TAU / 6;
        line(g, [-0.3 + Math.cos(a) * 0.45, Math.sin(a) * 0.45, -0.3 + Math.cos(a) * 0.65, Math.sin(a) * 0.65]);
      }
      line(g, [0.15, 0, 0.9, 0]);
      line(g, [0.65, -0.25, 0.65, 0.25]);
    },
    hill_hold: function (g) {
      poly(g, [-0.9, 0.75, -0.9, 0.35, 0.3, -0.7, 0.9, -0.7, 0.9, 0.75], false);
      line(g, [-0.15, 0.1, -0.15, -0.3]);
      line(g, [0.25, 0.1, 0.25, -0.3]);
      line(g, [-0.15, -0.1, 0.25, -0.1]);
    },
    exhaust_brake: function (g) {
      rect(g, -0.9, -0.3, 1.2, 0.6, false);
      line(g, [0.3, -0.3, 0.9, -0.55]);
      line(g, [0.3, 0.3, 0.9, 0.55]);
      line(g, [-0.5, -0.3, -0.5, 0.3]);
    },
    eco: function (g) {
      arcs(g, 0, 0.1, 0.8, Math.PI * 0.1, Math.PI * 0.9);
      line(g, [-0.65, 0.6, 0, -0.6, 0.65, 0.6]);
      line(g, [0, -0.6, 0, 0.75]);
    },
    lift_axle: function (g) {
      line(g, [-0.9, 0.4, 0.9, 0.4]);
      circle(g, -0.4, 0.4, 0.3, false);
      circle(g, 0.4, 0.4, 0.3, false);
      line(g, [0, -0.2, 0, -0.9]);
      line(g, [-0.3, -0.6, 0, -0.9, 0.3, -0.6]);
    },
    kneel: function (g) {
      poly(g, [-0.9, 0.2, -0.6, -0.3, 0.5, -0.3, 0.9, 0.2], false);
      circle(g, -0.45, 0.4, 0.22, false);
      circle(g, 0.45, 0.4, 0.22, false);
      line(g, [0, 0.9, 0, 0.55]);
      line(g, [-0.2, 0.7, 0, 0.9, 0.2, 0.7]);
    },
    speed_limit: function (g) {
      circle(g, 0, 0, 0.85, false);
      line(g, [-0.35, 0.3, 0.05, -0.35, 0.35, 0.3]);
      line(g, [-0.2, 0.05, 0.2, 0.05]);
    },
    arrow_up: function (g) { poly(g, [0, -0.75, 0.7, 0.2, 0.25, 0.2, 0.25, 0.75, -0.25, 0.75, -0.25, 0.2, -0.7, 0.2], false); },
    arrow_down: function (g) { g.scale(1, -1); ICONS.arrow_up(g); },
    arrow_left: function (g) { g.rotate(-Math.PI / 2); ICONS.arrow_up(g); },
    arrow_right: function (g) { g.rotate(Math.PI / 2); ICONS.arrow_up(g); },
    ok: function (g) {
      circle(g, 0, 0, 0.8, false);
      line(g, [-0.38, 0.02, -0.1, 0.32, 0.42, -0.3]);
    },
    back: function (g) {
      line(g, [-0.7, -0.15, 0.3, -0.15, 0.7, 0.2, 0.7, 0.6]);
      poly(g, [-0.7, -0.15, -0.25, -0.55, -0.25, 0.25], true);
    },
    set_plus: function (g) {
      line(g, [-0.7, 0, 0.7, 0]);
      line(g, [0, -0.7, 0, 0.7]);
    },
    set_minus: function (g) { line(g, [-0.7, 0, 0.7, 0]); },
    resume: function (g) {
      arcs(g, 0, 0, 0.75, Math.PI * 0.15, Math.PI * 1.75);
      poly(g, [0.55, -0.3, 0.95, 0.25, 0.2, 0.15], true);
    },
    gap: function (g) {
      rect(g, -0.85, 0.2, 0.8, 0.55, false);
      rect(g, 0.15, 0.2, 0.7, 0.55, false);
      line(g, [-0.85, -0.35, 0.85, -0.35]);
      line(g, [-0.85, -0.6, -0.85, -0.1]);
      line(g, [0.85, -0.6, 0.85, -0.1]);
    },
    window_up: function (g) {
      poly(g, [-0.8, 0.75, -0.8, -0.1, -0.35, -0.75, 0.8, -0.75, 0.8, 0.75], false);
      line(g, [0, 0.45, 0, -0.3]);
      line(g, [-0.3, 0, 0, -0.3, 0.3, 0]);
    },
    window_down: function (g) {
      poly(g, [-0.8, 0.75, -0.8, -0.1, -0.35, -0.75, 0.8, -0.75, 0.8, 0.75], false);
      line(g, [0, -0.45, 0, 0.3]);
      line(g, [-0.3, 0, 0, 0.3, 0.3, 0]);
    },
    lock: function (g) {
      rect(g, -0.6, -0.1, 1.2, 0.85, false);
      arcs(g, 0, -0.1, 0.38, Math.PI, 0);
      circle(g, 0, 0.3, 0.1, true);
    },
    mirror_select: function (g) {
      poly(g, [-0.85, 0.4, -0.85, -0.45, -0.3, -0.7, 0.85, -0.7, 0.85, 0.4], false);
      line(g, [-0.25, 0.75, -0.25, 0.4]);
      line(g, [0.25, 0.75, 0.25, 0.4]);
      rect(g, -0.55, -0.35, 0.35, 0.3, true);
    },
  };

  var ids = Object.keys(ICONS);

  function draw(g, id, x, y, size, o) {
    var fn = ICONS[id];
    if (!fn) return false;
    o = o || {};
    var px = size * (g.pxPerMm || 1);
    g.save();
    g.translate(x, y);
    g.scale(px / 2, px / 2);
    g.strokeStyle = o.color || '#ffffff';
    g.fillStyle = o.color || '#ffffff';
    g.lineWidth = o.lineWidth || 0.14;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    fn(g);
    g.restore();
    return true;
  }

  var hmi = root.TruckHMI;
  if (!hmi) throw new Error('icons.js needs hmi-api.js to be loaded first');
  hmi.icons = { ids: ids, has: function (id) { return Object.prototype.hasOwnProperty.call(ICONS, id); }, draw: draw };
})(typeof window !== 'undefined' ? window : globalThis);
