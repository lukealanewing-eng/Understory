// Cold Case (peak.js): a scripted playthrough as one of pika | ermine | goat.
// node tools/story.cjs peak <char> tools/steps/peak.cjs [shotPrefix]
module.exports = (ch) => {
  const T0 = 'performance.now()/1000';
  // pass game time without waiting for frames
  const sim = (n) => `(()=>{ let t=${T0}; for(let i=0;i<${n || 200};i++){ t+=.05; updatePlayer(.05,t); LV.tick(.05,t); updateNPCs(.05,t); tickStations(.05,t); tickCarry(.05,t); tickPush(.05,t); } return 1; })()`;
  // walk in a straight line (dx, dz) for up to n steps, or until stop() is true
  const walk = (dx, dz, n, stop) => `(()=>{ let t=${T0}; cam.yaw=Math.atan2(${-dx},${-dz}); IN.keys.KeyW=true; for(let i=0;i<${n};i++){ t+=.04; updatePlayer(.04,t); if(${stop || 'false'}) break; } IN.keys.KeyW=false; return [player.x.toFixed(1),player.y.toFixed(1),player.z.toFixed(1)].join(); })()`;
  // one handler for both sheets. Cross-examination: press statement `pi`, then present `ev` against statement `si`
  // (with one deliberately wrong exhibit first if `wrong` is given). Closing argument: one wrong order, then the right one.
  const sheet = (pi, si, ev, wrong) => `(()=>{ const c=(q)=>document.querySelector('#sheetCard '+q);
    if(c('#clUndo')){ const tap=(a)=>a.forEach(k=>c('.stm[data-k="'+k+'"]').click()); if(!window.__cw){ window.__cw=1; return tap(['blame','pump','dry','cat','guns']); } return tap(['cat','pump','guns','dry','blame']); }
    if(!c('#ctPress')) return closeSheet(); const n=S.st===0?1:S.st<=2?2:3;
    if(!flag('p'+n+'_${pi}')){ c('.stm[data-i="${pi}"]').click(); c('#ctPress').click(); return; }
    ${wrong ? `if(!window.__wr){ window.__wr=1; c('.stm[data-i="0"]').click(); c('#ctPresent').click(); c('#ctEv [data-e="${wrong}"]').click(); return; }` : ''}
    c('.stm[data-i="${si}"]').click(); c('#ctPresent').click(); c('#ctEv [data-e="${ev}"]').click(); })()`;
  const session = (pi, si, ev, wrong) => [{ js: "__go('court')", sheetJs: sheet(pi, si, ev, wrong) }, { wait: 900 }, { js: '__drain()' }, { wait: 300 }];
  const sense = (x, z) => [{ js: `placePlayer(${x},${z}); senseCD=0; doSense(); 1` }, { wait: 300 }];
  const s = [{ shot: 'title' }, 'npc_judge', { expect: "flag('met')" }, 'court', { expect: "flag('t1')" }, { shot: 'court' }];

  /* ---- the sentry: swing the gun, read the tread, fetch the hay, break "taken" ---- */
  if (ch === 'goat') s.push({ expect: "!flag('gunOff')" }, { js: `(()=>{ const b=PUSH[0], G=[-22,2]; placePlayer(b.x+2.2,b.z+.9); let t=${T0}; IN.keys.KeyW=true;
      for(let i=0;i<4000&&!flag('gunOff');i++){ t+=.04; let gx=G[0]-b.x, gz=G[1]-b.z; const gl=Math.hypot(gx,gz); gx/=gl; gz/=gl; const px=b.x-gx*(b.r+.7), pz=b.z-gz*(b.r+.7); let dx=px-player.x, dz=pz-player.z; const off=Math.hypot(dx,dz);
        if(off<.5){ dx=gx; dz=gz; } cam.yaw=Math.atan2(-dx,-dz); updatePlayer(.04,t); tickPush(.04,t); LV.tick(.04,t); } IN.keys.KeyW=false; return 'ball r='+b.r.toFixed(2)+' rolled='+(b.total||0).toFixed(1); })()` }, { wait: 600 }, { js: '__drain()' });
  else s.push({ js: `(()=>{ const b=PUSH[0], x0=b.x; placePlayer(b.x+1.6,b.z); let t=${T0}; cam.yaw=Math.PI/2; IN.keys.KeyW=true; for(let i=0;i<60;i++){ t+=.04; updatePlayer(.04,t); } IN.keys.KeyW=false; return Math.abs(b.x-x0)<.01 ? 'ok unmoved' : 'ERR ball moved for a non-goat'; })()` }, 'gun');
  s.push({ expect: "flag('gunOff')" }, { js: sim(60) }, { shot: 'gun' });
  if (ch === 'ermine') s.push(...sense(-28, -10.5), { expect: "flag('rv_tread')" }, 'tread'); else s.push('treadAsk');
  s.push({ expect: "S.clues.includes('tread')" }, 'crevice', { wait: 1500 }, { js: '__drain()' });
  if (ch === 'pika') s.push({ expect: 'Math.hypot(player.x+21.5,player.z+17.5)<3' }, { js: sim(5) }, { shot: 'hollow' }, 'cy_hay', { expect: "holding('hay')" }, 'creviceOut', { wait: 1500 }, { expect: 'Math.hypot(player.x+21.5,player.z+17.5)>5' });
  else s.push({ expect: 'Math.hypot(player.x+21.5,player.z+17.5)>3.4' }, { js: sim(5) }, { wait: 400 }, 'cy_hay', { expect: "holding('hay')" });   // only Thistle ends up inside the talus
  s.push({ js: sim(5) }, 'exhibit', { expect: "has('hay')" }, ...session(3, 3, 'hay'), { expect: "flag('b1')&&S.st===1" });

  /* ---- the hare, part one: the snow that did not fall ---- */
  s.push('court', { expect: "flag('t2')" });
  if (ch === 'goat') s.push(...sense(-29, -3.5), { expect: "flag('rv_taste')" }, 'taste'); else s.push('tasteAsk');
  s.push({ expect: "S.clues.includes('snowmade')" }, { shot: 'noon' }, ...session(1, 1, 'snowmade', 'hay'), { expect: "flag('b2a')&&S.st===2&&S.pat===4" });

  /* ---- the hare, part two: where Gulo's feet really went ---- */
  if (ch === 'ermine') s.push(...sense(17, 6.5), { expect: "flag('rv_trail')" }, 'trail'); else s.push('trailAsk');
  s.push({ expect: "S.clues.includes('trail')" });
  // the east cliff: a walk for a goat, a wall for everyone else
  s.push({ js: 'placePlayer(54,-13); 1' }, { js: walk(1, 0, 700, 'player.x>66') }, { expect: ch === 'goat' ? 'player.x>64&&player.y>heightAt(54,-13)+8' : 'player.x<60.5' });
  if (ch === 'goat') s.push({ shot: 'cornice' }, 'cache'); else s.push('cacheAsk');
  s.push({ expect: "S.clues.includes('alibi')" }, { shot: 'dusk' }, ...session(2, 2, 'alibi'), { expect: "flag('b2b')&&S.st===3" });

  /* ---- the nutcracker: the growl at the creek ---- */
  s.push('court', { expect: "flag('t3')" }, { shot: 'night' });
  // the snowcat's headlights: caught walks you back, and a burrower is never seen
  s.push({ js: `(()=>{ const a=WATCH[0].at(); placePlayer(a[0]+Math.sin(a[3])*6, a[2]+Math.cos(a[3])*6); ${ch === 'ermine' ? 'player.burrow=true;' : ''} for(let i=0;i<60;i++) tickWatch(.05); return 1; })()` }, { shot: 'cat' }, { wait: 1700 }, { js: '__drain()' });
  s.push({ expect: ch === 'ermine' ? 'SPOT<.05&&player.burrow' : 'Math.hypot(player.x-13.5,player.z-12.5)<3' });
  if (ch === 'ermine') s.push({ js: 'placePlayer(34,18.4); player.burrow=false; IN.dn=true; updatePlayer(.02,' + T0 + '); player.burrow ? 1 : "ERR did not burrow"' }, { js: walk(0, -1, 400, 'player.z<13.8') }, { expect: 'player.burrow&&player.z<14.6&&player.z>5.4' }, { js: `IN.jump=true; updatePlayer(.02,${T0}); 1` }, { expect: '!player.burrow' }, { shot: 'pump' }, 'log');
  else s.push({ js: 'placePlayer(34,18.4); 1' }, { js: walk(0, -1, 200, 'player.z<13.8') }, { expect: 'player.z>15' }, 'logAsk');
  s.push({ expect: "has('log')" }, ...session(1, 1, 'log'), { expect: "flag('b3')&&!flag('closed')" });
  // the motive is at the top of the lift
  const rideOut = `(()=>{ let t=${T0}, n=0; while(player.ride&&n++<3000){ t+=.05; updatePlayer(.05,t); } return n; })()`;
  s.push('liftUp', { expect: '!!player.ride' }, { js: `(()=>{ let t=${T0}; for(let i=0;i<150;i++){ t+=.05; updatePlayer(.05,t); for(const f of WORLD.anim) f(.05,t); } return 1; })()` }, { shot: 'lift' }, { js: rideOut }, { expect: '!player.ride&&player.z<-70' }, 'sign', { expect: "S.clues.includes('sign')" }, { shot: 'summit' }, 'disc', 'liftDown', { js: rideOut }, { expect: '!player.ride&&player.z>60' });
  s.push({ js: "__go('court')", sheetJs: sheet(1, 1, 'log') }, { wait: 1500 }, { js: '__drain()' }, { wait: 800 }, { js: '__drain()' }, { expect: "flag('closed')&&flag('plan')&&S.st===4" });

  /* ---- the photograph ---- */
  s.push('npc_gulo', { js: sim(10) }, 'cy_bone', { expect: "holding('bone')" }, { js: sim(5) }, 'lure', { expect: "flag('lure')" }, 'camLook');
  const at = (id) => ({ js: `placePlayer(STN.${id}.p[0],STN.${id}.p[2]); 1` });
  s.push(at({ pika: 'cue', ermine: 'contact', goat: 'brace' }[ch]), { js: sim(400) }, { expect: "held('brace')&&held('contact')&&held('cue')" }, { shot: 'camera' }, { pika: 'cue', ermine: 'cueC', goat: 'cueB' }[ch]);
  s.push({ wait: 600 }, { js: sim(300) }, { js: '__drain()' }, { wait: 600 }, { js: '__drain()' }, { expect: "flag('photo')&&flag('dawn')&&S.st===5" });

  /* ---- afterwards ---- */
  s.push({ js: sim(100) }, 'npc_dana', { wait: 2500 }, { js: '__drain()' }, { wait: 1500 }, { js: '__drain()' }, { wait: 1500 }, { js: '__drain()' }, { wait: 1500 }, { js: '__drain()' }, { wait: 1500 }, { js: '__drain()' }, { wait: 1500 }, { expect: "flag('done')" }, { js: 'cam.yaw=.6; cam.pitch=.28; 1' }, { shot: 'end' });
  s.push('mitts', 'salt', 'board', 'thermos', 'register', { expect: 'S.disc.length===6' }, 'gong');
  return s;
};
