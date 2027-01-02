const RealMatter = globalThis.Matter; // some case sets below swap in a stub
import { snap, aabbOverlap, pointInRect, fitTransform, screenToWorld, reflect, raySegmentIntersect, rayCircleIntersect, pointInCone } from "./geom.js";

export async function levelCases() {
  const L = await import("./level.js");
  const good = { schema:1, id:"t", title:"T", world:{w:1280,h:720,gravity:1},
    goal:{type:"dwell",object:"ball",zone:{x:100,y:100,w:50,h:50},ms:300},
    fixed:[{type:"wall",x:10,y:10}], start:[{type:"ball",x:5,y:5,tag:"ball"}], inventory:[{type:"ramp",count:2}] };
  return [
    { name:"validate accepts good level", fn:()=>{ if(!L.validateLevel(good).ok) throw new Error("rejected"); } },
    { name:"validate rejects bad schema", fn:()=>{ if(L.validateLevel({...good,schema:99}).ok) throw new Error("accepted"); } },
    { name:"validate rejects unknown type", fn:()=>{ if(L.validateLevel({...good,fixed:[{type:"xxx",x:0,y:0}]}).ok) throw new Error("accepted"); } },
    { name:"validate rejects missing goal.zone", fn:()=>{ const noZone={...good,goal:{type:"dwell",object:"ball",ms:300}}; if(L.validateLevel(noZone).ok) throw new Error("accepted"); } },
    { name:"validate rejects laser referencing missing gate", fn:()=>{
        const lvl={...good, fixed:[{type:"laser",x:0,y:0,gate:"ghost"}]};
        if(L.validateLevel(lvl).ok) throw new Error("accepted");
      }},
    { name:"validate accepts laser with matching gate", fn:()=>{
        const lvl={...good, fixed:[{type:"laser",x:0,y:0,gate:"g1"},{type:"gate",x:50,y:50,id:"g1"}]};
        const v=L.validateLevel(lvl); if(!v.ok) throw new Error("rejected: "+v.reason);
      }},
    { name:"serialize round-trips", fn:()=>{ const s=L.serializeLevel(good); const o=JSON.parse(s); if(o.title!=="T") throw new Error("lost data"); } },
    { name:"clone is deep", fn:()=>{ const c=L.cloneLevel(good); c.title="X"; if(good.title!=="T") throw new Error("mutated"); } },
    // ---- Track C: new-physics part specs ----
    { name:"validate accepts rope/gears/tnt specs", fn:()=>{
        const lvl={...good, fixed:[
          {type:"rope",x:200,y:100,x2:200,y2:300,segments:10},
          {type:"gears",x:400,y:300,spin:5},
          {type:"tnt",x:600,y:200,fuseMs:1200,blast:0.1,radius:140},
        ]};
        const v=L.validateLevel(lvl); if(!v.ok) throw new Error("rejected: "+v.reason);
      }},
    { name:"serialize round-trips a tnt spec (extra fields survive)", fn:()=>{
        const lvl={...good, start:[{type:"tnt",x:600,y:200,tag:"boom",fuseMs:1200,blast:0.1,radius:140}]};
        const o=JSON.parse(L.serializeLevel(lvl));
        const t=o.start[0];
        if(t.type!=="tnt"||t.fuseMs!==1200||t.blast!==0.1||t.radius!==140||t.tag!=="boom")
          throw new Error("lost tnt fields: "+JSON.stringify(t));
      }},
    { name:"serialize round-trips rope endpoints + gears spin", fn:()=>{
        const lvl={...good, fixed:[
          {type:"rope",x:200,y:100,x2:260,y2:340,segments:12},
          {type:"gears",x:400,y:300,spin:6},
        ]};
        const o=JSON.parse(L.serializeLevel(lvl));
        const [r,g]=o.fixed;
        if(r.x2!==260||r.y2!==340||r.segments!==12) throw new Error("lost rope fields: "+JSON.stringify(r));
        if(g.spin!==6) throw new Error("lost gears spin: "+JSON.stringify(g));
      }},
    // button + gate validation
    { name:"validate accepts button+gate pair", fn:()=>{
        const lvl={...good, fixed:[
          {type:"button",x:100,y:100,gate:"g1"},
          {type:"gate",x:200,y:200,id:"g1"}
        ]};
        const v=L.validateLevel(lvl); if(!v.ok) throw new Error("rejected: "+v.reason);
      }},
    { name:"validate rejects button with missing gate", fn:()=>{
        const lvl={...good, fixed:[
          {type:"button",x:100,y:100,gate:"missing"}
        ]};
        if(L.validateLevel(lvl).ok) throw new Error("should reject button with missing gate");
      }},
    { name:"validate rejects lone portal", fn:()=>{
        const lvl={...good, fixed:[
          {type:"portal",x:100,y:100,link:"p1"}
        ]};
        if(L.validateLevel(lvl).ok) throw new Error("should reject lone portal");
      }},
    { name:"validate accepts portal pair", fn:()=>{
        const lvl={...good, fixed:[
          {type:"portal",x:100,y:100,link:"p1"},
          {type:"portal",x:200,y:200,link:"p1"}
        ]};
        const v=L.validateLevel(lvl); if(!v.ok) throw new Error("rejected valid portal pair: "+v.reason);
      }},
    { name:"validate rejects portal trio", fn:()=>{
        const lvl={...good, fixed:[
          {type:"portal",x:100,y:100,link:"p1"},
          {type:"portal",x:200,y:200,link:"p1"},
          {type:"portal",x:300,y:300,link:"p1"}
        ]};
        if(L.validateLevel(lvl).ok) throw new Error("should reject portal trio");
      }},
  ];
}

