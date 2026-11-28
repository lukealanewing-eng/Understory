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
  const inBox = (x, z, m) => Math.abs(x - BOX[0]) < 1.9 + (m || 0) && Math.abs(z - BOX[1]) < 1.9 + (m || 0);
  function hRaw(x, z) {
    const base = 15 - z * .15 + sstep(-58, -108, z) * 17;
    let h = base + (fbm(x * .02 + 5, z * .02 + 9, 3) - .44) * 7 + (vnoise(x * .16 + 2, z * .16) - .5) * .55;
    h = lerp(h, base, onRun(x, z));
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
  const SN = { a: [.69, .75, .87], b: [.8, .81, .83], sh: [.5, .58, .76], run: [.76, .8, .88], rock: [.4, .39, .42], rock2: [.5, .47, .46], ice: [.56, .72, .84], ice2: [.74, .85, .92], tramp: [.64, .69, .8], dirt: [.5, .46, .42] };
  function gCol(x, z, h) {
    let c = mix3(SN.a, SN.b, sstep(.3, .62, fbm(x * .045 + 3, z * .045 + 9, 3)));
    c = mix3(c, SN.sh, sstep(.52, .8, vnoise(x * .09 + 40, z * .09)) * .55);
    const r = onRun(x, z); if (r > 0) { const k = Math.floor((x + 130) / 1.4773) % 2 ? 1 : .92; c = mix3(c, [SN.run[0] * k, SN.run[1] * k, SN.run[2] * k], r); }
    const ct = sstep(4.4, 3, Math.abs(x - CATX)) * sstep(-20, -15, z) * sstep(42, 37, z); if (ct > 0) { const k = Math.floor((x + 130) / 1.4773) % 2 ? .98 : .88; c = mix3(c, [SN.run[0] * k, SN.run[1] * k, SN.run[2] * k], ct); }
    c = mix3(c, SN.tramp, sstep(12, 5, dTo(x, z, COURT)) * .8);
    const tl = talus(x, z) * sstep(7, 11, dTo(x, z, JUMP)); if (tl > 0) c = mix3(c, vnoise(x * .7, z * .7) > .5 ? SN.rock : SN.rock2, tl * sstep(.3, .55, vnoise(x * .33 + 9, z * .33)) * .85);
    const sl = Math.abs(hRaw(x + .8, z) - hRaw(x - .8, z)) + Math.abs(hRaw(x, z + .8) - hRaw(x, z - .8)); if (sl > 1.5) c = mix3(c, vnoise(x * .5, h * .9) > .5 ? SN.rock : SN.rock2, sstep(1.5, 2.6, sl) * .9);
    const cd = creekD(x, z); if (cd < 4.2) c = mix3(c, vnoise(x * .6, z * .6) > .55 ? SN.ice2 : SN.ice, sstep(4.2, 2.6, cd));
    if (inPump(x, z, 1)) c = mix3(c, SN.dirt, .55);
    const m = .93 + vnoise(x * .37, z * .37) * .14; return [c[0] * m, c[1] * m, c[2] * m];
  }
  const snowy = (x, z) => creekD(x, z) > 3 && dTo(x, z, BENCH) > 4.6 && dTo(x, z, HOLLOW) > 5.5;

  /* ---------------- the cast ---------------- */
  const prop = (c) => { c.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return c; };
  function mkPika(o) {
    o = o || {}; const c = C.quad({ h: .66, L: .3, R: .23, leg: .09, legR: .055, head: .265, coat: o.coat || 0xb48e62, belly: 0xecdcbc, bib: 0xecdcbc, muzzle: 0xf4e8d0, sock: 0xdcc6a0, nose: 0x4a3028, ear: 'round', earS: 1.3, earOut: o.ear || 0x9c7a50, earIn: 0xf2b8a8, tail: 'stub', tailTip: o.coat || 0xb48e62, eye: .074, snout: .1, stride: .9, gait: 1.7, sit: 1 });
    if (!o.plain) { const sprig = C.grp(.05, -.12, .3, C.limb(C.mat(0x7f9c48), .011, .2, 0, 0, 0, 0, 0, 1.25), C.ball(C.mat(0xf2cf4a), .2, .07, 0, .04), C.ball(C.mat(0xfff6dc), .15, .09, .03, .028), C.ball(C.mat(0x8fb050), .1, .06, -.02, .05, .02, .03)); c.head.add(sprig); c.sprig = sprig; const base = c.anim; c.anim = (dt, t, st) => { base(dt, t, st); sprig.rotation.z = Math.sin(t * 14) * .12 * (st.talk || 0) + c.fl * .3; sprig.rotation.x = c.actT * -.6; }; }
    return c;
  }
  function mkErmine() {
    const c = C.quad({ h: .78, L: .8, R: .15, leg: .12, legR: .05, head: .215, neck: .1, coat: 0xf1ebdd, belly: 0xfffaf0, muzzle: 0xfffaf0, sock: 0xfffaf0, nose: 0x3a2428, ear: 'round', earS: .78, earOut: 0xe8dfcc, earIn: 0xf0a8a8, tail: 'bush', tailCol: 0xf1ebdd, tailTip: 0x1e1a18, eye: .058, snout: .11, stride: 1, gait: 1.5, collar: 0xd8493a, senseUp: 0 });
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
    const base = c.anim; c.anim = (dt, t, st) => { base(dt, t, st); const j = Math.sin(t * 17) * .012 * (1 + (st.talk || 0) * 2); c.body.position.x = j; c.ears.forEach((e, i) => e.rotation.x += Math.sin(t * 3 + i * 2) * .1 - (st.talk || 0) * .3); c.head.children.forEach(m => m); };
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
    const s = sign(['SUMMIT GLADES', 'night grooming'], 1.9, .5, '#c8402c', '#fff4e0', 110, 'Helvetica, Arial, sans-serif'); s.position.set(1.262, 1.3, -.3); s.rotation.y = Math.PI / 2; g.add(s);
    const op = C.human({ s: .62, shirt: 0xe8902a, pants: 0x3f4c5e, hat: 'cap', hatCol: 0x2f4f6a, skin: 0xd9a47a, beard: 0x7a5a40 }); op.g.position.set(0, 1.55, .6); g.add(op.g); g.op = op;
    return g;
  }

  /* ---------------- the script ---------------- */
  let ball, gunHead, gunBeam, pileM, treadT, trailT, catG, catLamp, banner, tapeM, creekM, baleM, chairs, liftT = 0, hayM, camPost, camLed, snowLump, dana, gulo, judge, cageHop = 0, zT = 0, flashEl = null, gallery = [];
  const who3 = { pika: 'Thistle', ermine: 'Slip', goat: 'Bartleby' };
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
  const PF = (n, i) => 'p' + n + '_' + (n === 1 ? i : i);   /* the flag a press sets (witness 1 has no change on statement 0) */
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
    $('#ctPress').onclick = () => { if (sel < 0) { sayEl.textContent = 'Tap a statement first.'; return; } const i = sel; closeSheet(true); if (!(n === 2 && i === 1 && flag('b2a'))) setFlag('p' + n + '_' + (n === 1 ? i : i)); say(w.press[i]().concat([{ do: openCourt }])); };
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
  const CARDS = { pump: 'The resort pumps Stony Creek at night, to fill a reservoir for its snow guns.', dry: 'Stony Creek stops running under its ice.', cat: 'A snowcat flattens the north talus, haypiles and all, into a terrain-park jump.', guns: 'The snow guns bury the jump under snow that never fell from the sky.', blame: 'The mountain wakes to no hay and no creek, and looks at the largest animal it can find.' };
  D.closeNeed = [L('pika', "I can say WHAT happened. I can't say why. Why would anybody iron a talus?"), L('goat', "There's a painted board at the top of the wire with the chairs on it. Humans write their reasons on boards. I would prefer not to ride the chairs."), L('ermine', "I'd LOVE to ride the chairs!"), { do: () => toast('The summing-up needs a motive. Ride <b>the chairlift</b> (west, across the run) to the trail map at the top.', 9000) }];
  function tryClosing() {
    if (flag('closed') || !flag('b3')) return; if (!S.clues.includes('sign')) return say(D.closeNeed);
    if (!canUse('talk') && isPlayed('pika')) { sfx.bad(); return toast('The summing-up is Thistle’s. <b>Call her to the Bench.</b>', 6000); }
    needs('talk', openClosing, { npc: [N("Thistle climbs to the top of the Bench, discovers it isn't high enough, and climbs onto the judge."), L('pika', "You sort the order. I'll do the volume.")] });
  }
  function openClosing() {
    const keys = R.cards, chain = [];
    openSheet(`${SHEET_CSS}<h2>The closing argument</h2><p class="sub">Five things happened on this mountain. Tap them in the order they led to each other: first cause first, the blame last.</p>`
      + keys.map(k => `<button class="stm" data-k="${k}"><b>·</b><span>${CARDS[k]}</span></button>`).join('') + `<div class="row" style="margin-top:10px"><button class="btn" id="clUndo">Start again</button></div><p class="sub" id="clSay"></p>`);
    const card = $('#sheetCard'), sayEl = $('#clSay'), reset = () => { chain.length = 0; card.querySelectorAll('.stm').forEach(b => { b.classList.remove('sel'); b.querySelector('b').textContent = '·'; }); };
    $('#clUndo').onclick = () => { reset(); sayEl.textContent = ''; };
    card.querySelectorAll('.stm').forEach(b => b.onclick = () => { const k = b.dataset.k; if (chain.includes(k)) return; chain.push(k); b.classList.add('sel'); b.querySelector('b').textContent = chain.length; sfx.blip(280 + chain.length * 40); if (chain.length < 5) return;
      const p = (q) => chain.indexOf(q);
      if (p('blame') === 4 && p('pump') < p('dry') && p('pump') < p('guns') && p('cat') < p('guns')) { sfx.ok(); setFlag('closed'); return setTimeout(() => { closeSheet(true); say(D.verdict); }, 700); }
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
    { do: () => { stage(4); toast('<b>The photograph.</b> Dawn, the wildlife camera on the edge of the run. A lure on the mark, the post braced, the battery held. All three, same breath.', 10000); } }];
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
    { do: () => { stage(5); toast('Something has changed up on the talus. Go and see <b>who’s there</b>.', 8000); } }];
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
    { do: () => { setFlag('done'); showCards(LV.cards.outro); } }];
  D.dana = () => !flag('done') ? D.finale() : [L('dana', () => pick(["I've never even SEEN one. Fifteen winters. And it just walked past the cam with a bone, like it had an appointment.", "Ed feels awful about the talus. He's bringing more alfalfa Thursday. He wrote it on his hand.", "They're calling it the Marmot Bench Protected Whatever. They'll fix the name. They won't fix the name."]))];

  /* ----- jobs that belong to one of the three, done by the tag-along when nobody is playing them ----- */
  function swingGun(mine) { if (flag('gunOff')) return; setFlag('gunOff'); sfx.clank(); burst(GUN[0], heightAt(GUN[0], GUN[1]) + 1.5, GUN[1], 14, 0xffffff, .6, 2); if (mine) say(D.gunDone); else say(D.gunDone.slice(2)); }
  function squeeze() { const inn = dTo(player.x, player.z, HOLLOW) < 3.2; needs('squeeze', () => { sfx.yank(); fade(() => { if (inn) placePlayer(MOUTH[0] - 1.2, MOUTH[1] + 1); else placePlayer(HOLLOW[0], HOLLOW[1]); }, () => { if (!inn && !flag('beenIn')) { setFlag('beenIn'); say(D.hollow); } }); },
    { call: "A crevice exactly one pika wide. There's hay packed down in there.", npc: D.hayNpc.concat([{ do: () => { setFlag('beenIn'); op({ t: 'c', k: 'hay', v: [(MOUTH[0] - 1.6).toFixed(2), heightAt(MOUTH[0] - 1.6, MOUTH[1] + 1.4).toFixed(2), (MOUTH[1] + 1.4).toFixed(2)].join() }); toast('<b>The flat haypile</b> is at your feet. Carry it to the evidence stone at the Bench.', 8000); } }]) }); }
  const snowJob = (fn, line) => needs('nose', fn, { call: "There's writing in this snow, and only one of you can read it.", npc: [N(line || "You whistle for Slip. She arrives under the snow, surfaces at your feet like a cork, and is already reading.")] });
  function tryCue() {
    if (flag('photo')) return; if (!flag('lure')) { sfx.bad(); return toast('Nothing to walk past yet. <b>The elk bone</b> goes on the mark in front of the camera first.', 6000); }
    const miss = [['brace', 'the post (Bartleby)'], ['contact', 'the battery contact, inside the cage (Slip)'], ['cue', 'the mark (Thistle)']].filter(q => !held(q[0])).map(q => q[1]);
    if (miss.length) { sfx.bad(); return toast(`The red light won’t stay on. Still needs someone at <b>${miss.join('</b> and <b>')}</b>.`, 6500); }
    needs('talk', () => setFlag('photo'), { call: "Everything's held. It only wants the word, and the word is Thistle's.", npc: [N("You look at Thistle. Thistle was born for this.")] });
  }
  function flashFx() { sfx.bell(); sfx.pick(); if (!flashEl) { flashEl = document.createElement('div'); flashEl.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:4;transition:opacity .9s ease-out'; $('#app').appendChild(flashEl); } flashEl.style.transition = 'none'; flashEl.style.opacity = '.95'; void flashEl.offsetWidth; flashEl.style.transition = 'opacity .9s ease-out'; flashEl.style.opacity = '0'; ringAt(MARK[0], heightAt(MARK[0], MARK[1]), MARK[1], 0xffffff); }
  /* the snowcat's night round: up and down the cat track, the same on every device */
  const CAT = { z0: -15, z1: 37, sp: 3.1, turn: 3.2 };
  function catAt(tt) { const leg = (CAT.z1 - CAT.z0) / CAT.sp, P = 2 * (leg + CAT.turn), u = ((tt % P) + P) % P;
    if (u < leg) return [CATX, CAT.z0 + u * CAT.sp, 0]; if (u < leg + CAT.turn) return [CATX, CAT.z1, (u - leg) / CAT.turn * Math.PI];
    if (u < 2 * leg + CAT.turn) return [CATX, CAT.z1 - (u - leg - CAT.turn) * CAT.sp, Math.PI]; return [CATX, CAT.z0, Math.PI + (u - 2 * leg - CAT.turn) / CAT.turn * Math.PI]; }
  const catNow = () => S.st === 3 ? catAt(clock()) : [-37.5, 17, 2.5];
  const gunDir = () => { const a = gunHead ? gunHead.rotation.y : -2.36; return [Math.sin(a), Math.cos(a)]; };
  /* the chairlift: a cable through the tower tops, chairs going up one side and down the other */
  const cableY = (z) => heightAt(LIFT.x, z) + 8.2, liftLen = LIFT.z0 - LIFT.z1;
  const chairPos = (u, down) => { const z = down ? LIFT.z1 + u * liftLen : LIFT.z0 - u * liftLen; return [LIFT.x + (down ? 1.6 : -1.6), cableY(z) - 3.1, z]; };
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
      blue: { top: 0x4a78ac, hor: 0xc6d8ea, sunC: 0xffeeda, sunI: .8, hemS: 0xc8dcff, hemG: 0x8494b4, hemI: .62, fog: 0xbccfe4, fd: .0072, dir: [.6, .4, .5], cloud: .45, cl: 0xf0f6ff, bloom: .28, grade: [.97, 1, 1.05] },
      noon: { top: 0x3c84c8, hor: 0xd8e8f4, sunC: 0xfff8e8, sunI: .88, hemS: 0xd8e6ff, hemG: 0x8e9cb6, hemI: .58, fog: 0xd0e0ee, fd: .0058, dir: [.25, .72, .45], cloud: .3, cl: 0xffffff, bloom: .25, grade: [1, 1, 1.02] },
      alpenglow: { top: 0x474c8c, hor: 0xf0a08c, sunC: 0xff9c88, sunI: .82, hemS: 0xc6a6d0, hemG: 0x666c98, hemI: .72, fog: 0xc497a6, fd: .0072, dir: [-.86, .17, .25], stars: .25, cloud: .5, cl: 0xf2a8a0, bloom: .5, grade: [1.05, .98, 1.04], lamps: .6 },
      night: { top: 0x0b1332, hor: 0x2c3f6e, sunC: 0xa8c0ff, sunI: .52, hemS: 0x7088c8, hemG: 0x2c3858, hemI: .78, fog: 0x19264a, fd: .0088, dir: [-.35, .6, -.4], stars: 1, cloud: .2, cl: 0x445a8a, bloom: .9, grade: [.95, 1, 1.1], lamps: 1 },
      storm: { top: 0x858fa6, hor: 0xb6bdcc, sunC: 0xdfe4f0, sunI: .42, hemS: 0xc6cee0, hemG: 0x8890a6, hemI: .86, fog: 0xb1bacb, fd: .018, dir: [.4, .5, .3], cloud: 1, cl: 0xa4acbe, bloom: .2, grade: [.98, 1, 1.04], lamps: .5 },
      clear: { top: 0x3888d8, hor: 0xe2eef8, sunC: 0xfff6dc, sunI: .92, hemS: 0xdaeaff, hemG: 0x96a4be, hemI: .6, fog: 0xd6e4f0, fd: .005, dir: [.6, .55, -.3], cloud: .25, cl: 0xffffff, bloom: .3, grade: [1.02, 1.01, 1] }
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
/*@@NEXT@@*/
