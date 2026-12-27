// Run: node test.js
const assert = require('assert'), S = require('./sim.js'), L = require('./words.js'), X = require('./extra.js');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const half = () => 0.5;
const run = (s, secs, r = half) => { for (let i = 0; i < secs * 10; i++) S.step(s, 0.1, r); };
const at = (found, ch = 0) => S.create({ found: Object.fromEntries(found.map(w => [w, 1])), ch });
const everything = () => { const s = at(S.ALL, 5); s.done = true; return s; };

// Content: 60 kanji, 100 words, every kanji used, no wish gives itself away, every line has a reading and a meaning
{
  const ks = L.CHAPTERS.map(c => c.kanji).join('');
  assert.equal(new Set(ks).size, 60); assert.equal(S.ALL.length, 100);
  for (const k of ks) { assert(L.KANJI[k], k); assert(S.ALL.some(w => w.includes(k)), k + ' unused'); }
  const clean = t => !/[一-龯]/.test(t);
  for (const w of S.ALL) {
    const x = L.WORDS[w]; assert(!x.wish[0].includes(w), w + ' leaks'); assert.equal(x.say.length + x.wish.length, 6); assert([...x.say, ...x.wish].every(Boolean), w);
    assert(clean(x.yomi) && clean(x.say[1]) && clean(x.wish[1]), w + ' has kanji in its reading'); assert(!X.BONUS[w] && !X.RARE.includes(w), w);
    for (const a of L.ALSO[w] || []) assert(L.WORDS[a], a);
  }
  for (const e in L.EVENTS) assert(L.WORDS[e] && L.CAUSE[e], e);
}
// The whole game can be finished using only kanji held at that moment, including all five bosses
{
  const s = S.create(); let n = 0, fights = 0;
  while (S.count(s) < 100 && n++ < 400) {
    const can = S.canMake(s), w = S.ALL.find(w => !s.found[w] && can(w) && S.possible(s, w)) || ['放火', '発電', '停車', '発車'].find(w => can(w) && S.possible(s, w));
    if (S.trialReady(s)) { assert(S.startTrial(s, rnd)); fights++; while (s.trial) { const q = s.trial.queue[0]; assert(S.fuse(s, q[0], q[1], rnd).ok); } } else if (w) S.fuse(s, w[0], w[1], rnd);
    run(s, 1, rnd);
  }
  assert.equal(S.count(s), 100, 'missing ' + S.ALL.filter(w => !s.found[w])); assert.equal(fights, 5); assert(s.done);
}
// Order matters; real words outside the 100 are never called wrong
{
  const s = S.create(); assert(S.fuse(s, '花', '火').ok); assert(!s.found.火花);
  assert(!S.fuse(s, '山', '火').ok); assert.match(s.out.at(-1).jp, /逆/); assert(!S.fuse(s, '花', '花').ok);
  const e = everything(); assert(S.fuse(e, '国', '会').ok); assert(e.bonus.国会); assert.equal(S.count(e), 100);
}
// A fire can be put out; three misses earn a clue
{
  const s = at(['花火', '火山', '火花', '放水']); S.fuse(s, '放', '火', half); assert(S.burning(s)); S.fuse(s, '消', '火'); assert(!S.burning(s));
  const c = S.create(); for (let i = 0; i < 3; i++) S.fuse(c, '水', '水', half); assert(c.out.some(o => o.kind === 'clue'));
}
// Boss: time-outs cost hearts and bring the word back; losing keeps the chapter open
{
  const s = at(S.ALL.filter(w => L.WORDS[w].ch === 0)); assert(S.trialReady(s)); S.startTrial(s, rnd);
  const q = s.trial.queue[0]; run(s, 26); assert.equal(s.trial.hearts, 2); assert.equal(s.trial.queue.at(-1), q);
  run(s, 52); assert.equal(s.trial, null); assert.equal(s.ch, 0); assert(S.trialReady(s));
  S.startTrial(s, rnd); while (s.trial) { const w = s.trial.queue[0]; S.fuse(s, w[0], w[1]); } assert.equal(s.ch, 1); assert.equal(S.kanji(s).length, 16);
}
// The four grammar patterns behave differently
{
  const go = gr => { const s = everything(); assert(S.addLaw(s, '花火', gr, 'water')); s.huts.forEach(h => { h.state = 'ok'; }); S.fuse(s, '花', '火'); return s; };
  const every = go('every'), during = go('during'), unless = go('unless'), after = go('after');
  for (const s of [every, during, unless, after]) run(s, 3);
  assert.deepEqual([every, during, unless, after].map(S.doing), ['water', 'water', null, null]);
  for (const s of [every, during, unless, after]) run(s, 5);
  assert.deepEqual([every, during, unless, after].map(S.doing), [null, 'water', null, null]);
  for (const s of [every, during, unless, after]) run(s, 2);
  assert.deepEqual([every, during, unless, after].map(S.doing), [null, null, 'water', 'water']);
  assert(!S.addLaw(at(['花火']), '花火', 'after', 'dance'), 'later grammar is locked at first');
}
// Mischief, and the water wheel bringing power back
{
  const s = at(['停電', '発電', '水車']); s.power = true; s.has.wheel = true; S.addLaw(s, '停電', 'every', 'dance');
  run(s, 26); assert(!s.power); assert(s.out.some(o => o.kind === 'mischief')); run(s, 15); assert(s.power);
}
// Granting a wish grows the village and marks the word; ignored wishes change; a law can grant one
{
  const s = S.create(); run(s, 6); const w = s.wish.words[0]; S.fuse(s, w[0], w[1]); assert.equal(s.pop, 5); assert.equal(s.str[w], 1);
  const e = everything(), seen = new Set(); for (let i = 0; i < 12; i++) { run(e, 60, rnd); if (e.wish) seen.add(e.wish.jp); } assert(seen.size >= 5);
  for (const lw of L.LAW_WISHES) {
    const l = everything(); l.has.volcano = l.power = true; S.addLaw(l, lw[3], lw[4] || 'every', lw[5] || 'dance');
    l.wish = { jp: lw[0], words: [], law: x => x.ev === lw[3], t: 99 }; S.fuse(l, lw[3][0], lw[3][1], half); run(l, 20); assert(l.out.some(o => o.kind === 'thanks'), lw[0]);
  }
}
// Grammar wishes keep coming back, even with three laws in place, and ask for every pattern
{
  const s = everything(), seen = {}; for (const e of ['噴火', '台風', '大雨']) S.addLaw(s, e, 'every', 'sea');
  for (let i = 0; i < 14400; i++) { S.step(s, 0.5, rnd); for (const o of s.out.splice(0)) if (o.type === 'wish' && s.wish.law) seen[s.wish.jp] = (seen[s.wish.jp] || 0) + 1; }
  const open = L.LAW_WISHES.filter(w => !s.laws.some(l => l.ev === w[3] && !w[4] && (!w[5] || w[5] === l.act)));
  assert(open.every(w => seen[w[0]] >= 2), JSON.stringify(seen));
}
// Saves: round trip, broken input, blackout across a reload, coming back
{
  const s = everything(); s.power = true; S.fuse(s, '停', '電'); const b = S.create(JSON.parse(JSON.stringify(S.save(s)))); assert('停電' in b.active); assert.equal(S.count(b), 100);
  for (const bad of [null, 5, {}, { laws: 'x', found: { nope: 1 }, pop: 'a', held: 3 }, { laws: [{ ev: 'x' }], ch: 99, held: [1] }]) run(S.create(bad), 1);
  const a = at(['花火']); S.addLaw(a, '花火', 'every', 'dance'); assert.match(S.away(a, 9999, rnd)[0], /花火が\d回/); assert.equal(S.away(S.create(), 300, rnd).length, 3);
}
console.log('all passed');
