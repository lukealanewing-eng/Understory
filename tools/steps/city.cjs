// Flyway (city.js): a scripted playthrough for each of the three leads, plus checks that the level's own
// kinds of movement really work (flight onto roofs, the fire-escape ladder, wall climbing, a silk tightrope, pipe travel).
module.exports = (ch) => {
  const sim = (n) => ({ js: `for(let i=0;i<${n || 300};i++){ tickStations(.05,i*.05); LV.tick(.05,i*.05); updateNPCs(.05,i*.05); } 1` });
  const drain = [{ wait: 400 }, { js: '__drain()' }], SEARCH = "(flag('met')&&!flag('found')&&!flag('fix'+(flag('feather')?2:1)))";
  const B = (id) => ({ js: `${SEARCH} ? __go('${id}') : 'skip'` });                         /* take a bearing only while the round is still open */
  const sense = (x, z, y) => ({ js: `${SEARCH} ? (placePlayer(${x},${z}${y === undefined ? '' : ',' + y}), senseCD=0, doSense(), 'sensed') : 'skip'` });
  const grid = `(()=>{ if(!document.querySelector('#cgrid')) return closeSheet(); const NB=(i)=>{const x=i%3,y=Math.floor(i/3);let m=1<<i;if(x>0)m|=1<<(i-1);if(x<2)m|=1<<(i+1);if(y>0)m|=1<<(i-3);if(y<2)m|=1<<(i+3);return m;};
    document.querySelector('#cgrid button[data-i="0"]').click(); document.querySelector('#cgReset').click();
    for(let mask=0;mask<512;mask++){ let v=S.crown; for(let i=0;i<9;i++) if(mask>>i&1) v^=NB(i); if(v===(1<<R.keep)){ for(let i=0;i<9;i++) if(mask>>i&1) document.querySelector('#cgrid button[data-i="'+i+'"]').click(); return; } } })()`;
  const ride = (to) => `(()=>{ const b=document.querySelector('#sheetCard .pick button[data-m="${to}"]'); if(b) b.click(); else closeSheet(); })()`;
  const feel = `(()=>{ const f=document.querySelector('#ppFeel'); if(f) f.click(); else closeSheet(); })()`;
  const walk = (n, extra) => `(()=>{ for(let i=0;i<${n};i++){ ${extra || ''} updatePlayer(.02, i*.02); } IN.keys={}; IN.jump=false; return [player.x.toFixed(1), player.y.toFixed(1), player.z.toFixed(1), player.mode].join(); })()`;
  const postFrankie = [{ js: "placePlayer(0,-30.4); setVal('pal_pigeon','f@'+Net.id); 1" }, sim(40), { js: "(()=>{ const g=NPCS.pal_pigeon.g.position; setVal('pal_pigeon','s@'+[g.x.toFixed(1),g.y.toFixed(1),g.z.toFixed(1)].join()); })()" }, sim(10), { expect: "held('key')" }];

  const s = [{ shot: 'hub' }, 'map', 'npc_ruth', { expect: "flag('met')&&S.clues.includes('count')" }, 'tally', 'news', 'cart', 'ad'];

  /* ---- movement: each lead's own way of getting about ---- */
  if (ch === 'pigeon') s.push(
    { js: "placePlayer(0,4); cam.yaw=0; IN.jump=true; updatePlayer(.02,0); IN.jump=true; updatePlayer(.02,.02); player.flying" }, { expect: 'player.flying' },
    { js: walk(260, "IN.keys.Space=true; IN.keys.KeyW=true;") }, { expect: "player.y>20 && player.z<-10" },            /* up and north, toward the tower */
    { js: walk(500, "IN.keys.KeyW=true; IN.keys.Space=player.y<52;") }, { shot: 'fly' },
    { js: "placePlayer(0,-47,56); player.flying=true; 1" }, { js: walk(200, "IN.keys.KeyC=true;") }, { expect: "Math.abs(player.y-48)<1.2 && !player.flying" }, { shot: 'roof' }, 'npc_sloane', 'cam',
    /* the netting: a pigeon cannot get onto a terrace */
    { js: "placePlayer(24,-47,23); player.flying=true; cam.yaw=Math.PI/2; 1" }, { js: walk(160, "IN.keys.KeyW=true;") }, { expect: "player.x>17.9" });
  if (ch === 'rat') s.push(
    { js: "placePlayer(-64.5,18); 1" }, { js: walk(500, "if(!player.air && player.y<13.9) IN.jump=true;") }, { expect: "Math.abs(player.y-14)<.2" }, { shot: 'escape' },   /* the fire escape is a ladder */
    { js: "cam.yaw=Math.PI/2; 1" }, { js: walk(40, "IN.keys.KeyW=true;") }, { expect: "player.x<-66.5 && Math.abs(player.y-14)<.2" },                     /* and it lets out onto the roof */
    { js: "placePlayer(-30,2); 1" }, sim(3), { expect: "S.pipes.includes('main')" },
    { js: "__go('pm_park')", sheetJs: ride('main') }, { wait: 1600 }, { expect: "Math.hypot(player.x+30,player.z)<3" });
  if (ch === 'spider') s.push(
    { js: "placePlayer(-22,-50); cam.yaw=-Math.PI/2; 1" }, { js: walk(430, "IN.keys.KeyW=true;") }, { expect: "player.y>=47.9" }, { shot: 'roof' }, 'npc_sloane', 'cam',   /* straight up three tiers of curtain wall */
    { js: "placePlayer(0,27); cam.yaw=0; 1" }, { js: walk(72, "IN.keys.KeyW=true;") }, { expect: "Math.abs(player.y-8)<.2" });                       /* up the sycamore */

  /* ---- round one: bearings until three good lines cross ---- */
  if (ch === 'pigeon') s.push(sense(17.5, 31.5, 12.5), { expect: "S.bear.includes('1p0')" }, B('pp3'), B('pm_main'), B('pm_dock'), B('pp4'), B('pm_wash'), B('pp1'), B('pm_lark'));
  if (ch === 'rat') s.push(sense(9.5, 33.5), { expect: "S.bear.includes('1r0')" }, { js: `${SEARCH} ? __go('pm_main') : 'skip'`, sheetJs: feel }, 'an2a', { expect: "flag('ln2')" }, B('an2a'), sense(48.5, -33), sense(-70, 39.5), sense(-53, -46.5), sense(56, 37.5));
  if (ch === 'spider') s.push('an0a', { expect: "flag('ln0')" }, { shot: 'line' }, sense(6, 24, 8), { expect: "S.bear.includes('1s0')" }, B('pm_main'), B('pp3'), 'an3a', B('an3a'), B('pm_wash'), 'an2b', B('an2b'), B('pm_dock'));
  s.push({ expect: "flag('fix1')" }, { js: "__go('map')", sheet: false }, { shot: 'map1' }, { js: 'closeSheet(); 1' }, 'feather', { expect: "flag('feather')&&S.st===1&&has('feather')" });
  /* a tightrope strung by Pim is a real floor for somebody else */
  if (ch === 'rat') s.push({ js: "placePlayer(-66.6,26,14); cam.yaw=-Math.PI/2; 1" }, { js: walk(64, "IN.keys.KeyW=true;") }, { expect: "player.x>-59.5 && Math.abs(player.y-14)<.2" }, { shot: 'rope' });

  /* ---- round two: again, with the billboard in Frankie's ears ---- */
  if (ch === 'pigeon') s.push({ js: "__go('pp1')" }, ...drain, { expect: "!S.bear.includes('2p1')" }, B('pp0'), B('pp3'), B('pm_main'), B('pm_plaza'), B('pp4'), B('pm_wash'), B('pm_se'));
  if (ch === 'rat') s.push(sense(9.5, 33.5), sense(-30, .5), B('an2a'), sense(48.5, -33), sense(-70, 39.5), sense(56, 37.5), sense(10.5, -14));
  if (ch === 'spider') s.push(B('an0a'), B('pm_main'), B('pp3'), B('an3a'), B('pm_wash'), B('an2b'), B('pm_dock'), B('pm_plaza'));
  s.push({ expect: "flag('fix2')&&S.pipes.includes('riser')" });
  if (ch === 'rat') s.push({ js: "__go('pm_park')", sheetJs: ride('riser') }, { wait: 1600 }, { expect: "player.y>20" });
  s.push('npc_dot', { expect: "flag('found')&&S.st===2&&S.clues.includes('three')" }, { shot: 'dot' }, 'pledge', 'kiosk', 'npc_walt');

  /* ---- lights out: three things held at once ---- */
  if (ch === 'pigeon') s.push('cy_hanger', { expect: "holding('hanger')" }, 'desk', { expect: "flag('hanger')" }, { js: "__go('console')", sheetJs: grid }, { wait: 1200 }, ...drain, { expect: "flag('grid')" },
    { js: "placePlayer(0,-30.4); 1" }, { shot: 'lobby' }, sim(80));
  else {
    s.push('hangerAsk', { expect: "flag('hanger')" }, { expect: "!held('key')" }, ...postFrankie);
    if (ch === 'rat') s.push({ js: "placePlayer(10.5,-14.5); 1" }, sim(3), { expect: "S.pipes.includes('b2')" }, { js: "__go('pm_plaza')", sheetJs: ride('b2') }, { wait: 1600 }, { expect: "player.y<-5" }, { shot: 'cellar' }, 'brk', 'placard', { expect: "flag('placard')" }, 'capsule',
      { js: "__go('repeater')", sheetJs: grid }, { wait: 1200 }, ...drain, { expect: "flag('grid')" }, { js: "placePlayer(-4,-57.4,-6); 1" }, sim(80));
    else s.push({ js: "__go('console')", sheetJs: grid }, { wait: 1200 }, ...drain, { expect: "flag('grid')" }, { js: "placePlayer(-5,-41.2,48); 1" }, sim(80));
  }
  s.push(...drain, { expect: "flag('dark')&&S.st===3" }, { wait: 2500 }, { shot: 'dark' });

  /* ---- lead her home: the net, then two hazards that each cost one soft failure ---- */
  s.push('npc_dot', { expect: "flag('net')" }, 'npc_dot');
  if (ch === 'pigeon') s.push({ expect: 'S.lead===1' }, { js: "placePlayer(0,-10,24); player.flying=true; 1" }, sim(4));
  s.push(...drain, { expect: "S.lead===0&&S.peel==='b1'" }, sim(200), 'cable');
  s.push(...drain, { expect: "flag('cable')" }, 'npc_dot');
  if (ch === 'pigeon') s.push({ js: "placePlayer(0,-10,24); player.flying=true; 1" }, sim(4));
  s.push(...drain, { expect: "S.lead===0&&S.peel==='s2'" }, sim(200), ch === 'spider' ? 'an4a' : 'glass', ...drain, { expect: "flag('ln4')" }, { shot: 'bridge' }, 'npc_dot');
  if (ch === 'pigeon') s.push({ expect: 'S.lead===1' }, { js: "placePlayer(0,-4,20); player.flying=true; 1" }, sim(60), { shot: 'lead' }, { js: "placePlayer(1,20,3); 1" }, sim(260));
  s.push({ wait: 2500 }, { js: '__drain()' }, { wait: 1500 }, { js: '__drain()' }, { wait: 1500 }, { js: '__drain()' }, { wait: 1500 }, { js: '__drain()' }, { wait: 1500 }, { js: '__drain()' }, { wait: 1500 },
    { expect: "flag('home')&&flag('done')&&S.st===4" }, 'loft', 'empty', { wait: 2500 }, { shot: 'end' }, { expect: `S.disc.length>=${ch === 'rat' ? 6 : 6}` });
  return s;
};
