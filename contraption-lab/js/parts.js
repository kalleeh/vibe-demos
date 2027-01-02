// Each build() returns {bodies, constraints}. All Matter bodies get
// plugin = { partType, tag }. Coordinates are world-space, x/y = center.
import { LENS, MOUSEWHEEL, TRAIN, TRUCK } from "./gadgets.js";
// Vehicles are not turned but face left or right: an angle past 90° means left.
export const FLIPS = new Set(["car", "truck", "firetruck", "train"]);
const facing = (s) => s.dir ?? (Math.cos(s.angle || 0) < -0.01 ? -1 : 1);
const box1 = (type, w, h, extra = () => ({})) => (s, M) => { const b = M.Bodies.rectangle(s.x, s.y, w, h, { isStatic: true, angle: s.angle || 0, friction: 0.4 }); b.plugin = { partType: type, tag: s.tag || null, ...extra(s) }; return { bodies: [b], constraints: [] }; };
const cat = (M, partType, tag) => b => { b.plugin = { partType, tag: tag || null }; return b; };

export const PARTS = {
  ball: {
    label: "Ball", movable: false, fixedByDefault: false,
    // Low frictionAir + low surface friction so the ball actually ACCELERATES rolling down
    // a slope (Matter's defaults made it hit a low terminal speed and "never pick up speed").
    // `steel`: a shiny metal one, which magnets can pull.
    build: (s, M) => { const b = cat(M,"ball",s.tag)(M.Bodies.circle(s.x, s.y, s.r||18, { restitution:0.45, friction:0.02, frictionAir:0.002, density:0.004 })); if (s.steel) b.plugin.steel = true; return { bodies: [b], constraints: [] }; },
  },
  wall: {
    label: "Wall", movable: true, fixedByDefault: true,
    // `brittle`: a cracked wall that TNT blows away. `glass`: light goes through it.
    build: (s, M) => { const b = cat(M,"wall",s.tag)(M.Bodies.rectangle(s.x, s.y, s.w||120, s.h||24, { isStatic:true, angle:s.angle||0, friction:0.4 })); if (s.brittle) b.plugin.brittle = true; if (s.glass) b.plugin.glass = true; return { bodies: [b], constraints: [] }; },
  },
  ramp: {
    label: "Ramp", movable: true, fixedByDefault: true,
    // Default tilt is -15° — on the UI's 15° rotation grid (geom.js ROTATE_STEP) so
    // every reachable ramp angle is a whole number of rotate-steps from the default.
    build: (s, M) => ({ bodies: [cat(M,"ramp",s.tag)(M.Bodies.rectangle(s.x, s.y, s.w||160, s.h||16, { isStatic:true, angle:s.angle ?? -Math.PI/12, friction:0.3 }))], constraints: [] }),
  },
  domino: {
    label: "Domino", movable: true, fixedByDefault: false,
    build: (s, M) => ({ bodies: [cat(M,"domino",s.tag)(M.Bodies.rectangle(s.x, s.y, s.w||16, s.h||72, { density:0.006, friction:0.4, angle:s.angle||0 }))], constraints: [] }),
  },
  balloon: {
    label: "Balloon", movable: true, fixedByDefault: false,
    // negative-ish density + applied upward force handled by engine via plugin.lift
    // (with the old rules a balloon without its own lift slowly sinks)
    build: (s, M, rules) => { const b = M.Bodies.circle(s.x, s.y, s.r||22, { density:0.0009, frictionAir:0.04, restitution:0.2 }); b.plugin = { partType:"balloon", tag:s.tag||null, lift:s.lift||(rules >= 2 ? 0.0021 : 0.0009) }; return { bodies:[b], constraints:[] }; },
  },
  bucket: {
    label: "Bucket", movable: true, fixedByDefault: false,
    build: (s, M) => {
      const w = s.w||90, h = s.h||70, t = 10;
      const parts = [
        M.Bodies.rectangle(s.x, s.y + h/2, w, t, {}),
        M.Bodies.rectangle(s.x - w/2, s.y, t, h, {}),
        M.Bodies.rectangle(s.x + w/2, s.y, t, h, {}),
      ];
      const body = M.Body.create({ parts, friction:0.4, density:0.003 });
      return { bodies: [cat(M,"bucket",s.tag)(body)], constraints: [] };
    },
  },
  fan: {
    label: "Fan", movable: true, fixedByDefault: true,
    // engine reads plugin.force each tick to push overlapping bodies along angle
    build: (s, M) => { const b = M.Bodies.rectangle(s.x, s.y, 54, 54, { isStatic:true, angle:s.angle||0 }); b.plugin = { partType:"fan", tag:s.tag||null, force:s.force||0.02, range:s.range||220, cord:!!s.cord }; return { bodies:[b], constraints:[] }; },
  },
  conveyor: {
    label: "Conveyor", movable: true, fixedByDefault: true,
    // engine reads plugin.surfaceSpeed to set tangential velocity on contact
    build: (s, M) => { const b = M.Bodies.rectangle(s.x, s.y, s.w||160, 18, { isStatic:true, angle:s.angle||0, friction:0.9 }); b.plugin = { partType:"conveyor", tag:s.tag||null, surfaceSpeed:s.surfaceSpeed||3, follow:!!s.follow }; return { bodies:[b], constraints:[] }; },
  },
  seesaw: {
    label: "Seesaw", movable: true, fixedByDefault: true,
    build: (s, M) => {
      const plank = cat(M,"seesaw",s.tag)(M.Bodies.rectangle(s.x, s.y, s.w||180, 16, { density:0.002, friction:0.4 }));
      const pivot = M.Constraint.create({ pointA:{x:s.x,y:s.y}, bodyB:plank, pointB:{x:0,y:0}, stiffness:1, length:0 });
      return { bodies:[plank], constraints:[pivot] };
    },
  },
  goal: {
    // visual-only target marker; the win zone is in level.goal, not a body
    label: "Goal", movable: false, fixedByDefault: true,
    build: (s, M) => ({ bodies: [cat(M,"goal",s.tag)(M.Bodies.rectangle(s.x, s.y, s.w||110, s.h||110, { isStatic:true, isSensor:true }))], constraints: [] }),
  },
  trampoline: { label:"Trampoline", movable:true, fixedByDefault:true,
    build:(s,M)=>({ bodies:[cat(M,"trampoline",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||120,18,{isStatic:true,angle:s.angle||0,restitution:0.95,friction:0.2}))], constraints:[] }) },
  gear: { label:"Gear", movable:true, fixedByDefault:false,
    build:(s,M)=>({ bodies:[cat(M,"gear",s.tag)(M.Bodies.circle(s.x,s.y,s.r||30,{density:0.01,friction:0.6,restitution:0.1}))], constraints:[] }) },
  crate: { label:"Crate", movable:true, fixedByDefault:false,
    build:(s,M)=>({ bodies:[cat(M,"crate",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||56,s.h||56,{density:0.006,friction:0.5}))], constraints:[] }) },
  pipe: { label:"Pipe", movable:true, fixedByDefault:true,
    build:(s,M)=>({ bodies:[cat(M,"pipe",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||160,16,{isStatic:true,angle:s.angle??Math.PI/6,friction:0.1}))], constraints:[] }) }, // default 30°: on the 15° rotate grid
  pinwheel: { label:"Pinwheel", movable:true, fixedByDefault:true,
    build:(s,M)=>{ const v=cat(M,"pinwheel",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||110,12,{density:0.002,friction:0.3}));
      const pivot=M.Constraint.create({pointA:{x:s.x,y:s.y},bodyB:v,pointB:{x:0,y:0},stiffness:1,length:0}); return {bodies:[v],constraints:[pivot]}; } },
  spring: { label:"Spring", movable:true, fixedByDefault:true,
    build:(s,M)=>({ bodies:[cat(M,"spring",s.tag)(M.Bodies.rectangle(s.x,s.y,40,s.h||60,{isStatic:true,restitution:1.1,friction:0.2}))], constraints:[] }) },
  wedge: { label:"Wedge", movable:true, fixedByDefault:true,
    build:(s,M)=>{ const w=s.w||80,h=s.h||80; const b=M.Bodies.fromVertices(s.x,s.y,[[{x:-w/2,y:h/2},{x:w/2,y:h/2},{x:w/2,y:-h/2}]],{isStatic:true,angle:s.angle||0,friction:0.3});
      return { bodies:[cat(M,"wedge",s.tag)(b)], constraints:[] }; } },
  platform: { label:"Platform", movable:true, fixedByDefault:true,
    build:(s,M)=>({ bodies:[cat(M,"platform",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||200,18,{isStatic:true,angle:s.angle||0,friction:0.6}))], constraints:[] }) },
  bowlingpin: { label:"Pin", movable:true, fixedByDefault:false,
    build:(s,M)=>({ bodies:[cat(M,"bowlingpin",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||22,s.h||66,{density:0.002,friction:0.4}))], constraints:[] }) },
  weight: { label:"Weight", movable:true, fixedByDefault:false,
    build:(s,M)=>({ bodies:[cat(M,"weight",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||50,s.h||50,{density:0.03,friction:0.6}))], constraints:[] }) },
  // ---- Track C: new physics ----
  rope: { label:"Rope", movable:false, fixedByDefault:true,
    build:(s,M)=>{
      const segs=s.segments||8, x2=s.x2??s.x, y2=s.y2??(s.y+160);
      const bodies=[], constraints=[];
      let prev=null;
      for(let i=0;i<=segs;i++){
        const t=i/segs, x=s.x+(x2-s.x)*t, y=s.y+(y2-s.y)*t;
        const link=cat(M,"rope",s.tag)(M.Bodies.circle(x,y,5,{density:0.004,frictionAir:0.02}));
        if(i===0) M.Body.setStatic(link,true);            // anchor
        if(i===segs) M.Body.setDensity(link,0.02);         // heavy bob
        if(prev) link.plugin.ropePrev=prev.id;             // render hint: which link this one hangs from
        bodies.push(link);
        if(prev) constraints.push(M.Constraint.create({bodyA:prev,bodyB:link,stiffness:0.9,length:Math.hypot(x2-s.x,y2-s.y)/segs}));
        prev=link;
      }
      return {bodies,constraints};
    } },
  gears: { label:"Gears", movable:true, fixedByDefault:false,
    // Two discs each pinned at its center by a constraint; dynamic so they actually rotate.
    // The driver carries plugin.spin (rad/s) which the engine re-asserts each tick
    // (Body.setAngularVelocity) and uses to drag contacting bodies tangentially.
    build:(s,M)=>{
      const r=s.r||34, spin=s.spin??4, gap=r*2+6;
      const driver=M.Bodies.circle(s.x,s.y,r,{friction:0.9,density:0.02});
      const follower=M.Bodies.circle(s.x+gap,s.y,r,{friction:0.9,density:0.02});
      driver.plugin={partType:"gears",tag:s.tag||null,spin,driven:spin,role:"driver",radius:r,surface:Math.abs(spin)*r};
      follower.plugin={partType:"gears",tag:s.tag||null,spin:-spin,driven:-spin,role:"follower",radius:r,surface:Math.abs(spin)*r};
      const pin=(b,x)=>M.Constraint.create({pointA:{x,y:s.y},bodyB:b,pointB:{x:0,y:0},stiffness:1,length:0});
      return {bodies:[driver,follower],constraints:[pin(driver,s.x),pin(follower,s.x+gap)]};
    } },
  tnt: { label:"TNT", movable:true, fixedByDefault:false,
    build:(s,M)=>{
      const b=cat(M,"tnt",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||40,s.h||40,{density:0.006,friction:0.5}));
      b.plugin={partType:"tnt",tag:s.tag||null,fuseMs:s.fuseMs??1500,blast:s.blast??0.12,radius:s.radius??160,armed:true};
      return {bodies:[b],constraints:[]};
    } },
  ice: { label:"Ice", movable:true, fixedByDefault:true,
    build:(s,M)=>({ bodies:[cat(M,"ice",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||160,16,{isStatic:true,angle:s.angle||0,friction:0.005,frictionStatic:0,restitution:0}))], constraints:[] }) },
  sticky: { label:"Sticky", movable:true, fixedByDefault:true,
    build:(s,M)=>({ bodies:[cat(M,"sticky",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||120,18,{isStatic:true,angle:s.angle||0,friction:1,frictionStatic:1,restitution:0}))], constraints:[] }) },
  bumper: { label:"Bumper", movable:true, fixedByDefault:true,
    build:(s,M)=>({ bodies:[cat(M,"bumper",s.tag)(M.Bodies.circle(s.x,s.y,s.r||26,{isStatic:true,restitution:1.4,friction:0.1}))], constraints:[] }) },
  magnet: { label:"Magnet", movable:true, fixedByDefault:true,
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,44,44,{isStatic:true,angle:s.angle||0}); b.plugin={partType:"magnet",tag:s.tag||null,strength:s.strength||0.015,range:s.range||260,polarity:s.polarity||1}; return {bodies:[b],constraints:[]}; } },
  accelerator: { label:"Booster", movable:true, fixedByDefault:true,
    build:(s,M)=>{ const w=s.w||90; const b=M.Bodies.rectangle(s.x,s.y,w,16,{isStatic:true,angle:s.angle||0}); b.plugin={partType:"accelerator",tag:s.tag||null,boost:s.boost||9,angle:s.angle||0,w}; return {bodies:[b],constraints:[]}; } },
  vortex: { label:"Vortex", movable:true, fixedByDefault:true,
    build:(s,M)=>{ const b=M.Bodies.circle(s.x,s.y,s.r||30,{isStatic:true,isSensor:true}); b.plugin={partType:"vortex",tag:s.tag||null,strength:s.strength||0.03,range:s.range||180}; return {bodies:[b],constraints:[]}; } },
  portal: { label:"Portal", movable:true, fixedByDefault:true,
    build:(s,M)=>{ const r=s.r||28; const b=M.Bodies.circle(s.x,s.y,r,{isStatic:true,isSensor:true}); b.plugin={partType:"portal",tag:s.tag||null,link:s.link||"p",angle:s.angle||0,r,_cool:0}; return {bodies:[b],constraints:[]}; } },
  button: { label:"Button", movable:true, fixedByDefault:true,
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,s.w||70,14,{isStatic:true,isSensor:true}); b.plugin={partType:"button",tag:s.tag||null,gate:s.gate||"g"}; return {bodies:[b],constraints:[]}; } },
  gate: { label:"Gate", movable:true, fixedByDefault:true,
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,s.w||24,s.h||140,{isStatic:true,angle:s.angle||0}); b.plugin={partType:"gate",tag:s.tag||null,id:s.id||"g",_solidX:s.x,_solidY:s.y,_retracted:false}; return {bodies:[b],constraints:[]}; } },
  // ---- Track D: saw, one-way gate, zipline, laser+mirror ----
  saw: { label:"Saw", movable:true, fixedByDefault:true,
    // A spinning blade — puzzle tool, not a ball hazard. Each tick the engine checks
    // an explicit allow-list of destructible part types (rope/domino/crate/
    // bowlingpin/tnt) within its radius and removes them; the ball, weight, gear,
    // pinwheel etc. are untouched by design.
    build:(s,M)=>{ const r=s.r||24; const b=M.Bodies.circle(s.x,s.y,r,{isStatic:true}); b.plugin={partType:"saw",tag:s.tag||null,spin:s.spin??8,r,cord:!!s.cord}; return {bodies:[b],constraints:[]}; } },
  oneway: { label:"One-Way", movable:true, fixedByDefault:true,
    // A thin sensor plate: bodies moving with the plate's facing direction pass
    // freely; bodies moving against it get their along-normal velocity zeroed each
    // tick they're inside the band (a soft stop, not a teleport-back).
    build:(s,M)=>{ const w=s.w||110; const b=M.Bodies.rectangle(s.x,s.y,w,16,{isStatic:true,angle:s.angle||0,isSensor:true}); b.plugin={partType:"oneway",tag:s.tag||null,angle:s.angle||0,w}; return {bodies:[b],constraints:[]}; } },
  zipline: { label:"Zipline", movable:false, fixedByDefault:true,
    // A basket that slides along the line between (x,y) and (x2,y2) — no slider
    // constraint in this Matter.js build, so the engine sets its position directly
    // each tick from a stored 0..1 progress value, advancing faster on steeper lines
    // (gravity component along the line's own slope) and dragging along whatever's
    // resting in its footprint.
    build:(s,M)=>{
      const w=s.w||70, h=s.h||34, t=8;
      const parts=[
        M.Bodies.rectangle(s.x, s.y+h/2, w, t, {}),
        M.Bodies.rectangle(s.x-w/2, s.y, t, h, {}),
        M.Bodies.rectangle(s.x+w/2, s.y, t, h, {}),
      ];
      const body=M.Body.create({parts, isStatic:true, friction:0.4});
      body.plugin={partType:"zipline",tag:s.tag||null,x1:s.x,y1:s.y,x2:s.x2??s.x,y2:s.y2??(s.y+240),t:0,speed:s.speed??0.15,dump:!!s.dump};
      return {bodies:[body],constraints:[]};
    } },
  laser: { label:"Laser", movable:true, fixedByDefault:true,
    // Casts a beam each tick that reflects off mirror parts and stops at the first solid
    // thing. With rules 2 it is only a light: a `solar` panel it shines on opens the gate. With a
    // `gate` of its own (older levels) it is a trip-wire: whatever blocks it opens that gate.
    build:(s,M,rules)=>{ const b=M.Bodies.rectangle(s.x,s.y,26,26,{isStatic:true,angle:s.angle||0}); b.plugin={partType:"laser",tag:s.tag||null,angle:s.angle||0,gate:s.gate||(rules>1?null:"g"),maxBounces:s.maxBounces??6,_blocked:false,_beamPoints:null}; return {bodies:[b],constraints:[]}; } },
  solar: { label:"Solar panel", movable:true, fixedByDefault:true,
    // Makes power from light: opens its gate once a laser has shone on it for SOLAR_MS.
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,44,44,{isStatic:true}); b.plugin={partType:"solar",tag:s.tag||null,gate:s.gate||"g",_seen:0,_lit:false}; return {bodies:[b],constraints:[]}; } },
  mirror: { label:"Mirror", movable:true, fixedByDefault:true,
    // Default angle 45° (like ramp's default tilt) so a tray-placed mirror is
    // immediately useful for redirecting a beam without needing a rotate gesture.
    build:(s,M)=>({ bodies:[cat(M,"mirror",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||140,14,{isStatic:true,angle:s.angle??Math.PI/4,friction:0.1}))], constraints:[] }) },
  // ---- Track E: cheese+mouse, outlet+motor, cannon, vacuum, scissors ----
  cheese: { label:"Cheese", movable:true, fixedByDefault:true,
    // A static lure — no per-tick logic of its own; the mouse's engine branch
    // reads cheese positions directly from the world's body list each tick.
    build:(s,M)=>({ bodies:[cat(M,"cheese",s.tag)(M.Bodies.rectangle(s.x,s.y,s.w||30,s.h||22,{isStatic:true,isSensor:true}))], constraints:[] }) },
  mouse: { label:"Mouse", movable:true, fixedByDefault:false,
    // A kinematic walker: dynamic body (so it falls off a ledge like anything
    // else) but the engine drives its horizontal velocity directly while
    // grounded, reversing `dir` off a probe-box ahead or homing toward a
    // nearby `cheese` instead of pacing. w/h are stored for the engine's
    // ground/ahead probe boxes.
    build:(s,M,rules)=>{
      const w=s.w||34, h=s.h||20;
      const b=M.Bodies.rectangle(s.x,s.y,w,h,rules>=2?{density:0.012,friction:0.6,inertia:Infinity}:{density:0.004,friction:0.6}); // new rules: always on its feet
      b.plugin={partType:"mouse",tag:s.tag||null,dir:s.dir??1,speed:s.speed??2,attractRange:s.attractRange??260,w,h};
      return {bodies:[b],constraints:[]};
    } },
  cat: { label:"Cat", movable:true, fixedByDefault:false,
    // Sleeps until something bumps it or a mouse runs past, then goes after the mouse (the
    // engine drives it like the mouse). It never topples over.
    build:(s,M)=>{
      const w=60, h=34, b=M.Bodies.rectangle(s.x,s.y,w,h,{density:0.004,friction:0.6,inertia:Infinity});
      b.plugin={partType:"cat",tag:s.tag||null,dir:s.dir??1,speed:2.5,w,h,_up:0};
      return {bodies:[b],constraints:[]};
    } },
  dog: { label:"Dog", movable:true, fixedByDefault:false,
    // Sleeps until it is bumped or hears a loud noise, then runs to a bone it smells, or else
    // after a cat.
    build:(s,M)=>{
      const w=70, h=38, b=M.Bodies.rectangle(s.x,s.y,w,h,{density:0.006,friction:0.6,inertia:Infinity});
      b.plugin={partType:"dog",tag:s.tag||null,dir:s.dir??1,speed:2.8,w,h,_up:0};
      return {bodies:[b],constraints:[]};
    } },
  bone: { label:"Bone", movable:true, fixedByDefault:true,
    build:(s,M)=>({ bodies:[cat(M,"bone",s.tag)(M.Bodies.rectangle(s.x,s.y,38,16,{isStatic:true,isSensor:true}))], constraints:[] }) },
  candle: { label:"Candle", movable:true, fixedByDefault:true,
    // `out`: not burning yet. The flame (engine._tickCandles) is above the body.
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,22,44,{isStatic:true}); b.plugin={partType:"candle",tag:s.tag||null,_lit:!s.out}; return {bodies:[b],constraints:[]}; } },
  pulley: { label:"Pulley", movable:true, fixedByDefault:true,
    // A wheel with two trays on one rope: the heavier tray goes down, the other one up. The
    // engine moves the trays (_tickPulley), like the basket of the zipline.
    build:(s,M)=>{
      const wheel=M.Bodies.circle(s.x,s.y,22,{isStatic:true,isSensor:true});
      const pans=[-1,1].map(d=>M.Bodies.rectangle(s.x+d*PULLEY.side,s.y+PULLEY.hang,PULLEY.pan,10,{isStatic:true,friction:0.8}));
      pans.forEach(p=>{ p.plugin={partType:"pulley",tag:s.tag||null,role:"pan"}; });
      wheel.plugin={partType:"pulley",tag:s.tag||null,role:"wheel",_pans:pans,_off:0,_v:0};
      return {bodies:[wheel,...pans],constraints:[]};
    } },
  jack: { label:"Jack-in-box", movable:true, fixedByDefault:true,
    // Something that bumps the box springs the lid, which throws what lies on top.
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,60,50,{isStatic:true,angle:s.angle||0,restitution:0}); b.plugin={partType:"jack",tag:s.tag||null,_wait:null,_sprung:false}; return {bodies:[b],constraints:[]}; } },
  switch: { label:"Switch", movable:true, fixedByDefault:true,
    // An outlet with a big button on top: no power until something has landed on it.
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,56,40,{isStatic:true,friction:0.5}); b.plugin={partType:"switch",tag:s.tag||null,range:s.range??220,_on:false}; return {bodies:[b],constraints:[]}; } },
  lamp: { label:"Lamp", movable:true, fixedByDefault:true,
    // Needs power; its light wakes animals that sleep under it.
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,50,32,{isStatic:true}); b.plugin={partType:"lamp",tag:s.tag||null,range:230,_powered:false}; return {bodies:[b],constraints:[]}; } },
  // ---- behaviour of these in gadgets.js ----
  tap: { label:"Water tap", movable:true, fixedByDefault:true, build: box1("tap", 56, 30, () => ({ _on:false })) },
  toaster: { label:"Toaster", movable:true, fixedByDefault:true, build: box1("toaster", 68, 44, () => ({ _powered:false })) },
  clock: { label:"Alarm clock", movable:true, fixedByDefault:true, build: box1("clock", 46, 46) },
  lens: { label:"Magnifier", movable:true, fixedByDefault:true,
    build:(s,M)=>{ const b=M.Bodies.circle(s.x,s.y,LENS.r,{isStatic:true,isSensor:true}); b.plugin={partType:"lens",tag:s.tag||null}; return {bodies:[b],constraints:[]}; } },
  mousewheel: { label:"Mouse wheel", movable:true, fixedByDefault:true,
    build:(s,M)=>{ const b=M.Bodies.circle(s.x,s.y,MOUSEWHEEL.r,{isStatic:true,isSensor:true}); b.plugin={partType:"mousewheel",tag:s.tag||null,range:s.range??260,_on:false}; return {bodies:[b],constraints:[]}; } },
  umbrella: { label:"Umbrella", movable:true, fixedByDefault:true,
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,40,56,{isStatic:true,isSensor:true}); b.plugin={partType:"umbrella",tag:s.tag||null}; return {bodies:[b],constraints:[]}; } },
  // `_ox`/`_oy`: from the body's centre of mass to the middle of the drawing.
  train: { label:"Toy train", movable:true, fixedByDefault:true,
    build:(s,M)=>{
      const d=facing(s), rail=M.Bodies.rectangle(s.x,s.y,TRAIN.track,10,{isStatic:true,friction:0.4}), len=TRAIN.loco+TRAIN.wagon, x=s.x-d*(TRAIN.track-len)/2, low=s.y-5, at=(k)=>x+d*(k-len/2);
      const R=(k,w,h)=>M.Bodies.rectangle(at(k),low-h/2,w,h);
      const b=M.Body.create({parts:[R(TRAIN.loco/2,TRAIN.loco,48),R(TRAIN.loco+TRAIN.wagon/2,TRAIN.wagon,16)],isStatic:true,friction:0.4}), flap=R(len-3,6,36); // the flap opens at the end
      M.Body.setStatic(flap,true); flap.plugin={partType:"train",tag:s.tag||null,role:"flap",dir:d};
      rail.plugin={partType:"train",tag:s.tag||null,role:"rail",dir:d}; b.plugin={partType:"train",tag:s.tag||null,role:"train",dir:d,_t:0,_flap:flap,_ox:x-b.position.x,_oy:low-24-b.position.y};
      return {bodies:[rail,b,flap],constraints:[]};
    } },
  car: { label:"Toy car", movable:true, fixedByDefault:false,
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,62,30,{density:0.006,friction:0.02,frictionAir:0.004,restitution:0.05,chamfer:{radius:9}}); b.plugin={partType:"car",tag:s.tag||null,dir:facing(s),_left:null}; return {bodies:[b],constraints:[]}; } },
  truck: { label:"Dump truck", movable:true, fixedByDefault:false,
    build:(s,M)=>{
      const d=facing(s), low=s.y+TRUCK.h/2, R=(x,w,h)=>M.Bodies.rectangle(s.x+d*x,low-h/2,w,h,{density:0.008});
      const b=M.Body.create({parts:[R(37,34,48),R(-18,72,18),R(-51,6,36)],friction:0.1,inertia:Infinity});
      M.Body.setInertia?.(b,Infinity); b.plugin={partType:"truck",tag:s.tag||null,dir:d,_ox:s.x-b.position.x,_oy:s.y-b.position.y}; return {bodies:[b],constraints:[]};
    } },
  firetruck: { label:"Fire engine", movable:true, fixedByDefault:false,
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,92,40,{density:0.006,friction:0.2,inertia:Infinity}); b.plugin={partType:"firetruck",tag:s.tag||null,dir:facing(s)}; return {bodies:[b],constraints:[]}; } },
  outlet: { label:"Outlet", movable:true, fixedByDefault:true,
    // Machines with a cord plug themselves into it when it is near enough (power.js).
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,26,34,{isStatic:true,isSensor:true}); b.plugin={partType:"outlet",tag:s.tag||null,range:s.range??220}; return {bodies:[b],constraints:[]}; } },
  motor: { label:"Motor", movable:true, fixedByDefault:false,
    // Same pinned-disc shape as gears (a constraint holds its center so it
    // spins in place rather than rolling away); the spin/tangential-drag math
    // is verbatim gears' own, only applied while an `outlet` is in range (see
    // engine.js) — dead/inert otherwise.
    build:(s,M)=>{
      const r=s.r||30, spin=s.spin??4;
      const b=M.Bodies.circle(s.x,s.y,r,{friction:0.6,density:0.01});
      b.plugin={partType:"motor",tag:s.tag||null,radius:r,spin,surface:Math.abs(spin)*r,_powered:false};
      const pivot=M.Constraint.create({pointA:{x:s.x,y:s.y},bodyB:b,pointB:{x:0,y:0},stiffness:1,length:0});
      return {bodies:[b],constraints:[pivot]};
    } },
  cannon: { label:"Cannon", movable:true, fixedByDefault:true,
    // One-shot, fuse-delayed launch (TNT's _tickTNT pattern): whatever rests in
    // the barrel's capture band when the fuse expires gets a single directional
    // kick, then the cannon goes inert — distinct from accelerator's repeatable
    // contact-pad boost.
    build:(s,M)=>{ const b=M.Bodies.rectangle(s.x,s.y,64,30,{isStatic:true,angle:s.angle||0}); b.plugin={partType:"cannon",tag:s.tag||null,angle:s.angle||0,fuseMs:s.fuseMs??1200,boost:s.boost??18,armed:true,_spent:false}; return {bodies:[b],constraints:[]}; } },
  vacuum: { label:"Vacuum", movable:true, fixedByDefault:true,
    // Fan's inverse: pulls bodies within a directional cone toward it instead
    // of pushing them away.
    build:(s,M)=>{ const b=M.Bodies.circle(s.x,s.y,26,{isStatic:true,angle:s.angle||0}); b.plugin={partType:"vacuum",tag:s.tag||null,angle:s.angle||0,force:s.force??0.02,range:s.range??220,coneAngle:s.coneAngle??(Math.PI/3),cord:!!s.cord}; return {bodies:[b],constraints:[]}; } },
  scissors: { label:"Scissors", movable:true, fixedByDefault:false,
    // A pair fixed to the wall: a solid handle on the left and open blades on the right that
    // things pass between. Whatever lands on the handle snaps it shut (engine._tickScissors).
    // Levels with the old rules have a small loose pair that cuts the nearest rope by itself.
    build:(s,M,rules)=>{
      if (rules >= 2) {
        const handle=M.Bodies.rectangle(s.x-SCISSORS.half/2,s.y,SCISSORS.half,SCISSORS.h,{isStatic:true}), blades=M.Bodies.rectangle(s.x+SCISSORS.half/2,s.y,SCISSORS.half,SCISSORS.h,{isStatic:true,isSensor:true});
        const b=M.Body.create({parts:[handle,blades],isStatic:true,friction:0.4});
        if(s.angle) M.Body.setAngle(b,s.angle);
        b.plugin={partType:"scissors",tag:s.tag||null,wall:true,_shut:false};
        return {bodies:[b],constraints:[]};
      }
      const b=cat(M,"scissors",s.tag)(M.Bodies.rectangle(s.x,s.y,30,30,{density:0.006,friction:0.5}));
      b.plugin={partType:"scissors",tag:s.tag||null,range:s.range??50,armed:true,_spent:false};
      return {bodies:[b],constraints:[]};
    } },
};