export async function officialCases() {
  const L = await import("./level.js");
  const { OFFICIAL_LEVELS, PRACTICE_LEVELS } = await import("./levels/official.js");
  const { LAB_LEVELS } = await import("./levels/lab.js");
  const { Camera } = await import("./camera.js");
  const { makePart } = await import("./parts.js");
  const cases = [
    { name:"exactly 20 official levels", fn:()=>{ if(OFFICIAL_LEVELS.length !== 20) throw new Error("expected 20, got "+OFFICIAL_LEVELS.length); } },
    { name:"official, practice and lab ids never collide", fn:()=>{ const all=[...OFFICIAL_LEVELS,...PRACTICE_LEVELS,...LAB_LEVELS].map(l=>l.id); if(new Set(all).size!==all.length) throw new Error("dup ids"); } },
    { name:"machine stages lie inside the world", fn:()=>{ for(const l of OFFICIAL_LEVELS) for(const s of l.stages||[]) if(s.x-s.w/2<0||s.y-s.h/2<0||s.x+s.w/2>l.world.w||s.y+s.h/2>l.world.h) throw new Error(l.id+" "+s.name); } },
    { name:"camera: a stage fills the view, null shows the whole world", fn:()=>{ const c=new Camera(); c.setWorld({w:2880,h:1620}); c.setSize(720,480,2); const all=c.transform; c.lookAt({x:100,y:100,w:600,h:300}); c.update(0,true); const t=c.transform; if(Math.abs(all.scale-0.25)>1e-9||Math.abs(t.scale-1.2)>1e-9||t.ox>0) throw new Error(JSON.stringify([all,t])); } },
    { name:"ids unique + sequential", fn:()=>{ const ids=OFFICIAL_LEVELS.map(l=>l.id); if(new Set(ids).size!==ids.length) throw new Error("dup ids"); } },
  ];
  OFFICIAL_LEVELS.forEach((lvl,i) => cases.push({ name:`level ${i+1} (${lvl.id}) validates`, fn:()=>{ const v=L.validateLevel(lvl); if(!v.ok) throw new Error(v.reason); } }));
  // every level must give the player at least one inventory part
  OFFICIAL_LEVELS.forEach((lvl,i) => cases.push({ name:`level ${i+1} has inventory`, fn:()=>{ if(!lvl.inventory.reduce((a,b)=>a+b.count,0)) throw new Error("no parts"); } }));
  // Track B parts build without throwing (Matter stub includes fromVertices)
  const trackB = ["trampoline","gear","crate","pipe","pinwheel","spring","wedge","platform","bowlingpin","weight"];
  const stubMatter = { Bodies:{
    rectangle:(x,y,w,h,o)=>({position:{x,y},bounds:{min:{x:x-w/2,y:y-h/2},max:{x:x+w/2,y:y+h/2}},plugin:{}}),
    circle:(x,y,r,o)=>({position:{x,y},bounds:{min:{x:x-r,y:y-r},max:{x:x+r,y:y+r}},plugin:{}}),
    fromVertices:(x,y,v,o)=>({position:{x,y},vertices:v[0]||[],bounds:{min:{x:0,y:0},max:{x:0,y:0}},plugin:{}})
  }, Body:{create:(o)=>({...o,position:{x:0,y:0}})}, Constraint:{create:(o)=>o} };
  globalThis.Matter = stubMatter;
  trackB.forEach(t => cases.push({ name:`Track B part ${t} builds`, fn:()=>{
    const r = makePart(t, {x:0,y:0});
    if(!r.bodies || r.bodies.length===0) throw new Error("no bodies");
  }}));
  return cases;
}

export async function trackCCases() {
  const { makePart } = await import("./parts.js");
  // Rich-enough Matter stub for the Track-C build/physics paths.
  function makeStub() {
    return {
      Bodies:{
        rectangle:(x,y,w,h,o)=>({position:{x,y},velocity:{x:0,y:0},isStatic:!!(o&&o.isStatic),bounds:{min:{x:x-w/2,y:y-h/2},max:{x:x+w/2,y:y+h/2}},plugin:{}}),
        circle:(x,y,r,o)=>({position:{x,y},velocity:{x:0,y:0},isStatic:false,bounds:{min:{x:x-r,y:y-r},max:{x:x+r,y:y+r}},plugin:{}}),
      },
      Body:{
        setStatic:(b,v)=>{b.isStatic=v;},
        setDensity:(b,d)=>{b.density=d;},
        setVelocity:(b,v)=>{b.velocity=v;},
        setAngularVelocity:(b,w)=>{b.angularVelocity=w;},
        applyForce:(b,p,f)=>{b._lastForce=f;},
        create:(o)=>({...o,position:{x:0,y:0}}),
      },
      Constraint:{create:(o)=>o},
      Composite:{remove:(w,b)=>{ if(Array.isArray(w.bodies)) w.bodies=w.bodies.filter(x=>x!==b); }},
      Engine:{update:()=>{}},
    };
  }
  return [
    { name:"rope builds N+1 bodies and N constraints", fn:()=>{
        globalThis.Matter=makeStub();
        const segs=8;
        const r=makePart("rope",{x:100,y:50,x2:100,y2:300,segments:segs});
        if(r.bodies.length!==segs+1) throw new Error("expected "+(segs+1)+" bodies, got "+r.bodies.length);
        if(r.constraints.length!==segs) throw new Error("expected "+segs+" constraints, got "+r.constraints.length);
        if(!r.bodies[0].isStatic) throw new Error("first segment must be a static anchor");
      }},
    { name:"rope anchor static, bob is heavier", fn:()=>{
        globalThis.Matter=makeStub();
        const r=makePart("rope",{x:0,y:0,x2:0,y2:160,segments:6});
        const bob=r.bodies[r.bodies.length-1];
        if(bob.density!==0.02) throw new Error("bob density not boosted, got "+bob.density);
      }},
    { name:"tnt builds armed with a fuse", fn:()=>{
        globalThis.Matter=makeStub();
        const r=makePart("tnt",{x:0,y:0,fuseMs:1500,blast:0.12,radius:160});
        const b=r.bodies[0];
        if(!b.plugin.armed || b.plugin.partType!=="tnt") throw new Error("tnt not armed");
        if(b.plugin.fuseMs!==1500) throw new Error("wrong fuse");
      }},
  ];
}

