'use strict';
/* Field Notes Four: Flyway.
   Downtown, autumn, night. A new glass tower has switched on a light show and a sky-beam for its opening week, and the
   migration is going round and round in it. One first-year warbler has dropped out of her flock; the flock leaves the
   park at first light. Nobody is the villain: the lights run on a schedule set three time zones away.
   SEARCH (bearings on a shared map) -> REACH -> SWITCH OFF (three places at once) -> LEAD HOME (through hazards you prepare).
   Frankie has the air and the roofs, Mags has the pipes, Pim has the walls and whatever she strings between them. */
(() => {
  const K = Critter, PI = Math.PI;
  /* ---------------- the district: x east, z south. Edges sit on even numbers so the 2-unit ground tiles line up. ---------------- */
  const BLD = [ /* x0, x1, z0, z1, height, facade */
    [-80, -56, -44, -12, 22, 'brick'], [-50, -40, -44, -12, 9, 'conc'], [-80, -40, -66, -50, 14, 'stone'],          /* NW: the Lark, its garage, the print works */
    [40, 80, -66, -36, 18, 'conc'], [40, 58, -30, -12, 16, 'stone'], [64, 80, -30, -12, 8, 'brick'],                  /* NE: Halberd Mutual, the Atrium, a pawnshop */
    [40, 58, 12, 34, 16, 'stone'], [64, 80, 12, 30, 6, 'brick'], [40, 80, 40, 66, 14, 'brick'],                       /* SE: the Gantry, the diner, the Corbel */
    [-60, -40, 12, 36, 14, 'conc'], [-80, -66, 12, 36, 14, 'brick'], [-80, -40, 42, 66, 8, 'stone'],                  /* SW: the Exchange, Dry Goods, the Wash-O-Mat */
    [-22, -12, 12, 40, 12, 'brick'], [12, 22, 12, 40, 8, 'stone'], [-22, 22, 44, 66, 14, 'conc']];                    /* S: a brownstone, the bodega, the Fulton Arms; Pocket Park between */
  const TIER = [[-18, 18, -66, -28, 22], [-14, 14, -62, -32, 36], [-10, 10, -58, -36, 48]], ROOF = 48;                /* the Meridian, in three steps */
  const LOB = [-7, 7, -36, -28], PITR = [-12, 12, -60, -44], PITY = -6, PARK = [-12, 12, 8, 40], PLAZA = [-24, 24, -28, -8], SKY = [46, 52, -12, 12, 9, 13];
  const ALLEY = [[-56, -50, -44, -12], [-80, -40, -50, -44], [40, 80, -36, -30], [58, 64, -30, -12], [40, 80, 34, 40], [-66, -60, 12, 36], [-80, -40, 36, 42], [-22, 22, 40, 44]];
  const TREE = [0, 24], RUTH = [.15, 26.5, 2.3], BOARD = [-8.5, 12.5], TABLE = [8, 14.5], KEY = [0, -30.4], DESK = [0, -33], CONSOLE = [-5, -39.2], CROWN = [-5, -41.2], BRK = [-4, -57.4], BEAMC = [0, -47];
  const CABLE = [-57, 31], BILL = [-41, 24, 20], GLASS = [49, 0, 11];
  /* where Dot shelters first (one per playthrough), and the three netted terraces she may end up on */
  const SPOT = [
    { x: -48, z: 9.6, n: 'the bus shelter on Main', d: "The bus shelter on Main has an ad panel that never turns off. It's for a mattress. Something small sat on the bench under that glow for a while, because it was the warmest light on the block." },
    { x: -72, z: -47, n: 'the alley behind the Lark', d: "Behind the Lark, the kitchen vent breathes warm air over the dumpsters all night. Something small sat in that breath for a while." },
    { x: 72, z: 10.8, n: 'the diner on Main', d: "The diner's window has a neon coffee cup that pours forever and never fills. On the sill underneath, in the pink of it, something small sat for a while." },
    { x: 72, z: -33, n: 'the loading dock behind Halberd Mutual', d: "The loading dock at Halberd Mutual has one caged bulb that somebody forgot to switch off in 1987. Under it, on a pallet, something small sat for a while." },
    { x: -46, z: 39, n: 'the alley by the Wash-O-Mat', d: "The Wash-O-Mat's dryer vent has made a small patch of July in the alley. Something small sat in the middle of it for a while." }];
  const LEDGE = [
    { x: 15.2, z: -47, y: 22, yaw: -PI / 2, face: 'east', tier: 'lower', pipe: [16, -42.5], net: [17.2, -47], out: [1, 0] },
    { x: -11.2, z: -47, y: 36, yaw: PI / 2, face: 'west', tier: 'upper', pipe: [-12, -42.5], net: [-13.2, -47], out: [-1, 0] },
    { x: 0, z: -63.2, y: 22, yaw: 0, face: 'north', tier: 'lower', pipe: [4.5, -64], net: [0, -65.2], out: [0, -1] }];
  /* silk: five anchor pairs. Strung, each is a level tightrope anyone can walk and one of Pim's listening posts. */
  const LINE = [
    { a: [1.2, 8, 24], b: [12.2, 8, 24], n: 'the sycamore line' }, { a: [-56.2, 22, -40], b: [-17.6, 22, -40], n: 'the Lark line' },
    { a: [-66.2, 14, 26], b: [-59.8, 14, 26], n: 'the alley line' }, { a: [40.2, 14, 54], b: [21.8, 14, 54], n: 'the Fulton line' },
    { a: [49, 13, -10.4], b: [49, 13, 10.4], n: 'the web on the glass bridge', glass: 1 }];
  /* pipe mouths: Mags's roads, and her listening posts (the first seven) */
  const MOUTH = [
    { id: 'park', x: 9, z: 33, n: 'Pocket Park drain', q: "Six-inch clay, laid 1931. Drains fine. Nobody's thanked it since." },
    { id: 'main', x: -30, z: 0, n: 'Main & Third manhole', q: "Combined sewer. That's my local. Mind the step." },
    { id: 'lark', x: -53, z: -47, n: 'Lark alley drain', q: "Kitchen grease. I've filed on this one. Twice." },
    { id: 'dock', x: 48, z: -33, n: 'Halberd dock drain', q: "Private lateral. Not my conduit. I'll look at it anyway." },
    { id: 'se', x: 56, z: 37, n: 'Corbel alley manhole', q: "Telecom vault. Dry. Warm. Don't tell anyone." },
    { id: 'wash', x: -70, z: 39, n: 'Wash-O-Mat drain', q: "Lint, all the way down. Like walking on a cloud that's given up." },
    { id: 'plaza', x: 10, z: -14, n: 'Meridian plaza drain', q: "New work. Stainless grate. They spent more on the grate than on the pipe." },
    { id: 'b2', x: 9, z: -47, y: PITY, n: 'Meridian sub-basement B2', q: "Not on my drawings. Found it by ear. They pour a floor and forget there's an under." },
    { id: 'riser', n: 'Meridian standpipe, up to the terrace', q: "Dry riser. Straight up, in the dark. I don't love it. I'm doing it." }];
  const POSTS = {
    p: [{ x: 17.5, z: 31.5, y: 12.5, n: 'the bodega tank' }, { x: -58.5, z: -15.5, y: 27, n: 'the Lark sign', west: 1 }, { x: -74.5, z: 31.5, y: 18, n: 'the Dry Goods chimney', west: 1 }, { x: 67.5, z: -52.5, y: 23, n: 'the Halberd mast' }, { x: 69.5, z: 57.5, y: 18.5, n: 'the Corbel tank' }],
    r: MOUTH.slice(0, 7).map((m, i) => { m.post = i; return { x: m.x, z: m.z, y: 0, n: m.n }; }),
    s: LINE.map(l => ({ x: (l.a[0] + l.b[0]) / 2, z: (l.a[2] + l.b[2]) / 2, y: l.a[1], n: l.n })) };
  const EAR = { p: ['ears', 'pigeon'], r: ['feel', 'rat'], s: ['silk', 'spider'] }, KCOL = { p: '#ffb54a', r: '#7fd0ff', s: '#e9dcff' };

  const inR = (x, z, r) => x > r[0] && x < r[1] && z > r[2] && z < r[3];
  const d2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  const isStreet = (x, z) => { const ax = Math.abs(x), az = Math.abs(z); return (az < 8 && ax < 96) || (ax > 24 && ax < 36 && az < 82) || (ax > 84 && ax < 96 && az < 82) || (az > 70 && az < 82 && ax < 96); };
  const hRaw = (x, z) => x >= PITR[0] && x <= PITR[1] && z >= PITR[2] && z <= PITR[3] ? PITY : 0;
  const GC = { asph: hex(0x3e4362), asph2: hex(0x494f70), pave: hex(0x70738a), pave2: hex(0x666a82), alley: hex(0x585c74), grass: hex(0x4a7442), grass2: hex(0x5f7d3e), path: hex(0x9a8f78), path2: hex(0x8c826c), plaza: hex(0x8a92aa), plaza2: hex(0x7a829c), pit: hex(0x6a707c), far: hex(0x3c4056) };
  function gCol(x, z, h) {
    let c;
    if (h < -.4) c = (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? GC.pit : GC.alley;
    else if (inR(x, z, PARK)) c = Math.abs(x) < 2 || (Math.abs(x) < 6 && z > 18 && z < 30) ? ((Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? GC.path : GC.path2) : mix3(GC.grass, GC.grass2, vnoise(x * .3, z * .3));
    else if (inR(x, z, PLAZA)) c = (Math.floor(x / 4) + Math.floor(z / 4)) % 2 ? GC.plaza : GC.plaza2;
    else if (isStreet(x, z)) c = mix3(GC.asph, GC.asph2, vnoise(x * .16 + 9, z * .16) * .9);
    else if (Math.abs(x) > 96 || Math.abs(z) > 82) c = GC.far;
    else c = ALLEY.some(r => inR(x, z, r)) ? GC.alley : (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? GC.pave : GC.pave2;
    const m = .93 + vnoise(x * .41, z * .41) * .14; return [c[0] * m, c[1] * m, c[2] * m];
  }

  /* ---------------- the cast, built from the kit ---------------- */
  /* Frankie: a rock pigeon. Plump, head-bobbing, iridescent at the neck. Walks like he owns the kerb; flies like he owns the air above it. */
  function mkPigeon(o) {
    o = o || {}; const c = K.rig(.95), coat = o.coat || 0x93a0ba, dk = o.dark || 0x5d6a8a, lt = o.light || 0xcbd4e6, bar = o.bar || 0x353b52, pink = 0xf08a98; if (o.s) c.g.scale.setScalar(o.s);
    const body = c.body = K.grp(0, .37, 0); c.root.add(body);
    body.add(K.ball(coat, 0, 0, -.03, .3, .28, .38), K.ball(lt, 0, -.07, .08, .25, .22, .28), K.ball(dk, 0, .1, -.17, .24, .18, .25), K.ball(coat, 0, .2, .15, .16, .2, .16),
      K.ball(K.mat(o.neck || 0x55c9a6, { rim: 1 }), 0, .17, .19, .185, .115, .15), K.ball(K.mat(o.bib || 0xa986e6, { rim: 1 }), 0, .07, .24, .2, .11, .13));
    const tail = K.grp(0, .04, -.36, K.ball(dk, 0, 0, -.1, .15, .045, .2), K.ball(bar, 0, 0, -.25, .14, .04, .07)); tail.rotation.x = .25; body.add(tail);
    const wings = [-1, 1].map(s => { const w = K.grp(s * .25, .13, 0), fold = K.grp(0, 0, 0, K.ball(dk, s * .05, -.07, -.1, .075, .19, .3, .2), K.ball(bar, s * .09, -.1, -.12, .04, .035, .2, .2), K.ball(bar, s * .085, -.16, -.2, .04, .03, .14, .2)),
      open = K.grp(0, 0, 0, K.ball(coat, s * .3, 0, -.02, .34, .06, .22), K.ball(lt, s * .28, -.03, .04, .26, .045, .13), K.ball(dk, s * .34, .012, -.12, .28, .05, .12), K.ball(bar, s * .56, .005, -.07, .13, .045, .13)); open.visible = false; w.add(fold, open); w.userData = { fold, open, s }; body.add(w); return w; });
    const head = c.head = K.grp(0, .38, .2); body.add(head);
    head.add(K.ball(coat, 0, 0, 0, .215, .205, .21), K.cone(0x3c4254, 0, -.045, .25, .05, .13, .05, PI / 2), K.ball(0xf6f2ec, 0, -.005, .205, .06, .04, .05));
    K.eyes(c, head, .125, .035, .15, .062, { splay: .6, iris: o.iris || 0xff9838 }); K.blush(head, .175, -.065, .115, .05);
    const feet = [-1, 1].map(s => { const f = K.grp(s * .11, -.2, 0, K.limb(pink, .026, .13, 0, 0, 0), K.ball(pink, 0, -.16, .05, .07, .02, .1)); body.add(f); return f; });
    let fk = 0;
    c.anim = (dt, t, st) => {
      st = st || {}; K.life(c, dt, st); const sp = st.speed || 0, fly = st.fly ? 1 : 0, air = st.air || fly ? 1 : 0, k = Math.min(1, sp / 2.6), talk = st.talk || 0, zz = st.sleep ? 1 : 0;
      if (k > .02) c.ph += dt * (8 + sp * 1.4); const s = Math.sin(c.ph), ground = 1 - fk; fk = K.lp(fk, air, Math.min(1, dt * 10));
      body.rotation.z = s * .14 * k * ground; body.position.y = .37 + Math.abs(Math.cos(c.ph)) * .03 * k * ground + Math.sin(t * 1.9 + c.ph) * .01 + fk * Math.sin(t * 15) * .025 - zz * .08;
      body.rotation.x = fly ? .12 : air ? -.22 : -talk * .06; const puff = 1 + talk * .05 * (1 + Math.sin(t * 9)) + zz * .08; body.scale.set(puff, puff, 1);
      const beat = Math.sin(t * (fly ? 15 : 27)), glide = fly && sp > 9 ? .45 : 1, idle = Math.max(0, Math.sin(t * .31 + c.ph) - .975) * 40;
      wings.forEach(w => { const u = w.userData, on = fk > .3 || idle > .2; u.open.visible = on; u.fold.visible = !on; w.rotation.z = on ? u.s * (.12 + beat * .8 * glide) : u.s * c.fl * .25; w.rotation.y = on ? u.s * -.12 * fk : 0; });
      feet.forEach((f, i) => { f.rotation.x = fk > .3 ? 1.15 : (i ? -1 : 1) * s * .75 * k; });
      head.position.z = .2 + Math.sin(c.ph * 2) * .05 * k * ground; head.position.y = .38 + c.actT * .03 - zz * .1;
      head.rotation.x = Math.sin(t * 14) * .07 * talk + Math.sin(t * 1.2 + c.ph) * .03 + zz * .5 - (fly ? .1 : 0); head.rotation.y = K.lp(head.rotation.y, K.cl(st.look || 0, -1, 1) + Math.sin(t * .7 + c.ph) * .18 * (1 - k) * (1 - zz), Math.min(1, dt * 6)); head.rotation.z = c.tilt * 1.3 + c.actT * .55;
      tail.rotation.x = .25 - fk * .3 + Math.sin(t * 2.2) * .03; tail.scale.x = 1 + fk * .7; tail.rotation.y = c.fl * .3;
    };
    return c;
  }
  /* Mags: a brown rat in a hi-vis vest she issued to herself. Scurries low, sits up to think, puts an ear to the iron to listen. */
  function mkRat(o) {
    o = o || {}; const c = K.rig(.78), coat = o.coat || 0x8d7662, lt = o.light || 0xead9c4, pink = 0xf2a6ae; if (o.s) c.g.scale.setScalar(o.s);
    const body = c.body = K.grp(0, .27, -.05); c.root.add(body);
    body.add(K.ball(coat, 0, 0, -.06, .25, .23, .34), K.ball(lt, 0, -.07, 0, .2, .17, .28), K.ball(coat, 0, .02, .17, .2, .2, .2), K.ball(coat, -.17, -.03, -.2, .12, .15, .17), K.ball(coat, .17, -.03, -.2, .12, .15, .17),
      K.ball(K.mat(0xff7a1a, { rim: .4, glow: .3 }), 0, .015, -.02, .262, .238, .19), K.ball(K.mat(0xf2ff8a, { rim: 0, glow: .8 }), 0, .02, -.02, .268, .244, .04));
    const legs = [[-1, 1], [1, 1], [-1, 0], [1, 0]].map(([s, f]) => { const l = K.grp(s * .15, -.09, f ? .17 : -.2, K.limb(f ? lt : coat, .048, .1, 0, 0, 0), K.ball(pink, 0, -.15, .04, .055, .028, .085)); body.add(l); return l; });
    const head = c.head = K.grp(0, .13, .34); body.add(head);
    head.add(K.ball(coat, 0, 0, 0, .23, .21, .22), K.ball(lt, 0, -.075, .13, .135, .1, .15), K.ball(K.mat(0xfff8e6, { rim: 0 }), 0, -.15, .2, .034, .04, .02));
    const nose = K.ball(K.mat(pink, { rim: 0 }), 0, -.045, .285, .045, .038, .035); head.add(nose);
    const ears = [-1, 1].map(s => { const e = K.grp(s * .19, .16, -.05, K.ball(coat, 0, .09, 0, .14, .14, .04), K.ball(pink, 0, .09, .028, .1, .1, .025)); e.rotation.set(0, s * .35, s * -.32); e.userData.z = e.rotation.z; head.add(e); return e; });
    K.eyes(c, head, .115, .03, .165, .064, { splay: .45 }); K.blush(head, .175, -.075, .125, .05);
    const whisk = [-1, 1].map(s => { const w = K.grp(s * .08, -.06, .24, K.limb(0xf4ece0, .006, .2, 0, 0, 0, 0, 0, s * 1.7), K.limb(0xf4ece0, .006, .17, 0, -.02, 0, 0, 0, s * 1.35)); head.add(w); return w; });
    const tail = K.grp(0, -.04, -.38); body.add(tail); const segs = []; { let p = tail; for (let i = 0; i < 7; i++) { const g = K.grp(0, 0, i ? -.12 : 0, K.limb(K.mat(pink, { rim: .3 }), .036 - i * .004, .12, 0, 0, 0, PI / 2)); p.add(g); p = g; segs.push(g); } }
    let sit = 0;
    c.anim = (dt, t, st) => {
      st = st || {}; K.life(c, dt, st); const sp = st.speed || 0, k = Math.min(1, sp / 3), talk = st.talk || 0, air = st.air ? 1 : 0; if (k > .02) c.ph += dt * (9 + sp * 1.6); const s = Math.sin(c.ph);
      sit = K.lp(sit, (c.idle > 2.2 || talk > 0) && !air && c.actT < .05 ? 1 : 0, Math.min(1, dt * 6));
      if (air) { legs[0].rotation.x = legs[1].rotation.x = -1; legs[2].rotation.x = legs[3].rotation.x = 1.1; }
      else { legs[0].rotation.x = s * .9 * k - sit * 1.15 + Math.sin(t * 10) * .25 * talk; legs[1].rotation.x = -s * .9 * k - sit * 1.15 - Math.sin(t * 10) * .25 * talk; legs[2].rotation.x = -s * .9 * k + sit * .6; legs[3].rotation.x = s * .9 * k + sit * .6; }
      body.position.y = .27 + Math.abs(Math.cos(c.ph)) * .035 * k + sit * .1 - c.actT * .1 + Math.sin(t * 2.3 + c.ph) * .006; body.rotation.x = -sit * .85 + (air ? K.cl(-(st.vy || 0) * .04, -.4, .4) : Math.sin(c.ph * 2) * .04 * k) + c.actT * .14; body.rotation.z = s * .04 * k;
      head.rotation.x = sit * .78 + Math.sin(t * 13) * .06 * talk + c.actT * .2; head.rotation.y = K.lp(head.rotation.y, K.cl(st.look || 0, -1, 1) + Math.sin(t * .6 + c.ph) * .14 * (1 - k), Math.min(1, dt * 6)); head.rotation.z = c.tilt + c.actT * .5;
      const sn = 1 + Math.sin(t * 17) * .13 * (k > .1 ? .3 : 1); nose.scale.set(.045 * sn, .038 * sn, .035);
      whisk.forEach((w, i) => { w.rotation.z = Math.sin(t * 21 + i * 2) * (.05 + c.actT * .3 + talk * .05); });
      ears.forEach((e, i) => { const sg = i ? 1 : -1; e.rotation.x = c.fl * .55 - air * .3; e.rotation.z = e.userData.z + sg * (c.fl * .2 - c.actT * .28) + Math.max(0, Math.sin(t * 1.3 + i * 2.2 + c.ph) - .95) * sg * 6; });
      segs.forEach((g, i) => { g.rotation.y = Math.sin(t * 2.2 - i * .7 + c.ph) * (.16 + k * .2) + c.fl * .12; g.rotation.x = (i ? .13 : .2) - sit * .12 + air * .12 + Math.sin(t * 1.4 - i * .5) * .03; });
    };
    return c;
  }
  /* Pim: a bold jumping spider, scaled up until you can see her think. Two enormous front eyes, two more beside them, four on top
     for the look of the thing. Eight stubby legs, two fuzzy palps that she talks with, and a front pair she raises when she has a point to make. */
  function mkSpider(o) {
    o = o || {}; const c = K.rig(.74), fur = o.coat || 0x9a8676, dk = o.dark || 0x5a4c58, lt = o.light || 0xf6eee0, org = K.mat(0xff9a4a, { rim: .3, glow: .15 }), teal = K.mat(0x3fe0c8, { rim: .6, glow: .6 }), Z = o.s || 1; c.g.scale.setScalar(Z);
    const body = c.body = K.grp(0, .29, 0); c.root.add(body);
    const ab = K.grp(0, .04, -.3, K.ball(dk, 0, 0, 0, .25, .22, .29), K.ball(lt, 0, .13, .12, .16, .09, .08), K.ball(org, 0, .2, -.02, .07, .035, .07), K.ball(org, -.09, .17, -.14, .05, .03, .05), K.ball(org, .09, .17, -.14, .05, .03, .05), K.ball(lt, 0, .15, -.22, .04, .03, .04), K.cone(lt, 0, -.04, -.3, .04, .09, .04, -1.9)); body.add(ab);
    const head = c.head = K.grp(0, .05, .06); body.add(head);
    head.add(K.ball(fur, 0, 0, 0, .3, .27, .28), K.ball(dk, 0, .1, -.09, .27, .2, .23), K.ball(lt, 0, -.11, .19, .2, .1, .11), K.ball(lt, 0, .175, .17, .2, .045, .09));
    K.eyes(c, head, .108, .03, .25, .096, { splay: .14, iris: 0x8a5a2a }); K.eyes(c, head, .245, .08, .15, .044, { splay: .8 }); K.blush(head, .215, -.085, .19, .055);
    for (const [x, z] of [[.2, -.02], [-.2, -.02], [.15, -.16], [-.15, -.16]]) head.add(K.ball(K.mat(0x1b1512, { rim: 0 }), x, .2, z, .028), K.part(K.SPH, new THREE.MeshBasicMaterial({ color: 0xffffff }), x + .008, .218, z + .012, .009));
    for (const s of [-1, 1]) head.add(K.ball(teal, s * .055, -.19, .19, .045, .065, .045));
    const palps = [-1, 1].map(s => { const p = K.grp(s * .14, -.12, .24, K.limb(lt, .04, .07, 0, 0, 0, -1.1), K.ball(lt, 0, -.035, .1, .058)); head.add(p); return p; });
    const legs = []; [.95, .35, -.3, -.9].forEach((fan, j) => [-1, 1].forEach(s => { const E = j === 0 ? 1.15 : 1, hip = K.grp(s * .2, -.04, .06 + fan * .14), knee = K.grp(s * .15 * E, .11 * E, 0);
      hip.add(K.limb(fur, .05, .15 * E, 0, 0, 0, 0, 0, s * 2.2), knee); knee.add(K.limb(dk, .042, .3 * E, 0, 0, 0, 0, 0, s * .32), K.ball(lt, s * .048 * E, -.14 * E, 0, .047, .035, .047), K.ball(lt, s * .108 * E, -.33 * E, .01, .055, .035, .065));
      hip.rotation.y = -s * fan; hip.userData = { s, fan, j, knee }; body.add(hip); legs.push(hip); }));
    let cl = 0, wave = 0;
    c.anim = (dt, t, st) => {
      st = st || {}; K.life(c, dt, st); const sp = st.speed || 0, k = Math.min(1, sp / 2.5), talk = st.talk || 0, air = st.air ? 1 : 0; if (k > .02) c.ph += dt * (11 + sp * 1.3);
      cl = K.lp(cl, st.cling ? 1 : 0, Math.min(1, dt * 8)); wave = K.lp(wave, !air && k < .1 && ((c.idle > 3.5 && Math.sin(t * .5 + c.ph) > .6) || c.actT > 0 || talk > .5) ? 1 : 0, Math.min(1, dt * 7));
      body.position.y = .29 + Math.sin(t * 2.6 + c.ph) * .012 + Math.abs(Math.sin(c.ph)) * .02 * k + c.actT * .09; body.position.z = cl * .14; body.rotation.x = -cl * 1.25 + (air ? K.cl(-(st.vy || 0) * .04, -.45, .45) : 0) - c.actT * .16 - wave * .08; body.rotation.z = Math.sin(c.ph) * .03 * k;
      ab.rotation.x = Math.sin(t * 2.6 + 1) * .05 + air * .35 + Math.sin(c.ph * 2) * .07 * k + talk * Math.sin(t * 11) * .04; ab.rotation.y = Math.sin(c.ph) * .1 * k + c.fl * .2;
      for (const h of legs) { const u = h.userData, ph = c.ph + ((u.j + (u.s > 0 ? 1 : 0)) % 2 ? PI : 0); let ry = -u.s * (u.fan + Math.sin(ph) * .42 * k), rz = u.s * Math.max(0, Math.cos(ph)) * .38 * k, kz = 0;
        if (air) { ry = -u.s * u.fan * 1.25; rz = u.s * .5; kz = u.s * .45; } else if (cl > .5) { rz += u.s * .25; }
        if (u.j === 0 && wave > .01) { rz += u.s * wave * (.95 + Math.sin(t * 9 + (u.s > 0 ? 2 : 0)) * .22); ry = -u.s * (u.fan + .3 * wave); kz = u.s * wave * .5; }
        h.rotation.y = ry; h.rotation.z = K.lp(h.rotation.z, rz, Math.min(1, dt * 18)); u.knee.rotation.z = K.lp(u.knee.rotation.z, kz, Math.min(1, dt * 14)); }
      palps.forEach((p, i) => { p.rotation.x = Math.sin(t * (talk ? 15 : 3.2) + i * PI) * (talk ? .5 : .13) - wave * .3; });
      head.rotation.y = K.lp(head.rotation.y, K.cl(st.look || 0, -.7, .7), Math.min(1, dt * 7)); head.rotation.z = c.tilt * 1.2; head.rotation.x = Math.sin(t * 13) * .04 * talk - c.actT * .12; const ey = 1 + c.actT * .1; c.eyes[0].scale.x = c.eyes[1].scale.x = ey;
    };
    return c;
  }
  /* small songbirds: Dot the warbler, Ruth the kinglet, and the sleeping flock. st.fly, st.sleep, st.daze */
  function mkWarbler(o) {
    o = o || {}; const c = K.rig(.5), coat = o.coat || 0xb4bd5c, lt = o.light || 0xf6ee9c, dk = o.dark || 0x6f7748; c.g.scale.setScalar(o.s || 1);
    const body = c.body = K.grp(0, .2, 0); c.root.add(body);
    body.add(K.ball(coat, 0, 0, -.02, .17, .165, .2), K.ball(lt, 0, -.035, .05, .145, .13, .15)); if (o.dot) body.add(K.ball(K.mat(o.dot, { rim: 0 }), 0, .005, .192, .028, .028, .014));
    const tail = K.grp(0, .02, -.2, K.ball(dk, 0, 0, -.08, .05, .02, .12)); tail.rotation.x = .45; body.add(tail);
    const wings = [-1, 1].map(s => { const w = K.grp(s * .15, .05, -.02), fold = K.grp(0, 0, 0, K.ball(dk, s * .015, -.03, -.05, .04, .1, .15), K.ball(0xfaf6ea, s * .04, -.01, -.03, .018, .018, .07), K.ball(0xfaf6ea, s * .04, -.05, -.06, .018, .016, .06)), open = K.grp(0, 0, 0, K.ball(dk, s * .17, 0, -.02, .18, .02, .11), K.ball(lt, s * .15, -.012, .02, .13, .016, .06)); open.visible = false; w.add(fold, open); w.userData = { fold, open, s }; body.add(w); return w; });
    const head = c.head = K.grp(0, .2, .1); body.add(head); head.add(K.ball(coat, 0, 0, 0, .15, .14, .145), K.cone(0x3a3a3a, 0, -.02, .165, .028, .075, .028, PI / 2));
    K.eyes(c, head, .085, .02, .1, .046, { splay: .6 }); K.blush(head, .118, -.045, .075, .035);
    if (o.crown) { head.add(K.ball(K.mat(o.crown, { rim: .2, glow: .5 }), 0, .115, .0, .045, .035, .11)); for (const s of [-1, 1]) head.add(K.ball(K.mat(0x23232c, { rim: 0 }), s * .052, .105, 0, .03, .032, .11), K.ball(K.mat(0xfaf6ea, { rim: 0 }), s * .1, .072, .075, .05, .016, .055, 0, s * .35, s * -.3)); }
    const legs = [-1, 1].map(s => { const l = K.limb(0x6a5a4a, .012, .08, s * .06, -.13, 0); body.add(l); return l; });
    let fk = 0;
    c.anim = (dt, t, st) => {
      st = st || {}; K.life(c, dt, st); const sp = st.speed || 0, fly = st.fly ? 1 : 0, talk = st.talk || 0, zz = st.sleep ? 1 : 0, dz = st.daze ? 1 : 0; fk = K.lp(fk, fly, Math.min(1, dt * 12)); if (sp > .1 && !fly) c.ph += dt * 13;
      body.position.y = .2 + (fly ? Math.sin(t * 19) * .02 : Math.abs(Math.sin(c.ph)) * .06 * Math.min(1, sp)) + Math.sin(t * 2.4 + c.ph) * .005 - zz * .03; body.position.x = dz * Math.sin(t * 31) * .006; body.rotation.x = fly ? .1 : -talk * .08; const pf = 1 + zz * .14 + dz * .06 + talk * .04 * Math.sin(t * 10); body.scale.set(pf, pf, pf);
      wings.forEach(w => { const u = w.userData; u.open.visible = fk > .3; u.fold.visible = fk <= .3; w.rotation.z = fk > .3 ? u.s * (.1 + Math.sin(t * 40) * .95) : u.s * (c.fl * .3 + dz * Math.max(0, Math.sin(t * 7)) * .25); });
      legs.forEach(l => l.visible = fk < .5);
      const dart = zz ? 0 : Math.round(Math.sin(t * (dz ? 2.3 : .9) + c.ph) * 2) * .28; head.rotation.y = K.lp(head.rotation.y, st.look ? K.cl(st.look, -1.2, 1.2) : dart, Math.min(1, dt * 14)); head.rotation.x = zz * .5 + Math.sin(t * 16) * .09 * talk + dz * .12; head.rotation.z = c.tilt * 1.5; head.position.y = .2 - zz * .04;
      tail.rotation.x = .45 + Math.max(0, Math.sin(t * 3.1 + c.ph) - .8) * 2 - fk * .5;
    };
    return c;
  }
  const mkFalcon = () => { const c = K.bird({ h: 1.15, coat: 0x8390b4, light: 0xfaf2e0, dark: 0x5f6c92, head: .2, body: .27, long: 1.15, cap: 0x3a4468, beak: 0xf2c84b, beakL: .12, beakW: .24, iris: 0x4a2c12, eye: .26, leg: .07, legCol: 0xf2c84b, swivel: .5, turn: .33 });
    for (const s of [-1, 1]) c.head.add(K.ball(K.mat(0x2e3656, { rim: 0 }), s * .105, -.075, .13, .05, .1, .055), K.ball(K.mat(0xf2c84b, { rim: 0 }), s * .085, .008, .15, .062, .066, .03)); for (let i = 0; i < 4; i++) c.body.add(K.ball(K.mat(0x6f7ca0, { rim: 0 }), 0, .08 - i * .085, .262 - i * .012, .14 - i * .012, .011, .02)); return c; };

  /* ---------------- what is true right now ---------------- */
  let dot, ruth, walt, sloane, roofLamp, nets = [], feaIx, netIx, riserIx, ledgeLamp, billM, billHalo, billLamp, lineM = [], zoneM = [], bandM, merM, skyBeam, beamHalo, facades = [], poolM, netFlap, sleepers = [], flockIM, liftIM,
    peel = null, holdT = 0, pushT = 0, shoutT = 6, netSayT = 0, lift = 0, gridRefresh = null, seenConsole = false, dotFly = 0, dotV = 0;
  const LG = () => LEDGE[R.ledge];
  const round = () => flag('feather') ? 2 : 1;
  const searching = () => flag('met') && !flag('found') && !flag('fix' + round());
  const dotAt = (rd) => rd === 1 ? SPOT[R.spot] : LG();
  const jammed = (k, i) => k === 'p' && round() === 2 && !flag('cable') && !!POSTS.p[i].west;
  /* a bearing is 'round kind post', e.g. '1p3'. Everything else about it (where from, which way, how wrong) follows from the seed. */
  const bearOf = (id) => { const rd = +id[0], k = id[1], i = +id.slice(2), p = POSTS[k][i], d = dotAt(rd); return { id, rd, k, i, x: p.x, z: p.z, a: Math.atan2(d.x - p.x, d.z - p.z) + (hash2((S.seed | 0) + rd * 131 + i * 17, k.charCodeAt(0)) - .5) * .15 }; };
  const bears = (rd) => S.bear.filter(b => +b[0] === rd).map(bearOf);
  /* three lines, at least two kinds of ear, and not all running side by side: then least squares gives the patch to search */
  function fixOf(rd) {
    const B = bears(rd), n = B.length; if (n < 3) return { n, why: 'few' }; if (new Set(B.map(b => b.k)).size < 2) return { n, why: 'kind' };
    let sp = 0; for (const a of B) for (const b of B) sp = Math.max(sp, Math.abs(Math.sin(a.a - b.a))); if (sp < .6) return { n, why: 'flat' };
    let a11 = 0, a12 = 0, a22 = 0, b1 = 0, b2 = 0; for (const q of B) { const dx = Math.sin(q.a), dz = Math.cos(q.a), m11 = 1 - dx * dx, m12 = -dx * dz, m22 = 1 - dz * dz; a11 += m11; a12 += m12; a22 += m22; b1 += m11 * q.x + m12 * q.z; b2 += m12 * q.x + m22 * q.z; }
    const det = a11 * a22 - a12 * a12, d = dotAt(rd); let x = (b1 * a22 - b2 * a12) / det, z = (a11 * b2 - a12 * b1) / det; const e = d2(x, z, d.x, d.z); if (e > 7) { x = d.x + (x - d.x) * 7 / e; z = d.z + (z - d.z) * 7 / e; }
    return { n, ok: true, x, z, r: 12 };
  }
  const pigeonPos = () => { if (MY.char === 'pigeon' && !SPEC) return player; for (const a of AV.values()) if (a.char === 'pigeon' && a.seen) return a; return null; };
  const hazard = () => !flag('cable') ? 'b' : !flag('ln4') ? 's' : null;
  const allHeld = () => held('crown') && held('breaker') && held('key');
  const mouthPos = (m) => m.id === 'riser' ? [LG().pipe[0], LG().y, LG().pipe[1]] : [m.x, m.y, m.z];
  const nearPost = (k, r) => { let best = -1, bd = r; POSTS[k].forEach((p, i) => { if (k === 's' && !flag('ln' + i)) return; const d = k === 's' ? segDist(player.x, player.z, LINE[i].a[0], LINE[i].a[2], LINE[i].b[0], LINE[i].b[2]) : d2(player.x, player.z, p.x, p.z); if (d < bd && Math.abs(player.y - p.y) < (k === 'p' ? 6 : 4)) { bd = d; best = i; } }); return best; };

  const HEARD = { p: ["There. 'Here, here, here.' Kid's got lungs. It's coming from the", "Got her. One note, real stubborn. That's from the"], r: ["There she is. About four hertz in a twelve-inch main. It's coming down from the", "Got it. Small and regular, like a meter that cares. From the"], s: ["The line is singing. Thin, high, and from the", "One note, on the beat. It pulls toward the"] };
  const NPCB = { p: [N("Frankie goes up to the perch in four flaps and a complaint, cocks his head, and goes completely still, which nobody has seen him do before.")], r: [N("Mags puts one ear to the iron, then the other, like a doctor who bills by the minute.")], s: [N("Pim puts one foot on the line and closes six of her eyes.")] };
  const CALLB = { p: "Up here it's all wind to you. Frankie has the ears for it.", r: "It's a pipe. It says nothing to you. It talks to Mags.", s: "The line is humming, but not in a language you have the feet for. Pim does." };
  function takeBearing(k, i) {
    if (!searching()) return; const rd = round(), id = rd + k + i;
    if (S.bear.includes(id)) { toast('That line is already on the map. Try another post.'); return openMap(); }
    needs(EAR[k][0], () => {
      if (jammed(k, i)) { sfx.bad(); return say(D.jam); }
      addTo('bear', id); (k === 'p' ? sfx.listen : k === 'r' ? sfx.thrum : sfx.ping)(); const b = bearOf(id), fx = fixOf(rd);
      toast(`<b>${nameOf(EAR[k][1])}:</b> “${pick(HEARD[k])} ${dirName(Math.sin(b.a), Math.cos(b.a))}.”`, 5600);
      if (fx.ok) setFlag('fix' + rd); openMap(fx.ok ? () => say(D.fix(rd)) : null);
    }, { call: CALLB[k], npc: NPCB[k] });
  }

  /* ---------------- the words ---------------- */
  const D = {};
  D.intro = () => [
    N("The only sycamore in Pocket Park is full tonight: small birds, shoulder to shoulder along every branch, asleep with their heads tucked in. One is awake. She is the size of a walnut and she is doing arithmetic."),
    L('ruth', "Forty. I have counted eleven times. It is forty every time, and it should be forty-one."),
    L('ruth', "The one I am missing is called Dot. Hatched in June. First trip. She dropped out of the line over that... thing. I could not go back for her. The other forty were following me."),
    N("She does not point at the Meridian. She doesn't need to. It is forty storeys of lit glass with a searchlight on the roof, and high in the beam small pale shapes are going round, and round, and round."),
    L('ruth', "Those are not mine. Those are somebody else's forty. They cannot get out of the light. Neither could we, for an hour. I do not wish to discuss the hour."),
    L('pigeon', "Okay. Okay. Missing kid, downtown, at night. This I can do. I know every ledge in six blocks. I know a guy on most of 'em."),
    L('rat', "I know what's under the six blocks. Nobody ever asks about that half."),
    L('spider', "I know which of the six blocks were built properly. It is a short list. I will go over it with you."),
    { c: [
      { t: { pigeon: "Leave it with me. I find things. Ask anybody.", rat: "Fine. I'll open a ticket.", spider: "We will find her. I am always thorough." }, r: [L('ruth', { pigeon: "I did ask. The sparrows say you once found a sandwich on a moving bus. That will have to do.", rat: "There is a ticket? Good. I approve of a ticket.", spider: "You have eight eyes. I have forty birds on one branch. Thorough is acceptable." })] },
      { t: "How do we find one bird in all this?", r: [L('ruth', "She is calling. One note, every few breaths: here. Here. Here. I can hear that she is calling. I cannot hear where. The glass throws it everywhere.")] },
      { t: "When do you leave?", r: [L('ruth', "First light. With her or without her. I have said that sentence four times tonight to see whether it gets easier. It does not.")] }] },
    L('ruth', "So. One note, over and over. You will each hear it in your own way, and none of you will hear WHERE. Take a line on it from one place, then from another, and see where the lines cross. That is how we find a coast. It will do for a warbler."),
    L('pigeon', "From up top, I'll hear her. Street level it's all buses. Get me on a tank, a sign, a mast. I listen, I point. Simple."),
    L('rat', "A call that small still shakes a pipe. I can take it off any drain mouth in the district. It's a method. It's in the manual. I wrote the manual."),
    L('spider', "I will hear nothing until I have strung a line. A web is an ear the width of a street. There are anchor points. I have opinions about all of them."),
    L('ruth', "Three lines, well apart, and not all from the same kind of ear. The humans left a map of the district by the park gate. Mark it there. And go quietly. They have two hundred miles tomorrow."),
    { do: () => { setFlag('met'); addClue('count'); } }];
  D.ruth = () => !flag('met') ? D.intro() : S.st >= 4 ? D.home()
    : S.st === 3 ? [L('ruth', "It is dark. I can see Orion. I had forgotten he was up there."), L('ruth', () => hazard() || !flag('net') ? "Bring her the careful way. There is a sign to the west that looks like morning, and a glass bridge to the east that looks like nothing at all. She has never seen glass. Nobody has. That is the trouble with it." : "Bring her home. She will follow the pigeon. My rule for cities: follow a pigeon. They are frequently wrong, but they are never lost.")]
    : S.st === 2 ? [L('ruth', "On the tower. Of course she is on the tower. Everything small ends up on the tower."), L('ruth', "She will not fly while it is lit. Nor would I. Put it out. I do not know how one puts out a building. I assume there is a human with a key. There is always a human with a key.")]
    : flag('fix' + round()) ? [L('ruth', () => round() === 1 ? "The lines cross. Then go and look where they cross. I will count again while you are gone. It passes the time." : "The lines cross on the tower. Go up. Go now. I will be here, being forty.")]
    : [L('ruth', () => { const n = bears(round()).length; return round() === 2 ? `A feather. Warm. So she is flying, and frightened, and she went toward the light, because that is what the light is for. Again. ${n} of three lines.` : `${n} ${n === 1 ? 'line' : 'lines'} on the map. I want three, well apart, from two kinds of ear.`; }),
      { c: [{ t: "Tell me how again.", r: [L('ruth', "Frankie listens from a high perch: a tank, a sign, a mast. Mags listens at a pipe mouth. Pim listens along a line she has strung. Each listen is a line on the map by the gate. Three lines, well apart. Where they cross, look.")] }, { t: "You should sleep.", r: [L('ruth', "I will sleep in Georgia.")] }, { t: "Just counting you.", r: [L('ruth', "One. I am very easy to count. It is the others.")] }] }];
  D.jam = [L('pigeon', "Nothing. It's that billboard on the Exchange. It hums. B-flat. West of the park all I can hear is B-flat and somebody's car alarm."), L('rat', "That board's on a leased feed. One cable, up on its roof. I could have a word with the cable."), L('spider', "Or listen from the east side. It is only hideous in one direction.")];
  D.fix = (rd) => rd === 1 ? [N(() => `Three lines on the humans' map, and where they cross there is a patch about a block wide, over ${SPOT[R.spot].n}.`),
      L('pigeon', "That's a spot. I KNOW that spot. I know a guy at that spot. Let's go, let's go."), L('rat', "It's a search area, not a spot. But a small one. I've signed off on worse."), L('spider', "Three lines, and they nearly meet. 'Nearly.' I would have taken a fourth. Go.")]
    : [N(() => `The lines cross on the Meridian itself: the ${LG().face} face, the ${LG().tier} terrace. She is inside the light.`),
      L('pigeon', "Aw, kid. Of all the buildings. They netted that one. Every ledge. I took it personal."), L('rat', "There's a dry standpipe goes up the inside. I can be on that terrace in four minutes. I won't enjoy any of them."), L('spider', "Forty storeys of curtain wall. Not one anchor point. Amateurs. I'll walk.")];
  D.feather = () => [N(SPOT[R.spot].d), N("No bird. One feather: small, yellow-green, pale at the edge. It is still warm."),
    ME({ pigeon: "She was right here. She's a kid, she's cold, she found the one warm light on the block. I did the same thing my first winter. It was a pretzel cart.", rat: "She was here. She isn't now. That's a shift change, and nobody logged it.", spider: "One feather, shed in a hurry. She left quickly, and upward. The dust says so." }),
    N("From here, looking down the whole length of the street, there is exactly one thing brighter than this. It is forty storeys tall and it has a searchlight on it."),
    L('pigeon', "First-years. They go for the shiny. I went for the shiny once. It was a hubcap. I lived in it two winters."),
    L('rat', "So she's moved, and the first map's no good. We go again, from the top. I'll note the overtime."),
    L('spider', "Again, then. Properly. And somebody mind that billboard. It has opinions, and they are loud."),
    { do: () => { give('feather'); addClue('feather'); setFlag('feather'); toast('<b>Round two.</b> Dot has moved. Three fresh lines on the map.', 8000); } }];
  D.found = () => [
    N(() => `Behind the netting on the ${LG().face} terrace, tucked against a floodlight housing, sits a bird the size of a thumb. She is facing the wall. It is the only thing up here that isn't bright.`),
    L('dot', "Here. Here. Here. ...Oh. You're not Ruth."),
    L('dot', "I'm Dot. I was behind Ruth, and then there was a second moon, and I went round the second moon, and then there were four moons and a wall with sky in it."),
    L('dot', "I can't tell which way is out. Every way is up. Every way is bright."),
    L('pigeon', "Hey. Hey, kid. It's okay. It's a building. They do this. You picked a good ledge. I'd have picked this ledge."),
    L('dot', "Is it morning? It looks like morning in every direction."),
    L('rat', "It's eleven-forty at night. That's just the lights. Somebody left them on. Somebody always leaves them on."),
    L('dot', "If it went dark I could find the stars. I know the stars. I got the stars before I got flying."),
    L('spider', "Then she will not fly while this is lit. I wouldn't either. I wouldn't have built it either."),
    N("So the tower has to go dark. It turns out to be the kind of building where nothing can be switched off by one person."),
    L('spider', "The crown is run from a console on the roof. I saw it from the wall. Nine zones. Vulgar, but legible."),
    L('rat', "The beam's on its own feed. Breaker'll be in the sub-basement. New work. Not on my drawings. I'll find it anyway."),
    L('pigeon', "And there's a night guy in the lobby with a key on a chain. Walt. I know Walt. Walt don't know me, but I know Walt."),
    L('rat', "Console, breaker, key. New buildings, it's always three sign-offs, all at once, or it resets. That's not a guess. That's every job since '09."),
    L('dot', "I'll wait here. I'm good at here."),
    { do: () => { setFlag('found'); addClue('dot'); addClue('three'); toast('<b>Lights out.</b> The crown console on the roof, the beam breaker in the sub-basement, the night guard’s key in the lobby. All three, held at once.', 10000); } }];
  D.dot = () => !flag('found') ? D.found()
    : S.st === 2 ? [L('dot', () => pick(["Is it morning yet? ...Now? ...Now?", "There's a bird on the roof with very big feet. She looked at me. Then she looked away, on purpose. I think that was kind.", "I counted the moons again. Still four. One of them is a clock."])), ME({ pigeon: "Sit tight, kid. I got a guy on this. I got three guys on this. One of 'em's me.", rat: "The lights are being dealt with. You'll get a notice.", spider: "Stay there. That ledge is the only competent thing on this elevation." })]
    : S.st === 3 ? (!flag('net') ? [L('dot', "It's dark! I can see the Dipper! I can see which way is south! ...I can't get out. There's string. Every side is string."), { do: () => gnawNet() }]
      : S.lead === 1 && isPlayed('pigeon') ? [L('dot', "I'm following. I'm following the grey bit. Go slower. No. Go faster. No. This is fine.")]
      : [L('dot', "I can see the way now. I just don't know the buildings. Ruth says in a city you follow a pigeon."), { do: () => needs('wing', (mine) => mine ? startLead() : palLead(), { call: "She looks at you very politely and does not move. Ruth's rule: in a city, follow a pigeon.", npc: () => [N(!S.peel ? "You tell Frankie. Frankie tells Dot. Dot says 'yes, Mr. Frankie,' and Frankie is unbearable about it for the entire flight." : hazard() ? "You tell Frankie it's safe now. Frankie says he knew that. Frankie did not know that." : "You tell Frankie the way is clear. Frankie squares his shoulders, which on a pigeon is mostly neck, and says: 'Kid. Grey bit. Follow.'")] }) }])
    : [L('dot', () => pick(["Forty-one. That's me. I'm the one.", "Ruth says we'll discuss it in Georgia. I don't know what Georgia is. I hope it's dark.", "I liked the pigeon. He knows a guy."]))];
  D.net = () => [N({ rat: "The netting is held to its frame by forty zip-ties, pulled tight by somebody who was paid by the tie.", all: "Mags comes up the standpipe looking like she has already filed a complaint about it. The netting is held to its frame by forty zip-ties, pulled tight by somebody who was paid by the tie." }),
    L('rat', "Zip-ties. Nobody ever budgets for taking them off. Give me a minute. Give me four."), { do: () => { setFlag('net'); sfx.yank(); } }, N("She takes four. One whole corner of the net sags open like a tent flap."),
    L('spider', "Knotless extruded mesh. No craft in it whatsoever. I say take it all down. But a corner will do."),
    L('dot', "There's a door! There wasn't a door and now there's a door!"), L('pigeon', "That's Mags, kid. She makes doors. Don't ask her about it. She'll tell you.")];
  const gnawNet = () => needs('gnaw', () => say(D.net()), { call: "Forty zip-ties hold the netting to its frame. That's teeth work, and Mags has the teeth." });
  D.pledge = [N("On the stanchion beside the lobby rope there is a sticker, very slightly crooked: a small bird, a crescent moon, and the words LIGHTS OUT FOR MIGRATION · PROUD PARTICIPANT · SEPT 1 – NOV 15."),
    N("It came over from the old headquarters in a box marked LOBBY, MISC., along with the ficus and the good chairs. Forty storeys above it, the building is doing the exact opposite of the sticker."),
    ME({ pigeon: "So they already said yes! It's a done deal! Somebody just didn't tell the building.", rat: "A signed agreement that nobody enforced. I have a drawer of those. It's my biggest drawer.", spider: "The sticker is two degrees off level. It is still the straightest thing on this facade." }), { do: () => addClue('pledge') }];
  D.kiosk = [N("A touch-screen totem on the plaza. MERIDIAN PRESENTS: 'LUMINANCE', A CELEBRATION OF ARRIVAL. Nightly, dusk to dawn, all of grand-opening week."),
    N("Small print: 'Light programme scheduled and monitored remotely by Brightline Experiential, Los Angeles. To request a change, please allow five to seven business days.'"),
    N("It is twenty to midnight here. In Los Angeles they are just sitting down to dinner."),
    ME({ pigeon: "Five to seven business days. The kid's got five to seven business HOURS.", rat: "Nobody here turned it on. So nobody here thinks they can turn it off. That sentence is most of my job.", spider: "'A celebration of arrival.' Three hundred birds have arrived. It has kept them." }), { do: () => addClue('schedule') }];
  D.walt = () => flag('dark') ? [L('walt', () => pick(["Seven letters, 'travels by night.' MIGRANT. Huh. Had it the whole time.", "The agency called. Asked who authorised it. I said the building did. They're looking into the building.", "You can see the stars from the door now. I'd forgotten we had the stars."]))]
    : flag('hanger') ? [L('walt', () => held('key') ? "Key's turned. Arm's getting tired. Don't tell the agency." : "I'll turn it. I will. But I want that pigeon right here by the desk where I can see him. I'm not telling anyone I did this on my own."),
      { if: () => !held('key'), then: [ME({ pigeon: "He wants a witness. Fine. I been a witness. I been a witness to things you wouldn't believe.", rat: "He wants Frankie posted by the desk. So: walk Frankie over, tell him to wait. It's a staffing issue.", spider: "He wants the pigeon stationed. Walk Frankie here and tell him to stay. Supervise if necessary." })] }]
    : [N("The night guard has a crossword, a thermos, and forty storeys he has been told not to worry about."),
      L('walt', { pigeon: "Evening, bird. Building's closed. Grand opening's Thursday.", rat: "Evening, uh. Buddy. Building's closed. Grand opening's Thursday.", spider: "Oh! Hello. You're a big one. Building's closed. Grand opening's Thursday." }),
      L('walt', "Seven letters, 'travels by night.' Starts with M. Don't tell me."),
      { if: () => S.st >= 2, then: [N("He would turn it all off if anybody told him to. Nobody has. You can't: he doesn't speak any of you. He does read. There is a box of door-hangers on the volunteer's table in the park."), ME({ pigeon: "Paper. I can do paper. I once carried a parking ticket nine blocks, out of spite.", rat: "It needs to be in writing. Everything does. Frankie's the one who can carry it.", spider: "A written notice, delivered by air. That is Frankie's trade, not mine." })],
        else: [ME({ pigeon: "That's Walt. Good guy. Feeds nobody, shoos nobody. In this town that's a saint.", rat: "Night shift. I respect it.", spider: "He is sitting in a lobby with no front wall. He hasn't mentioned it. Neither shall I." })] }];
  D.hanger = () => [
    N({ pigeon: "The door-hanger lands on the crossword, face up.", all: "Frankie comes in over the velvet rope with a door-hanger in his beak and lets it go over the crossword like a man dealing a card." }),
    N("A small bird, a crescent moon. 'LIGHTS OUT FOR MIGRATION. Your building is on the flyway. Tonight, tens of thousands of birds will pass over it. Please switch off decorative lighting, 11 p.m. to 6 a.m., September 1 to November 15.'"),
    L('walt', "...Huh."),
    N("He reads it twice. He looks at the sticker on the stanchion. He looks at the date on his crossword. Then he looks up, which nobody in this lobby has done all week."),
    L('walt', "Huh. October. Nobody told the new system."),
    L('walt', "We did this every year at the old place. I did the walk-round myself. Eleven o'clock, lights out, water the ficus."),
    L('walt', "I've got an override key. Says EMERGENCY ONLY. ...I'd call it an emergency. For somebody."),
    L('walt', { pigeon: "You brought me this? ...Then you stay right there where I can see you. I'm not doing this alone and telling people a pigeon told me.", all: "That pigeon brought me this. ...I want him right here where I can see him. I'm not doing this alone and telling people a pigeon told me." }),
    L('pigeon', "See? Walt. I told you. I know Walt."),
    { do: () => { setFlag('hanger'); sfx.ok(); toast(isPlayed('pigeon') ? 'Walt will turn his key for as long as <b>Frankie</b> stands by the desk.' : 'Walt will turn his key for as long as Frankie stands by the desk. <b>Walk Frankie there and tell him to wait.</b>', 9000); } }];
  D.console = () => [N("Bolted to the roof under a small rain hood: CROWN LIGHTING · ZONE CONSOLE. Nine zones in a square, each with a button the size of a lentil. Press one and it flips, and so do its neighbours, because the zones share circuits, because somebody saved four hundred dollars."),
    N("A label, in two-point type: 'SHOW LOCKED BY SCHEDULE. Manual suspend: crown zones DARK and console HELD; beam breaker OPEN; security key TURNED. All three. For your safety.'"),
    ME({ spider: "Two-point type. They did not want it read. I have read it.", pigeon: "I can't read that. Pim can read that. Pim can read the date on a dime from across the street.", rat: "Somebody printed that small on purpose. I know the font. It's the font for things they'd rather you didn't." }),
    { do: () => { addClue('three'); openGrid(); } }];
  D.grid = [N("Eight zones dark. One still lit, because the law likes a red light on top of a tall thing. The console considers this, and prints: MANUAL SUSPEND ARMED. HOLD."),
    L('spider', "There. Now it wants holding. Naturally. It is a building that needs supervising."), { do: () => toast('The console is set. Now it has to be <b>held</b>, at the same moment as the breaker and the key.', 8000) }];
  D.placard = () => [N("Beside the breaker, riveted to the wall where only somebody two inches tall would think to look, there is a placard."),
    { do: () => { setFlag('placard'); openSheet(`<h2>Placard, sub-basement B2</h2><p class="sub">Only you can see this. Whoever is on the crown console needs to hear it from you.</p><div class="mono">AVIATION OBSTRUCTION LIGHT (RED, ROOF MAST)\nIS FED VIA CROWN LIGHTING <b>ZONE ${R.keep + 1}</b>.\n\nDO NOT DE-ENERGISE ZONE ${R.keep + 1}.\nFEDERAL REQUIREMENT. NOT NEGOTIABLE.</div><div class="note">“Value-engineered onto the crown circuit. Don’t ask. — Electrical”</div><p>So: every crown zone dark <b>except zone ${R.keep + 1}</b>.</p>`); } },
    L('rat', "One zone stays lit, for the aeroplanes. Fine. I don't argue with federal. I argue with municipal.")];
  D.breaker = () => [N("SKY-BEAM FEED, 400 A. A breaker the size of a toaster, with a spring in it. A sticker: 'Will re-close automatically unless crown and security interlocks are satisfied.'"),
    L('rat', "A breaker that puts itself back. That's not a breaker. That's a suggestion."), { if: () => S.st === 2, then: [N("Lean on the plate and it stays open for exactly as long as you lean. It will only stay open by itself once the roof console and the lobby key are both held as well.")] }];
  D.dark = [
    N("The key turns. The last crown zone goes out. Two floors under the street, a breaker the size of a toaster is being held open by a rat with opinions about it."),
    N("In Los Angeles, the scheduler tries the beam once, twice, three times. Then it files a ticket against itself, and stops."),
    N("The Meridian goes dark from the top down, like somebody drawing a blind. One small red light stays on at the very tip, which is the law."),
    N("High above, the birds that have been going round for three hours wobble, widen, and come apart into a line. The line points south."),
    L('pigeon', "Look at that. LOOK at that. You can see the sky. I forgot we had one."),
    L('rat', "Breaker's open. Holding by itself now. I'm logging this as preventive maintenance."),
    L('spider', "It's a better building with the lights off. Most of them are."),
    { do: () => toast('<b>Lead her home.</b> Dot will follow a pigeon, once she can get out of the net and the way is safe.', 10000) }];
  D.cable = () => [N("Behind the billboard, a conduit as thick as a rat's whole evening runs into a junction box. It's warm. It hums in B-flat."), N("A sticker on the box: 'LEASED DISPLAY. Do not disconnect. Service calls billed at $240 per hour or part thereof.'"),
    L('rat', "Not my conduit."), L('rat', "...I'll look at it anyway."), N("She looks at it with her teeth."), { do: () => { setFlag('cable'); sfx.clank(); } },
    N("The billboard thinks about its life, and goes black. Somewhere a server logs zero impressions, and nobody is hurt."),
    L('pigeon', "Oh, that's better. That is SO much better. I can hear my own feet."), L('spider', "It was the ugliest thing on the skyline. Now it is merely the largest."), L('rat', "Two hundred forty an hour. They can bill the rat.")];
  D.glassLook = [N("The skybridge between the Atrium and the Gantry is sixty feet of very clean glass with the sky on it. From underneath you can see straight through to the stars. That is the idea."), N("On the outside, at about wing height, there are three faint powdery prints. Each is the exact shape of a small bird with its wings open.")];
  D.web = () => D.glassLook.concat([
    L('spider', "They cleaned it. That is the whole problem. Leave it with me."),
    N({ spider: "You cross the glass eleven times, corner to corner, laying line as you go.", all: "Pim goes up the Atrium wall and crosses the glass eleven times, corner to corner, laying line as she goes." }), { do: () => { setFlag('ln4'); sfx.yank(); } },
    N("When she is done the bridge has a pattern on it: silver diamonds, a hand's width apart. It looks like a window in an old church. It looks, at last, like something is THERE."),
    L('spider', "Two inches by four. Any wider and they try the gap. I did not invent that. I am simply the only one on this street who builds to it."),
    L('pigeon', "I been flying round that thing nine years on memory. NINE YEARS. You're telling me somebody could've just drawn on it?"), L('rat', "It's a bird-safety retrofit. There's a form. I'll backdate it.")]);
  D.strung = (i) => [[N("Pim steps off the old sycamore with a line behind her and lands on the bodega roof like a full stop. Between them: a silver thread you could, with nerve, walk on."), L('spider', "Sycamore to parapet. Dead level. The tree was the better anchor. The tree always is.")],
    [N("From the Lark's roof to the Meridian's first terrace, over the garage, over the whole of Third Avenue: one line, so thin the street lamps find it before your eyes do."), L('spider', "Brick at one end, curtain wall at the other. I had to tie off to a window-washing bolt. It was the only honest thing on that facade.")],
    [N("A line across the alley, Dry Goods to the Exchange, landing right behind the billboard."), L('spider', "A short span. Call it a warm-up. Don't look down. Or do. I am not your supervisor.")],
    [N("Over Fourth Avenue, from the Corbel to the Fulton Arms: a line with nothing under it but a bus route."), L('spider', "Two parapets, same height, both original. This is what building used to be. Cross it with respect.")]][i]
    .concat([{ do: () => toast(`<b>${LINE[i].n[0].toUpperCase() + LINE[i].n.slice(1)}</b> is up. Anyone can walk it, and Pim can listen along it.`, 6500) }]);
  D.peel = (h) => h === 'b' ? [
    N({ pigeon: "She's on your tail for half a block. Then the billboard on the Exchange catches her eye: a rectangle of daylight with a slogan on it.", all: "Frankie leads her out. She's on his tail for half a block. Then the billboard on the Exchange catches her eye: a rectangle of daylight with a slogan on it." }),
    L('dot', "Is that the sun? It's selling something."), N("She veers for it, loses her nerve halfway, and beats back to the ledge."),
    L('pigeon', "Not your fault, kid. That sign's got me twice. Once it was for soup."), L('rat', "It's one cable, on the Exchange roof, behind the board. I can talk to a cable."), L('spider', "Get Mags across that alley and it's done. I know how to get somebody across an alley.")]
    : [N({ pigeon: "She's with you as far as Main Street. Then she lines up on the gap between the Atrium and the Gantry. It isn't a gap. It's a glass bridge with the sky on it.", all: "Frankie leads her out. She's with him as far as Main Street. Then she lines up on the gap between the Atrium and the Gantry. It isn't a gap. It's a glass bridge with the sky on it." }),
      L('dot', "There's a way through! ...Is there a way through?"), N("Frankie gets a wing in front of her with a foot to spare. She wheels, rattled, back to the ledge."),
      L('pigeon', "That's glass, kid. It's a wall they forgot to colour in."), L('spider', "She can't see it. Nobody can. That is what they paid for. Let me draw on it."), L('rat', "Bridge over Main, east side. Pim's job. I'll hold the paperwork.")];
  D.home = () => [
    N("Dot comes in over Main Street low and fast, overshoots the sycamore, goes round the lamp post, and lands one branch short of where she was aiming."),
    L('ruth', "Forty-one."), N("Ruth says it very quietly. Then she says it again, to check."),
    L('ruth', "You are late, you are thin, and you went round a building. We will discuss it in Georgia."), L('dot', "Yes, Ruth."), L('ruth', "...Come here."),
    N("Dot shuffles along the branch until there is no gap."),
    N("Over the bodega, the sky goes from black to the colour of a pigeon."),
    L('pigeon', "You ever come back through, you look me up. Ask any pigeon for Frankie. Say 'the guy with the building.' They'll know."),
    L('rat', "I've put in for that breaker to stay open till November fifteenth. I signed it 'Facilities.' Nobody checks 'Facilities.'"),
    L('spider', "The web on the bridge stays. I have signed it. It's small. You would have to be a bird to read it."),
    { c: [{ t: { pigeon: "Same time next year?", rat: "Sign here. It's just for my records.", spider: "Your formation is slightly out of true. I say it as a friend." }, r: [L('ruth', { pigeon: "The same night, the same tree. Leave the light off and we will find it.", rat: "I cannot write. I weigh six grams. I will stand on it firmly.", spider: "It is a flock, not a bridge. But the left side has been drifting since Ohio. Thank you." })] }] },
    L('ruth', "First light. Up. All of you. UP."), { do: () => { if (!lift) lift = .001; } },
    N("Forty-one small birds come out of one tree like a held breath let go. They turn once over the park, find south, and are gone before the first bus."),
    { do: () => { setFlag('done'); showCards(LV.cards.outro); } }];
  D.sloane = () => flag('dark') ? [L('sloane', () => pick(["Quieter. I can hear a mouse in the park from here. I shan't. I'm in a mood to be gracious. It will pass.", "They've switched my cliff off. It is a better cliff. I have said so to no one.", "The small ones went south. Good. They were cluttering the air."]))]
    : [N("On the highest parapet of the Meridian stands a peregrine falcon, looking at the city the way you'd look at a menu."),
      L('sloane', { pigeon: "A pigeon. On my roof. Voluntarily. I'll assume there is a reason and that it is brief.", spider: "A spider. You walked up forty storeys. I respect the effort and nothing else.", all: "You're on my roof." }),
      { c: [{ t: "The lights are trapping the migrants.", r: [L('sloane', "I'm aware. I'm aware of everything. It's the height."), L('sloane', "I have had three hundred songbirds going round my roof since nine o'clock. I don't hunt at night, and I don't hunt what's dizzy. It's like being handed a canapé by someone who is crying.")] },
        { t: "Could you help?", r: [L('sloane', "I am helping. I'm not eating anybody. On this roof, that is a considerable gift."), L('sloane', "The box with the buttons is by the south-west corner. The humans come up twice a year and press it wrong. I watch. It's my television.")] },
        { t: "Nice building.", r: [L('sloane', "It's a cliff. They've put a lobby on it. I have made my peace.")] }] }];
  D.empty = [N("The sycamore is empty. Along every branch there are small dents in the bark, close together, where small birds held on all night."),
    ME({ pigeon: "Forty-one. I counted 'em out. I didn't have to. I wanted to.", rat: "Left the site clean. You don't see that often.", spider: "One feather, caught in the bark. Yellow-green. I have left it where it is. It's well placed." })];

  /* ---------------- leading Dot ---------------- */
  function startLead() { setVal('lead', 1); sfx.flap(); toast('<b>Dot</b> is on your tail. Lead her to the sycamore in Pocket Park.', 7000); }
  function palLead() { const h = hazard(); if (h) return fade(() => npcMove(dot, h === 'b' ? -8 : 10, -8, 22), () => doPeel(h)); fade(() => { placePlayer(1.6, 31); cam.yaw = .08; setVal('lead', 2); setFlag('home'); }); }
  function doPeel(h) { setVal('lead', 0); setVal('peel', h + ((parseInt(String(S.peel || '').slice(1)) || 0) + 1)); say(D.peel(h)); }
  const dotHome = () => flag('home') ? [RUTH[0], RUTH[2], RUTH[1] - .8, .3] : [LG().x, LG().y, LG().z, flag('dark') ? LG().yaw + PI : LG().yaw];

  /* ---------------- the map by the gate: a top-down of the blocks, every post, and every line taken so far ---------------- */
  function drawMap(g, W) {
    const k = W / 208, X = (x) => (x + 104) * k, Z = (z) => (z + 104) * k, rect = (r, col) => { g.fillStyle = col; g.fillRect(X(r[0]), Z(r[2]), (r[1] - r[0]) * k, (r[3] - r[2]) * k); };
    g.fillStyle = '#0c1224'; g.fillRect(0, 0, W, W); rect([-96, 96, -82, 82], '#1a2138');
    for (const bx of [[-84, -36], [-24, 24], [36, 84]]) for (const bz of [[-70, -8], [8, 70]]) rect([bx[0], bx[1], bz[0], bz[1]], '#2a3352');
    rect(PARK, '#2f6644'); BLD.forEach(b => rect(b, '#46527e')); TIER.forEach((t, i) => rect(t, ['#3b7fb2', '#56a0d4', '#8fd0f6'][i])); rect(SKY, '#6f96b8');
    g.font = `600 ${Math.round(W / 42)}px Figtree, Arial, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#9aa6cc';
    g.fillText('MAIN ST', X(-66), Z(1.6)); g.fillText('THIRD', X(-30), Z(-74)); g.fillText('FOURTH', X(30), Z(-74)); g.fillStyle = '#0c1a2c'; g.fillText('MERIDIAN', X(0), Z(-46)); g.fillStyle = '#bfe8c8'; g.fillText('PARK', X(0), Z(36));
    g.fillStyle = '#9aa6cc'; g.fillText('N', X(96), Z(-88)); g.beginPath(); g.moveTo(X(96), Z(-100)); g.lineTo(X(93.5), Z(-94)); g.lineTo(X(98.5), Z(-94)); g.fill();
    if (!S || !flag('met')) return;
    for (const rd of [1, 2]) { if (rd > round()) continue; const cur = rd === round() && !flag('found'); g.globalAlpha = cur ? 1 : .2;
      for (const b of bears(rd)) { g.strokeStyle = KCOL[b.k]; g.lineWidth = W / 220; g.setLineDash(b.k === 's' ? [W / 60, W / 90] : []); g.beginPath(); g.moveTo(X(b.x), Z(b.z)); g.lineTo(X(b.x + Math.sin(b.a) * 300), Z(b.z + Math.cos(b.a) * 300)); g.stroke(); }
      g.setLineDash([]); const f = flag('fix' + rd) ? fixOf(rd) : null; if (f && f.ok) { g.beginPath(); g.arc(X(f.x), Z(f.z), f.r * k, 0, TAU); g.fillStyle = 'rgba(255,240,150,.22)'; g.fill(); g.strokeStyle = '#fff09a'; g.lineWidth = W / 180; g.setLineDash([W / 50, W / 70]); g.stroke(); g.setLineDash([]); } }
    g.globalAlpha = 1; const used = (kk, i) => S.bear.includes(round() + kk + i), r = W / 70;
    POSTS.p.forEach((p, i) => { g.fillStyle = KCOL.p; g.strokeStyle = KCOL.p; g.lineWidth = 2; g.beginPath(); g.moveTo(X(p.x), Z(p.z) - r * 1.2); g.lineTo(X(p.x) - r, Z(p.z) + r * .8); g.lineTo(X(p.x) + r, Z(p.z) + r * .8); g.closePath(); used('p', i) ? g.fill() : g.stroke(); });
    POSTS.r.forEach((p, i) => { g.fillStyle = KCOL.r; g.strokeStyle = KCOL.r; g.lineWidth = 2; g.beginPath(); g.arc(X(p.x), Z(p.z), r * .8, 0, TAU); used('r', i) ? g.fill() : g.stroke(); });
    LINE.forEach((l, i) => { g.strokeStyle = KCOL.s; g.fillStyle = KCOL.s; g.lineWidth = flag('ln' + i) ? 3 : 1; g.setLineDash(flag('ln' + i) ? [] : [3, 3]); g.beginPath(); g.moveTo(X(l.a[0]), Z(l.a[2])); g.lineTo(X(l.b[0]), Z(l.b[2])); g.stroke(); g.setLineDash([]);
      const p = POSTS.s[i]; g.lineWidth = 2; g.beginPath(); g.moveTo(X(p.x), Z(p.z) - r); g.lineTo(X(p.x) + r, Z(p.z)); g.lineTo(X(p.x), Z(p.z) + r); g.lineTo(X(p.x) - r, Z(p.z)); g.closePath(); used('s', i) ? g.fill() : (g.fillStyle = '#1a2138', g.fill(), g.stroke()); });
    if (started && !SPEC) { g.fillStyle = '#ff6a2b'; g.beginPath(); g.arc(X(player.x), Z(player.z), r * .7, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); }
  }
  function mapStatus() {
    if (!flag('met')) return 'A map of the district, behind scratched plastic. YOU ARE HERE has been worn away by fingers.';
    if (flag('found')) return `Found her: the Meridian, ${LG().face} face, ${LG().tier} terrace.`;
    const rd = round(), f = fixOf(rd), c = { p: 0, r: 0, s: 0 }; for (const b of bears(rd)) c[b.k]++;
    const cnt = `${rd === 2 ? 'Round two. ' : ''}Lines so far: <b>${f.n}</b> (${c.p} from perches, ${c.r} from pipes, ${c.s} from silk). `;
    if (flag('fix' + rd)) return cnt + (rd === 1 ? `They cross over <b>${SPOT[R.spot].n}</b>. Go and look.` : `They cross on <b>the Meridian</b>: ${LG().face} face, ${LG().tier} terrace.`);
    return cnt + (f.why === 'few' ? 'Three are needed.' : f.why === 'kind' ? 'All from one kind of ear. Take one from somebody else’s kind of post.' : 'They run too nearly side by side. Take one from well off to one side.');
  }
  function openMap(after) {
    openSheet(`<h2>Downtown, by ear</h2><p class="sub">Each line is one listen for Dot’s call, drawn from the post it was taken at. Three lines, well apart, from at least two kinds of ear, and they will cross on her.</p><canvas id="fwMap" width="460" height="460" style="width:100%;display:block;border-radius:14px"></canvas><p style="font-size:12.5px;margin:8px 0 2px"><b style="color:#c77a10">▲</b> high perch (Frankie) &nbsp; <b style="color:#2a86c0">●</b> pipe mouth (Mags) &nbsp; <b style="color:#7a5ac0">◆</b> strung line (Pim)</p><p class="sub" id="fwSay">${mapStatus()}</p>`, after || null);
    const cv = $('#fwMap'); if (cv) drawMap(cv.getContext('2d'), 460);
  }
  /* Mags's roads */
  function openPipes(here) {
    const list = MOUTH.filter(m => S.pipes.includes(m.id) && m.id !== here.id), feel = searching() && here.post !== undefined;
    openSheet(`<h2>${here.n}</h2><div class="note">“${here.q}”</div>${feel ? '<div class="row"><button class="btn go" id="ppFeel">Feel this pipe for Dot’s call</button></div>' : ''}<h3>Ride the pipes to…</h3><div class="pick">${list.map(m => `<button data-m="${m.id}">${m.n}</button>`).join('') || '<p class="sub">Nowhere yet.</p>'}</div><p class="sub">Mags learns a pipe mouth by walking up to it: manholes, alley drains, anything round with a lid. ${S.pipes.length} of ${MOUTH.length} known.</p>`);
    $('#sheetCard').querySelectorAll('.pick button').forEach(b => b.onclick = () => { const p = mouthPos(MOUTH.find(q => q.id === b.dataset.m)); closeSheet(true); sfx.whoosh(); fade(() => placePlayer(p[0] + .9, p[2] + .9, p[1]), () => bubble(pick(["Mind the step.", "Faster than the bus. Smells about the same.", "That's eleven seconds I'm billing."]), player.g)); });
    const f = $('#ppFeel'); if (f) f.onclick = () => { closeSheet(true); takeBearing('r', here.post); };
  }
  /* the crown console: a real lights-out. Pressing a zone flips it and its neighbours. The board is shared, so the crown itself shows it. */
  const NB = (i) => { const x = i % 3, y = Math.floor(i / 3); let m = 1 << i; if (x > 0) m |= 1 << (i - 1); if (x < 2) m |= 1 << (i + 1); if (y > 0) m |= 1 << (i - 3); if (y < 2) m |= 1 << (i + 3); return m; };
  function openGrid(where) {
    if (flag('grid')) return toast('The console is set. It wants <b>holding</b>.');
    const mine = canUse('eyes'), know = (canUse('pipes') && flag('placard')) || !isPlayed('rat');
    openSheet(`<h2>${mine ? 'Crown zone console' : where === 'b2' ? 'Crown repeater panel' : 'Call the zones to Pim'}</h2><p class="sub">${mine ? 'Nine zones, shared circuits.' : where === 'b2' ? 'A repeater for the roof console, bolted up beside the breaker. Pim presses whatever you call up the riser.' : 'Pim is at the buttons. You have the overview. Call them out.'} Pressing a zone flips it and the zones touching it. Get every zone dark except the one that feeds the red aircraft light.</p><div class="grid" id="cgrid" style="grid-template-columns:repeat(3,76px);justify-content:center"></div><div class="row" style="justify-content:center"><button class="btn sm" id="cgReset">Reset: all lit</button></div><p class="sub" id="cgSay"></p>`, () => { gridRefresh = null; });
    const el = $('#cgrid'), sayEl = $('#cgSay');
    const draw = () => { el.innerHTML = ''; for (let i = 0; i < 9; i++) { const on = !!(S.crown >> i & 1), b = document.createElement('button'); b.textContent = i + 1; b.dataset.i = i; b.style.cssText = 'height:76px;border-radius:14px;font-weight:700;font-size:20px;' + (on ? 'background:#ffd76a;color:#3a2a08;box-shadow:0 0 18px rgba(255,200,80,.9)' : 'background:#1c2333;color:#6f7a92'); b.onclick = () => press(i); el.appendChild(b); }
      sayEl.innerHTML = S.crown === 0 ? '<b>OBSTRUCTION LAMP FAULT.</b> One zone feeds the red aircraft light and has to stay lit. ' + (know ? `Zone <b>${R.keep + 1}</b>, says the placard.` : 'Which one is on a placard beside the breaker, in sub-basement B2.')
        : know ? `Zone <b>${R.keep + 1}</b> stays lit. ${canUse('pipes') ? 'It’s on the placard.' : 'Mags read it off a placard in B2 and shouted it up the riser.'}` : flag('placard') ? 'Mags has read the placard in B2. <b>Ask her which zone stays lit.</b>' : 'One zone has to stay lit. Which one is on a placard in sub-basement B2, where only Mags can go.'; };
    const press = (i) => { if (flag('grid')) return; setVal('crown', S.crown ^ NB(i)); sfx.turn(); draw(); if (S.crown === 1 << R.keep) { setFlag('grid'); sfx.ok(); setTimeout(() => { closeSheet(true); gridRefresh = null; say(D.grid); }, 800); } };
    $('#cgReset').onclick = () => { setVal('crown', 511); sfx.clank(); draw(); }; gridRefresh = draw; draw();
  }

  /* ---------------- small machinery ---------------- */
  const KIND = { pigeon: 'p', rat: 'r', spider: 's' };
  function nextPost() { const k = KIND[MY.char], rd = round(); let best = null, bd = 1e9;
    POSTS[k].forEach((p, i) => { if (S.bear.includes(rd + k + i) || jammed(k, i)) return; let q = [p.x, p.z, p.y]; if (k === 's') { const a = LINE[i].a, b = LINE[i].b, e = d2(player.x, player.z, a[0], a[2]) < d2(player.x, player.z, b[0], b[2]) ? a : b; q = [e[0], e[2], e[1]]; } const d = d2(player.x, player.z, q[0], q[1]); if (d < bd) { bd = d; best = q; } }); return best; }
  function nearMouth() { let best = [MOUTH[0].x, MOUTH[0].z], bd = 1e9; for (const m of MOUTH) if (m.x !== undefined && m.y === undefined && S.pipes.includes(m.id)) { const d = d2(player.x, player.z, m.x, m.z); if (d < bd) { bd = d; best = [m.x, m.z]; } } return best; }
  /* tag-alongs whose station is somewhere the engine cannot walk them (a roof, a cellar) are simply put there */
  function postPal(k, on, x, y, z, yaw) { const n = NPCS['pal_' + k]; if (!n) return; if (isPlayed(k)) { n.posted = false; return; }
    if (on) { n.goto = null; npcMove(n, x, z, y); n.g.rotation.y = yaw; n.posted = true; } else if (n.posted) { n.posted = false; const h = LV.chars[k].home; n.goto = null; npcMove(n, h[0], h[1]); n.g.rotation.y = h[2]; } }
  const inTower = (x, y, z) => TIER.some(t => x > t[0] - .5 && x < t[1] + .5 && z > t[2] - .5 && z < t[3] + .5 && y < t[4] - .15);
  const towerBetween = (ax, ay, az, bx, by, bz) => { for (let i = 1; i < 16; i++) { const f = i / 16; if (inTower(lerp(ax, bx, f), lerp(ay, by, f), lerp(az, bz, f))) return true; } return false; };
  function startPeel(h) { if (!dot) return; const g = dot.g.position; peel = { t: 0, h, x: g.x, y: g.y, z: g.z }; }
  function tickDot(dt) {
    if (!dot || !dot.g.visible) return; const g = dot.g.position, h = dotHome(); let tx = h[0], ty = h[1], tz = h[2], perch = true;
    if (peel) { peel.t += dt; const hz = peel.h === 'b' ? BILL : GLASS; if (peel.t < 2.4) { tx = lerp(peel.x, hz[0], .6); tz = lerp(peel.z, hz[1], .6); ty = lerp(peel.y, hz[2], .6); perch = false; } else if (peel.t > 20 || Math.hypot(tx - g.x, ty - g.y, tz - g.z) < .5) peel = null; }
    else if (S.lead === 1 && !flag('home') && pigeonPos()) { const q = pigeonPos(), yaw = q.yaw || 0; perch = false; tx = q.x - Math.sin(yaw) * 1.7; tz = q.z - Math.cos(yaw) * 1.7; ty = q.y + .9;
      if (MY.char === 'pigeon' && !SPEC && !paused()) { const hz = hazard(); if (hz && d2(player.x, player.z, LG().x, LG().z) > 24) doPeel(hz); else if (!hz && d2(player.x, player.z, TREE[0], TREE[1]) < 9 && d2(g.x, g.z, TREE[0], TREE[1]) < 14) setFlag('home'); } }
    /* she never flies through the glass: if the tower is in the way she goes straight up, across above the crown, and down the far side */
    if (inTower(tx, ty, tz)) { const q = pigeonPos(); if (q && !perch) { tx = q.x; ty = q.y + 1.2; tz = q.z; } }
    if (!flag('home') && towerBetween(g.x, g.y, g.z, tx, ty, tz)) { if (g.y < 53.5) { tx = g.x; tz = g.z; } ty = 54.5; perch = false; }
    const dx = tx - g.x, dy = ty - g.y, dz = tz - g.z, d = Math.hypot(dx, dy, dz);
    if (d > .06) { const stp = Math.min(d, Math.max(3, Math.min(peel && peel.t > 2.4 ? 24 : 16, d * 3.5)) * dt); npcMove(dot, g.x + dx / d * stp, g.z + dz / d * stp, g.y + dy / d * stp); if (d > .5) dot.g.rotation.y += angDiff(Math.atan2(dx, dz), dot.g.rotation.y) * Math.min(1, dt * 9); dotV = stp / Math.max(dt, .001); }
    else { dotV = 0; if (perch) dot.g.rotation.y += angDiff(h[3], dot.g.rotation.y) * Math.min(1, dt * 5); }
    dotFly = !perch || d > .35 ? 1 : 0;
  }

  U.level({
    id: 'city', title: 'Flyway', tag: 'A glass tower switched its lights on. Somewhere inside the glare, a very small bird is lost.', order: ['pigeon', 'rat', 'spider'], D,
    chars: {
      pigeon: { name: 'Frankie', role: 'The air', blurb: 'Rock pigeon, born on a ledge over Third. Flies, lands on anything, carries things in his beak, and knows a guy.', pitch: 430, skills: ['wing', 'carry', 'ears'], make: () => mkPigeon(), speed: 5.8, jump: 7.6, fly: true, flySp: 12.5, swim: 4, draft: .1, r: .45, eye: .8, cam: 1, home: [-3.4, 28, .25],
        sense: { k: 'ears', name: 'Listen', sfx: 'listen', col: 0xffd9a0, scout: 2.2, scoutT: 4, far: 'Something is calling from the', none: ["Buses. A guy yelling about a parking spot. Nothing with feathers.", "Nothing. Which in this town means somebody's about to honk.", "I hear a pretzel. That's not relevant. I'm just saying I hear it."] },
        tip: 'Jump, then jump again in the air to fly. Hold jump to climb, the down arrow to sink. To listen for Dot, get onto a high perch: a tank, a sign, a mast.',
        barks: ["I know a guy.", "I know the guy's pigeon.", "You want a ledge? I can get you a ledge.", "Relax. I been thrown out of nicer buildings.", "This block? I'm on first-name terms with the gutters."], sayFollow: "Lead on. I'll walk. Flying's for commuters.", sayStay: "Here? I can do here. I'm very good at standing around. Ask anybody.", sayHome: "I'll be at the tree. Ask for Frankie." },
      rat: { name: 'Mags', role: 'The pipes', blurb: 'Brown rat, night shift, shop steward of everything under the street. Rides the pipes, gnaws through anything, and can feel a footstep two blocks off.', pitch: 250, skills: ['pipes', 'gnaw', 'feel'], make: () => mkRat(), speed: 7.6, jump: 10.8, swim: 4, draft: .1, r: .42, eye: .62, cam: .86, home: [3.6, 28.2, -.3],
        sense: { k: 'feel', name: 'Feel the pipes', sfx: 'thrum', col: 0xa8e0ff, far: 'Something is ticking in the pipes to the', none: ["Water hammer on Fourth. Somebody's flushed at the Lark. Nothing else.", "Quiet. Too quiet for a combined sewer. I'll note it.", "Nothing through the pavement. You want a pipe mouth for that."] },
        tip: 'Manholes and drains are your roads: walk up to one to learn it, then ride from any pipe mouth to any other. A fire escape is a ladder: stand under it and jump.',
        barks: ["That's not my conduit.", "I'm not on the clock. I'm never off it, either.", "Noted. It'll be in the log.", "Who signed off on this? Nobody. It's always nobody.", "I'll look at it anyway."], sayFollow: "Fine. But I'm logging the mileage.", sayStay: "Posted. I'll want that in writing later.", sayHome: "I'll be at the tree. Clocked in." },
      spider: { name: 'Pim', role: 'The walls', blurb: 'Bold jumping spider. Very small, very fuzzy, very sure. Walks up buildings, jumps like a thrown grape, and strings silk the rest of us can cross.', pitch: 880, skills: ['climb', 'silk', 'eyes'], make: () => mkSpider({ s: .86 }), speed: 6.3, jump: 12.5, climb: 7.5, swim: 4, draft: .1, r: .4, eye: .5, cam: .8, home: [-.9, 29.8, .05],
        sense: { k: 'web', name: 'Pluck the line', sfx: 'ping', col: 0xe8f4ff, far: 'A thread is trembling to the', none: ["No line, no ear. I am standing on pavement. Pavement tells me nothing.", "Nothing. I would need a span. Find me an anchor.", "I can see a great deal. I can hear nothing at all. String first."] },
        tip: 'Walk into any wall to climb it; jump to let go. At a silk anchor, string a line: it becomes a bridge for everyone, and an ear for you.',
        barks: ["Amateurs.", "Not one anchor point.", "Brick. Honest. Every course a foothold.", "I don't spin. I engineer.", "Unacceptable. Charming, but unacceptable."], sayFollow: "Very well. Walk where it's level. I'll take the wall.", sayStay: "Here. Fine. I shall critique the cornice.", sayHome: "The sycamore. It's the only sound structure on the block." }
    },
    who: { ruth: { name: 'Ruth', pitch: 990 }, dot: { name: 'Dot', pitch: 1250 }, walt: { name: 'Walt', pitch: 140 }, sloane: { name: 'Sloane', pitch: 330 } },
    state: () => ({ bear: [], pipes: ['park'], crown: 511, lead: 0, peel: '' }),
    rand(seed) { const r = mulberry(seed), ri = (n) => Math.floor(r() * n); return { spot: ri(5), ledge: ri(3), keep: ri(9) }; },
    env: { spawn: (i) => [i * 1.9 - 1.9, 33], camYaw: .08, bound: { r: 104 }, ceil: 66, edge: 'Past here it’s all one-way streets. The story stays downtown.', shadowK: .7, motes: { n: 110, col: 0xcfd8ff, size: .1, op: .35, night: 0xcfe0ff } },
    moods: {
      neon: { top: 0x10143a, hor: 0x5a3a78, sunC: 0xb0bcff, sunI: .7, hemS: 0x9aa6ee, hemG: 0x4a3c66, hemI: 1.12, fog: 0x2a2048, fd: .0052, dir: [.35, .72, .45], stars: .12, cloud: .62, cl: 0x5c4480, bloom: .9, grade: [1.05, .98, 1.1], lamps: 1 },
      dark: { top: 0x070b20, hor: 0x1e2c52, sunC: 0xcad8ff, sunI: .8, hemS: 0x9cb2f2, hemG: 0x2c3650, hemI: .98, fog: 0x121a34, fd: .004, dir: [.35, .72, .45], stars: 1, cloud: .12, cl: 0x2a3660, bloom: .9, grade: [.96, 1, 1.1], lamps: .9 },
      dawn: { top: 0x7f9fd0, hor: 0xffcfa8, sunC: 0xffd8b0, sunI: 1.15, hemS: 0xffeadc, hemG: 0x7a7488, hemI: 1.2, fog: 0xecc8b6, fd: .0048, dir: [.6, .46, .5], stars: 0, cloud: .5, cl: 0xffd8c8, bloom: .7, grade: [1.05, 1, .97], lamps: .2 }
    },
    moodFor: () => flag('home') ? 'dawn' : flag('dark') ? 'dark' : 'neon',
    audio: { scales: { neon: [220, 261.6, 293.7, 329.6, 392, 440, 523.3], dark: [196, 233.1, 261.6, 293.7, 349.2, 392, 466.2], dawn: [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3] }, timbre: 'sine', density: .24, len: 2.6, wind: .05, windF: 380, rumble: .22, birds: true },
    hum: () => { let h = 0; if (!flag('cable')) h = Math.max(h, clamp(1 - Math.hypot(player.x - BILL[0], player.z - BILL[1], (player.y - 18) * .5) / 30, 0, 1) * .8); if (!flag('dark')) h = Math.max(h, clamp(1 - d2(player.x, player.z, BEAMC[0], BEAMC[1]) / 44, 0, 1) * (player.y < -3 ? .85 : .4)); return h; },
    CLUES: {
      count: ['Forty, not forty-one', 'Ruth’s flock is roosting in the park sycamore and leaves at first light. One first-year warbler, Dot, dropped out over the Meridian. She is calling: one note, over and over.'],
      feather: ['A feather, still warm', () => `Found by ${SPOT[R.spot].n}. Dot sheltered there, then left for the brightest thing on the street, which is the Meridian.`],
      dot: ['Dot', () => `On the ${LG().face} face of the Meridian, ${LG().tier} terrace, behind the pigeon netting. She can’t tell which way is out, and she won’t fly while the tower is lit.`],
      three: ['Three sign-offs', 'To suspend the show by hand: every crown zone dark and the roof console held; the beam breaker held open in the sub-basement; the night guard’s key turned. All at once, or it resets.'],
      pledge: ['The sticker on the stanchion', '‘LIGHTS OUT FOR MIGRATION · PROUD PARTICIPANT.’ The company signed the pledge years ago, at its old building. Nobody told the new one.'],
      schedule: ['Luminance', 'The light show runs dusk to dawn all week, on a schedule set by an agency in Los Angeles. Changes take five to seven business days. Nobody here switched it on, so nobody here thinks they can switch it off.']
    },
    ITEMS: { feather: ['A yellow-green feather', 'Small, pale at the edge, warm when you found it. Ruth would know it anywhere. Ruth knows all forty-one.'] },
    DISC: {
      tally: ['The volunteer’s clipboard', 'A folding table, a thermos, a shoebox lined with paper towel, and a clipboard: LIGHTS OUT · DAWN PATROL LOG. ‘Mon: 3. Tue: 4. Wed (tower opens): 31.’ Tonight’s line is blank. The pen is on a string. Somebody comes back at five, with coffee, to count.', 'In Pocket Park, by the gate.', { pigeon: "That's Bea. Good people. Feeds nobody, judges nobody. Out here every dawn with a shoebox.", rat: "Thirty-one. Somebody's keeping a log. Good. Somebody should.", spider: "A shoebox, lined, for the ones that only hit their heads. I'd like it noted as the best-built thing on this block." }],
      news: ['The newspaper box', 'Yesterday’s Courier, behind scratched plastic. Below the fold: ‘COUNTY HALTS “LAKE SERENITY” WORK. Stop-order follows science fair entry.’ The photograph is of a ten-year-old holding a jar. She is not smiling. She is right. Caption: ‘Not pictured: a duck, who declined to comment.’', 'On Main Street, by the park gate.', { pigeon: "A whole outfit, shut down, with a JAR. I gotta get a jar.", rat: "Concrete washout in a pond. That's a classic. That's page one of the grievance book.", spider: "Second place. To a volcano. I have read the article twice and I remain furious." }],
      cart: ['Nico’s Night Lunch', 'A food cart, chained to a lamp post, shuttered. The menu says HOT DOG · PRETZEL · HOT DOG (LARGE). Underneath the cart, in the dry, somebody has left a saucer of water and half a pretzel. On purpose. Every night.', 'On Main Street, west of the park gate.', { pigeon: "Nico. THAT's a guy. Nineteen years, never once shooed me. I'd take a bus for that man.", rat: "The pretzel's for me. We've never met. It's the best working relationship I have.", spider: "The awning is one bolt short. It has held for years. I cannot explain it. I have tried." }],
      ad: ['The billboard', '‘VERDANT SYSTEMS. The Cloud Has A Home.’ And smaller: ‘Now leasing: Route 9.’ The photograph is of a forest. It is a very good photograph of a forest.', 'On a roof in the southwest. Hard to miss. It’s trying.', { pigeon: "Verdant. They tried a place upstate first. I know a crow who knows an owl. Ask the owl how THAT went.", rat: "'The cloud.' It's a shed full of fans. I've been in one. Nothing has a home there. It's just warm.", spider: "They have used a forest to sell a shed. I would admire the nerve if the kerning weren't off." }],
      loft: ['Sal’s loft', 'On the roof of the Fulton Arms, a pigeon loft built in 1974 out of seven different doors. Six pigeons are asleep in it. Each, by Frankie’s accounting, is a guy.', 'On the roof of the Fulton Arms, south of the park.', { pigeon: "These are the guys. That's Sal's Tony, that's Tony's Sal, that's Dennis. Dennis don't talk. Dennis KNOWS things, though.", rat: "Six of them and one water dish. That's a grievance. I'll draft it.", spider: "Seven doors, none matching, all hung true. Whoever Sal was, I would have worked with him." }],
      cam: ['The falcon cam', 'A small weatherproof camera on the roof of the Meridian, aimed at a tray of gravel. A brass plate: MERIDIAN FALCON CAM · ‘Sharing Our Sky.’ The stream has eleven viewers. Sloane has never once been in frame. She knows exactly where the frame is.', 'On the roof of the Meridian. Mind the tenant.', { pigeon: "Eleven viewers. I get more than that at a bus stop.", spider: "She stands four inches left of the lens. Every day. That is craft.", rat: "I'm not supposed to be up here. Log it as an inspection." }],
      capsule: ['The time capsule', 'Set into the sub-basement wall behind a pane of glass: MERIDIAN TIME CAPSULE · SEALED THIS YEAR · OPEN IN FIFTY. Contents, per the plaque: a hard hat, the leasing brochure, a phone, and ‘a message of optimism.’ The phone is still on. It is at four percent.', 'Under the Meridian. Mags knows a way.', { rat: "Fifty years. That wall has a damp course good for twelve. I'll be the one who opens it. I'll act surprised." }]
    },
    NEWS: { fix1: 'crossed three lines on the map', feather: 'found a feather. Dot has moved', fix2: 'pinned Dot to the Meridian', found: 'reached Dot', hanger: 'got the door-hanger to Walt', placard: 'read the placard in the sub-basement', grid: 'set the crown console', net: 'opened the netting', cable: 'pulled the plug on the billboard', ln0: 'strung the sycamore line', ln1: 'strung the Lark line', ln2: 'strung the alley line', ln3: 'strung the Fulton line', ln4: 'webbed the glass bridge' },
    cards: { intro: [['Flyway', 'Every autumn, a few billion birds fly south at night, steering by the stars. They have done it since before there were cities. The cities were not consulted either.', '', 'Field Notes · Four'], ['', 'Downtown, a new glass tower has switched its lights on for grand-opening week.<br><br>Somewhere inside the glare, a very small bird has lost her flock. The flock leaves at first light.', '']],
      outro: [['Flyway', 'The Meridian’s grand opening went ahead on Thursday. The press release described the light show as “respectfully paused for the season.” Nobody in Los Angeles could say who had paused it.', '', 'Field Notes · Four'], ['', 'Walt taped the door-hanger to the lobby door himself. It is slightly crooked. It is the only thing on the building anybody reads.<br><br>The dawn patrol log for that night says: <i>0</i>.', ''], ['', 'Next: up the mountain, the winter stores are gone, the creek is dry, and everybody already knows who did it.', 'end']] },
    palTalk(k) {
      const st = S.st, hz = hazard(), hint = {
        pigeon: () => st < 2 ? (flag('fix' + round()) ? "Lines cross, we go where they cross. This is the easy part. I love the easy part." : round() === 2 && !flag('cable') ? "Get me up on something east of the park. West side, all I hear is that sign. B-flat. All night." : "You want a listen, get me up on something. A tank, a sign, a mast. Take me up there and ask. Street level it's all buses.")
          : st === 2 ? (!flag('hanger') ? "Walt won't move without it in writing. The bird lady's table by the gate has door-hangers. I carry, he reads. That's the whole deal." : held('key') ? "I'm standing. He's looking. I'm being very reliable. Don't make it weird." : "Walt wants me where he can see me. Walk me over to the lobby desk, tell me to wait. I can do reliable for ten minutes.")
          : st === 3 ? (!flag('net') ? "Kid's ready. She's also in a net. One thing at a time." : hz ? "Kid's ready. Route's not. I don't lead nobody into a sign or a window. I got standards. Two." : "Tell her to follow the grey bit. That's me. I'm the grey bit.") : "Forty-one. I told you. Didn't I tell you?",
        rat: () => st < 2 ? (flag('fix' + round()) ? "That's a search area. Go search it. I'll hold the map." : "Any pipe mouth. Walk up to one and ask me. A warbler's about four hertz in a twelve-inch main. I'll find it.")
          : st === 2 ? `Breaker's in B2. I'll hold it. Placard down there says crown zone ${R.keep + 1} stays lit. Aviation. Federal. I don't argue with federal.`
          : st === 3 ? (!flag('net') ? "That net's on with zip-ties. Nobody budgets for taking them off. Go and see the kid; I'll come up the standpipe." : !flag('cable') ? "That sign's still humming. Its cable's on the Exchange roof. Find the box behind the board and call me." : "My end's done. Net, cable, breaker. I've itemised it.") : "I've put in for the breaker to stay open till the fifteenth. I signed it 'Facilities.'",
        spider: () => st < 2 ? (flag('fix' + round()) ? "The lines meet. Go and look. I shall check my knots." : "Find me an anchor and ask. A line is an ear. There is one in the sycamore, right here. It is the best of them.")
          : st === 2 ? (!flag('grid') ? "The crown console is on the roof. Nine zones, shared circuits: a child's puzzle, built by adults. Somebody will have to call the zones. I shall press." : "It is set, and I am holding it. Do not dawdle.")
          : st === 3 ? (!flag('ln4') ? "The glass bridge over Main. She cannot see it. I can make it visible. Stand under it and ask me." : "The bridge is done. Diamonds, two by four. You may look, but not touch.") : "The web on the bridge stays. I have signed it."
      };
      return [L(k, hint[k]())];
    },
    tasks() {
      const st = S.st, L = LG(), n1 = bears(1).length, n2 = bears(2).length, q = [];
      q.push({ h: 'One short', sub: 'Dot is calling. Nobody can hear where from.', items: [{ t: 'Hear Ruth out, at the sycamore in Pocket Park', done: flag('met') }, { t: `Three lines on the map by the gate: well apart, from two kinds of ear (${Math.min(n1, 3)} of 3)`, done: flag('fix1') }, { t: 'Frankie listens from high perches · Mags at pipe mouths · Pim along lines she strings', done: flag('fix1') }, { t: 'Search where the lines cross', done: flag('feather') }] });
      if (st >= 1) q.unshift({ h: 'Again, from the top', sub: 'She has gone toward the light.', items: [{ t: `Three fresh lines (${Math.min(n2, 3)} of 3)`, done: flag('fix2') }, { t: 'The billboard on the Exchange drowns Frankie’s hearing west of the park. Its cable is on its roof (Mags)', done: flag('cable') }, { t: flag('fix2') ? `Reach her: the Meridian, ${L.face} face, ${L.tier} terrace` : 'Reach her, wherever the lines cross', done: flag('found') }] });
      if (st >= 2) q.unshift({ h: 'Lights out', sub: 'Three sign-offs, all at once.', items: [{ t: 'A door-hanger from the volunteer’s table to the night desk (Frankie carries)', done: flag('hanger') }, { t: 'Read the placard by the breaker, sub-basement B2 (Mags, by pipe)', done: flag('placard') || flag('grid') }, { t: 'Set the crown console on the roof: all dark but one (Pim)', done: flag('grid') }, { t: 'Hold the console (Pim)', done: flag('dark') || held('crown') }, { t: 'Hold the beam breaker open (Mags)', done: flag('dark') || held('breaker') }, { t: 'Stand by the desk where Walt can see you (Frankie)', done: flag('dark') || held('key') }] });
      if (st >= 3) q.unshift({ h: 'Lead her home', sub: 'First light is not far off.', items: [{ t: 'Open the net on her ledge (Mags)', done: flag('net') }, { t: 'Put out the billboard on the Exchange (Mags; its roof is across an alley)', done: flag('cable') }, { t: 'Make the glass bridge over Main visible (Pim)', done: flag('ln4') }, { t: 'Lead Dot to the sycamore (she follows Frankie)', done: flag('home') }, { t: 'See them off', done: flag('done') }] });
      return q;
    },
    objective() {
      const me = MY.char, st = S.st, L = LG(), low = player.y < 12;
      if (!flag('met')) return { t: 'Ruth is counting again', at: [RUTH[0], RUTH[1]] };
      if (st < 2) { const rd = round();
        if (flag('fix' + rd)) return rd === 1 ? { t: 'Search where the lines cross', at: [fixOf(1).x, fixOf(1).z] } : me === 'rat' && low ? { t: 'She’s on the Meridian. Take the standpipe, from any pipe mouth', at: nearMouth() } : { t: `She’s on the Meridian: ${L.face} face, ${L.tier} terrace`, at: [L.x, L.z, L.y] };
        const f = fixOf(rd), p = nextPost(); return { t: f.why === 'kind' ? 'Three lines, one kind of ear. Get one from somebody else’s kind of post' : f.why === 'flat' ? 'The lines run side by side. Take one from well off to one side' : `${rd === 2 ? 'Again: lines' : 'Lines'} on Dot’s call, ${f.n} of 3. ${{ pigeon: 'Listen from a high perch', rat: 'Listen at a pipe mouth', spider: 'String a line, then pluck it' }[me]}`, at: f.why === 'kind' || !p ? BOARD : p }; }
      if (st === 2) {
        const needF = !isPlayed('pigeon') && !held('key');
        if (me === 'pigeon') return !flag('hanger') ? (holding('hanger') ? { t: 'Fly the door-hanger to the night desk', at: [DESK[0], DESK[1] + 1.4] } : { t: 'A door-hanger, from the volunteer’s table in the park', at: TABLE }) : !flag('grid') && !isPlayed('spider') ? { t: 'Call the zones for Pim, at the console on the roof', at: [CONSOLE[0], CONSOLE[1], ROOF] } : { t: 'Stand by the desk where Walt can see you', at: KEY };
        if (needF) return !flag('hanger') ? { t: 'Ask Frankie to fly a door-hanger to Walt', at: TABLE } : { t: 'Walk Frankie to the lobby desk and tell him to wait', at: KEY };
        if (me === 'spider') return !flag('grid') ? { t: 'The crown console, on the Meridian roof', at: [CONSOLE[0], CONSOLE[1], ROOF] } : { t: 'Hold the console', at: [CROWN[0], CROWN[1], ROOF] };
        if (!S.pipes.includes('b2')) return { t: 'Find a way under the Meridian: the plaza drain', at: [MOUTH[6].x, MOUTH[6].z] };
        if (player.y > -3) return { t: 'Ride the pipes to sub-basement B2', at: nearMouth() };
        return !flag('placard') ? { t: 'Read the placard by the breaker', at: [BRK[0] - 3.5, BRK[1], PITY] } : !flag('grid') && !isPlayed('spider') ? { t: 'Set the crown from the repeater panel', at: [BRK[0] + 8, BRK[1], PITY] } : { t: 'Hold the beam breaker open', at: [BRK[0], BRK[1], PITY] };
      }
      if (st === 3) {
        if (!flag('net')) return me === 'rat' && low ? { t: 'Dot can’t get out of the net. Take the standpipe up', at: nearMouth() } : { t: me === 'rat' ? 'Gnaw the net open' : 'Dot can’t get out of the net', at: [L.x, L.z, L.y] };
        if (S.lead === 1) return { t: me === 'pigeon' ? 'Lead Dot home to the sycamore' : 'Frankie is leading Dot home', at: TREE };
        const hz = S.peel ? hazard() : null;
        if (hz === 'b') return me === 'rat' && low ? { t: 'The billboard’s cable is on the Exchange roof. Dry Goods, next door, has a fire escape', at: [-64.5, 18] } : { t: me === 'rat' ? 'Gnaw the billboard’s cable' : 'The billboard has to go dark. Its cable is on the Exchange roof', at: [CABLE[0], CABLE[1], 14] };
        if (hz === 's') return me === 'spider' ? { t: 'Web the glass bridge over Main', at: [LINE[4].a[0], LINE[4].a[2], 13] } : { t: 'The glass bridge over Main needs Pim’s silk', at: [GLASS[0], 7] };
        return { t: me === 'pigeon' ? 'Tell Dot to follow you' : 'Dot will follow Frankie home. Tell her', at: [L.x, L.z, L.y] };
      }
      return flag('done') ? { t: 'First light. The city is yours.' } : { t: 'Ruth', at: [RUTH[0], RUTH[1]] };
    },
    onStage(v) { if (v === 3) sfx.ok(); if (v === 4) sfx.glow(); },
    onOp(o, local, by) {
      if (o.t === 'f' && o.k === 'dark' && !SPEC) say(D.dark);
      if (o.t === 'f' && o.k === 'home') { if (dot && d2(dot.g.position.x, dot.g.position.z, TREE[0], TREE[1]) > 40) npcMove(dot, 3, 2, 15); if (!SPEC) say(D.home()); }
      if (o.t === 's' && o.k === 'peel' && o.v) { startPeel(String(o.v)[0]); if (!local) toast(`Dot peeled off toward <b>${String(o.v)[0] === 'b' ? 'the billboard' : 'the glass bridge'}</b> and went back to her ledge.`, 7000); }
      if (o.t === 's' && o.k === 'crown' && !local && gridRefresh && sheetOpen) gridRefresh();
      if (o.t === 's' && o.k === 'lead' && o.v === 1) peel = null;
      if (o.t === 'a' && o.l === 'bear' && !local) { toast(`<b>${esc(by || 'Someone')}</b> put a line on the map.`); newPip(); }
    },
    onSense(k) {
      if (!searching()) return false;
      if (k === 'ears') { if (player.y < 7) { bubble(pick(["Can't hear a thing down here. Buses. Gotta get above it.", "Street level? Forget it. Find me a tank, a sign, a mast."]), player.g); return true; } const i = nearPost('p', 10); if (i < 0) { toast('Too much echo off the glass here. Listen from a proper perch: a tank, a sign, a mast, a chimney.'); return true; } takeBearing('p', i); return true; }
      if (k === 'feel') { const i = nearPost('r', 5); if (i < 0) { toast('Nothing comes through the pavement. Listen at a pipe mouth: a manhole, a drain.'); return true; } takeBearing('r', i); return true; }
      if (k === 'web') { const i = nearPost('s', 5); if (i < 0) { toast('No line, no ear. String one at a silk anchor first, then pluck it.'); return true; } takeBearing('s', i); return true; }
      return false;
    },
    sync() {
      /* a stage never depends on someone finishing a conversation */
      if (flag('feather') && S.st < 1) stage(1); if (flag('found') && S.st < 2) stage(2); if (flag('dark') && S.st < 3) stage(3); if (flag('home') && S.st < 4) stage(4);
      for (const rd of [1, 2]) if (!flag('fix' + rd) && rd <= round() && fixOf(rd).ok) setFlag('fix' + rd);
      if (flag('fix2') && !S.pipes.includes('riser')) addTo('pipes', 'riser');
      if (moodNow) setMood(LV.moodFor());
      const L = LG(), pg = MY.char === 'pigeon' && !SPEC, gone = flag('done'); nets.forEach(b => b.on = pg);
      if (dot) { dot.g.visible = flag('fix2') && !gone; if (dot.seed !== S.seed) { dot.seed = S.seed; const h = dotHome(); npcMove(dot, h[0], h[2], h[1]); dot.g.rotation.y = h[3]; peel = null; lift = gone ? 99 : 0; } }
      if (ruth) ruth.g.visible = !gone; for (const c of sleepers) c.g.visible = !gone && !lift; if (flockIM) flockIM.visible = !gone && !lift;
      if (feaIx) { const s = SPOT[R.spot]; feaIx.p[0] = s.x; feaIx.p[2] = s.z; }
      if (netIx) { netIx.p[0] = L.net[0]; netIx.p[1] = L.y; netIx.p[2] = L.net[1]; } if (riserIx) { riserIx.p[0] = L.pipe[0]; riserIx.p[1] = L.y; riserIx.p[2] = L.pipe[1]; }
      if (ledgeLamp) ledgeLamp.position.set(L.x + L.out[0] * 1.6, L.y + 2.6, L.z + L.out[1] * 1.6);
      if (netFlap) { netFlap.visible = flag('net'); netFlap.position.set(L.net[0] + L.out[0] * .75, L.y + 1.1, L.net[1] + L.out[1] * .75); netFlap.rotation.y = Math.atan2(L.out[0], L.out[1]); }
      LINE.forEach((l, i) => { if (lineM[i]) lineM[i].visible = flag('ln' + i); });
      const cut = flag('cable'); if (billM) { billM.material.color.setHex(cut ? 0x0b0c10 : 0xffffff); billHalo.visible = !cut; billLamp.userData.i = cut ? 0 : 34; }
      if (skyBeam) { skyBeam.visible = beamHalo.visible = !flag('dark'); roofLamp.userData.i = flag('dark') ? 7 : 30; }
      if (STN.crown) { postPal('spider', stationOn(STN.crown), CROWN[0], ROOF, CROWN[1], PI); postPal('rat', stationOn(STN.breaker), BRK[0], PITY, BRK[1], PI); }
    },
    tick(dt, t) {
      const P = player, me = MY.char;
      /* the lobby has a ceiling, even if it has no front wall */
      if (inR(P.x, P.z, LOB) && P.y > 4.3 && P.y < 20) { P.y = 4.3; if (P.vy > 0) P.vy = 0; }
      if (inR(P.x, P.z, [SKY[0] - .5, SKY[1] + .5, SKY[2], SKY[3]]) && P.y > SKY[4] - .8 && P.y < SKY[5] - .6) { P.y = SKY[4] - .8; if (P.vy > 0) P.vy = 0; }
      /* Mags learns a pipe mouth by walking up to it */
      if (me === 'rat' && !SPEC) for (const m of MOUTH) if (m.x !== undefined && !S.pipes.includes(m.id) && d2(P.x, P.z, m.x, m.z) < 4.2 && Math.abs(P.y - (m.y || 0)) < 3) { addTo('pipes', m.id); if (m.id === 'plaza') addTo('pipes', 'b2'); sfx.pick(); toast(`<b>${m.n}.</b> “${m.q}”` + (m.id === 'plaza' ? ' It also drops to the <b>sub-basement</b>.' : ''), 6500); }
      if (me === 'pigeon' && !SPEC && P.flying && t - netSayT > 26 && inR(P.x, P.z, [-21, 21, -69, -25]) && P.y > 21 && P.y < 41) { netSayT = t; bubble(pick(["Netting. On every ledge. I took it personal.", "They netted the whole building. It's a hate crime. It's also kind of a compliment."]), P.g); }
      /* lights out: three stations, held together for a breath */
      if (S.st === 2 && !flag('dark')) { const all = allHeld(); holdT = all ? holdT + dt : 0; if (holdT > 2.2) { holdT = 0; setFlag('dark'); }
        if (!all && (STN.breaker.mine || STN.crown.mine || STN.key.mine)) { pushT += dt; if (pushT > 9) { pushT = 0; const miss = [['crown', 'the roof console'], ['breaker', 'the beam breaker'], ['key', 'Walt’s key']].filter(q => !held(q[0])).map(q => q[1]); toast((STN.breaker.mine ? 'The breaker shoves back. ' : STN.crown.mine ? 'The console blinks HOLD. ' : 'Walt looks at the key, then at you. ') + `Still needs <b>${miss.join('</b> and <b>')}</b>.`, 6000); } }
        if (!isPlayed('rat') && !flag('grid')) { shoutT -= dt; if (shoutT <= 0) { shoutT = 32; toast(`<b>Mags</b> (up the standpipe, tinny): “Placard down here says crown zone <b>${R.keep + 1}</b> stays lit. Aviation. It’s federal.”`, 9000); } } }
      tickDot(dt);
    },
    build() {
      terrain({ size: 280, n: 140, height: hRaw, color: gCol });
      const box = GEO.box, cyl = GEO.cyl, sph = GEO.sph, Basic = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {})), REP = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping };
      const iron = [], kerb = [], paint = [], lampPole = [], lampHead = [], pools = [], roofBits = [], skylights = []; let g;
      const pool = (x, z, s, c, y) => pools.push({ x, y: (y || 0) + .07, z, s, c: c || [1, .8, .52] });

      /* ---- facades: one tile of 8 x 8 windows per style, lit ones in the emissive map so they glow whatever the light is doing ---- */
      const WARM = ['#eebc62', '#e8a84c', '#f0cc90', '#e89e54'], COOL = ['#a8c4ea', '#9cbce6', '#ecdcb8', '#86a8e4'], MIX = ['#eebc62', '#a8c4ea', '#f0cc90', '#7f9fe0', '#e8a84c'];
      const facade = (wall, pane, lits, frac, seed) => { const r = mulberry(seed), n = 8, W = 512, c = W / n, cells = []; for (let i = 0; i < n * n; i++) cells.push([r() < frac ? lits[Math.floor(r() * lits.length)] : null, r()]);
        const tx = (emi) => canvasTex(W, W, (q) => { q.fillStyle = emi ? '#000' : wall; q.fillRect(0, 0, W, W); if (!emi) { q.fillStyle = 'rgba(0,0,0,.18)'; for (let j = 0; j < n; j++) q.fillRect(0, j * c + c - 5, W, 5); q.fillStyle = 'rgba(255,255,255,.08)'; for (let j = 0; j < n; j++) q.fillRect(0, j * c, W, 3); }
          cells.forEach((k, i) => { const x = (i % n) * c + c * .22, y = Math.floor(i / n) * c + c * .2, w = c * .56, h = c * .56; if (emi) { if (!k[0]) return; q.fillStyle = k[0]; q.fillRect(x, y, w, h); q.fillStyle = 'rgba(0,0,0,.5)'; q.fillRect(x, y, w, h * k[1] * .6); q.fillRect(x + w / 2 - 1.5, y, 3, h); } else { q.fillStyle = k[0] ? '#8a7a58' : pane; q.fillRect(x, y, w, h); q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(x - 3, y + h, w + 6, 4); } }); }, REP);
        const m = new THREE.MeshLambertMaterial({ map: tx(false), emissiveMap: tx(true), emissive: 0xffffff, emissiveIntensity: 1 }); facades.push(m); return m; };
      const ST = { brick: facade('#8f564c', '#171d30', WARM, .36, 11), stone: facade('#9a9482', '#171d30', MIX, .3, 23), conc: facade('#788098', '#151b2c', COOL, .34, 37), far: facade('#3c4264', '#0e1220', MIX, .24, 51) };
      const roofM = M(0x444860), bldGeo = (w, h, d) => { const q = new THREE.BoxGeometry(w, h, d), uv = q.attributes.uv, ou = Math.floor(rnd() * 8) / 8, ov = Math.floor(rnd() * 8) / 8; for (let i = 0; i < 24; i++) { const f = i >> 2; if (f === 2 || f === 3) continue; uv.setXY(i, uv.getX(i) * (f < 2 ? d : w) / 19.2 + ou, uv.getY(i) * h / 24 + ov); } return q; };
      const slab = (x0, x1, z0, z1, y0, y1, mat, top) => { const m = new THREE.Mesh(bldGeo(x1 - x0, y1 - y0, z1 - z0), [mat, mat, top || roofM, top || roofM, mat, mat]); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
      const parapet = (x0, x1, z0, z1, h) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, c = [.5, .52, .62]; roofBits.push({ x: cx, y: h + .12, z: z0 + .14, sx: x1 - x0, sy: .26, sz: .28, c }, { x: cx, y: h + .12, z: z1 - .14, sx: x1 - x0, sy: .26, sz: .28, c }, { x: x0 + .14, y: h + .12, z: cz, sx: .28, sy: .26, sz: z1 - z0, c }, { x: x1 - .14, y: h + .12, z: cz, sx: .28, sy: .26, sz: z1 - z0, c }); };
      BLD.forEach((b) => { slab(b[0], b[1], b[2], b[3], 0, b[4], ST[b[5]]); block(b[0], b[1], b[2], b[3], b[4]); parapet(b[0], b[1], b[2], b[3], b[4]); for (let i = 0; i < 2; i++) skylights.push({ x: rr(b[0] + 3, b[1] - 3), y: b[4] + .1, z: rr(b[2] + 3, b[3] - 3), sx: rr(1.4, 2.4), sy: .2, sz: rr(1, 1.8), c: rnd() < .5 ? [1, .86, .55] : [.7, .85, 1] }); });
      /* the rest of the city: a solid wall of it past the ring road, and a skyline beyond that */
      { const ring = []; for (let x = -100; x < 100; x += 20) { ring.push([x + 1, x + 19, -110, -86]); ring.push([x + 1, x + 19, 86, 110]); } for (let z = -80; z < 80; z += 20) { ring.push([-124, -100, z + 1, z + 19]); ring.push([100, 124, z + 1, z + 19]); }
        ring.forEach((r) => { const h = 10 + Math.floor(rnd() * 6) * 4; slab(r[0], r[1], r[2], r[3], 0, h, ST.far); block(r[0], r[1], r[2], r[3], h); });
        const far = []; for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + rr(-.05, .05), d = rr(134, 168), h = rr(26, 70); far.push({ x: Math.cos(a) * d, y: h / 2, z: Math.sin(a) * d, sx: rr(14, 24), sy: h, sz: rr(14, 24), ry: rr(0, 1) }); } inst(box, [ST.far, ST.far, roofM, roofM, ST.far, ST.far], far, { cast: false, recv: false }); }

      /* ---- the Meridian: three glass steps, a lobby with no front wall, a cellar, a crown, a beam ---- */
      merM = (() => { const r = mulberry(77), W = 512, n = 8, c = W / n, cells = []; for (let i = 0; i < 64; i++) cells.push([r() < .22, r()]);
        const tx = (emi) => canvasTex(W, W, (q) => { q.fillStyle = emi ? '#1a3048' : '#3f7298'; q.fillRect(0, 0, W, W); cells.forEach((k, i) => { const x = (i % n) * c, y = Math.floor(i / n) * c; if (emi) { if (k[0]) { q.fillStyle = k[1] < .5 ? '#a8c8ec' : '#7fa8d4'; q.fillRect(x + 6, y + 8, c - 12, c - 14); } } else { q.fillStyle = k[1] < .5 ? '#3c6e96' : '#4680aa'; q.fillRect(x + 3, y + 3, c - 6, c - 6); } }); q.fillStyle = emi ? '#000' : '#1e3e5a'; for (let j = 0; j <= n; j++) { q.fillRect(0, j * c - 2, W, 4); q.fillRect(j * c - 2, 0, 4, W); } }, REP);
        return new THREE.MeshLambertMaterial({ map: tx(false), emissiveMap: tx(true), emissive: 0xffffff, emissiveIntensity: .9 }); })();
      const terrM = M(0x5a6280), T2 = TIER[1], T3 = TIER[2];
      slab(-18, -7, -66, -28, 0, 22, merM, terrM); slab(7, 18, -66, -28, 0, 22, merM, terrM); slab(-7, 7, -66, -36, 0, 22, merM, terrM); slab(-7, 7, -36, -28, 6, 22, merM, terrM); slab(T2[0], T2[1], T2[2], T2[3], 22, 36, merM, terrM); slab(T3[0], T3[1], T3[2], T3[3], 36, ROOF, merM, M(0x4c5270));
      block(-18, -7, -66, -28, 22, { bot: -1 }); block(7, 18, -66, -28, 22, { bot: -1 }); block(-7, 7, -66, -36, 22, { bot: -1 }); block(-7, 7, -36, -28, 22, { bot: 6 }); block(T2[0], T2[1], T2[2], T2[3], 36, { bot: 21 }); block(T3[0], T3[1], T3[2], T3[3], ROOF, { bot: 35 });
      bandM = Basic(0xff7ad0); for (const [x0, x1, z0, z1, h] of TIER) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; scene.add(mesh(box, bandM, cx, h - .32, z0 - .07, x1 - x0 + .3, .5, .2), mesh(box, bandM, cx, h - .32, z1 + .07, x1 - x0 + .3, .5, .2), mesh(box, bandM, x0 - .07, h - .32, cz, .2, .5, z1 - z0 + .3), mesh(box, bandM, x1 + .07, h - .32, cz, .2, .5, z1 - z0 + .3)); }
      for (const sx of [-1, 1]) for (const sz of [-58.08, -35.92]) scene.add(mesh(box, bandM, sx * 10.08, 42, sz, .24, 12, .24));
      scene.add(mesh(box, bandM, 0, 6.2, -27.9, 14.2, .3, .16));
      /* crown: nine zones of light fins in a square, wired the way the console says */
      for (let i = 0; i < 9; i++) { const zm = zoneM[i] = Basic(0xffd060), zx = [-8.6, 0, 8.6][i % 3], zz = [-56.6, -47, -37.4][Math.floor(i / 3)]; for (let j = -1; j <= 1; j++) { const a = j * 2.1; scene.add(i === 4 ? mesh(box, zm, zx + Math.sin(a) * 2.5, ROOF + 1.7, zz + Math.cos(a) * 2.5 - 1, .3, 3.4, .3) : mesh(box, zm, zx + (i % 3 === 1 ? j * .9 : 0), ROOF + 1.7, zz + (i % 3 === 1 ? 0 : j * .9), .3, 3.4, .3)); } }
      scene.add(mesh(cyl, 0x39405a, BEAMC[0], ROOF + .5, BEAMC[1], 1.7, 1, 1.7), mesh(cyl, 0x8a92a8, 0, ROOF + 5, -44.2, .14, 10, .14));
      const beacon = mesh(sph, Basic(0xff2a2a), 0, ROOF + 10.2, -44.2, .34); scene.add(beacon);
      beamHalo = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), Basic(0x9fb2ea)); beamHalo.rotation.x = -PI / 2; beamHalo.position.set(BEAMC[0], ROOF + 1.02, BEAMC[1]); scene.add(beamHalo);
      skyBeam = beam(BEAMC[0], ROOF + 1, BEAMC[1], 1.3, 6, 130, 0xcfe2ff, .5, PI, 0);
      /* netting over every terrace: solid to a pigeon, nothing at all to a spider or a rat */
      { const nt = canvasTex(64, 64, (q) => { q.clearRect(0, 0, 64, 64); q.strokeStyle = 'rgba(225,232,255,.95)'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(0, 0); q.lineTo(64, 64); q.moveTo(64, 0); q.lineTo(0, 64); q.stroke(); }, REP), nm = Basic(0xb8c2e0, { map: nt, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false });
        const plane = (w, h) => { const q = new THREE.PlaneGeometry(w, h), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / .8, uv.getY(i) * h / .8); return q; };
        const strip = (x0, x1, z0, z1, y, ox, oz) => { const b = block(x0, x1, z0, z1, y + 3.4, { bot: y, noCam: true, climb: false }); b.on = false; nets.push(b); const w = x1 - x0, d = z1 - z0, top = new THREE.Mesh(plane(w, d), nm); top.rotation.x = -PI / 2; top.position.set((x0 + x1) / 2, y + 3.4, (z0 + z1) / 2); scene.add(top);
          const side = new THREE.Mesh(plane(ox ? d : w, 3.4), nm); side.position.set(ox ? (ox > 0 ? x1 : x0) : (x0 + x1) / 2, y + 1.7, oz ? (oz > 0 ? z1 : z0) : (z0 + z1) / 2); side.rotation.y = ox ? PI / 2 : 0; scene.add(side); };
        strip(14, 18, -66, -28, 22, 1, 0); strip(-18, -14, -66, -28, 22, -1, 0); strip(-14, 14, -66, -62, 22, 0, -1); strip(-14, 14, -32, -28, 22, 0, 1);
        strip(10, 14, -62, -32, 36, 1, 0); strip(-14, -10, -62, -32, 36, -1, 0); strip(-10, 10, -62, -58, 36, 0, -1); strip(-10, 10, -36, -32, 36, 0, 1);
        netFlap = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.2), Basic(0xe8eeff, { map: nt, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false })); netFlap.rotation.order = 'YXZ'; netFlap.rotation.x = -.7; netFlap.visible = false; scene.add(netFlap); }
      for (const L of LEDGE) { scene.add(mesh(box, 0x39405a, L.x - L.out[0] * .2 + L.out[1] * 1.5, L.y + .35, L.z - L.out[1] * .2 + L.out[0] * 1.5, .9, .7, .9), mesh(cyl, 0xc8402f, L.pipe[0], L.y + .5, L.pipe[1], .2, 1, .2), mesh(cyl, 0xd8b24a, L.pipe[0], L.y + 1.05, L.pipe[1], .3, .12, .3)); }
      ledgeLamp = lamp(0, 0, 0, 0xfff0d0, 2.6, 9);
      /* the lobby */
      scene.add(mesh(box, Basic(0xb88a50), 0, 3, -35.92, 13.6, 5.6, .1), mesh(box, 0x5a4636, DESK[0], .52, DESK[1], 5, 1.04, 1.2), mesh(box, 0xd8c8a8, DESK[0], 1.07, DESK[1], 5.2, .08, 1.4), mesh(box, Basic(0xffe2a8), DESK[0], .62, DESK[1] + .62, 4.6, .12, .04), mesh(box, 0xf6f2e6, DESK[0] + .7, 1.13, DESK[1] + .1, .5, .02, .36), mesh(cyl, 0x4a7a8a, DESK[0] - 1.4, 1.3, DESK[1], .1, .42, .1));
      { const s = sign(['MERIDIAN', 'Illuminate Your Ambition'], 8, 1.9, '#2a2016', '#f6d890', 56, 'Helvetica, Arial, sans-serif'); s.position.set(0, 4.3, -35.85); scene.add(s); for (const x of [-4.5, 0, 4.5]) scene.add(mesh(cyl, Basic(0xfff0c8), x, 5.96, -31.5, .35, .05, .35)); }
      block(DESK[0] - 2.6, DESK[0] + 2.6, DESK[1] - .7, DESK[1] + .7, 1.1);
      for (const x of [-6.2, -3, 3, 6.2]) { scene.add(mesh(cyl, 0xd8b24a, x, .55, -28.4, .07, 1.1, .07), mesh(sph, 0xd8b24a, x, 1.14, -28.4, .12)); addCol(x, -28.4, .22, { top: 1.2 }); }
      for (const x of [-4.6, 4.6]) scene.add(mesh(cyl, 0x8a2a3a, x, .95, -28.4, .05, 3.2, .05, 0, 0, PI / 2));
      scene.add(mesh(box, Basic(0xf6f2e6), 3.12, .8, -28.34, .02, .26, .26), mesh(box, Basic(0x2a4a8a), 3.135, .82, -28.34, .02, .12, .2));
      { const s = sign(['PARDON OUR PROGRESS', 'Lobby frontage arriving soon'], 2.6, 1.3, '#b3ab92', '#2a1c16', 44, 'Helvetica, Arial, sans-serif'); s.position.set(-5, 1.5, -27.2); s.rotation.y = .3; scene.add(s, mesh(cyl, 0x4a4a52, -5, .45, -27.25, .04, .9, .04)); addCol(-5, -27.2, .3, { top: 2 }); }
      lamp(0, 4.6, -31.4, 0xffe2b8, 15, 22); pool(0, -30.5, 9, [1, .86, .62]);
      walt = npc('walt', K.human({ shirt: 0x3d4f7c, pants: 0x2a3148, hat: 'cap', hatCol: 0x2c3a60, skin: 0xc6936c, hair: 0xc0c0c0, glasses: 1 }), DESK[0], DESK[1] - 1.25, 0, { y: -.42, talk: () => D.walt(), reach: 4.4, noCol: true, h: 3, barks: ["Seven letters. 'Travels by night.'", "Thursday. Grand opening's Thursday.", "Quiet tonight. Apart from all of it."] });
      walt.tick = (dt, t, st) => { st.hold = held('key') ? 2 : 0; st.down = !speaking('walt') && st.look === 0; };
      ix({ id: 'desk', at: [DESK[0], 1.1, DESK[1] + 1], r: 3.6, label: 'Give Walt the door-hanger', when: () => holding('hanger'), act: () => { consume('hanger'); say(D.hanger()); }, col: 0xff9a5a });
      ix({ id: 'pledge', at: [3.6, -27.5], r: 2.4, label: 'Read the sticker', when: () => !S.clues.includes('pledge'), act: () => say(D.pledge) });
      station({ id: 'key', at: KEY, r: 1.9, skill: 'carry', label: 'Desk · Frankie', manual: true, dy: 2.4, when: () => S.st === 2 && flag('hanger') && !flag('dark') });
      /* the plaza */
      { scene.add(mesh(box, 0x1c2030, -13, 1.7, -17, 1, 3.4, .34)); const s = sign(['LUMINANCE', 'A Celebration of Arrival', 'nightly · dusk to dawn'], .86, 1.7, '#141a3a', '#ffb0e6', 78, 'Helvetica, Arial, sans-serif'); s.position.set(-13, 2.2, -16.82); scene.add(s); addCol(-13, -17, .6);
        ix({ id: 'kiosk', at: [-13, -15.4], r: 2.6, label: 'Read the screen', when: () => !S.clues.includes('schedule'), act: () => say(D.kiosk) }); pool(-13, -15.5, 6, [1, .6, .9]);
        const m = sign(['M E R I D I A N'], 9, 1, '#20242e', '#cfe6ff', 38, 'Helvetica, Arial, sans-serif'); m.position.set(0, .75, -9.3); scene.add(m, mesh(box, 0x2a2e3a, 0, .7, -9.5, 9.6, 1.4, .36)); block(-4.8, 4.8, -9.7, -9.3, 1.4); }
      /* the cellar: a pit under the tower, lit by strip lights and reachable only by pipe */
      { const py = PITY, cm = M(0x687084); scene.add(mesh(box, 0x3c4254, 0, -.36, -52, 30, .5, 22), mesh(box, cm, 0, -3, -60.7, 26, 6.6, .8), mesh(box, cm, 0, -3, -43.3, 26, 6.6, .8), mesh(box, cm, -12.7, -3, -52, .8, 6.6, 18), mesh(box, cm, 12.7, -3, -52, .8, 6.6, 18));
        for (const x of [-6, 0, 6]) scene.add(mesh(box, Basic(0xfff2d0), x, -.66, -52, .3, .08, 9)); for (const z of [-58, -46]) scene.add(mesh(cyl, 0x8a5a3a, 0, -1.3, z, .22, 24, .22, 0, 0, PI / 2), mesh(cyl, 0x4a6a8a, 0, -1.8, z + .8, .14, 24, .14, 0, 0, PI / 2));
        scene.add(mesh(cyl, 0x7a8294, 9.5, py + 1.6, -56.5, 1.3, 3.2, 1.3), mesh(sph, 0x7a8294, 9.5, py + 3.2, -56.5, 1.3, .6, 1.3), mesh(cyl, 0x7a8294, 6.4, py + 1.2, -57.4, .9, 2.4, .9)); addCol(9.5, -56.5, 1.5, { top: py + 4 }); addCol(6.4, -57.4, 1.1, { top: py + 3 });
        /* breaker, placard, repeater */
        scene.add(mesh(box, 0x8a90a0, BRK[0], py + 1.7, -60.2, 2.4, 2.6, .3), mesh(box, 0xd8402f, BRK[0], py + 1.9, -59.95, .3, 1.1, .3, .5), mesh(box, Basic(0xfff09a), BRK[0], py + 2.75, -60.02, 1.9, .28, .04), mesh(box, 0xc8ccd4, BRK[0] - 3.5, py + .55, -60.25, .7, .5, .06));
        scene.add(mesh(box, 0x2a3040, BRK[0] + 8, py + 1.7, -60.2, 1.9, 1.9, .3)); for (let i = 0; i < 9; i++) scene.add(mesh(box, zoneM[i], BRK[0] + 8 + (i % 3 - 1) * .5, py + 2.2 - Math.floor(i / 3) * .5, -60.02, .34, .34, .05));
        station({ id: 'breaker', at: [BRK[0], py, BRK[1]], r: 1.8, skill: 'pipes', label: 'Breaker · Mags', when: () => S.st === 2 && !flag('dark') });
        ix({ id: 'brk', at: [BRK[0], py, BRK[1] - 1.9], r: 1.5, label: 'The breaker', quiet: true, when: () => !flag('dark'), act: () => say(D.breaker()) });
        ix({ id: 'placard', at: [BRK[0] - 3.5, py, BRK[1] - .6], r: 2.2, label: 'Read the placard', when: () => !flag('dark'), act: () => say(D.placard()) });
        ix({ id: 'repeater', at: [BRK[0] + 8, py, BRK[1] - .6], r: 2.4, label: 'The crown repeater', col: 0xff9a5a, when: () => S.st === 2 && !flag('grid') && !isPlayed('spider'), act: () => openGrid('b2') });
        scene.add(mesh(box, Basic(0xbfe6ff, { transparent: true, opacity: .5 }), -12.24, py + 1.5, -50, .06, 1.2, 1.8), mesh(box, 0xd8b24a, -12.2, py + .6, -50, .08, .3, 1.2), mesh(sph, 0xf2d24b, -12.5, py + 1.3, -50.4, .26, .2, .26), mesh(box, Basic(0x9fffc0), -12.45, py + 1.2, -49.6, .05, .3, .18));
        ix({ id: 'capsule', at: [-10.6, py, -50], r: 2.4, label: 'Look', col: 0x9fd0ff, when: () => !S.disc.includes('capsule'), act: () => discover('capsule') });
        lamp(-3, py + 4.4, -54, 0xffe6c0, 34, 24); lamp(7, py + 4, -48, 0xbfe0ff, 16, 16); }
      /* the roof */
      scene.add(mesh(box, 0x39405a, CONSOLE[0], ROOF + .55, CONSOLE[1], .9, 1.1, .6), mesh(box, 0x2a3040, CONSOLE[0], ROOF + 1.5, CONSOLE[1] + .05, 1.2, .1, .9), mesh(box, Basic(0x9fe0ff), CONSOLE[0], ROOF + 1.05, CONSOLE[1] - .31, .7, .5, .04), mesh(box, 0x4a5068, 5, ROOF + .6, -40, 2.4, 1.2, 1.6), mesh(box, 0x4a5068, -7, ROOF + .5, -52, 1.6, 1, 2.2));
      addCol(CONSOLE[0], CONSOLE[1], .6, { bot: ROOF - 1 }); roofLamp = lamp(1.5, ROOF + 3.6, -46, 0xcfe2ff, 30, 30);
      ix({ id: 'console', at: [CONSOLE[0], ROOF, CONSOLE[1] - 1.1], r: 2.8, label: () => canUse('eyes') ? 'The crown console' : 'Call the zones to Pim', col: 0xff9a5a, when: () => S.st === 2 && !flag('grid') && (canUse('eyes') || !isPlayed('spider')), act: () => { if (seenConsole) return openGrid(); seenConsole = true; say(D.console()); } });
      station({ id: 'crown', at: [CROWN[0], ROOF, CROWN[1]], r: 1.8, skill: 'eyes', label: 'Console · Pim', when: () => S.st === 2 && flag('grid') && !flag('dark') });
      scene.add(mesh(box, 0x5a6280, 9.2, ROOF + .45, -51.5, 1.1, .9, 1.1), mesh(box, 0x8a8478, 6.4, ROOF + .08, -53, 1.6, .16, 1.2), mesh(box, 0x2a2e3a, 5.2, ROOF + .5, -53, .2, .3, .3), mesh(cyl, 0x2a2e3a, 5.2, ROOF + .25, -53, .04, .5, .04), mesh(sph, Basic(0xff4040), 5.32, ROOF + .58, -52.9, .04));
      sloane = npc('sloane', mkFalcon(), 9.2, -51.5, -PI / 2, { y: ROOF + .9, s: 1.15, talk: () => D.sloane(), reach: 4.6, noCol: true, barks: ["Beneath me. All of it. I checked.", "I'm on the lease. Clause nine: 'existing raptor.'", "Do not touch the gravel."] });
      ix({ id: 'cam', at: [6, ROOF, -51.8], r: 2.2, label: 'Look', col: 0x9fd0ff, when: () => !S.disc.includes('cam'), act: () => discover('cam') });

      /* ---- Pocket Park: the sycamore, the flock, the map, the volunteer's table ---- */
      { const [tx, tz] = TREE, bark = () => { const q = rnd(), k = rr(.9, 1.08); return q < .3 ? [.86 * k, .84 * k, .74 * k] : q < .55 ? [.6 * k, .62 * k, .46 * k] : [.47 * k, .4 * k, .33 * k]; }, parts = [tinted(new THREE.CylinderGeometry(.8, 1.3, 8.2, 9, 4, true), mx(0, 4.1, 0, 1), bark)], UP = new THREE.Vector3(0, 1, 0);
        const limb = (a, b, r0, r1) => { const A = new THREE.Vector3(a[0], a[1], a[2]), Bv = new THREE.Vector3(b[0], b[1], b[2]), d = Bv.clone().sub(A), len = d.length(); parts.push(tinted(new THREE.CylinderGeometry(r1, r0, len, 6, 1, true), new THREE.Matrix4().compose(A.clone().add(Bv).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new THREE.Vector3(1, 1, 1)), bark)); };
        limb([0, 2.15, .7], [.1, 2.2, 4.6], .22, .13); limb([-.6, 3.3, .4], [-3.6, 3.75, 2.4], .2, .11); limb([.5, 4.4, -.4], [3.2, 5, -2.2], .2, .1);
        const tips = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .4, r = rr(4, 6.4), y = rr(11, 14.5); limb([Math.cos(a) * .5, 7.2, Math.sin(a) * .5], [Math.cos(a) * r, y, Math.sin(a) * r], .42, .14); tips.push([Math.cos(a) * r, y, Math.sin(a) * r]); limb([Math.cos(a) * r * .55, 7.2 + (y - 7.2) * .55, Math.sin(a) * r * .55], [Math.cos(a + .7) * r * .9, y - 1.6, Math.sin(a + .7) * r * .9], .16, .07); }
        tips.forEach((p, i) => { parts.push(tinted(poly(i * 3 + 200), mx(p[0], p[1] + 1, p[2], rr(2.3, 3.1), rr(1.3, 1.8), rr(2.3, 3.1), 0, i), leaf3([0xd9a441, 0xc98a3a, 0xb8a04a, 0xe0b85a][i % 4], .16))); }); parts.push(tinted(poly(260), mx(0, 15.2, 0, 3.2, 1.9, 3.2), leaf3(0xd9a441, .16)));
        const m = new THREE.Mesh(buildGeo(parts), VMAT); m.castShadow = m.receiveShadow = true; m.position.set(tx, 0, tz); scene.add(m);
        block(tx - 1, tx + 1, tz - 1, tz + 1, 8); addPlat({ x: tx, z: tz, r: 2.3, y: 8 }); scene.add(mesh(box, 0x9a7a54, tx, 7.92, tz, 4, .16, 4, 0, .3));
        ruth = npc('ruth', mkWarbler({ s: 1.25, coat: 0x8f9a72, light: 0xe8e4c6, dark: 0x5c6650, crown: 0xffb020 }), RUTH[0], RUTH[1], 0, { y: RUTH[2], talk: () => D.ruth(), reach: 5.4, noCol: true, h: 1, barks: ["Forty.", "…thirty-nine, forty. Forty.", "First light. With her or without her.", () => flag('home') ? "Forty-one." : "One note. Over and over. Where?"] });
        ix({ id: 'empty', at: [RUTH[0], RUTH[2], RUTH[1]], r: 5, label: 'The branch', quiet: true, when: () => flag('done'), act: () => say(D.empty) });
        /* the flock: a few close enough to see sleeping, the rest as lumps along the high boughs */
        const cols = [[0xb4bd5c, 0xf6ee9c], [0x8f9a72, 0xe8e4c6], [0xc9a24a, 0xf2e2a8], [0x7f8fa0, 0xe6ecf0], [0xa6ac58, 0xf0e890]];
        [[.1, 2.33, 3.6, .5], [.1, 2.34, 4.25, -.4], [-1.9, 3.72, 1.45, 2.4], [-2.6, 3.84, 1.9, 2.2], [-3.3, 3.95, 2.3, 2.6], [2, 4.9, -1.5, 1]].forEach((p, i) => { const c = mkWarbler({ s: 1.05, coat: cols[i % 5][0], light: cols[i % 5][1] }); c.g.position.set(tx + p[0], p[1], tz + p[2]); c.g.rotation.y = p[3]; scene.add(c.g); sleepers.push(c); });
        const perch = []; tips.forEach((p, i) => { for (let j = 0; j < 5; j++) { const f = .45 + j * .11; perch.push({ x: tx + p[0] * f, y: 7.2 + (p[1] - 7.2) * f + .28, z: tz + p[2] * f, sx: .2, sy: .19, sz: .24, ry: rnd() * 6, c: hex(cols[(i + j) % 5][0]) }); } });
        flockIM = inst(GEO.ball, new THREE.MeshLambertMaterial({ color: 0xffffff }), perch, { cast: false });
        /* at the end they all go at once */
        liftIM = new THREE.InstancedMesh(GEO.ball, new THREE.MeshLambertMaterial({ color: 0xffffff }), 41); liftIM.frustumCulled = false; liftIM.visible = false; scene.add(liftIM); const dm = new THREE.Object3D(), tint = new THREE.Color();
        const seeds = sleepers.map((c, i) => ({ x: c.g.position.x, y: c.g.position.y + .3, z: c.g.position.z, c: hex(cols[i % 5][0]) })).concat([{ x: RUTH[0], y: RUTH[2] + .3, z: RUTH[1], c: hex(0x8f9a72) }, { x: RUTH[0], y: RUTH[2] + .3, z: RUTH[1] - .8, c: hex(0xb4bd5c) }], perch).slice(0, 41).map((p, i) => { liftIM.setColorAt(i, tint.setRGB(p.c[0], p.c[1], p.c[2])); return [p.x, p.y, p.z, rnd() * 6, i < 8 ? i * .16 : .6 + i * .07]; });
        WORLD.anim.push((dt, t) => { for (const c of sleepers) if (c.g.visible) c.anim(dt, t, { sleep: true }); if (!lift || lift > 60) { liftIM.visible = false; return; } if (lift < .01) { syncWorld(); sfx.flap(); } lift += dt; liftIM.visible = true; if (ruth) ruth.g.visible = false; if (dot) dot.g.visible = false;
          seeds.forEach((s, i) => { const u = lift - s[4]; if (u <= 0) { dm.position.set(s[0], s[1], s[2]); dm.rotation.set(0, s[3], 0); dm.scale.set(.2, .19, .24); }
            else { const circ = Math.min(1, u / 4), a = s[3] + u * 1.5, r = 5 * circ * Math.max(0, 1 - u / 9), fl = Math.sin(t * 26 + i * 1.7), far = Math.max(0, u - 4.5); dm.position.set(lerp(s[0], tx, circ) + Math.cos(a) * r + (i % 7 - 3) * .6 * Math.min(1, u / 6), s[1] + u * 1.6 + Math.min(u, 4) * .9, lerp(s[2], tz, circ) + Math.sin(a) * r + far * far * 1.3); dm.rotation.set(0, far > 0 ? 0 : -a, fl * .45); dm.scale.set(.42, .07 + Math.abs(fl) * .06, .2).multiplyScalar(Math.max(.01, 1 - Math.max(0, u - 16) / 6)); }
            dm.updateMatrix(); liftIM.setMatrixAt(i, dm.matrix); }); liftIM.instanceMatrix.needsUpdate = true; });
        /* leaves, benches, lamps, a string of bulbs */
        inst((() => { const q = new THREE.CircleGeometry(.2, 5); q.rotateX(-PI / 2); return q; })(), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), scatter(170, 15, (x, z) => inR(x, z, [-12, 12, 8, 42]) && d2(x, z, tx, tz) > 1.5 ? { x, y: .04, z, s: rr(.7, 1.3), ry: rnd() * 6, c: hex([0xd9a441, 0xc98a3a, 0xe0b85a, 0xa86a2a][Math.floor(rnd() * 4)]) } : 0, tx, tz), { cast: false });
        for (const [bx, bz, ry] of [[-7.5, 26, PI / 2], [7.5, 21, -PI / 2]]) { g = group(mesh(box, 0x8a6a48, 0, .5, 0, 2.2, .1, .6), mesh(box, 0x8a6a48, 0, .95, -.28, 2.2, .5, .08), mesh(box, 0x2a2e3a, -.9, .25, 0, .1, .5, .5), mesh(box, 0x2a2e3a, .9, .25, 0, .1, .5, .5)); g.rotation.y = ry; g.position.set(bx, 0, bz); scene.add(g); block(bx - .4, bx + .4, bz - 1.1, bz + 1.1, .55); }
        const bulbs = []; for (const [lx, lz] of [[-9, 20], [9, 29]]) { scene.add(mesh(cyl, 0x2a2e3a, lx, 2.3, lz, .09, 4.6, .09), mesh(sph, Basic(0xffe2a8), lx, 4.75, lz, .34)); addCol(lx, lz, .22, { top: 5 }); lamp(lx, 4.4, lz, 0xffd9a0, 24, 30); pool(lx, lz, 13, [1, .82, .55]);
          for (let i = 1; i < 12; i++) { const f = i / 12; bulbs.push({ x: lerp(lx, tx, f), y: lerp(4.5, 7.4, f) - Math.sin(f * PI) * 1.1, z: lerp(lz, tz, f), s: .1, c: hex([0xffd27a, 0xff9a8a, 0x9fe0ff, 0xfff2c8][i % 4]) }); } }
        inst(sph, Basic(0xffffff), bulbs, { cast: false, recv: false });
        /* the map */
        scene.add(mesh(cyl, 0x4a3a2e, BOARD[0] - 1.25, 1.1, BOARD[1], .08, 2.2, .08), mesh(cyl, 0x4a3a2e, BOARD[0] + 1.25, 1.1, BOARD[1], .08, 2.2, .08), mesh(box, 0x4a3a2e, BOARD[0], 1.6, BOARD[1] - .04, 2.8, 2.3, .08));
        { const s = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), Basic(0xffffff, { map: canvasTex(256, 256, (q) => drawMap(q, 256)) })); s.position.set(BOARD[0], 1.6, BOARD[1] + .01); scene.add(s); addCol(BOARD[0], BOARD[1], 1.2, { top: 3 }); pool(BOARD[0], BOARD[1] + 1.5, 6, [.8, .9, 1]); }
        ix({ id: 'map', at: [BOARD[0], BOARD[1] + 1.7], r: 2.8, label: 'The district map', col: 0xfff09a, act: () => openMap() });
        /* the volunteer's table */
        scene.add(mesh(box, 0xd8d2c0, TABLE[0], .9, TABLE[1], 2.4, .08, 1.1), mesh(box, 0x8a8478, TABLE[0], .44, TABLE[1], 2.2, .06, .9), mesh(cyl, 0x4a7a5a, TABLE[0] + .9, 1.16, TABLE[1] - .2, .1, .44, .1), mesh(box, 0xc9a070, TABLE[0] + .2, 1.06, TABLE[1] - .15, .6, .24, .4), mesh(box, 0xf6f2e6, TABLE[0] + .25, .96, TABLE[1] + .32, .34, .03, .44, 0, .2), mesh(box, 0xf6efd8, TABLE[0] - .7, 1.0, TABLE[1], .5, .12, .8));
        for (const sx of [-1.1, 1.1]) for (const sz of [-.45, .45]) scene.add(mesh(cyl, 0x8a8478, TABLE[0] + sx, .45, TABLE[1] + sz, .04, .9, .04)); block(TABLE[0] - 1.2, TABLE[0] + 1.2, TABLE[1] - .55, TABLE[1] + .55, .94);
        { const s = sign(['LIGHTS OUT', 'for migration · dawn patrol'], 2.3, .8, '#23386a', '#fff2c8', 78, 'Helvetica, Arial, sans-serif'); s.position.set(TABLE[0], .45, TABLE[1] + .56); scene.add(s); }
        ix({ id: 'tally', at: [TABLE[0] + .6, TABLE[1] + 1.5], r: 2.4, label: 'Look', col: 0x9fd0ff, when: () => !S.disc.includes('tally'), act: () => discover('tally') });
        const hm = group(mesh(box, Basic(0xf6efd8), 0, 0, 0, .46, .78, .04), mesh(box, Basic(0x23386a), 0, .12, .026, .4, .34, .02), mesh(sph, Basic(0xffe9a0), .07, .17, .04, .07), mesh(cyl, Basic(0x1a1a22), 0, -.22, .026, .09, .02, .09, PI / 2));
        carriable({ id: 'hanger', at: [TABLE[0] - .7, .94, TABLE[1]], mesh: hm, label: 'a door-hanger', skill: 'carry', no: { rat: "A door-hanger. To you it is the size of a door. Frankie carries things.", spider: "Card stock, 300 gsm, four times your weight. Frankie carries things." }, when: () => S.st >= 2 && !flag('hanger'), rest: .5, lift: .3, spin: 1.2 });
        ix({ id: 'hangerAsk', at: [TABLE[0] - .7, TABLE[1] + 1.7], r: 2.4, label: 'Ask Frankie to fly one to Walt', col: 0xff9a5a, when: () => S.st === 2 && !flag('hanger') && !isPlayed('pigeon'), act: () => say([N("You explain it to Frankie in small words. Frankie explains it back in more words, takes a door-hanger off the stack, and is over Main Street before he has finished the sentence."), { do: () => consume('hanger') }].concat(D.hanger())) }); }

      /* ---- Dot, the feather, the ledge ---- */
      dot = npc('dot', mkWarbler({ s: 1.12, dot: 0x4a4630 }), LEDGE[0].x, LEDGE[0].z, 0, { y: LEDGE[0].y, talk: () => D.dot(), reach: 6.5, label: 'Dot', noCol: true, h: 1, when: () => S.lead !== 1 || flag('home') || !isPlayed('pigeon') }); dot.g.visible = false;
      dot.tick = (dt, t, st) => { st.fly = dotFly; st.speed = dotV; st.daze = !flag('dark'); };
      netIx = ix({ id: 'net', at: [0, 22, 0], r: 4.2, label: () => canUse('gnaw') ? 'Gnaw the zip-ties' : 'The netting', when: () => S.st === 3 && !flag('net'), act: () => gnawNet() });
      feaIx = ix({ id: 'feather', at: [0, 0], r: 3.4, label: 'A feather', col: 0xe8ff9a, when: () => flag('fix1') && !flag('feather'), act: () => say(D.feather()) });
      { const fm = mesh(sph, Basic(0xd8f080), 0, .25, 0, .08, .02, .3, 0, .6, .2); scene.add(fm); WORLD.anim.push((dt, t) => { fm.visible = flag('fix1') && !flag('feather'); if (fm.visible) { fm.position.set(feaIx.p[0], .3 + Math.sin(t * 2) * .05, feaIx.p[2]); fm.rotation.y = t * .6; } }); }

      /* ---- silk: anchors, lines, and the web on the glass ---- */
      { const silk = Basic(0xb9c6de), wt = canvasTex(128, 128, (q) => { q.clearRect(0, 0, 128, 128); q.strokeStyle = 'rgba(240,248,255,.95)'; q.lineWidth = 3; q.beginPath(); q.moveTo(0, 0); q.lineTo(128, 128); q.moveTo(128, 0); q.lineTo(0, 128); q.moveTo(64, 0); q.lineTo(0, 64); q.lineTo(64, 128); q.lineTo(128, 64); q.closePath(); q.stroke(); }, REP);
        LINE.forEach((l, i) => { const a = l.a, b = l.b; for (const p of [a, b]) scene.add(mesh(new THREE.TorusGeometry(.17, .045, 6, 12), 0xd0d6e6, p[0], p[1] + .2, p[2]));
          if (l.glass) { wt.repeat.set(10, 2); const wm = Basic(0xffffff, { map: wt, transparent: true, opacity: .92, side: THREE.DoubleSide, depthWrite: false }), w1 = new THREE.Mesh(new THREE.PlaneGeometry(24, 4), wm), w2 = w1.clone(), wt2 = wt.clone(), w3 = new THREE.Mesh(new THREE.PlaneGeometry(6, 24), Basic(0xffffff, { map: wt2, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false })); wt2.repeat.set(2.5, 10); wt2.needsUpdate = true; w1.rotation.y = PI / 2; w1.position.set(SKY[0] - .06, 11, 0); w2.rotation.y = PI / 2; w2.position.set(SKY[1] + .06, 11, 0); w3.rotation.x = -PI / 2; w3.position.set(49, SKY[5] + .05, 0); lineM[i] = group(w1, w2, w3); }
          else { const len = Math.abs(b[0] - a[0]), mx_ = (a[0] + b[0]) / 2; lineM[i] = group(mesh(cyl, silk, mx_, a[1] + .03, a[2], .028, len, .028, 0, 0, PI / 2)); for (let x = Math.min(a[0], b[0]) + .8; x < Math.max(a[0], b[0]); x += 1.6) lineM[i].add(mesh(sph, silk, x, a[1] + .03, a[2], .055)); addPlat({ x0: Math.min(a[0], b[0]) - .25, x1: Math.max(a[0], b[0]) + .25, z0: a[2] - .8, z1: a[2] + .8, y: a[1], step: .6, get on() { return !!S && flag('ln' + i); } }); }
          lineM[i].visible = false; scene.add(lineM[i]);
          for (const [e, p] of [['a', a], ['b', b]]) ix({ id: 'an' + i + e, at: [p[0], p[1], p[2]], r: 2.8, col: 0xe8f0ff, label: () => !flag('ln' + i) ? (canUse('silk') ? (l.glass ? 'Web the glass' : 'String a line') : 'A silk anchor') : canUse('silk') ? 'Pluck the line' : 'Ask Pim to pluck the line', when: () => flag('met') && (!flag('ln' + i) || searching()),
            act: () => flag('ln' + i) ? takeBearing('s', i) : needs('silk', () => { if (l.glass) return say(D.web()); setFlag('ln' + i); sfx.yank(); say(D.strung(i)); }, { call: "A silk anchor, rated for exactly one spider.", npc: [N("You point at the anchor. Pim is already looking at it with her head on one side, the way a jeweller looks at a ring somebody else made.")] }) }); });
        /* the bridge itself */
        block(SKY[0], SKY[1], SKY[2], SKY[3], SKY[5], { bot: SKY[4] }); scene.add(mesh(box, new THREE.MeshLambertMaterial({ color: 0xa8d4ff, transparent: true, opacity: .14, emissive: 0x5a8fc0, emissiveIntensity: .3, depthWrite: false }), 49, 11, 0, 6, 3.4, 24), mesh(box, 0x4a5068, 49, SKY[4] + .15, 0, 6.1, .3, 24), mesh(box, 0x4a5068, 49, SKY[5] - .15, 0, 6.1, .3, 24));
        for (const z of [-11.8, -6, 0, 6, 11.8]) for (const x of [SKY[0], SKY[1]]) scene.add(mesh(box, 0x4a5068, x, 11, z, .14, 4, .14));
        ix({ id: 'glass', at: [GLASS[0], 7], r: 3.6, label: 'The glass bridge', when: () => flag('met') && !flag('ln4'), act: () => canUse('silk') ? say(D.glassLook.concat([L('spider', "The anchors are on its roof. I shall have to go up the Atrium. I was going to anyway.")])) : needs('silk', () => say(D.web()), { call: "Sixty feet of glass, and nothing on it to tell a bird it's there. Pim could draw on that.", npc: [N("You look at the bridge. You look at Pim. Pim is already looking at the bridge, with the expression of a plasterer shown a crack.")] }) }); }

      /* ---- perches (Frankie's posts), fire escapes, pipe mouths ---- */
      { const P = POSTS.p, tank = (p, base) => { scene.add(mesh(cyl, 0x7a5a42, p.x, (p.y + base + 1.4) / 2, p.z, 1.45, p.y - base - 1.4, 1.45), mesh(cyl, 0x5a4636, p.x, p.y - .06, p.z, 1.55, .12, 1.55)); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) scene.add(mesh(box, 0x3a3e4c, p.x + sx, base + .7, p.z + sz, .16, 1.4, .16)); };
        tank(P[0], 8); tank(P[4], 14);
        scene.add(mesh(box, 0x20242e, P[1].x, 24.5, P[1].z, 2.6, 5, 2.6)); for (const ry of [0, PI / 2]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 4.6), Basic(0xffffff, { map: canvasTex(128, 400, (q) => { q.fillStyle = '#16121c'; q.fillRect(0, 0, 128, 400); q.fillStyle = '#ff5a9a'; q.font = '700 84px Helvetica, Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; [...'LARK'].forEach((ch, i) => q.fillText(ch, 64, 56 + i * 96)); }) })); s.position.set(P[1].x + (ry ? 1.32 : 0), 24.5, P[1].z + (ry ? 0 : 1.32)); s.rotation.y = ry; scene.add(s); } pool(P[1].x, P[1].z + 3, 9, [1, .4, .65], 22);
        scene.add(mesh(box, 0x7a4a40, P[2].x, 16, P[2].z, 2.6, 4, 2.6), mesh(box, 0x4a3a36, P[2].x, 17.95, P[2].z, 3, .2, 3));
        scene.add(mesh(box, 0x4a5068, P[3].x, 20.5, P[3].z, 2.8, 5, 2.8), mesh(cyl, 0x9aa2b8, P[3].x, 27, P[3].z, .08, 8, .08), mesh(sph, Basic(0xff3030), P[3].x, 31.1, P[3].z, .2));
        const base = [8, 22, 14, 18, 14]; P.forEach((p, i) => { block(p.x - 1.5, p.x + 1.5, p.z - 1.5, p.z + 1.5, p.y, { bot: base[i] });
          ix({ id: 'pp' + i, at: [p.x, base[i], p.z + 2.2], r: 4.8, col: 0xffd9a0, label: () => canUse('ears') ? 'Listen for Dot' : 'Ask Frankie to listen from here', when: () => searching(), act: () => takeBearing('p', i) }); }); }
      { const fe = (x0, x1, z0, z1, top) => { const n = Math.ceil(top / 2.85), s = top / n, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, alongZ = z1 - z0 >= x1 - x0, run = (alongZ ? z1 - z0 : x1 - x0) - .8, ang = Math.atan2(s, run), len = Math.hypot(s, run);
          for (let i = 1; i <= n; i++) { addPlat({ x0, x1, z0, z1, y: i * s, step: .65 }); iron.push({ x: cx, y: i * s - .07, z: cz, sx: x1 - x0, sy: .12, sz: z1 - z0 }); const dir = i % 2 ? 1 : -1; iron.push(alongZ ? { x: cx, y: i * s - s / 2, z: cz, sx: .7, sy: .08, sz: len, rx: -dir * ang } : { x: cx, y: i * s - s / 2, z: cz, sx: len, sy: .08, sz: .7, rz: dir * ang }); }
          for (const px of [x0 + .08, x1 - .08]) for (const pz of [z0 + .08, z1 - .08]) iron.push({ x: px, y: (top + 1.1) / 2, z: pz, sx: .1, sy: top + 1.1, sz: .1 }); };
        fe(-56, -53, -34, -30, 22); fe(-66, -63, 16, 20, 14); fe(46, 50, 37, 40, 14); }
      { const mh = [], ring = [], steam = [];
        MOUTH.forEach((m) => { const dyn = m.id === 'riser', p = dyn ? [0, 22, 0] : [m.x, m.y === undefined ? 0 : m.y, m.z]; if (!dyn) { mh.push({ x: p[0], y: p[1] + .04, z: p[2], sx: .95, sy: .06, sz: .95 }); ring.push({ x: p[0], y: p[1] + .03, z: p[2], sx: 1.2, sy: .05, sz: 1.2 }); }
          const o = ix({ id: 'pm_' + m.id, at: m.y === undefined && !dyn ? [p[0], p[2]] : p, r: 2.6, col: 0x8fd0ff, label: () => canUse('pipes') ? 'Pipes' : searching() && m.post !== undefined ? 'Ask Mags to feel the pipe' : 'A pipe mouth', when: () => dyn ? flag('fix2') && canUse('pipes') : canUse('pipes') || (searching() && m.post !== undefined),
            act: () => { if (canUse('pipes')) return openPipes(m); if (searching() && m.post !== undefined) return takeBearing('r', m.post); } }); if (dyn) riserIx = o; });
        inst(cyl, M(0x23262f), mh, { cast: false }); inst(cyl, M(0x6a7088), ring, { cast: false });
        for (const id of ['main', 'se', 'lark']) { const m = MOUTH.find(q => q.id === id); steam.push([m.x, m.z]); } let st = 0;
        WORLD.anim.push((dt) => { st += dt; if (st < .42) return; st = 0; for (const s of steam) if (d2(s[0], s[1], player.x, player.z) < 70) puff(s[0] + rr(-.3, .3), .2, s[1] + rr(-.3, .3), rr(-.25, .25), rr(.9, 1.5), rr(-.25, .25), 2.2, 0xb8c0d8, rr(.7, 1.3)); }); }

      /* ---- the billboard, its cable, and the things people left lying about ---- */
      { const ad = canvasTex(512, 256, (q) => { const gr = q.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#d8ffe8'); gr.addColorStop(.6, '#8fe0b0'); gr.addColorStop(1, '#2f7a52'); q.fillStyle = gr; q.fillRect(0, 0, 512, 256); q.fillStyle = '#1f5a3c'; for (let i = 0; i < 16; i++) { const x = i * 34 + (i % 3) * 6, h = 60 + (i * 37) % 50; q.beginPath(); q.moveTo(x, 256); q.lineTo(x + 20, 256 - h); q.lineTo(x + 40, 256); q.fill(); }
          q.fillStyle = '#0f3a28'; q.textAlign = 'center'; q.font = '700 44px Helvetica, Arial, sans-serif'; q.fillText('VERDANT SYSTEMS', 256, 70); q.font = 'italic 600 34px Georgia, serif'; q.fillText('The Cloud Has A Home.', 256, 122); q.font = '600 17px Helvetica, Arial, sans-serif'; q.fillStyle = '#f2fff6'; q.fillText('NOW LEASING · ROUTE 9', 256, 238); });
        billM = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), Basic(0xffffff, { map: ad })); billM.rotation.y = PI / 2; billM.position.set(BILL[0] + .16, BILL[2], BILL[1]); scene.add(billM, mesh(box, 0x20242e, BILL[0], BILL[2], BILL[1], .3, 7.3, 14.3)); for (const z of [-5, 0, 5]) scene.add(mesh(box, 0x3a3e4c, BILL[0] - .3, 15.3, BILL[1] + z, .2, 2.6, .2));
        billHalo = new THREE.Mesh(new THREE.PlaneGeometry(17, 9.6), glow(0x7fffb8, .05)); billHalo.rotation.y = PI / 2; billHalo.position.set(BILL[0] + .4, BILL[2], BILL[1]); scene.add(billHalo); billLamp = lamp(BILL[0] + 8, 16, BILL[1], 0x9fffc8, 34, 46);
        scene.add(mesh(box, 0x8a90a0, CABLE[0], 14.5, CABLE[1], .8, 1, .5), mesh(sph, Basic(0xff4040), CABLE[0] + .2, 14.8, CABLE[1] - .27, .05), mesh(cyl, 0x2a2e3a, (CABLE[0] + BILL[0]) / 2, 14.12, CABLE[1], .09, BILL[0] - CABLE[0], .09, 0, 0, PI / 2)); addCol(CABLE[0], CABLE[1], .6, { bot: 13 });
        ix({ id: 'cable', at: [CABLE[0], 14, CABLE[1] - 1.2], r: 2.8, col: 0xff9a5a, label: () => canUse('gnaw') ? 'Gnaw the cable' : 'The junction box', when: () => flag('met') && !flag('cable'), act: () => needs('gnaw', () => say(D.cable()), { call: "A conduit, warm and humming. That's teeth work, and you haven't the teeth.", npc: [N("You whistle down into the alley. A minute later Mags comes over the parapet looking like she walked up the inside of the wall, which she did.")] }) });
        ix({ id: 'ad', at: [-37.8, 24], r: 3, label: 'Look up', col: 0x9fd0ff, when: () => !S.disc.includes('ad'), act: () => discover('ad') });
        /* newspaper box, food cart, the loft */
        scene.add(mesh(box, 0x2a5a9a, 10.6, .6, 9.2, .7, 1.2, .6), mesh(box, Basic(0xf2ecd8), 10.6, .8, 8.89, .5, .5, .02), mesh(box, 0x1a1e2a, 10.6, 1.25, 9.2, .76, .1, .66)); addCol(10.6, 9.2, .5, { top: 1.3 }); ix({ id: 'news', at: [10.6, 8], r: 2.4, label: 'Look', col: 0x9fd0ff, when: () => !S.disc.includes('news'), act: () => discover('news') });
        g = group(mesh(box, 0xc8ccd4, 0, 1, 0, 2.2, 1.2, 1.2), mesh(box, 0xd8402f, 0, 1.65, 0, 2.3, .1, 1.3), mesh(GEO.cone, 0xf2d24b, 0, 2.9, 0, 1.7, .7, 1.7), mesh(cyl, 0x8a8478, 0, 2.2, 0, .04, 1.4, .04), mesh(cyl, 0x1e1e1e, -.8, .35, .62, .35, .12, .35, PI / 2), mesh(cyl, 0x1e1e1e, .8, .35, .62, .35, .12, .35, PI / 2), mesh(cyl, 0xf6f2e6, .5, .05, 0, .14, .03, .14)); { const s = sign(["NICO'S NIGHT LUNCH", 'hot dog · pretzel · hot dog (large)'], 2, .6, '#b9ad8c', '#7a1f16', 42, 'Helvetica, Arial, sans-serif'); s.position.set(0, 1, -.62); s.rotation.y = PI; g.add(s); } g.position.set(-17, 0, 9.9); scene.add(g); addCol(-17, 9.9, 1.2, { top: 2 });
        ix({ id: 'cart', at: [-17, 8.2], r: 2.6, label: 'Look', col: 0x9fd0ff, when: () => !S.disc.includes('cart'), act: () => discover('cart') });
        scene.add(mesh(box, 0x6a7a5a, -8.8, 15.1, 56, 1.4, 2.2, 2.2), mesh(box, 0x8a5a4a, -7.4, 15.1, 56, 1.4, 2.2, 2.2), mesh(box, 0x4a6a8a, -8.1, 16.3, 56, 3.2, .16, 2.6, 0, 0, .06), mesh(box, 0x1a1e2a, -8.1, 15.3, 54.88, 1.6, 1, .04)); block(-9.5, -6.7, 54.9, 57.1, 16.2, { bot: 14 });
        [[-8.6, 16.36, 55.6, .4, 0x93a0ba], [-7.6, 16.42, 56.3, 2.2, 0xb8a090], [-8.1, 15.0, 54.9, 3.1, 0x6a6e80]].forEach((p, i) => { const c = mkPigeon({ coat: p[4], s: .9 }); c.g.position.set(p[0], p[1], p[2]); c.g.rotation.y = p[3]; scene.add(c.g); WORLD.anim.push((dt, t) => c.anim(dt, t + i * 3, { sleep: true })); });
        ix({ id: 'loft', at: [-8.1, 14, 53.4], r: 2.8, label: 'Look', col: 0x9fd0ff, when: () => !S.disc.includes('loft'), act: () => discover('loft') }); }

      /* ---- the five places Dot might have sheltered: a bus shelter, a kitchen vent, a diner window, a loading dock, a dryer vent ---- */
      { const s0 = SPOT[0]; scene.add(mesh(box, 0x3a3e4c, s0.x, 2.5, s0.z + 1.2, 5, .12, 1.8), mesh(box, Basic(0xbfe0ff, { transparent: true, opacity: .25 }), s0.x, 1.3, s0.z + 2, 5, 2.4, .06), mesh(box, Basic(0xfff2d8), s0.x - 2.5, 1.4, s0.z + 1.2, .1, 2, 1.5), mesh(box, 0x8a6a48, s0.x + .4, .5, s0.z + 1.5, 3, .1, .5)); for (const x of [-2.5, 2.5]) scene.add(mesh(cyl, 0x3a3e4c, s0.x + x, 1.25, s0.z + .4, .06, 2.5, .06)); pool(s0.x - 1, s0.z, 9, [1, .95, .85]);
        const s1 = SPOT[1]; scene.add(mesh(box, 0x8a90a0, s1.x, 2.2, s1.z + 2.86, 1.4, 1, .3), mesh(box, Basic(0xffd9a0), s1.x, 2.2, s1.z + 2.7, 1, .6, .04)); pool(s1.x, s1.z + 1, 7, [1, .8, .55]);
        for (const [x, z, c] of [[-66, -47.6, 0x3f6a4a], [-62.4, -47.8, 0x3f6a4a], [70, 37.6, 0x4a5a8a], [-52, 38.4, 0x3f6a4a]]) { scene.add(mesh(box, c, x, .75, z, 2.6, 1.5, 1.5), mesh(box, 0x23262f, x, 1.54, z, 2.7, .1, 1.6)); block(x - 1.3, x + 1.3, z - .75, z + .75, 1.6); }
        const s2 = SPOT[2]; scene.add(mesh(box, Basic(0xff9ac0), s2.x, 1.7, 11.94, 9, 2, .06), mesh(box, 0xd8d2c0, s2.x, .6, 11.6, 9.4, .16, .7)); { const s = sign(['DINER', 'open late'], 5, 1.5, '#1a1420', '#ff6aa8', 70, 'Helvetica, Arial, sans-serif'); s.position.set(s2.x, 4.4, 11.9); s.rotation.y = PI; scene.add(s); } pool(s2.x, 9, 14, [1, .5, .72]);
        const s3 = SPOT[3]; scene.add(mesh(box, 0x8a8a90, s3.x, .55, -35.2, 10, 1.1, 1.6), mesh(box, 0x5a6070, s3.x, 2.6, -35.94, 6, 3, .08), mesh(sph, Basic(0xffe6a0), s3.x, 4.4, -35.7, .2), mesh(box, 0xb8946a, s3.x, .12, s3.z, 1.6, .24, 1.6)); block(s3.x - 5, s3.x + 5, -36, -34.4, 1.1); pool(s3.x, -33.4, 9, [1, .88, .6]);
        const s4 = SPOT[4]; scene.add(mesh(box, 0x8a90a0, s4.x, 1.3, 41.86, 1, .8, .3), mesh(cyl, 0x4a4e5c, s4.x, 1.3, 41.6, .3, .3, .3, PI / 2)); pool(s4.x, s4.z + .6, 6, [1, .85, .7]);
        { const s = sign(['WASH-O-MAT', '24 hrs · last wash 11 pm'], 7, 1.6, '#101a2a', '#7fe0ff', 58, 'Helvetica, Arial, sans-serif'); s.position.set(-39.9, 4.4, 54); s.rotation.y = PI / 2; scene.add(s, mesh(box, Basic(0xbfe8ff), -39.94, 1.7, 54, .06, 2.2, 9)); pool(-37, 54, 12, [.55, .85, 1]); }
        { const s = sign(['DELI · GROCERY'], 6, 1, '#2a1c12', '#ffd27a', 56, 'Helvetica, Arial, sans-serif'); s.position.set(17, 3.5, 11.9); s.rotation.y = PI; scene.add(s, mesh(box, Basic(0xffe2a8), 17, 1.5, 11.94, 6, 1.8, .06), mesh(box, 0x8a2a3a, 17, 2.9, 11.2, 7, .12, 1.6, .25)); pool(17, 9.5, 11, [1, .82, .55]); }
        { const s = sign(['HOTEL LARK'], 6, 1, '#16121c', '#ff7ab0', 58, 'Helvetica, Arial, sans-serif'); s.position.set(-68, 4.2, -11.9); scene.add(s, mesh(box, Basic(0xffd9a0), -68, 1.6, -11.94, 4, 2.4, .06), mesh(box, 0x6a2a3a, -68, 3.3, -11, 6, .14, 2)); pool(-68, -9.5, 11, [1, .7, .7]); }
        let vt = 0; WORLD.anim.push((dt) => { vt += dt; if (vt < .5) return; vt = 0; puff(s1.x + rr(-.3, .3), 2.3, s1.z + 2.5, rr(-.2, .2), rr(.5, .9), -rr(.3, .6), 1.8, 0xd8c8b8, rr(.5, .9)); puff(s4.x + rr(-.2, .2), 1.4, 41.4, rr(-.2, .2), rr(.4, .8), -rr(.4, .7), 1.6, 0xe8e0d8, rr(.4, .8)); }); }

      /* ---- streets: kerbs, paint, lamps, pools of light, a few trees, a few slow cars ---- */
      for (const bx of [[-84, -36], [-24, 24], [36, 84]]) for (const bz of [[-70, -8], [8, 70]]) { const cx = (bx[0] + bx[1]) / 2, cz = (bz[0] + bz[1]) / 2, w = bx[1] - bx[0], d = bz[1] - bz[0]; kerb.push({ x: cx, y: .06, z: bz[0], sx: w, sy: .14, sz: .3 }, { x: cx, y: .06, z: bz[1], sx: w, sy: .14, sz: .3 }, { x: bx[0], y: .06, z: cz, sx: .3, sy: .14, sz: d }, { x: bx[1], y: .06, z: cz, sx: .3, sy: .14, sz: d }); }
      for (let x = -93; x <= 93; x += 6) if (Math.abs(Math.abs(x) - 30) > 9 && Math.abs(x) < 82) paint.push({ x, y: .03, z: 0, sx: 3, sy: .03, sz: .28, c: [.74, .62, .3] });
      for (const ax of [-30, 30]) { for (let z = -78; z <= 78; z += 6) if (Math.abs(z) > 11) paint.push({ x: ax, y: .03, z, sx: .28, sy: .03, sz: 3, c: [.74, .62, .3] }); for (const sx of [-8.6, 8.6]) for (let z = -6.3; z <= 6.4; z += 1.4) paint.push({ x: ax + sx, y: .03, z, sx: 3, sy: .03, sz: .62, c: [.6, .6, .68] }); for (const sz of [-10.4, 10.4]) for (let x = -4.9; x <= 5; x += 1.4) paint.push({ x: ax + x, y: .03, z: sz, sx: .62, sy: .03, sz: 3, c: [.6, .6, .68] }); }
      for (let z = -6.3; z <= 6.4; z += 1.4) paint.push({ x: 0, y: .03, z, sx: 3.4, sy: .03, sz: .62, c: [.6, .6, .68] });
      { const L = []; for (const x of [-76, -54, -40, -19, 19, 40, 62, 77]) L.push([x, -9.4, 0, 1]); for (const x of [-64, -42, -20, 20, 42, 64, 78]) L.push([x, 9.4, 0, -1]);
        for (const s of [-1, 1]) { for (const z of [-62, -44, -26, 26, 44, 62]) L.push([s * 37.4, z, -s, 0]); for (const z of [-54, -34, -16, 36, 56]) L.push([s * 22.6, z, s, 0]); }
        for (const [x, z, ax, az] of L) { lampPole.push({ x, y: 3, z, sx: .09, sy: 6, sz: .09 }, { x: x + ax * .7, y: 5.95, z: z + az * .7, sx: ax ? 1.4 : .1, sy: .1, sz: az ? 1.4 : .1 }); lampHead.push({ x: x + ax * 1.4, y: 5.85, z: z + az * 1.4, s: .26, c: [1, .86, .6] }); pool(x + ax * 2.4, z + az * 2.4, 15); addCol(x, z, .2, { top: 6 }); }
        for (const [x, z] of [[-18, -10], [18, -10], [-20, -22], [20, -22]]) { lampPole.push({ x, y: 2, z, sx: .08, sy: 4, sz: .08 }); lampHead.push({ x, y: 4.1, z, s: .3, c: [.8, .9, 1] }); pool(x, z, 12, [.75, .88, 1]); addCol(x, z, .2, { top: 4 }); } }
      inst(box, M(0x9aa0b4), kerb, { cast: false }); inst(box, M(0xffffff), paint, { cast: false }); inst(box, M(0x2c303c), lampPole); inst(sph, Basic(0xffffff), lampHead, { cast: false, recv: false }); inst(box, M(0x4c5268), iron); inst(box, M(0xffffff), roofBits, { cast: false }); inst(box, Basic(0xffffff, { transparent: true, opacity: .5 }), skylights, { cast: false, recv: false });
      poolM = Basic(0xffffff, { map: DOT, transparent: true, opacity: .34, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); { const q = new THREE.PlaneGeometry(1, 1); q.rotateX(-PI / 2); const im = inst(q, poolM, pools, { cast: false, recv: false }); im.renderOrder = 1; }
      { const T = treeTemplates(), tr = { oak3: [], oak4: [], birch0: [] }, spots = [[-16, -12], [16, -12], [-16, -24], [16, -24], [-70, 9.6], [-30.5, 62], [30.5, -62], [56, 9.6], [70, -9.6], [-46, -9.6], [-10.5, 36], [10.5, 37], [-38, 30], [38, -44], [84.5, 30], [-84.5, -30]];
        spots.forEach(([x, z], i) => { if (isStreet(x, z)) return; const k = ['oak3', 'birch0', 'oak4'][i % 3], s = rr(1.05, 1.45); tr[k].push({ x, y: -.1, z, s, ry: rnd() * 6 }); addCol(x, z, .4, { top: 3 }); }); for (const k in tr) if (tr[k].length) inst(T[k], VMAT, tr[k]); }
      { const cars = [], P = 2 * (180 + 152), at = (u) => { let s = ((u % 1) + 1) % 1 * P; if (s < 180) return [-90 + s, 76, PI / 2]; s -= 180; if (s < 152) return [90, 76 - s, PI]; s -= 152; if (s < 180) return [90 - s, -76, -PI / 2]; s -= 180; return [-90, -76 + s, 0]; };
        for (let i = 0; i < 5; i++) { const c = [0x9a3a3a, 0x3a5a8a, 0xd8d2c0, 0xe8b23a, 0x4a4e5c][i]; g = group(mesh(box, c, 0, .6, 0, 1.8, .7, 4), mesh(box, 0x1a1e2a, 0, 1.15, -.2, 1.6, .5, 2.1), mesh(sph, Basic(0xfff6d8), -.6, .62, 2, .17), mesh(sph, Basic(0xfff6d8), .6, .62, 2, .17), mesh(sph, Basic(0xff3030), -.65, .68, -2, .13), mesh(sph, Basic(0xff3030), .65, .68, -2, .13)); const pl = new THREE.Mesh(new THREE.PlaneGeometry(7, 9), Basic(0xfff0c8, { map: DOT, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); pl.rotation.x = -PI / 2; pl.position.set(0, .08, 5.5); g.add(pl); scene.add(g); cars.push({ g, u: i / 5 + rr(0, .08) }); }
        WORLD.anim.push((dt) => { for (const c of cars) { c.u += dt * 7.5 / P; const p = at(c.u); c.g.position.set(p[0], 0, p[1]); c.g.rotation.y += angDiff(p[2], c.g.rotation.y) * Math.min(1, dt * 3); } });
        for (const [x, z, c, ry] of [[-66, 6.4, 0x4a6a5a, 0], [-12, -6.4, 0x8a8a94, 0], [62, 6.4, 0x6a3a4a, 0], [-25.6, 30, 0x3a4a7a, PI / 2], [34.4, -48, 0xc8b89a, PI / 2], [25.6, 54, 0x5a5a66, PI / 2]]) { g = group(mesh(box, c, 0, .6, 0, 4, .7, 1.8), mesh(box, 0x1a1e2a, -.2, 1.15, 0, 2.1, .5, 1.6)); g.rotation.y = ry; g.position.set(x, 0, z); scene.add(g); ry ? block(x - .9, x + .9, z - 2, z + 2, 1.4) : block(x - 2, x + 2, z - .9, z + .9, 1.4); } }

      /* ---- the ones in the beam ---- */
      { const N_ = 80, orb = [], im = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.34, 0), Basic(0xeef4ff, { fog: false }), N_), dm = new THREE.Object3D(); im.frustumCulled = false; scene.add(im); for (let i = 0; i < N_; i++) orb.push([rr(4, 17), rr(58, 100), rr(.45, 1.05) * (rnd() < .82 ? 1 : -1), rnd() * TAU, rnd() * 6]); let free = 0, seen = false;
        WORLD.anim.push((dt, t) => { const dark = flag('dark'); if (!dark) { seen = true; free = 0; } else free = seen ? free + dt : 99; im.visible = free < 16; if (!im.visible) return; const k = Math.min(1, free / 7);
          orb.forEach((o, i) => { const a = o[3] + t * o[2] * (1 - k * .8), r = o[0] + free * free * .9 + Math.sin(t * .7 + o[4]) * 1.5; dm.position.set(BEAMC[0] + Math.cos(a) * r, o[1] + Math.sin(t * .9 + o[4]) * 2 - k * 6, BEAMC[1] + Math.sin(a) * r + k * free * free * 2.2); dm.rotation.set(0, -a, Math.sin(t * 22 + i) * .7); dm.scale.set(1, .22, .55).multiplyScalar(Math.max(.01, 1 - Math.max(0, free - 9) / 7)); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); }); im.instanceMatrix.needsUpdate = true; }); }

      /* ---- everything that glows, breathing with the show and going out with it ---- */
      WORLD.anim.push((dt, t) => { const lit = !flag('dark'), Lk = moodNow ? moodNow.lamps : 1, hue = (t * .04) % 1;
        merM.emissiveIntensity += ((lit ? .92 + Math.sin(t * 1.7) * .12 : .06) - merM.emissiveIntensity) * Math.min(1, dt * 1.3); if (lit) merM.emissive.setHSL(hue, .5, .68); else merM.emissive.setHex(0xffffff);
        bandM.color.setHSL((hue + .1) % 1, lit ? .85 : .1, lit ? .62 : .05); for (let i = 0; i < 9; i++) { const on = lit && (S.crown >> i & 1); zoneM[i].color.setHSL((hue + .3 + i * .06) % 1, on ? .85 : .2, on ? .64 : .07); }
        beacon.visible = (t % 1.6) < 1.1; if (lit) skyBeam.material.uniforms.op.value = .44 + Math.sin(t * .9) * .06;
        for (const m of facades) m.emissiveIntensity = .3 + .7 * Lk; poolM.opacity = .34 * Lk; if (!flag('cable')) billM.material.color.setScalar(.93 + Math.sin(t * 47) * .03 + (Math.sin(t * 3.3) > .97 ? -.3 : 0)); });
    }
  });
})();
