// two tabs in one context over BroadcastChannel: host=frog, client=turtle
const { chromium } = require('playwright');
(async () => { const lv = process.argv[2] || 'pond', [hc, cc] = (process.argv[3] || 'frog,turtle').split(',');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const ctx = await b.newContext({ viewport: { width: 900, height: 560 } }); let errs = 0;
  const mk = async (tag) => { const p = await ctx.newPage(); p.on('console', m => { const t = m.text(); if ((m.type() === 'error') && !/fonts.g/.test(t)) { errs++; console.log(tag, '[err]', t.slice(0, 300)); } }); p.on('pageerror', e => { errs++; console.log(tag, '[pageerror]', e.message.slice(0, 300), (e.stack || '').split('\n').slice(1, 3).join('|')); }); await p.goto(`http://localhost:8123/stories.html?lv=${lv}&bc=1`); await p.waitForFunction('window.ready', null, { timeout: 60000 }); await p.evaluate('window.__NOADAPT=1'); return p; };
  const H = await mk('H'), C = await mk('C');
  await H.evaluate(`MY.char='${hc}'; hostGame(freshState(777),'TEST42'); 1`); await H.waitForTimeout(1200);
  await C.evaluate(`MY.char='${cc}'; Net.pendingCode='TEST42'; netJoin('TEST42', false, (e)=>{ window.__je=e||'ok'; }); 1`); await C.waitForFunction('window.__je', null, { timeout: 20000 });
  console.log('join:', await C.evaluate('__je'), 'client started:', await C.evaluate('started'), 'players on host:', await H.evaluate('Net.count()'));
  await H.waitForTimeout(1500);
  const q = async (p, js) => JSON.stringify(await p.evaluate(js));
  console.log('host sees avatar:', await q(H, '[...AV.values()].map(a=>[a.char,a.seen])'), 'client sees:', await q(C, '[...AV.values()].map(a=>[a.char,a.seen])'));
  console.log('partners visible host:', await q(H, 'LV.order.map(k=>[k,NPCS["pal_"+k].g.visible])'), 'client:', await q(C, 'LV.order.map(k=>[k,NPCS["pal_"+k].g.visible])'));
  await C.evaluate(`setFlag('met'); addClue(Object.keys(LV.CLUES)[0]); 1`); await H.waitForTimeout(800);
  console.log('host got op:', await q(H, '[S.f.met, S.clues]'));
  if (process.argv[4]) { console.log('extra:', await q(H, process.argv[4])); await H.waitForTimeout(1500); console.log('extraC:', await q(C, process.argv[5] || '1')); }
   console.log('errors', errs); await b.close(); })();