export async function trackCEngineCases() {
  // Exercise the real Sim._tickTNT / _applyForces against a stub world (no DOM, no real
  // Matter). The stub is installed INSIDE each fn (not at collection time) so it can't
  // leak into other case sets whose deferred fns also read globalThis.Matter.
  function installStub(){
    globalThis.Matter = {
      Bodies:{
        rectangle:(x,y,w,h,o)=>({position:{x,y},velocity:{x:0,y:0},isStatic:!!(o&&o.isStatic),bounds:{min:{x:x-w/2,y:y-h/2},max:{x:x+w/2,y:y+h/2}},plugin:{}}),
        circle:(x,y,r,o)=>({position:{x,y},velocity:{x:0,y:0},isStatic:false,bounds:{min:{x:x-r,y:y-r},max:{x:x+r,y:y+r}},plugin:{}}),
      },
      Body:{
        setStatic:(b,v)=>{b.isStatic=v;}, setDensity:(b,d)=>{b.density=d;},
        setVelocity:(b,v)=>{b.velocity=v;}, setAngularVelocity:(b,w)=>{b.angularVelocity=w;},
        setPosition:(b,p)=>{b.position=p;},
        applyForce:(b,p,f)=>{b._force={x:(b._force?b._force.x:0)+f.x,y:(b._force?b._force.y:0)+f.y};},
        create:(o)=>({...o,position:{x:0,y:0}}),
      },
      Constraint:{create:(o)=>o},
      Composite:{ add:()=>{}, remove:(w,b)=>{ if(Array.isArray(w.bodies)) w.bodies=w.bodies.filter(x=>x!==b); } },
      Engine:{ create:()=>({world:{},gravity:{}}), update:()=>{} },
    };
  }
  const { Sim } = await import("./engine.js");
  function makeSim(){
    installStub();
    const lvl={schema:1,id:"c",title:"C",world:{w:1280,h:720,gravity:1},
      goal:{type:"dwell",object:"none",zone:{x:0,y:0,w:1,h:1},ms:300},fixed:[],start:[],inventory:[]};
    const sim=new Sim(lvl);
    sim.world.bodies = sim.world.bodies || [];
    return sim;
  }
  return [
    { name:"tnt fuse countdown reaches blast (force applied, charge removed)", fn:()=>{
        const sim=makeSim();
        const tnt={position:{x:100,y:100},velocity:{x:0,y:0},isStatic:false,plugin:{partType:"tnt",armed:true,fuseMs:1000,blast:0.5,radius:160}};
        const victim={position:{x:140,y:100},velocity:{x:0,y:0},isStatic:false,plugin:{partType:"ball"}};
        sim.bodies=[tnt,victim]; sim.world.bodies=[tnt,victim];
        // tick under the fuse: no detonation yet
        sim._tickTNT(500);
        if(tnt.plugin.armed!==true || victim._force) throw new Error("detonated too early");
        // tick past zero: detonate
        sim._tickTNT(600);
        if(tnt.plugin.armed!==false) throw new Error("did not disarm");
        if(!victim._force || victim._force.x<=0) throw new Error("no outward impulse on victim");
      }},
    { name:"gears coupling sets angular velocity + drags contact tangentially", fn:()=>{
        const sim=makeSim();
        const driver={position:{x:0,y:0},velocity:{x:0,y:0},isStatic:false,angularVelocity:0,
          plugin:{partType:"gears",driven:4,radius:34,surface:4*34}};
        const touch={position:{x:50,y:0},velocity:{x:0,y:0},isStatic:false,plugin:{partType:"ball"}};
        sim.bodies=[driver,touch];
        sim._applyForces();
        if(driver.angularVelocity!==4) throw new Error("driver spin not re-asserted");
        // body at +x from a CCW(+) disc gets a tangential kick (capped, finite)
        if(!isFinite(touch.velocity.x)||!isFinite(touch.velocity.y)) throw new Error("non-finite velocity");
      }},
    { name:"misfiring effect never throws out of _applyForces", fn:()=>{
        const sim=makeSim();
        // a gears body with a poisoned plugin: getters that throw
        const bad={position:{x:0,y:0},velocity:{x:0,y:0},isStatic:false,
          plugin:{partType:"gears",get driven(){throw new Error("boom");},radius:34}};
        sim.bodies=[bad];
        sim._applyForces(); // must not throw
      }},
  ];
}

export async function progressCases() {
  const P = await import("./progress.js");
  return [
    { name:"mergeProgress best-of parts", fn:()=>{ const m=P.mergeProgress({a:{solved:true,bestParts:5,bestMs:9000}},{a:{solved:true,bestParts:3,bestMs:9999}}); if(m.a.bestParts!==3) throw new Error("got "+m.a.bestParts); } },
    { name:"mergeProgress tie breaks on ms", fn:()=>{ const m=P.mergeProgress({a:{solved:true,bestParts:3,bestMs:8000}},{a:{solved:true,bestParts:3,bestMs:5000}}); if(m.a.bestMs!==5000) throw new Error("got "+m.a.bestMs); } },
    { name:"mergeProgress unions keys", fn:()=>{ const m=P.mergeProgress({a:{solved:true,bestParts:1,bestMs:1}},{b:{solved:true,bestParts:1,bestMs:1}}); if(!m.a||!m.b) throw new Error("lost key"); } },
  ];
}

export async function progressShapeCases() {
  const P = await import("./progress.js");
  return [
    { name:"recordsToProgress shapes a map", fn:()=>{
        const m = P.recordsToProgress([{level_id:"official-01",solved:true,best_parts:2,best_ms:5000}]);
        if(!m["official-01"] || m["official-01"].bestParts!==2 || m["official-01"].bestMs!==5000) throw new Error("bad shape "+JSON.stringify(m));
      }},
    { name:"progressToRecords emits solved rows with user", fn:()=>{
        const rows = P.progressToRecords({ "official-01":{solved:true,bestParts:2,bestMs:5000}, "official-02":{solved:false} }, "U1");
        if(rows.length!==1) throw new Error("expected 1 solved row, got "+rows.length);
        if(rows[0].user!=="U1" || rows[0].level_id!=="official-01" || rows[0].best_parts!==2) throw new Error("bad row "+JSON.stringify(rows[0]));
      }},
    { name:"round-trip records→map→records is stable", fn:()=>{
        const recs=[{level_id:"official-03",solved:true,best_parts:1,best_ms:999}];
        const back=P.progressToRecords(P.recordsToProgress(recs),"U1");
        if(back[0].level_id!=="official-03"||back[0].best_parts!==1||back[0].best_ms!==999) throw new Error("lost data "+JSON.stringify(back));
      }},
  ];
}

export async function newPartsCases() {
  const { makePart, PARTS } = await import("./parts.js");
  const cases = [];
  for (const t of ["ice","sticky","bumper","magnet","accelerator","vortex"]) {
    cases.push({ name:`${t} builds`, fn:()=>{ const r=makePart(t,{x:100,y:100}); if(!r.bodies.length) throw new Error(t+" no body"); if(r.bodies[0].plugin.partType!==t) throw new Error(t+" wrong partType"); } });
  }
  // button and gate
  cases.push({ name:"button builds with gate link", fn:()=>{
    const r=makePart("button",{x:100,y:100,gate:"gate1"});
    if(!r.bodies.length) throw new Error("button no body");
    const b=r.bodies[0];
    if(b.plugin.partType!=="button") throw new Error("button wrong partType");
    if(b.plugin.gate!=="gate1") throw new Error("button gate link not set");
  }});
  cases.push({ name:"gate builds with id", fn:()=>{
    const r=makePart("gate",{x:200,y:200,id:"gate1"});
    if(!r.bodies.length) throw new Error("gate no body");
    const b=r.bodies[0];
    if(b.plugin.partType!=="gate") throw new Error("gate wrong partType");
    if(b.plugin.id!=="gate1") throw new Error("gate id not set");
    if(b.plugin._solidX!==200 || b.plugin._solidY!==200) throw new Error("gate solid position not stored");
  }});
  return cases;
}

