// The Run (dam.js), as each of the three leads: node tools/story.cjs dam <salmon|otter|swallow> tools/steps/dam.cjs [shotPrefix]
// Nothing here waits for real time: the level reads its clock through window.__damT, so steps bump that and then call the tick functions.
module.exports = (ch) => {
  const T = (n) => ({ js: `window.__damT=(window.__damT||0)+${n}; 1` });
  const sim = (n) => ({ js: `(()=>{ for(let i=0;i<${n || 30};i++){ tickStations(.05,100+i*.05); LV.tick(.05,100+i*.05); updateNPCs(.05,100+i*.05); } return [S.st,S.js,S.vp,Object.keys(S.hold).join()].join(' ') })()` });
  const at = (id) => ({ js: `(()=>{ const s=STN.${id}; player.flying=false; placePlayer(s.p[0],s.p[2],s.p[1]); return '${id}' })()` });
  const sane = { js: "LV.order.forEach(k=>LV.palTalk(k)); LV.tasks(); LV.objective(); LV.onSense(CH().sense.k); 1" };
  /* the plan board: once wrong (to hear Fitz), then in order with the right crew on each step */
  const plan = `(()=>{ const q=(s)=>[...document.querySelectorAll(s)], want=['ram','key','gate','valve','run']; document.querySelector('#planGo').click(); if(!/Bold/.test(document.querySelector('#planSay').textContent)) throw new Error('no line from Fitz');
    for(let i=0;i<5;i++) for(let n=0;n<6;n++){ const rows=q('#planRows .clueq'), k=rows.findIndex(r=>r.dataset.k===want[i]); if(k<=i) break; rows[k].querySelector('[data-mv="-1"]').click(); }
    const crew={ram:['salmon'],key:['otter'],gate:['otter'],valve:['otter','swallow'],run:['salmon','otter','swallow']};
    for(const k in crew) for(const w of crew[k]) document.querySelector('#planRows .clueq[data-k="'+k+'"] [data-w="'+w+'"]').click();
    document.querySelector('#planGo').click(); })()`;
  /* Vera really leaping a weir: go deep, swim up hard holding up and forward, burst out, come down in the next pool */
  const leap = (dx, dz, lvl) => [{ js: `(()=>{ let t=performance.now()/1000; const run=(n)=>{ for(let i=0;i<n;i++){ t+=1/30; updatePlayer(1/30,t); } }; IN.keys={}; cam.yaw=Math.atan2(${-dx},${-dz}); cam.pitch=.2;
      IN.down=true; run(22); IN.down=false; IN.up=true; IN.keys.KeyW=true; run(60); IN.up=false; run(25); IN.keys={}; run(10); return [player.x.toFixed(1),player.y.toFixed(2),player.z.toFixed(1),player.mode,waterY(player.x,player.z)].join(' ') })()` }, { expect: `Math.abs(waterY(player.x,player.z)-${lvl})<.01&&player.mode==='dive'` }];
  const swim = (dx, dz, n) => ({ js: `(()=>{ let t=performance.now()/1000; IN.keys={KeyW:true}; cam.yaw=Math.atan2(${-dx},${-dz}); cam.pitch=.2; for(let i=0;i<${n};i++){ t+=1/30; updatePlayer(1/30,t); } IN.keys={}; return [player.x.toFixed(1),player.y.toFixed(2),player.z.toFixed(1),player.mode].join(' ') })()` });
  const intel = { salmon: ['sensor', 'board', 'guardUp', 'roomUp'], otter: ['ladder', 'board', 'sensorUp', 'guardUp', 'roomUp'], swallow: ['guard', 'room', 'board', 'ladder', 'sensorUp'] }[ch];
  const s = [sane, 'npc_hum', { expect: "flag('met')" }, ...intel];
  if (ch === 'salmon') s.push({ js: "placePlayer(-36.8,-.4,-2); 1" }, ...leap(0, 1, 2), ...leap(0, 1, 4), ...leap(0, 1, 6), { shot: 'pool3' }, 'ladderV');
  /* getting caught walks you back outside and costs nothing else */
  if (ch === 'otter') s.push({ js: "placePlayer(6,-8,15); for(let i=0;i<40;i++) tickWatch(.05); 1" }, { wait: 1600 }, { expect: "player.x>10&&S.st===0" });
  s.push({ expect: 'S.clues.length===5' }, sane, { shot: 'a' }, { js: "__go('npc_hum')", sheetJs: plan }, { wait: 1400 }, { js: '__drain()' }, { expect: "flag('planned')&&S.st===1" }, sane);
  if (ch === 'salmon') {
    s.push('ram', { expect: 'S.js===1' }, sim(4), T(7), sim(4), { expect: 'S.js===2' }, T(9), sim(4), { expect: 'S.js===3' }, T(6), sim(4), { expect: 'S.js===4' }, T(14), sim(10), sane, { shot: 'b' });
    s.push({ js: "placePlayer(-36.8,28,4.6); 1" }, { expect: 'waterY(player.x,player.z)===6' }, ...leap(-1, .12, 8), ...leap(0, -1, 10), ...leap(0, -1, 12), { shot: 'pool6' }, swim(0, -1, 110), sim(3));
  } else if (ch === 'otter') {
    /* one rehearsal: ring the bell and miss the first window */
    s.push('signal', { expect: 'S.js===1' }, T(40), sim(3), { expect: "S.js===0&&S.fails===1&&S.c.key!=='-'" }, T(7), sane);
    s.push('signal', { expect: 'S.js===1' }, sim(40), { shot: 'alarm' }, 'cy_key', { expect: "holding('key')&&S.js===2" }, { js: "placePlayer(-44.2,34.6,11); for(let i=0;i<5;i++){ tickCarry(.05,i); updatePlayer(.05,i);} 1" }, { shot: 'carry' }, 'switch', { expect: "S.js===3&&S.c.key==='-'&&!MY.hold" });
    s.push(at('wheel'), sim(6), { expect: 'S.js===4' }, at('winch'), sim(6), { expect: "held('winch')&&held('decoy')" });
    for (let i = 0; i < 8; i++) { s.push(T(6), sim(6)); if (i === 3) s.push({ shot: 'b' }); }
  } else {
    s.push('signal', { expect: 'S.js===1' }, T(7), sim(4), { expect: 'S.js===2' }, T(9), sim(4), { expect: 'S.js===3' }, 'vent', { wait: 1600 }, { expect: 'player.y>16.5&&player.x<4' }, T(6), sim(6), { expect: 'S.js===4' }, { shot: 'button' }, at('decoy'), sim(6), { expect: "held('winch')&&held('decoy')" });
    for (let i = 0; i < 8; i++) { s.push(T(6), sim(6)); if (i === 3) s.push({ shot: 'b' }); }
  }
  s.push({ wait: 600 }, { js: '__drain()' }, { expect: "flag('run')&&S.st===2" }, sane, T(22), sim(4), { shot: 'c' });
  if (ch === 'otter') s.push('slide', { js: "(()=>{ let t=performance.now()/1000,n=0; while(player.ride&&n++<400){ t+=1/30; updatePlayer(1/30,t); } return n })()" }, { expect: "flag('slid')&&player.z>20&&!player.ride" });
  s.push(...{ salmon: ['plaque', 'lures', 'counter', 'town'], otter: ['sticker', 'counter', 'plaque', 'lures', 'town'], swallow: ['sticker', 'counter', 'nests', 'plaque'] }[ch]);
  s.push('gravel', { wait: 2500 }, { js: '__drain()' }, { wait: 1500 }, { js: '__drain()' }, { wait: 1500 }, { js: '__drain()' }, { wait: 1500 }, { js: '__drain()' }, { wait: 1200 }, { expect: "flag('done')" }, sane, T(60), sim(4), { shot: 'd' });
  return s;
};
