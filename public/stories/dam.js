'use strict';
/* Field Notes Six: The Run.
   Cinder Gorge Dam on the Tamarack, the last week of the autumn run. The fish ladder has been "closed for maintenance" since spring.
   Not a mystery, a heist: case the joint, draw up the plan, then open a fish ladder on a shared clock and get out.
   Vera (chinook) owns the water and the current, Fitz (otter) owns anything with a handle, Dash (cliff swallow) owns the air.
   Water sits at three kinds of level: the tailwater (0), six ladder pools (2..12) and the lake (12). */
(() => {
  const K = Critter, lp = K.lp;
  const TAIL = 0, RES = 12, CREST = 15, DZ0 = -12.8, DZ1 = -4.8, LEV = [0, 2, 4, 6, 8, 10, 12], DEPTH = 1.8, SILL = .35;
  const now = () => clock() + (window.__damT || 0);                      /* every timer in this level reads this; tests bump __damT */
  const host = () => !Net.on || Net.isHost;

  /* ---------------- the lie of the land ---------------- */
  const PATHP = [[-4.8, 15], [10, 15], [14.4, 13], [20, 13], [24, 11], [37, 11], [58, 1.7]];
  const pathH = (z) => { if (z <= PATHP[0][0]) return 15; for (let i = 1; i < PATHP.length; i++) if (z <= PATHP[i][0]) { const a = PATHP[i - 1], b = PATHP[i]; return lerp(a[1], b[1], (z - a[0]) / (b[0] - a[0])); } return 1.7; };
  const chuteY = (z) => lerp(11.9, -.7, clamp((z - DZ1) / 28.8, 0, 1));
  const inChute = (x, z) => x > 29.6 && x < 44 && z > DZ1 && z < 24.8;
  /* which ladder pool? 1-3 climb south along the river lane, 4-6 climb back north along the bank lane; 7 is the entrance bay (tailwater) */
  function poolAt(x, z) { if (x <= -48.8 || x >= -32.8 || z >= 32.8 || z < DZ0) return 0; if (x > -40.8) return z < DZ1 ? 0 : z < 4 ? 7 : z < 13.6 ? 1 : z < 23.2 ? 2 : 3; return z < 13.6 ? 6 : z < 23.2 ? 5 : 4; }
  /* ground height and what it is made of: 0 gorge, 1 concrete, 2 spillway chute, 3 service path, 4 east trail, 5 boat ramp.
     The terrain grid is 1.6 across and every wall of the ladder sits on a grid cell, so the steps between pools hide inside the walls. */
  function land(x, z) {
    const n = fbm(x * .03 + 5, z * .03 + 9, 3), n2 = vnoise(x * .11 + 3, z * .11 + 7), ax = Math.abs(x), up = z < -8.8;
    const cw = 61 + 5 * Math.sin(z * .043 + 1) + 4 * Math.sin(z * .017 + 2) - (up ? sstep(-44, -104, z) * 20 : 0);
    const wall = sstep(cw, cw + 24, ax) * 30 + sstep(cw + 8, cw + 64, ax) * 16 + sstep(cw, cw + 12, ax) * (n - .45) * 10 + sstep(cw + 2, cw + 20, ax) * (n2 - .5) * 3;
    let h;
    if (up) {
      const bed = lerp(3, 10.9, sstep(-16, -84, z)) + (n2 - .5) * (z < -76 ? .3 : 1.2), hw = lerp(55, 24, sstep(-40, -100, z)) + 3 * Math.sin(z * .07);
      h = lerp(13.6 + n * 2.4, bed, sstep(0, 9, hw - ax)) + wall;
      if (z > -12.9) { if (x > 29.6 && x < 44) return [11, 1]; if (ax > 47) return [z < -12 && x > -60 && x < -50.4 ? 15 : 14, 1]; if (poolAt(x, z) === 6) return [LEV[6] - DEPTH, 1]; return [h, 0]; }
      if (x > -60 && x < -50.4 && z > -29) return [lerp(lerp(15, 8.6, sstep(-12.8, -27, z)), h, sstep(-25, -29, z)), 5];
      return [h, 0];
    }
    const bank = 1.5 + n * 1.8 + sstep(44, 60, ax) * 1.4;
    const xw = z < 3.2 ? -41.6 : z < 37 ? -33.8 : -33.8 + 5 * Math.sin((z - 37) * .05), xe = z < 25 ? 29 : 31 + 15 * sstep(46, 27, z) + 3.5 * Math.sin((z - 25) * .06) * sstep(30, 50, z);
    const sh = lerp(2.2, 9, sstep(30, 52, z)), d = Math.min(x - xw, xe - x);
    const deep = lerp(-6.4, -3.7, sstep(6, 46, z)) + (n2 - .5) * 1.2 - 1.5 * sstep(11, 3, Math.abs(x + 15)) * sstep(46, 12, z);
    h = lerp(bank, deep, sstep(0, sh, d)) + wall;
    const dc = Math.hypot(x - 31, (z - 56) * 1.1); if (dc < 15) h = Math.min(h, lerp(bank, -2.9, sstep(15, 7, dc)) + (n2 - .5) * .4);
    if (z < DZ1 - .1) { if (poolAt(x, z) === 6) return [LEV[6] - DEPTH, 1]; if (x > 29.6 && x < 44) return [11, 1]; if (ax > 47) return [14, 1]; return [Math.min(h, -2), 1]; }
    if (z < 24.9 && x > 28 && x < 45.6) { const cy = chuteY(z); return x > 29.6 && x < 44 ? [cy, 2] : [Math.max(h, cy + 4.6), 1]; }
    if (x > 45.6 && z < 46) { const th = lerp(15, bank, sstep(2, 44, z)); if (x < 55.2) return [th, 4]; h = Math.max(h, th + (x - 54.4) * .4); }
    if (x < -31 && z < 58.5) {
      if (x > -48.8 && x < -32.8) { if (z < 32.8) { const k = poolAt(x, z); if (k >= 1 && k <= 6) return [LEV[k] - DEPTH, 1]; } else if (z < 37.5) return [9.4, 1]; }
      else if (x <= -48.8) { const ph = pathH(z); if (x > -58.4) return [ph, 3]; h = Math.max(h, ph + (-57.6 - x) * .7); }
    }
    return [h, 0];
  }
  const GC = { grass: hex(0xb7a04a), gold: hex(0xcf9a3a), green: hex(0x7f8f4a), gravel: hex(0xa7a092), wet: hex(0x74705f), bed: hex(0x4c5a4c), deep: hex(0x33463f), rock1: hex(0x8c5b45), rock2: hex(0xb98d62), rock3: hex(0x5d4c48), conc: hex(0xb5b1a5), chute: hex(0xa6a69d), path: hex(0xb3a88f), trail: hex(0x9a7f5c), silt: hex(0x6a6858), pebble: hex(0xbdb6a6), duff: hex(0x6f6a3e) };
  function gCol(x, z, h) {
    const zn = land(x, z)[1], m = .9 + vnoise(x * .37, z * .37) * .2; let c;
    if (zn === 1) { c = GC.conc; const k = .86 + vnoise(x * .9, z * .9) * .16; return [c[0] * k, c[1] * k, c[2] * k]; }
    if (zn === 2) { const k = .82 + .14 * Math.sin(x * 2.1) * Math.sin(z * .7 + x) + vnoise(x * .5, z * 2) * .1; return [GC.chute[0] * k, GC.chute[1] * k, GC.chute[2] * k * 1.03]; }
    if (zn === 3 || zn === 5) { c = zn === 5 ? GC.conc : GC.path; return [c[0] * m, c[1] * m, c[2] * m]; }
    if (zn === 4) return [GC.trail[0] * m, GC.trail[1] * m, GC.trail[2] * m];
    const wl = z < -8.8 ? RES : TAIL, r = h - wl, f = fbm(x * .05 + 3, z * .05 + 9, 3);
    if (r > 5.5) { const band = .5 + .5 * Math.sin(h * .8 + f * 6); c = mix3(GC.rock1, GC.rock2, band); c = mix3(c, GC.rock3, sstep(.55, .8, vnoise(x * .09 + 20, h * .5)) * .7); if (h > 34) c = mix3(c, GC.duff, sstep(34, 40, h) * .8); }
    else { c = mix3(GC.grass, GC.gold, sstep(.3, .65, f)); c = mix3(c, GC.green, sstep(.5, .8, vnoise(x * .11 + 40, z * .11)) * .6); c = mix3(c, GC.rock1, sstep(3.5, 5.5, r));
      if (r < 1.1) c = mix3(c, GC.gravel, sstep(1.1, .4, r)); if (r < .1) c = mix3(c, GC.wet, sstep(.1, -.8, r)); if (r < -1) c = mix3(c, GC.bed, sstep(-1, -3, r)); if (r < -4) c = mix3(c, wl === RES ? GC.silt : GC.deep, sstep(-4, -7, r));
      if (z < -74 && r < .6) c = mix3(c, GC.pebble, sstep(-74, -80, z) * (.6 + .4 * vnoise(x * .8, z * .8))); }
    return [c[0] * m, c[1] * m, c[2] * m];
  }

  /* places */
  const HUMP = [33, 55], BAY = [-36.8, -.4], SENSOR = [-10, -3.2, 8.6], NOOK = [13.4, -7.2], HOOK = [9.36, 16.25, -5.7], BTN = [2.85, 17, -8.4], VENT = [3.1, 18.5, -8.4], LEDGE = [6, 16, -4.2];
  const HUT = { x0: 2, x1: 10, z0: -9.6, z1: -4.8 }, WHEEL = [-44.8, CREST, -10.3], WINCH = [-40.8, 11, 34.3], SWITCH = [-44.2, 11, 35.2], DECOY = [40.2, 17.3, -8.8], SLIDE = [36.8, CREST, -6.2], MAST = [-55.6, 24, -1.6];
  const GRAVEL = [1, -88], OUT = [-53.6, 60.5], CAMP = [-53.6, 12.6], BOARD = [-30.6, 8.8], DESK = [5.8, -7.1], RAILP = [12.8, -11.9];
  const HOOKS = HOOK.map(v => v.toFixed(2)).join();
  const inHut = (p) => p.x > HUT.x0 && p.x < HUT.x1 && p.z > HUT.z0 && p.z < HUT.z1 && p.y > 14.5 && p.y < 18.3;
  /* the way up: from the eddy, round to the bay, three pools south, the turn, three pools north, under the bridge and out across the lake.
     [x, z, water level on arrival, 1 if this node is a weir] */
  const WAY = [[31, 56, 0], [8, 45, 0], [-24, 27, 0], [-31, 3, 0], [-36.8, -.4, 0], [-36.8, 4, 2, 1], [-36.8, 8.8, 2], [-36.8, 13.6, 4, 1], [-36.8, 18.4, 4], [-36.8, 23.2, 6, 1], [-36.8, 28, 6], [-40.8, 28, 8, 1], [-44.8, 28, 8], [-44.8, 23.2, 10, 1], [-44.8, 18.4, 10], [-44.8, 13.6, 12, 1], [-44.8, 4, 12], [-44.8, -15, 12], [-34, -30, 12], [-8, -58, 12], [1, -86, 12]];
  const WAYD = [0]; for (let i = 1; i < WAY.length; i++) WAYD.push(WAYD[i - 1] + Math.hypot(WAY[i][0] - WAY[i - 1][0], WAY[i][1] - WAY[i - 1][1]));
  const WAYL = WAYD[WAYD.length - 1], POOLD = [4, 6, 8, 10, 12, 14, 16].map(i => WAYD[i]);      /* distance along the way of the bay and of each pool's middle */
  /* position on the way at distance s: [x, y, z, yaw, pitch]; fish arc over each weir */
  function wayAt(s, depth) {
    s = clamp(s, 0, WAYL - .01); let i = 1; while (WAYD[i] < s) i++; const a = WAY[i - 1], b = WAY[i], k = (s - WAYD[i - 1]) / (WAYD[i] - WAYD[i - 1]);
    let y = (b[3] ? a[2] : b[2]) - depth, pitch = 0;
    for (const j of [i - 1, i]) if (WAY[j][3]) { const ds = s - WAYD[j], lo = WAY[j - 1][2], hi = WAY[j][2]; if (Math.abs(ds) < 1.7) { const q = ds / 1.7; y = lerp(lo, hi, sstep(-1, 1, q)) - depth + 1.9 * (1 - q * q); pitch = -q * .95 + .25; } else if (ds >= 1.7 && j === i - 1) y = hi - depth; }
    return [lerp(a[0], b[0], k), y, lerp(a[1], b[1], k), Math.atan2(b[0] - a[0], b[1] - a[1]), pitch];
  }
  /* the guard's lap is a pure function of the shared clock: 14 s west along the crest, 14 s back, 14 s down the south stair with her phone.
     -> [x, y, z, yaw, seeing, walking, phone] */
  function guardAt(tm) {
    const u = ((tm % 42) + 42) % 42, Z = -8.8; if (u < 14) return [-1 - 33 * u / 14, CREST, Z, -Math.PI / 2, 1, 1, 0]; if (u < 28) return [-34 + 33 * (u - 14) / 14, CREST, Z, Math.PI / 2, 1, 1, 0];
    const s = u - 28, A = [-1, CREST, Z], B = [-1, CREST, -4.1], C = [-9, 8, -4.1], D = [-12, 8, 3.4], seg = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k), Math.atan2(q[0] - p[0], q[2] - p[2]), 0, 1, 0];
    if (s < .8) return seg(A, B, s / .8); if (s < 3) return seg(B, C, (s - .8) / 2.2); if (s < 5.5) return seg(C, D, (s - 3) / 2.5); if (s < 8.5) return [D[0], D[1], D[2], .25, 0, 0, 1]; if (s < 11) return seg(D, C, (s - 8.5) / 2.5); if (s < 13.2) return seg(C, B, (s - 11) / 2.2); return seg(B, A, (s - 13.2) / .8);
  }
  const guardCall = () => { const u = ((now() % 42) + 42) % 42; return u < 14 ? `Guard. Crest. Westbound. ${Math.ceil(14 - u)} seconds to the turn.` : u < 28 ? `Guard. Crest. Eastbound. ${Math.ceil(28 - u)} seconds to the south stair.` : `Guard. South stair. Phone out. Blind for ${Math.ceil(42 - u)}.`; };

  /* ---------------- the cast, built from the kit ---------------- */
  /* a salmon in her spawning colours: big head, big tired eyes, a determined brow. Used for Vera and (greyer, pinker) for Humphrey. */
  function mkSalmon(o) {
    o = o || {}; const c = K.rig(.8), Z = o.s || .9, G = (col, g) => K.mat(col, { glow: g, rim: .55 }), back = G(o.back || 0x76823f, .16), flank = G(o.flank || 0xd0604a, .3), belly = G(o.belly || 0xf4dfc4, .22), fin = G(o.fin || 0xa84a3a, .26), dk = K.mat(o.dark || 0x3a4226, { rim: 0 }); c.g.scale.setScalar(Z);
    const body = c.body = K.grp(0, .42, 0), rear = K.grp(0, 0, -.3), stalk = K.grp(0, 0, -.44), tail = c.tail = K.grp(0, 0, -.26); c.root.add(body);
    body.add(K.ball(flank, 0, 0, .05, .27, .3, .44), K.ball(back, 0, .11, .03, .23, .22, .42), K.ball(belly, 0, -.12, .07, .21, .2, .36), rear);
    rear.add(K.ball(flank, 0, 0, -.2, .215, .25, .36), K.ball(back, 0, .09, -.2, .18, .19, .34), K.ball(belly, 0, -.1, -.18, .16, .16, .3), K.ball(fin, 0, .25, -.3, .02, .055, .08, -.4), K.ball(fin, 0, -.24, -.24, .025, .08, .11, .5), stalk);
    stalk.add(K.ball(flank, 0, 0, -.1, .12, .16, .22), K.ball(back, 0, .05, -.1, .1, .12, .2), tail);
    tail.add(K.ball(fin, 0, .13, -.15, .028, .21, .15, .55), K.ball(fin, 0, -.12, -.13, .028, .17, .13, -.55), K.ball(flank, 0, 0, -.03, .06, .1, .1));
    body.add(K.ball(fin, 0, .34, -.02, .028, .12, .2, -.35));
    for (let i = 0; i < 9; i++) { const a = (i % 2 ? 1 : -1) * (.25 + (i % 3) * .2), zz = .3 - i * .085, on = i < 5 ? body : rear, lz = i < 5 ? zz : zz + .3; on.add(K.ball(dk, Math.sin(a) * .2, (i < 5 ? .11 : .09) + Math.cos(a) * .2, lz, .028, .02, .034)); }
    if (!o.old) body.add(K.ball(K.mat(0xe9b9a0, { rim: 0 }), .262, -.02, -.02, .012, .06, .13, 0, 0, .3));          /* a scar off a seal */
    const head = c.head = K.grp(0, .01, .43); body.add(head);
    head.add(K.ball(flank, 0, 0, 0, .275, .265, .27), K.ball(back, 0, .09, -.03, .24, .19, .25), K.ball(belly, 0, -.13, .02, .2, .14, .22), K.ball(back, 0, .02, .2, .17, .15, .17));
    const jaw = c.jaw = K.grp(0, -.1, .14, K.ball(belly, 0, -.02, .1, .135, .06, .16), K.ball(flank, 0, .0, .22, .06, .05, .05)); head.add(jaw);
    for (const s of [-1, 1]) head.add(K.ball(K.mat(0x8a3d34, { rim: 0 }), s * .215, -.03, -.1, .03, .19, .06, 0, s * .3), K.ball(dk, s * .07, .1, .345, .018, .014, .014));
    K.eyes(c, head, .19, .075, .15, .1, { white: true, iris: o.iris || 0xd9a22e, splay: .88 }); K.blush(head, .215, -.075, .15, .06, 0xff8f86);
    c.brow = [-1, 1].map(s => { const b = K.ball(o.old ? K.mat(0xf2f0e8, { rim: .2 }) : dk, s * .185, .205, .19, o.old ? .1 : .085, o.old ? .04 : .024, .045, 0, s * .88, s * (o.old ? .1 : -.3)); head.add(b); return b; });
    c.pec = [-1, 1].map(s => { const f = K.grp(s * .2, -.17, .2, K.ball(fin, s * .1, -.03, -.07, .13, .024, .09, 0, s * .3, s * -.5)); body.add(f); return f; });
    for (const s of [-1, 1]) rear.add(K.ball(fin, s * .1, -.22, -.08, .07, .02, .08, 0, 0, s * -.6));
    let beach = 0, airK = 0;
    c.anim = (dt, t, st) => {
      K.life(c, dt, st); const sp = st.speed || 0, k = Math.min(1, sp / 7), air = st.air ? 1 : 0, bk = st.air === false && !st.dive && !st.swim && !st.ride ? 1 : 0, talk = st.talk || 0;
      beach = lp(beach, bk, Math.min(1, dt * 6)); airK = lp(airK, air, Math.min(1, dt * 10));
      c.ph += dt * (2.3 + sp * 1.25 + air * 15 + beach * 9); const s = Math.sin(c.ph), amp = .1 + k * .26 + airK * .3 + beach * .28;
      body.rotation.y = -s * amp * .32; rear.rotation.y = s * amp; stalk.rotation.y = Math.sin(c.ph - .9) * amp * 1.5; tail.rotation.y = Math.sin(c.ph - 1.7) * amp * 1.7;
      body.rotation.x = lp(body.rotation.x, air ? -clamp((st.vy || 0) * .075, -.95, .95) : 0, Math.min(1, dt * 9)); rear.rotation.x = airK * Math.sin(c.ph * .5) * .12;
      body.rotation.z = beach * (1.3 + Math.sin(t * 9) * .14) + Math.sin(t * .9 + c.ph) * .03 * (1 - beach); body.position.y = .42 - beach * .2 + Math.abs(Math.sin(t * 6.5)) * .16 * beach + Math.sin(t * 1.6) * .02 * (1 - k);
      c.pec.forEach((f, i) => { const sg = i ? 1 : -1; f.rotation.z = sg * (.25 + Math.sin(t * 3.2 + i * 1.7) * .22 * (1 - k) - k * .5 + airK * .9 + c.actT * .7 + beach * Math.sin(t * 13 + i) * .5); f.rotation.y = sg * (Math.sin(t * 2.1 + i) * .2 * (1 - k) - c.actT * .5); });
      head.rotation.y = lp(head.rotation.y, clamp(st.look || 0, -.5, .5) * (1 - k) - s * amp * .2 + Math.sin(t * 6) * .3 * c.actT, Math.min(1, dt * 7)); head.rotation.x = .03 + Math.sin(t * 1.1) * .02 - c.actT * .16 + talk * Math.sin(t * 12) * .03; head.rotation.z = c.tilt * .5;
      jaw.rotation.x = .04 + Math.abs(Math.sin(t * 11)) * .34 * talk + beach * (.2 + Math.sin(t * 5) * .15) + c.actT * .12;
      c.brow.forEach((b, i) => { b.position.y = .205 + talk * .012 * Math.sin(t * 7) + c.actT * .02; });
    };
    return c;
  }
  /* a river otter on the quad kit: long, low, pale-bibbed, with a tool strap. On top of the kit's walk he gets a back-float, a dive, a carry and a slide. */
  function mkOtter() {
    const R = .24, coat = K.mat(0x87603f, { glow: .12 }), c = K.quad({ h: 1.02, L: .8, R, leg: .17, legR: .075, head: .3, coat, belly: K.mat(0xdcc29c, { glow: .14 }), bib: K.mat(0xf0e0c0, { glow: .16 }), muzzle: K.mat(0xf4e8d2, { glow: .16 }), sock: K.mat(0x573828, { glow: .1 }), nose: 0x2a1a14, ear: 'round', earS: .5, earOut: 0x6a452c, earIn: 0x4a2f20, tail: 'ring', tailCol: coat, tailTip: coat, eye: .074, snout: .15, stride: .78, sit: 1, tongue: 1, gait: 1.25, blush: 0xf5a590 });
    const body = c.body, head = c.head, Lg = c.legs, by = R * .78, zf = .8 * .76, hy = head.position.y, hip = body.position.y;
    c.tailSeg.forEach((g, i) => { const r = R * [.52, .47, .41, .34, .27, .19][i]; g.children[0].scale.set(r, r * .8, .09 + r * .9); if (i) g.position.z = -R * .42; }); c.tail.rotation.x = -.16;
    { const wm = K.mat(0xfbf6ea, { rim: 0, glow: .3 }); for (const s of [-1, 1]) head.add(K.limb(wm, .005, .2, s * .11, -.1, .29, -.25, 0, s * 1.3), K.limb(wm, .005, .17, s * .1, -.14, .28, -.05, 0, s * 1.0), K.limb(wm, .004, .14, s * .1, -.07, .28, -.5, 0, s * 1.65)); }
    const strap = K.part(new THREE.TorusGeometry(R * 1.0, .024, 6, 20), K.mat(0x3f4a3a, { rim: .2 }), 0, by, zf * .6, 1, 1.03, 1, .35, 0, 0); body.add(strap, K.ball(0x8a6a3a, R * .78, by + .09, zf * .52, .07, .075, .06), K.ball(K.mat(0xe8c15a, { rim: .3 }), R * .9, by + .1, zf * .52, .02, .02, .02));
    const base = c.anim; let backK = 0, diveK = 0, holdK = 0, rideK = 0;
    c.anim = (dt, t, st) => {
      base(dt, t, st); const sp = st.speed || 0, k = Math.min(1, sp / 4), q = Math.min(1, dt * 7);
      backK = lp(backK, st.swim && sp < .7 && !st.hold ? 1 : 0, Math.min(1, dt * 3.5)); diveK = lp(diveK, st.dive ? 1 : 0, q); holdK = lp(holdK, st.hold && !st.swim && !st.dive && !st.ride ? 1 : 0, q); rideK = lp(rideK, st.ride ? 1 : 0, q);
      if (diveK > .01) { const w = Math.sin(t * 7 + c.ph * .3); Lg[0].rotation.x = lp(Lg[0].rotation.x, 1.25 + w * .12 * k, diveK); Lg[1].rotation.x = lp(Lg[1].rotation.x, 1.25 - w * .12 * k, diveK); Lg[2].rotation.x = lp(Lg[2].rotation.x, 1.15 + w * .5 * (.3 + k), diveK); Lg[3].rotation.x = lp(Lg[3].rotation.x, 1.15 - w * .5 * (.3 + k), diveK);
        body.rotation.x += Math.sin(t * 7) * .07 * diveK * (.3 + k); c.tailSeg.forEach((g, i) => { if (i) g.rotation.x = lp(g.rotation.x, Math.sin(t * 7 - i * .8) * .22 * (.4 + k), diveK); }); c.tail.rotation.x = lp(c.tail.rotation.x, -.02, q); head.rotation.x += -.12 * diveK; }
      else c.tail.rotation.x = lp(c.tail.rotation.x, -.16, q);
      if (backK > .01) { const b = smooth(backK); body.rotation.z = Math.PI * b + Math.sin(t * 1.3) * .05 * b; body.rotation.x = lp(body.rotation.x, .06, b); body.position.y = hip + by * 2 * b + Math.sin(t * 1.7) * .015; head.position.y = lp(hy, -hy * .62, b); head.rotation.z += Math.PI * b; head.rotation.x = lp(head.rotation.x, .42 + Math.sin(t * 1.1) * .05, b); head.rotation.y *= (1 - b * .5);
        Lg[0].rotation.x = lp(Lg[0].rotation.x, .75 + Math.sin(t * 2.3) * .08, b); Lg[1].rotation.x = lp(Lg[1].rotation.x, .75 - Math.sin(t * 2.3) * .08, b); Lg[2].rotation.x = lp(Lg[2].rotation.x, -.5 + Math.sin(t * 1.9) * .2, b); Lg[3].rotation.x = lp(Lg[3].rotation.x, -.5 - Math.sin(t * 1.9) * .2, b); }
      else head.position.y = lp(head.position.y, hy, q);
      if (holdK > .01) { body.rotation.x = lp(body.rotation.x, -1.12, holdK); Lg[0].rotation.x = lp(Lg[0].rotation.x, -2.05 + Math.sin(t * 5) * .04, holdK); Lg[1].rotation.x = lp(Lg[1].rotation.x, -2.05 - Math.sin(t * 5) * .04, holdK); Lg[2].rotation.x += 1.12 * holdK; Lg[3].rotation.x += 1.12 * holdK; head.rotation.x += .95 * holdK; body.position.y += .03 * holdK; }
      if (rideK > .01) { body.rotation.x = lp(body.rotation.x, .44, rideK); body.rotation.z = Math.sin(t * 9) * .1 * rideK; body.position.y = hip - .13 * rideK; Lg[0].rotation.x = lp(Lg[0].rotation.x, -1.5 + Math.sin(t * 16) * .2, rideK); Lg[1].rotation.x = lp(Lg[1].rotation.x, -1.5 - Math.sin(t * 16) * .2, rideK); Lg[2].rotation.x = lp(Lg[2].rotation.x, 1.35, rideK); Lg[3].rotation.x = lp(Lg[3].rotation.x, 1.35, rideK); head.rotation.x = lp(head.rotation.x, -.55, rideK); c.tongue.visible = true; }
    };
    return c;
  }
  /* a cliff swallow: navy cap, rust cheeks, and the pale forehead patch every cliff swallow wears like a headlamp */
  function mkSwallow() {
    const c = K.rig(.62), navy = K.mat(0x30437f, { glow: .2, rim: .7 }), rust = K.mat(0xcf683e, { glow: .22 }), cream = K.mat(0xf7ecd6, { glow: .2 }), buff = K.mat(0xeab77c, { glow: .2 }), dk = K.mat(0x232d5a, { glow: .25, rim: .6 }), Z = 1.15; c.g.scale.setScalar(Z);
    const body = c.body = K.grp(0, .25, 0); c.root.add(body);
    body.add(K.ball(navy, 0, .02, -.05, .165, .155, .235), K.ball(cream, 0, -.04, .03, .15, .14, .2), K.ball(buff, 0, .07, -.2, .1, .08, .1));
    const head = c.head = K.grp(0, .2, .12); body.add(head);
    head.add(K.ball(navy, 0, .03, -.02, .19, .175, .185), K.ball(rust, 0, -.045, .03, .178, .135, .165), K.ball(cream, 0, .085, .135, .085, .05, .055), K.ball(dk, 0, -.13, .09, .075, .04, .06));
    head.add(K.cone(0x2b2a32, 0, -.012, .21, .05, .11, .04, Math.PI / 2)); const jaw = K.grp(0, -.032, .17, K.cone(0x45424c, 0, 0, .035, .04, .08, .022, Math.PI / 2)); head.add(jaw);
    K.eyes(c, head, .105, .02, .125, .066, { splay: .58 }); K.blush(head, .15, -.05, .1, .042, 0xffa08a);
    c.wings = [-1, 1].map(s => { const w = K.grp(s * .13, .08, -.02), tip = K.grp(s * .22, 0, -.02, K.ball(dk, s * .13, 0, -.05, .15, .016, .06, 0, s * .25)); w.add(K.ball(navy, s * .12, 0, -.03, .14, .024, .1), K.ball(buff, s * .1, -.012, -.01, .09, .014, .06), tip); w.userData = { s, tip }; body.add(w); return w; });
    const tail = K.grp(0, .03, -.25); c.tailF = [-1, 1].map(s => { const f = K.grp(0, 0, 0, K.ball(dk, s * .025, 0, -.12, .034, .012, .14)); tail.add(f); return f; }); body.add(tail);
    c.feet = [-1, 1].map(s => { const f = K.limb(0x3a2d28, .012, .09, s * .06, -.11, .02); body.add(f); body.add(K.ball(0x3a2d28, s * .06, -.215, .04, .028, .01, .04)); return f; });
    let flyK = 0, hop = 0;
    c.anim = (dt, t, st) => {
      K.life(c, dt, st); const sp = st.speed || 0, talk = st.talk || 0, wet = st.swim ? 1 : 0, fly = st.fly || st.air || (st.dive && sp > .6) ? 1 : 0, q = Math.min(1, dt * 9);
      flyK = lp(flyK, fly, q); if (sp > .2 && !fly) hop += dt * 13; const hp = fly ? 0 : Math.abs(Math.sin(hop)) * Math.min(1, sp / 2);
      const glide = st.fly && sp > 6 ? .5 + .5 * Math.sin(t * 1.9 + c.ph) : 0, amp = .95 - glide * .7, flap = Math.sin(t * (st.fly ? 21 : 27)) * amp + glide * .25;
      c.wings.forEach((w) => { const s = w.userData.s; w.rotation.y = s * lp(1.32, .1 + glide * .22, flyK) - s * c.actT * .5 * (1 - flyK); w.rotation.z = s * (lp(-.16, flap, flyK) + wet * (.1 + Math.sin(t * 15) * .3) + Math.max(0, Math.sin(t * .43 + c.ph) - .975) * 18 * (1 - flyK) + c.actT * .5 * (1 - flyK)); w.userData.tip.rotation.z = s * flyK * flap * .35; w.userData.tip.rotation.y = s * lp(.3, .12, flyK); });
      body.rotation.x = lp(body.rotation.x, fly ? .06 - clamp((st.vy || 0) * .02, -.2, .2) : -.42 + c.actT * -.12, q); body.position.y = .25 + hp * .08 + Math.sin(t * 2.2) * .006 + flyK * Math.sin(t * 21) * -.012; body.rotation.z = wet * Math.sin(t * 6) * .1;
      c.tailF.forEach((f, i) => { f.rotation.y = (i ? 1 : -1) * (.12 + flyK * .2 + c.actT * .35 + Math.max(0, Math.sin(t * 1.3 + c.ph) - .9) * 3); }); tail.rotation.x = (1 - flyK) * (.35 + Math.max(0, Math.sin(t * 1.3 + c.ph) - .9) * -4) + flyK * .05;
      c.feet.forEach((f) => { f.rotation.x = flyK * 1.2 + (1 - flyK) * .42; });
      head.rotation.y = lp(head.rotation.y, clamp(st.look || 0, -1.2, 1.2) + (fly ? 0 : Math.sin(t * .9 + c.ph) * .5 * (Math.sin(t * .37 + c.ph) > 0 ? 1 : 0)) + Math.sin(t * 5.5) * .6 * c.actT, Math.min(1, dt * 10)); head.rotation.x = lp(head.rotation.x, (fly ? -.05 : .4) - c.actT * .25 + Math.sin(t * 14) * .05 * talk, q); head.rotation.z = c.tilt * 1.5 * (1 - flyK);
      jaw.rotation.x = Math.abs(Math.sin(t * 13)) * .5 * talk + c.actT * .2;
    };
    return c;
  }

  /* ---------------- the job: one shared clock ----------------
     S.js is how far the job has got (0 idle, 1 alarm rung, 2 key lifted, 3 gate up, 4 valve open: the run). S.jx is when that step landed,
     and each next step has WIN[js] seconds or the operator comes back and everything resets. Flags stay for good: 'planned', 'run', 'done'. */
  const WIN = [0, 30, 60, 50, 150], HOP = 5.5;
  let guard, opN, hum, opW, guardW, camW, keyC, hutCamB, gateM, headM, stoplogB, headB, school, schoolD = [], paddle, camHead, hutRoof, beams = [], falls = [], poolW = [], alarmL = [], wheelM, winchM, counterTx, boomM, chuteM, opTorch, gPhone, wasUp = true, lastWet = null, dryT = 0;
  const gp = { x: -1, y: CREST, z: -8.8, yaw: 0, see: 0, out: 0, gx: 0 }, camBx = [];
  const PRECT = { 1: [-40, -33.6, 4.8, 12.8], 2: [-40, -33.6, 14.4, 22.4], 3: [-40, -33.6, 24, 32], 4: [-48, -41.6, 24, 32], 5: [-48, -41.6, 14.4, 22.4], 6: [-48, -41.6, DZ0, 12.8], 7: [-40, -33.6, DZ1, 3.2] };
  const left = () => S.st === 1 && S.js > 0 ? Math.max(0, WIN[S.js] - (now() - S.jx)) : 0;
  const secs = () => `${Math.ceil(left())} s`;
  const gateUp = () => flag('run') || (S.st === 1 && (S.js === 3 || (S.js === 4 && held('winch') && held('decoy'))));
  const valveOpen = () => flag('run') || (S.st === 1 && S.js >= 4);
  const opOut = () => S.st === 1 && S.js >= 1;
  const canStart = () => S.st === 1 && !S.js && now() - (S.jx || 0) > 5;
  const fillOf = (i) => { if (!valveOpen()) return 0; if (!S.vt) return 1; return clamp((now() - S.vt - (6 - i) * 2.4) / 4, 0, 1); };
  const lvlOf = (i) => { if (i < 4) return LEV[i]; const f = fillOf(i), F = LEV[i] - DEPTH; return f <= 0 ? F - 3 : F - .25 + (DEPTH + .25) * smooth(f); };
  function waterAt(x, z) {
    if (z < DZ0) return RES; const k = poolAt(x, z); if (k === 7) return TAIL; if (k) return lvlOf(k);
    if (z < DZ1) return x > 30.4 && x < 43.2 ? RES : -1e9; return TAIL;
  }
  function step(n) { if (S.st !== 1 || S.js !== n - 1) return; const tm = +now().toFixed(2); setVal('jx', tm); if (n === 4) { setVal('vx', 0); setVal('vt', tm); } setVal('js', n); }
  function startJob() { if (!canStart()) return toast("Give it a breath. He's only just sat down."); step(1); }
  function failJob() { op({ t: 'c', k: 'key', v: HOOKS }); setVal('vp', 0); setVal('vx', 0); setVal('vt', 0); setVal('jx', +now().toFixed(2)); setVal('js', 0); setVal('fails', (S.fails || 0) + 1); }
  function winJob() { if (flag('run')) return; setVal('rt', +now().toFixed(2)); setFlag('run'); }
  function tickJob() {
    if (S.st !== 1 || !S.js || flag('run')) return; const tm = now(), el = tm - S.jx;
    if (host()) {
      if (el > WIN[S.js]) return failJob();
      if (S.js === 1 && !isPlayed('otter') && el > 6) { op({ t: 'c', k: 'key', v: '-' }); step(2); }
      else if (S.js === 2 && !isPlayed('otter') && el > 8) step(3);
      else if (S.js === 3 && held('wheel') && held('button') && (el > 5 || isPlayed('otter'))) step(4);
      else if (S.js === 4 && !isPlayed('salmon')) { if (!gateUp()) { if (S.vx) setVal('vx', 0); } else if (!S.vx) setVal('vx', +tm.toFixed(2)); else if (tm - S.vx > HOP) { if (S.vp >= 6) winJob(); else { setVal('vp', S.vp + 1); setVal('vx', +tm.toFixed(2)); } } }
    }
    if (S.js === 4 && MY.char === 'salmon' && !SPEC && player.z < DZ0 - 2.4 && waterAt(player.x, player.z) === RES) winJob();      /* whoever is Vera finishes the run by getting there */
  }
  const QUIP = {
    guard: { otter: ["“Hey. HEY. ...Oh. Otter.” She walks you to the gate like a lost dog. “Go on. Go be a river thing.”", "“You again? You live in the WATER. I looked it up.” You are escorted off the premises.", "The torch finds you. A long, professional pause. “...Out.”"], swallow: ["“Shoo. Shoo, bird. Not on the deck.” She flaps her clipboard. It is, you admit, an effective clipboard.", "“No nesting on the handrail. There's a memo.” You are seen off."], salmon: ["The torch finds you. You are a fish. She has no procedure for this."] },
    cam: { otter: ["The camera stops on you. A red light. A recorded voice says ‘THIS AREA IS MONITORED.’ Nobody is monitoring it. You leave anyway. It's the tone.", "The lens finds you and files you under ‘otter.’ You are escorted out by your own nerves."], swallow: ["The camera follows you with great interest. Somebody upstairs now has four seconds of bird. Back to the gate."], salmon: [""] },
    op: { otter: ["He looks up. “...Was that an otter?” He looks at his thermos. He decides it was the thermos. You find yourself back outside.", "“No. No animals in the control room. It's the one rule I enforce.” He holds the door for you. He is very polite about it."], swallow: ["He looks up at you for some time. “...You're not in the play,” he says, and opens the door until you leave."], salmon: [""] }
  };
  function caught(kind) { const me = MY.char; player.flying = false; fade(() => { if (kind === 'op') placePlayer(NOOK[0] + .6, NOOK[1] + .4, CREST); else placePlayer(OUT[0], OUT[1]); cam.yaw = kind === 'op' ? -1.6 : 3.3; }, () => toast(pick(QUIP[kind][me]) || '...', 7000)); }

  /* ---------------- what everybody says ---------------- */
  const D = {};
  const PRE = {
    ladder: [N("Fitz goes up the ladder wall like a rumour. There is a pause, a clank, a second clank that sounds like an opinion, and then his head comes back over the rail, upside down and delighted.")],
    guard: [N("Dash is gone before the sentence is. A lap and a half later she is back on exactly the same twig, as if she had been edited out and in again.")],
    room: [N("Dash goes straight up the face of the dam, the way a thought goes up, and settles on the ledge under the lit window. She looks in for some time. She does not blink much.")],
    sensor: [N("Vera turns into the outflow and simply leaves. The water that was shoving you backward does not seem to have been told about her.")]
  };
  D.intro = () => [
    N("The eddy under the old cottonwood is full of salmon going nowhere. They are doing it in a slow circle, to be polite about it."),
    N("In the middle hangs a steelhead the size of a boot, gone grey at the edges. This is Humphrey. Humphrey has made this run four times and cannot be made to stop mentioning it."),
    L('hum', "First time I came up, no dam. Second time: dam, with a ladder. Third time: dam, ladder, gift shop. I liked the third time."),
    L('hum', "This time there's a sign on the ladder. I can't read. But I know a sign that means 'no.' It hangs different."),
    L('salmon', "I have swum nine hundred miles to die in a specific patch of gravel, and I will not be redirected. I will not be 'pending.'"),
    L('otter', "And that's why you came to the best. Rule one: it's only stealing if it isn't fun. We're not stealing a ladder. We're borrowing ninety seconds of one."),
    L('swallow', "Correction. Nobody came to anybody. I nest on that dam. I have had four hundred fish staring up at my front door for nine days. It is affecting my sleep."),
    L('salmon', "I'm paying in eggs. Nobody here wants eggs. So it's a favour, and I hate those."),
    { c: [
      { t: { salmon: "Tell me what's between me and the gravel.", otter: "Walk me through the building.", swallow: "Brief me. Short." }, r: [L('hum', { salmon: "A wall, a locked staircase, and two humans who would rather be asleep. You've been through worse. You've been through a seal.", otter: "It's a dam, son. One big wall with a little office on top. You'll love it. It's all handles.", swallow: "Wall. Ladder. Shut. ...Was that short enough? I had a whole thing prepared." })] },
      { t: "Why is the ladder shut?", r: [L('hum', "Maintenance, says the sign. Been saying it since spring. 'Maintenance' is what a building says when it means 'later.'")] },
      { t: "What's in it for me?", r: [L('hum', { salmon: "Gravel. Yours. The same bar you hatched on. Don't make me say it twice, I'll go soft, and I'm holding four hundred fish in a circle.", otter: "The story. You'll be telling it for years. You tell everything for years.", swallow: "Quiet nights. No more four hundred fish looking at your nest as if it owes them something." })] }] },
    L('hum', "Now. I've been up that ladder three times, back when it was a ladder. What I don't know is what they've done to it since. So before anybody does anything clever: case it. Five things."),
    L('hum', "Vera. Something down by the powerhouse sets off a bell upstairs. I felt it go, once. It's up the outflow, and only you can swim that."),
    L('hum', "Fitz. The ladder. What's shut, what's dry, what's got a handle. Dash. The human who walks the top, and whatever's in that lit window."),
    L('hum', "And somebody read me the sign. It's on the ladder wall, facing the river."),
    L('otter', "Facing the river."), L('hum', "They posted it for the fish. Say what you like, that's manners."),
    L('swallow', "Five items. Copy. Starting a clock."), L('salmon', "I have about one night of swimming left in me. Use that clock."),
    { do: () => setFlag('met') }
  ];
  D.hum = () => !flag('met') ? D.intro()
    : S.st === 0 ? (S.clues.length >= 5 ? [L('hum', "That's five. Now somebody clever draws it in the mud, and I nod as if I followed."), { do: openPlan }]
      : [L('hum', () => `${S.clues.length} of five. I'm keeping count. It's all I'm doing, mind. I've four hundred fish to keep in a circle.`), { c: [
        { t: "Remind me what we need.", r: [L('hum', "What rings the bell, up the outflow by the powerhouse: that's Vera's. The ladder, what's shut and what's got a handle: Fitz. The human on top, and the lit window: Dash. And the sign on the ladder wall, facing the river. Anybody with eyes.")] },
        { t: "What was the ladder like?", r: [L('hum', "Six pools. Cold water coming down with the right smell in it, and a little jump between each. You'd rest in the corners. I met a lovely hen in pool four, my second trip."), L('hum', "She was going the other way. It wasn't to be.")] },
        { t: "Keep circling.", r: [L('hum', "It's all in the tail.")] }] }])
    : S.st === 1 ? (S.js ? [L('hum', "It's GOING, isn't it? Then why are you talking to ME?")]
      : [L('hum', "Positions. Vera by the paddle, up the outflow. Fitz in the dark by the office door. Dash on the office roof, by the vent. And when everybody's where they said they'd be: ring that bell."), L('hum', () => S.fails ? pick(["Nobody got caught, nobody got hurt, and the cardigan's sat down again. That's not a failure. That's a rehearsal.", "Second time up a ladder's always easier. Ask me how I know. Go on. Four times."]) : "I'll have the school lined up. Well. I'll have them pointed.")])
    : !flag('done') ? [L('hum', "She's gone up, and half the school behind her. Top of the lake, where it goes thin over the gravel: that's where she'll be. Go and see her off."), L('hum', "I'll bring up the rear. Somebody slow has to. I've trained for it.")]
    : [L('hum', () => pick(["Fourth time up. Best one yet. Don't tell the third time.", "They've left the gate up. On purpose, I think. Nobody's said so. That's how you know.", "I'll go back down in the spring. I always do. It's a character flaw."]))];
  D.ladder = [
    N("The fish ladder climbs the west bank in two flights, like a fire escape for water: three pools up along the river, a turn, three pools back along the cliff. The lower three hold a green inch of old rain. The upper three hold leaves."),
    N("At the turn, where pool three should spill into pool four, somebody has dropped a stoplog: a steel shutter in a slot, with a winch above it and a key switch on a post. The switch says LADDER GATE 3. The keyhole is the size of a thumb."),
    ME({ otter: "A key switch. They put a LOCK on a waterfall. Oh, I like these people. They think like furniture.", salmon: "It's a staircase with a door in the middle of it. I've met stairs. I have never once met a locked stair.", swallow: "Gate three: shut. Pools four, five, six: dry. Hand-prints on the winch rail, old. Whoever shut it has not been back." }),
    N("At the top, where the ladder meets the lake, a wheel the size of a dinner plate stands on the deck: ATTRACTION FLOW. It turns a quarter of an inch and stops against something electrical. A plate beside it reads: INTERLOCK. HOLD ‘GATE PERMIT’ AT CONTROL ROOM TO OPERATE."),
    L('otter', "So. The gate wants a key. The valve wants a wheel, and a friend with a toe on a button somewhere else at the same moment. And the winch on that gate has a catch worn as smooth as a river stone: it'll stay up exactly as long as somebody leans on it."),
    L('salmon', "You got all that from looking?"), L('otter', "From touching. Rule two: everything wants to tell you how it opens. You only have to hold its hand."),
    L('swallow', "Summary. One key, location unknown. One button, location unknown. One wheel. One bad winch."), L('otter', "She makes it sound so dry."),
    { do: () => addClue('ladder') }];
  D.guard = [
    N("From up here the dam is a diagram. One human in a yellow jacket walks the crest with a torch, and has walked it so many times that the walk has worn a groove in her."),
    L('swallow', "Subject: one guard. Crest road, from the office to the west third. Fourteen seconds out. Fourteen back."),
    L('swallow', "Then the south stair, down to the powerhouse roof. She leans on the rail. Phone comes out. Fourteen seconds, lit from below like a campfire story. Then up again."),
    L('swallow', "Lap: forty-two seconds. Twenty-eight seeing. Fourteen blind. For fourteen seconds, the top of this dam does not exist for her."),
    L('otter', "Fourteen seconds. I've emptied a tackle box in nine."), L('salmon', "What's on the phone?"), L('swallow', "A game. She matches fruit. She is losing."),
    N("There is also a camera, on a pole halfway down the ladder path. It sweeps left, then right, like something saying ‘no’ very slowly."),
    L('swallow', "Camera. One. Seven-second sweep. It watches the path. It does not watch the water, or the air, or anything it would be useful to watch."),
    L('otter', "And east of the office?"), L('swallow', "Nothing. She never goes east of the office. There's a nook by the door with a crate in it. You could keep an otter there."), L('otter', "I've been kept in worse."),
    { do: () => addClue('guard') }];
  D.room = () => [
    N("Through the glass: a room the colour of weak tea. A desk, a panel, a chair with a cardigan on it, and a man inside the cardigan. A radio is doing a play. A woman in it has just found a letter."),
    N("By the door, on a hook, hangs a brass key as long as a trout. The tag on it says LADDER."),
    N("On the wall above the filing cabinet, under a flip-up guard: a button. GATE PERMIT (HOLD). And stuck to the panel, a yellow note in careful capitals:"),
    N(() => `‘LADDER STAYS SHUT TIL CREW COMES. EVERY GALLON DOWN THE LADDER IS A GALLON NOT THRU UNIT 2. — ${R.boss}’`),
    ME({ swallow: "Key: east wall, hook, by the door. Button: west wall, above the cabinet, reachable from the roof vent. Human: one, seated, forty percent asleep. He has not looked up in eleven minutes. I counted.", otter: "A key on a HOOK. By the DOOR. That's not security. That's a coat.", salmon: "'Every gallon.' So somebody did the sums. Four hundred of us, and we lost to a rounding error." }),
    L('otter', "The key's no good to me while he's sitting under it. We need him to stand up and want to be somewhere else."),
    L('swallow', "He has stood up once tonight. Thermos."), L('otter', "Then we need something more exciting than a thermos. Not much more. Let's not hurt him."),
    { do: () => addClue('room') }];
  D.board = () => [
    N("A laminated notice is bolted to the ladder's river wall, down at the waterline, facing out. Whoever hung it there was either very conscientious or had a sense of humour about who needed telling."),
    N(() => `‘FISH LADDER CLOSED PENDING REPAIR ORDER ${R.wo}. Crew scheduled:’ and then, in marker, ${R.d1}. Crossed out. Under it: ${R.d2}. Crossed out. Under that, in pencil: ‘TBD.’`),
    N("Smaller: ‘We apologise for any inconvenience to migrating species.’"),
    ME({ salmon: "'Inconvenience.' I have lost a third of my body weight. My jaw is changing shape. I'd call it more of an itinerary issue.", otter: "TBD! That's not a date. That's a shrug with a clipboard.", swallow: "First date: spring. Second date: summer. Pencil: undated. The trend is clear. The crew is not coming." }),
    N("The repair order itself is taped underneath. ‘Fault: gate 3 winch, worn pawl. Est. time to repair: 40 min.’"),
    L('otter', "Forty minutes. They've been forty minutes away since April."), L('salmon', "I've been four hundred metres away for nine days. We should start a club."),
    { do: () => addClue('board') }];
  D.sensor = [
    N("The outflow from Unit 2 leaves the dam like the end of an argument: hard, cold, and all one way. Nothing swims up it. Vera swims up it."),
    N("In the mouth of the tunnel, on a spring arm, hangs a steel paddle the size of a tea tray. The current holds it out flat. A stencil on the arm reads: FS-2. LOW FLOW = DEBRIS ALARM, FOREBAY BOOM. DO NOT LEAN ON."),
    ME({ salmon: "So if this paddle droops, a bell rings upstairs and somebody goes to look at the wrong side of the dam. I don't lean. I do ram.", otter: "The alarm for the top of the dam is at the bottom of the dam. Somebody wired that on a Friday.", swallow: "Confirms a red lamp on the office panel: BOOM. When it lights, the procedure is 'inspect boom, visually.' The boom is on the lake side. That is a walk." }),
    L('otter', "How long a walk?"), L('swallow', "To the rail: twenty seconds. Then he counts the floats. There are forty. He will lose count."), L('salmon', "Everybody does, eventually."),
    { do: () => addClue('sensor') }];
  D.briefing = [
    N("Fitz draws it in the mud of the gravel bar with one claw. It is a good drawing. The dam has a little face."),
    L('otter', "One. Vera hits the paddle. Bell rings, cardigan goes to count floats. Two. I go in through the door he left open and take the key off its hook, like a coat. Three. Key in the switch, and gate three goes up."),
    L('otter', "Four. I'm on the wheel, Dash is on the button, same breath, and the lake comes down the stairs. And five..."), L('salmon', "Five, I leave."),
    L('otter', "Five, she leaves. With style. I'll be holding that gate up by hand, and Dash will be keeping the torch pointed at anything else."),
    L('swallow', "Windows. Key: thirty seconds from the bell. Switch: sixty. Valve: fifty. Then the run. If any window closes, he comes back, shuts the board, and we reset. No heroics."),
    L('hum', "And the rest of us?"), L('salmon', "You follow me. All of you. I'm not doing this for one fish."), L('hum', "...I'll tell the school. They'll mill about it. But they'll come."),
    L('otter', "Rule three: nobody runs till it's dark."), N("It gets dark. It was getting dark anyway. Fitz takes the credit."),
    { do: () => { stage(1); toast('<b>The job.</b> Get to your marks: Vera at the paddle up the outflow, Fitz in the nook by the control-room door, Dash at the roof vent. Then ring the bell.', 11000); } }];
  D.runDone = () => [
    N("Vera goes over the last weir like something thrown. Under the bridge, past the headgate, and the lake opens in front of her: flat, enormous, and smelling of everywhere upstream."),
    N("Behind her the ladder is running white from pool to pool, and the eddy under the cottonwood has stopped being a circle. It has become a line."),
    L('hum', "That's the door, you lot! Left side! No shoving! ...Some shoving."),
    L('otter', "Look at that. LOOK at that. Four hundred fish, single file, up a staircase. I've never stolen anything that said thank you before."),
    L('swallow', "Count: twelve a minute over weir one, and rising. Guard: at the east rail. She is watching the ladder. She has stopped matching fruit."),
    N("Up on the crest, the operator comes back from the rail with his torch. He stops at the panel. PERMIT lamp: lit. GATE 3: open. He looks out of the window at the ladder, which is full of salmon. He looks at the yellow note."),
    N("He looks at the ladder again, for quite a long time."),
    L('op', "...I didn't see anything."),
    N(() => `He sits down, opens the log, and writes in careful capitals: ‘LADDER: OPERATIONAL.’ Then he turns the radio up. It is episode ${R.ep}. The woman has found another letter.`),
    L('salmon', "I'm going on up. The gravel's at the top of the lake, where it turns back into a river. You don't have to come."), L('otter', "She says, to the people who are obviously going to come."),
    { do: () => toast('The whole run is going up the stairs. <b>Vera</b> has gone ahead, to the gravel at the top of the lake.', 9000) }];
  D.finale = () => [
    N("The top of the lake goes shallow and quick and turns back into a river. Here the water runs over a bar of clean gravel, every stone the size of an egg. It is not much to look at. It was never meant to be looked at."),
    L('salmon', "There. That bar. Third riffle, under the alder. I was the size of an eyelash here."),
    { if: () => !isPlayed('otter'), then: [N("Far behind and far below, something brown goes down the spillway on its back, very fast, with its arms up."), L('otter', "RULE NINE! NEVER LEAVE THE WAY YOU CAME IN!")], else: [L('otter', "Rule nine: never leave the way you came in. There's a spillway back there with my name on it. In a minute.")] },
    L('swallow', "Status. Guard: back on her lap. Operator: second thermos. Nobody upstairs saw a thing. It's in the log."),
    L('hum', "Fourth time up. Best one yet. Don't tell the third time."),
    L('salmon', "I don't do speeches. I've got one more job, and after that I'm scenery."),
    L('salmon', "That's the job. Everybody gets paid."), L('otter', "Paid in what, exactly?"),
    L('salmon', "In about four autumns there'll be a few thousand fish in this river who think a staircase is a perfectly normal thing to find in a wall. That's what."),
    { c: [
      { t: { salmon: "Go home, both of you. I mean it kindly.", otter: "Same time next year? ...Right. Sorry.", swallow: "Vera. Good run." }, r: [
        L('salmon', { salmon: "", otter: "Not me. But look out for a hen with my jaw, four autumns on. She'll be late. She'll be furious. Open the door for her.", swallow: "Nine hundred miles and one staircase. The staircase was the good part. Go to bed, Dash." }),
        L('otter', { salmon: "Rule ten: never say goodbye to a client. ...I only just made that one up. It's a good one.", swallow: "" }), L('swallow', { salmon: "Copy. ...Good run, Vera.", otter: "" })] }] },
    N("She turns into the current, the way she has every day of her life, and begins, very carefully, to dig."),
    { do: () => { setFlag('done'); showCards(LV.cards.outro); } }];
  D.farewell = [N("Word comes down the river the way it does, fish to fish to fish: she made the gravel."), L('salmon', "That's the job. Everybody gets paid."), L('otter', "She said that from two miles off. I heard it. Don't tell me I didn't.")];

  /* ---------------- the plan board ---------------- */
  const STEPS = { ram: ['Ram the flow paddle, up the outflow', 'The boom alarm rings. The operator goes to count floats.', ['salmon']], key: ['Lift the brass key off its hook', 'Through the door he left open.', ['otter']], gate: ['Key in the switch on the ladder deck', 'Gate three goes up.', ['otter']], valve: ['Open the attraction valve', 'Wheel on the top deck and permit button in the control room, same moment.', ['otter', 'swallow']], run: ['The run', 'Up the ladder, with the gate held up by hand and the torch pointed somewhere else.', ['salmon', 'otter', 'swallow']] };
  function planFault(ord, crew) {
    const at = (k) => ord.indexOf(k), is = (k) => crew[k].length === STEPS[k][2].length && STEPS[k][2].every(w => crew[k].includes(w));
    if (at('ram') !== 0) return at('key') < at('ram') ? "You've got me lifting the key while he's sitting under it. I'm good. I'm not ‘reach over a cardigan’ good." : "Nothing moves till the cardigan moves. Something has to ring that bell first.";
    if (at('gate') < at('key')) return "Key in the switch before we have the key. I admire the confidence.";
    if (at('valve') < at('gate')) return "The lake comes down the stairs and meets a shut gate. That's not a plan. That's a fountain.";
    if (at('run') !== 4) return "A fish up a dry staircase. Vera's tough. She isn't a lizard.";
    const none = ord.find(k => !crew[k].length); if (none) return `Nobody's on ‘${STEPS[none][0].toLowerCase()}.’ Rule seven: a job with nobody on it is called a hope.`;
    if (!is('ram')) return "Somebody other than Vera, alone, up that outflow? I tried it once. I came out in a different county.";
    if (!is('key')) return "The key weighs more than Dash, and Vera, bless her, has no hands. That one's mine and only mine.";
    if (!is('gate')) return "A key switch wants a thumb. Count the thumbs in this crew. I'll wait.";
    if (!is('valve')) return "The valve's a duet. Wheel on the deck, button in the office, same breath. That's me, and the one of us who fits down a vent. Nobody else.";
    if (!is('run')) return "The run is all three of us: her on the stairs, me holding the gate, Dash keeping the torch busy. Nobody sits that one out.";
    return null;
  }
  function openPlan() {
    const ord = ['valve', 'key', 'run', 'ram', 'gate'], crew = { ram: [], key: [], gate: [], valve: [], run: [] }; let tries = 0;
    openSheet(`<h2>The plan</h2><p class="sub">Five steps. Put them in order with the arrows, and tap who is on each one. Some steps need more than one of you. Fitz will say if it’s wrong. At length.</p><div id="planRows"></div><div class="row" style="margin-top:10px"><button class="btn go" id="planGo">Run it past Fitz</button></div><p class="sub" id="planSay"></p>`);
    const draw = () => { $('#planRows').innerHTML = ord.map((k, i) => `<div class="clueq" data-k="${k}" style="margin:7px 0;padding:8px 10px"><div style="display:flex;gap:8px;align-items:center"><b style="font-size:20px;width:18px">${i + 1}</b><div style="flex:1"><div class="ask" style="font-size:15px">${STEPS[k][0]}</div><div class="sub" style="font-size:12px">${STEPS[k][1]}</div></div><button class="btn sm" data-mv="-1" style="padding:0 10px;opacity:${i ? 1 : .3}" aria-label="Earlier">▲</button><button class="btn sm" data-mv="1" style="padding:0 10px;opacity:${i < 4 ? 1 : .3}" aria-label="Later">▼</button></div><div class="opts" style="grid-template-columns:1fr 1fr 1fr;margin-top:6px">${LV.order.map(w => `<button data-w="${w}" style="text-align:center;min-height:36px;${crew[k].includes(w) ? 'background:#8b3a12;color:#f0e6cf;font-weight:700' : ''}">${nameOf(w)}</button>`).join('')}</div></div>`).join('');
      $('#planRows').querySelectorAll('button').forEach(b => b.onclick = () => { const k = b.closest('.clueq').dataset.k, i = ord.indexOf(k); if (b.dataset.mv) { const j = i + +b.dataset.mv; if (j < 0 || j > 4) return; [ord[i], ord[j]] = [ord[j], ord[i]]; sfx.turn(); } else { const w = b.dataset.w, a = crew[k]; if (a.includes(w)) a.splice(a.indexOf(w), 1); else a.push(w); sfx.blip(LV.chars[w].pitch); } draw(); }); };
    draw();
    $('#planGo').onclick = () => { const bad = planFault(ord, crew), el = $('#planSay'); if (flag('planned')) return;
      if (!bad) { sfx.ok(); setFlag('planned'); el.innerHTML = '<b>Fitz:</b> “...That’s it. That’s the one. Nobody touch it.”'; setTimeout(() => { closeSheet(true); say(D.briefing); }, 900); }
      else { tries++; sfx.bad(); el.innerHTML = `<b>Fitz:</b> “${tries === 1 ? 'Bold. Wrong, but bold. ' : ''}${bad}”`; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } el.scrollIntoView({ block: 'nearest' }); };
  }

  /* where a tag-along stands at each point of the story: [x, z, yaw, y] */
  const palPost = (k) => {
    const st = S ? S.st : 0, js = S ? S.js : 0;
    if (k === 'salmon') return st === 1 ? (js ? [BAY[0], BAY[1], 0, -.66] : [-13, 27, 3.3, -.7]) : st >= 2 ? [GRAVEL[0], GRAVEL[1] + 2.5, 3.1, 11.2] : [28, 58.5, 2.2, -.66];
    if (k === 'otter') return st === 1 ? (js <= 1 ? [NOOK[0], NOOK[1], -1.6, CREST] : js === 2 ? [SWITCH[0] + 1.2, SWITCH[2] - .5, 2.2, 11] : js === 3 ? [WHEEL[0], WHEEL[2], 0, CREST] : [WINCH[0], WINCH[2], 3.1, 11]) : st >= 2 && !flag('done') ? [SLIDE[0] + 3.4, SLIDE[2] - 1.6, -1.2, CREST] : [33.8, 58.9, 3.6];
    return st === 1 ? (js < 4 ? [BTN[0], BTN[2], 1.6, BTN[1]] : [DECOY[0], DECOY[2], -1.6, DECOY[1]]) : st >= 2 ? [GRAVEL[0] - 6.2, GRAVEL[1] + 3.4, 1.9, 13.25] : [36.3, 54.5, 3.5, 1.22];
  };
  const scentLine = () => { const x = player.x, z = player.z, k = poolAt(x, z), to = (p) => dirName(p[0] - x, p[1] - z);
    if (z < DZ0) return flag('run') ? `Snowmelt. Alder. The gravel she hatched on. It is very strong now, to the <b>${to(GRAVEL)}</b>.` : 'Lake water. Wide and slow, and smelling of everywhere at once.';
    if (k >= 1 && k <= 6) return valveOpen() ? 'River. Real river, coming down the stairs: snowmelt, alder, home. <b>Up.</b>' : 'Old rain and wet concrete. Nothing in this water has come from anywhere.';
    if (x > -27 && x < -3 && z < 42 && z > 6) return 'Turbine wash. Cold, flat, and tasting of bearings. Loud water with nothing to say.';
    if (x > 24 && z < 36 && z > DZ1) return 'Spill water, off the top of the lake. Warm and stale, with a little home in it, like a house key in a stranger’s pocket.';
    return valveOpen() ? `There. Thin, but there: home, coming out of the ladder mouth, to the <b>${to(BAY)}</b>.` : `Turbine wash from the powerhouse, spill off the chute. No river in any of it. The ladder mouth, to the <b>${to(BAY)}</b>, smells of nothing at all. No wonder nobody has found the door.`; };
  const MECH = [[WINCH[0], WINCH[2], 11, "Whiskers on the winch drum. The catch is worn as smooth as a river stone. It will hold exactly as long as somebody holds it."], [WHEEL[0], WHEEL[2], CREST, "The valve wheel hums, very slightly. There is a solenoid under the deck plate, waiting for somebody to hold a button a long way from here."], [SWITCH[0], SWITCH[2], 11, "The key switch. Brass, weatherproof, one position: LADDER GATE 3. It has been waiting since April to feel useful."], [HOOK[0], HOOK[2], CREST, "The hook. One screw. They hung the key to the whole river on one screw."]];

  U.level({
    id: 'dam', title: 'The Run', tag: 'Nine hundred miles upstream there is a wall. Tonight, three professionals are going through it.', order: ['salmon', 'otter', 'swallow'], D, noOrders: true,
    chars: {
      salmon: { name: 'Vera', role: 'The package', blurb: 'Chinook hen, nine hundred miles in and on a strictly one-way trip. Swims up currents that push everyone else back, and leaps weirs. Helpless on land.', pitch: 165, skills: ['leap', 'current', 'scent'], make: () => mkSalmon(), speed: .9, jump: 4, swim: 12, diveSp: 12, dive: true, fish: true, leap: 10.5, draft: .45, r: .5, eye: .5, cam: .98, home: () => palPost('salmon'),
        sense: { k: 'scent', name: 'Home-scent', sfx: 'glub', col: 0xffb6a0, far: 'Something on the bottom smells wrong, to the', none: ["Nothing. Water with no address."] }, tip: 'Push forward and look where you want to swim. To clear a weir: go deep, then swim up hard holding the up arrow, and burst out over it.', barks: ["Nine hundred miles.", "I'm not lost. I'm blocked.", "I've had a seal on me. This is paperwork.", "Don't wait up."] },
      otter: { name: 'Fitz', role: 'The hands', blurb: 'River otter, safecracker, con artist. To him all of this is play. Works anything with a handle, carries what needs carrying, and never takes the stairs down.', pitch: 430, skills: ['paws', 'slide', 'whisk'], make: () => mkOtter(), speed: 7.4, swim: 9.5, diveSp: 9.5, jump: 7.6, jumpWater: 6.5, dive: true, draft: .42, eye: .72, cam: .96, home: () => palPost('otter'), floatHome: true,
        sense: { k: 'whisk', name: 'Whiskers', sfx: 'feel', col: 0xffe2a0, far: 'Something with a catch on it, to the', none: ["Nothing to open. A tragedy.", "No handles. Just river. Lovely, useless river.", "Rule eight: if it has no latch, it isn't hiding anything."] }, tip: 'In deep water, the down arrow dives. On land you carry things over your head, slowly. The torch is not your friend.', barks: ["Rule six: if it's bolted down, it's a puzzle.", "I'm not casing it. I'm admiring it. Closely.", "Ooh. Handle.", "Nobody panic till I say. ...Nobody panic."] },
      swallow: { name: 'Dash', role: 'The eyes', blurb: 'Cliff swallow, nests on the dam face. Nineteen grams, all of it useful. Flies anywhere, fits through a vent, and can read a patrol like a timetable.', pitch: 900, skills: ['wing', 'eyes', 'flit'], make: () => mkSwallow(), speed: 4.2, swim: 2.4, jump: 7, jumpWater: 7, fly: true, flySp: 15, draft: .1, r: .32, eye: .42, cam: .82, home: () => palPost('swallow'),
        sense: { k: 'scout', name: 'Scout', sfx: 'peep', col: 0xbfd8ff, scout: 3, scoutT: 6, far: 'Movement, to the', none: ["Clear."] }, tip: 'Jump, then jump again in the air to fly. The arrows climb and drop. Touch down without holding up to land. Scout shows you the guard.', barks: ["Clock's running.", "Negative.", "Visual on everything.", "Nineteen grams. All of it useful."] }
    },
    who: { hum: { name: 'Humphrey', pitch: 118 }, op: { name: 'The operator', pitch: 190 }, guard: { name: 'The guard', pitch: 340 } },
    state: () => ({ js: 0, jx: 0, vt: 0, vp: 0, vx: 0, rt: 0, fails: 0 }),
    rand(seed) { const r = mulberry(seed), ri = (n) => Math.floor(r() * n); return { wo: '#' + (4400 + ri(500)), d1: ['April 9', 'April 14', 'April 22'][ri(3)], d2: ['June 3', 'June 17', 'July 1'][ri(3)], ep: 400 + ri(60), boss: ['MGMT', 'D.K., PLANT MGR', 'HEAD OFFICE'][ri(3)] }; },
    env: { waterY: waterAt, caustics: .5, ceil: 62, spawn: (i) => MY.char === 'salmon' ? [28 - i * 1.5, 58.5, -.5] : MY.char === 'swallow' ? [45.8, 58.4 + i * 1.2] : [33.8 + i * 1.4, 58.9], camYaw: .5, bound: { r: 108, x: 0, z: -6 }, edge: 'Past here it’s just more river. The job is back at the dam.',
      under: { fog: 0x2f6a62, fd: .04, hemS: 0xa8ecd8, hemG: 0x35554a, sun: .85, bloom: .95, grade: [.85, 1.03, 1] }, motes: { n: 150, col: 0xffd890, size: .17, op: .6, rise: -.2, night: 0xcfe0ff }, umotes: { col: 0xcfe8d8, size: .09, op: .5, rise: .1 } },
    moods: {
      dusk: { top: 0x3b4680, hor: 0xf2a676, sunC: 0xffb480, sunI: 1.02, hemS: 0xcbb8d8, hemG: 0x86705e, hemI: 1.06, fog: 0xb08f8c, fd: .0056, dir: [.44, .25, .86], stars: .25, cloud: .5, cl: 0xe0a08c, bloom: .85, grade: [1.05, .99, .97], lamps: .6 },
      night: { top: 0x0c1533, hor: 0x2a3b66, sunC: 0xaec4ff, sunI: .62, hemS: 0x8799d2, hemG: 0x2e3446, hemI: 1.0, fog: 0x1b2743, fd: .0062, dir: [.34, .66, .6], stars: 1, cloud: .3, cl: 0x2c3c64, bloom: 1.15, grade: [.96, 1, 1.12], lamps: 1 },
      dawn: { top: 0x6189c4, hor: 0xffcba4, sunC: 0xffd4a6, sunI: 1.1, hemS: 0xffe6d4, hemG: 0x6c6a52, hemI: .92, fog: 0xf0cbb4, fd: .0052, dir: [.72, .3, -.34], stars: 0, cloud: .55, cl: 0xffe2d2, bloom: .7, grade: [1.04, 1, .95], lamps: .2 }
    },
    moodFor: () => S.st >= 2 ? 'dawn' : S.st === 1 ? 'night' : 'dusk',
    audio: { scales: { dusk: [196, 220, 246.9, 293.7, 329.6, 392, 440], night: [146.8, 174.6, 196, 220, 261.6, 293.7, 349.2], dawn: [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3] }, timbre: 'sine', density: .2, len: 2.8, wind: .07, windF: 380, rumble: .34, humF: .75 },
    hum: () => clamp(1 - Math.hypot(player.x + 15, player.z - 2) / 36, 0, 1) * .5,
    CLUES: {
      ladder: ['The ladder', 'Two flights of three pools. Gate three, at the turn, is shut on a key switch, and its winch only holds while somebody holds it. The top three pools are dry: the attraction valve on the top deck needs its wheel turned while somebody holds GATE PERMIT in the control room.'],
      guard: ['The guard’s lap', 'Forty-two seconds. Fourteen west along the crest, fourteen back, then fourteen down the south stair with her phone out, seeing nothing. She never goes east of the control room. One camera sweeps the ladder path every seven seconds.'],
      room: ['The control room', () => `The ladder key hangs on a hook by the door. The GATE PERMIT button is on the west wall above the cabinet, under the roof vent. One operator, mostly asleep. A note on the panel: ‘Every gallon down the ladder is a gallon not thru Unit 2. — ${R.boss}’`],
      board: ['The notice', () => `‘Fish ladder closed pending repair order ${R.wo}.’ Crew scheduled ${R.d1} (crossed out), then ${R.d2} (crossed out), then ‘TBD.’ The fault is a forty-minute job.`],
      sensor: ['The flow paddle', 'In the mouth of the Unit 2 outflow hangs a paddle, FS-2. If it droops, the control room gets a debris alarm for the boom on the lake side, and the operator has to walk out and count floats. Only Vera can swim up there to hit it.']
    },
    ITEMS: {},
    DISC: {
      sticker: ['The sticker', 'On the control-room door, half scraped off: ‘CINDER GORGE HYDRO thanks VERDANT SYSTEMS: PROUD POWER PURCHASER.’ Under it, in biro: ‘contract cancelled, see Hollow Creek.’ The sticker has outlived the customer.', 'On the control-room door, up on the crest.', { otter: "Somebody sold them a whole campus, and somebody else took it back. I'd like to meet the somebody else. Professionally.", swallow: "So Unit 2 is spinning for a customer that left. Every gallon. For nobody.", salmon: "I'd laugh, but I'm saving it." }],
      counter: ['The fish counter', () => flag('run') ? 'A booth at the top of the ladder: a window onto the last pool, a stool, and a hand-clicker on a chain. The clicker says 0003. Outside the window, salmon are going by like a train. Nobody is clicking. The fish do not appear to need it.' : 'A booth at the top of the ladder: a window onto the last pool, a stool, and a hand-clicker on a chain. The clicker says 0000. A tally sheet for the season is pinned beside it. It is very tidy.', 'At the top of the ladder, where it meets the lake.', { salmon: "Count me. Go on. I want it on paper that I was here.", otter: "A clicker! May I... no. No. Rule five: never take a thing that's sad.", swallow: "Season total: zero. Staffing for this booth: also zero. The numbers agree, at least." }],
      nests: ['The colony', 'Under the lip of the dam, out of the wind, forty mud jugs are glued to the concrete, each with a round door. One has a bottle cap pressed into the rim for a porch. It is the only one that has been swept.', 'Under the lip of the dam, east of the lit window. You’d need wings.', { swallow: "Mine. Third from the left. The cap is load-bearing. Do not touch the cap." }],
      lures: ['The tackle shop', 'A drowned cottonwood lies across the bottom of the plunge pool, and every branch is hung with lures: spinners, spoons, a rubber frog, forty years of other people’s bad casts. It turns a little in the current, like a chandelier.', 'On the bottom, below the dam, east of the powerhouse.', { salmon: "I know that green spoon. I know what it is to almost want it.", otter: "A jewellery shop with no roof and no staff. I'm only browsing. I'm browsing." }],
      plaque: ['The plaque', 'Bronze, on the powerhouse wall, gone green at the edges: ‘CINDER GORGE DAM, 1962. HARNESSING THE TAMARACK FOR A BRIGHTER TOMORROW.’ Smaller: ‘Fish passage to be addressed in Phase II.’ There is no plaque for Phase II.', 'On the powerhouse wall, at the waterline.', { salmon: "My great-great-grandmother was Phase One. She had notes.", otter: "'A brighter tomorrow.' It's always tomorrow. Tomorrow never has to turn up to the meeting.", swallow: "Phase II: unscheduled. Sixty-odd years. I'll start another clock." }],
      town: ['Old Cinder', 'Nine metres down on the bed of the lake, a road comes out of the silt, passes a stop sign, and goes back into the silt. The sign is furred green and still perfectly clear about what it wants. Nothing has stopped here since 1962. Nothing has run it, either.', 'On the bottom of the lake, above the dam.', { otter: "I stopped. I don't know why. It felt rude not to.", salmon: "There was a town. Then there was a lake. Everybody up here is somebody's gravel.", swallow: "" }]
    },
    NEWS: { planned: 'drew up the plan', slid: 'left by the spillway', met: 'heard Humphrey out' },
    cards: { intro: [['The Run', 'Cinder Gorge Dam has stood across the Tamarack River since 1962. For most of that time it has had a fish ladder. Since spring, the ladder has had a sign on it.', '', 'Field Notes · Six'], ['', 'It is the last week of the autumn run. Below the dam, four hundred salmon are swimming in a circle, which is not what they came nine hundred miles to do.<br><br>Three professionals have been retained.', '']],
      outro: [['The Run', 'The log for that night at Cinder Gorge reads, in full: ‘0214 boom alarm, false. 0231 ladder operational. Nothing further.’', '', 'Field Notes · Six'], ['', 'The repair crew arrived in November, found the ladder running, and billed for forty minutes.<br><br>The yellow note is still on the panel. Somebody has added, in a different pen: <i>‘and that’s fine.’</i>', ''], ['', 'In four autumns, a hen with a familiar jaw will come up the Tamarack, late and furious.<br><br>The door will be open.', 'end']] },
    palTalk(k) {
      const st = S.st, js = S.js, c = (id) => S.clues.includes(id), H = {
        salmon: () => st === 0 ? (!c('sensor') ? "Whatever rings that bell is up the outflow, by the powerhouse. I can swim it. I'd just like to be asked, for once, instead of pushed." : "I've found my part. I'm resting. This is what it looks like.") : st === 1 ? (js === 0 ? "I'm at the paddle. Say when. I've rammed bigger. I've rammed a boat." : js < 4 ? "Bell's rung. I'll be at the ladder mouth. Bring me water." : "Hold that gate. I'm on the stairs.") : flag('done') ? "..." : "That bar. Third riffle. Give me a minute with it.",
        otter: () => st === 0 ? (!c('ladder') ? "The ladder's all latches and handles, and nobody's introduced us yet. Say the word and I'll go and shake its hand." : "I've met the ladder. We got on. It's got one lock, one wheel and one bad winch, and I love all three.") : st === 1 ? (js === 0 ? "I'm in the nook. I'm a crate. Ring the bell and watch me stop being a crate." : js === 1 ? "Door's open. Going in. Like a coat." : js === 2 ? "Got it! Heavier than it looks. Everything worth taking is." : js === 3 ? "I'm on the wheel. I need a toe on that button. Same breath!" : "I've got the winch! It's fine! My arms are fine! Tell her to hurry anyway!") : flag('done') ? "Rule nine. I told you about rule nine." : "Go on up and see her off. I'll be along. I've a spillway to catch.",
        swallow: () => st === 0 ? (!c('guard') || !c('room') ? "Two items open on my list: the guard's lap, and the lit window. I can have both in four minutes. Three, with a tailwind." : "My items are closed. Lap: forty-two. Blind: fourteen. Don't make me say it again. I will, but don't make me.") : st === 1 ? (js === 0 ? `In position. Vent. ${guardCall()}` : js < 4 ? `On the button. ${guardCall()}` : "Decoy is live. She thinks I've a broken wing. I've two excellent wings. Go.") : flag('done') ? "Good run." : "Vera's at the gravel. North end. I can see her from here. I can see everything from here."
      }, sc = [L(k, H[k]())];
      if (st === 0 && flag('met')) { const jobs = { salmon: [['sensor', "Vera. The outflow. What rings that bell?"]], otter: [['ladder', "Fitz. Go and case the ladder."]], swallow: [['guard', "Dash. Time the guard for us."], ['room', "Dash. The lit window. What's in there?"]] }[k].filter(j => !c(j[0]));
        if (jobs.length) sc.push({ c: jobs.map(j => ({ t: j[1], r: PRE[j[0]].concat([{ do: () => say(D[j[0]]) }]) })).concat([{ t: "As you were." }]) }); }
      return sc;
    },
    tasks() {
      const c = (k) => S.clues.includes(k), st = S.st, did = (n) => S.js >= n || flag('run'), q = [{ h: 'Case the joint', sub: 'Five things, before anybody does anything clever.', items: [{ t: 'Hear Humphrey out, in the eddy under the cottonwood', done: flag('met') }, { t: 'What rings the alarm: up the powerhouse outflow (Vera’s water)', done: c('sensor') }, { t: 'The ladder: what is shut, what is dry, what has a handle (Fitz’s department)', done: c('ladder') }, { t: 'The guard’s lap, timed from above (Dash)', done: c('guard') }, { t: 'The lit window on the crest (Dash)', done: c('room') }, { t: 'The notice on the ladder wall, facing the river', done: c('board') }, { t: 'Draw up the plan with Humphrey', done: flag('planned') }] }];
      if (st >= 1) q.unshift({ h: 'The job', sub: flag('run') ? 'Done. Nobody saw a thing. It’s in the log.' : S.fails ? `Rehearsals so far: ${S.fails}. Every step has its window; miss one and it all resets.` : 'Every step has its window. Miss one and it all resets, and you go again.', items: [{ t: '1. Vera rams the flow paddle. The alarm sends the operator out to count floats', done: did(1) }, { t: '2. Fitz lifts the brass key off its hook (30 seconds)', done: did(2) }, { t: '3. Fitz turns the key switch on the ladder deck: gate three (60 seconds)', done: did(3) }, { t: '4. Fitz on the valve wheel, Dash on the permit button, same moment (50 seconds)', done: did(4) }, { t: '5. The run: Vera up six pools while Fitz holds the winch and Dash keeps the guard at the far end', done: flag('run') }] });
      if (st >= 2) q.unshift({ h: 'Getaway', sub: 'Everybody gets paid.', items: [{ t: 'See Vera to the gravel at the top of the lake', done: flag('done') }, { t: 'Fitz leaves by the spillway', done: flag('slid') }] });
      return q;
    },
    objective() {
      const me = MY.char, st = S.st, c = (k) => S.clues.includes(k); if (!flag('met')) return { t: 'Humphrey, in the eddy under the cottonwood', at: [HUMP[0], HUMP[1], -1.5] };
      if (st === 0) {
        const own = { sensor: ['What rings the alarm: up the outflow', SENSOR[0], SENSOR[2], SENSOR[1]], ladder: ['Case the ladder: the deck at the turn', WINCH[0], WINCH[2], 11], guard: ['Time the guard from the floodlight mast', MAST[0], MAST[2], MAST[1]], room: ['The lit window: the ledge outside it', LEDGE[0], LEDGE[2], LEDGE[1]], board: ['The notice on the ladder wall', BOARD[0], BOARD[1], 0] };
        const ask = { sensor: ['The powerhouse outflow (ask Vera)', -15, 31, 0], ladder: me === 'salmon' ? ['The ladder: nose the gate in pool three', -38.6, 28, 5] : own.ladder, guard: ['The guard on the crest: watch from the pool', 17, 15, 0], room: ['The lit window: look up from the pool', 8, 3.5, 0], board: own.board };
        const mine = { salmon: ['sensor'], otter: ['ladder'], swallow: ['guard', 'room'] }[me], k = mine.concat(['board', 'ladder', 'sensor', 'guard', 'room']).find(q => !c(q));
        if (!k) return { t: 'Five for five. Draw up the plan with Humphrey', at: [HUMP[0], HUMP[1], -1.5] }; const o = mine.includes(k) ? own[k] : ask[k]; return { t: o[0], at: [o[1], o[2], o[3]] };
      }
      if (st === 1) { const js = S.js, vera = isPlayed('salmon');
        if (!js) return me === 'salmon' ? { t: 'The flow paddle, up the outflow. Ram it when the others are set', at: [SENSOR[0], SENSOR[2], SENSOR[1]] } : me === 'otter' ? { t: vera ? 'The nook east of the control room. Mind the torch' : 'The nook east of the control room, then give the signal', at: [NOOK[0], NOOK[1], CREST] } : { t: vera ? 'The vent on the control-room roof' : 'Signal from the nook by the control room, then the roof vent', at: vera ? [VENT[0], VENT[2], VENT[1]] : [NOOK[0], NOOK[1], CREST] };
        if (me === 'salmon') return js < 4 ? { t: `The ladder mouth. Water is coming · ${secs()}`, at: [BAY[0], BAY[1], -1] } : (() => { const k = poolAt(player.x, player.z) % 7; return !k ? { t: `To the ladder mouth, and up · ${secs()}`, at: [BAY[0], BAY[1], -1] } : { t: gateUp() ? `Up the ladder! Pool ${k} of 6 · ${secs()}` : `The gate has slipped. Hold on · ${secs()}`, at: [WAY[17][0], WAY[17][1], 11] }; })();
        if (me === 'otter') return js === 1 ? { t: `Lift the key off its hook · ${secs()}`, at: [HOOK[0], HOOK[2], CREST] } : js === 2 ? (holding('key') ? { t: `Key to the switch on the ladder deck · ${secs()}`, at: [SWITCH[0], SWITCH[2], 11] } : { t: `Pick the key back up · ${secs()}`, at: [carryAt('key')[0], carryAt('key')[2], carryAt('key')[1]] }) : js === 3 ? { t: `The valve wheel on the top deck · ${secs()}`, at: [WHEEL[0], WHEEL[2], CREST] } : { t: `Hold the winch · ${secs()}`, at: [WINCH[0], WINCH[2], 11] };
        return js < 4 ? { t: `${js === 3 ? 'Hold the permit button' : 'Onto the permit button, through the roof vent'} · ${secs()}`, at: [BTN[0], BTN[2], BTN[1]] } : { t: `Keep the guard busy: the far east end · ${secs()}`, at: [DECOY[0], DECOY[2], DECOY[1]] };
      }
      if (!flag('done')) return { t: me === 'salmon' ? 'The gravel, at the top of the lake' : 'See Vera off: the gravel at the top of the lake', at: [GRAVEL[0], GRAVEL[1], 11.5] };
      return me === 'otter' && !flag('slid') ? { t: 'Getaway: the spillway chute', at: SLIDE.slice(0, 1).concat([SLIDE[2], CREST]) } : { t: 'The river is open. Poke around.' };
    },
    onBegin() { lastWet = null; dryT = 0; },
    onStage(v) { if (v === 1) sfx.thrum(); else if (v === 2) sfx.ok(); },
    onOp(o, local) {
      if (o.t === 's' && o.k === 'js') { const v = o.v;
        if (v === 1) { sfx.bell(); sfx.clank(); toast('<b>Boom alarm.</b> Up in the control room a red lamp comes on. The cardigan stands, finds a torch, and goes out to count floats.', 8000); toast('<b>Dash:</b> “He’s out. Key window: thirty seconds.”', 6000); }
        else if (v === 2) { sfx.pick(); toast(isPlayed('otter') ? '<b>The key is off its hook.</b> It weighs about as much as a decision.' : '<b>Fitz</b> has the key. “Like a coat. Told you.”', 6000); toast(`<b>Dash:</b> “Switch window: sixty. ${guardCall()}”`, 7000); }
        else if (v === 3) { sfx.clank(); sfx.turn(); toast('<b>Gate three grinds up</b> on a winch that has not moved since April.', 6000); toast('<b>Fitz:</b> “Valve next! Wheel and button, same breath. Fifty seconds!”', 7000); }
        else if (v === 4) { sfx.ok(); sfx.whoosh(); toast('<b>Attraction flow: on.</b> The lake comes down the stairs. Pool six. Five. Four.', 7000); toast('<b>Vera:</b> “That’s home. I can taste my own gravel. Hold that gate.”', 7000); wasUp = true; } }
      if (o.t === 's' && o.k === 'fails') { sfx.bad(); toast('<b>Too slow.</b> He lost count at thirty-one, gave up, and came back. The board goes dark, the gate drops, the valve winds shut. Get back to your marks and go again.', 10000); toast(pick(['<b>Fitz:</b> “Bold. Late, but bold. Again!”', '<b>Dash:</b> “Abort. Reset. Positions.”', '<b>Vera:</b> “I’ve got one night. That was some of it.”']), 7000);
        if (MY.char === 'salmon' && !SPEC && poolAt(player.x, player.z) >= 4 && poolAt(player.x, player.z) <= 6) fade(() => { placePlayer(BAY[0], BAY[1], -1.4); lastWet = null; }, () => bubble("Washed out with the bathwater. Fine. Again.", player.g)); }
      if (o.t === 's' && o.k === 'vp' && o.v > 0 && S.js === 4) { sfx.splash(); toast(`<b>Vera</b> clears weir ${o.v}. ${['“One.”', '“Two. I’ve had worse stairs. I haven’t, but I’ve said it now.”', '“Three. Hold that gate.”', 'Through gate three and round the turn. “Four.”', '“Five. Nobody say anything encouraging.”', '“Six.”'][o.v - 1]}`, 5000); }
      if (o.t === 'f' && o.k === 'run') say(D.runDone());
      if (o.t === 'f' && o.k === 'done' && !local) say(D.farewell.concat([{ do: () => showCards(LV.cards.outro) }]));
    },
    onSense(k) {
      if (k === 'scout') { if (S.st <= 1) toast(`<b>Dash:</b> “${guardCall()}”`, 4200); else bubble("Clear. All of it. I could get used to that.", player.g); return true; }
      if (k === 'scent') { toast(scentLine(), 6000); return true; }
      const m = MECH.find(q => Math.hypot(player.x - q[0], player.z - q[1]) < 4.5 && Math.abs(player.y - q[2]) < 3); if (m) { toast(m[3], 7000); return true; }
    },
    hidden(w) { if (w === opW) return !(inHut(player) && player.y < 16.5); if (w === guardW) return inHut(player) || player.x > 10.2 || player.y < 13.4; return false; },
    speedMul() { if (MY.char !== 'salmon' || player.mode !== 'land') return 1; if (player.air) return 13; const k = poolAt(player.x, player.z), wy = waterAt(player.x, player.z); return k && k < 7 ? 5 : wy > -1e8 && player.y < wy + .4 ? 4 : 1; },      /* a fish in the air keeps her speed; on a wet sill she can flop; on dry land she is going nowhere */
    force(p, mode) {
      const wy = waterAt(p.x, p.z), wet = mode === 'float' || mode === 'dive';
      if (mode === 'land' && inChute(p.x, p.z) && p.y < chuteY(p.z) + .5 && p.y > wy + .1) return [0, 0, 10.5];                 /* wet concrete: nobody walks up the spillway */
      if (wet && wy === TAIL && p.x > -27 && p.x < -3 && p.z > 6.4 && p.z < 42) { const v = 10.6 * (1 - sstep(8, 40, p.z)); return [(p.x + 15) * .02 * v, 0, v]; }      /* the tailrace */
      const k = poolAt(p.x, p.z), surge = S.st === 1 && S.js === 4 && !gateUp(); if (k >= 1 && k <= 6 && valveOpen() && (wet || (surge && mode === 'land')) && p.y < wy + 2.6) { const v = surge ? 16 : 2.2; return k === 3 && p.z > 25.2 ? [v * .7, 0, -v * .3] : k <= 3 ? [0, 0, -v] : k === 4 && p.z > 25.2 ? [v * .8, 0, v * .3] : [0, 0, v]; }
      return null;
    },
    sync() {
      /* stages follow flags, never a finished conversation */
      if (flag('planned') && S.st < 1) stage(1); if (flag('run') && S.st < 2) stage(2);
      for (const k of LV.order) { const n = NPCS['pal_' + k]; if (!n || !n.g.visible || !n.home || (k === 'salmon' && S.st === 1 && S.js === 4)) continue; const [x, z, yaw, y] = n.home, g = n.g.position;
        const ty = y !== undefined ? y : Math.max(heightAt(x, z), waterAt(x, z) - (n.o.float || 0)); if (Math.hypot(g.x - x, g.z - z) > 3 || Math.abs(g.y - ty) > .5) { npcMove(n, x, z, ty); n.goto = null; n.g.rotation.y = yaw || 0; n.g.rotation.x = 0; } }
      if (hum) { const up = flag('done'); if (up !== !!hum.up) { hum.up = up; if (up) npcMove(hum, GRAVEL[0] + 5, GRAVEL[1] + 6, 11.2); else npcMove(hum, HUMP[0], HUMP[1], -.74); } }
      if (stoplogB) { stoplogB.on = !gateUp(); headB.on = !valveOpen(); }
    },
    tick(dt, t) {
      const tm = now(), q = Math.min(1, dt * 5), up = gateUp(), vo = valveOpen();
      tickJob();
      if (MY.hold === 'key' && S.c.key !== '@' + Net.id) MY.hold = null; for (const a of AV.values()) if (a.char === 'otter') a.st.hold = S.c.key === '@' + a.id ? 1 : 0;
      /* the two gates, and the things that move them */
      stoplogB.on = !up; headB.on = !vo; const gy = gateM.position.y; gateM.position.y += ((up ? 3.3 : 0) - gy) * q; headM.position.y += ((vo ? 3.4 : 0) - headM.position.y) * q; winchM.rotation.x += (gateM.position.y - gy) * 6; if (vo && S.vt && tm - S.vt < 10) wheelM.rotation.y += dt * 5;
      if (S.st === 1 && S.js === 4 && up !== wasUp) { wasUp = up; if (!up) { sfx.clank(); toast(`<b>The gate is slipping</b> and the ladder is flushing backward. It needs ${[!held('winch') && 'Fitz on the winch', !held('decoy') && 'Dash keeping the guard at the far end'].filter(Boolean).join(', and ')}.`, 7000); } else toast('The gate is up. <b>Go.</b>', 4000); }
      const flow = vo && fillOf(4) > .95; for (const f of falls) { f.m.visible = vo && fillOf(Math.max(4, f.k)) > .9; if (f.m.visible) f.m.material.opacity = .34 + Math.sin(t * 9 + f.k) * .1; }
      poolW.forEach((w, i) => { if (i < 3) w.u.murk.value += ((flow ? .04 : .6) - w.u.murk.value) * Math.min(1, dt * .5); w.u.flow.value.y = flow ? (i < 3 ? -1.5 : 1.5) : 0; w.m.userData.y0 = w.m.position.y; });
      /* the guard: her lap comes off the shared clock; a decoy at the east end pulls her off it */
      { const p = guardAt(tm), lure = S.st === 1 && S.js === 4 && held('decoy'); let x = p[0], y = p[1], z = p[2], yaw = p[3], see = p[4], mv = p[5], ph = p[6];
        if (lure && (gp.out || see)) { if (!gp.out) { gp.out = 1; gp.gx = x; } const d = 36.5 - gp.gx; gp.gx += clamp(d, -dt * 5.5, dt * 5.5); mv = Math.abs(d) > .1 ? 1 : 0; x = gp.gx; y = CREST; z = lerp(-8.8, -11.3, sstep(-4, 1, x)); yaw = mv ? Math.PI / 2 : Math.atan2(DECOY[0] - x, DECOY[2] - z); see = 0; ph = 0; }
        else if (gp.out) { const tx = see ? p[0] : -1, d = tx - gp.gx; gp.gx += clamp(d, -dt * 4.5, dt * 4.5); if (Math.abs(d) < .5 && see) gp.out = 0; else { x = gp.gx; y = CREST; z = lerp(-8.8, -11.3, sstep(-4, 1, x)); yaw = d < 0 ? -Math.PI / 2 : Math.PI / 2; see = 0; mv = Math.abs(d) > .1 ? 1 : 0; ph = 0; } }
        gp.x = x; gp.y = y; gp.z = z; gp.yaw = yaw; gp.see = see && S.st <= 1 ? 1 : 0; gp.mv = mv; gp.ph = ph; npcMove(guard, x, z, y); guard.g.rotation.y += angDiff(yaw, guard.g.rotation.y) * Math.min(1, dt * 8); }
      /* the operator: at his desk, or out at the rail counting floats */
      { const out = opOut(); if (out !== opN.out) { opN.out = out; opN.goto = [10.8, -7.2, CREST]; opN.onArrive = () => { const b = out ? RAILP : DESK; opN.goto = [b[0], b[1], CREST]; }; } }
      for (const m of alarmL) m.visible = opOut() && (t * 2.2 % 1) < .5; paddle.rotation.x += ((opOut() ? 1.15 : 0) + Math.sin(t * 9) * .04 - paddle.rotation.x) * q;
      /* Vera as a tag-along climbs on the shared count: S.vp pools done, S.vx when this hop began. She rests, then goes. */
      { const n = NPCS.pal_salmon; if (n && n.g.visible) { if (S.st === 1 && S.js === 4) { const fr = S.vx ? clamp((tm - S.vx) / HOP, 0, 1) : 0, tgt = S.vp >= 6 ? lerp(POOLD[6], WAYD[17], fr) : lerp(POOLD[S.vp], POOLD[S.vp + 1], sstep(.5, 1, fr));
            n.vs = n.vs === undefined ? tgt : n.vs + clamp(tgt - n.vs, -dt * 9, dt * 9); const p = wayAt(n.vs, .5); n.goto = null; npcMove(n, p[0], p[2], p[1]); n.g.rotation.y = p[3]; n.g.rotation.x = -p[4]; n.arc = p[4]; n.mv = Math.abs(tgt - n.vs) > .05; }
          else if (n.vs !== undefined) { n.vs = undefined; n.arc = 0; n.mv = false; n.g.rotation.x = 0; }
          if (!n.tick) n.tick = (dt, t, st) => { if (n.vs !== undefined) { st.speed = n.mv ? 7 : .6; st.air = Math.abs(n.arc || 0) > .02 && n.mv; st.vy = (n.arc || 0) * 9; } }; } }
      /* a fish out of water gets about three seconds of dignity */
      if (MY.char === 'salmon' && !SPEC && started) { if (player.mode === 'dive') { lastWet = [player.x, player.y, player.z]; dryT = 0; } else if (player.mode === 'land' && !player.air && !busy && !paused()) { dryT += dt; if (dryT > 2.8) { dryT = 0; let w = lastWet; if (!w || waterAt(w[0], w[2]) - heightAt(w[0], w[2]) < .9) w = [BAY[0], -1.3, BAY[1]]; fade(() => placePlayer(w[0], w[2], w[1]), () => bubble(pick(["We don't speak of that.", "Nine hundred miles, and I beach myself on a staircase.", "Nobody saw. Dash saw. Dash sees everything."]), player.g)); } } }
      /* dressing */
      hutRoof.visible = !started || !inHut(player); hutCamB.on = !inHut(player); camHead.rotation.y = Math.sin(tm * TAU / 7) * .85; boomM.position.y = Math.sin(t * 1.3) * .04; chuteM.material.map.offset.y = (t * .9) % 1;
      opTorch.visible = opN.out && !opN.goto && moodNow.lamps > .3; for (const b of beams) { b.m.visible = moodNow.lamps > .25; b.m.material.uniforms.op.value = b.op * moodNow.lamps; }
      if (Math.random() < dt * 8) puff(rr(-23, -7), .25, rr(6.8, 11), rr(-.3, .3), rr(.5, 1.3), rr(1.2, 2.6), rr(.9, 1.7), 0x6f8890, rr(1.4, 2.6));
      if (Math.random() < dt * 4) puff(rr(31, 43), .3, rr(21, 24.5), rr(-.4, .4), rr(.6, 1.4), rr(.4, 1.4), rr(.8, 1.4), 0x74909a, rr(1.1, 2));
      if (flow && Math.random() < dt * 7) { const f = pick(falls); puff(f.m.position.x + rr(-1.5, 1.5), f.m.position.y - .7, f.m.position.z + rr(-1.5, 1.5), rr(-.3, .3), rr(.5, 1.2), rr(-.3, .3), .8, 0xf2ffff, rr(.5, 1)); }
      const pk = poolAt(player.x, player.z), pr = PRECT[pk], ptop = pk === 7 ? 4.5 : LEV[pk] + 3; CAUS.value.w = pk >= 1 && pk <= 6 ? 1.4 : .24;
      if (pr && player.y < ptop - .3 && !player.flying) { const [x0, x1, z0, z1] = pr, W = 9, put = (b, a, c, d, e) => { b.x0 = a; b.x1 = c; b.z0 = d; b.z1 = e; b.top = ptop; b.on = true; }; put(camBx[0], x0 - W, x1 + W, z0 - W, z0); put(camBx[1], x0 - W, x1 + W, z1, z1 + W); put(camBx[2], x0 - W, x0, z0, z1); put(camBx[3], x1, x1 + W, z0, z1); if (pk === 7) camBx[3].on = false; }
      else for (const b of camBx) b.on = false;
    },
    build() {
      terrain({ size: 256, n: 160, height: (x, z) => land(x, z)[0], color: gCol });
      { const sp = sfx.splash; let last = 0; sfx.splash = () => { const n = performance.now(); if (n - last > 220) { last = n; sp(); } }; }      /* a fish holding 'up' at the surface is un-dived and re-dived by the engine every frame, splash and all: space the sound out */
      const box = GEO.box, cyl = GEO.cyl, sph = GEO.sph, HV = 'Helvetica, Arial, sans-serif'; let g;
      const rod = (ax, ay, az, bx, by, bz, r, col) => { const m = mesh(cyl, col, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, r, Math.hypot(bx - ax, by - ay, bz - az), r); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(bx - ax, by - ay, bz - az).normalize()); scene.add(m); return m; };
      /* ---- water: one sheet per level ---- */
      water({ x: 0, z: 61.6, sx: 150, sz: 132.8, seg: 96, shallow: 0x86cdb8, deep: 0x2a6f78, flow: [0, 1.1], level: () => TAIL });
      water({ x: 0, z: -70.4, sx: 150, sz: 115.2, seg: 80, shallow: 0x7cc2bd, deep: 0x245f7c, level: () => RES });
      water({ x: 36.8, z: -8.8, sx: 12.8, sz: 8, seg: 4, shallow: 0x7cc2bd, deep: 0x3d8a96, flow: [0, 2], level: () => RES });
      const PR = [0, [-36.8, 8.8, 8], [-36.8, 18.4, 8], [-36.8, 28, 8], [-44.8, 28, 8], [-44.8, 18.4, 8], [-44.8, 0, 25.6]];
      for (let i = 1; i <= 6; i++) { water({ x: PR[i][0], z: PR[i][1], sx: 6.8, sz: PR[i][2] + .4, seg: 4, shallow: 0x9ad6b0, deep: 0x3a8a80, murk: 0x7f9456, level: () => lvlOf(i) }); const w = WORLD.waters[WORLD.waters.length - 1], d = w.m.geometry.attributes.dep; d.array.fill(.62); d.needsUpdate = true; poolW.push(w); if (i <= 3) w.u.murk.value = .6; }
      for (let i = 0; i < 4; i++) { const b = { x0: 0, x1: 0, z0: 0, z1: 0, top: 0, bot: -1e9, on: false, step: 1e9 }; BOXES.push(b); camBx.push(b); }      /* camera-only boxes: a step this tall never collides */
      /* ---- concrete: every box is one instance; solid() also makes it something to stand on and bump into ---- */
      const CB = [], CONC = [.72, .705, .655], CONC2 = [.63, .62, .585], LADC = [.7, .69, .64], STEEL = [.34, .38, .42], RUST = [.5, .33, .24];
      const cbox = (x0, x1, y0, y1, z0, z1, c) => CB.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, sx: x1 - x0, sy: y1 - y0, sz: z1 - z0, c: c || CONC });
      const solid = (x0, x1, z0, z1, top, y0, c, o) => { cbox(x0, x1, y0, top, z0, z1, c); return block(x0, x1, z0, z1, top, o); };
      /* the dam: a wall with a road on it, a slot for the ladder at the west end and a spillway at the east */
      solid(-66, -48, DZ0, DZ1, CREST, 5); solid(-41.6, 30.4, DZ0, DZ1, CREST, -9); solid(43.2, 66, DZ0, DZ1, CREST, 5); solid(30.4, 43.2, DZ0, DZ1, 11.9, -2);
      for (const [x0, x1] of [[-48, -41.6], [30.4, 43.2]]) { addPlat({ x0, x1, z0: DZ0, z1: DZ1, y: CREST }); cbox(x0, x1, 14.3, CREST, DZ0, DZ1, CONC2); }
      cbox(36.3, 37.3, 11.9, 14.3, DZ0, DZ1); cbox(-66, 66, CREST, CREST + .03, DZ0 + .5, DZ1 - .5, [.36, .36, .38]);
      const rail = (x0, x1, z) => { block(x0, x1, z - .12, z + .12, CREST + .95, { low: true, noCam: true, bot: CREST - .3 }); cbox(x0, x1, CREST + .86, CREST + .95, z - .05, z + .05, STEEL); cbox(x0, x1, CREST + .42, CREST + .48, z - .03, z + .03, STEEL); const n = Math.max(1, Math.round((x1 - x0) / 3.2)); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); cbox(x - .05, x + .05, CREST, CREST + .9, z - .05, z + .05, STEEL); } };
      rail(-66, -60.2, DZ0 + .12); rail(-49.6, 66, DZ0 + .12); rail(-66, -58.4, DZ1 - .12); rail(-48.8, 2, DZ1 - .12); rail(10, 45.6, DZ1 - .12); rail(55.2, 66, DZ1 - .12);
      for (let y = 2; y < 15; y += 3.2) { cbox(-41.6, 30.4, y, y + .08, DZ1, DZ1 + .04, CONC2); cbox(-66, 66, y, y + .08, DZ0 - .04, DZ0, CONC2); }
      for (let i = 0; i < 46; i++) { const x = rr(-40, 29), l = rr(2, 9); if ((x > -27 && x < -3 && l > 6.5) || (x > 1 && x < 11)) continue; cbox(x, x + rr(.15, .5), 15 - l, 14.9, DZ1, DZ1 + .03, [.57, .57, .53]); }
      for (const x of [-30.4, 12.6, 25.6]) CB.push({ x, y: 6.4, z: DZ1 + .95, sx: 1.3, sy: 17.6, sz: 1.5, rx: -.105, c: CONC2 });
      for (const x of [-44, -30, -16, 22, 34, 50]) { cbox(x - .07, x + .07, CREST, 19, DZ0 + .4, DZ0 + .54, STEEL); cbox(x - .07, x + .07, 18.9, 19, DZ0 + .4, DZ0 + 1.6, STEEL); scene.add(mesh(box, glow(0xffe9c0), x, 18.82, DZ0 + 1.4, .34, .1, .5)); beams.push({ m: beam(x, 18.8, DZ0 + 1.4, .2, 2.6, 3.9, 0xffe2b0, .1), op: .1 }); }
      /* the spillway: gate hoist on the bridge (Dash's perch), a film of water down the chute */
      cbox(39.3, 39.5, CREST, 17.2, -9.1, -8.5, STEEL); cbox(40.9, 41.1, CREST, 17.2, -9.1, -8.5, STEEL); cbox(39.1, 41.3, 17.1, 17.3, -9.2, -8.4, STEEL); cbox(39.9, 40.5, 16.2, 17.1, -9, -8.6, RUST); addPlat({ x0: 39.1, x1: 41.3, z0: -9.3, z1: -8.3, y: 17.3, only: ['swallow'] });
      { const tex = canvasTex(64, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${rr(.15, .6)})`; c.fillRect(rr(0, w), rr(0, h), rr(1, 3), rr(10, 60)); } }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }); tex.repeat.set(5, 3);
        chuteM = new THREE.Mesh(new THREE.PlaneGeometry(12.7, 31.6), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: .7, depthWrite: false })); chuteM.position.set(36.8, 5.72, 9.6); chuteM.rotation.x = -Math.PI / 2 + Math.atan2(12.6, 28.8); chuteM.renderOrder = 1; scene.add(chuteM); }
      /* the powerhouse, the south stair, and the flow paddle in the mouth of Unit 2 */
      solid(-26, -4, DZ1, 6.4, 8, -8, [.67, .66, .63]); cbox(-26, -4, 8, 8.45, 6.2, 6.4, CONC2); cbox(-26, -25.8, 8, 8.45, DZ1, 6.4, CONC2); cbox(-4.2, -4, 8, 8.45, DZ1 + 1.6, 6.4, CONC2); cbox(-23, -19.5, 8, 9.7, -3.6, -1.2, STEEL); cbox(-18.8, -16.6, 8, 9.2, -3.4, -1.4, [.42, .46, .44]);
      for (const x of [-23, -19, -15, -11, -7]) scene.add(mesh(box, glow(0xffd890), x, 4.5, 6.42, 1.7, 2.3, .06)); for (const x of [-20, -10]) scene.add(mesh(cyl, 0x0f1518, x, -.9, 6.28, 2.3, .5, 2.3, Math.PI / 2));
      { const s = sign(['CINDER GORGE', 'UNITS 1 · 2'], 11, 2.1, '#bdb9ac', '#3a4046', 50, HV); s.position.set(-15, 7.02, 6.43); scene.add(s); const p = mesh(box, 0x7f6a3a, -3.96, .9, 2, .06, .8, 1.2); scene.add(p); const ps = sign(['1962', 'A BRIGHTER TOMORROW'], 1.1, .7, '#8a743e', '#2f2a18', 150, HV); ps.position.set(-3.92, .9, 2); ps.rotation.y = Math.PI / 2; scene.add(ps); }
      for (let i = 0; i < 14; i++) { const x = -1.3 - i * .57, y = 15 - (i + 1) * .5; cbox(x - .3, x + .3, y - .1, y, DZ1 + .05, DZ1 + 1.25, STEEL); } CB.push({ x: -5, y: 11.25, z: DZ1 + 1.28, sx: 10.9, sy: .12, sz: .06, rz: Math.atan2(7, 8), c: STEEL }, { x: -5, y: 12.3, z: DZ1 + 1.28, sx: 10.9, sy: .06, sz: .05, rz: Math.atan2(7, 8), c: STEEL });
      paddle = group(mesh(box, 0x55606a, 0, -.7, 0, .1, 1.4, .1), mesh(box, 0xe8b23a, 0, -1.5, 0, 1.3, .9, .08), mesh(box, 0x2a2a2a, 0, -1.5, .05, 1.3, .16, .02)); paddle.position.set(SENSOR[0], -1.2, 6.9); scene.add(paddle); scene.add(mesh(box, 0x55606a, SENSOR[0], -1.1, 6.6, .5, .3, .5));
      for (const [x, y, z] of [[HUT.x0 + 4, 18.9, HUT.z0 + 2.4], [-15, 8.9, 5.6]]) { const m = mesh(sph, glow(0xff3a2a), x, y, z, .28); m.visible = false; scene.add(m, mesh(cyl, 0x2a2a2a, x, y - .3, z, .2, .3, .2)); alarmL.push(m); }
      /* ---- the ladder: two lanes of three pools, walls three above the water so nothing leaps out sideways ---- */
      for (const [z0, z1, top] of [[3.2, 14.4, 5], [12.8, 24, 7], [22.4, 33.6, 9]]) solid(-33.6, -32, z0, z1, top, -7, LADC);
      for (const [z0, z1, top] of [[DZ1, 14.4, 15], [12.8, 24, 13], [22.4, 33.6, 11]]) solid(-49.6, -48, z0, z1, top, top - 6.5, LADC);
      solid(-41.6, -40, DZ1, 14.4, 15, -7, LADC); solid(-41.6, -40, 12.8, 24, 13, 2, LADC); solid(-41.6, -40, 22.4, 25.6, 11, 4, LADC); solid(-41.6, -40, 30.4, 33.6, 11, 4, LADC); solid(-49.6, -32, 32, 36.8, 11, 1, LADC);
      for (const [z0, z1, top] of [[3.2, 14.4, 5], [12.8, 24, 7], [22.4, 36.8, 9]]) { for (let z = z0 + .2; z < z1 - .5; z += 2.75) cbox(-32, -31.78, -5, top - .5, z, z + .5, [.8, .78, .72]); cbox(-33.75, -31.7, top - .28, top + .1, z0, Math.min(z1, 33.6), [.82, .8, .74]); cbox(-32, -31.9, -.3, .55, z0, z1, [.38, .42, .34]); }
      cbox(-32, -31.7, 9, 11.1, 32, 36.8, [.8, .78, .72]);
      const fm = new THREE.MeshBasicMaterial({ color: 0xf4ffff, transparent: true, opacity: .6, depthWrite: false });
      [[-40, -33.6, 3.2, 4.8, 2, 0, -1], [-40, -33.6, 12.8, 14.4, 4, 0, -1], [-40, -33.6, 22.4, 24, 6, 0, -1], [-41.6, -40, 25.6, 30.4, 8, 1, 0], [-48, -41.6, 22.4, 24, 10, 0, 1], [-48, -41.6, 12.8, 14.4, 12, 0, 1]].forEach(([x0, x1, z0, z1, L, fx, fz], i) => {
        solid(x0, x1, z0, z1, L - SILL, L - 8, CONC2); const m = fx ? mesh(box, fm.clone(), x1 + .12, L - 1.05, (z0 + z1) / 2, .22, 2.1, z1 - z0 - .5) : mesh(box, fm.clone(), (x0 + x1) / 2, L - 1.05, fz < 0 ? z0 - .12 : z1 + .12, x1 - x0 - .5, 2.1, .22); m.castShadow = m.receiveShadow = false; m.visible = false; scene.add(m); falls.push({ m, k: i + 1 }); });
      /* gate three at the turn: a stoplog on a bad winch, a key switch on a post */
      stoplogB = block(-41.6, -40, 25.6, 30.4, 11); gateM = group(mesh(box, 0x3f6170, -40.8, 9.35, 28, 1.05, 3.4, 4.75), mesh(box, 0x55606a, -40.8, 10.3, 28, 1.15, .2, 4.8), mesh(box, 0x55606a, -40.8, 8.6, 28, 1.15, .2, 4.8), mesh(box, 0xe8b23a, -40.2, 10.2, 28, .06, .7, 1.6)); scene.add(gateM);
      cbox(-41.1, -40.5, 11, 15.7, 25.2, 25.6, STEEL); cbox(-41.1, -40.5, 11, 15.7, 30.4, 30.8, STEEL); cbox(-41.2, -40.4, 15.4, 15.8, 25.2, 30.8, STEEL); cbox(-40.83, -40.77, 12.6, 15.4, 27.97, 28.03, [.2, .2, .2]);
      winchM = group(mesh(new THREE.CylinderGeometry(1, 1, 1, 16), 0x8a4a2a, 0, 0, 0, .36, 1, .36, 0, 0, Math.PI / 2), mesh(new THREE.CylinderGeometry(1, 1, 1, 16), 0x55606a, -.52, 0, 0, .5, .06, .5, 0, 0, Math.PI / 2), mesh(new THREE.CylinderGeometry(1, 1, 1, 16), 0x55606a, .52, 0, 0, .5, .06, .5, 0, 0, Math.PI / 2), mesh(box, 0xd8493a, .66, .2, 0, .06, .5, .1), mesh(cyl, 0x2a2a2a, .8, .42, 0, .05, .3, .05, 0, 0, Math.PI / 2)); winchM.position.set(-40.8, 11.72, 33); scene.add(winchM, mesh(box, 0x55606a, -41.45, 11.4, 33, .1, .8, .6), mesh(box, 0x55606a, -40.15, 11.4, 33, .1, .8, .6), mesh(box, 0x4a535c, -40.8, 11.06, 33, 1.6, .12, .9)); rod(-40.8, 12.05, 32.9, -40.8, 15.5, 30.6, .025, 0x1e1e1e);
      scene.add(mesh(box, 0x55606a, SWITCH[0], 11.6, SWITCH[2] + 1, .16, 1.2, .16), mesh(box, 0xe8b23a, SWITCH[0], 12.3, SWITCH[2] + 1, .5, .6, .3), mesh(sph, glow(0xff5a3a), SWITCH[0], 12.45, SWITCH[2] + .83, .06));
      /* the headgate where the top pool meets the lake, the wheel that lifts it, and the fish counter nobody staffs */
      headB = block(-48, -41.6, -14.4, DZ0, 14.2); headM = group(mesh(box, 0x3f6170, -44.8, 11.95, -13.6, 6.35, 4.6, 1.5), mesh(box, 0x55606a, -44.8, 13.6, -13.6, 6.4, .25, 1.6), mesh(box, 0x55606a, -44.8, 11.4, -13.6, 6.4, .25, 1.6)); scene.add(headM);
      solid(-49.6, -48, -14.4, DZ0, CREST, 2, LADC); solid(-41.6, -40, -14.4, DZ0, CREST, 2, LADC); cbox(-49.2, -40.4, 17.6, 18, -14.2, -13, STEEL); cbox(-49.2, -48.8, CREST, 17.6, -14.2, -13, STEEL); cbox(-40.8, -40.4, CREST, 17.6, -14.2, -13, STEEL);
      wheelM = group(mesh(new THREE.TorusGeometry(.55, .07, 6, 18), 0xd8493a, 0, 0, 0, 1, 1, 1, Math.PI / 2), mesh(box, 0xd8493a, 0, 0, 0, 1.1, .07, .07), mesh(box, 0xd8493a, 0, 0, 0, .07, .07, 1.1)); wheelM.position.set(WHEEL[0], 16.15, WHEEL[2] - 1.3); scene.add(wheelM, mesh(cyl, 0x55606a, WHEEL[0], 15.55, WHEEL[2] - 1.3, .12, 1.1, .12), mesh(box, 0xe8b23a, WHEEL[0] + .8, 15.5, WHEEL[2] - 1.3, .3, .5, .2));
      g = group(mesh(box, 0x8d9a94, 0, 1.1, 0, 1.7, 2.2, 1.7), mesh(box, 0x55606a, 0, 2.3, 0, 1.9, .14, 1.9), mesh(box, glow(0xffe9b0, .5), .86, 1.3, 0, .04, .8, 1.1), mesh(box, 0x3a4046, .9, .5, 0, .06, .5, 1.3)); g.position.set(-50.7, CREST, -6.5); scene.add(g); addCol(-50.7, -6.5, 1.1, { bot: 14, top: 18 });
      { const s = sign(['FISH COUNT', 'today 0000'], 1.2, .44, '#3a4046', '#e8e2d0', 120, HV); s.position.set(-49.82, CREST + .52, -6.5); s.rotation.y = Math.PI / 2; scene.add(s); }
      /* the notice, posted where only the river can read it */
      { const s = sign(['FISH LADDER CLOSED', 'pending repair order', 'crew scheduled:  TBD'], 4, 2.1, '#a39c86', '#5a1810', 46, HV); s.position.set(-31.72, 1.75, BOARD[1] + .9); s.rotation.y = Math.PI / 2; scene.add(s); }
      /* ---- the control room: four glass walls, a desk, a cardigan ---- */
      { const H = HUT, top = 18.2, wallC = [.8, .78, .7], gl = new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide });
        const tops = [], w = (x0, x1, z0, z1) => { block(x0, x1, z0, z1, top, { noCam: true }); cbox(x0, x1, CREST, 16.05, z0, z1, wallC); tops.push(mesh(box, 0xcfc9b4, (x0 + x1) / 2, (17.75 + top) / 2, (z0 + z1) / 2, x1 - x0, top - 17.75, z1 - z0)); const lx = x1 - x0 > z1 - z0; scene.add(mesh(box, gl, (x0 + x1) / 2, 16.9, (z0 + z1) / 2, lx ? x1 - x0 : .06, 1.7, lx ? .06 : z1 - z0)); const n = Math.max(1, Math.round((lx ? x1 - x0 : z1 - z0) / 2)); for (let i = 0; i <= n; i++) lx ? cbox(lerp(x0, x1 - .12, i / n), lerp(x0, x1 - .12, i / n) + .12, 16.05, 17.75, z0 + .06, z1 - .06, STEEL) : cbox(x0 + .06, x1 - .06, 16.05, 17.75, lerp(z0, z1 - .12, i / n), lerp(z0, z1 - .12, i / n) + .12, STEEL); };
        w(H.x0, H.x1, H.z0, H.z0 + .3); w(H.x0, H.x1, H.z1 - .3, H.z1); w(H.x0, H.x0 + .3, H.z0, H.z1); w(H.x1 - .3, H.x1, H.z0, -8); w(H.x1 - .3, H.x1, -6.4, H.z1); tops.push(mesh(box, 0xcfc9b4, H.x1 - .15, 17.8, -7.2, .3, .8, 1.6)); cbox(H.x1 - .05, H.x1 + .05, CREST, 17.4, -9.5, -8, [.5, .56, .52]);
        cbox(H.x0 + .3, H.x1 - .3, CREST, CREST + .04, H.z0 + .3, H.z1 - .3, [.42, .3, .26]);
        hutRoof = group(mesh(box, 0x8d9a94, 6, top + .15, -7.2, 8.7, .3, 5.5), mesh(box, 0x6f7a76, 7.6, top + .7, -6.6, 1.6, .8, 1.3), mesh(cyl, 0x55606a, VENT[0], top + .45, VENT[2], .32, .5, .32), mesh(box, 0x2a2a2a, VENT[0], top + .72, VENT[2], .8, .06, .8), mesh(cyl, 0x55606a, 9.4, top + 1.4, -9.1, .03, 2.4, .03), mesh(box, glow(0xfff0c8), 6, top - .04, -7.2, 3.4, .05, 1), ...tops); scene.add(hutRoof); addPlat({ x0: H.x0 - .3, x1: H.x1 + .3, z0: H.z0 - .3, z1: H.z1 + .3, y: top + .3 });
        lamp(6, 17.7, -7.2, 0xffd9a0, 7, 15); hutCamB = block(H.x0 + .5, H.x1 - .9, H.z0 + .5, H.z1 - .5, top);
        block(3.6, 8.2, -6, -5.1, 16, { noCam: true }); cbox(3.6, 8.2, 15.86, 16, -6, -5.1, [.5, .36, .24]); cbox(3.7, 3.9, CREST, 15.86, -5.9, -5.2, [.4, .3, .22]); cbox(7.9, 8.1, CREST, 15.86, -5.9, -5.2, [.4, .3, .22]);
        cbox(4.4, 7.6, 16, 16.7, -5.45, -5.15, [.3, .34, .36]); for (let i = 0; i < 9; i++) scene.add(mesh(box, glow([0x7dff8a, 0xffd24a, 0xff5a3a][i % 3]), 4.7 + i * .33, 16.5 - (i % 2) * .22, -5.47, .1, .1, .02)); scene.add(mesh(box, new THREE.MeshBasicMaterial({ color: 0xfff27a }), 6.9, 16.25, -5.47, .34, .3, .01));
        scene.add(mesh(cyl, 0x3f6a4a, 4.3, 16.22, -5.6, .09, .44, .09), mesh(cyl, 0xd8d4c8, 4.3, 16.47, -5.6, .095, .06, .095), mesh(box, 0x7a3a2a, 7.5, 16.17, -5.75, .5, .32, .26), mesh(cyl, 0x9a9a9a, 7.7, 16.6, -5.75, .012, .55, .012), mesh(box, 0x4a4f58, 5.8, 15.5, -7.9, .7, .1, .7), mesh(box, 0x4a4f58, 5.8, 16, -8.22, .7, .9, .08));
        block(2.3, 3.4, -9.3, -7.5, 17, { noCam: true }); cbox(2.3, 3.4, CREST, 17, -9.3, -7.5, [.5, .55, .52]); for (let i = 0; i < 3; i++) cbox(3.4, 3.43, 15.25 + i * .6, 15.65 + i * .6, -9.2, -7.6, [.42, .47, .44]);
        scene.add(mesh(box, 0xe8b23a, 2.34, 17.75, BTN[2], .08, .34, .5), mesh(cyl, glow(0xff3a2a), 2.42, 17.75, BTN[2], .1, .08, .1, 0, 0, Math.PI / 2), mesh(box, 0x55606a, HOOK[0] + .3, HOOK[1] + .55, HOOK[2], .08, .1, .1));
        { const s = sign(['VERDANT SYSTEMS', 'proud power purchaser'], .9, .36, '#2f7a5a', '#f4f1e2', 52, HV); s.position.set(H.x1 + .07, 16.7, -8.75); s.rotation.set(0, Math.PI / 2, .06); scene.add(s); }
        cbox(2.6, 9.4, 15.9, 16, DZ1, DZ1 + 1.2, CONC2); addPlat({ x0: 2.6, x1: 9.4, z0: DZ1 - .05, z1: DZ1 + 1.2, y: 16, only: ['swallow'] });
        cbox(14.3, 15.5, CREST, 16, -6.6, -5.4, [.55, .42, .28]); cbox(14.6, 15.4, 16, 16.6, -6.5, -5.8, [.5, .38, .26]); cbox(13.2, 14.1, CREST, 15.7, -5.9, -5.2, [.48, .4, .3]); addCol(14.9, -6, .85, { bot: 14.5, top: 16.7 }); }
      /* Dash's lookout, the path camera, the nests under the lip */
      cbox(MAST[0] - .12, MAST[0] + .12, CREST, MAST[1] - .1, MAST[2] - .12, MAST[2] + .12, STEEL); cbox(MAST[0] - .7, MAST[0] + .7, MAST[1] - .14, MAST[1], MAST[2] - .5, MAST[2] + .5, STEEL); addCol(MAST[0], MAST[2], .3); addPlat({ x: MAST[0], z: MAST[2], r: 1.1, y: MAST[1], only: ['swallow'] });
      scene.add(mesh(box, glow(0xfff0d0), MAST[0] + .4, MAST[1] - .3, MAST[2] + .5, .7, .2, .4)); beams.push({ m: beam(MAST[0] + .4, MAST[1] - .3, MAST[2] + .6, .3, 7, 15, 0xfff0d0, .09, .5, .35), op: .09 });
      cbox(-49, -48.6, 13, 17.2, CAMP[1] - .2, CAMP[1] + .2, STEEL); cbox(-52, -48.6, 17, 17.2, CAMP[1] - .1, CAMP[1] + .1, STEEL); camHead = group(mesh(box, 0xe8e2d0, 0, -.2, .25, .34, .3, .7), mesh(cyl, 0x1a1a1a, 0, -.2, .62, .1, .1, .1, Math.PI / 2), mesh(sph, glow(0xff3a2a), .12, -.02, .6, .04)); camHead.position.set(-52, 17, CAMP[1]); camHead.children.forEach(m => m.rotation.x += .5); scene.add(camHead);
      cbox(14, 24, 12.2, 12.4, DZ1, DZ1 + .9, CONC2); addPlat({ x0: 14, x1: 24, z0: DZ1 - .05, z1: DZ1 + .9, y: 12.4, only: ['swallow'] });
      { const nests = [], doors = []; for (let i = 0; i < 26; i++) { const x = 14.4 + (i % 13) * .74 + rr(-.1, .1), y = 13.5 + Math.floor(i / 13) * .62 + rr(-.08, .08), s = rr(.26, .34); nests.push({ x, y, z: DZ1 + .2, sx: s, sy: s * .9, sz: s * .8, c: [rr(.5, .6), rr(.4, .46), rr(.3, .34)] }); doors.push({ x, y: y - .02, z: DZ1 + .2 + s * .72, s: .09 }); } inst(K.SPH, M(0xffffff), nests, { cast: false }); inst(K.SPH, new THREE.MeshBasicMaterial({ color: 0x1a1410 }), doors, { cast: false }); scene.add(mesh(cyl, 0xd8493a, 15.88, 13.38, DZ1 + .5, .1, .02, .1, Math.PI / 2)); }
      [[4, 28], [5, 18.4], [6, 6]].forEach(([k, zc]) => { const F = LEV[k] - DEPTH; for (let y = F + .45; y < LEV[k] + 2.9; y += .5) cbox(-48.12, -47.94, y, y + .07, zc - .35, zc + .35, RUST); ix({ id: 'rungs' + k, at: [-47.2, F + .7, zc], r: 4, label: 'Climb the rungs', quiet: true, when: () => MY.char !== 'salmon' && !player.flying && poolAt(player.x, player.z) === k && player.y < LEV[k] + .6, act: () => { sfx.step(); fade(() => placePlayer(-52, zc)); } }); });
      inst(box, M(0xffffff), CB);
      /* ---- the hub: an eddy, a cottonwood gone gold, a snag over the water ---- */
      { const [wx, wz] = [44.6, 49.4], parts = [tinted(new THREE.CylinderGeometry(.7, 1.25, 6.5, 8, 2, true), mx(0, 3.2, 0, 1, 1, 1, 0, 0, .06), barkCol(0x6a5a48))]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; parts.push(tinted(new THREE.CylinderGeometry(.16, .4, 5, 5, 1, true), mx(Math.cos(a) * 1.7, 7.6, Math.sin(a) * 1.7, 1, 1, 1, Math.sin(a) * .75, 0, -Math.cos(a) * .75), barkCol(0x6a5a48))); }
        for (let i = 0; i < 13; i++) { const a = i * 2.4, r = i < 2 ? 1 : rr(2.4, 5.2); parts.push(tinted(poly(i * 3 + 200), mx(Math.cos(a) * r, rr(8.4, 11.8), Math.sin(a) * r, rr(2.4, 3.5), rr(1.6, 2.2), rr(2.4, 3.5)), leaf3(pick([0xe8b23a, 0xf2c84b, 0xd99a2e, 0xe6a637]), .14))); }
        const m = new THREE.Mesh(buildGeo(parts), VMAT); m.castShadow = m.receiveShadow = true; place(m, wx, wz, -.3); addCol(wx, wz, 1.3); { const ly = heightAt(42.6, 55.6); lamp(42.6, ly + 1.4, 55.6, 0xffd9a0, 9, 20); scene.add(mesh(box, glow(0xffe2b0), 42.6, ly + .32, 55.6, .2, .28, .2), mesh(cyl, 0x3a2d24, 42.6, ly + .5, 55.6, .14, .06, .14), mesh(cyl, 0x3a2d24, 42.6, ly + .12, 55.6, .14, .1, .14)); }
        rod(43.4, 1.5, 52.2, 36.2, .95, 54.6, .24, 0x8a7a66); rod(39, 1.2, 53.6, 38.4, 2.4, 52.4, .09, 0x8a7a66); addPlat({ x: 36.4, z: 54.5, r: .8, y: 1.2, only: ['swallow'] }); }
      hum = npc('hum', mkSalmon({ s: 1.14, back: 0x6f8088, flank: 0xd9929e, belly: 0xeef0ee, fin: 0x8d9aa2, dark: 0x3a4650, iris: 0xc9c9b0, old: 1 }), HUMP[0], HUMP[1], 2.5, { y: -.74, talk: () => D.hum(), swim: true, reach: 5, noCol: true, barks: ["Back in my second run, this was all rapids.", "Keep circling! Looks organised.", "I've a good feeling. I had one in '09, too.", "Four times. Did I say?"] });
      { const P = [], Nn = [], Cc = [], add = (g, col) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); Nn.push(n[i], n[i + 1], n[i + 2]); Cc.push(...col(n[i + 1], p[i + 2])); } };
        const bodyG = new THREE.SphereGeometry(1, 12, 8); bodyG.rotateX(Math.PI / 2); bodyG.scale(.13, .17, .46); bodyG.computeVertexNormals();
        add(bodyG, (ny, z) => { let c = mix3([.82, .36, .27], [.4, .45, .24], sstep(.1, .55, ny)); c = mix3(c, [.95, .87, .76], sstep(-.2, -.65, ny)); return mix3(c, [.36, .4, .28], sstep(.2, .4, z) * .8); });
        const fin = (m) => { const g = new THREE.ConeGeometry(1, 1, 4); g.applyMatrix4(m); g.computeVertexNormals(); add(g, () => [.62, .27, .22]); }; fin(mx(0, 0, -.53, .03, .27, .2, Math.PI / 2)); fin(mx(0, .2, -.03, .02, .13, .13, -.5));
        const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); const list = [];
        for (let i = 0; i < 280; i++) { schoolD.push({ w: rr(.2, .5), ph: rnd() * TAU, r: rr(5.3, 11), d: rr(.5, 2.4), off: rr(-2.1, 2.1), gap: i * .8 + rr(0, 1.4), s: rr(1.15, 1.7) }); list.push({ x: 31, y: -1, z: 56, c: [rr(.85, 1.1), rr(.8, 1.05), rr(.8, 1.05)] }); }
        school = inst(sg, causticize(new THREE.MeshLambertMaterial({ vertexColors: true })), list, { cast: false }); WORLD.anim.push((dt, t) => tickSchool(t, now())); }
      /* ---- the lake: the debris boom, the drowned road, the gravel at the top ---- */
      { const fl = []; for (let x = -46; x <= 46; x += 2.3) fl.push({ x, y: RES + .06, z: -26 - 3.2 * (1 - (x / 46) ** 2), sx: .34, sy: 1.6, sz: .34, rz: Math.PI / 2, ry: -x * .003, c: Math.round(x / 2.3) % 4 ? [.95, .5, .14] : [.95, .9, .8] }); boomM = inst(cyl, M(0xffffff), fl, { cast: false });
        const bx = 18, bz = -46, by = heightAt(bx, bz); g = group(mesh(cyl, 0x8a8f8c, 0, 1.2, 0, .06, 2.4, .06), mesh(new THREE.CylinderGeometry(1, 1, 1, 8), 0x8a3a30, 0, 2.5, 0, .6, .06, .6, Math.PI / 2, Math.PI / 8), mesh(box, 0x3a3f3c, -1.5, .04, 1, 3.6, .08, 22, 0, .5), mesh(blob(7, 0), 0x4f8a5a, .2, 2.7, 0, .3, .2, .2), mesh(box, 0x6a6f6c, 2.2, .5, -2, .4, 1, .3), mesh(box, 0x8a4a3a, 2.2, 1.1, -2, .5, .3, .7)); { const s = sign(['STOP'], 1, .5, '#8a3a30', '#e8e2d0', 190, HV); s.position.set(0, 2.5, .04); g.add(s); } g.position.set(bx, by - .1, bz); g.rotation.y = .5; scene.add(g);
        ix({ id: 'town', at: [bx, by + 1.8, bz], r: 4.4, label: 'Look', when: () => !S.disc.includes('town'), act: () => discover('town'), col: 0x9fd0ff });
        inst(poly(31), M(0xffffff), scatter(230, 26, (x, z, h) => h < RES - .5 && h > 10 ? { x, y: h + .02, z, sx: rr(.18, .5), sy: rr(.1, .22), sz: rr(.18, .5), ry: rnd() * TAU, c: (() => { const v = rr(.55, .85); return [v * 1.03, v, v * .94]; })() } : 0, 0, -88), { cast: false });
        const rd = new THREE.Mesh(new THREE.CircleGeometry(1, 18), new THREE.MeshLambertMaterial({ color: 0xd8d0bc })); rd.rotation.x = -Math.PI / 2; rd.scale.set(2.6, 1.7, 1); rd.position.set(GRAVEL[0], heightAt(GRAVEL[0], GRAVEL[1]) + .06, GRAVEL[1]); scene.add(rd);
        const sx = GRAVEL[0] - 6.2, sz = GRAVEL[1] + 3.4, sy = heightAt(sx, sz); scene.add(mesh(cyl, 0x8a7a66, sx, (sy + 13.25) / 2, sz, .24, 13.25 - sy, .3), mesh(cyl, 0x8a7a66, sx + .4, 12.6, sz, .08, 1.1, .08, 0, 0, -1)); addPlat({ x: sx, z: sz, r: .7, y: 13.25, only: ['swallow'] });
        ix({ id: 'gravel', at: [GRAVEL[0], 11.7, GRAVEL[1]], r: 6.5, label: () => canUse('leap') ? 'The gravel' : 'See her off', when: () => flag('run') && !flag('done'), act: () => say(D.finale()), col: 0xffb6a0, dy: 1.6 }); }
      /* ---- woods along the rim, gold along the banks ---- */
      { const Tm = treeTemplates(), groups = {}; for (let gx = -124; gx <= 124; gx += 6.4) for (let gz = -124; gz <= 124; gz += 6.4) { const x = gx + rr(-2.6, 2.6), z = gz + rr(-2.6, 2.6), L = land(x, z), h = L[0], wl = z < -8.8 ? RES : TAIL; if (L[1] || Math.hypot(x, z) > 132) continue; let type = null, s = rr(1.7, 2.7);
          if (h > 17 && h < 48 && rnd() < .7) type = 'pine' + (rnd() < .6 ? 0 : 1); else if (h - wl > 1.2 && h - wl < 5 && rnd() < .34 && Math.hypot(x - 44.6, z - 49.4) > 9 && Math.hypot(x - 31, z - 56) > 17 && !(x < -28 && z < 62 && z > DZ1) && !(x > 26 && z < 50 && z > DZ1)) { type = pick(['oak3', 'oak4', 'birch0', 'birch0', 'pine1']); s = rr(1.3, 2); addCol(x, z, .35 * s); }
          if (type) (groups[type] || (groups[type] = [])).push({ x, y: heightAt(x, z) - .25, z, s, sy: s * rr(.9, 1.2), ry: rnd() * TAU, c: [rr(.88, 1.08), rr(.88, 1.06), rr(.86, 1)] }); }
        for (const k in groups) inst(Tm[k], VMAT, groups[k]); inst(Tm.birch1, VMAT, [{ x: GRAVEL[0] - 12, y: heightAt(GRAVEL[0] - 12, GRAVEL[1] - 2) - .2, z: GRAVEL[1] - 2, s: 2.2, ry: 1 }, { x: GRAVEL[0] + 13, y: heightAt(GRAVEL[0] + 13, GRAVEL[1] - 6) - .2, z: GRAVEL[1] - 6, s: 1.8, ry: 2 }]);
        const ok = (x, z, h) => { const wl = z < -8.8 ? RES : TAIL; return !land(x, z)[1] && h - wl > .4 && h - wl < 5; };
        inst(tuftGeo(5, .55, .07, .1), TUFT_MAT(), scatter(2400, 118, (x, z, h) => ok(x, z, h) ? { x, y: h - .03, z, s: rr(.8, 1.8), ry: rnd() * TAU, c: (() => { const c = gCol(x, z, h), k = rr(.95, 1.2); return [c[0] * k, c[1] * k, c[2] * k]; })() } : 0, 0, -6), { cast: false });
        inst(tuftGeo(6, 1.7, .05, .1), TUFT_MAT(), scatter(150, 17, (x, z, h) => h > -.9 && h < .5 ? { x, y: h - .05, z, sx: rr(.6, 1), sy: rr(.7, 1.3), sz: rr(.6, 1), ry: rnd() * TAU, c: [rr(.62, .76), rr(.6, .72), rr(.3, .4)] } : 0, 34, 57), { cast: false });
        inst(poly(77), M(0xffffff), scatter(150, 112, (x, z, h) => { if (land(x, z)[1] || Math.hypot(x - HUMP[0], z - HUMP[1]) < 6 || (x > -27 && x < -3 && z < 44 && z > 0)) return 0; const wl = z < -8.8 ? RES : TAIL; if (h - wl > 4 || h - wl < -5) return 0; const s = rr(.35, 1.5); if (s > .9 && h - wl > -1.2) addCol(x, z, s * .7, { top: h + s }); const v = rr(.42, .62); return { x, y: h + s * .12, z, sx: s, sy: s * rr(.5, .8), sz: s * rr(.7, 1.1), rx: rnd(), ry: rnd() * TAU, c: [v * 1.06, v, v * .96] }; }, 0, -6)); }
      /* the drowned cottonwood hung with lures, in the plunge pool */
      { const [lx, lz] = [10, 13], ly = heightAt(lx, lz); rod(lx - 4, ly + .5, lz - 1, lx + 4.5, ly + 1.1, lz + 1.4, .34, 0x5d5244); const lures = []; for (let i = 0; i < 7; i++) { const bx = lx - 3 + i * 1.1, bz = lz - .7 + i * .34, top = ly + rr(2, 3.4), ox = rr(-.8, .8), oz = rr(-.8, .8); rod(bx, ly + .8, bz, bx + ox, top, bz + oz, .06, 0x5d5244); for (let j = 0; j < 4; j++) { const k = rr(.3, 1); lures.push({ x: bx + ox * k + rr(-.2, .2), y: lerp(ly + .8, top, k) - rr(.1, .4), z: bz + oz * k + rr(-.2, .2), sx: .05, sy: .13, sz: .03, rx: rnd(), ry: rnd() * 3, c: hex(pick([0x7dffb0, 0xff5a4a, 0xffe26a, 0xdfe8ee, 0x6ad0ff, 0xff9ad0])) }); } }
        inst(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0xffffff }), lures, { cast: false }); addCol(lx, lz, 1.2, { top: ly + 1.4 }); ix({ id: 'lures', at: [lx, ly + 2, lz], r: 4.4, label: 'Look', when: () => !S.disc.includes('lures'), act: () => discover('lures'), col: 0x9fd0ff }); }
      /* ---- people ---- */
      opN = npc('op', Critter.human({ shirt: 0xb08a4a, pants: 0x4a4a58, hair: 0x8f8a84, glasses: 1, skin: 0xe2b08a, shoe: 0x3a2d24 }), DESK[0], DESK[1], 0, { y: CREST, noCol: true, turn: false, speed: 2.6, barks: [() => opN.out ? "...thirty-one, thirty-two... no. One, two..." : "...mm.", () => opN.out ? "...is that one float or two floats..." : "...no, Margaret, don't open it...", () => opN.out ? "Boom looks fine. Boom always looks fine." : "*sip*"] }); opN.out = false;
      opTorch = beam(0, 0, 0, .08, 1.6, 15, 0xfff0d0, .16); scene.remove(opTorch); opTorch.position.set(.3, 1.25, .35); opTorch.rotation.set(-1.2, 0, 0); opN.c.g.add(opTorch);
      opN.tick = (dt, t, st) => { const idle = !opN.goto; st.hold = opN.out && idle ? 1 : 0; st.down = !opN.out && idle; if (idle) opN.g.rotation.y += angDiff(opN.out ? Math.PI + Math.sin(t * .33) * .55 : 0, opN.g.rotation.y) * Math.min(1, dt * 4); };
      guard = npc('guard', Critter.human({ shirt: 0x2f3b52, vest: 0xe6e23a, pants: 0x262b3c, hat: 'cap', hatCol: 0x262b3c, hair: 0x4a2f22, bun: 1, skin: 0xb9825a }), -1, -8.8, 0, { y: CREST, noCol: true, turn: false, barks: ["...cherry, cherry, lemon. Ugh.", "All quiet.", "Sixteen laps to coffee.", "...who designs a level with no pears..."] });
      { const b = beam(0, 0, 0, .08, 1.7, 10, 0xfff0d0, .2); scene.remove(b); b.position.set(.3, 1.2, .35); b.rotation.set(-.95, 0, 0); guard.c.g.add(b); guard.torch = b; gPhone = mesh(box, glow(0xbfe0ff), 0, 1.25, .34, .16, .26, .02); gPhone.visible = false; guard.c.g.add(gPhone); }
      guard.tick = (dt, t, st) => { st.speed = gp.mv ? 2.4 : 0; st.hold = gp.ph ? 2 : 1; st.down = !!gp.ph; gPhone.visible = !!gp.ph; guard.torch.visible = !gp.ph && moodNow.lamps > .3; };
      guardW = watcher({ at: () => { guardW.flat = gp.y; return [gp.x, gp.y, gp.z, gp.yaw]; }, range: 9, fov: .55, dy: 2.5, rate: 1.3, when: () => !!gp.see, caught: () => caught('guard') });
      camW = watcher({ at: () => [CAMP[0], pathH(CAMP[1]), CAMP[1], Math.sin(now() * TAU / 7) * .85], range: 8.5, fov: .5, dy: 3, rate: 2, when: () => S.st <= 1, caught: () => caught('cam') });
      opW = watcher({ at: () => [DESK[0], CREST, DESK[1], 0], range: 6.5, fov: 3.15, dy: 1.6, rate: 2.2, cone: false, when: () => S.st <= 1 && !opOut() && !opN.goto, caught: () => caught('op') });
      /* ---- the brass key, and everything a paw, a nose or a wing can do ---- */
      { const brass = K.mat(0xe8c15a, { glow: .3, rim: .4 }), km = group(mesh(new THREE.TorusGeometry(.2, .055, 6, 14), brass, 0, .2, 0), mesh(box, brass, 0, -.25, 0, .09, .7, .07), mesh(box, brass, .12, -.5, 0, .2, .09, .07), mesh(box, brass, .1, -.32, 0, .16, .08, .07), mesh(box, 0xd8493a, -.1, .02, .03, .16, .22, .02));
        keyC = carriable({ id: 'key', at: HOOK.slice(), mesh: km, label: 'the brass key', skill: 'paws', heavy: true, lift: .36, r: 2.6, no: { swallow: "It weighs four of you. Keys are Fitz's department.", salmon: "No hands. It has never once come up before tonight." }, onPick: () => { if (S.js === 1) step(2); } });
        keyC.ix.when = () => !MY.hold && carryFree(keyC) && S.st === 1 && S.js >= 1 && S.js <= 2; }
      ix({ id: 'switch', at: [SWITCH[0], 11, SWITCH[2]], r: 2.6, label: 'Turn the key', when: () => holding('key') && S.st === 1 && S.js === 2, act: () => { consume('key'); step(3); }, col: 0xff9a5a });
      ix({ id: 'ram', at: SENSOR, r: 3.6, label: 'Ram the paddle', when: () => S.st === 1 && !S.js && canUse('current'), act: () => { burst(SENSOR[0], SENSOR[1], SENSOR[2], 9, 0xeaffff, .4); startJob(); }, col: 0xff9a5a });
      const signal = () => { if (!canStart()) return startJob(); toast('You give the signal. Far below, something large turns into the outflow and does not slow down.', 5000); startJob(); };
      ix({ id: 'signal', at: [NOOK[0], CREST, NOOK[1]], r: 2.3, label: 'Signal Vera: go', when: () => S.st === 1 && !S.js && !isPlayed('salmon'), act: signal, col: 0xff9a5a });
      ix({ id: 'signal2', at: [8.2, 18.5, -6.2], r: 2, label: 'Signal Vera: go', when: () => S.st === 1 && !S.js && !isPlayed('salmon') && canUse('flit'), act: signal, col: 0xff9a5a });
      ix({ id: 'vent', at: VENT, r: 1.9, label: 'In through the vent', when: () => canUse('flit') && !inHut(player), act: () => { player.flying = false; sfx.whoosh(); fade(() => placePlayer(BTN[0], BTN[2], BTN[1])); } });
      ix({ id: 'ventOut', at: [BTN[0] + .5, 17, BTN[2] + .5], r: 1.5, label: 'Back out the vent', quiet: true, when: () => canUse('flit') && inHut(player), act: () => { sfx.whoosh(); fade(() => placePlayer(VENT[0] + 1.4, VENT[2] + .6, VENT[1])); } });
      station({ id: 'button', at: BTN, r: 1.3, skill: 'flit', label: 'Permit button · Dash', dy: 1.2, when: () => S.st === 1 && S.js >= 1 && S.js <= 3 });
      station({ id: 'wheel', at: WHEEL, r: 1.8, skill: 'paws', label: 'Valve wheel · Fitz', when: () => S.st === 1 && S.js === 3 });
      station({ id: 'winch', at: WINCH, r: 1.8, skill: 'paws', label: 'Winch · Fitz', when: () => S.st === 1 && S.js === 4 });
      station({ id: 'decoy', at: DECOY, r: 1.5, skill: 'wing', label: 'Decoy · Dash', when: () => S.st === 1 && S.js === 4 });
      /* casing the joint: each piece of intel can be reached from anybody's own element, and is done by whoever it belongs to */
      const got = (k) => S.clues.includes(k);
      ix({ id: 'sensor', at: SENSOR, r: 3.8, label: 'Look', when: () => !got('sensor'), act: () => needs('current', () => say(D.sensor), { call: "The outflow shoves you back like a bouncer.", npc: PRE.sensor }) });
      ix({ id: 'sensorUp', at: [-15, 31], float: true, r: 4.6, label: 'Peer up the outflow', when: () => !got('sensor') && !canUse('current'), act: () => needs('current', () => say(D.sensor), { call: "The outflow shoves you back like a bouncer. Only Vera swims up that.", npc: PRE.sensor }) });
      ix({ id: 'ladder', at: [WINCH[0], 11, WINCH[2] - .5], r: 3, label: 'Case the ladder', when: () => !got('ladder'), act: () => needs('paws', () => say(D.ladder), { call: "It's all latches and handles up here. That is paw work.", npc: [N("You look at a winch, a slot and a post with a keyhole in it. They look back. Then Fitz is there, already holding a part of it.")] }) });
      ix({ id: 'ladderV', at: [-38.4, 5.1, 28], r: 3.6, label: 'Nose the gate', when: () => !got('ladder') && canUse('leap'), act: () => needs('paws', () => say(D.ladder), { call: "Steel. You could nose it all night. It wants paws, up on the deck.", npc: [N("You put your nose to the steel. It does not care. Then Fitz's face appears over the rail far above, upside down and already delighted.")] }) });
      ix({ id: 'guard', at: MAST, r: 2.8, label: 'Time the guard', when: () => !got('guard'), act: () => needs('eyes', () => { player.scoutT = 5; say(D.guard); }, { call: "It would take a clock, and somebody who never loses count." }) });
      ix({ id: 'guardUp', at: [17, 15], float: true, r: 4.8, label: 'Watch the crest from below', when: () => !got('guard') && !canUse('eyes'), act: () => needs('eyes', () => say(D.guard), { call: "From down here it's a torch going back and forth. Timing it wants wings, and a clock.", npc: PRE.guard }) });
      ix({ id: 'room', at: LEDGE, r: 2.6, label: 'Look in the window', when: () => !got('room'), act: () => needs('flit', () => say(D.room())) });
      ix({ id: 'roomUp', at: [8, 3.4], float: true, r: 4.4, label: 'Look up at the lit window', when: () => !got('room') && !canUse('flit'), act: () => needs('flit', () => say(D.room()), { call: "A lit window, twelve metres up a wall. That is a job for wings.", npc: PRE.room }) });
      ix({ id: 'board', at: BOARD, float: true, r: 4.6, label: 'Read the notice', when: () => !got('board'), act: () => say(D.board()) });
      /* finds */
      ix({ id: 'sticker', at: [HUT.x1 + .9, CREST, -8.9], r: 2.2, label: 'Look', when: () => !S.disc.includes('sticker'), act: () => discover('sticker'), col: 0x9fd0ff });
      ix({ id: 'counter', at: [-48.6, 14.1, -6.5], r: 4.3, label: 'Look', when: () => !S.disc.includes('counter'), act: () => discover('counter'), col: 0x9fd0ff });
      ix({ id: 'nests', at: [19, 12.4, DZ1 + .45], r: 3, label: 'Look', when: () => !S.disc.includes('nests'), act: () => discover('nests'), col: 0x9fd0ff });
      ix({ id: 'plaque', at: [-2.3, 2], float: true, r: 3.6, label: 'Look', when: () => !S.disc.includes('plaque'), act: () => discover('plaque'), col: 0x9fd0ff });
      /* the getaway: forty feet of wet concrete */
      { const sl = { s: 0, at(dt) { this.s += dt * (5 + this.s * .4); const s = this.s; if (s > 41) return null; let x = SLIDE[0], y, z; if (s < 3) { z = lerp(SLIDE[2], DZ1 + .6, s / 3); y = lerp(CREST + .2, chuteY(DZ1 + .6) + .1, (s / 3) ** 2) + Math.sin(s / 3 * Math.PI) * 1.2; } else { z = DZ1 + .6 + (s - 3) * .917; y = Math.max(chuteY(z), TAIL - .2) + .08; } const k = sstep(3, 9, s); x += Math.sin(s * .5) * 1.7 * k; if (Math.random() < dt * 16) puff(x + rr(-.5, .5), y + .3, z - .6, rr(-1, 1), rr(1, 2.4), rr(-1, 0), .6, 0xeaffff, rr(.4, .8)); return [x, y, z, Math.cos(s * .5) * .32 * k]; } };
        ix({ id: 'slide', at: SLIDE, r: 2.4, label: 'Slide the spillway', when: () => canUse('slide'), col: 0xff9a5a, act: () => { sl.s = 0; sfx.whoosh(); ride({ at: (dt) => sl.at(dt), anim: 0, leave: false, onEnd: (fin) => { sfx.splash(); burst(player.x, TAIL, player.z, 12, 0xeaffff, .5); if (fin && !flag('slid')) { setFlag('slid'); bubble(flag('run') ? "Rule nine: never leave the way you came in." : "Rule four: if they build you a slide, it's rude not to.", player.g, 4200); } } }); } }); }
      lamp(-30, 19.5, -10.8, 0xffe2b0, 16, 30); lamp(22, 19.5, -10.8, 0xffe2b0, 16, 30); lamp(-15, 12, 11, 0xcfe0ff, 30, 36); lamp(-44, 16.5, 30, 0xffe2b0, 13, 28); lamp(-46, 19.5, 2, 0xffe2b0, 12, 28); lamp(36.8, 8, 12, 0xcfe0ff, 16, 28);
    }
  });

  /* four hundred salmon: a slow circle in the eddy until the ladder runs, then a line up the stairs, then the lake */
  const _d = new THREE.Object3D();
  function tickSchool(t, tm) {
    if (!school) return; const run = S && flag('run'), el = run ? tm - S.rt : -1; _d.rotation.order = 'YXZ';
    for (let i = 0; i < schoolD.length; i++) { const f = schoolD[i], s = run ? el * 7 - f.gap : -1; let x, y, z, yaw, pitch = 0;
      if (s < 0) { const a = t * f.w + f.ph, r = f.r * (run ? clamp(1 + s * .015, .45, 1) : 1); x = 31 + Math.cos(a) * r; z = 56 + Math.sin(a) * r * .8; y = Math.max(heightAt(x, z) + .2, -.03 - f.d * .13) + Math.max(0, Math.sin(t * .9 + f.ph * 7) - .93) * 3.2; yaw = Math.atan2(-Math.sin(a), Math.cos(a) * .8); }
      else if (s < WAYL - 3) { const p = wayAt(s, .1 + f.d * .14), a = wayAt(s - 1.3, 0), b = wayAt(s + 1.3, 0), lat = f.off * (s < WAYD[3] - 6 || s > WAYD[17] + 4 ? 3 : 1); yaw = Math.atan2(b[0] - a[0], b[2] - a[2]); x = p[0] + Math.cos(yaw) * lat; z = p[2] - Math.sin(yaw) * lat; y = p[1]; pitch = p[4]; }
      else { const a = t * f.w * .7 + f.ph, r = 3 + f.r * 1.5; x = Math.cos(a) * r * 1.5; z = -70 + Math.sin(a) * r; y = Math.max(heightAt(x, z) + .2, RES - .03 - f.d * .13) + Math.max(0, Math.sin(t * .9 + f.ph * 7) - .93) * 3.2; yaw = Math.atan2(-Math.sin(a) * 1.5, Math.cos(a)); }
      _d.position.set(x, y, z); _d.rotation.set(-pitch, yaw + Math.sin(t * 7 + i) * .13, 0); _d.scale.setScalar(f.s); _d.updateMatrix(); school.setMatrixAt(i, _d.matrix); }
    school.instanceMatrix.needsUpdate = true;
  }
})();