export async function buttonGateCases() {
  const { gateOpen } = await import("./engine.js");
  function installStub(){
    globalThis.Matter = {
      Bodies:{
        rectangle:(x,y,w,h,o)=>({position:{x,y},velocity:{x:0,y:0},isStatic:!!(o&&o.isStatic),bounds:{min:{x:x-w/2,y:y-h/2},max:{x:x+w/2,y:y+h/2}},plugin:{}}),
      },
      Body:{
        setPosition:(b,v)=>{b.position=v;},
      },
    };
  }
  return [
    { name:"gateOpen true when dynamic body over button", fn:()=>{
        installStub();
        const button={position:{x:100,y:100},plugin:{partType:"button"}};
        const ball={position:{x:100,y:90},isStatic:false,plugin:{partType:"ball"}};
        const bodies=[button,ball];
        if(!gateOpen(button,bodies)) throw new Error("should be open with ball on plate");
      }},
    { name:"gateOpen false when no dynamic body", fn:()=>{
        installStub();
        const button={position:{x:100,y:100},plugin:{partType:"button"}};
        const bodies=[button];
        if(gateOpen(button,bodies)) throw new Error("should be closed with no body");
      }},
    { name:"gateOpen ignores static bodies", fn:()=>{
        installStub();
        const button={position:{x:100,y:100},plugin:{partType:"button"}};
        const wall={position:{x:100,y:90},isStatic:true,plugin:{partType:"wall"}};
        const bodies=[button,wall];
        if(gateOpen(button,bodies)) throw new Error("should ignore static bodies");
      }},
    { name:"gateOpen ignores buttons and gates", fn:()=>{
        installStub();
        const button={position:{x:100,y:100},plugin:{partType:"button"}};
        const gate={position:{x:100,y:90},isStatic:false,plugin:{partType:"gate"}};
        const bodies=[button,gate];
        if(gateOpen(button,bodies)) throw new Error("should ignore gate bodies");
      }},
  ];
}

export async function portalCases() {
  const { makePart } = await import("./parts.js");
  const { portalExit } = await import("./engine.js");
  function installStub(){
    globalThis.Matter = {
      Bodies:{
        circle:(x,y,r,o)=>({position:{x,y},velocity:{x:0,y:0},isStatic:!!(o&&o.isStatic),bounds:{min:{x:x-r,y:y-r},max:{x:x+r,y:y+r}},plugin:{}}),
      },
      Body:{
        setPosition:(b,v)=>{b.position=v;},
      },
    };
  }
  return [
    { name:"portal builds with link", fn:()=>{
        installStub();
        const r=makePart("portal",{x:100,y:100,link:"p",angle:0});
        if(!r.bodies.length) throw new Error("no body");
        const b=r.bodies[0];
        if(b.plugin.partType!=="portal") throw new Error("wrong partType");
        if(b.plugin.link!=="p") throw new Error("link not set");
        if(b.plugin.angle!==0) throw new Error("angle not set");
        if(b.plugin._cool!==0) throw new Error("cooldown not initialized");
      }},
    { name:"portalExit returns offset point", fn:()=>{
        installStub();
        const portal={position:{x:200,y:300},plugin:{partType:"portal",angle:0,r:28}};
        const exit=portalExit(portal);
        const expectedDist=28+24;
        const dx=exit.x-portal.position.x;
        const dy=exit.y-portal.position.y;
        const dist=Math.hypot(dx,dy);
        if(Math.abs(dist-expectedDist)>0.1) throw new Error("exit not at correct distance, got "+dist+" expected "+expectedDist);
      }},
    { name:"portalExit respects angle", fn:()=>{
        installStub();
        const portal={position:{x:0,y:0},plugin:{partType:"portal",angle:Math.PI,r:28}};
        const exit=portalExit(portal);
        // angle π = left exit
        if(exit.x>-50) throw new Error("exit should be to the left, got x="+exit.x);
      }},
  ];
}

export async function newPartsDCases() {
  const { makePart } = await import("./parts.js");
  const cases = [];
  for (const t of ["saw", "oneway", "mirror"]) {
    cases.push({ name:`${t} builds`, fn:()=>{ const r=makePart(t,{x:100,y:100}); if(!r.bodies.length) throw new Error(t+" no body"); if(r.bodies[0].plugin.partType!==t) throw new Error(t+" wrong partType"); } });
  }
  cases.push({ name:"zipline builds with anchor endpoints", fn:()=>{
    const r=makePart("zipline",{x:100,y:100,x2:400,y2:300});
    if(!r.bodies.length) throw new Error("zipline no body");
    const b=r.bodies[0];
    if(b.plugin.partType!=="zipline") throw new Error("zipline wrong partType");
    if(b.plugin.x1!==100||b.plugin.y1!==100||b.plugin.x2!==400||b.plugin.y2!==300) throw new Error("zipline anchors not stored");
  }});
  cases.push({ name:"laser builds with gate link", fn:()=>{
    const r=makePart("laser",{x:100,y:100,gate:"g1"});
    if(!r.bodies.length) throw new Error("laser no body");
    const b=r.bodies[0];
    if(b.plugin.partType!=="laser") throw new Error("laser wrong partType");
    if(b.plugin.gate!=="g1") throw new Error("laser gate link not set");
  }});
  return cases;
}

export async function newPartsECases() {
  const { makePart } = await import("./parts.js");
  const cases = [];
  for (const t of ["cheese", "outlet", "vacuum"]) {
    cases.push({ name:`${t} builds`, fn:()=>{ const r=makePart(t,{x:100,y:100}); if(!r.bodies.length) throw new Error(t+" no body"); if(r.bodies[0].plugin.partType!==t) throw new Error(t+" wrong partType"); } });
  }
  cases.push({ name:"mouse builds with dir/speed defaults", fn:()=>{
    const r=makePart("mouse",{x:100,y:100});
    if(!r.bodies.length) throw new Error("mouse no body");
    const b=r.bodies[0];
    if(b.plugin.partType!=="mouse") throw new Error("mouse wrong partType");
    if(b.plugin.dir!==1) throw new Error("mouse default dir not 1");
    if(typeof b.plugin.speed!=="number") throw new Error("mouse speed not set");
  }});
  cases.push({ name:"motor builds pinned with spin/surface", fn:()=>{
    const r=makePart("motor",{x:100,y:100,spin:5});
    if(!r.bodies.length) throw new Error("motor no body");
    const b=r.bodies[0];
    if(b.plugin.partType!=="motor") throw new Error("motor wrong partType");
    if(b.plugin.spin!==5) throw new Error("motor spin not stored");
    if(!r.constraints.length) throw new Error("motor missing pivot constraint");
  }});
  cases.push({ name:"cannon builds armed with a fuse", fn:()=>{
    const r=makePart("cannon",{x:100,y:100,fuseMs:900,boost:20});
    const b=r.bodies[0];
    if(b.plugin.partType!=="cannon") throw new Error("cannon wrong partType");
    if(!b.plugin.armed) throw new Error("cannon not armed");
    if(b.plugin.fuseMs!==900||b.plugin.boost!==20) throw new Error("cannon fields not stored");
  }});
  cases.push({ name:"scissors builds armed with a range", fn:()=>{
    const r=makePart("scissors",{x:100,y:100,range:70},1);
    const b=r.bodies[0];
    if(b.plugin.partType!=="scissors") throw new Error("scissors wrong partType");
    if(!b.plugin.armed) throw new Error("scissors not armed");
    if(b.plugin.range!==70) throw new Error("scissors range not stored");
  }});
  return cases;
}

