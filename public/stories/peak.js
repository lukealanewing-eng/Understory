'use strict';
/* Field Notes Five: Cold Case.
   First snow on Marmot Ridge. The pikas' haypiles are gone, Stony Creek has stopped under its ice, and the
   mountain has put a wolverine on trial for it. Three animals nobody asked are his counsel.
   Thistle works the talus and the floor of the court, Slip works under the snow, Bartleby works the cliffs.
   The formula is a courtroom defence: investigate, cross-examine, investigate again. */
(() => {
  const C = Critter;
  /* places */
  const BENCH = [4, 16.5], COURT = [4, 22], STAND = [-1.5, 23.5], DOCK = [11.5, 21.5], EXH = [6.6, 24.2], GONG = [16, 15.5];
  const GUN = [-22, 2], JUMP = [-33, -7], BALL0 = [-3, 9.5], HOLLOW = [-21.5, -17.5], MOUTH = [-25.3, -14.4], TREAD = [-29.5, -12], PILE = [-30.5, -4.5];
  const PUMP = [34, 10], GATE = [34, 17], LOGAT = [34, 12.9], CATX = 23;
  const TRAIL = [18.5, 5], CLIFF = [56.6, -13], CACHE = [75, -14];
  const LIFT = { x: -64, z0: 64, z1: -72, n: 7, sp: 7.5 }, SUMMIT = [-57.5, -74], MAP = [-55, -69.5], LODGE = [-42, 84];
  const CAM = [-14, 45], MARK = [-14, 39.6], BOX = [-9.6, 47.4], WAIT = [1, 36.5], PAST = [-27, 41], BALE = [-27.5, -9];
  const runX = (z) => -44 + 6 * Math.sin(z * .03);
  const CREEK = [[36, -132], [38, -70], [45, -34], [42, -4], [45, 12], [49, 30], [44, 62], [47, 132]];
  const cliffX = (z) => 59 + 3 * Math.sin(z * .05);
  const dTo = (x, z, p) => Math.hypot(x - p[0], z - p[1]);
  const onRun = (x, z) => sstep(14, 9.5, Math.abs(x - runX(z))) * sstep(-86, -76, z) * sstep(80, 70, z);
  const talus = (x, z) => sstep(1.15, .7, ((x + 16) / 17) ** 2 + ((z + 18) / 12) ** 2);
  const creekD = (x, z) => polyDist(x, z, CREEK);
  const inPump = (x, z, m) => Math.abs(x - PUMP[0]) < 5 + (m || 0) && Math.abs(z - PUMP[1]) < 5 + (m || 0);
  const inCage = (x, z, m) => Math.abs(x - BOX[0]) < 1.9 + (m || 0) && Math.abs(z - BOX[1]) < 1.9 + (m || 0);
  function hRaw(x, z) {
    const base = 15 - z * .15 + sstep(-58, -108, z) * 17;
    let h = base + (fbm(x * .02 + 5, z * .02 + 9, 3) - .44) * 7 + (vnoise(x * .16 + 2, z * .16) - .5) * .55;
    h = lerp(h, base, Math.max(onRun(x, z), sstep(7, 3.5, Math.abs(x - LIFT.x)) * sstep(LIFT.z0 + 12, LIFT.z0 + 4, z)));
    { const d = dTo(x, z, JUMP), k = sstep(6.4, 4.2, Math.abs(x - JUMP[0])) * (z < JUMP[1] + 4.5 ? sstep(JUMP[1] - 7, JUMP[1] + 4, z) : sstep(JUMP[1] + 6.4, JUMP[1] + 4.6, z)); h = lerp(h, base, sstep(13, 8, d) * (1 - onRun(x, z))); h += k * 2.3; }
    h += talus(x, z) * sstep(8, 12, dTo(x, z, JUMP)) * (vnoise(x * .45 + 7, z * .45) - .25) * 1.5;
    h = lerp(h, 12, sstep(17, 10.5, dTo(x, z, COURT)));
    h = lerp(h, 13.4, sstep(8.6, 6.4, Math.max(Math.abs(x - PUMP[0]), Math.abs(z - PUMP[1]))));
    h = lerp(h, 8.3, sstep(9, 5, dTo(x, z, [CAM[0] + 1, CAM[1]])));
    h = lerp(h, 2.6, sstep(17, 11, dTo(x, z, LODGE)));
    h = lerp(h, 30.2, sstep(11, 6, dTo(x, z, [-60, -74])));
    h -= 2.8 * sstep(6.5, 2, creekD(x, z));
    h += sstep(cliffX(z) - .3, cliffX(z) + 1.1, x) * 11 - sstep(84, 122, x) * 44;
    return h;
  }
  const SN = { a: [.8, .86, .98], b: [.93, .93, .94], sh: [.58, .67, .9], run: [.87, .91, .98], rock: [.4, .39, .42], rock2: [.5, .47, .46], ice: [.56, .74, .88], ice2: [.78, .89, .96], tramp: [.74, .79, .91], dirt: [.5, .46, .42] };
  function gCol(x, z, h) {
    let c = mix3(SN.a, SN.b, sstep(.3, .62, fbm(x * .045 + 3, z * .045 + 9, 3)));
    c = mix3(c, SN.sh, sstep(.52, .8, vnoise(x * .09 + 40, z * .09)) * .55);
    const r = onRun(x, z); if (r > 0) { const k = Math.floor((x + 130) / 1.4773) % 2 ? 1 : .92; c = mix3(c, [SN.run[0] * k, SN.run[1] * k, SN.run[2] * k], r); }
    const ct = sstep(4.4, 3, Math.abs(x - CATX)) * sstep(-20, -15, z) * sstep(42, 37, z); if (ct > 0) { const k = Math.floor((x + 130) / 1.4773) % 2 ? .98 : .88; c = mix3(c, [SN.run[0] * k, SN.run[1] * k, SN.run[2] * k], ct); }
    c = mix3(c, SN.tramp, sstep(12, 5, dTo(x, z, COURT)) * .8);
    const tl = talus(x, z) * sstep(7, 11, dTo(x, z, JUMP)); if (tl > 0) c = mix3(c, vnoise(x * .7, z * .7) > .5 ? SN.rock : SN.rock2, tl * sstep(.3, .55, vnoise(x * .33 + 9, z * .33)) * .85);
    const sl = Math.abs(hRaw(x + .8, z) - hRaw(x - .8, z)) + Math.abs(hRaw(x, z + .8) - hRaw(x, z - .8)); if (sl > 2.3 && dTo(x, z, JUMP) > 12) c = mix3(c, vnoise(x * .5, h * .9) > .5 ? SN.rock : SN.rock2, sstep(2.3, 3.6, sl) * .9);
    const cd = creekD(x, z); if (cd < 4.2) c = mix3(c, vnoise(x * .6, z * .6) > .55 ? SN.ice2 : SN.ice, sstep(4.2, 2.6, cd));
    if (inPump(x, z, 1)) c = mix3(c, SN.dirt, .55);
    const m = .93 + vnoise(x * .37, z * .37) * .14; return [c[0] * m, c[1] * m, c[2] * m];
  }
  const snowy = (x, z) => creekD(x, z) > 3 && dTo(x, z, BENCH) > 4.6 && dTo(x, z, HOLLOW) > 5.5;

  /* ---------------- the cast ---------------- */
  function mkPika(o) {
    o = o || {}; const c = C.quad({ h: .66, L: .3, R: .23, leg: .09, legR: .055, head: .265, coat: o.coat || 0xb48e62, belly: 0xecdcbc, bib: 0xecdcbc, muzzle: 0xf4e8d0, sock: 0xdcc6a0, nose: 0x4a3028, ear: 'round', earS: 1.3, earOut: o.ear || 0x9c7a50, earIn: 0xf2b8a8, tail: 'stub', tailTip: o.coat || 0xb48e62, eye: .074, snout: .1, stride: .9, gait: 1.7, sit: 1 });
    if (!o.plain) { const sprig = C.grp(.05, -.12, .3, C.limb(C.mat(0x7f9c48), .011, .2, 0, 0, 0, 0, 0, 1.25), C.ball(C.mat(0xf2cf4a), .2, .07, 0, .04), C.ball(C.mat(0xfff6dc), .15, .09, .03, .028), C.ball(C.mat(0x8fb050), .1, .06, -.02, .05, .02, .03)); c.head.add(sprig); c.sprig = sprig; const base = c.anim; c.anim = (dt, t, st) => { base(dt, t, st); sprig.rotation.z = Math.sin(t * 14) * .12 * (st.talk || 0) + c.fl * .3; sprig.rotation.x = c.actT * -.6; }; }
    return c;
  }
  function mkErmine() {
    const c = C.quad({ h: .78, L: .8, R: .15, leg: .12, legR: .05, head: .215, neck: .1, coat: 0xf1ebdd, belly: 0xfffaf0, muzzle: 0xfffaf0, sock: 0xfffaf0, nose: 0x3a2428, ear: 'round', earS: .78, earOut: 0xe8dfcc, earIn: 0xf0a8a8, tail: 'bush', tailCol: 0xf1ebdd, tailTip: 0x1e1a18, eye: .058, snout: .11, stride: 1, gait: 1.5, collar: 0xd8493a, senseUp: 0 });
    c.head.add(C.part(new THREE.TorusGeometry(.215 * .66, .215 * .2, 8, 18), C.mat(0xd8493a), 0, -.215 * .66, -.215 * .2, 1, 1, 1, 1.25), C.cone(0xd8493a, .05, -.215 * 1.02, .215 * .5, .05, .13, .03, Math.PI + .5, 0, .2));
    /* a long back that ripples when she runs */
    const base = c.anim; c.anim = (dt, t, st) => { base(dt, t, st); const k = Math.min(1, (st.speed || 0) / 5); c.body.rotation.x += Math.sin(c.ph * 2) * .1 * k; c.body.position.y += Math.abs(Math.sin(c.ph)) * .07 * k; c.tail.rotation.x = -.5 + k * .5 + Math.sin(t * 2.2) * .08; };
    return c;
  }
  function mkGoat() {
    const H = .31, c = C.quad({ h: 1.6, L: .74, R: .37, leg: .42, legR: .09, head: H, neck: .2, coat: 0xeee6d4, belly: 0xfaf5e8, saddle: 0xf7f1e2, bib: 0xfaf5e8, sock: 0x2c2a2e, sockH: .22, nose: 0x2c2426, muzzle: 0xf4ecdc, ear: 'leaf', earS: .62, earIn: 0xf2c4b4, tail: 'stub', tailTip: 0xeee6d4, eye: .074, snout: .17, stride: .7, gait: .85, eyeX: .5 });
    const horn = C.mat(0x2a282c, { rim: .3 }); for (const s of [-1, 1]) { const a = C.grp(s * H * .34, H * .82, -H * .12, C.cone(horn, 0, H * .36, 0, H * .13, H * .78, H * .13), C.cone(horn, 0, H * .82, -H * .09, H * .085, H * .42, H * .085, -.45)); a.rotation.set(-.42, 0, s * -.2); c.head.add(a); }
    const beard = c.beard = C.grp(0, -H * .58, H * .62, C.cone(0xfaf5e8, 0, -H * .22, 0, H * .17, H * .5, H * .13, Math.PI)); c.head.add(beard);
    c.body.add(C.ball(0xf7f1e2, 0, .37 * .7, .74 * .76 * .92, .31, .3, .24));
    for (const [s, f] of [[-1, 1], [1, 1], [-1, 0], [1, 0]]) c.body.add(C.ball(0xf7f1e2, s * .2, .2, f ? .52 : .04, .14, .2, .15));
    const base = c.anim; c.anim = (dt, t, st) => { base(dt, t, st); beard.rotation.x = c.fl * .5 + Math.sin(t * 9) * .12 * (st.talk || 0) + Math.sin(t * 5) * .1 * (c.idle > 2 ? 1 : 0); beard.rotation.z = Math.sin(t * 5.2) * .08 * (c.idle > 2 ? 1 : 0); if (st.cling) c.body.rotation.x = -.5; };
    return c;
  }
  function mkGulo() {
    const c = C.quad({ h: 1.3, L: .86, R: .44, leg: .2, legR: .12, head: .4, coat: 0x4c3828, belly: 0x3a2a1e, bib: 0xe2c690, cap: 0x8a6c48, muzzle: 0x33241a, nose: 0x15100e, mask: 0x2a1c14, sock: 0x2a1c14, ear: 'round', earS: .62, earOut: 0x3a2a1e, earIn: 0x6a4c38, tail: 'bush', tailCol: 0x3e2c20, tailTip: 0x2a1c14, iris: 0xd9a22e, eye: .082, snout: .2, stride: .6, gait: .8, sit: 1 });
    for (const s of [-1, 1]) c.body.add(C.ball(0xc9a468, s * .34, .44 * .78 + .02, .22, .14, .12, .44, 0, 0, s * .3));
    const base = c.anim; c.anim = (dt, t, st) => { base(dt, t, st); if (st.sad) c.head.rotation.x += .16; };
    return c;
  }
  function mkMarmot(o) {
    o = o || {}; const H = .34, c = C.quad({ h: .98, L: .46, R: .37, leg: .12, legR: .09, head: H, coat: o.coat || 0xa39480, saddle: o.saddle || 0xd9d4c8, belly: o.belly || 0xc8ae84, muzzle: 0xeee6d6, nose: 0x3a2a24, sock: 0x4a3c30, ear: 'round', earS: .5, earIn: 0x7a6250, tail: 'bush', tailCol: o.coat || 0x8c7c68, tailTip: 0x5a4c3e, eye: .064, snout: .13, stride: .6, teeth: 1, sit: 1 });
    if (o.judge) { const cap = c.cap = C.grp(0, H * .7, -H * .1, C.cone(0x3f5f9a, 0, H * .5, 0, H * .62, H * 1.1, H * .62), C.ball(0xf4f1e6, 0, H * .02, 0, H * .7, H * .16, H * .7)), tip = c.capTip = C.grp(0, H * 1.02, 0, C.cone(0x3f5f9a, 0, H * .2, 0, H * .2, H * .5, H * .2), C.ball(0xfffdf4, 0, H * .5, 0, H * .19)); tip.rotation.z = 1.5; cap.add(tip); cap.rotation.z = -.16; c.head.add(cap);
      for (const s of [-1, 1]) c.head.add(C.part(new THREE.TorusGeometry(H * .26, H * .03, 6, 16), C.mat(0xd8b24a, { rim: 0 }), s * H * .44, H * .02, H * .92, 1, 1, 1, 0, s * .34));
      c.doze = 0; const base = c.anim; c.anim = (dt, t, st) => { const want = st.talk || st.awake ? 0 : Math.sin(t * .21 + 1) > -.25 ? 1 : 0; c.doze = C.lp(c.doze, want, Math.min(1, dt * (want ? .8 : 5))); st.sleep = c.doze > .55; base(dt, t, st); c.head.rotation.x += c.doze * (.42 + Math.sin(t * 1.3) * .07); tip.rotation.z = 1.5 + Math.sin(t * 1.3) * .12 * c.doze + c.fl * .4; c.body.scale.y = 1 + Math.sin(t * 1.3) * .03 * c.doze; }; }
    if (o.sentry) { c.head.add(C.ball(0x6a4c2c, 0, H * .52, -H * .06, H * .78, H * .5, H * .76), C.cone(0x5a3e24, 0, H * 1.04, -H * .06, H * .1, H * .26, H * .1)); const base = c.anim; c.anim = (dt, t, st) => { base(dt, t, st); c.body.rotation.x -= .28; c.head.rotation.x += .2; }; }
    return c;
  }
  function mkHare() {
    const c = C.quad({ h: 1.05, L: .42, R: .28, leg: .2, legR: .075, head: .28, coat: 0xf2ede2, saddle: 0x9a7650, cap: 0x9a7650, belly: 0xfffaf0, bib: 0xfffaf0, muzzle: 0xfffaf0, sock: 0xfffaf0, nose: 0xe08a94, ear: 'point', earS: 1.55, earOut: 0xa8845c, earIn: 0xf2b6b0, earTip: 0x1e1a18, tail: 'stub', tailTip: 0xfffaf0, eye: .07, snout: .1, stride: .9, gait: 1.4, sit: 1 });
    c.body.add(C.ball(0x9a7650, .18, .3, .02, .16, .14, .2), C.ball(0xf2ede2, -.2, .32, .2, .14, .12, .16));
    const base = c.anim; c.anim = (dt, t, st) => { base(dt, t, st); const j = Math.sin(t * 17) * .012 * (1 + (st.talk || 0) * 2); c.body.position.x = j; c.ears.forEach((e, i) => e.rotation.x += Math.sin(t * 3 + i * 2) * .1 - (st.talk || 0) * .3); };
    return c;
  }
  const mkQuoth = () => { const H = .2, c = C.bird({ h: 1.0, coat: 0x24252f, light: 0x33354a, dark: 0x16171e, head: H, body: .25, beak: 0x2c2d36, beakL: .22, beakW: .3, eye: .27, long: 1.35, legCol: 0x2c2d36, leg: .1, turn: .7, swivel: .5 }); for (const s of [-1, 1]) c.neck.add(C.ball(C.mat(0xfffdf4, { rim: 0 }), s * .035, -.02, .2, .03, .075, .012, .25, 0, s * .16)); for (let i = 0; i < 4; i++) c.head.add(C.cone(0x24252f, 0, -H * .5 - i * .012, H * .55 - i * .05, H * .1, H * .34, H * .06, 2.6));
    const base = c.anim; c.anim = (dt, t, st) => { base(dt, t, st); const tk = st.talk || 0; c.wings.forEach((w, i) => w.rotation.z += (i ? 1 : -1) * tk * (.55 + Math.sin(t * 5) * .25)); c.body.rotation.x = -tk * .14; }; return c; };
  const mkPinyon = () => C.bird({ h: .62, coat: 0xb4b8bd, light: 0xd9dbdd, dark: 0x1c1d22, head: .15, body: .165, beak: 0x2a2a2e, beakL: .18, beakW: .2, eye: .29, long: 1.15, legCol: 0x2a2a2e, leg: .07, turn: 1.3, swivel: .9, peck: 1 });
  const mkPtarmigan = () => C.bird({ h: .5, coat: 0xf4f1ea, light: 0xfffdf6, dark: 0xe2ddd0, head: .14, body: .2, beak: 0x2a2a2e, beakL: .07, beakW: .22, eye: .26, legCol: 0xf4f1ea, leg: .04, cap: 0xd8493a, turn: .6 });
  /* the night groomer: a snowcat with a man in it who is thinking about soup */
  function mkCat() {
    const g = new THREE.Group(), red = M(0xc8402c), dk = M(0x26282e), st = M(0x8e979c);
    g.add(mesh(GEO.box, red, 0, 1.25, -.3, 2.5, .9, 3.6), mesh(GEO.box, red, 0, 2.2, .5, 2.2, 1.1, 1.8), mesh(GEO.box, new THREE.MeshBasicMaterial({ color: 0xbfe6f2 }), 0, 2.3, 1.42, 1.9, .7, .04), mesh(GEO.box, 0x9fd0e4, 1.11, 2.3, .5, .04, .7, 1.3), mesh(GEO.box, 0x9fd0e4, -1.11, 2.3, .5, .04, .7, 1.3));
    for (const s of [-1, 1]) { g.add(mesh(GEO.box, dk, s * 1.5, .5, -.1, .95, .95, 4.6), mesh(GEO.cyl, dk, s * 1.5, .5, 2.2, .48, .95, .48, 0, 0, Math.PI / 2), mesh(GEO.cyl, dk, s * 1.5, .5, -2.4, .48, .95, .48, 0, 0, Math.PI / 2)); for (let i = 0; i < 9; i++) g.add(mesh(GEO.box, st, s * 1.5, 1, -2.1 + i * .52, 1, .06, .12)); }
    g.add(mesh(GEO.box, st, 0, .75, 3.3, 4.6, 1.2, .16, -.25), mesh(GEO.box, dk, 0, .8, 2.8, .3, .3, 1), mesh(GEO.cyl, st, 0, .5, -3.2, .42, 4.4, .42, 0, 0, Math.PI / 2), mesh(GEO.box, dk, 0, 1, -2.7, .3, .3, 1.2));
    const lit = new THREE.MeshBasicMaterial({ color: 0xfff2c0 }); g.lights = []; for (const s of [-1, 1]) { const l = mesh(GEO.sph, lit, s * .8, 2.95, 1.3, .2, .2, .12); g.add(l); g.lights.push(l); }
    g.add(mesh(GEO.box, dk, 0, 2.86, 1.2, 2, .12, .2), mesh(GEO.cyl, 0xffa028, 0, 2.95, -.2, .12, .22, .12));
    const s = sign(['SUMMIT GLADES', 'night grooming'], 1.9, .5, '#c8402c', '#fff4e0', 52, 'Helvetica, Arial, sans-serif'); s.position.set(1.262, 1.3, -.3); s.rotation.y = Math.PI / 2; g.add(s);
    const op = C.human({ s: .62, shirt: 0xe8902a, pants: 0x3f4c5e, hat: 'cap', hatCol: 0x2f4f6a, skin: 0xd9a47a, beard: 0x7a5a40 }); op.g.position.set(0, 1.55, .6); g.add(op.g); g.op = op;
    return g;
  }

  /* ---------------- the script ---------------- */
  let ball, gunHead, gunBeam, pileM, treadT, trailT, catG, catLamp, banner, tapeM, creekM, baleM, chairs, liftT = 0, hayM, camPost, camLed, snowLump, dana, gulo, judge, zT = 0, puffT = 0, lateT = 0, edT = 6, flashEl = null, boneM, bitten = false, flashed = false, photoURL = null, camWas = null, gallery = [];
  const D = {};
  D.intro = () => [
    N("The Moot meets at the Bench: a flat rock the glacier put down and never came back for. Every animal on Marmot Ridge that isn't asleep is here. Several that are asleep are here too."),
    L('judge', "Order. Or... what's the other one. Quiet. One of those."),
    L('judge', "The matter of the Mountain against Gulo. The charges: that he took the pikas' haypiles, every blade, and that he did something to Stony Creek. The creek is not available to say what."),
    L('quoth', "The prosecution will show that the accused is large, that he is solitary, and that he was SEEN. I'd rest there, but I do so enjoy the acoustics."),
    L('gulo', "I look like I did it. I always look like I did it."),
    L('judge', "Sentence, if proved: over the pass, before the storm. Nobody would stand up for him, so the court has appointed counsel. Three. I'm told one of you volunteered."),
    L('pika', "I object."), L('judge', "To what?"),
    L('pika', "Generally. And to the weather. Let the record show it is snowing on my client."),
    L('ermine', "Hi! Slip. Stoat. I should say up front that pikas are, professionally, lunch. I've recused my stomach. It's a work thing."),
    L('goat', "I'm the bailiff. I'm also counsel now. I would prefer not to be both. I'll be both."),
    { c: [
      { t: { pika: "Those were MY haypiles. I want whoever really did it.", ermine: "Don't worry, Gulo. I'm very good under pressure. And under snow.", goat: "I've met him on the east cliffs. He was civil. He left the lichen." }, r: [L('judge', { pika: "Counsel is also the victim. The court finds this untidy, and allows it.", all: '' }), L('gulo', { ermine: "I'm not worried. Worry's for animals with a chance.", goat: "You were civil back. You're the only one who didn't run.", all: '' })] },
      { t: "What happens if we lose?", r: [L('judge', "He goes over the pass. In a storm. I don't enjoy it either, but I'll be asleep by then.")] },
      { t: "Has anyone asked him if he did it?", r: [L('quoth', "It hardly seemed necessary."), L('gulo', "No. Nobody's asked."), L('gulo', "I didn't."), L('quoth', "Well, he WOULD say that.")] }] },
    L('judge', "First witness: Burdock, of the north talus sentries. He saw it all. He'll tell you so himself. Counsel may press him, or present things. Things you've found. So go and find things."),
    L('judge', "And be quick. If this runs long the court adjourns until spring. I'm not being dramatic. I'm a marmot."),
    { do: () => { setFlag('met'); toast('<b>Cross-examine</b> at the witness stump. To break a statement you’ll need evidence: start where the haypiles were, <b>north-west, by the new jump</b>.', 10000); } }
  ];
  D.judge = () => !flag('met') ? D.intro()
    : S.st <= 3 && !flag('closed') ? [L('judge', () => pick(["Mm? Yes. Proceed. I was resting my verdict.", "The witness is yours, counsel. Mind the stump, it's load-bearing.", "I'm awake. I'm judicially awake. Go on.", "If you've brought something, present it. If you haven't, go and get something."])), { do: openCourt }]
    : S.st === 4 ? [L('judge', "You want him photographed. By the resort. So that the resort stops itself."), L('judge', "...I've heard worse plans. I've slept through worse plans. The camera's on the edge of the groomed run, south-west. Go on. The court will supervise from here, lying down.")]
    : !flag('done') ? [L('judge', "The creek's talking again. It won't stop. I'd forgotten that about it."), L('judge', "There's a human on the talus with a green rectangle. Go and see what she wants. I'd go myself, but I've started my nap and I intend to see it through.")]
    : [L('judge', () => pick(["Court's adjourned. Until spring. Don't appeal. I'll be unconscious.", "Not guilty. I liked saying it. I may say it again in April, to no one.", "Zzz... overruled... zzz."]))];
  D.gulo = () => !flag('met') ? [L('gulo', "They're about to start. You'll want to hear the old one out. He's slow, but he gets there.")]
    : S.st === 0 ? [L('gulo', "I wasn't at the haypiles. I don't eat hay. I ate a boot once, and it wasn't hay. I'd have noticed."), { c: [{ t: "Where were you last night?", r: [L('gulo', "East. Over the cornice. Eating."), L('gulo', "Nobody saw me. That's sort of the idea, with me.")] }, { t: "Why didn't you say so?", r: [L('gulo', "I did. To the raven. He wrote down 'no alibi.'"), L('quoth', "He had no WITNESSED alibi. I'm scrupulous.")] }, { t: "We'll get you out of this.", r: [L('gulo', "That's kind. You don't have to say it. But it's kind.")] }] }]
    : S.st === 1 ? [L('gulo', "I didn't know snow could be made. I thought it was just something that happened to you.")]
    : S.st === 2 ? [L('gulo', "My tracks go east from here. Over the creek bed, up the cliff with the snow lip. I wasn't hiding them. I've never needed to hide a track. Nobody follows.")]
    : S.st === 3 ? [L('gulo', () => flag('closed') ? "Not guilty. I keep turning it over. It's got no sharp edges." : "That sound by the creek. I've been hearing it all week. I thought it was the mountain's stomach.")]
    : S.st === 4 ? (flag('lure') ? [L('gulo', "The bone's down. I can smell it from here. Tell me when. I'll walk. I won't pose.")] : D.bone())
    : [L('gulo', () => pick(["The elk's still up there. Half. If anybody's short.", "A human looked at me this morning and sat down in the snow. It wasn't fear. I know fear. It was the other one.", "I might stay on this side a while. If that's all right with the court."]))];
  D.bone = () => [L('gulo', "That's the last of the elk. The good end. If I'm walking past a box for it, I want it back after."), L('pika', "It'll be entered as Exhibit D and returned to the witness."), L('gulo', "I'm a witness now."), L('ermine', "You've been promoted!"), { do: () => toast('Carry <b>the elk bone</b> to the mark in front of the camera, <b>south-west</b> on the edge of the run.', 8000) }];
  D.quoth = () => S.st >= 4 ? [L('quoth', () => pick(["I was only ever following the evidence. It's hardly my fault where the witnesses left it.", "I've offered to prosecute the resort. I'm told it would take forty years and I'd need a tie.", "For the record, I always thought he had a kind face. Under the face."]))]
    : [L('quoth', () => pick(["Counsel. Come to concede? No? Pity. I'd prepared a gracious expression.", "Big. Dark. Low. Growls. It isn't complicated. The best cases never are.", "I don't dislike him. I don't dislike anyone. I simply notice when they're guilty.", "Do take your time. The storm's very patient. Oh, wait."]))];
  D.witTalk = (k) => () => ({
    burdock: flag('b1') ? [L('burdock', () => pick(["Two lights on the front. I've amended. I'd like it known I amended promptly.", "I've been a sentry eleven seasons and I whistled at a tractor. Don't tell the north talus."]))] : [L('burdock', "I know what I saw. Big. Dark. Low. You can press me on the stump. I don't crack. I'm load-bearing.")],
    dither: flag('b2b') ? [L('dither', "A snowshoe. I'm a snowshoe hare and I didn't know a snowshoe. I'd like to go and be white somewhere quietly.")] : S.st < 1 ? [L('dither', "I'm not on yet. I'm next. Don't look at me, I'm half done.")] : [L('dither', "I said what I saw. I think. Ask me on the stump. I'm braver on the stump. Slightly.")],
    pinyon: flag('b3') ? [L('pinyon', "Thirty thousand seeds and one pump. That's still a very good average.")] : S.st < 3 ? [L('pinyon', "I'm the third witness. I've been ready since the first. I counted the wait.")] : [L('pinyon', "It's by the bend. You can hear it. I don't need to embroider.")]
  })[k];

  /* ----- testimony ----- */
  D.w1 = [N("Burdock takes the stump the way he takes everything: as a post."),
    L('burdock', "Burdock. North talus sentry. Eleven seasons. I have never blinked on duty. I blink on my own time."),
    L('burdock', "Moonrise. Something big came up off the groomed ground. Dark. Low. Wide as a boulder. Shining eyes. It growled, and it went straight into the haypiles."),
    L('burdock', "By morning there wasn't a blade. I whistled the alarm. Nobody came. Nobody ever comes. That's rather the point of the alarm."),
    L('quoth', "Big. Dark. Low. Growls. I direct the court's attention to the dock, and then I simply stop talking. Devastating."),
    L('gulo', "I am wide. I'll give him wide."),
    L('pika', "Objection. 'Wide as a boulder' is a description of a boulder."),
    L('judge', "Overruled. I think. Was that an objection? I had my eyes closed in a judicial manner."),
    { do: () => { setFlag('t1'); openCourt(); } }];
  D.w2 = [N("The hare comes to the stump sideways, as if hoping it might call somebody else. She is white from the tail to the middle and brown from the middle to the ears."),
    L('dither', "Dither. I'm between coats. Please look at the half you prefer."),
    L('dither', "At first light I went down toward the creek. There were tracks. Big ones, going down to the water. They were on top of the midnight snowfall, so they were made last night, after it snowed. And they were wolverine tracks. I think. I'm fairly sure I think that."),
    L('quoth', "Fresh tracks, on fresh snow, to the scene of the SECOND crime. The creek ran at dusk. It did not run at dawn. Somebody went down in between."),
    L('gulo', "I don't go to the creek. It's all willow. Catches in the fur."),
    L('goat', "Midnight snowfall."), L('goat', "Hm."),
    L('ermine', "He does that. It means something. We find out later."),
    { do: () => { setFlag('t2'); openCourt(); } }];
  D.w3 = [N("Night. The Moot reconvenes by starlight, which the judge says is restful. From the east, down by the creek, comes a sound. Low. Level. It does not stop."),
    L('pinyon', "Pinyon. Clark's nutcracker. I have thirty thousand seeds in the ground on this ridge and I can find every one. I mention it so that nobody questions my recall."),
    L('pinyon', "I roost in the dead pine over Stony Creek. Last night, and every night this week, there was growling at the creek. All night. One place. Only one animal growls like that, and he's in the dock."),
    L('pinyon', "There. THAT. You can hear it now."),
    N("Everyone listens. Gulo, in the dock, listens too."),
    L('gulo', "That isn't me."), L('quoth', "The accused WOULD say that."), L('gulo', "I'm saying it from over here."),
    L('pika', "Objection! My client is visibly HERE and the growling is audibly THERE!"),
    L('judge', "...Sustained? No. Hm. It's a good point, but he might have a friend. Find out what's making it, counsel. Quietly. Some of us are trying to preside."),
    { do: () => { setFlag('t3'); openCourt(); } }];

  /* ----- cross-examination -----
     A witness is a handful of statements whose wording depends on what has been pressed so far, a press script for
     each, and the one exhibit that breaks one of them. Everything a session changes is a flag or a shared value,
     so the stump reads the same on every device and a session can be picked up by whoever walks over. */
  const curW = () => S.st === 0 ? 1 : S.st <= 2 ? 2 : 3;
  const WIT = {
    1: { k: 'burdock', name: 'Burdock', sub: 'Marmot. Sentry, north talus, eleven seasons. Has never blinked on duty.', heard: 't1', intro: 'w1', need: () => 'hay', where: 'Go and look where the haypiles were: north-west of here, under the snow gun by the new jump.',
      lines: () => ["Moonrise. I was at my post on the north talus. The post is a rock. I have never left it.",
        flag('p1_1') ? "Its eyes shone. Two of them, on the front, level, and bright enough that my shadow had a shadow." : "I saw it come up off the groomed ground: big, dark, low, with shining eyes.",
        flag('p1_2') ? "It growled from the moment it came to the moment it left. One breath. I breathed forty times. It breathed none." : "It growled.",
        flag('p1_3') ? "The haypiles were taken. Carried off, down his throat or over the pass. In the morning: new snow, no hay." : "By morning the haypiles were gone."],
      press: [
        () => [L('pika', "You never left your post. So how close did you get?"), L('burdock', "Close enough. A sentry doesn't approach. A sentry observes, whistles, and is right."), L('ermine', "So: far off, in the dark, by outline. I identify lunch that way all the time! I'm wrong a lot. It's fine. Nobody goes over a pass about it.")],
        () => [L('ermine', "Tell us about the eyes. I love eyes. Professionally."), L('burdock', "Two. On the front. Level with each other, and bright. Bright enough that the rocks had shadows. My shadow had a shadow."), L('goat', "Hm. An eye takes light in. I've had two for some time. They have never once lit a rock."), L('quoth', "The witness is describing a FIERCE gaze, your honour. Poetically."), L('burdock', "I don't do poetry. I do sentry.")],
        () => [L('goat', "The growl. Did it stop?"), L('burdock', "It did not. From the moment it came to the moment it left. One breath. I timed it against my own. I breathed forty times. It breathed none."), L('gulo', "I breathe. Ask anyone. It's most of what I do."), L('pika', "Let the record show my client breathes!"), L('judge', "The record is a rock, counsel. But I'll remember it. Possibly.")],
        () => [L('pika', "'Gone.' Gone HOW? Eaten? Carried? Those piles took me all summer. Four hundred trips. I counted. I object to every one of them being 'gone.'"), L('burdock', "Taken. Carried off. Down his throat or over the pass, I didn't follow. A sentry doesn't follow. In the morning there was new snow where the hay had been, and no hay. That's 'taken.'"), L('ermine', "Do wolverines eat hay?"), L('gulo', "I ate a boot once. I've said. Nobody listens to the boot story.")]],
      ok: (i, e) => e === 'hay' && i === 3,
      near: (i, e) => e === 'tread' ? [L('judge', "Tracks say something was there. The witness says something was there. Counsel and the witness are in agreement, which I'm told is bad for counsel."), L('judge', "What I'd like to know is what became of the HAY. Bring me that.")] : null,
      win: () => D.break1 },
    2: { k: 'dither', name: 'Dither', sub: 'Snowshoe hare. Halfway through her autumn moult and aware of it.', heard: 't2', intro: 'w2', need: () => S.st === 1 ? 'snowmade' : 'alibi',
      get where() { return S.st === 1 ? 'She says it snowed at midnight. Somebody with a tongue for it should try the new snow by the jump.' : 'The snowfall is struck. Now: whose tracks, and where do Gulo’s own really go? They start here at the Bench.'; },
      lines: () => [flag('p2_0') ? "At first light I saw tracks going down to the creek. Enormous. Longer than I am, and I'm not small, I'm compact." : "At first light I saw big tracks going down to the creek.",
        flag('b2a') ? "They were on top of the new snow. Whenever that was. Wherever it came from. I'd like to stop talking about the snow." : flag('p2_1') ? "They were on top of the midnight snowfall: the one that came down all at once, sideways, by the pole with the fan on it." : "They were on top of the midnight snowfall. So they were made last night, after it snowed.",
        flag('p2_2') ? "Wolverine tracks. Oval. Wide as a beaver's tail, with a criss-cross in the middle. I didn't count toes." : "They were wolverine tracks. I'd know them anywhere.",
        "They came from the direction of the haypiles. More or less."],
      press: [
        () => [L('pika', "How big is 'big'?"), L('dither', "Enormous. Longer than I am. And I'm not small, I'm compact."), L('ermine', "Gulo, could we borrow a paw?"), N("Gulo holds up a paw. It is a large paw. It is not longer than a hare."), L('gulo', "It's the claws that put people off. The paw's reasonable.")],
        () => flag('b2a') ? [L('goat', "About the snow."), L('dither', "No. Please. It matches half of me and I feel implicated.")] : [L('goat', "This snowfall. Where did it fall?"), L('dither', "On the Bench side. By the new bump on the groomed ground. All at once, in the middle of the night, in a sort of... direction."), L('goat', "From which part of the sky?"), L('dither', "The low part. Near the pole with the fan on it. ...Is that not where sky is?"), L('pika', "Objection! Snow doesn't have a direction!"), L('judge', "It does in a wind, counsel. Sit down. You're already sitting. Stay sitting.")],
        () => [L('ermine', "I read tracks for a living. Walk me through these. Toes?"), L('dither', "I didn't count toes. One doesn't, with a wolverine."), L('ermine', "Shape?"), L('dither', "Oval. Wide as a beaver's tail. With a sort of criss-cross in the middle, like a nest somebody had ironed."), L('ermine', "Huh! That's not a paw I know. And I know all the paws. It's a small community.")],
        () => [L('pika', "You say they came from the haypiles."), L('dither', "From that direction. More or less. I was mostly looking at my own feet. One of them's white now. It's very distracting."), L('quoth', "The witness's feet are not on trial."), L('dither', "They feel like they are.")]],
      ok: (i, e) => S.st === 1 ? e === 'snowmade' && i === 1 : e === 'alibi' && i !== 1,
      near: (i, e) => S.st === 2 && e === 'trail' ? [L('judge', "Tracks going east show that he left. They don't show that he stayed gone. Where do they END, counsel? Somebody will have to go up and look. Not me.")] : S.st === 2 && e === 'snowmade' ? [L('judge', "We've done the snow. The snow is struck. I struck it myself, I remember the effort.")] : null,
      win: () => S.st === 1 ? D.break2a : D.break2b },
    3: { k: 'pinyon', name: 'Pinyon', sub: 'Clark’s nutcracker. Roosts over Stony Creek. Thirty thousand seeds cached, none lost.', heard: 't3', intro: 'w3', need: () => 'log', where: 'The growl comes from the fenced shed at the bend of the creek, east of here. Mind the snowcat on the track between.',
      lines: () => ["I roost in the dead pine above Stony Creek. My recall is not on trial.",
        flag('p3_1') ? "It began at ten and it stopped at five. Seven hours. I counted, because I couldn't sleep, because of the growling." : "I heard growling at the creek. All night.",
        flag('p3_2') ? "It never moved from the bend, by the little fenced house. And it never changed note. A low G, if the court cares." : "It came from one place and it stayed there.",
        "Only one animal on this mountain growls like that. He's in the dock."],
      press: [
        () => [L('ermine', "Thirty thousand seeds! Do you ever lose one?"), L('pinyon', "No."), L('ermine', "Not even a—"), L('pinyon', "No."), L('goat', "I lost a salt lick once. Nineteen winters back. I think about it.")],
        () => [L('pika', "'All night.' From when to when?"), L('pinyon', "It began at ten. It stopped at five. Seven hours. I counted them, because I couldn't sleep, because of the growling."), L('pika', "You can tell the hour?"), L('pinyon', "The lodge has a clock on its roof with a light in it. I can see it from my roost. Ten. Five. Every night this week.")],
        () => [L('goat', "It stayed in one place."), L('pinyon', "By the bend, where the humans put the little house with the fence. It never moved, and it never changed note. A low G, if the court cares."), L('judge', "The court has no view on G."), L('gulo', "I pace. When I'm cross, I pace. Ask the bailiff."), L('goat', "He paces. I've had to step over him.")],
        () => [L('pika', "Have you ever actually HEARD my client growl?"), L('pinyon', "...Once. Briefly. I was standing on his elk."), L('gulo', "I said please first."), L('pinyon', "He did say please.")]],
      ok: (i, e) => e === 'log' && (i === 1 || i === 2),
      win: () => D.break3 }
  };
  D.break1 = [N("Thistle drags the exhibit across the Bench. It takes a while. It is twice her size, and she will not be helped."),
    L('pika', "Exhibit A. One haypile. Mine. Clover, sedge, and the good thistle off the south ledge. It was never TAKEN. It's still in the talus. It's just flat."),
    N("The bundle is pressed as thin as bark. Stamped into it from edge to edge are ridges: straight, even, a paw apart, in rows."),
    L('burdock', "That's... that's corduroy."),
    L('ermine', "It is! Same as the stripes on the groomed run. I've been under those. Something heavy combs them in at night. Something with its eyes on the front, that shines, and growls, and never stops for breath."),
    L('quoth', "The accused could have SAT on it."),
    L('goat', "In rows. A paw apart. Across the whole talus. He'd need to be a very organised sitter."),
    L('gulo', "I sit where I land."),
    L('judge', "The witness will amend."),
    L('burdock', "...I saw a big, dark, low shape with two lights on the front. It growled without breathing, and it ironed the haypiles into the rock. I may have... rounded it up. To wolverine."),
    L('judge', "Rounding up is not permitted in this court. It's permitted in the lodge car park, I understand."),
    L('quoth', "A machine flattened some hay. Very sad. It doesn't tell us who went down to the CREEK. The prosecution calls the hare."),
    { do: () => { setFlag('b1'); toast('One down. <b>Dither the hare</b> is next on the stump.', 7000); } }];
  D.break2a = [L('pika', "The witness says it snowed at midnight. It did not snow last night. Bailiff."),
    L('goat', "I tasted it. I'd have preferred not to. Snow from the sky tastes of nothing, and a little of height. This tastes of pond. And of something that has never been outdoors before."),
    L('ermine', "There's a fan on a pole by the new jump, with a clock on it. The clock says two in the morning. It makes its own weather. On a timer!"),
    L('pinyon', "If the court pleases. The stars were out. All night. I steer by them. I'd have noticed a cloud. I notice everything. It's a burden."),
    L('quoth', "The witness will wait his TURN."), L('pinyon', "I have been waiting. I counted."),
    L('dither', "So it didn't snow."), L('goat', "It was snowed. That's different."),
    L('dither', "Then I don't know when the tracks were made. I only know they were on top. I'd like to stop talking about the snow, please. It matches half of me and I feel implicated."),
    L('judge', "The snowfall is struck from the record. The tracks stand. Somebody made them. Counsel had better find out who, and which way the accused's own feet were pointing. The court will rise. Not me, personally."),
    { do: () => { setFlag('b2a'); toast('The snowfall is struck. Now find where <b>Gulo’s own tracks</b> really go: they start by the Bench and head <b>east</b>.', 9000); } }];
  D.break2b = [L('pika', "The witness saw big tracks going DOWN to the creek. This is where my client's tracks actually go."),
    L('ermine', "Five toes, claws like a rake, left hind turns in a little. They leave the Bench at dusk and go east. Not down. East, across the creek bed, and up over the cornice."),
    L('goat', "I went up after them. They end at an elk. The elk has been there some weeks. The frost round it set at sundown, and it has one line of prints in it. Going in. None coming out before morning."),
    L('gulo', "It was a good elk."),
    L('pika', "My client was across the valley all night. Eating. Let the record show he was EATING!"),
    L('quoth', "Then what, pray, did the hare see?"),
    L('ermine', "Oval. Wide as a beaver tail. Criss-cross in the middle. That's a snowshoe! No offence. I know it's in your name."),
    L('dither', "I KNOW what's in my name."),
    L('goat', "A human. On flat feet. Walking down to the creek at first light. I have licked the latch on the gate down there. Salt. Mitten. Soup."),
    L('judge', "So the accused was elsewhere, and a human was at the creek. Mr. Quoth, your case has a hole in it. I can see my burrow through it."),
    L('quoth', "The prosecution has one witness left. And he has EARS. We'll hear him after dark, your honour. By the creek's own evidence."),
    { do: () => { setFlag('b2b'); toast('Two down. The court sits again <b>after dark</b>, for the nutcracker.', 7000); } }];
  D.break3 = [L('pika', "Exhibit C. From inside the fence at the bend."),
    L('ermine', "It's the page off the clipboard on the little house! 'STONY CREEK INTAKE. PUMP TWO. DRAW: NINE HUNDRED GALLONS A MINUTE. START 22:00. STOP 05:00.' Every night this week. Initialled!"),
    L('pinyon', "Twenty-two hundred is ten."), L('pika', "Yes."), L('pinyon', "Oh-five-hundred is five."), L('pika', "YES."),
    L('pinyon', "...And the note?"),
    L('goat', "I stood beside it tonight. It's a low G. I would prefer not to say the witness is right. The note is right."),
    L('pika', "The growl is a PUMP. It drinks nine hundred gallons a minute, for seven hours, out of a creek that hasn't got them!"),
    L('judge', "Is THAT where the creek went. I thought I'd dreamt it."),
    L('pinyon', "I should like to amend. I heard a machine, all night, by the bend. I assumed a wolverine. In my defence, I've never been wrong before, so I had no way of recognising the feeling."),
    L('quoth', "...The prosecution would like a moment. With its feathers."),
    L('judge', "Counsel will sum up. From the beginning, in order, and briefly. I can feel my eyelids filing a motion."),
    { do: () => { setFlag('b3'); tryClosing(); } }];
  D.recess = [L('judge', "That's all five of my patiences. I keep them in a row, and you've had the row. The court is in recess while I find some more."), N("The judge closes his eyes. The gallery waits. After a respectful interval he opens them again, visibly restocked."), L('judge', "Where were we. Don't tell me. Start again.")];
  const wrongLine = () => pick([
    [L('judge', "Counsel has shown the witness a thing. The witness has looked at the thing. Nothing has occurred. That's one of my patiences.")],
    [L('quoth', "Fascinating. Irrelevant, but one can't have everything. Counsel, it seems, can't have anything.")],
    [L('judge', "I don't see how that contradicts him. I don't see much, I grant you. But I'd have seen that.")],
    [L('quoth', "Objection. Counsel is waving."), L('judge', "Sustained. Stop waving.")],
    [L('judge', "No. And I was just getting comfortable.")],
    [L('gulo', "It's all right. I didn't follow it either.")]]);
  const SHEET_CSS = `<style>.stm{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;background:rgba(19,28,23,.08);border-radius:12px;padding:10px 12px;margin:7px 0;font-size:14px;line-height:1.35;border:2px solid transparent}.stm b{font-family:var(--display);font-size:19px;line-height:1.05;min-width:18px;color:#8b3a12}.stm.sel{background:var(--ink);color:var(--paper)}.stm.sel b{color:var(--flag)}.stm.used{opacity:.45}.pat{font-size:13px;margin:4px 0 8px;letter-spacing:.06em}.pat i{font-style:normal;letter-spacing:.2em;color:#8b3a12}#ctEv{display:none;grid-template-columns:1fr;margin-top:10px}#ctEv button small{display:block;opacity:.7;font-size:11.5px;margin-top:2px}</style>`;
  const evName = (k) => (LV.ITEMS[k] || LV.CLUES[k])[0];
  function openCourt() {
    if (!flag('met')) return say(D.intro()); if (flag('closed')) return;
    const n = curW(), w = WIT[n]; if (!flag(w.heard)) return say(D[w.intro]); if (n === 3 && flag('b3')) return tryClosing();
    const lines = w.lines(), ev = S.inv.concat(S.clues), have = ev.includes(w.need()), pat = S.pat === undefined ? 5 : S.pat; let sel = -1;
    openSheet(`${SHEET_CSS}<h2>${w.name}, on the stump</h2><p class="sub">${w.sub}</p><div class="pat">The judge’s patience: <i>${'●'.repeat(pat)}${'○'.repeat(5 - pat)}</i></div>`
      + lines.map((t, i) => `<button class="stm" data-i="${i}"><b>${i + 1}</b><span>“${t}”</span></button>`).join('')
      + `<div class="row" style="margin-top:10px"><button class="btn" id="ctPress">Press</button><button class="btn go" id="ctPresent">Present…</button></div>`
      + `<div class="pick" id="ctEv">${ev.map(k => `<button data-e="${k}">${evName(k)}<small>${LV.ITEMS[k] ? 'exhibit' : 'in the brief'}</small></button>`).join('')}</div>`
      + `<p class="sub" id="ctSay">${have ? 'Tap a statement. <b>Press</b> to make the witness say more. <b>Present</b> to put something from the brief against it.' : `Nothing in the brief contradicts this testimony yet. Press all you like, but you’ll need to go and find something. ${w.where}`}</p>`);
    const card = $('#sheetCard'), sayEl = $('#ctSay'), evEl = $('#ctEv');
    card.querySelectorAll('.stm').forEach(b => b.onclick = () => { card.querySelectorAll('.stm').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = +b.dataset.i; sfx.blip(300); evEl.style.display = 'none'; });
    $('#ctPress').onclick = () => { if (sel < 0) { sayEl.textContent = 'Tap a statement first.'; return; } const i = sel; closeSheet(true); if (!(n === 2 && i === 1 && flag('b2a'))) setFlag('p' + n + '_' + i); say(w.press[i]().concat([{ do: openCourt }])); };
    $('#ctPresent').onclick = () => { if (sel < 0) { sayEl.textContent = 'Tap a statement first.'; return; } if (!ev.length) { sayEl.textContent = 'The brief is empty. The court does not accept indignation as an exhibit.'; sfx.bad(); return; } evEl.style.display = 'grid'; sayEl.textContent = `Against statement ${sel + 1}:`; };
    evEl.querySelectorAll('button').forEach(b => b.onclick = () => present(n, sel, b.dataset.e));
  }
  function present(n, i, e) {
    const w = WIT[n]; if (!canUse('talk') && isPlayed('pika')) { sfx.bad(); return toast('Only counsel of record may address the Bench, and counsel of record is four inches tall. <b>Call Thistle over.</b>', 6500); }
    closeSheet(true);
    needs('talk', () => {
      if (w.ok(i, e)) { sfx.ok(); return say(w.win()); }
      const nr = w.near && w.near(i, e); if (nr) return say(nr.concat([{ do: openCourt }]));
      if (e === w.need()) return say([L('judge', "A fine thing to have brought. I don't see what it has to do with THAT sentence. Try it against another. No charge.")].concat([{ do: openCourt }]));
      const p = (S.pat === undefined ? 5 : S.pat) - 1; sfx.bad();
      if (p <= 0) { setVal('pat', 5); return say(D.recess.concat([{ do: openCourt }])); }
      setVal('pat', p); say(wrongLine().concat([{ do: openCourt }]));
    }, { npc: () => [N(pick(["You hold it up. Thistle has it out of your grip and onto the Bench before you've finished the gesture.", "Thistle takes it from you with both paws and a look that says she was about to think of that.", "You pass it down to Thistle, who clears her throat at a volume that surprises the gallery."]))] });
  }
  /* the closing argument: five things, in the order they caused each other */
  const KNOW = { ermine: 'the tread is UNDER the fan snow, so the snowcat came before the guns.', goat: 'the fans need water before they can blow, so the pump came before the guns.' };
  const CARDS = { pump: 'The resort pumps Stony Creek at night, to fill a reservoir for its snow guns.', dry: 'Stony Creek stops running under its ice.', cat: 'A snowcat flattens the north talus, haypiles and all, into a terrain-park jump.', guns: 'The snow guns bury the jump under snow that never fell from the sky.', blame: 'The mountain wakes to no hay and no creek, and looks at the largest animal it can find.' };
  D.closeNeed = [L('pika', "I can say WHAT happened. I can't say why. Why would anybody iron a talus?"), L('goat', "There's a painted board at the top of the wire with the chairs on it. Humans write their reasons on boards. I would prefer not to ride the chairs."), L('ermine', "I'd LOVE to ride the chairs!"), { do: () => toast('The summing-up needs a motive. Ride <b>the chairlift</b> (west, across the run) to the trail map at the top.', 9000) }];
  function tryClosing() {
    if (flag('closed') || !flag('b3')) return; if (!S.clues.includes('sign')) return say(D.closeNeed);
    if (!canUse('talk') && isPlayed('pika')) { sfx.bad(); return toast('The summing-up is Thistle’s. <b>Call her to the Bench.</b>', 6000); }
    needs('talk', openClosing, { npc: [N("Thistle climbs to the top of the Bench, discovers it isn't high enough, and climbs onto the judge."), L('pika', "You sort the order. I'll do the volume.")] });
  }
  function openClosing() {
    const keys = R.cards, chain = []; setFlag('summing');
    openSheet(`${SHEET_CSS}<h2>The closing argument</h2><p class="sub">Five things happened on this mountain. Tap them in the order they led to each other: first cause first, the blame last.${isPlayed('ermine') || isPlayed('goat') ? ' Your co-counsel each know one thing about the order. Ask them.' : ''}</p>`
      + keys.map(k => `<button class="stm" data-k="${k}"><b>·</b><span>${CARDS[k]}</span></button>`).join('') + `<div class="row" style="margin-top:10px"><button class="btn" id="clUndo">Start again</button></div><p class="sub" id="clSay"></p>`);
    const card = $('#sheetCard'), sayEl = $('#clSay'), reset = () => { chain.length = 0; card.querySelectorAll('.stm').forEach(b => { b.classList.remove('sel'); b.querySelector('b').textContent = '·'; }); };
    $('#clUndo').onclick = () => { reset(); sayEl.textContent = ''; };
    card.querySelectorAll('.stm').forEach(b => b.onclick = () => { const k = b.dataset.k; if (chain.includes(k)) return; chain.push(k); b.classList.add('sel'); b.querySelector('b').textContent = chain.length; sfx.blip(280 + chain.length * 40); if (chain.length < 5) return;
      const p = (q) => chain.indexOf(q);
      if (p('blame') === 4 && p('pump') < p('dry') && p('pump') < p('guns') && p('cat') < p('guns')) { sfx.ok(); return setTimeout(() => { closeSheet(true); setFlag('closed'); }, 700); }
      sfx.bad(); sayEl.textContent = p('blame') !== 4 ? "Quoth: “Counsel has the mountain blaming a wolverine before anything has happened to it. I'd call that the prosecution's case, and it's taken.”" : p('pump') > p('dry') ? "The judge: “The creek runs dry, and THEN they pump it? Pump what, counsel?”" : p('pump') > p('guns') ? "Bartleby: “The fans want water first. I tasted where it had been.”" : "Slip: “They can't bury a jump that isn't there yet! The tread is under that snow, not on it.”"; setTimeout(reset, 900); });
  }
  D.verdict = [N("Thistle lays it out, in order, from the top of a rock, at a volume the rock has not previously experienced."),
    L('pika', "A pump drinks the creek at night. The creek goes dry. A snowcat irons the talus into a jump. A fan on a pole buries it under snow that never fell. And in the morning the whole mountain looks at the damage, and then looks at the biggest animal it can find!"),
    L('pika', "He didn't take the hay. He didn't touch the creek. He was eating an elk. The defence rests! I OBJECT to resting, but the defence rests!"),
    N("The gallery is quiet. Somebody small sneezes."),
    L('judge', "Gulo. On the matter of the haypiles: not guilty. On the matter of the creek: not guilty. On the matter of looking like you did it: guilty, but it isn't an offence. I checked."),
    L('gulo', "...Huh."), L('gulo', "Nobody's ever put the 'not' in before."),
    L('quoth', "The prosecution congratulates the defence, and notes for the record that it only ever followed the evidence, wherever the witnesses happened to leave it."),
    L('burdock', "Then who do we exile?"),
    N("Every head on the Bench turns south, down the mountain, to where the lodge sits glowing like a lantern somebody forgot to bring in."),
    L('judge', "The court cannot exile a ski resort. I've looked into it. It hasn't a scruff to take hold of."),
    L('goat', "No. But there's a box on a post by the groomed run, with one glass eye. The humans hung it there to see what lives here."),
    L('ermine', "The wildlife camera! They check it every dawn. And if it ever catches something rare enough, humans have to stop what they're doing and hold meetings. They can't help it. It's like us with a hawk shadow."),
    L('pika', "How rare?"),
    N("Everybody looks at the dock."),
    L('gulo', "There's meant to be thirty of us. In the whole range. I've met two."),
    L('pika', "Then my client isn't the defendant. He's the EVIDENCE. One photograph, at dawn. I'll want a lure, a steady post, and whatever's wrong with that box put right."),
    L('gulo', "I don't pose."), L('ermine', "You don't have to pose! You only have to exist, inside a rectangle."), L('gulo', "...I can exist."),
    { do: () => { setFlag('plan'); toast('<b>The photograph.</b> Dawn, the wildlife camera on the edge of the run. A lure on the mark, the post braced, the battery held. All three, same breath.', 10000); } }];
  D.gunDone = [N("The snowball meets the snow gun's sled with the sound of a very large pillow winning an argument. The whole rig skids, pivots, and swings its plume off the jump and away down the run, which is, in fairness, where it was meant to point."),
    ME({ goat: "I would have preferred not to. It's done.", pika: "Objection withdrawn. Against the fan. For now.", ermine: "Oh, nice! You can see the ground again. Well. The top of the ground." }),
    N("With nothing landing on it, the loose stuff slides off the face of the jump. Underneath is older snow, packed hard, and there is a pattern in it. It wants reading by somebody who reads snow.")];
  D.gunNpc = [N("You explain the plan to Bartleby: the big snowball, the snow gun's sled, a certain amount of force. He considers it for the length of a short winter."), L('goat', "I would prefer not to."), N("Then he lowers his head and does it. The snowball is the size of a marmot when he starts and the size of a judge when he stops.")];
  D.tread = [N("Slip puts her nose down and runs along the snow as if it were a line of print."),
    L('ermine', "Okay! Two bands, each as wide as a marmot lying down. Ridges across, a paw apart. Heavy: it's pressed the frost flat underneath. It came off the groomed run, went straight through where the haypiles were, turned, and went back out. Twice."),
    L('ermine', "Not an animal. Animals don't reverse."),
    ME({ pika: "It drove THROUGH my hay. In a straight LINE. It didn't even go round!", goat: "Corduroy. Like the run. I've wondered what combs it. Now I know, and I'm no happier.", ermine: "And it stops dead at those boulders. There's a gap. Something's packed down inside. It smells like August." }),
    N("The tread ends at a knot of boulders the machine couldn't flatten. Between two of them is a crevice. It is exactly one pika wide."),
    { do: () => addClue('tread') }];
  D.hollow = [N("Inside the talus it is close and dry, and it smells of summer. This was the big haypile. Four hundred trips. It is one inch thick now, and corduroy."),
    ME({ pika: "...Objection." }),
    N("One bundle in the lee of a boulder is still whole enough to carry: pressed flat, with the tread stamped clean across it.")];
  D.hayNpc = [N("Thistle goes into the crevice like a letter into a slot. There is a long silence. Then a very small, very level voice says: 'Objection.'"), N("She backs out dragging a flat bundle of hay twice her size, drops it at your feet, and will not discuss it.")];
  D.hayIn = [N("The bundle goes down on the evidence stone. Bartleby, as bailiff, looks at it for some time and does not eat it. This is entered as a courtesy."), ME({ pika: "Exhibit A. Chain of custody: me, then me.", ermine: "Smells amazing. Evidentially.", goat: "Clover. Sedge. No salt. I can be trusted with it." }), { do: () => give('hay') }];
  D.snowmade = [N("Bartleby lowers his head to the fresh pile on the jump and takes one slow, judicial lick."),
    L('goat', "Hm."), L('goat', "Pond. A held pond, with a liner. Then pipe. Then something clever that makes water freeze before it's ready."),
    L('goat', "Snow from the sky tastes of nothing, and a little of height. This has never been higher than that pole."),
    N("On the pole, under the fan, a grey box ticks. Behind scratched plastic, a dial: AUTO · ON 02:00 · OFF 05:30."),
    ME({ pika: "It didn't snow. It was MANUFACTURED. I object to manufactured weather!", ermine: "Two in the morning! So anything on top of this was made after two. That's a clock you can walk on.", goat: "And there's no salt in it at all. That's the real offence." }),
    { do: () => addClue('snowmade') }];
  D.trail = [L('ermine', "Here we go. Five toes, big claws, left hind turns in a little. That's Gulo. Yesterday, about dusk: the edges have frosted over."),
    L('ermine', "He isn't heading for the haypiles and he isn't heading down to the creek. He goes east. Over the cat track, across the creek bed, and straight up that cliff with the snow lip on it. Up and over."),
    ME({ ermine: "I can follow it to the foot of the cliff. After that it's a climbing matter, and I'm more of a tunnelling matter.", goat: "Over the cornice. I know the way. It's the only walk on this ridge with a view and no opinions.", pika: "He went AWAY from the scene. I want that in the record. In big letters." }),
    { do: () => addClue('trail') }];
  D.cache = [N("Above the cornice the snow is old and clean, and the tracks cross it alone. They end under a leaning fir, at what is left of an elk."),
    N("The frost here set hard at sundown. One line of prints goes in. A wide flat place shows where something heavy lay down next to its dinner and stayed. One line comes out again, and that one is soft at the edges: morning."),
    L('goat', "He came at dusk. He left at dawn. In between he lay here and ate. I can see the shape of it. I can very nearly see the contentment."),
    ME({ goat: "I've been accused of things on this cliff. Mostly of being in the way. I know what it looks like when a creature was simply elsewhere." }),
    { do: () => addClue('alibi') }];
  D.log = [N("Inside the fence the hum comes up through your feet. A steel shed, a fat pipe going down through a hole in the creek ice, and on the shed door a clipboard on a nail."),
    N("'STONY CREEK INTAKE · PUMP 2 · DRAW 900 GAL/MIN · START 22:00 · STOP 05:00 · TO: UPPER RESERVOIR (SNOWMAKING).' A column of nights. A column of initials. In the margin, in pencil: 'creek low?? ask someone.' Nobody has been asked."),
    ME({ ermine: "Nine hundred gallons a minute! That's not a drink. That's a relocation.", pika: "'Creek low, ask someone.' I'M someone! Ask ME!", goat: "So that's the note. A low G. The bird's ear is better than his reasoning." }),
    N("The top page comes off the clip with one tug."),
    { do: () => give('log') }];
  D.sign = [N("At the top of the lift, a big painted board shows the whole mountain, flattened out and made cheerful. Every run has a name. Most of the names are animals that used to live on them."),
    N("A fresh sticker, bright yellow: 'NEW THIS SEASON! MARMOT BENCH TERRAIN PARK · 100% snowmaking coverage · groomed nightly.' On the map, the sticker sits exactly on the north talus."),
    ME({ pika: "'Marmot Bench.' They named it after the JUDGE'S rock and built it on MY pantry.", ermine: "A hundred percent coverage! That's the fans. The fans need water. The water was a creek. Oh, it all joins up. I love it when it joins up. I mean, I hate it.", goat: "They've drawn the cliffs as 'scenery.' I've lived on scenery for nineteen years. Nobody asks the scenery." }),
    { do: () => addClue('sign') }];
  D.camLook = [N("The camera hangs on a post the snowcat has clipped on its way past. It leans like a witness. In a wire cage beside it sits the battery box, lid sprung, one contact dangling. On the housing: 'SUMMIT GLADES · WILDLIFE MONITORING · checked daily by Patrol.'"),
    ME({ goat: "The post wants holding. I'm a thing that holds.", ermine: "That cage is dug in, but only to the frost line. I go under the frost line. It's where I keep my commute.", pika: "A leaning witness and a loose connection. I've cross-examined worse. Today." }),
    { do: () => setFlag('camSeen') }];
  D.flash = () => [N("Bartleby leans into the post until it stands up straight, like something that has been spoken to. Under the snow, inside the cage, Slip pinches the loose contact shut. A small red light comes on."),
    L('pika', "Client! NOW! Walk like you live here!"),
    N("Gulo comes out of the trees the way weather comes over a ridge. He does not look at the camera. He looks at the bone."),
    L('gulo', "I don't pose. I eat."),
    { do: flashFx }, N("FLASH."),
    N("For one frame, the rarest animal in three hundred miles is standing in a rectangle with an elk bone in his mouth, looking mildly put out."),
    L('ermine', "Got him! Oh, that's a keeper. That's front-of-the-newsletter."), L('goat', "May I stop holding the post."), L('pika', "You may."), L('goat', "I'll hold it a little longer. It's got used to me."),
    N("At first light a ski patroller comes up the run on her rounds, opens the camera, and looks at the little screen. Then she sits down in the snow."),
    L('dana', "...That's a wolverine. That's a WOLVERINE. Base, this is Dana. Stop the cats. Stop the guns. Stop everything. No, I'm not— I'm LOOKING at it."),
    { do: () => { setFlag('dawn'); toast('Something has changed up on the talus. Go and see <b>who’s there</b>.', 8000); } }];
  D.finale = () => [N("By afternoon the storm has gone round the far side of the ridge, as if it had thought better of it. There is orange tape across the terrain park, and a notice on the tape, and Stony Creek is talking under its ice again and will not shut up."),
    N("On the talus, a patrol volunteer is on her knees pushing something into the gaps between the rocks. It is green. It comes in a rectangle."),
    L('dana', "Okay. So. The review people say nobody pumps, grooms, or blows snow on this side until they've counted every animal twice. Could be years. And I, uh. I brought this. It's alfalfa. From the feed store. I didn't know what you guys... it said 'small animal' on the bag."),
    N("She is talking to a pika. She seems to know it, and to have decided not to mind."),
    L('pika', "Store-bought."), L('pika', "...We'll allow it."),
    L('ermine', "It's very nice alfalfa! I don't eat it. I eat— no. Not today. Today I eat nothing with a name."),
    L('goat', "She's spilled salt in the car park. A whole bag. I would prefer not to say how I know."),
    L('gulo', "The elk's still up there. Half. If anybody's short this winter."),
    N("Nobody says anything. Then a very small pika at the back says 'thank you' to a wolverine, and the mountain gets on with being a mountain."),
    { c: [{ t: { pika: "Court is adjourned. I OBJECT to it being adjourned. Carried.", ermine: "Same time next crime?", goat: "I'm going to go and stand on something high." }, r: [L('gulo', { pika: "Do I have to object too? ...No. I'll just sit here. It's a good rock.", ermine: "I'd prefer there wasn't one.", goat: "I'll walk you up. If that's all right." }), L('goat', { ermine: "That's my line.", goat: "It is.", all: '' })] }] },
    { do: () => { setFlag('done'); showCards(outro()); } }];
  D.dana = () => !flag('done') ? D.finale() : [L('dana', () => pick(["I've never even SEEN one. Fifteen winters. And it just walked past the cam with a bone, like it had an appointment.", "Ed feels awful about the talus. He's bringing more alfalfa Thursday. He wrote it on his hand.", "They're calling it the Marmot Bench Protected Whatever. They'll fix the name. They won't fix the name."]))];

  /* ----- jobs that belong to one of the three, done by the tag-along when nobody is playing them ----- */
  function swingGun(mine) { if (flag('gunOff')) return; setFlag('gunOff'); sfx.clank(); burst(GUN[0], heightAt(GUN[0], GUN[1]) + 1.5, GUN[1], 14, 0xffffff, .6, 2); if (mine) say(D.gunDone); else say(D.gunDone.slice(2)); }
  function squeeze() { const inn = dTo(player.x, player.z, HOLLOW) < 3.2; needs('squeeze', (mine) => { if (!mine) return; sfx.yank(); fade(() => { if (inn) placePlayer(MOUTH[0] - 1.2, MOUTH[1] + 1); else placePlayer(HOLLOW[0], HOLLOW[1]); }, () => { if (!inn && !flag('beenIn')) { setFlag('beenIn'); say(D.hollow); } }); },
    { call: "A crevice exactly one pika wide. There's hay packed down in there.", npc: D.hayNpc.concat([{ do: () => { setFlag('beenIn'); op({ t: 'c', k: 'hay', v: [(MOUTH[0] - 1.6).toFixed(2), heightAt(MOUTH[0] - 1.6, MOUTH[1] + 1.4).toFixed(2), (MOUTH[1] + 1.4).toFixed(2)].join() }); toast('<b>The flat haypile</b> is at your feet. Carry it to the evidence stone at the Bench.', 8000); } }]) }); }
  const snowJob = (fn, line) => needs('nose', fn, { call: "There's writing in this snow, and only one of you can read it.", npc: [N(line || "You whistle for Slip. She arrives under the snow, surfaces at your feet like a cork, and is already reading.")] });
  function tryCue() {
    if (flag('photo')) return; if (!flag('lure')) { sfx.bad(); return toast('Nothing to walk past yet. <b>The elk bone</b> goes on the mark in front of the camera first.', 6000); }
    const miss = [['brace', 'the post (Bartleby)'], ['contact', 'the battery contact, inside the cage (Slip)'], ['cue', 'the mark (Thistle)']].filter(q => !held(q[0])).map(q => q[1]);
    if (miss.length) { sfx.bad(); return toast(`The red light won’t stay on. Still needs someone at <b>${miss.join('</b> and <b>')}</b>.`, 6500); }
    needs('talk', () => setFlag('photo'), { call: "Everything's held. It only wants the word, and the word is Thistle's.", npc: [N("You look at Thistle. Thistle was born for this.")] });
  }
  /* what the trail camera saw: rendered from the post, for the last card. Each device takes its own. */
  function snap() { try { const W = 480, H = 360, rt = new THREE.WebGLRenderTarget(W, H), pc = new THREE.PerspectiveCamera(46, W / H, .2, 1700), gy = heightAt(MARK[0], MARK[1]);
      if (gulo) { gulo.goto = null; npcMove(gulo, MARK[0] + .5, MARK[1] - .9); gulo.g.rotation.y = -1.25; bitten = true; boneM.visible = false; gulo.c.mouthBone.visible = true; gulo.c.anim(.016, clock(), { speed: 2.4 }); }
      pc.position.set(CAM[0] - .2, heightAt(CAM[0], CAM[1]) + 1.75, CAM[1] - .5); pc.lookAt(MARK[0] + .2, gy + .7, MARK[1] - .6); pc.updateMatrixWorld(); const hi = hemi.intensity, sv = skyMesh.position.clone(); hemi.intensity = hi * 1.7; skyMesh.position.copy(pc.position); for (const k in STN) STN[k].ring.visible = STN[k].lab.visible = false;
      renderer.setRenderTarget(rt); renderer.render(scene, pc); const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(null); hemi.intensity = hi; skyMesh.position.copy(sv); rt.dispose();
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H); for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); g.putImageData(im, 0, 0);
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, H - 26, W, 26); g.fillStyle = '#fff'; g.font = '600 13px ui-monospace, Menlo, monospace'; g.fillText('SUMMIT GLADES · CAM 2 · 06:41 · -11°C', 10, H - 9); photoURL = cv.toDataURL('image/jpeg', .86); } catch (e) { photoURL = null; } }
  const outro = () => { const c = LV.cards.outro.map(q => q.slice()); if (photoURL) c[0][1] = `<img src="${photoURL}" style="display:block" alt="A trail-camera photograph of a wolverine carrying a bone">` + c[0][1]; return c; };
  function flashFx() { sfx.bell(); sfx.pick(); snap(); flashed = true; if (gulo) gulo.goto = [PAST[0], PAST[1]]; if (!flashEl) { flashEl = document.createElement('div'); flashEl.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:4;transition:opacity .9s ease-out'; $('#app').appendChild(flashEl); } flashEl.style.transition = 'none'; flashEl.style.opacity = '.95'; void flashEl.offsetWidth; flashEl.style.transition = 'opacity .9s ease-out'; flashEl.style.opacity = '0'; ringAt(MARK[0], heightAt(MARK[0], MARK[1]), MARK[1], 0xffffff); }
  /* the snowcat's night round: up and down the cat track, the same on every device */
  const CAT = { z0: -15, z1: 37, sp: 3.1, turn: 3.2 };
  function catAt(tt) { const leg = (CAT.z1 - CAT.z0) / CAT.sp, P = 2 * (leg + CAT.turn), u = ((tt % P) + P) % P;
    if (u < leg) return [CATX, CAT.z0 + u * CAT.sp, 0]; if (u < leg + CAT.turn) return [CATX, CAT.z1, (u - leg) / CAT.turn * Math.PI];
    if (u < 2 * leg + CAT.turn) return [CATX, CAT.z1 - (u - leg - CAT.turn) * CAT.sp, Math.PI]; return [CATX, CAT.z0, Math.PI + (u - 2 * leg - CAT.turn) / CAT.turn * Math.PI]; }
  const catNow = () => S.st === 3 ? catAt(clock()) : [-37.5, 17, 2.5];
  const gunDir = () => { const a = gunHead ? gunHead.rotation.y : -2.36; return [Math.sin(a), Math.cos(a)]; };
  /* the chairlift: a cable through the tower tops, chairs going up one side and down the other */
  const liftLen = LIFT.z0 - LIFT.z1, cableY = (z) => lerp(LIFT.y0, LIFT.y1, (LIFT.z0 - z) / liftLen);
  const chairPos = (u, down) => { const z = down ? LIFT.z1 + u * liftLen : LIFT.z0 - u * liftLen; return [LIFT.x + (down ? 1.6 : -1.6), cableY(z) - 3, z]; };
  const chairU = (i, down) => { const v = (liftT * LIFT.sp / liftLen + i / LIFT.n) % 1; return v; };
  function board(down) { let k = 0, best = 9; for (let i = 0; i < LIFT.n; i++) { const u = chairU(i, down); if (u < best) { best = u; k = i; } }
    sfx.turn(); ride({ u: Math.max(best, .012), anim: 0, at(dt) { this.u += dt * LIFT.sp / liftLen; if (this.u >= .985) return null; const p = chairPos(this.u, down); return [p[0], p[1] + .1 + Math.sin(this.u * 90) * .03, p[2], down ? 0 : Math.PI]; },
      onEnd(fin) { if (fin) { const to = down ? [LIFT.x + 4.5, LIFT.z0 + 1] : [LIFT.x + 4.5, LIFT.z1 - 1]; placePlayer(to[0], to[1]); sfx.step(); if (!down && !flag('rode')) { setFlag('rode'); bubble(T({ pika: "I object to heights. Retroactively.", ermine: "AGAIN. Can we go again?", goat: "I would have preferred to walk. I'd have been here sooner." }), player.g); } } } });
    toast(down ? 'Down you go. Jump to hop off early.' : 'Up you go. Jump to hop off early.', 4000); }

  U.level({
    id: 'peak', title: 'Cold Case', tag: 'The winter stores are gone, the creek is dry, and the mountain has already decided who did it.', order: ['pika', 'ermine', 'goat'], D,
    chars: {
      pika: { name: 'Thistle', role: 'The floor of the court', blurb: 'American pika, self-taught advocate, four inches of fury. Fits into the talus where nobody else can, and is the only one the Moot lets present evidence.', pitch: 820, skills: ['talk', 'squeeze', 'hay'], make: () => mkPika(), speed: 6.6, swim: 3, jump: 7.6, draft: .12, r: .3, eye: .46, cam: .74, print: .07, track: .08, home: [1.2, 27, 3.1],
        sense: { k: 'hay', name: 'Object', sfx: 'peep', col: 0xffe6a0, far: 'There’s hay on the wind from the', none: ["I object. To the weather. Let the record show it.", "Objection! ...Nobody's said anything. I object to that.", "I object to the altitude. It's excessive.", "Sustained. By me."] },
        tip: 'The crevices in the talus are Thistle’s alone. At the Bench, only she may present evidence.', barks: ["Objection.", "Let the record show I'm furious.", "Four hundred trips. FOUR HUNDRED.", "I rest. I don't. I never rest."], sayFollow: "I'll allow it. Lead.", sayStay: "Counsel will wait. Counsel objects to waiting.", sayHome: "I'll be at the Bench. Objecting." },
      ermine: { name: 'Slip', role: 'Under the snow', blurb: 'Stoat in her winter whites. Cheerful, professional, technically a predator of pikas. Travels under the snow, under fences and under notice, and reads tracks like print.', pitch: 610, skills: ['burrow', 'nose', 'slink'], make: () => mkErmine(), speed: 8.8, swim: 4, jump: 8, draft: .12, r: .32, eye: .5, cam: .82, burrow: true, burrowSp: 1.25, sneak: .5, print: .075, track: .07, home: [8, 27.6, 3.4],
        sense: { k: 'snow', name: 'Read the snow', sfx: 'sniff', col: 0xcfe8ff, far: 'Somebody has written on the snow, off to the', none: ["Vole. Vole. Me, earlier. Nothing new.", "Clean page. I love a clean page.", "Somebody small, running. Not from me! For once."], icon: '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="12" cy="15.5" rx="4.6" ry="3.8"/><circle cx="6.2" cy="10" r="1.9"/><circle cx="10" cy="6.6" r="1.9"/><circle cx="14" cy="6.6" r="1.9"/><circle cx="17.8" cy="10" r="1.9"/></svg>' },
        tip: 'Tap the down arrow to go under the snow, and jump to come up. Fences with a gap at the bottom don’t stop Slip, and nothing sees her down there.', barks: ["I'm not going to eat you. It's a work thing.", "No offence!", "Love a cold case. They keep.", "You smell delicious. Noted and set aside."], sayFollow: "Right behind you! Or under you. Hard to say.", sayStay: "Staying! Professionally.", sayHome: "Back to the Bench. I'll sit downwind of the pikas. As a courtesy." },
      goat: { name: 'Bartleby', role: 'The cliffs', blurb: 'Mountain goat, bailiff of the Moot. Placid, immovable, fond of salt. Walks up cliffs and lift towers, shoves anything heavy, and says he would prefer not to.', pitch: 150, skills: ['climb', 'butt', 'lick'], make: () => mkGoat(), speed: 7.3, swim: 3.5, jump: 10.4, draft: .5, r: .5, eye: 1.25, cam: 1.12, climb: 4.6, print: .15, track: .2, home: [15, 24.5, -2.2],
        sense: { k: 'salt', name: 'Taste for salt', sfx: 'glub', col: 0xfff0e8, far: 'Something is worth a lick, off to the', none: ["No salt. There's never enough salt.", "Granite. Honest granite. A little dull.", "Lichen. I'll come back for it."] },
        tip: 'Bartleby walks straight up cliffs and climbs lift towers: push into them. Walk into heavy things to shove them.', barks: ["I would prefer not to.", "Hm.", "This rock was here before the ice left. It saw nothing either.", "Is that salt? ...No. It's never salt."], sayFollow: "I would prefer not to. Lead on.", sayStay: "I'm good at this part.", sayHome: "I'll be by the dock. Somebody has to bail." }
    },
    who: { judge: { name: 'Judge Hoary', pitch: 105 }, quoth: { name: 'Quoth', pitch: 230 }, gulo: { name: 'Gulo', pitch: 82 }, burdock: { name: 'Burdock', pitch: 300 }, dither: { name: 'Dither', pitch: 560 }, pinyon: { name: 'Pinyon', pitch: 700 }, dana: { name: 'Dana', pitch: 380 }, ed: { name: 'Ed', pitch: 170 } },
    state: () => ({ pat: 5, ballR: .8 }),
    rand(seed) { const r = mulberry(seed), a = ['pump', 'dry', 'cat', 'guns', 'blame']; for (let i = 4; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } if (a[4] === 'blame' && a[0] === 'pump') [a[0], a[4]] = [a[4], a[0]]; return { cards: a }; },
    env: { spawn: (i) => [COURT[0] + i * 1.9 - 1.9, 33.5], camYaw: .1, bound: { r: 105 }, edge: 'Past here it’s all black diamonds and day passes. The story stays on the Bench.', shadowK: .62,
      motes: { n: 230, col: 0xffffff, size: .13, op: .85, rise: -1.3, night: 0xe4ecff }, tracks: { n: 320, col: 0x6b80a6, op: .42, gap: .8, on: (x, z) => snowy(x, z) }, moundCol: 0xe6edf8 },
    moods: {
      blue: { top: 0x4a78ac, hor: 0xc6d8ea, sunC: 0xffeeda, sunI: 1.0, hemS: 0xc8dcff, hemG: 0x8494b4, hemI: .86, fog: 0xbccfe4, fd: .0072, dir: [.6, .5, .5], cloud: .45, cl: 0xf0f6ff, bloom: .28, grade: [.97, 1, 1.05] },
      noon: { top: 0x3c84c8, hor: 0xd8e8f4, sunC: 0xfff8e8, sunI: .74, hemS: 0xd8e6ff, hemG: 0x8e9cb6, hemI: .74, fog: 0xd0e0ee, fd: .0058, dir: [.25, .72, .45], cloud: .3, cl: 0xffffff, bloom: .25, grade: [1, 1, 1.02] },
      alpenglow: { top: 0x474c8c, hor: 0xf0a08c, sunC: 0xff9c88, sunI: 1.15, hemS: 0xc6a6d0, hemG: 0x666c98, hemI: .95, fog: 0xc497a6, fd: .0072, dir: [-.86, .17, .25], stars: .25, cloud: .5, cl: 0xf2a8a0, bloom: .5, grade: [1.05, .98, 1.04], lamps: .6 },
      night: { top: 0x0b1332, hor: 0x2c3f6e, sunC: 0xa8c0ff, sunI: .62, hemS: 0x7088c8, hemG: 0x2c3858, hemI: .92, fog: 0x19264a, fd: .0088, dir: [-.35, .6, -.4], stars: 1, cloud: .2, cl: 0x445a8a, bloom: .55, grade: [.95, 1, 1.1], lamps: 1 },
      storm: { top: 0x858fa6, hor: 0xb6bdcc, sunC: 0xdfe4f0, sunI: .5, hemS: 0xc6cee0, hemG: 0x8890a6, hemI: 1.15, fog: 0xb1bacb, fd: .018, dir: [.4, .5, .3], cloud: 1, cl: 0xa4acbe, bloom: .2, grade: [.98, 1, 1.04], lamps: .5 },
      clear: { top: 0x3888d8, hor: 0xe2eef8, sunC: 0xfff6dc, sunI: .98, hemS: 0xdaeaff, hemG: 0x96a4be, hemI: .78, fog: 0xd6e4f0, fd: .005, dir: [.6, .55, -.3], cloud: .25, cl: 0xffffff, bloom: .3, grade: [1.02, 1.01, 1] }
    },
    moodFor: () => ['blue', 'noon', 'alpenglow', 'night', 'storm', 'clear'][Math.min(5, S.st)],
    audio: { scales: { blue: [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7], noon: [587.3, 659.3, 740, 880, 987.8, 1174.7], alpenglow: [440, 523.3, 587.3, 659.3, 784, 880], night: [392, 466.2, 523.3, 587.3, 698.5, 784], storm: [349.2, 415.3, 466.2, 523.3, 622.3], clear: [587.3, 659.3, 740, 880, 987.8, 1174.7, 1318.5] }, timbre: 'sine', density: .2, len: 2.8, wind: .26, windF: 880, humF: .82 },
    hum: () => { const c = catNow(); return Math.max(S.st === 3 ? clamp(1 - dTo(player.x, player.z, PUMP) / 46, 0, 1) * .85 : 0, S.st < 5 ? clamp(1 - dTo(player.x, player.z, GUN) / 15, 0, 1) * .28 : 0, S.st === 3 ? clamp(1 - dTo(player.x, player.z, c) / 15, 0, 1) * .55 : 0); },
    CLUES: {
      tread: ['Corduroy through the talus', 'Two wide bands of ridged tread come off the groomed run, cross the place where the haypiles were, and reverse back out. Not an animal. Animals don’t reverse.'],
      snowmade: ['Snow that did not fall', 'The “midnight snowfall” by the jump tastes of pond water and additive. It came out of the snow gun, which runs on a timer: on at 02:00, off at 05:30.'],
      trail: ['Gulo’s tracks go east', 'Five toes, heavy claws, left hind turned in. They leave the Bench at dusk and go east, over the creek bed and up the cornice. Not toward the haypiles. Not down to the creek.'],
      alibi: ['The elk above the cornice', 'Gulo’s tracks end at an elk carcass above the cliff. The frost set at sundown: one line of prints going in, a bed beside the elk, one line out at dawn. He was there all night.'],
      sign: ['New this season', 'The trail map at the top of the lift: “NEW THIS SEASON! Marmot Bench Terrain Park · 100% snowmaking coverage · groomed nightly.” The sticker sits on the north talus.']
    },
    ITEMS: { hay: ['Exhibit A: a flat haypile', 'Clover and sedge, pressed thin as bark, with corduroy tread stamped clean across it. It never left the talus.'], log: ['Exhibit C: the pump log', '“STONY CREEK INTAKE · DRAW 900 GAL/MIN · START 22:00 · STOP 05:00.” Every night this week. In the margin: “creek low?? ask someone.”'] },
    DISC: {
      disc: ['Lost and found', "A milk crate by the lift hut door: one glove, one ski pole, a child's goggle, and a disc golf disc that has plainly come a long way on a strong wind. Under the mud, in marker: 'WENDELL. If found, say nice.'", 'At the top of the chairlift.', { pika: "It's a plate. Somebody lost a plate. I object to littering, and I want it.", ermine: "It's travelled! Lowland oak, a small black dog, and a man apologising.", goat: "'Say nice.' ...Nice." }],
      mitts: ['The mitten tree', "Under the lift line stands a small fir hung with every glove that ever fell off a chair. Forty-one of them, no two alike. Somebody has started pairing them by colour. Somebody else has stopped.", 'Under the chairlift, about halfway up.', { pika: "Forty-one left hands. What do they DO up there?", ermine: "Each one smells of a different warm thing. It's a library.", goat: "They sweat in them. It dries. I'm not proud of what I know about this tree." }],
      salt: ['The salt bag', "Behind the lodge, a fifty-pound sack of road salt has split along its seam and spilled a small white delta across the car park. To a human it is a trip hazard. To a certain kind of animal it is the promised land, with a barcode.", 'Behind the lodge, at the bottom of the run.', { goat: "...I'm going to need a moment. Possibly a season.", pika: "The bailiff is compromised. Let the record show the bailiff is compromised.", ermine: "I've never seen him move that fast. He hasn't moved. But his eyes have." }],
      board: ['The lodge noticeboard', "Cork, pins, and a season of paper. 'SNOWMAKING TECH WANTED · nights · must like solitude.' 'LOST: one glove (left).' A county bulletin, curling: 'Lake Serenity amenity works remain under STOP-WORK ORDER, per Water Quality.' And a child's drawing of the mountain with a bear on it. There are no bears here. The bear is waving.", 'On the lodge wall.', { pika: "A pond got a stop-work order. A POND. I want one. I want two.", ermine: "'Must like solitude.' That's a lonely job, up here at night, with a creek going quiet. No wonder nobody asked anybody.", goat: "Somewhere there's a pond with a lawyer. Good for the pond." }],
      thermos: ['The groomer’s thermos', "On the snowcat's track guard, forgotten: a steel thermos with a strip of tape on it. 'ED · NIGHTS · do not touch (this means you, Kyle).' It is still warm. Tomato.", 'On the snowcat, when it’s parked by the terrain park.', { goat: "Salt. A great deal of it. The man is a mineral deposit in a hat.", pika: "A man named Ed flattened my pantry and then had SOUP.", ermine: "There's a photo taped up in the cab. Two kids and a dog. He's just a fellow with a job, isn't he. That's the annoying part." }],
      register: ['The summit register', "On the saddle above the Bench, a cairn; in the cairn, a coffee tin; in the tin, a notebook where humans who walked up write that they walked up. The last entry is from before the lift: 'Quiet up here. Saw a wolverine (!!!) on the east cliffs. Nobody will believe me.' Nobody did.", 'On the saddle, north of the talus.', { goat: "That was the summer of the long lichen. He was a cub. I remember the human. It sat down very suddenly.", pika: "A prior sighting! Unsworn, undated, in a coffee tin. I'll allow it.", ermine: "Three exclamation marks. Humans only do that for the good ones." }]
    },
    NEWS: { gunOff: 'swung the snow gun off the scene', beenIn: 'got into the talus', b1: 'broke the sentry’s testimony', b2a: 'had the snowfall struck from the record', b2b: 'proved where Gulo really was', b3: 'broke the nutcracker’s testimony', closed: 'won the case', lure: 'set the lure', photo: 'got the photograph', rode: 'rode the chairlift' },
    cards: { intro: [['Cold Case', 'First snow on Marmot Ridge. Overnight, the pikas’ haypiles vanished, and Stony Creek stopped running under its ice.', '', 'Field Notes · Five'], ['', 'The mountain has convened a Moot and accused the wolverine: he is large, he lives alone, and he was seen. The sentence is exile over the pass, before the storm.<br><br>Nobody else would defend him. So the court has appointed three.', '']],
      outro: [['Cold Case', 'The photograph is on the wall of the patrol hut now: one wolverine, mid-stride, an elk bone in his mouth, annoyed. Under it somebody has pinned the letter from the state. It has the word <i>pending</i> in it eleven times.', '', 'Field Notes · Five'], ['', 'The Marmot Bench Terrain Park did not open. The night pump was shut off the same week. Stony Creek ran all winter under its ice, and said so.<br><br>The talus was restocked on a Thursday, by a man named Ed, with his hat in his hand.', ''], ['', 'The Moot’s own record of the case is a flat rock, and reads, in full:<br><br><i>Not guilty. Adjourned until spring.</i>', ''], ['', 'Next: nine hundred miles upstream, there is a wall.', 'end']] },
    palTalk(k) {
      const st = S.st, c = (q) => S.clues.includes(q), hint = {
        pika: () => st === 0 ? (has('hay') ? "Exhibit A is entered. Walk me to the stump and I'll put it against his 'taken.'" : c('tread') ? "That crevice is one pika wide, and I am one pika. Ask me. I'll object, and then I'll go." : "My hay is under that jump. I can smell it through the fan snow. Get the fan off it and I'll do the rest.")
          : st === 1 ? (c('snowmade') ? "'Midnight snowfall.' Hand me the bailiff's findings and stand well back." : "It did not snow last night. I was up. I'm always up. Somebody get the bailiff to lick it.")
          : st === 2 ? (c('alibi') ? "An elk, a frost, and one line of prints. Take me to the stump." : "My client says he went east. Nobody followed his tracks, because nobody ever does. Follow them.")
          : st === 3 ? (flag('b3') ? (c('sign') ? "I have the what and I have the why. Take me to the Bench. Cover your ears." : "I can say what happened. I need the WHY. It's on a board at the top of the chairs.") : has('log') ? "Exhibit C. Ten until five. He counted the hours himself. Stump. Now." : "That growl is not my client. It's inside a fence by the creek. Slip goes under fences.")
          : st === 4 ? "I place the lure and I give the cue. A cue is only an objection the right way up." : "Store-bought. But she carried it up the hill herself. ...We'll allow it.",
        ermine: () => st === 0 ? (!flag('gunOff') ? "There's writing under that fan snow. I can smell the edges of it. But it's being buried faster than I can read. Somebody large should take it up with the fan." : !c('tread') ? "Something heavy's been across that jump. Walk me over. I'll read it out. I do voices." : "Tread: in, out, twice. After that it's hay, and hay's a pika matter. I only eat the— never mind.")
          : st === 1 ? "I read snow, I don't taste it. Tasting's Bartleby. He has the tongue of a much more thoughtful animal."
          : st === 2 ? (!c('trail') ? "Gulo walked out of here last night, and his feet will have said where. East side of the Bench. Point me at the snow." : !c('alibi') ? "I took it to the foot of the cliff. Bartleby has to take it over the top. I'd go, but I tunnel. I don't ascend." : "East, cliff, elk, frost. It reads beautifully. Take it to the stump.")
          : st === 3 ? (has('log') ? "Got the page! It's initialled. Humans initial everything. It's how they mark territory." : "A fence with a gap at the bottom is just a door with opinions. Get me near that shed. And mind the snowcat. It can't see me down there. It can see you.")
          : st === 4 ? "I'll be in the cage, under the snow, holding two bits of metal together with my teeth. I've had worse jobs. I've had this job, really. It's all holding things with your teeth." : "Not guilty! And nobody got eaten. That's two personal bests.",
        goat: () => st === 0 ? (!flag('gunOff') ? "The fan is snowing on the evidence. There's a snowball by the Bench that could discuss it. I would prefer not to. Ask me at the fan and I will." : "It's swung. I've nothing left to shove. I'll bail.")
          : st === 1 ? (c('snowmade') ? "Pond. Pipe. Something clever. No salt. I've said my piece." : "I've been asked to lick a great many things. This is the first time it's been for the court. Take me to the jump.")
          : st === 2 ? (!c('trail') ? "He went east. I know because I'm usually what's east. Have the stoat read the snow first. I only do the cliff." : !c('alibi') ? "Over the cornice. It's a walk, for me. Ask at the foot of the cliff and I'll go up." : "An elk, a frost, one set of prints. I'd take that to a jury, if we had one. We have a marmot.")
          : st === 3 ? "The latch on that gate has salt on it. I would prefer not to say how I know. Slip goes under. I go and stand wherever the snowcat isn't."
          : st === 4 ? "I hold the post. I'm a thing that holds. It's most of bailiffing." : "There's a bag of salt in the car park. Split. I'm telling you as a friend, and so you'll know where to find me."
      };
      return [L(k, hint[k]())];
    },
    tasks() {
      const st = S.st, f = (k) => S.clues.includes(k), q = [{ h: 'The sentry', sub: 'Burdock saw something big at the haypiles.', items: [{ t: 'Hear the Moot out, at the Bench', done: flag('met') }, { t: 'Hear Burdock, at the witness stump', done: flag('t1') }, { t: 'Swing the snow gun off the jump (Bartleby: roll the big snowball into its sled)', done: flag('gunOff') }, { t: 'Read the snow on the jump (Slip)', done: f('tread') }, { t: 'Get into the crevice in the talus (Thistle)', done: flag('beenIn') }, { t: 'Carry the flat haypile to the evidence stone at the Bench', done: has('hay') }, { t: 'Present it against the right statement (Thistle)', done: flag('b1') }] }];
      if (st >= 1) q.unshift({ h: 'The hare', sub: 'Dither saw big tracks on top of the midnight snowfall.', items: [{ t: 'Hear Dither, at the stump', done: flag('t2') }, { t: 'Taste the new snow on the jump (Bartleby)', done: f('snowmade') }, { t: 'Have the snowfall struck from the record', done: flag('b2a') }, { t: 'Find Gulo’s own tracks, east of the Bench (Slip)', done: f('trail') }, { t: 'Follow them over the cornice (Bartleby)', done: f('alibi') }, { t: 'Present where he really was', done: flag('b2b') }] });
      if (st >= 3) q.unshift({ h: 'The nutcracker', sub: 'Pinyon heard growling at the creek, all night.', items: [{ t: 'Hear Pinyon, at the stump', done: flag('t3') }, { t: 'Get the pump log from inside the fence at the bend of the creek (Slip, under the snow). Mind the snowcat', done: has('log') }, { t: 'Present it', done: flag('b3') }, { t: 'Ride the chairlift to the trail map at the top', done: f('sign') }, { t: 'The closing argument (Thistle)', done: flag('closed') }] });
      if (st >= 4) q.unshift({ h: 'The photograph', sub: 'All three, same breath.', items: [{ t: 'Carry the elk bone to the mark in front of the camera', done: flag('lure') }, { t: 'Brace the camera post (Bartleby)', done: flag('photo') || held('brace') }, { t: 'Hold the battery contact, inside the cage (Slip, under the snow)', done: flag('photo') || held('contact') }, { t: 'Stand on the mark and give the cue (Thistle)', done: flag('photo') }, { t: 'See who is up on the talus', done: flag('done') }] });
      return q;
    },
    objective() {
      const st = S.st, me = MY.char, f = (k) => S.clues.includes(k), near = (p, r) => dTo(player.x, player.z, p) < r;
      if (!flag('met')) return { t: 'The Moot is waiting for its counsel', at: BENCH };
      if (st <= 3 && !flag(WIT[curW()].heard)) return { t: `Hear ${WIT[curW()].name} at the witness stump`, at: STAND };
      if (st === 0) {
        if (!flag('gunOff')) return me === 'goat' ? { t: ball.r < 1.2 ? 'Roll the snowball about until it’s big' : 'Shove the snowball into the snow gun’s sled', at: near([ball.x, ball.z], 3.5) && ball.r >= 1.2 ? GUN : [ball.x, ball.z] } : { t: 'A snow gun is burying the scene. That’s a shoving job', at: GUN };
        if (!f('tread')) return { t: me === 'ermine' ? 'Read the snow on the jump' : 'There’s a pattern in the snow on the jump', at: TREAD };
        if (!has('hay')) { const v = S.c.hay, inn = near(HOLLOW, 3.2); if (holding('hay')) return inn ? { t: 'Squeeze back out with it', at: HOLLOW } : { t: 'Carry the flat haypile to the evidence stone', at: EXH }; if (v && v[0] === '@') return { t: 'The haypile is on its way to the Bench', at: EXH };
          if (v) return { t: 'Carry the flat haypile to the Bench', at: [carryAt('hay')[0], carryAt('hay')[2]] }; return me === 'pika' ? { t: inn ? 'Pick up what’s left of the haypile' : 'Squeeze into the crevice', at: inn ? HOLLOW : MOUTH } : { t: 'A crevice in the talus, one pika wide', at: MOUTH }; }
        return { t: 'Present Exhibit A to the sentry', at: STAND }; }
      if (st === 1) return !f('snowmade') ? { t: me === 'goat' ? 'Taste the new snow on the jump' : 'That “midnight snowfall” wants tasting', at: PILE } : { t: 'Present the snow to the hare', at: STAND };
      if (st === 2) { if (!f('trail')) return { t: me === 'ermine' ? 'Read the snow east of the Bench' : 'Gulo’s own tracks start east of the Bench', at: TRAIL }; if (!f('alibi')) return me === 'goat' ? { t: 'Follow the tracks over the cornice', at: [CACHE[0], CACHE[1], heightAt(CACHE[0], CACHE[1])] } : { t: 'The tracks go up the east cliff. That’s a climb', at: CLIFF }; return { t: 'Present where Gulo really was', at: STAND }; }
      if (st === 3) { if (!has('log')) return me === 'ermine' ? (inPump(player.x, player.z) ? { t: 'The clipboard on the shed door', at: LOGAT } : { t: 'Burrow under the fence at the bend of the creek', at: GATE }) : { t: 'The growl is in the fenced shed by the creek', at: GATE }; if (!flag('b3')) return { t: 'Present the pump log to the nutcracker', at: STAND };
        if (!f('sign')) return player.z < -40 && player.x < -45 ? { t: 'Read the trail map', at: MAP } : { t: 'Ride the chairlift to the trail map', at: [LIFT.x + 3, LIFT.z0 + 1] }; return flag('closed') ? { t: 'Hear the verdict', at: BENCH } : flag('summing') && KNOW[me] && isPlayed('pika') ? { t: 'Tell Thistle: ' + KNOW[me], at: STAND } : { t: 'Sum up for the Moot', at: STAND }; }
      if (st === 4) { if (!flag('lure')) return holding('bone') ? { t: 'Put the bone on the mark, in front of the camera', at: MARK } : S.c.bone && S.c.bone[0] === '@' ? { t: 'The bone is on its way to the camera', at: MARK } : { t: 'Carry Gulo’s elk bone to the camera', at: [carryAt('bone')[0], carryAt('bone')[2]] };
        const n = { goat: ['Brace the camera post', CAM], ermine: [inCage(player.x, player.z) ? 'Hold the battery contact' : 'Burrow under the cage to the battery', BOX], pika: [held('brace') && held('contact') ? 'Give the cue' : 'Stand on the mark, ready to give the cue', MARK] }[me]; return { t: n[0], at: n[1] }; }
      return flag('done') ? { t: 'The mountain is yours. Mind the cornice.' } : { t: 'Somebody is up on the talus', at: BALE };
    },
    onOp(o, local) { if (o.t !== 'f') return; if (o.k === 'closed') say(D.verdict); if (o.k === 'photo' && !flag('dawn')) say(D.flash()); if (o.k === 'summing' && !local && KNOW[MY.char]) toast(`Thistle is summing up, and needs the order. Only you know this: <b>${KNOW[MY.char]}</b> Tell her.`, 14000); },
    onSense(k) {
      if (k === 'hay' && judge && dTo(player.x, player.z, BENCH) < 13 && S.st < 5) { judge.wake = 5; bubble(pick(["Sustained! ...What was it?", "Overruled. Probably.", "Mm? Is it spring?", "The court heard that. The court wishes it hadn't."]), judge.g); return true; }
      if (k === 'salt' && dTo(player.x, player.z, GATE) < 8) { bubble("Salt on the gate latch. A mitten. Soup. Something comes here every dawn.", player.g, 4400); return true; }
      if (k === 'salt' && catG && dTo(player.x, player.z, [catG.position.x, catG.position.z]) < 7 && S.st !== 3) { bubble("The seat. Years of sitting. It's practically a lick with a steering wheel.", player.g, 4400); return true; }
      if (k === 'salt' && dTo(player.x, player.z, [LODGE[0] + 11.4, LODGE[1] - 1]) < 9) { bubble("Road salt. Fifty pounds of it. I'm going to walk away now. Watch me walk away.", player.g, 4400); return true; }
      return false;
    },
    force(p) { if (S.st >= 5 || !gunHead) return null; const d = gunDir(), rx = p.x - GUN[0], rz = p.z - GUN[1], al = rx * d[0] + rz * d[1], pe = Math.abs(rx * d[1] - rz * d[0]); if (al < 1.4 || al > 15 || pe > .9 + al * .3 || p.y > gunHead.userData.y + 3) return null; const k = 8.5 * (1 - al / 15); return [d[0] * k, 0, d[1] * k]; },
    canBurrow: (x, z) => snowy(x, z) && x < cliffX(z) - 1.5,
    sync() {
      /* a stage never depends on someone finishing a conversation: 'plan' and 'dawn' are also set by tick if a scene is cut short */
      if (flag('b1') && S.st < 1) stage(1); if (flag('b2a') && S.st < 2) stage(2); if (flag('b2b') && S.st < 3) stage(3); if (flag('plan') && S.st < 4) stage(4); if (flag('dawn') && S.st < 5) stage(5);
      const st = S.st, off = flag('gunOff'), end = st >= 5, f = (k) => S.clues.includes(k);
      if (ball) { ball.on = !off; ball.r = Math.max(ball.r, S.ballR || .8); } if (snowLump) snowLump.visible = off;
      if (treadT) treadT.im.visible = off && (flag('rv_tread') || f('tread')); if (trailT) trailT.im.visible = flag('rv_trail') || f('trail');
      for (const m of [banner, tapeM, creekM, baleM]) if (m) m.visible = end; if (dana) dana.g.visible = end; if (camLed) camLed.material.color.setHex(flag('photo') ? 0xff3020 : 0x3a1410); if (camPost) camPost.rotation.z = flag('photo') || (st === 4 && held('brace')) ? 0 : .2;
      /* the witness of the hour stands on the stump; the others wait their turn */
      const cw = flag('closed') || st > 3 ? 0 : curW(); for (const [n, k] of [[1, 'burdock'], [2, 'dither'], [3, 'pinyon']]) { const w = NPCS[k]; if (!w || !w.seat) continue; const to = n === cw ? w.stand : w.seat; if (dTo(w.g.position.x, w.g.position.z, to) > .3) { npcMove(w, to[0], to[1], to[2]); w.g.rotation.y = to[3]; w.face = to[3]; } }
      if (gulo) { const to = st < 4 ? gulo.seat : st === 4 ? (flag('photo') ? (flashed ? PAST : [MARK[0] + .5, MARK[1] - .9]) : WAIT) : [BALE[0] + 5, BALE[1] + 4.5], d = dTo(gulo.g.position.x, gulo.g.position.z, to); if (d > 1.2) { if (d > 75 || st < 4) { gulo.goto = null; npcMove(gulo, to[0], to[1]); if (st < 4) gulo.g.rotation.y = gulo.face; } else gulo.goto = [to[0], to[1]]; } }
    },
    tick(dt, t) {
      if ((flag('closed') && !flag('plan')) || (flag('photo') && !flag('dawn'))) { if (!Dlg.on && !sheetOpen) { lateT += dt; if (lateT > 4) { lateT = 0; setFlag(flag('photo') ? 'dawn' : 'plan'); } } } else lateT = 0;
      /* the snow gun: swings when shoved, and never stops talking */
      if (gunHead) { const u = gunHead.userData, want = flag('gunOff') ? u.b : u.a; gunHead.rotation.y += angDiff(want, gunHead.rotation.y) * Math.min(1, dt * 2.2); const on = S.st < 5; gunBeam.visible = on; u.fan.rotation.z += dt * (on ? 30 : 0);
        if (on && dTo(player.x, player.z, GUN) < 60) { puffT -= dt; if (puffT <= 0) { puffT = .1; const d = gunDir(); puff(GUN[0] + d[0] * 1.6, u.y, GUN[1] + d[1] * 1.6, d[0] * rr(5, 8) + rr(-.7, .7), rr(.1, 1.5), d[1] * rr(5, 8) + rr(-.7, .7), rr(.9, 1.6), 0xffffff, rr(.8, 1.5)); } } }
      if (ball) { ball.mesh.scale.setScalar(ball.r); ball.lift = ball.r * .82; }
      /* inside the knot of boulders the camera comes in close and looks down; it goes back to where it was on the way out */
      { const inn = !SPEC && dTo(player.x, player.z, HOLLOW) < 3.2; cam.dist += ((inn ? 3 : 6.4) - cam.dist) * Math.min(1, dt * 4); if (inn) { if (camWas === null) camWas = cam.pitch; if (cam.pitch < 1.05) cam.pitch += (1.05 - cam.pitch) * Math.min(1, dt * 4); } else if (camWas !== null) { cam.pitch = camWas; camWas = null; } }
      /* the snowcat: parked by day, on its round at night */
      if (catG) { const c = catNow(), y = heightAt(c[0], c[1]), night = S.st === 3; catG.position.set(c[0], y + (night ? Math.sin(t * 31) * .012 : 0), c[1]); catG.rotation.y = c[2]; catG.lights.forEach(l => l.material.color.setHex(night ? 0xfff2c0 : 0x77756a)); catG.beams.forEach(b => b.visible = night);
        if (catLamp) { catLamp.position.set(c[0] + Math.sin(c[2]) * 7, y + 2.6, c[1] + Math.cos(c[2]) * 7); catLamp.userData.i = night ? 11 : 0; } catG.op.anim(dt, t, { speed: 0, hold: night ? 2 : 0 }); catG.thermos.visible = !night; catG.col.on = !night;
        /* the headlight fan is a flat sheet on a hillside: tilt it with the slope (in build) and lift it clear of the bumps */
        if (night && started && !paused() && dTo(player.x, player.z, c) < 17) { edT -= dt; if (edT <= 0) { edT = rr(12, 20); bubble(pick(["...copy, base. Grooming Marmot Bench.", "...no, creek's fine. Probably. Somebody'd say.", "...Kyle. If you touched my thermos, Kyle.", "...hundred percent coverage, they said. Hundred percent of my night."]), catG, 4200); } }
        if (night) { const a = catG.w.at(), y0 = heightAt(a[0], a[2]); let off = 0; for (const da of [-.36, 0, .36]) for (const d of [3, 7, 11, 14]) { const px = a[0] + Math.sin(a[3] + da) * d, pz = a[2] + Math.cos(a[3] + da) * d; off = Math.max(off, heightAt(px, pz) - (y0 - (pz - a[2]) * .151)); } catG.w.flat = y0 + off; } }
      if (judge) { judge.wake = Math.max(0, (judge.wake || 0) - dt); if (judge.c.doze > .7 && dTo(player.x, player.z, BENCH) < 30) { zT -= dt; if (zT <= 0) { zT = 1.6; const p = judge.g.position; puff(p.x + .25, p.y + 1.15, p.z + .35, .22, .55, .1, 1.9, 0xdfe8ff, .24); } } }
      for (const q of gallery) { q.st.talk = 0; q.st.look = Math.sin(t * .4 + q.ph) * .5; q.c.anim(dt, t + q.ph, q.st); }
      /* nobody playing Slip: she goes under the cage wire on her own */
      { const n = NPCS.pal_ermine; if (n && n.g.visible && S.st === 4 && !flag('photo')) { const d = dTo(n.g.position.x, n.g.position.z, BOX); if (d < 5.5 && d > .7) { n.goto = null; npcMove(n, BOX[0], BOX[1]); burst(BOX[0], heightAt(BOX[0], BOX[1]) + .2, BOX[1], 6, 0xffffff, .3); } } }
      /* the bone leaves the mark in a wolverine */
      if (boneM && gulo) { if (flag('photo') && !bitten && (flag('dawn') || dTo(gulo.g.position.x, gulo.g.position.z, MARK) < 2.4)) bitten = true; boneM.visible = flag('lure') && !bitten; gulo.c.mouthBone.visible = bitten; }
    },
    build() {
      terrain({ size: 260, n: 176, height: hRaw, color: gCol, shade: (x, z) => sstep(.42, .78, fbm(x * .03 + 11, z * .03 + 4, 2)) });
      const box = GEO.box, cyl = GEO.cyl, sph = GEO.sph, Y = (p) => heightAt(p[0], p[1]), V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]), UP = new THREE.Vector3(0, 1, 0); let g;
      const rod = (a, b, r, col, add) => { const d = V3(b).sub(V3(a)), m = mesh(cyl, col, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, d.length(), r); m.quaternion.setFromUnitVectors(UP, d.normalize()); (add || scene).add(m); return m; };
      const snowM = new THREE.MeshLambertMaterial({ color: 0xe9eef8 }), rockM = M(0xffffff), steel = M(0x7c878c), dark = M(0x2a2d33), wood = M(0x6b5440), orange = M(0xff7a2b);
      const linkTex = canvasTex(64, 64, (c) => { c.strokeStyle = '#b4bec4'; c.lineWidth = 3; for (let i = -64; i < 128; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 64, 64); c.stroke(); c.beginPath(); c.moveTo(i + 64, 0); c.lineTo(i, 64); c.stroke(); } }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }), linkM = new THREE.MeshLambertMaterial({ map: linkTex, alphaTest: .4, side: THREE.DoubleSide, transparent: false });
      /* a run of chain-link: mesh, posts, and a wall that stops everyone except a burrower */
      const fence = (x0, x1, z0, z1, y, h) => { const posts = [], side = (ax, az, bx, bz) => { const len = Math.hypot(bx - ax, bz - az), pg = new THREE.PlaneGeometry(len, h), uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / .45, uv.getY(i) * h / .45); const pl = new THREE.Mesh(pg, linkM); pl.position.set((ax + bx) / 2, y + h / 2 + .12, (az + bz) / 2); pl.rotation.y = -Math.atan2(bz - az, bx - ax); scene.add(pl); rod([ax, y + h + .12, az], [bx, y + h + .12, bz], .04, steel); const n = Math.max(1, Math.round(len / 2.4)); for (let i = 0; i <= n; i++) posts.push({ x: lerp(ax, bx, i / n), y: y + h / 2 + .1, z: lerp(az, bz, i / n), sx: .06, sy: h + .3, sz: .06 }); };
        side(x0, z0, x1, z0); side(x1, z0, x1, z1); side(x1, z1, x0, z1); side(x0, z1, x0, z0); inst(cyl, steel, posts); const o = { low: true, climb: false, noCam: true }, t = y + 3.6; block(x0 - .15, x1 + .15, z0 - .15, z0 + .15, t, o); block(x0 - .15, x1 + .15, z1 - .15, z1 + .15, t, o); block(x0 - .15, x0 + .15, z0, z1, t, o); block(x1 - .15, x1 + .15, z0, z1, t, o); };

      /* snow-laden pines: dark boughs under a white lid, thick below the Bench and thin toward the ridge */
      { const pine = (seed) => { const tier = (r, h, y, s) => { const q = new THREE.ConeGeometry(r, h, 7, 1, true), p = q.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const k = 1 + (hash2(i + Math.round(seed * 9), Math.round(y * 5)) - .5) * .4; p.setXYZ(i, p.getX(i) * k, p.getY(i) - (k - 1) * 1.1, p.getZ(i) * k); } return tinted(q, mx(0, y, 0, 1, 1, 1, 0, s, 0), leaf3(0x2b5a50, .14)); }, parts = [tinted(new THREE.CylinderGeometry(.15, .3, 2.6, 5, 1, true), mx(0, 1.3, 0, 1), barkCol(0x4a3a30))];
          for (const [r, h, y, s] of [[1.9, 2.5, 2.9, 0], [1.5, 2.3, 4.3, 1.1], [1.1, 2.1, 5.6, 2.3], [.66, 1.8, 6.9, 3.1]]) { parts.push(tier(r, h, y, seed + s)); parts.push(tinted(new THREE.ConeGeometry(r * .8, h * .6, 7, 1, true), mx(0, y + h * .24, 0, 1, 1, 1, 0, seed + s + .4, 0), (nn) => { const l = .74 + nn.x * .05 + rnd() * .06; return [l * .94, l * .98, l * 1.06]; })); } return buildGeo(parts); };
        const T0 = pine(.2), T1 = pine(1.3), lists = [[], []];
        for (let gx = -118; gx <= 118; gx += 7) for (let gz = -118; gz <= 118; gz += 7) { const x = gx + rr(-3, 3), z = gz + rr(-3, 3), d = Math.hypot(x, z); if (d > 124) continue; const cx = cliffX(z);
          if (onRun(x, z) > .02 || (Math.abs(x - LIFT.x) < 8.5 && z < LIFT.z0 + 12) || talus(x, z) > .03 || dTo(x, z, JUMP) < 15 || dTo(x, z, COURT) < 21 || creekD(x, z) < 7 || inPump(x, z, 5) || (Math.abs(x - CATX) < 6.5 && z > -24 && z < 46) || dTo(x, z, CAM) < 13 || dTo(x, z, LODGE) < 21 || dTo(x, z, [-60, -74]) < 14 || segDist(x, z, GUN[0], GUN[1], BALL0[0], BALL0[1]) < 8 || segDist(x, z, TRAIL[0], TRAIL[1], CLIFF[0], CLIFF[1]) < 5 || Math.abs(x - cx) < 4 || dTo(x, z, CACHE) < 7 || segDist(x, z, WAIT[0], WAIT[1], PAST[0], PAST[1]) < 5 || dTo(x, z, [-8, -52]) < 6 || x > 96) continue;
          if (d < 104 && rnd() > (z > 24 ? .8 : z > -36 ? .5 : .2) * (x > cx ? .45 : 1)) continue;
          const s = rr(1.4, 2.5) * (z < -50 ? .75 : 1); lists[rnd() < .5 ? 0 : 1].push({ x, y: heightAt(x, z) - .25, z, s, sy: s * rr(.9, 1.2), ry: rnd() * TAU, c: [rr(.9, 1.05), rr(.9, 1.05), rr(.92, 1.06)] }); addCol(x, z, .34 * s); }
        inst(T0, VMAT, lists[0]); inst(T1, VMAT, lists[1]); WORLD.pine = T0; }
      /* the north talus: what the snowcat left of it */
      { const rocks = [], caps = [], pg = poly(77), add = (x, z, s, col) => { const h = heightAt(x, z), v = rr(.42, .6), sy = s * rr(.6, .9); rocks.push({ x, y: h + s * .2, z, sx: s, sy, sz: s * rr(.75, 1.1), rx: rnd() * .5, ry: rnd() * TAU, c: [v, v * .98, v * 1.04] }); if (s > .95) caps.push({ x: x + rr(-.1, .1), y: h + s * .2 + sy * .8, z, sx: s * .64, sy: s * .16, sz: s * .58, ry: rnd() * TAU }); if (col) addCol(x, z, s * .72, col === 1 ? { top: h + s * .9 } : {}); };
        for (const q of scatter(230, 20, (x, z) => talus(x, z) > .15 && dTo(x, z, JUMP) > 10.5 && dTo(x, z, HOLLOW) > 6.4 && dTo(x, z, TREAD) > 3 ? { x, z } : 0, -16, -18)) { const s = rr(.4, 1.5); add(q.x, q.z, s, s > 1 ? 1 : 0); }
        for (const q of scatter(70, 104, (x, z) => talus(x, z) < .01 && onRun(x, z) < .01 && dTo(x, z, COURT) > 19 && Math.abs(x - LIFT.x) > 5 && creekD(x, z) > 4 && !inPump(x, z, 3) && Math.abs(x - CATX) > 6 && dTo(x, z, CAM) > 10 && dTo(x, z, LODGE) > 19 && segDist(x, z, GUN[0], GUN[1], BALL0[0], BALL0[1]) > 7 && dTo(x, z, JUMP) > 14 && Math.abs(x - cliffX(z)) > 3 ? { x, z } : 0)) { const s = rr(.5, 1.7); add(q.x, q.z, s, s > 1 ? 1 : 0); }
        /* the knot of boulders the machine couldn't flatten, and the pocket inside it */
        const ma = Math.atan2(MOUTH[1] - HOLLOW[1], MOUTH[0] - HOLLOW[0]); for (let i = 0; i < 10; i++) { const a = ma + (i + .5) / 10 * TAU, x = HOLLOW[0] + Math.cos(a) * 3.75, z = HOLLOW[1] + Math.sin(a) * 3.75; add(x, z, rr(1.9, 2.4), 2); } for (let i = 0; i < 7; i++) { const a = rnd() * TAU; add(HOLLOW[0] + Math.cos(a) * 5.6, HOLLOW[1] + Math.sin(a) * 5.6, rr(.8, 1.4), 0); }
        inst(pg, rockM, rocks); inst(Critter.SPH, snowM, caps, { cast: false, recv: false });
        const hy = Y(HOLLOW); g = group(mesh(cyl, 0xd0bc72, 0, .05, 0, 2.5, .08, 2.5)); for (let i = -4; i <= 4; i++) g.add(mesh(box, 0xa8945a, i * .5, .1, 0, .12, .05, Math.sqrt(6.2 - i * i * .25) * 1.9)); for (let i = 0; i < 12; i++) g.add(mesh(box, pick([0x9aa850, 0xc8b060, 0x7f9048]), rr(-1.8, 1.8), .13, rr(-1.8, 1.8), rr(.3, .7), .03, .06, 0, rnd() * 3)); g.position.set(HOLLOW[0], hy, HOLLOW[1]); g.rotation.y = .5; scene.add(g);
        scene.add(mesh(box, dark, MOUTH[0] + .5, Y(MOUTH) + .5, MOUTH[1] - .4, .5, 1, .5, 0, ma, .1)); }
      /* the Bench, and the court that sits around it */
      { const by = 12; g = group(mesh(blob(3, 1), M(0x77747c), 0, .32, 0, 4.4, .62, 2.7), mesh(blob(8, 1), snowM, -1.6, .78, -.7, 2.2, .25, 1.4), mesh(blob(6, 1), M(0x6c6a72), 3.9, .2, 1.2, 1.2, .5, 1)); g.position.set(BENCH[0], by, BENCH[1]); scene.add(g); addPlat({ x: BENCH[0], z: BENCH[1], r: 2.7, y: by + .9 }); for (const dx of [-2, 0, 2]) addCol(BENCH[0] + dx, BENCH[1], 2, { top: by + .85 });
        judge = npc('judge', mkMarmot({ judge: 1 }), BENCH[0] + .2, BENCH[1] + .5, .05, { y: by + .92, talk: () => D.judge(), reach: 5, noCol: true, h: 1.5, barks: ["Order. Or the other one.", "Zzz... sustained... zzz.", "I'm not asleep. I'm deliberating.", "Is it spring?"] }); judge.tick = (dt, t, st) => { st.awake = (judge.wake || 0) > 0 || Dlg.on; };
        g = group(mesh(cyl, 0x5d4a38, 0, .35, 0, .78, .7, .86), mesh(cyl, 0xcdb48a, 0, .705, 0, .7, .02, .7), mesh(blob(4, 1), snowM, .5, .1, -.6, .6, .2, .5)); g.position.set(STAND[0], by, STAND[1]); scene.add(g); addCol(STAND[0], STAND[1], .82, { top: by + .7 }); addPlat({ x: STAND[0], z: STAND[1], r: .8, y: by + .72 });
        const onStand = (n) => !flag('closed') && S.st <= 3 && curW() === n, wit = (n, k, c, seat, o) => { const w = npc(k, c, seat[0], seat[1], seat[3], Object.assign({ y: seat[2], label: () => onStand(n) ? 'Cross-examine' : 'Talk', talk: () => onStand(n) ? [{ do: openCourt }] : D.witTalk(k)(), reach: 3, noCol: true }, o || {})); w.seat = seat; w.stand = [STAND[0], STAND[1], by + .72, .45]; return w; };
        wit(1, 'burdock', mkMarmot({ coat: 0xb8844c, saddle: 0xc89a5c, belly: 0xe4b868, sentry: 1 }), [-7.2, 20.6, by, 1.25], { barks: ["Eyes front.", "I'm not blinking. This is a long wink.", "Sentry sees all. Sentry saw most."] });
        wit(2, 'dither', mkHare(), [-8, 24.6, by, 1.45], { barks: ["Don't look at the brown half.", "I'm between coats.", "Is it me? Am I next? I'd rather not be next."] });
        scene.add(mesh(blob(11, 1), M(0x6f6d75), -5.6, by + .25, 17.6, .8, .5, .7)); wit(3, 'pinyon', mkPinyon(), [-5.6, 17.6, by + .68, .9], { barks: ["Thirty thousand. I counted.", "Seed. Seed. Seed. Just checking.", "I notice everything. It's a burden."] });
        /* the dock: a ring of stones, and the accused */
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3; scene.add(mesh(blob(20 + i, 1), M(0x6c6a72), DOCK[0] + Math.cos(a) * 2, by + .12, DOCK[1] + Math.sin(a) * 2, rr(.34, .5), rr(.22, .34), rr(.34, .5))); }
        gulo = npc('gulo', mkGulo(), DOCK[0], DOCK[1], -1.35, { talk: () => D.gulo(), reach: 3.6, r: .8, barks: ["I look like I did it.", "...", "It's fine. I'm used to it.", "I'd leave, but I'd look guilty. Guiltier."] }); gulo.seat = DOCK; gulo.face = -1.35; gulo.sp = 3.4; gulo.tick = (dt, t, st) => { st.sad = S.st < 4 && !flag('closed'); };
        { const bone = C.grp(0, -.4 * .3, .4 * .95, C.limb(C.mat(0xf4ecd6, { rim: .2 }), .035, .44, .22, 0, 0, 0, 0, Math.PI / 2), C.ball(0xf4ecd6, .24, 0, 0, .07), C.ball(0xf4ecd6, -.24, 0, 0, .07)); bone.visible = false; gulo.c.head.add(bone); gulo.c.mouthBone = bone; }
        /* the prosecution, on a snag with a view */
        g = group(mesh(cyl, 0x6a5a4c, 0, 1.5, 0, .16, 3, .22), mesh(cyl, 0x6a5a4c, .55, 2.25, 0, .07, 1.2, .09, 0, 0, -1.25), mesh(cyl, 0x6a5a4c, -.3, 2.9, .1, .05, .8, .07, 0, 0, .9), mesh(blob(2, 1), snowM, 0, 3.05, 0, .22, .1, .22)); g.position.set(-3.8, by, 18.4); scene.add(g); addCol(-3.8, 18.4, .3);
        npc('quoth', mkQuoth(), -3.05, 18.4, .75, { y: by + 2.33, talk: () => D.quoth(), reach: 3.6, noCol: true, barks: ["The prosecution rests. It's very well rested.", "Big. Dark. Low. Growls.", "I do so enjoy the acoustics.", "Devastating. I was devastating just then."] });
        /* the gong: a lost saucer sled on a dead branch */
        g = group(mesh(cyl, 0x6a5a4c, 0, 1.3, 0, .14, 2.6, .2), mesh(cyl, 0x6a5a4c, .7, 2.3, 0, .06, 1.5, .08, 0, 0, -1.3), mesh(cyl, dark, 1.2, 2, 0, .012, .5, .012)); const sled = mesh(cyl, M(0xe8493a), 1.2, 1.4, 0, .55, .05, .55, Math.PI / 2); g.add(sled); g.position.set(GONG[0], by, GONG[1]); scene.add(g); addCol(GONG[0], GONG[1], .3); WORLD.anim.push((dt, t) => { sled.rotation.z = Math.sin(t * 1.3) * .06 + (sled.userData.k || 0) * Math.sin(t * 16) * .4; sled.userData.k = Math.max(0, (sled.userData.k || 0) - dt); });
        ix({ id: 'gong', at: [GONG[0] + 1.2, GONG[1] + .8], r: 2.4, label: 'Ring it', quiet: true, when: () => flag('met'), act: () => needs('butt', () => { sfx.bell(); sled.userData.k = 1.4; judge.wake = 6; if (S.pat < 5) { setVal('pat', 5); toast('The gong reopens the session. <b>The judge’s patience is restored.</b>'); } bubble(pick(["Mm? Session. Yes. I was conferring with myself.", "I'm up. The court is up. Parts of it.", "Who rang? Was it spring?"]), judge.g, 4000); }, { call: "It wants a headbutt, and you haven't the head for it.", npc: [N("Bartleby regards the gong for some time."), L('goat', "I would prefer not to."), N("BONG.")] }) });
        /* the evidence stone */
        g = group(mesh(blob(14, 1), M(0x817e86), 0, .2, 0, 1.1, .32, .85)); g.position.set(EXH[0], by, EXH[1]); scene.add(g); addCol(EXH[0], EXH[1], .8, { top: by + .5 });
        const mkHay = () => { const q = group(mesh(box, 0xb49c56, 0, .07, 0, 1.05, .12, .72)); for (let i = -3; i <= 3; i++) q.add(mesh(box, 0x8a7a40, i * .15, .14, 0, .06, .03, .72)); for (let i = 0; i < 7; i++) q.add(mesh(box, pick([0x9aa850, 0xd0b860, 0x7f9048, 0xd8a0c0]), rr(-.45, .45), .15, rr(-.3, .3), rr(.2, .4), .02, .04, 0, rnd() * 3)); return q; };
        const exM = mkHay(); exM.position.set(EXH[0], by + .5, EXH[1]); exM.rotation.y = .4; scene.add(exM); WORLD.anim.push(() => { exM.visible = has('hay'); });
        hayM = mkHay(); carriable({ id: 'hay', at: [HOLLOW[0] + .9, HOLLOW[1] - .5], mesh: hayM, label: 'the flat haypile', rest: .12, lift: .25, when: () => S.st === 0 && !has('hay') && S.clues.includes('tread') });
        ix({ id: 'exhibit', at: [EXH[0], EXH[1] + 1.3], r: 3, label: 'Enter it as Exhibit A', when: () => holding('hay'), act: () => { consume('hay'); say(D.hayIn); }, col: 0xff9a5a });
        ix({ id: 'court', at: [STAND[0] + 1.3, STAND[1] + 1.5], r: 2.6, label: 'Cross-examine', when: () => flag('met') && S.st <= 3 && !flag('closed'), act: openCourt, col: 0xff9a5a });
        /* the gallery: whoever on the ridge is small, awake and nosy */
        const seats = [[-9.5, 28, () => mkPika({ plain: 1, coat: 0xa88458 }), .85], [-7.6, 29.6, () => mkPika({ plain: 1, coat: 0xc49e6c }), .6], [-4.8, 31, () => C.squirrel(), .7], [12.6, 30.4, () => mkPtarmigan(), 1], [14.4, 28.6, () => mkPtarmigan(), .9], [10.4, 31.6, () => mkMarmot({ coat: 0xb08a5a, saddle: 0xc09a66, belly: 0xe0b870 }), .55], [16.4, 26.4, () => mkPika({ plain: 1, coat: 0x9a7a52 }), .8]];
        for (const [x, z, mk, sc] of seats) { const c = mk(); c.g.scale.setScalar(sc); c.g.position.set(x, heightAt(x, z), z); c.g.rotation.y = Math.atan2(BENCH[0] - x, BENCH[1] - z); scene.add(c.g); gallery.push({ c, ph: rnd() * 9, st: { speed: 0 } }); addCol(x, z, .3); }
      }
      /* snow guns: a sled, a mast, a fan, and weather on a timer. The one by the jump is the one that matters. */
      const plumeM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { op: { value: .5 } },
        vertexShader: 'varying float vY; varying vec3 vN, vV; void main(){ vY = -position.y / 12.; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform float op; varying float vY; varying vec3 vN, vV; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(1., 1., 1., op * e * (1. - vY) * smoothstep(0., .06, vY)); }' });
      const mkGun = (x, z, yaw) => { const y = heightAt(x, z), q = group(mesh(box, dark, 0, .25, 0, 1.7, .3, 2.4), mesh(box, steel, -.75, .08, 0, .14, .16, 2.9), mesh(box, steel, .75, .08, 0, .14, .16, 2.9), mesh(cyl, steel, 0, 1.7, 0, .11, 2.8, .14), mesh(box, 0x8d979c, .2, 1.3, 0, .34, .5, .26)), head = new THREE.Group(), fan = group(mesh(box, dark, 0, 0, 0, 1.1, .12, .03), mesh(box, dark, 0, 0, 0, .12, 1.1, .03));
        const barrel = mesh(new THREE.CylinderGeometry(.62, .5, 1.5, 12, 1, true), M(0xe8b23a, { side: THREE.DoubleSide }), 0, 0, .1, 1, 1, 1, Math.PI / 2), ring = mesh(new THREE.TorusGeometry(.64, .06, 6, 16), steel, 0, 0, .86); fan.position.z = .5; head.add(barrel, ring, fan, mesh(sph, dark, 0, 0, -.5, .4, .4, .5));
        const pl = new THREE.Mesh(new THREE.CylinderGeometry(.5, 3.4, 12, 12, 1, true), plumeM); pl.geometry.translate(0, -6, 0); pl.rotation.x = -Math.PI / 2 + .2; pl.position.z = .9; pl.renderOrder = 3; head.add(pl); head.position.y = 3.3; head.scale.setScalar(1.2); head.rotation.y = yaw; q.add(head); q.position.set(x, y, z); scene.add(q); addCol(x, z, .9); head.userData = { a: yaw, b: yaw, y: y + 3.3, fan, pl }; return head; };
      { const a = Math.atan2(JUMP[0] - GUN[0], JUMP[1] - GUN[1]); gunHead = mkGun(GUN[0], GUN[1], a); gunHead.userData.b = a + 1.85; gunBeam = gunHead.userData.pl;
        for (const [x, z, w] of [[runX(34) - 12.5, 34, 1.2], [runX(-34) - 12.5, -34, 1.9], [runX(60) + 12.5, 60, -1.3]]) { const h = mkGun(x, z, w); WORLD.anim.push((dt) => { h.userData.fan.rotation.z += dt * 30; h.userData.pl.visible = S.st < 5; }); }
        pileM = mesh(blob(5, 2), snowM, PILE[0], Y(PILE) + .1, PILE[1], 2.6, .7, 2.2); scene.add(pileM);
        const bd = [BALL0[0] - GUN[0], BALL0[1] - GUN[1]], bl = Math.hypot(bd[0], bd[1]); snowLump = mesh(blob(9, 2), snowM, GUN[0] + bd[0] / bl * 1.7, Y(GUN) + .3, GUN[1] + bd[1] / bl * 1.7, 1.2, .7, 1.2); scene.add(snowLump);
        ball = pushable({ id: 'ball', at: BALL0, r: .8, skill: 'butt', no: "It’s packed hard and it won’t budge for you. That’s a job for a head like Bartleby’s.", mesh: mesh(blob(9, 2), new THREE.MeshLambertMaterial({ color: 0xeef2fa }), 0, 0, 0, 1), ok: (x, z) => dTo(x, z, [-12, 5]) < 26 && snowy(x, z) && talus(x, z) < .2,
          onMove(p, d) { p.total = (p.total || 0) + d; const r = Math.min(1.55, .8 + p.total * .036); p.r = Math.max(p.r, r); if (p.r - (S.ballR || .8) > .07) setVal('ballR', +p.r.toFixed(2)); if (Math.random() < d * 1.5) puff(p.x + rr(-.5, .5), heightAt(p.x, p.z) + .2, p.z + rr(-.5, .5), rr(-.4, .4), .8, rr(-.4, .4), .7, 0xffffff, .3);
            if (dTo(p.x, p.z, GUN) < p.r + 2) { if (p.r >= 1.2) swingGun(true); else if (clock() - (p.tT || 0) > 7) { p.tT = clock(); toast('It thumps the sled and stops. Not enough snowball. Roll it about some more: it grows.', 6000); } } } });
        ix({ id: 'gun', at: [GUN[0] + 1.6, GUN[1] + 1.8], r: 3, label: 'Look', when: () => flag('met') && !flag('gunOff'), act: () => say([N("A snow gun on a sled, roaring, pouring a white plume onto the new jump. Whatever happened to the haypiles last night is under a fresh foot of that, and getting deeper. The sled sits on runners. A hard enough knock would swing it."),
          ME({ pika: "It's snowing on the scene of the crime. I object to the snow, the gun, and the concept.", ermine: "I could read what's under there, if it'd stop being written over.", goat: "It wants a knock. There's a snowball back by the Bench with a future." }),
          { if: () => canUse('butt') && dTo(ball.x, ball.z, BALL0) > 6, then: [{ c: [{ t: "I'll start a fresh snowball, back by the Bench.", r: [{ do: () => { ball.x = BALL0[0]; ball.z = BALL0[1]; ball.dirty = true; ball.movedT = performance.now() / 1000 - 1; toast('There is always more snow. A fresh ball is waiting by the Bench, the same size as the old one.'); } }] }, { t: "I'll manage with this one." }] }] },
          { do: () => { if (canUse('butt')) toast('Roll <b>the big snowball</b> (back toward the Bench) into the sled. The further it rolls, the bigger it gets.', 8000); else needs('butt', swingGun, { call: "That sled wants a knock from something with a head like an anvil.", npc: D.gunNpc }); } }]) });
        /* what the fan snow was hiding: tread, in and out, twice */
        treadT = tracks(150, 0x445a80, .5); { const a = [runX(-9) + 3, -9.5], b = [TREAD[0] + 2.6, TREAD[1] - 1.2], len = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]), nx = Math.cos(yaw), nz = -Math.sin(yaw); for (const off of [0, 3.1]) for (const s of [-1, 1]) for (let d = 0; d < len; d += .62) treadT.add(lerp(a[0], b[0], d / len) + nx * (s * 1.25 + off), lerp(a[1], b[1], d / len) + nz * (s * 1.25 + off), yaw, .6, .2); }
        ix({ id: 'tread', at: TREAD, r: 3.4, label: 'Read the tracks', sense: 'snow', found: 'There: under the slid snow, two wide bands of ridges, pressed hard into the old pack. Slip knows writing when she smells it.', when: () => flag('gunOff') && !S.clues.includes('tread'), act: () => say(D.tread) });
        ix({ id: 'treadAsk', at: [TREAD[0] + .6, TREAD[1] + .8], r: 3.4, label: 'Ask Slip to read the snow', when: () => flag('gunOff') && !S.clues.includes('tread') && !canUse('nose') && !isPlayed('ermine'), act: () => snowJob(() => { setFlag('rv_tread'); say(D.tread); }) });
        ix({ id: 'crevice', at: MOUTH, r: 2.8, label: () => canUse('squeeze') ? 'Squeeze in' : 'The crevice', when: () => S.clues.includes('tread') && dTo(player.x, player.z, HOLLOW) > 3.2 && (canUse('squeeze') || (S.st === 0 && !S.c.hay)), act: squeeze });
        ix({ id: 'creviceOut', at: [HOLLOW[0] - 1.1, HOLLOW[1] + .9], r: 3, label: 'Squeeze back out', when: () => canUse('squeeze') && dTo(player.x, player.z, HOLLOW) < 3.2, act: squeeze });
        ix({ id: 'taste', at: PILE, r: 3.4, label: 'Taste it', sense: 'salt', found: 'There: the fresh pile on the jump. Snow shouldn’t smell of anything. From here, this lot already smells of somewhere.', when: () => S.st >= 1 && !S.clues.includes('snowmade'), act: () => say(D.snowmade) });
        ix({ id: 'tasteAsk', at: [PILE[0] + .8, PILE[1] + .6], r: 3.4, label: 'Ask Bartleby to taste it', when: () => S.st >= 1 && !S.clues.includes('snowmade') && !canUse('lick') && !isPlayed('goat'), act: () => needs('lick', () => say(D.snowmade), { npc: [N("You point at the snow. Bartleby looks at the snow, and then at you, for long enough that you start to feel you've asked something personal."), L('goat', "I would prefer not to.")] }) });
        /* the jump's own furniture */
        for (const s of [-1, 1]) { const x = JUMP[0] + s * 5.6, z = JUMP[1] + 4.4; scene.add(mesh(cyl, orange, x, heightAt(x, z) + .8, z, .04, 1.6, .04), mesh(box, orange, x + .28, heightAt(x, z) + 1.4, z, .5, .34, .03)); } scene.add(mesh(box, 0x3f7fd0, JUMP[0], Y([JUMP[0], JUMP[1] + 4.2]) + .05, JUMP[1] + 4.2, 8.4, .06, .2));
      }
      /* Gulo's own prints, east to the cornice; and the big oval ones the hare saw, down to the gate */
      { trailT = tracks(110, 0x4f6490, .6); const pts = [[DOCK[0] + 3, DOCK[1] - 6], TRAIL, [30, -3], [43.5, -9], CLIFF, [cliffX(-13) + 2.5, -13.4], CACHE]; let side = 1; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < len; d += .95) { const x = lerp(a[0], b[0], d / len), z = lerp(a[1], b[1], d / len); if (Math.abs(x - cliffX(z) - .4) < 1.3) continue; side = -side; const ox = Math.cos(yaw) * side * .24, oz = -Math.sin(yaw) * side * .24; trailT.add(x + ox, z + oz, yaw, .2, 1.2); } }
        const sh = tracks(40, 0x566a92, .5), a = [CATX + 2.5, 25], b = [GATE[0] - .6, GATE[1] + .9], len = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let d = 0, k = 1; d < len; d += .75, k = -k) sh.add(lerp(a[0], b[0], d / len) + Math.cos(yaw) * k * .28, lerp(a[1], b[1], d / len) - Math.sin(yaw) * k * .28, yaw, .26, 2.1);
        ix({ id: 'shoes', at: [29, 21.4], r: 2.6, label: 'Look', quiet: true, when: () => S.st >= 1, act: () => say([N("A line of prints from the cat track to the gate in the fence, and back again. Each one is oval, as long as a hare, with a lattice pressed into the middle. Whatever made them walks on two feet and brings its own."), ME({ ermine: "Not a paw. A paw with a floor. I've read about these.", pika: "Enormous. Flat. Going to the creek. I want them measured.", goat: "Mittens leave salt. So do these. A little, at the strap." })]) });
        ix({ id: 'trail', at: TRAIL, r: 3.4, label: 'Read the tracks', sense: 'snow', found: 'There: under a night of frost, a line of prints leaving the Bench. Five toes. Claws. Nobody followed them, so nobody saw.', when: () => S.st >= 2 && !S.clues.includes('trail'), act: () => say(D.trail) });
        ix({ id: 'trailAsk', at: [TRAIL[0] - .7, TRAIL[1] + .8], r: 3.4, label: 'Ask Slip to read the snow', when: () => S.st >= 2 && !S.clues.includes('trail') && !canUse('nose') && !isPlayed('ermine'), act: () => snowJob(() => { setFlag('rv_trail'); say(D.trail); }, "You wave Slip over. She comes across the snow in a line so straight it looks ruled, and puts her nose down before she's stopped.") });
        /* over the cornice: the elk, and the frost that kept the minutes */
        const cy = Y(CACHE); g = group(mesh(blob(31, 1), M(0x4a3a30), 0, .12, 0, 1.5, .22, .9)); const bone = C.mat(0xf2ead4, { rim: .2 }); for (let i = 0; i < 5; i++) { const r = mesh(new THREE.TorusGeometry(.42 - i * .03, .035, 5, 10, Math.PI), bone, -.6 + i * .32, .14, 0, 1, 1, 1, 0, Math.PI / 2, 0); g.add(r); } g.add(mesh(Critter.SPH, bone, 1.15, .22, .1, .2, .16, .28), rod([1.2, .3, .1], [1.7, 1, .5], .03, bone, g), rod([1.5, .7, .34], [1.9, .8, .1], .025, bone, g), rod([1.2, .3, .1], [1.5, 1, -.5], .03, bone, g), mesh(blob(33, 2), snowM, -1.9, .1, .9, 1.3, .16, 1)); g.position.set(CACHE[0], cy, CACHE[1]); g.rotation.y = .8; scene.add(g);
        { const fir = new THREE.Mesh(WORLD.pine, VMAT); fir.castShadow = true; fir.scale.setScalar(2.1); fir.position.set(CACHE[0] + 2.6, Y([CACHE[0] + 2.6, CACHE[1] - 1.8]) - .3, CACHE[1] - 1.8); fir.rotation.z = .26; scene.add(fir); addCol(CACHE[0] + 2.6, CACHE[1] - 1.8, .6); }
        ix({ id: 'cache', at: [CACHE[0] - 1.2, CACHE[1] + 1.4], r: 3.6, label: 'Look', when: () => S.st >= 2 && S.clues.includes('trail') && !S.clues.includes('alibi'), act: () => say(D.cache) });
        ix({ id: 'cacheAsk', at: [CLIFF[0] - .8, CLIFF[1]], r: 3.6, label: () => canUse('climb') ? 'The cliff' : 'Ask about the cliff', when: () => S.st >= 2 && S.clues.includes('trail') && !S.clues.includes('alibi') && player.x < cliffX(player.z), act: () => { if (canUse('climb')) return toast('The tracks go straight up and over the snow lip. For a goat, that’s a walk: just keep going.', 7000); needs('climb', () => say(D.cache), { call: "The tracks go straight up the cliff. Thirty feet of rock with a snow lip on it.", npc: [N("The tracks go straight up the cliff. You look at the cliff. You look at Bartleby."), L('goat', "I would prefer not to."), N("He walks up it as if it were a slightly inconvenient field, and goes over the lip. Presently his voice comes down, unhurried.")] }); } });
        /* the cornice itself: a lip of snow along the top of the east cliff, and bare rock under it */
        const lip = [], face = []; for (let z = -92; z <= 92; z += 2.3) { const x = cliffX(z) + .9, h = heightAt(x + .8, z); lip.push({ x: x - .5 + rr(-.2, .2), y: h - .25, z, sx: rr(1.3, 1.8), sy: rr(.6, .9), sz: rr(1.4, 1.9), ry: rnd() * 3 }); if (rnd() < .7) { const v = rr(.36, .5); face.push({ x: x - .55 + rr(-.1, .15), y: h - rr(2.5, 9.5), z: z + rr(-1, 1), sx: rr(.5, .8), sy: rr(1, 2.2), sz: rr(.8, 1.6), rx: rnd(), ry: rnd() * 3, c: [v, v * .97, v * 1.03] }); } } inst(Critter.SPH, snowM, lip); inst(poly(31), rockM, face);
      }
      /* Stony Creek: an ice shelf over nothing, until the last scene */
      { const plates = [], pts = []; for (let i = 0; i < CREEK.length - 1; i++) { const a = CREEK[i], b = CREEK[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < len; d += 2) { const x = lerp(a[0], b[0], d / len), z = lerp(a[1], b[1], d / len); if (Math.hypot(x, z) < 116) pts.push([x, z, Math.atan2(b[0] - a[0], b[1] - a[1])]); } }
        for (const [x, z] of pts) for (let k = 0; k < 2; k++) { const px = x + rr(-3.2, 3.2), pz = z + rr(-1, 1), d = creekD(px, pz); if (d > 3.4 || d < 1) continue; const v = rr(.8, 1); plates.push({ x: px, y: heightAt(px, pz) + .1, z: pz, sx: rr(.9, 1.8), sy: .09, sz: rr(.8, 1.5), ry: rnd() * 3, rx: rr(-.12, .12), rz: rr(-.12, .12), c: [.72 * v, .86 * v, .96 * v] }); }
        inst(poly(5), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .82 }), plates, { cast: false });
        const pos = [], uv = [], idx = []; pts.forEach(([x, z, a], i) => { const y = heightAt(x, z) + .2, nx = Math.cos(a) * 1.7, nz = -Math.sin(a) * 1.7; pos.push(x - nx, y, z - nz, x + nx, y, z + nz); uv.push(0, i * .35, 1, i * .35); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
        const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); cg.setIndex(idx);
        const ct = canvasTex(64, 128, (c) => { c.fillStyle = '#5fa8cc'; c.fillRect(0, 0, 64, 128); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(${220 + (i % 3) * 12},245,255,${.25 + (i % 4) * .12})`; c.beginPath(); c.ellipse((i * 37) % 64, (i * 53) % 128, 3 + i % 4, 9 + (i % 5) * 3, 0, 0, TAU); c.fill(); } }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
        creekM = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ map: ct, transparent: true, opacity: .86, side: THREE.DoubleSide, depthWrite: false })); creekM.renderOrder = 2; creekM.visible = false; scene.add(creekM); WORLD.anim.push((dt) => { if (creekM.visible) ct.offset.y += dt * .55; });
        g = group(mesh(cyl, 0x6f6258, 0, 2.6, 0, .18, 5.2, .3), mesh(cyl, 0x6f6258, .8, 3.6, 0, .07, 1.8, .1, 0, 0, -1.1), mesh(cyl, 0x6f6258, -.6, 4.4, .2, .06, 1.4, .08, .2, 0, 1), mesh(blob(2, 1), snowM, .9, 3.75, 0, .5, .12, .2)); place(g, 41, 2.5); addCol(41, 2.5, .35); }
      /* the pump house at the bend: a shed, a fence, a hum, and a clipboard nobody has read */
      { const py = 13.4, x0 = PUMP[0] - 5, x1 = PUMP[0] + 5, z0 = PUMP[1] - 5, z1 = PUMP[1] + 5; fence(x0, x1, z0, z1, py, 2.5);
        const shed = group(mesh(box, 0x5f7a6c, 0, 1.5, 0, 4.2, 3, 3.8), mesh(box, 0x46584e, 0, 3.1, 0, 4.6, .22, 4.2), mesh(blob(6, 1), snowM, 0, 3.3, 0, 2.2, .26, 2), mesh(box, 0x3a4a44, 0, 1.1, 1.92, 1.1, 2.1, .08), mesh(box, 0xe8e2c8, .2, 1.5, 1.98, .34, .46, .03, 0, 0, .06), mesh(box, 0x8a6a44, .2, 1.76, 1.99, .14, .06, .04), mesh(sph, new THREE.MeshBasicMaterial({ color: 0xffe2a8 }), 0, 2.6, 1.98, .13)); shed.position.set(PUMP[0], py, PUMP[1] - 1.2); scene.add(shed); block(PUMP[0] - 2.1, PUMP[0] + 2.1, PUMP[1] - 3.1, PUMP[1] + .7, py + 3.2, { climb: false });
        WORLD.anim.push((dt, t) => { shed.position.x = PUMP[0] + (S.st === 3 ? Math.sin(t * 43) * .012 : 0); });
        rod([PUMP[0] + 2.1, py + .9, PUMP[1] - 1.2], [44.4, py - 2.5, PUMP[1] - 1.6], .3, dark); scene.add(mesh(cyl, steel, 44.4, py - 2.4, PUMP[1] - 1.6, .55, .3, .55));
        const sg = sign(['SNOWMAKING', 'PUMP 2 · Stony Creek intake', 'authorized personnel only'], 1.9, .9, '#f2c84b', '#22262c', 62, 'Helvetica, Arial, sans-serif'); sg.position.set(GATE[0] - 2.2, py + 1.6, z1 + .2); scene.add(sg); scene.add(mesh(box, dark, GATE[0], py + 1.3, z1 + .16, .22, .3, .12));
        const pipe = [[x0 + 2.9, 8], [x0, 8], [16, 6.4], [6, 4], [-8, 2.6], [GUN[0] + 1, GUN[1] - .2]], pm = M(0x2f4a3c); for (let i = 0; i < pipe.length - 1; i++) { const a = pipe[i], b = pipe[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); for (let k = 0; k < n; k++) { const p = [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)], q = [lerp(a[0], b[0], (k + 1) / n), lerp(a[1], b[1], (k + 1) / n)]; if (Math.abs((p[0] + q[0]) / 2 - CATX) < 4.6) continue; rod([p[0], Y(p) + .12, p[1]], [q[0], Y(q) + .12, q[1]], .17, pm); } }
        lamp(PUMP[0], py + 3.4, PUMP[1] + 2.4, 0xffe2a8, 9, 22);
        ix({ id: 'log', at: LOGAT, r: 2.8, label: 'Read the clipboard', under: true, when: () => S.st === 3 && !has('log') && inPump(player.x, player.z), act: () => { if (player.burrow) { player.burrow = false; sfx.dig(); } say(D.log); } });
        ix({ id: 'logAsk', at: [GATE[0], GATE[1] + .6], r: 3.2, label: 'The fence', when: () => S.st === 3 && !has('log') && !inPump(player.x, player.z), act: () => { if (canUse('burrow')) return toast('Chain-link, and wire along the top. But it only goes down as far as the frost. <b>Tap the down arrow</b> to go under the snow, and jump to come up inside.', 9000);
          needs('burrow', () => say(D.log), { call: "Chain-link, and wire along the top. But it only goes down as far as the frost.", npc: [N("You look at the fence. The fence looks finished. Slip looks at the bottom of the fence, says 'oh, lovely,' and is gone. A minute later a clipboard rattles on the far side.")] }); } }); }
      /* the night groomer, on its round */
      { catG = mkCat(); catG.userData.h = 3.9; scene.add(catG); catG.beams = []; for (const s of [-1, 1]) { const b = beam(0, 0, 0, .2, 2.6, 15, 0xfff0c0, .5, -Math.PI / 2 + .2, 0); catG.add(b); b.position.set(s * .8, 2.95, 1.4); catG.beams.push(b); }
        catG.thermos = group(mesh(cyl, 0x9aa4a8, 0, .2, 0, .09, .4, .09), mesh(cyl, 0xc8402c, 0, .43, 0, .095, .08, .095)); catG.thermos.position.set(1.55, 1.03, .9); catG.add(catG.thermos); catLamp = lamp(0, 0, 0, 0xfff0c0, 0, 24);
        const w = watcher({ at: () => { const c = catNow(); return [c[0] + Math.sin(c[2]) * 2.8, heightAt(c[0], c[1]), c[1] + Math.cos(c[2]) * 2.8, c[2]]; }, range: 14, fov: .5, rate: 1.25, dy: 7, when: () => S.st === 3,
          caught: () => fade(() => placePlayer(13.5, 12.5), () => say([N("The snowcat stops. A window slides open."), L('ed', pick(["Whoa. Hey, little guy. Go on. Shoo. Road's not for you.", "Huh. Thought I saw... nah. Go on, buddy. Git.", "You again? I'm working here. Go on. Go be nature somewhere."])), ME({ pika: "I have been SHOOED. I object to being shooed.", ermine: "My fault! I was above ground, like an amateur.", goat: "He called me 'buddy.' I would prefer not to be buddy." })])) });
        w.m.rotation.x = .15; catG.w = w; catG.col = addCol(-37.5, 17, 2.5);
        ix({ id: 'thermos', at: [-39.4, 14.4], r: 3.4, label: 'Look', when: () => S.st !== 3 && !S.disc.includes('thermos'), act: () => discover('thermos'), col: 0x9fd0ff }); }
      /* the chairlift */
      { const x = LIFT.x, yb = heightAt(x, LIFT.z0), yt = heightAt(x, LIFT.z1); LIFT.y0 = yb + 5.5; LIFT.y1 = yt + 5.5; const tw = [];
        for (const z of [44, 22, 0, -22, -44]) { const gy = heightAt(x, z), top = cableY(z); tw.push([z, top]); scene.add(mesh(box, 0x56707c, x, (gy + top) / 2, z, .6, top - gy, .6), mesh(box, 0x56707c, x, top + .1, z, 4.4, .24, .4), mesh(blob(3, 1), snowM, x, top + .3, z, 1.2, .14, .3)); for (const s of [-1, 1]) scene.add(mesh(cyl, dark, x + s * 1.6, top + .02, z, .2, .12, .2, 0, 0, Math.PI / 2)); block(x - .42, x + .42, z - .42, z + .42, top + .25); }
        for (const s of [-1, 1]) rod([x + s * 1.6, LIFT.y0, LIFT.z0 + 2.5], [x + s * 1.6, LIFT.y1, LIFT.z1 - 2.5], .03, dark);
        for (const [z, y, sgn] of [[LIFT.z0 + 3, yb, 1], [LIFT.z1 - 3, yt, -1]]) { scene.add(mesh(box, 0x56707c, x, y + 2.9, z + sgn * 1.2, .9, 5.8, .9), mesh(cyl, dark, x, y + 5.5, z, 1.6, .16, 1.6), mesh(box, 0x8a4a3a, x, y + 6.1, z + sgn * 1.2, 4.6, .3, 3.4), mesh(blob(4, 1), snowM, x, y + 6.4, z + sgn * 1.2, 2.3, .22, 1.7)); addCol(x, z + sgn * 1.2, .8); }
        const cgeo = buildGeo([tinted(new THREE.BoxGeometry(1.5, .1, .5), mx(0, 0, 0, 1), () => [.2, .34, .3]), tinted(new THREE.BoxGeometry(1.5, .55, .07), mx(0, .32, -.26, 1, 1, 1, -.15), () => [.2, .34, .3]), tinted(new THREE.BoxGeometry(.07, 3, .07), mx(0, 1.5, -.2, 1), () => [.5, .54, .56]), tinted(new THREE.BoxGeometry(1.5, .05, .05), mx(0, .62, .22, 1), () => [.5, .54, .56]), tinted(new THREE.BoxGeometry(.3, .12, .2), mx(0, 3, -.2, 1), () => [.18, .19, .22])]);
        chairs = inst(cgeo, VMAT, new Array(LIFT.n * 2).fill(0).map(() => ({ x: 0, y: 0, z: 0 }))); const d = new THREE.Object3D();
        WORLD.anim.push((dt, t) => { liftT += dt; for (let i = 0; i < LIFT.n * 2; i++) { const down = i >= LIFT.n, u = chairU(i % LIFT.n, down), p = chairPos(u, down); d.position.set(p[0], p[1], p[2]); d.rotation.set(Math.sin(t * 1.1 + i) * .04, down ? 0 : Math.PI, 0); d.updateMatrix(); chairs.setMatrixAt(i, d.matrix); } chairs.instanceMatrix.needsUpdate = true; });
        ix({ id: 'liftUp', at: [x + 3.2, LIFT.z0 + .6], r: 3.2, label: 'Ride the lift up', act: () => board(false) }); ix({ id: 'liftDown', at: [x + 3.2, LIFT.z1 - .6], r: 3.2, label: 'Ride the lift down', act: () => board(true) });
        /* the mitten tree, under the line */
        { const mx_ = x + 4.6, mz = 20, fir = new THREE.Mesh(WORLD.pine, VMAT); fir.castShadow = true; fir.scale.setScalar(.9); place(fir, mx_, mz, -.1); addCol(mx_, mz, .4); const mit = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, hh = .9 + (i % 9) * .52, r = 1.5 - hh * .2; mit.push({ x: mx_ + Math.cos(a) * r, y: heightAt(mx_, mz) + hh, z: mz + Math.sin(a) * r, sx: .13, sy: .18, sz: .09, ry: a, c: hex(pick([0xe8493a, 0x3f7fd0, 0xf2c84b, 0x4f9a55, 0xf28ab0, 0x7a5ad0, 0x2a2d33])) }); } inst(Critter.SPH, new THREE.MeshLambertMaterial({ color: 0xffffff }), mit, { cast: false });
          ix({ id: 'mitts', at: [mx_ + 1.6, mz + .8], r: 3, label: 'Look', when: () => !S.disc.includes('mitts'), act: () => discover('mitts'), col: 0x9fd0ff }); }
        /* the top: a hut, a painted mountain, and a crate of things people came down without */
        g = group(mesh(box, 0x8a4a3a, 0, 1.5, 0, 4.6, 3, 3.6), mesh(box, 0x6a3a2e, 0, 3.2, 0, 5.2, .3, 4.2), mesh(blob(7, 1), snowM, 0, 3.5, 0, 2.6, .3, 2.1), mesh(box, new THREE.MeshBasicMaterial({ color: 0xffd98a }), -1, 1.7, 1.82, 1.2, .9, .04), mesh(box, 0x4a2a22, 1.1, 1.1, 1.82, 1, 2.2, .06), mesh(box, 0xffffff, 1.1, 2.6, 1.84, .5, .5, .03), mesh(box, 0xd8402f, 1.1, 2.6, 1.86, .36, .12, .03), mesh(box, 0xd8402f, 1.1, 2.6, 1.86, .12, .36, .03)); g.position.set(-55.5, yt, -78.4); g.rotation.y = -.25; scene.add(g); addCol(-55.5, -78.4, 2.6); addCol(-57, -78, 2); addCol(-54, -78.8, 2); lamp(-56, yt + 3, -75.2, 0xffd9a0, 8, 20);
        g = group(mesh(box, 0x3f6fb0, 0, .28, 0, .8, .5, .6), mesh(box, 0x2f5a94, 0, .56, 0, .86, .06, .66), mesh(cyl, 0xff6a2b, .1, .6, .05, .3, .04, .3, .5, 0, .25), mesh(cyl, steel, -.3, .9, -.1, .02, 1.1, .02, 0, 0, .3), mesh(Critter.SPH, 0xe8493a, .25, .62, -.2, .12, .08, .16)); g.position.set(SUMMIT[0], yt, SUMMIT[1]); scene.add(g); addCol(SUMMIT[0], SUMMIT[1], .5);
        ix({ id: 'disc', at: [SUMMIT[0] - .4, SUMMIT[1] + 1.2], r: 2.8, label: 'Look', when: () => !S.disc.includes('disc'), act: () => discover('disc'), col: 0x9fd0ff });
        const my = heightAt(MAP[0], MAP[1]); g = group(mesh(box, wood, -2.9, 1.5, 0, .2, 3, .2), mesh(box, wood, 2.9, 1.5, 0, .2, 3, .2), mesh(box, 0x1f3f66, 0, 2.2, 0, 6.2, 2.9, .12), mesh(blob(5, 1), snowM, 0, 3.72, 0, 3.1, .16, .2)); const ms = sign(['SUMMIT GLADES', 'the whole mountain, simplified', 'you are here  ●'], 6, 1.5, '#1f3f66', '#fff6dc', 46, 'Georgia, serif'); ms.position.set(0, 2.9, .07); g.add(ms);
        const st = sign(['NEW THIS SEASON!', 'Marmot Bench Terrain Park', '100% snowmaking coverage · groomed nightly'], 5.2, 1.3, '#f2c84b', '#22262c', 40, 'Helvetica, Arial, sans-serif'); st.position.set(.2, 1.5, .08); st.rotation.z = -.04; g.add(st); g.position.set(MAP[0], my, MAP[1]); g.rotation.y = .9; scene.add(g); addCol(MAP[0], MAP[1], 1.6);
        ix({ id: 'sign', at: [MAP[0] + 1.6, MAP[1] + 1.3], r: 3.6, label: 'Read', when: () => !S.clues.includes('sign'), act: () => say(D.sign) }); }
      /* the lodge, at the bottom of everything, lit like a lantern */
      { const ly = 2.6, [lx, lz] = LODGE, warm = new THREE.MeshBasicMaterial({ color: 0xffd98a }); g = group(mesh(box, 0x7a5a48, 0, 2.6, 0, 17, 5.2, 8.4), mesh(box, 0x4a3a34, 0, 6.3, -2.3, 18, .4, 5.6, -.5), mesh(box, 0x4a3a34, 0, 6.3, 2.3, 18, .4, 5.6, .5), mesh(box, snowM, 0, 6.62, -2.44, 17.6, .3, 5.2, -.5), mesh(box, snowM, 0, 6.62, 2.44, 17.6, .3, 5.2, .5), mesh(box, 0x7a5a48, 0, 5.9, 0, 17, 1.6, 4.4), mesh(box, 0x6a5a50, 5.5, 7.6, 0, 1.2, 2.6, 1.2), mesh(box, 0x3a2a24, -.2, 1.3, -4.24, 1.6, 2.6, .1));
        for (const wx of [-6.6, -4.2, 2.2, 4.6, 7]) g.add(mesh(box, warm, wx, 2.9, -4.23, 1.5, 1.7, .06));  const s = sign(['SUMMIT GLADES', 'resort · est. recently'], 4.2, .84, '#2a3a4a', '#ffe9b8', 50, 'Georgia, serif'); s.position.set(-.2, 4.27, -4.3); s.rotation.y = Math.PI; g.add(s);
        g.add(mesh(box, 0xc9a070, -8.9, 2.4, -4.26, 2.4, 1.7, .08), mesh(box, 0xfff7e0, -9.4, 2.6, -4.32, .6, .8, .02), mesh(box, 0xf2c84b, -8.5, 2.3, -4.32, .7, .5, .02, 0, 0, .08), mesh(box, 0xbfe0f0, -8.4, 2.95, -4.32, .5, .4, .02, 0, 0, -.1)); g.position.set(lx, ly, lz); scene.add(g); block(lx - 8.6, lx + 8.6, lz - 4.3, lz + 4.3, ly + 5.4, { climb: false, noCam: true }); lamp(lx, ly + 4.5, lz - 7, 0xffd9a0, 16, 34);
        ix({ id: 'board', at: [lx - 8.9, lz - 5.6], r: 3, label: 'Look', when: () => !S.disc.includes('board'), act: () => discover('board'), col: 0x9fd0ff });
        g = group(mesh(blob(12, 1), M(0xd8d2c0), 0, .3, 0, .7, .34, .5), mesh(blob(13, 2), new THREE.MeshLambertMaterial({ color: 0xfafcff }), .7, .06, .5, 1.1, .08, .8), mesh(box, 0x3f6fb0, -.2, .5, .2, .5, .04, .3, .2)); g.position.set(lx + 11.4, ly, lz - 1); scene.add(g); addCol(lx + 11.4, lz - 1, .6);
        ix({ id: 'salt', at: [lx + 12.4, lz - 1.6], r: 3, label: 'Look', when: () => !S.disc.includes('salt'), act: () => discover('salt'), col: 0x9fd0ff });
        g = group(mesh(Critter.SPH, snowM, 0, .6, 0, .75), mesh(Critter.SPH, snowM, 0, 1.55, 0, .52), mesh(Critter.SPH, snowM, 0, 2.2, 0, .36), mesh(GEO.cone, 0xff8a2b, 0, 2.2, .44, .07, .3, .07, Math.PI / 2), mesh(sph, dark, -.13, 2.32, .31, .045), mesh(sph, dark, .13, 2.32, .31, .045), mesh(box, 0xd8402f, 0, 1.92, 0, .5, .12, .5), mesh(cyl, wood, .6, 1.6, 0, .03, 1, .03, 0, 0, -1), mesh(cyl, wood, -.6, 1.6, 0, .03, 1, .03, 0, 0, 1)); g.position.set(lx + 3.5, ly, lz - 9.5); g.rotation.y = Math.PI + .3; scene.add(g); addCol(lx + 3.5, lz - 9.5, .7);
        const poles = []; for (let z = -70; z <= 66; z += 11) for (const s of [-1, 1]) { const x = runX(z) + s * 14.6; if (dTo(x, z, JUMP) < 9) continue; poles.push({ x, y: heightAt(x, z) + .8, z, sx: .04, sy: 1.7, sz: .04 }); } inst(cyl, orange, poles, { cast: false }); }
      /* the saddle above the talus: a cairn, a tin, a notebook */
      { const [cx, cz] = [-8, -52], cy = heightAt(cx, cz); g = new THREE.Group(); for (let i = 0; i < 6; i++) g.add(mesh(blob(40 + i, 1), M(i % 2 ? 0x6c6a72 : 0x817e86), rr(-.12, .12), .22 + i * .32, rr(-.12, .12), .7 - i * .09, .2, .62 - i * .08, 0, rnd() * 3)); g.add(mesh(cyl, 0xb04a3a, .5, .2, .4, .14, .3, .14), mesh(blob(46, 1), snowM, 0, 2.1, 0, .22, .1, .2)); g.position.set(cx, cy, cz); scene.add(g); addCol(cx, cz, .7);
        ix({ id: 'register', at: [cx + .9, cz + 1.2], r: 3, label: 'Look', when: () => !S.disc.includes('register'), act: () => discover('register'), col: 0x9fd0ff }); }
      /* the wildlife camera: a leaning post, a caged battery, and a mark in the snow */
      { const cy = heightAt(CAM[0], CAM[1]), by = heightAt(BOX[0], BOX[1]); camPost = group(mesh(cyl, wood, 0, 1.2, 0, .07, 2.4, .09), mesh(box, 0x4a5a40, 0, 2.1, -.14, .34, .44, .26), mesh(Critter.SPH, dark, 0, 2.16, -.28, .09, .09, .05), mesh(box, 0x4a5a40, 0, 2.36, -.16, .4, .05, .34)); camLed = mesh(sph, new THREE.MeshBasicMaterial({ color: 0x3a1410 }), .1, 2.02, -.28, .028); camPost.add(camLed); camPost.position.set(CAM[0], cy, CAM[1]); camPost.rotation.z = .2; scene.add(camPost); addCol(CAM[0], CAM[1], .2);
        fence(BOX[0] - 1.9, BOX[0] + 1.9, BOX[1] - 1.9, BOX[1] + 1.9, by, 1.9); scene.add(mesh(box, 0x4a5a40, BOX[0] + .7, by + .35, BOX[1] + .8, .9, .7, .6), mesh(box, 0x4a5a40, BOX[0] + .7, by + .78, BOX[1] + .6, .96, .05, .66, .5), mesh(box, 0x22304a, BOX[0] - .7, by + .9, BOX[1] + .9, 1.3, .06, .9, -.6), mesh(cyl, steel, BOX[0] - .7, by + .45, BOX[1] + 1.1, .04, .9, .04)); rod([BOX[0] + .3, by + .4, BOX[1] + .6], [CAM[0], cy + .3, CAM[1]], .025, dark);
        const mk = new THREE.Mesh(new THREE.TorusGeometry(.7, .05, 5, 20), new THREE.MeshBasicMaterial({ color: 0x4f6490 })); mk.rotation.x = -Math.PI / 2; mk.position.set(MARK[0], heightAt(MARK[0], MARK[1]) + .06, MARK[1]); scene.add(mk);
        const mkBone = () => group(mesh(cyl, 0xf2ead4, 0, 0, 0, .06, .7, .06, 0, 0, Math.PI / 2), mesh(Critter.SPH, 0xf2ead4, .36, .03, .04, .11), mesh(Critter.SPH, 0xf2ead4, .36, -.03, -.05, .1), mesh(Critter.SPH, 0xf2ead4, -.36, .03, -.04, .11), mesh(Critter.SPH, 0xf2ead4, -.36, -.03, .05, .1));
        boneM = mkBone(); boneM.position.set(MARK[0], heightAt(MARK[0], MARK[1]) + .14, MARK[1]); boneM.rotation.y = .5; boneM.visible = false; scene.add(boneM);
        carriable({ id: 'bone', at: [DOCK[0] - 2.6, DOCK[1] + 1.8], mesh: mkBone(), label: 'the elk bone', rest: .14, lift: .25, when: () => S.st === 4 && !flag('lure') });
        const on = () => S.st === 4 && !flag('photo'), cueOn = () => on() && flag('lure');
        station({ id: 'brace', at: [CAM[0] + 1, CAM[1] + .5], r: 1.7, skill: 'butt', label: 'Post · Bartleby', when: on }); station({ id: 'contact', at: BOX, r: 1.5, skill: 'burrow', label: 'Battery · Slip', when: on }); station({ id: 'cue', at: MARK, r: 1.7, skill: 'talk', label: 'Mark · Thistle', when: on });
        ix({ id: 'camLook', at: [CAM[0] - 1.4, CAM[1] - 1.6], r: 2.6, label: 'Look', when: () => S.st === 4 && !flag('camSeen'), act: () => say(D.camLook) });
        ix({ id: 'lure', at: [MARK[0] + .5, MARK[1] - .5], r: 3, label: 'Set the lure', when: () => holding('bone'), col: 0xff9a5a, act: () => needs('hay', (mine) => { consume('bone'); setFlag('lure'); sfx.pick(); say((mine ? [N("The bone goes down on the mark, in full view of the glass eye.")] : []).concat([ME({ pika: "Filed.", ermine: "Ooh. If I were a wolverine, I would. And I'm a quarter of one, by attitude.", goat: "It's a good bone. He'll come." })])); }, { call: "Placing a lure is a filing, and Thistle files. Put it down for her if you like.", npc: [N("You set the bone down. Thistle moves it two inches left, objects to the angle, moves it back, and declares it filed.")] }) });
        ix({ id: 'cue', at: [MARK[0] - .4, MARK[1] + .4], r: 2.4, label: 'Give the cue', when: () => cueOn() && canUse('talk'), act: tryCue, col: 0xff9a5a });
        ix({ id: 'cueB', at: [CAM[0] + 1.2, CAM[1] + .8], r: 2.4, label: 'Call it: NOW', when: () => cueOn() && !isPlayed('pika') && canUse('butt'), act: tryCue, col: 0xff9a5a });
        ix({ id: 'cueC', at: [BOX[0] + .2, BOX[1] - .2], r: 2.2, label: 'Call it: NOW', under: true, when: () => cueOn() && !isPlayed('pika') && canUse('burrow') && inCage(player.x, player.z), act: tryCue, col: 0xff9a5a }); }
      /* afterwards: tape on the jump, a notice, a bale, and somebody on her knees in the talus */
      { const st4 = [[-5.8, -6.6], [5.8, -6.6], [5.8, 5.4], [-5.8, 5.4]].map(([a, b]) => [JUMP[0] + a, JUMP[1] + b]); tapeM = new THREE.Group(); st4.forEach((p, i) => { const q = st4[(i + 1) % 4]; tapeM.add(mesh(cyl, wood, p[0], Y(p) + .6, p[1], .04, 1.3, .04)); rod([p[0], Y(p) + 1.05, p[1]], [q[0], Y(q) + 1.05, q[1]], .035, orange, tapeM); }); scene.add(tapeM);
        banner = sign(['CLOSED', 'pending wildlife review', 'Gulo gulo · confirmed'], 3, 1.6, '#ff7a2b', '#22140a', 72, 'Helvetica, Arial, sans-serif'); banner.position.set(JUMP[0], Y([JUMP[0], JUMP[1] + 5.4]) + 1.3, JUMP[1] + 5.5); scene.add(banner);
        baleM = group(mesh(box, 0x7f9a4a, 0, .36, 0, 1.3, .7, .8), mesh(box, 0xd8c890, -.35, .36, 0, .04, .72, .82), mesh(box, 0xd8c890, .35, .36, 0, .04, .72, .82)); for (let i = 0; i < 9; i++) baleM.add(mesh(box, 0x8aa850, rr(-2.4, 2.4), rr(.05, .3), rr(-2, 2), rr(.3, .6), .1, .14, rnd(), rnd() * 3)); place(baleM, BALE[0], BALE[1]); baleM.rotation.y = .4;
        dana = npc('dana', C.human({ shirt: 0xd8402f, pants: 0x2a2f3a, hat: 'cap', hatCol: 0xd8402f, hair: 0x5a3a24, tails: 1, skin: 0xe0b090, shoe: 0x2a2a2a }), BALE[0] + 1.4, BALE[1] + 1, -2.2, { talk: () => D.dana(), reach: 3.4, barks: ["A wolverine. An actual wolverine.", "Small animal. It said small animal.", "Ed, you owe these guys a talus."] }); dana.tick = (dt, t, st) => { st.hold = 1; st.down = !st.look; }; dana.g.visible = false; }
    }
  });
})();
