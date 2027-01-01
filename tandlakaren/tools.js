// The dentist's instruments. Tip at the group origin, handle along +Z and slightly down towards the hand.
// Local building axis: +Y runs from the tip up the handle; `rig` then turns that axis towards the dentist.
import * as THREE from "three";

// Instruments are drawn in the front slice of the depth range: they keep their own depth order but never
// disappear into teeth, gums or lips, so the player can always see what the tip is doing.
const std = o => {
  const m = new THREE.MeshStandardMaterial(o);
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n gl_Position.z = gl_Position.z * .06 - .94 * gl_Position.w;"); };
  m.customProgramCacheKey = () => "tand-tool"; return m;
};
const mats = {};
const mat = (k, o) => mats[k] || (mats[k] = std(o));
const steel = () => mat("steel", { color: "#d5dade", metalness: 1, roughness: .2 });
const satin = () => mat("satin", { color: "#aab2b8", metalness: 1, roughness: .42 });
const dark = () => mat("dark", { color: "#30363b", metalness: .2, roughness: .5 });
const white = () => mat("white", { color: "#f1f3f1", metalness: 0, roughness: .3 });
const rubber = c => mat("r" + c, { color: c, metalness: 0, roughness: .55 });

function merge(list) { // same-material parts become one draw call
  const p = [], n = [], idx = []; let b = 0;
  for (const g of list) { const P = g.attributes.position, N = g.attributes.normal; p.push(...P.array); n.push(...N.array); if (g.index) for (const i of g.index.array) idx.push(i + b); else for (let i = 0; i < P.count; i++) idx.push(i + b); b += P.count; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setIndex(idx); return g;
}
const lathe = (pts, seg = 20) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); // [radius, y] from tip to hand
const tube = (pts, r, seg = 24, rs = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, rs);
const taperTube = (pts, r0, r1, seg = 26, rs = 8) => {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, seg, 1, rs), P = g.attributes.position, q = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { const t = Math.floor(i / (rs + 1)) / seg, r = r0 + (r1 - r0) * t; c.getPointAt(t, q); P.setXYZ(i, q.x + (P.getX(i) - q.x) * r, q.y + (P.getY(i) - q.y) * r, q.z + (P.getZ(i) - q.z) * r); }
  g.computeVertexNormals(); return g;
};
const knurl = (y0, y1, r, n = 9) => { const l = []; for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * i / (n - 1), g = new THREE.TorusGeometry(r, .022, 5, 18); g.rotateX(Math.PI / 2); g.translate(0, y, 0); l.push(g); } return l; };
// Slim double-ended hand instrument handle between y0 and y1
const handle = (y0, y1, r = .24) => [lathe([[.07, y0 - .5], [.09, y0 - .3], [r * .8, y0], [r, y0 + .25], [r, y1 - .25], [r * .8, y1], [.09, y1 + .3], [0, y1 + .4]]), ...knurl(y0 + .5, y0 + 2.6, r)];
const ring = (y, r, c) => [merge([lathe([[r - .02, y - .16], [r + .035, y - .12], [r + .035, y + .12], [r - .02, y + .16]], 20)]), rubber(c)];

const glowTexture = (() => { let t; return () => {
  if (t) return t; const n = 64, d = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) { const x = (i % n + .5) / n * 2 - 1, y = (Math.floor(i / n) + .5) / n * 2 - 1, v = Math.max(0, 1 - Math.hypot(x, y)) ** 2.2; d.set([255, 255, 255, v * 255], i * 4); }
  t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}; })();
const glow = (color, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: 0 })); s.scale.setScalar(size); return s; };