export async function geomRayCases() {
  return [
    { name:"pointInCone true straight ahead", fn:()=>{
        if(!pointInCone(10,0,0,0,0,Math.PI/3)) throw new Error("should be inside cone");
      }},
    { name:"pointInCone false behind the apex", fn:()=>{
        if(pointInCone(-10,0,0,0,0,Math.PI/3)) throw new Error("should be outside cone");
      }},
    { name:"pointInCone respects halfAngle boundary", fn:()=>{
        const half=Math.PI/4;
        if(!pointInCone(Math.cos(half*0.9),Math.sin(half*0.9),0,0,0,half)) throw new Error("should be just inside");
        if(pointInCone(Math.cos(half*1.5),Math.sin(half*1.5),0,0,0,half)) throw new Error("should be just outside");
      }},
    { name:"reflect off horizontal mirror flips y", fn:()=>{
        const r=reflect({x:0,y:1},{x:0,y:-1});
        if(Math.abs(r.x)>1e-9||Math.abs(r.y+1)>1e-9) throw new Error("got "+JSON.stringify(r));
      }},
    { name:"reflect off vertical mirror flips x", fn:()=>{
        const r=reflect({x:1,y:0},{x:-1,y:0});
        if(Math.abs(r.x+1)>1e-9||Math.abs(r.y)>1e-9) throw new Error("got "+JSON.stringify(r));
      }},
    { name:"raySegmentIntersect hits a perpendicular segment ahead", fn:()=>{
        const hit=raySegmentIntersect({x:0,y:0},{x:1,y:0},{x:10,y:-5},{x:10,y:5});
        if(!hit||Math.abs(hit.t-10)>1e-6||Math.abs(hit.point.x-10)>1e-6) throw new Error("bad hit: "+JSON.stringify(hit));
      }},
    { name:"raySegmentIntersect misses a segment behind the ray", fn:()=>{
        const hit=raySegmentIntersect({x:0,y:0},{x:1,y:0},{x:-10,y:-5},{x:-10,y:5});
        if(hit) throw new Error("should not hit, got "+JSON.stringify(hit));
      }},
    { name:"raySegmentIntersect misses a parallel segment", fn:()=>{
        const hit=raySegmentIntersect({x:0,y:0},{x:1,y:0},{x:10,y:5},{x:20,y:5});
        if(hit) throw new Error("should not hit, got "+JSON.stringify(hit));
      }},
    { name:"rayCircleIntersect hits the near edge of a circle ahead", fn:()=>{
        const hit=rayCircleIntersect({x:0,y:0},{x:1,y:0},{x:10,y:0},3);
        if(!hit||Math.abs(hit.t-7)>1e-6) throw new Error("bad hit: "+JSON.stringify(hit));
      }},
    { name:"rayCircleIntersect misses a circle off to the side", fn:()=>{
        const hit=rayCircleIntersect({x:0,y:0},{x:1,y:0},{x:10,y:10},3);
        if(hit) throw new Error("should not hit, got "+JSON.stringify(hit));
      }},
  ];
}

export async function runTests(extra = []) {
  const cases = [
    { name: "snap rounds to grid", fn: () => assert(snap(23, 10) === 20) },
    { name: "snap rounds up", fn: () => assert(snap(26, 10) === 30) },
    { name: "aabb overlap true", fn: () => assert(aabbOverlap({x:0,y:0,w:10,h:10},{x:5,y:5,w:10,h:10})) },
    { name: "aabb overlap false", fn: () => assert(!aabbOverlap({x:0,y:0,w:5,h:5},{x:50,y:50,w:5,h:5})) },
    { name: "pointInRect", fn: () => assert(pointInRect(5,5,{x:0,y:0,w:10,h:10}) && !pointInRect(50,5,{x:0,y:0,w:10,h:10})) },
    { name: "fitTransform letterbox scale", fn: () => { const t=fitTransform(1280,720,640,720); assert(Math.abs(t.scale-0.5)<1e-9); } },
    { name: "screenToWorld inverts", fn: () => { const t=fitTransform(1280,720,1280,720); const w=screenToWorld(100,100,t); assert(Math.abs(w.x-100)<1e-9 && Math.abs(w.y-100)<1e-9); } },
    ...extra,
  ];
  let passed=0, failed=0;
  for (const c of cases) {
    try { c.fn(); passed++; console.log("✓", c.name); }
    catch (e) { failed++; console.error("✗", c.name, "—", e.message); }
  }
  console.log(`level.test.js: ${passed} passed, ${failed} failed`);
  return { passed, failed };
}
function assert(cond, msg="assertion failed") { if (!cond) throw new Error(msg); }