// Pulley: trays at ±side, hanging this far below the wheel, and how far each can travel.
export const PULLEY = { side: 64, hang: 150, pan: 84, travel: 70 };
// Mounted scissors: length of each half and height of the handle.
export const SCISSORS = { half: 46, h: 28 };

// Which way a belt pushes (+1 right, −1 left). A belt the player turns round pushes the
// other way; belts that are part of a level's scenery always push to the right unless
// the level says `follow` — levels published before the flag existed rely on that.
export const conveyorDir = (body) => {
  const pl = body.plugin;
  return (pl.surfaceSpeed < 0 ? -1 : 1) * ((pl.follow || pl.placed) && Math.cos(body.angle) < -0.01 ? -1 : 1);
};

export const SOLAR_MS = 600; // how long light has to fall on a solar panel
export const PALETTE_TYPES = ["ramp","wall","fan","conveyor","seesaw","balloon","domino","bucket","trampoline","gear","crate","pipe","pinwheel","spring","wedge","platform","bowlingpin","weight","rope","gears","tnt","ice","sticky","bumper","magnet","accelerator","vortex","portal","button","gate","saw","oneway","zipline","laser","solar","mirror","cheese","mouse","cat","dog","bone","outlet","switch","lamp","motor","cannon","vacuum","scissors","candle","pulley","jack","tap","toaster","clock","lens","mousewheel","umbrella","car","truck","firetruck","train"];

// `rules`: the level's rules version (see Sim). Parts made for a tray or an icon are new ones.
export function makePart(type, spec, rules = 2) {
  const def = PARTS[type];
  if (!def) throw new Error("unknown part type: " + type);
  return def.build(spec, Matter, rules);
}