// A handful of droplets flying away from (or towards) the tip.
function spray(n, color, size) {
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), std({ color, roughness: .1, transparent: true, opacity: .65 }), n), O = new THREE.Object3D(), a = [];
  for (let i = 0; i < n; i++) a.push({ t: Math.random(), x: 0, y: 0, z: 0 }); m.visible = false; m.frustumCulled = false;
  m.userData.step = (dt, on, f) => { m.visible = on; if (!on) return; a.forEach((p, i) => { p.t += dt * 3.2; if (p.t > 1) { p.t %= 1; p.x = Math.random() - .5; p.y = Math.random() - .5; p.z = Math.random() - .5; } f(O.position, p); O.scale.setScalar(size * (1 - p.t * .6)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; };
  return m;
}

// Planar mirror: the scene is rendered from the eye's mirror image, cropped to the glass so that the small disc gets
// all the pixels, and everything behind the glass is clipped away.
const MIR = .88;
function reflector(px = 448) {
  const rt = new THREE.WebGLRenderTarget(px, px, { samples: 4, type: THREE.HalfFloatType }), cam = new THREE.PerspectiveCamera(), tm = new THREE.Matrix4(), crop = new THREE.Matrix4();
  const glass = new THREE.Mesh(new THREE.CircleGeometry(MIR * .97, 44), new THREE.ShaderMaterial({ uniforms: { map: { value: rt.texture }, tm: { value: tm } },
    vertexShader: "uniform mat4 tm; varying vec4 vP; varying vec2 vR; void main() { vP = tm * vec4(position, 1.); vR = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform sampler2D map; varying vec4 vP; varying vec2 vR;
      void main() { vec3 c = texture2D(map, vP.xy / vP.w).rgb * 1.35 + vec3(.012, .016, .018); c *= mix(1., .6, smoothstep(${(MIR * .8).toFixed(2)}, ${MIR.toFixed(2)}, length(vR))); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  glass.position.z = .02; glass.name = "spegelglas";
  const P = new THREE.Vector3(), N = new THREE.Vector3(), E = new THREE.Vector3(), L = new THREE.Vector3(), U = new THREE.Vector3(), q = new THREE.Vector4(), pl = new THREE.Plane(), cp = new THREE.Vector4();
  const flip = (v, n) => v.addScaledVector(n, -2 * v.dot(n));
  return { glass, render(renderer, scene, eye, hide) {
    glass.updateWorldMatrix(true, false); P.setFromMatrixPosition(glass.matrixWorld); N.set(0, 0, 1).transformDirection(glass.matrixWorld);
    E.setFromMatrixPosition(eye.matrixWorld); if (L.subVectors(P, E).dot(N) > -.01) return; // seen from behind
    cam.position.copy(P).add(flip(E.sub(P), N)); flip(eye.getWorldDirection(L), N).add(cam.position); cam.up.copy(flip(U.setFromMatrixColumn(eye.matrixWorld, 1), N)); cam.lookAt(L); cam.updateMatrixWorld();
    cam.projectionMatrix.copy(eye.projectionMatrix);
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (let i = 0; i < 16; i++) { const a = i / 8 * Math.PI; L.set(Math.cos(a) * MIR, Math.sin(a) * MIR, 0).applyMatrix4(glass.matrixWorld).project(cam); x0 = Math.min(x0, L.x); x1 = Math.max(x1, L.x); y0 = Math.min(y0, L.y); y1 = Math.max(y1, L.y); }
    // oblique near plane in the plane of the glass
    pl.setFromNormalAndCoplanarPoint(N, P).applyMatrix4(cam.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
    const e = cam.projectionMatrix.elements; q.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w;
    const sx = 2 / (x1 - x0), sy = 2 / (y1 - y0); cam.projectionMatrix.premultiply(crop.set(sx, 0, 0, -(x0 + x1) / 2 * sx, 0, sy, 0, -(y0 + y1) / 2 * sy, 0, 0, 1, 0, 0, 0, 0, 1)); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(glass.matrixWorld);
    const auto = renderer.shadowMap.autoUpdate; hide.visible = false; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null);
    hide.visible = true; renderer.shadowMap.autoUpdate = auto;
  } };
}

const BUILD = {
  spegel(r) { // a working mirror: the tip is the middle of the glass, which is turned on its own (see reflector)
    const head = new THREE.Group(), real = o => new THREE.MeshStandardMaterial(o); // real depth, so that teeth and lips can cover the head
    head.add(new THREE.Mesh(merge([new THREE.TorusGeometry(MIR, .06, 10, 44), (() => { const g = new THREE.CylinderGeometry(MIR, MIR * .9, .1, 44); g.rotateX(Math.PI / 2); g.translate(0, 0, -.07); return g; })()]), real({ color: "#d5dade", metalness: 1, roughness: .2 })));
    const mirror = reflector(); head.add(mirror.glass); r.add(head);
    const stem = new THREE.Group(); r.add(stem);
    stem.add(new THREE.Mesh(merge([tube([[0, 0, 0], [0, .35, -.02], [0, 1, 0], [0, 1.7, 0]], .07), ...handle(2, 9.6)]), steel()), new THREE.Mesh(...ring(2.15, .22, "#2fb7a3")));
    r.userData.mirror = { ...mirror, head, stem };
  },
  sond(r) { // sickle probe with a very fine point
    r.add(new THREE.Mesh(merge([taperTube([[0, 0, 0], [.1, .22, 0], [.34, .42, 0], [.5, .78, 0], [.36, 1.2, 0], [.08, 1.7, 0], [0, 2.4, 0]], .012, .075, 34), ...handle(2.7, 11)]), steel()), new THREE.Mesh(...ring(2.95, .23, "#f2b736")), new THREE.Mesh(...ring(10.7, .23, "#f2b736")));
  },
  skrapa(r) { // scaler: a curved blade with a sharp point
    const b = taperTube([[0, 0, 0], [.03, .2, 0], [.14, .42, 0], [.38, .62, 0], [.42, .95, 0], [.16, 1.45, 0], [0, 2.3, 0]], .02, .085, 34), P = b.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < .6) P.setZ(i, P.getZ(i) * 2.1); } b.computeVertexNormals();
    r.add(new THREE.Mesh(merge([b, ...handle(2.6, 11, .27)]), steel()), new THREE.Mesh(...ring(2.85, .26, "#e2584d")), new THREE.Mesh(...ring(3.3, .26, "#e2584d")));
  },
  borr(r) { // contra-angle handpiece. The bur points into the tooth, the head sits behind it
    const spin = new THREE.Group(), bur = [], ball = new THREE.SphereGeometry(.085, 14, 10); ball.translate(0, .07, 0); bur.push(ball);
    for (let i = 0; i < 6; i++) { const g = new THREE.BoxGeometry(.016, .15, .03); g.translate(0, .07, .083); g.rotateY(i * Math.PI / 3); bur.push(g.toNonIndexed()); }
    bur.push(lathe([[.03, .12], [.034, .62]], 10)); spin.add(new THREE.Mesh(merge(bur), mat("gold", { color: "#e6bd62", metalness: 1, roughness: .28 }))); r.add(spin);
    const body = merge([lathe([[.05, .58], [.2, .6], [.3, .68], [.34, .8], [.34, 1.28], [.3, 1.4], [.16, 1.45], [0, 1.46]], 26), taperTube([[0, 1.02, .2], [0, 1.2, .75], [0, 1.85, 1.35], [0, 2.7, 1.7]], .2, .3, 20, 16)]);
    const neck = new THREE.Group(); neck.position.set(0, 2.7, 1.7); neck.rotation.x = .34;
    neck.add(new THREE.Mesh(merge([lathe([[.3, -.05], [.33, .15], [.36, .6], [.4, 2.2], [.46, 3.4], [.46, 5.6], [.38, 6]], 26), ...knurl(1, 3, .385, 11)]), satin()), new THREE.Mesh(...ring(3.6, .455, "#3f8fd6")), new THREE.Mesh(taperTube([[0, 5.9, 0], [0, 7.4, .1], [.2, 9.2, .9], [.7, 11.5, 2.6]], .3, .3, 22, 12), dark()));
    r.add(new THREE.Mesh(body, steel()), neck);
    const mist = spray(16, "#dff3ff", .024); r.add(mist);
    r.userData.step = (dt, t, on) => { r.userData.v = (r.userData.v || 0) + ((on ? 70 : 0) - (r.userData.v || 0)) * Math.min(1, dt * 6); spin.rotation.y += r.userData.v * dt; mist.userData.step(dt, on, (o, p) => o.set(p.x * p.t * 1.3, .5 - p.t * .5 + p.t * p.t * .5, p.z * p.t * 1.3)); };
  },
  sug(r) { // saliva ejector: clear bent tube with a coloured strainer tip
    const cap = [lathe([[0, 0], [.12, .02], [.17, .1], [.17, .42], [.14, .46]], 18)]; for (let i = 0; i < 6; i++) { const g = new THREE.BoxGeometry(.03, .24, .03); g.translate(0, .24, .17); g.rotateY(i * Math.PI / 3); cap.push(g.toNonIndexed()); }
    r.add(new THREE.Mesh(merge(cap), rubber("#37a7dc")), new THREE.Mesh(tube([[0, .4, 0], [0, 1.4, 0], [0, 2.4, .25], [0, 3.6, .9], [0, 6.5, 2.2]], .125, 34, 12), std({ color: "#d9f0f6", transparent: true, opacity: .55, roughness: .08, depthWrite: false })));
    r.add(new THREE.Mesh(tube([[0, .4, 0], [0, 1.4, 0], [0, 2.4, .25], [0, 3.6, .9], [0, 6.5, 2.2]], .022, 30, 6), satin()));
    const g2 = lathe([[.15, 0], [.27, .1], [.3, .6], [.3, 2.6], [.24, 2.9], [.24, 5]], 20); g2.rotateX(.42); g2.translate(0, 6.3, 2.1); r.add(new THREE.Mesh(g2, white()));
    const drops = spray(12, "#e6f6ff", .03); r.add(drops); r.userData.step = (dt, t, on) => { drops.userData.step(dt, on, (o, p) => { const k = 1 - p.t; o.set(p.x * k * 1.3, -.1 + p.y * k * .5 + p.t * .2, p.z * k * 1.3); }); r.position.x = on ? Math.sin(t * 60) * .006 : 0; };
  },
  spruta(r) { // friendly cartridge syringe with ring handle, very short tip
    r.add(new THREE.Mesh(merge([lathe([[0, 0], [.012, .04], [.016, 1.15], [.02, 1.2]], 8), lathe([[.24, 1.75], [.3, 1.8], [.3, 2.1], [.24, 2.15]], 20), lathe([[.24, 4.95], [.42, 5], [.42, 5.15], [.24, 5.2]], 20), (() => { const g = new THREE.TorusGeometry(.42, .075, 10, 28); g.translate(-.85, 5.2, 0); return g; })(), (() => { const g = new THREE.TorusGeometry(.42, .075, 10, 28); g.translate(.85, 5.2, 0); return g; })()]), steel()));
    r.add(new THREE.Mesh(lathe([[.05, 1.1], [.12, 1.2], [.17, 1.75], [.2, 1.8]], 18), rubber("#f2b736")));
    r.add(new THREE.Mesh(lathe([[.23, 2.1], [.24, 2.2], [.24, 4.9], [.2, 5]], 20), std({ color: "#dff4fb", transparent: true, opacity: .42, roughness: .05, depthWrite: false })));
    const liquid = new THREE.Mesh(lathe([[0, 0], [.19, 0], [.19, 1], [0, 1]], 18), rubber("#8fd8e8")); liquid.position.y = 2.15; r.add(liquid);
    const plunger = new THREE.Group(); plunger.add(new THREE.Mesh(merge([lathe([[0, 0], [.2, .01], [.2, .22], [.07, .26], [.07, 4], [.09, 4.05]], 16), (() => { const g = new THREE.TorusGeometry(.4, .075, 10, 28); g.translate(0, 4.45, 0); return g; })()]), satin())); r.add(plunger);
    let k = 0; const put = () => { const L = 2.55 * (1 - k * .8); liquid.scale.y = L; plunger.position.y = 2.15 + L; }; put();
    r.userData.step = (dt, t, on) => { const o = k; k = Math.max(0, Math.min(1, k + (on ? dt * .5 : -dt * 1.5))); if (o !== k) put(); };
  },
  fyllning(r) { // composite capsule gun
    r.add(new THREE.Mesh(taperTube([[0, 0, 0], [0, .35, .02], [0, .8, .2], [0, 1.25, .6]], .055, .2, 20, 12), dark()), new THREE.Mesh((() => { const g = new THREE.SphereGeometry(.05, 12, 8); g.translate(0, .02, 0); return g; })(), rubber("#f6f3ea")));
    const g = new THREE.Group(); g.position.set(0, 1.2, .55); g.rotation.x = .5;
    g.add(new THREE.Mesh(merge([lathe([[.2, 0], [.28, .1], [.3, .5], [.3, 5.6], [.24, 5.9], [.12, 6]], 22), (() => { const q = tube([[0, 1.6, -.28], [0, 2.3, -.95], [0, 3.8, -1.25], [0, 5.4, -1.05]], .13, 18, 10); return q; })()]), white()), new THREE.Mesh(...ring(.75, .29, "#8a6bd1")), new THREE.Mesh(...ring(5.2, .29, "#8a6bd1")), new THREE.Mesh(lathe([[.1, 5.9], [.1, 7.2], [.26, 7.3], [.26, 7.5], [0, 7.55]], 16), satin())); r.add(g);
  },
  lampa(r) { // blue curing light. The light guide bends towards the tooth
    const tipM = std({ color: "#9cc7ff", emissive: "#2f7bff", emissiveIntensity: .15, roughness: .1 });
    const tip = new THREE.Mesh(lathe([[0, 0], [.3, .01], [.33, .06], [.33, .22]], 26), tipM), g = new THREE.Group();
    r.add(tip, new THREE.Mesh(taperTube([[0, .16, 0], [0, .8, .02], [0, 1.4, .3], [0, 2.2, 1.0], [0, 2.7, 1.45]], .33, .36, 24, 18), dark()));
    g.position.set(0, 2.6, 1.36); g.rotation.x = .74; g.add(new THREE.Mesh(lathe([[.36, 0], [.5, .12], [.55, .5], [.52, 1.4], [.6, 3], [.6, 7], [.5, 7.4], [0, 7.5]], 28), white()), new THREE.Mesh(...ring(.7, .55, "#2f7bff")));
    const btn = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 10), rubber("#2f7bff")); btn.position.set(0, 2.2, .52); btn.scale.z = .5; g.add(btn); r.add(g);
    const halo = glow("#1f5cff", 3), core = glow("#8fb8ff", .8); halo.position.y = core.position.y = -.06; r.add(halo, core); let k = 0;
    r.userData.step = (dt, t, on) => { k += ((on ? 1 : 0) - k) * Math.min(1, dt * 12); tipM.emissiveIntensity = .15 + k * 3; halo.material.opacity = k * (.38 + .05 * Math.sin(t * 14)); core.material.opacity = k * .7; halo.visible = core.visible = k > .01; };
  },
  puts(r) { // prophy cup on a slow handpiece
    const spin = new THREE.Group(), cup = lathe([[.06, .1], [.18, .02], [.21, 0], [.235, .04], [.22, .26], [.14, .42], [.07, .5]], 26), ribs = []; for (let i = 0; i < 8; i++) { const g = new THREE.BoxGeometry(.03, .26, .03); g.translate(0, .19, .225); g.rotateY(i * Math.PI / 4); ribs.push(g.toNonIndexed()); }
    spin.add(new THREE.Mesh(merge([cup, ...ribs]), rubber("#7ed0c0")), new THREE.Mesh((() => { const g = new THREE.SphereGeometry(.13, 12, 8); g.scale(1, .5, 1); g.translate(0, .06, 0); return g; })(), rubber("#f5a7bd"))); r.add(spin);
    r.add(new THREE.Mesh(merge([lathe([[.05, .46], [.16, .5], [.27, .58], [.3, .7], [.3, 1.1], [.24, 1.22], [0, 1.25]], 24), taperTube([[0, .92, .16], [0, 1.15, .7], [0, 1.9, 1.3], [0, 2.7, 1.65]], .18, .3, 20, 16)]), steel()));
    const b = lathe([[.3, -.05], [.34, .2], [.42, 1.4], [.42, 5], [.34, 5.6], [.3, 5.7]], 26); b.rotateX(.34); b.translate(0, 2.7, 1.65); r.add(new THREE.Mesh(b, white())); const q = ring(1.1, .415, "#7ed0c0"); q[0].rotateX(.34); q[0].translate(0, 2.7, 1.65); r.add(new THREE.Mesh(...q));
    r.userData.step = (dt, t, on) => { r.userData.v = (r.userData.v || 0) + ((on ? 26 : 0) - (r.userData.v || 0)) * Math.min(1, dt * 7); spin.rotation.y += r.userData.v * dt; };
  },
  "tång"(r) { // forceps: beaks around the origin, two crossed handles
    const halves = [1, -1].map(s => {
      const h = new THREE.Group(); h.position.y = 2.3; r.add(h);
      const beak = taperTube([[s * .42, -2.25, 0], [s * .62, -1.75, 0], [s * .6, -1.1, 0], [s * .28, -.4, 0], [0, 0, s * .1]], .1, .26, 26, 12), P = beak.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < -1.2) P.setZ(i, P.getZ(i) * (1 + (-1.2 - y) * .9)); } beak.computeVertexNormals();
      const arm = taperTube([[0, 0, s * .1], [-s * .35, .7, s * .05], [-s * .85, 2, 0], [-s * 1.0, 4.2, 0], [-s * .85, 6.6, 0], [-s * 1.02, 7.5, 0]], .25, .2, 36, 12), ribs = []; for (let i = 0; i < 9; i++) { const g = new THREE.TorusGeometry(.2, .03, 5, 14); g.rotateX(Math.PI / 2); g.translate(-s * (.93 + .05 * Math.sin(i * .5)), 2.6 + i * .34, 0); ribs.push(g); }
      h.add(new THREE.Mesh(merge([beak, arm, ...ribs]), steel())); return h;
    });
    const bolt = new THREE.CylinderGeometry(.24, .24, .62, 24); bolt.rotateX(Math.PI / 2); bolt.translate(0, 2.3, 0); r.add(new THREE.Mesh(bolt, satin())); let k = 1;
    r.userData.step = (dt, t, on) => { k += ((on ? 0 : 1) - k) * Math.min(1, dt * 10); halves[0].rotation.z = k * .11; halves[1].rotation.z = -k * .11; };
  },
  luft(r) { // three-way syringe: steel nozzle and buttons
    r.add(new THREE.Mesh(merge([tube([[0, 0, 0], [0, .7, .04], [0, 1.5, .3], [0, 2.5, .95], [0, 3.3, 1.5]], .1, 28, 12), (() => { const g = lathe([[.1, -.3], [.3, -.2], [.34, .1], [.34, .9], [.28, 1]], 22); g.rotateX(.62); g.translate(0, 3.3, 1.5); return g; })()]), steel()));
    const g = new THREE.Group(); g.position.set(0, 3.95, 1.95); g.rotation.x = .5; g.add(new THREE.Mesh(lathe([[.3, 0], [.42, .15], [.42, 1.4], [.34, 2], [.38, 4], [.36, 5.6], [.2, 5.8]], 24), white()));
    for (const [x, c] of [[-.15, "#37a7dc"], [.15, "#8fd08a"]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .2, 16), rubber(c)); b.rotation.x = Math.PI / 2; b.position.set(x, .85, .43); g.add(b); } r.add(g);
    const puff = spray(18, "#f2fbff", .026); r.add(puff); r.userData.step = (dt, t, on) => puff.userData.step(dt, on, (o, p) => o.set(p.x * p.t * 1.1, -.05 - p.t * .55, p.z * p.t * 1.1));
  },
};
const TILT = Math.PI / 2 + .7;
export const TOOL_NAMES = Object.keys(BUILD);