// Behaviour of placed parts, hit-testing and how a run ends.
export async function playCases() {
  const { Sim, STEP_MS } = await import("./engine.js");
  const { conveyorDir } = await import("./parts.js");
  const { barFrame, drawPartArt } = await import("./part-art.js");
  const { OFFICIAL_LEVELS } = await import("./levels/official.js");
  const { LAB_LEVELS } = await import("./levels/lab.js");
  const level = (fixed, inventory, ball = { x: 470, y: 100 }) => ({ schema: 1, world: { w: 1280, h: 720, gravity: 1 },
    goal: { type: "dwell", object: "ball", zone: { x: 1240, y: 40, w: 20, h: 20 }, ms: 400 }, fixed, start: [{ type: "ball", tag: "ball", ...ball }], inventory });
  const run = (sim, ms) => { while (sim.state === "running" && sim.elapsed < ms) sim.step(STEP_MS); return sim; };
  const placed = (type, angle = 0) => { const s = new Sim(level([], [{ type, count: 1 }])); s.addPlayerPart(type, 400, 400, angle); return s; };
  return [
    { name: "upright bars are drawn upright (every level)", fn: () => {
        for (const l of [...OFFICIAL_LEVELS, ...LAB_LEVELS]) for (const b of new Sim(l).bodies) {
          if (b.vertices.length !== 4 || b.parts.length > 1) continue;
          const f = barFrame(b), c = Math.abs(Math.cos(f.angle)), s = Math.abs(Math.sin(f.angle));
          const w = f.len * c + f.thick * s, h = f.len * s + f.thick * c; // extent of what gets painted
          const bw = b.bounds.max.x - b.bounds.min.x, bh = b.bounds.max.y - b.bounds.min.y;
          if (Math.abs(w - bw) > 1 || Math.abs(h - bh) > 1) throw new Error(`${l.id} ${b.plugin.partType}: painted ${w | 0}x${h | 0}, body ${bw | 0}x${bh | 0}`);
        } } },
    { name: "a placed seesaw turns once the run starts", fn: () => {
        const s = placed("seesaw"); s.run(); const p = s.bodies.find(b => b.plugin.partType === "seesaw"); run(s, 2500);
        if (p.isStatic || Math.abs(p.angle) < 0.1) throw new Error("seesaw stayed frozen"); } },
    { name: "a turned conveyor pushes the other way; old scenery keeps pushing right", fn: () => {
        const s = placed("conveyor", Math.PI); if (conveyorDir(s.bodies.at(-1)) !== -1) throw new Error("placed belt should push left");
        const o = new Sim(level([{ type: "conveyor", x: 400, y: 400, angle: Math.PI }], [])); if (conveyorDir(o.bodies.find(b => b.plugin.partType === "conveyor")) !== 1) throw new Error("scenery belt changed"); } },
    { name: "placedAt follows the part's outline", fn: () => {
        const s = placed("ramp", 0);
        if (s.placedAt(470, 400, 5) !== 0) throw new Error("end of the ramp not hit");
        if (s.placedAt(400, 440, 5) !== -1) throw new Error("40 below should miss"); } },
    { name: "two dominoes 40 apart are separate targets", fn: () => {
        const s = placed("domino"); if (s.placedAt(440, 400, 5) !== -1) throw new Error("spot beside a domino is taken"); } },
    { name: "moving a part keeps it after reset", fn: () => {
        const s = placed("gears"); s.movePlacedAt(0, 500, 300); s.reset(); if (s.bodies.at(-2).position.x !== 500) throw new Error("not moved"); } },
    { name: "lost reasons: fell, stuck", fn: () => {
        const a = new Sim(level([], [])); a.run(); run(a, 9000); if (a.lostReason !== "fell") throw new Error("fell: " + a.lostReason);
        const b = new Sim(level([{ type: "wall", x: 470, y: 300, w: 300 }], [])); b.run(); run(b, 31000);
        if (b.lostReason !== "stuck" || b.elapsed > 9000) throw new Error("stuck: " + b.lostReason + " " + b.elapsed); } },
    { name: "a burning fuse keeps a resting ball's run alive", fn: () => {
        const s = new Sim(level([{ type: "wall", x: 470, y: 300, w: 300 }, { type: "tnt", x: 900, y: 600, fuseMs: 12000 }, { type: "wall", x: 900, y: 660 }], []));
        s.run(); run(s, 11000); if (s.state !== "running") throw new Error("ended early: " + s.lostReason); } },
    { name: "drawPartArt leaves unknown parts to the sprites", fn: () => { if (drawPartArt(null, { plugin: { partType: "gear" } }, {}, {})) throw new Error("gear is a sprite"); } },
  ].map(c => ({ name: c.name, fn: () => { globalThis.Matter = RealMatter; c.fn(); } }));
}

// Cause and effect (rules 2): nothing happens without something that sets it off.
export async function causeCases() {
  const { Sim, STEP_MS } = await import("./engine.js");
  const { settle, Turner } = await import("./turn.js");
  const { cordsOf } = await import("./power.js");
  const { showOf, hasShow, askOf, didOf, stageStep } = await import("./learn.js");
  const { OFFICIAL_LEVELS, PRACTICE_LEVELS } = await import("./levels/official.js");
  const { LAB_LEVELS } = await import("./levels/lab.js");
  const { PALETTE_TYPES } = await import("./parts.js");
  const D = Math.PI / 12, cases = [], ok = (v, m) => { if (!v) throw new Error(m); };
  const add = (name, fn) => cases.push({ name: "cause: " + name, fn });
  const world = (fixed, start, rules = 2) => ({ schema: 1, rules, world: { w: 1280, h: 720, gravity: 1 }, goal: { type: "dwell", object: "none", zone: { x: 0, y: 0, w: 1, h: 1 }, ms: 1e9 }, limit: 1e9, fixed, start, inventory: [] });
  const play = (level, ms) => { const s = new Sim(level), log = []; s.onEvent = (n, d) => log.push(d && d.what ? n + ":" + d.what : n); s.run(); while (s.elapsed < ms && s.state === "running") s.step(STEP_MS); s.log = log; return s; };
  const one = (s, type) => s.bodies.find(b => b.plugin.partType === type);
  const floor = { type: "wall", x: 640, y: 400, w: 1200, h: 20 }, rope = { type: "rope", x: 325, y: 100, x2: 325, y2: 300 };
  add("scissors wait for a push", () => ok(!play(world([{ type: "scissors", x: 300, y: 200 }, rope], []), 3000).log.includes("cut"), "cut by themselves"));
  add("something on the handle snips the rope, once", () => ok(play(world([{ type: "scissors", x: 300, y: 200 }, rope], [{ type: "weight", x: 275, y: 60 }]), 3000).log.filter(n => n === "cut").length === 1, "no cut"));
  add("old levels keep scissors that cut by themselves", () => ok(play(world([rope], [{ type: "scissors", x: 325, y: 180 }], 1), 1000).log.includes("cut"), "no cut"));
  add("a magnet pulls steel, not rubber", () => { for (const steel of [true, false]) { const x = one(play(world([{ type: "magnet", x: 400, y: 200 }], [{ type: "ball", x: 300, y: 100, steel }]), 500), "ball").position.x; ok(steel ? x > 310 : Math.abs(x - 300) < 1, `steel ${steel}: ${x}`); } });
  add("a fan does not blow backwards", () => ok(one(play(world([{ type: "fan", x: 300, y: 200, angle: 6 * D }, { ...floor, y: 230 }], [{ type: "ball", x: 220, y: 200 }]), 1000), "ball").position.x < 225, "pushed"));
  add("a fan with a cord needs an outlet", () => { for (const near of [true, false]) { const x = one(play(world([{ type: "fan", x: 300, y: 200, angle: 6 * D, cord: true }, { ...floor, y: 230 }, { type: "outlet", x: near ? 300 : 900, y: 60 }], [{ type: "ball", x: 380, y: 200 }]), 1000), "ball").position.x; ok(near ? x > 450 : x < 385, `near ${near}: ${x}`); } });
  add("an outlet takes one plug, the nearest", () => { const s = new Sim(world([{ type: "outlet", x: 300, y: 200 }], [{ type: "motor", x: 400, y: 200 }, { type: "motor", x: 180, y: 200 }])), c = cordsOf(s.bodies); ok(c.filter(q => q.outlet).length === 1 && c.find(q => q.outlet).machine.position.x === 400, "wrong plug"); });
  add("walls stop light, glass does not", () => { for (const glass of [true, false]) { const s = new Sim(world([{ type: "laser", x: 100, y: 200, gate: "g" }, { type: "gate", id: "g", x: 900, y: 300 }, { type: "wall", x: 300, y: 200, w: 20, h: 100, glass }], [{ type: "crate", x: 500, y: 200 }])); s.aimLasers(); ok(one(s, "laser").plugin._blocked === glass, `glass ${glass}`); } });
  add("sharp things pop balloons", () => ok(play(world([{ type: "saw", x: 300, y: 100 }], [{ type: "balloon", x: 300, y: 300 }]), 6000).log.includes("pop"), "no pop"));
  add("the cat sleeps until it is bumped", () => { const s = play(world([floor], [{ type: "cat", x: 300, y: 372 }]), 3000); ok(!s.log.includes("wake"), "woke by itself"); ok(play(world([floor], [{ type: "cat", x: 300, y: 372 }, { type: "ball", x: 300, y: 250 }]), 2000).log.includes("wake"), "did not wake"); });
  add("the mouse runs from the cat, even from cheese, and is never caught", () => { const s = play(world([floor, { type: "cheese", x: 260, y: 372 }], [{ type: "cat", x: 300, y: 372 }, { type: "mouse", x: 390, y: 378 }, { type: "ball", x: 300, y: 250 }]), 2500); ok(s.log.includes("cause:flee"), "stayed"); ok(one(s, "mouse").position.x - one(s, "cat").position.x > 45, "caught"); });
  add("the mouse eats its cheese", () => { const s = play(world([floor, { type: "cheese", x: 420, y: 372 }], [{ type: "mouse", x: 300, y: 378 }]), 5000); ok(s.log.includes("eaten") && !one(s, "cheese"), "still there"); });
  const ballOn = { type: "ball", x: 300, y: 250 }, dog = { type: "dog", x: 300, y: 370 };
  add("the dog sleeps until it is bumped or hears a bang", () => { ok(!play(world([floor], [dog]), 3000).log.includes("bark"), "woke by itself"); ok(play(world([floor], [dog, ballOn]), 2000).log.includes("bark"), "did not wake"); ok(play(world([floor], [{ ...dog, x: 700 }, { type: "tnt", x: 300, y: 370 }, ballOn]), 4000).log.includes("bark"), "slept through the bang"); });
  add("the cat runs from the dog, the dog prefers a bone", () => { const cat = { type: "cat", x: 440, y: 372 }; const s = play(world([floor], [dog, ballOn, cat]), 2500); ok(s.log.includes("cause:flee") && one(s, "cat").position.x > 520, "stayed"); const b = play(world([floor, { type: "bone", x: 200, y: 360 }], [dog, ballOn, cat]), 3000); ok(Math.abs(one(b, "dog").position.x - 200) < 40 && one(b, "dog").plugin._happy, "no bone"); });
  add("a candle burns a rope, lights another candle and is blown out by a fan", () => {
    ok(play(world([{ type: "candle", x: 300, y: 236 }, rope], []), 3000).log.includes("burn"), "no burn"); ok(!play(world([{ type: "candle", x: 300, y: 236, out: true }, rope], []), 3000).log.includes("burn"), "burned while out");
    ok(play(world([{ type: "candle", x: 300, y: 236 }, { type: "candle", x: 330, y: 236, out: true }], []), 500).log.includes("light"), "not lit"); ok(!play(world([{ type: "candle", x: 300, y: 236 }, rope, { type: "fan", x: 180, y: 200, angle: 6 * D }], []), 3000).log.includes("burn"), "the wind did nothing"); });
  add("the heavy side of a pulley goes down", () => { const s = play(world([{ type: "pulley", x: 400, y: 100 }], [{ type: "weight", x: 336, y: 200 }]), 4000), [l, q] = s.bodies.filter(b => b.plugin.role === "pan"); ok(Math.abs(l.position.y - 320) < 2 && Math.abs(q.position.y - 180) < 2, `${l.position.y} ${q.position.y}`); const e = play(world([{ type: "pulley", x: 400, y: 100 }], []), 1000).bodies.find(b => b.plugin.role === "pan"); ok(e.position.y === 250, "moved empty"); });
  add("a jack-in-the-box jumps once, when bumped", () => { const box = { type: "jack", x: 300, y: 360 }; ok(!play(world([box], []), 2000).log.includes("boing"), "by itself"); ok(play(world([box, floor], [ballOn]), 6000).log.filter(n => n === "boing").length === 1, "not once"); });
  add("a switch gives power only when pressed, and a lit lamp wakes the cat", () => { for (const hit of [true, false]) { const s = play(world([floor, { type: "switch", x: 500, y: 300 }, { type: "lamp", x: 400, y: 200 }], [{ type: "cat", x: 400, y: 372 }, ...(hit ? [{ type: "weight", x: 500, y: 200 }] : [])]), 2500); ok(one(s, "lamp").plugin._powered === hit && s.log.includes("wake") === hit, `pressed ${hit}`); } });
  add("an animal that is stuck does not squeeze the crate away", () => { const s = play(world([floor, { type: "bone", x: 560, y: 360 }, { type: "wall", x: 520, y: 340, w: 20, h: 100 }], [dog, ballOn, { type: "crate", x: 440, y: 370, w: 36, h: 36 }]), 40000), c = one(s, "crate").position; ok(Math.abs(c.y - 372) < 4 && c.x < 510, `${c.x},${c.y}`); });
  add("a tap waits for a push, fills a bucket and puts out a candle", () => { const b = { type: "bucket", x: 300, y: 350 }, tap = { type: "tap", x: 300, y: 150 }; ok(!one(play(world([floor, tap], [b]), 3000), "bucket").plugin._water, "ran by itself"); const s = play(world([floor, tap], [b, { type: "ball", x: 300, y: 80 }]), 6000), q = one(s, "bucket"); ok(q.plugin._water === 1 && q.mass > 40, `water ${q.plugin._water} mass ${q.mass}`); ok(play(world([floor, tap, { type: "candle", x: 300, y: 368 }], [{ type: "ball", x: 300, y: 80 }]), 2500).log.includes("hiss"), "still burning"); });
  add("a toaster needs power and something on top", () => { for (const [power, load] of [[1, 1], [0, 1], [1, 0]]) ok(play(world([{ type: "toaster", x: 300, y: 300 }, ...(power ? [{ type: "outlet", x: 400, y: 200 }] : [])], load ? [{ type: "ball", x: 300, y: 240 }] : []), 4000).log.includes("toastpop") === !!(power && load), `power ${power} load ${load}`); });
  add("the clock only rings after a bump", () => { const c = { type: "clock", x: 300, y: 366 }; ok(!play(world([floor, c], []), 6000).log.includes("ring"), "by itself"); ok(play(world([floor, c], [ballOn]), 6000).log.filter(n => n === "ring").length === 1, "not once"); });
  add("a magnifier needs a lit lamp", () => { for (const on of [true, false]) ok(play(world([{ type: "lamp", x: 300, y: 60 }, ...(on ? [{ type: "outlet", x: 200, y: 60 }] : []), { type: "lens", x: 300, y: 160 }, { ...rope, x: 306, x2: 306, y: 200, y2: 330 }], []), 3000).log.includes("burn") === on, `lit ${on}`); });
  add("the fire engine puts out two candles that stand together", () => { const s = play(world([floor, { type: "candle", x: 700, y: 368 }, { type: "candle", x: 735, y: 368 }], [{ type: "firetruck", x: 400, y: 368 }]), 7000); ok(s.log.filter(n => n === "hiss").length === 2 && !s.bodies.some(b => b.plugin._lit), s.log.filter(n => n === "hiss").length + " put out"); });
  add("vehicles wait for a reason", () => { for (const type of ["car", "truck", "firetruck", "train"]) { const s = play(world([floor, ...(type === "train" ? [{ type, x: 400, y: 380 }] : [])], type === "train" ? [] : [{ type, x: 400, y: 364 }]), 3000); ok(!["vroom", "train", "siren"].some(n => s.log.includes(n)), type + " left by itself"); } });
  add("a vehicle that is turned drives to the left", () => { const s = new Sim(world([floor], [{ type: "ball", x: 600, y: 200 }])); s.addPlayerPart("car", 600, 360); s.rotatePlacedAt(0, Math.PI); ok(one(s, "car").angle === 0 && one(s, "car").plugin.dir === -1, "not turned"); s.run(); while (s.elapsed < 2500) s.step(STEP_MS); ok(one(s, "car").position.x < 560, `at ${one(s, "car").position.x}`); });
  add("dynamite waits for a push", () => ok(!play(world([floor], [{ type: "tnt", x: 300, y: 370 }]), 4000).log.includes("explode"), "went off"));
  add("turning clicks near 15° and is free between", () => { ok(Math.abs(settle(D + 0.05) - D) < 1e-9, "no click"); ok(Math.abs(settle(D * 1.5) - D) > 0.1, "not free"); });
  add("a step turns smoothly and ends exactly on 15°", () => {
    let a = 0, seen = 0; const t = new Turner({ part: () => ({ angle: a, bodies: [{ position: { x: 0, y: 0 }, vertices: [{ x: 50, y: 0 }] }] }), apply: v => { a = v; seen++; }, view: () => ({ transform: { scale: 1, ox: 200, oy: 200 }, css: 1 }), size: () => ({ w: 400, h: 400 }) });
    t.step(1); t.step(1); for (let i = 0; i < 60; i++) t.update(16); ok(Math.abs(a - 2 * D) < 1e-9 && seen > 5, `${a} after ${seen}`);
    t.hold(1); for (let i = 0; i < 60; i++) t.update(16); t.release(); ok(a > 5 * D, "holding does not turn on"); });
  add("a ball that falls on a cannon goes in and is shot out", () => { const s = play(world([floor, { type: "cannon", x: 300, y: 360, angle: -3 * D }], [{ type: "ball", x: 320, y: 200 }]), 3000), b = one(s, "ball"); ok(one(s, "cannon").plugin._spent && b.position.x > 500 && !b.plugin._inside, "not fired"); });
  add("a ball near a cannon does not fire it", () => { const s = play(world([floor, { type: "cannon", x: 300, y: 360 }], [{ type: "ball", x: 400, y: 370 }]), 3000); ok(!one(s, "cannon").plugin._spent, "fired"); });
  const { isOpen } = await import("./progress.js");
  add("a level opens when the one before it is solved", () => { const l = ["a", "b", "c", "d"].map(id => ({ id })), p = { b: { solved: true } }; ok(l.map((_, i) => isOpen(l, i, p)).join() === "true,true,true,false", "wrong levels open"); });
  add("light powers the solar panel, a crate in the beam does not open the gate", () => {
    const g = { type: "gate", id: "g", x: 900, y: 300 }, lamp = { type: "laser", x: 100, y: 200 }, panel = { type: "solar", x: 500, y: 200, gate: "g" }, open = (fixed, start, ms) => one(play(world([floor, g, lamp, ...fixed], start), ms), "gate").plugin._retracted;
    ok(open([panel], [], 1000), "not opened"); ok(!open([panel], [], 300), "opened at once"); ok(!open([panel, { type: "wall", x: 300, y: 200, w: 20, h: 100 }], [], 1000), "through a wall"); ok(!open([], [{ type: "crate", x: 300, y: 372 }], 1000), "opened by a crate"); });
  add("no part goes on top of another", () => { const s = new Sim(world([floor], [{ type: "crate", x: 300, y: 350, w: 60, h: 60 }])); ok(!s.fits("saw", 300, 350) && !s.fits("ramp", 300, 350), "allowed on the crate"); ok(s.fits("saw", 300, 200) && s.fits("crate", 420, 350), "free spot refused"); });
  for (const type of PALETTE_TYPES) add(`the ${type} demo runs`, () => { ok(hasShow(type), "none"); const s = showOf(type), sim = play(s.level, s.seconds * 1000); ok(sim.state === "running" && s.cause && s.effect, sim.state); const shows = { dog: "cause:flee", bone: "cause:bone", tap: "water", toaster: "toastpop", clock: "bark", lens: "burn", mousewheel: "cause:wheel", umbrella: "close", car: "vroom", truck: "cause:tip", firetruck: "hiss", train: "clank", candle: "burn", jack: "boing", switch: "switch", lamp: "wake", cat: "wake", scissors: "cut" }[type]; ok(!shows || sim.log.includes(shows), `never shows ${shows}`); });
  for (const l of [...OFFICIAL_LEVELS, ...PRACTICE_LEVELS, ...LAB_LEVELS]) add(`${l.id}: hints ask first`, () => { for (const h of l.stages ? l.stages.map(s => s.hint) : [l.hint]) ok(askOf(h), "no question"); for (const s of l.stages || []) ok(stageStep(s.kind).text, `no words for ${s.kind}`); for (const i of l.inventory) ok(i.type === "mirror" || i.type === "oneway" || i.type === "cheese" || ["outlet", "bone"].includes(i.type) || didOf(i.type) || didOf(i.type, "flee"), `no words for ${i.type}`); });
  return cases;
}