export function createTool(name) {
  if (!BUILD[name]) throw new Error("Okänt verktyg: " + name);
  const group = new THREE.Group(), rig = new THREE.Group(), body = new THREE.Group(); group.name = "verktyg " + name; group.add(rig); rig.add(body); BUILD[name](body);
  // +Y of the body turned towards +Z and a little downwards
  rig.rotation.x = TILT;
  let active = false; const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), U = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), N = new THREE.Vector3();
  return { group, name, tip: new THREE.Vector3(), setActive(on) { active = !!on; },
    // Optional: keep the handle below the line of sight whatever the camera angle, so that it never covers the tooth.
    // The mirror's glass is turned towards `normal` (world) and the stem leaves the rim on the side of the hand.
    aim(camera, normal) {
      group.updateWorldMatrix(true, false); camera.matrixWorld.extractBasis(X, U, Z); Y.copy(Z).multiplyScalar(.72).addScaledVector(U, -.68).addScaledVector(X, .16).normalize();
      X.addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(X, Y); rig.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)).premultiply(group.getWorldQuaternion(Q).invert());
      const m = body.userData.mirror; if (!m || !normal) return;
      rig.updateWorldMatrix(true, false); rig.getWorldQuaternion(Q).invert(); N.copy(normal).applyQuaternion(Q);
      m.head.quaternion.setFromUnitVectors(Z.set(0, 0, 1), N); camera.matrixWorld.extractBasis(X, U, Z); Y.copy(U).multiplyScalar(-1).addScaledVector(X, .3).applyQuaternion(Q); // lowest point of the rim as seen by the eye
      m.stem.position.copy(Y).addScaledVector(N, -N.dot(Y)).normalize().multiplyScalar(MIR);
    },
    reflect(renderer, scene, camera) { body.userData.mirror?.render(renderer, scene, camera, group); },
    update(dt, t) { body.userData.step && body.userData.step(dt, t, active); } };
}
