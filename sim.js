// The rules of the island. No drawing and no DOM here, so test.js can run it in Node.
(function (root) {
  const node = typeof module !== 'undefined';
  const L = node ? require('./words.js') : root.Lang, X = node ? require('./extra.js') : root.Extra;
  const { CHAPTERS, WORDS, ALSO, EVENTS, GRAMMAR, ACTIONS, OBEY, WANT, CAUSE, LAW_WISHES } = L;
  const ALL = Object.keys(WORDS), LAST = '文明', HUTS = 4, MAX_POP = 20;
  const WEATHER = { rain: 14, drizzle: 14, snow: 20, wind: 12, typhoon: 14, cloud: 7, clear: 0 };
  const TRIAL = { words: 5, secs: 25, hearts: 3 };

  const burning = s => s.huts.some(h => h.state === 'fire');
  const okHut = s => s.huts.some(h => h.state === 'ok');
  const nothingLeft = ['燃やす家がもうありません。', 'もやす いえが もう ありません。', 'There are no houses left to burn.'];
  const already = (key, ...m) => [s => !s.has[key], ...m];
  // What must be true before a word can happen: [check, line, reading, meaning]
  const NEEDS = {
    火山: already('volcano', '火山はもうあります。', 'かざんは もう あります。', 'We already have a volcano.'),
    噴水: already('fountain', '噴水はもうあります。', 'ふんすいは もう あります。', 'We already have a fountain.'),
    水車: already('wheel', '水車はもうあります。', 'すいしゃは もう あります。', 'We already have a water wheel.'),
    電車: already('train', '電車はもうあります。', 'でんしゃは もう あります。', 'We already have a train.'),
    発見: already('statue', 'もう全部掘りました。', 'もう ぜんぶ ほりました。', 'We have already dug everything up.'),
    発電: [s => !s.power, '電気はもう来ています。', 'でんきは もう きています。', 'The power is already on.'],
    消火: [burning, '何も燃えていません。', 'なにも もえていません。', 'Nothing is on fire.'],
    噴火: [s => s.has.volcano, '噴火する山がありません。', 'ふんかする やまが ありません。', 'There is no mountain to erupt.'],
    放火: [okHut, ...nothingLeft], 発火: [okHut, ...nothingLeft], 火事: [okHut, ...nothingLeft], 出火: [okHut, ...nothingLeft], 大火: [okHut, ...nothingLeft],
    停電: [s => s.power, 'まだ電気が来ていません。', 'まだ でんきが きていません。', 'We do not have electricity yet.'],
    発車: [s => s.has.train && s.power && !s.trainGo, '出発できる電車がありません。', 'しゅっぱつできる でんしゃが ありません。', 'There is no train ready to leave. It must be standing still, and it needs power.'],
    停車: [s => s.has.train && s.power && s.trainGo, '走っている電車がありません。', 'はしっている でんしゃが ありません。', 'There is no moving train to stop.'],
    文明: [s => s.ch > 4, '海に大きな影があります。まず、あれをお願いします。', 'うみに おおきな かげが あります。まず、あれを おねがいします。', 'There is a large shadow in the sea. Please deal with that first.'],
  };
  const possible = (s, w) => !NEEDS[w] || !!NEEDS[w][0](s);

  function create(saved) {
    const s = {
      ch: 0, held: [4, 0, 0, 0, 0], found: {}, str: {}, last: {}, bonus: {}, has: {}, power: false, trainGo: false, laws: [], pop: 4, season: 0,
      flood: 0, flowers: 0, day: 0.3, time: 0, weather: null, mood: null,
      huts: Array.from({ length: HUTS }, () => ({ state: 'ok', t: 0 })),
      active: {}, once: null, running: null, wish: null, parked: null, lastWish: '', wishWait: 5, mischief: 25, outage: 0, said: {},
      tick: 0, misses: 0, trial: null, finale: 0, done: false,
      out: [], // things for the screen to show: {type, ...}
    };
    if (saved && typeof saved === 'object') {
      const nums = (from, to, ok, max) => { for (const k in from || {}) if (ok(k)) to[k] = Math.min(max, +from[k] || 0); };
      s.ch = Math.min(5, Math.max(0, saved.ch | 0));
      nums(saved.found, s.found, w => WORDS[w], 1); nums(saved.str, s.str, w => WORDS[w], 3); nums(saved.bonus, s.bonus, w => X.BONUS[w], 1);
      nums(saved.last, s.last, () => true, 1e9);
      if (Array.isArray(saved.held)) s.held = s.held.map((n, i) => (i < s.ch ? 12 : i === s.ch ? Math.min(12, Math.max(4, saved.held[i] | 0)) : 0)); else s.held = s.held.map((n, i) => (i < s.ch ? 12 : i === s.ch ? 4 : 0));
      for (const k in saved.has || {}) if (saved.has[k] === true) s.has[k] = true;
      s.power = !!saved.power; s.trainGo = !!saved.trainGo; s.done = !!saved.done; s.season = (saved.season | 0) % 4; s.tick = saved.tick | 0;
      s.laws = (Array.isArray(saved.laws) ? saved.laws : []).filter(l => l && EVENTS[l.ev] && GRAMMAR[l.gr] && ACTIONS[l.act]).slice(0, 3).map(l => ({ ev: l.ev, gr: l.gr, act: l.act, n: l.n | 0 }));
      s.pop = Math.min(MAX_POP, Math.max(4, saved.pop | 0)); s.flowers = Math.min(60, Math.max(0, +saved.flowers || 0));
      if (saved.dark && !s.power) { s.active.停電 = Infinity; s.outage = s.has.wheel ? 14 : 0; }
    }
    grow(s);
    return s;
  }
  const save = s => { const o = {}; for (const k of ['ch', 'held', 'found', 'str', 'last', 'bonus', 'has', 'power', 'trainGo', 'laws', 'pop', 'season', 'flowers', 'tick', 'done']) o[k] = s[k]; o.dark = '停電' in s.active; return o; };

  const count = s => Object.keys(s.found).length;
  const chapterKanji = (s, i) => [...CHAPTERS[i].kanji.slice(0, s.held[i])];
  const kanji = s => CHAPTERS.flatMap((c, i) => chapterKanji(s, i));
  const canMake = s => { const have = new Set(kanji(s)); return w => have.has(w[0]) && have.has(w[1]); };
  // Kanji for one chapter's tray: its own, then older ones its words also need
  function tray(s, i) {
    const own = chapterKanji(s, i), have = kanji(s), need = new Set(ALL.filter(w => WORDS[w].ch === i).join(''));
    return { own, older: have.filter(k => need.has(k) && !CHAPTERS[i].kanji.includes(k)) };
  }
  const progress = (s, i) => { const ws = ALL.filter(w => WORDS[w].ch === i && w !== LAST); return { found: ws.filter(w => s.found[w]).length, total: ws.length, need: Math.ceil(ws.length * 0.75) }; };
  const trialReady = s => { if (s.ch > 4 || s.trial || s.held[s.ch] < 12) return false; const p = progress(s, s.ch); return p.found >= p.need; };

  // The next kanji arrives when only a few undiscovered words are left to make
  function grow(s) {
    const got = []; if (s.ch > 4) return got;
    for (;;) {
      const can = canMake(s), left = ALL.filter(w => WORDS[w].ch === s.ch && !s.found[w] && can(w)).length;
      if (s.held[s.ch] >= 12 || left > (s.ch ? 3 : 1)) return got;
      got.push(CHAPTERS[s.ch].kanji[s.held[s.ch]++]);
    }
  }

  const say = (s, m, kind) => s.out.push({ type: 'say', jp: m[0], yomi: m[1], en: m[2], kind });
  const sayOnce = (s, key, m) => { if (!s.said[key]) { s.said[key] = 1; say(s, m); } };

  function ignite(s, rng) {
    const ok = s.huts.filter(h => h.state === 'ok');
    if (ok.length) Object.assign(ok[Math.floor(rng() * ok.length)], { state: 'fire', t: 14 });
  }
  function douse(s) { s.huts.forEach(h => { if (h.state === 'fire') { h.state = 'ok'; h.t = 0; } }); }
  function begin(s, ev, secs) { s.active[ev] = secs; runOnce(s, ev, 'every'); }
  function runOnce(s, ev, gr) {
    const law = s.laws.find(l => l.ev === ev && l.gr === gr); if (!law) return;
    law.n++; s.once = { law, t: 4 }; if (law.n <= 2) say(s, OBEY[law.act], 'law');
  }
  function blackout(s) { s.power = false; s.outage = s.has.wheel ? 14 : 0; begin(s, '停電', Infinity); }
  function powerOn(s) { s.power = true; s.outage = 0; end(s, '停電'); }
  function end(s, ev) { if (ev in s.active) { delete s.active[ev]; runOnce(s, ev, 'after'); } }
  const addPeople = (s, n = 1) => { s.pop = Math.min(MAX_POP, s.pop + n); };

  const OWN = {
    花火: s => begin(s, '花火', EVENTS.花火.secs),
    火山: s => { s.has.volcano = true; },
    放水: s => { douse(s); s.flood = Math.min(1, s.flood + 0.25); },
    消火: douse,
    噴火: (s, rng) => { begin(s, '噴火', EVENTS.噴火.secs); ignite(s, rng); },
    噴水: s => { s.has.fountain = true; },
    水車: s => { s.has.wheel = true; if (!s.power && '停電' in s.active) s.outage = 14; },
    山車: s => { s.has.float = true; },
    火車: () => {},
    発電: powerOn,
    放電: (s, rng) => { if (s.power) blackout(s); else ignite(s, rng); },
    電車: s => { s.has.train = true; },
    停電: blackout,
    発車: s => { s.trainGo = true; }, 停車: s => { s.trainGo = false; },
    花見: s => { s.has.tree = true; begin(s, '花見', EVENTS.花見.secs); },
    発見: s => { s.has.statue = true; },
  };
  // Building blocks that words are made of. Purely visual ones are handled in world.js.
  const FX = {
    ignite: (s, _, rng) => ignite(s, rng),
    weather: (s, k) => { s.weather = WEATHER[k] ? { k, t: WEATHER[k] } : null; if (k === 'rain' || k === 'typhoon') douse(s); },
    ev: (s, ev) => begin(s, ev, EVENTS[ev].secs),
    place: (s, id) => { s.has[id] = true; },
    mood: (s, n) => { s.mood = { act: null, ...s.mood, emote: +n, t: 7 }; },
    act: (s, act) => { s.mood = { emote: 0, ...s.mood, act, t: 7 }; },
    power: powerOn,
    person: s => addPeople(s),
    flowers: s => { s.flowers = Math.min(60, s.flowers + 8); },
    bloom: s => { s.flowers = 60; s.has.tree = true; },
    ruin: (s, _, rng) => { const ok = s.huts.filter(h => h.state === 'ok'); if (ok.length) Object.assign(ok[Math.floor(rng() * ok.length)], { state: 'burnt', t: 14 }); },
    season: s => { s.season = (s.season + 1) % 4; },
    morning: s => { s.day = 0.27; },
    finale: s => { s.done = true; s.finale = 40; },
  };
  function effect(s, word, rng) {
    s.mood = null;
    for (const f of WORDS[word].fx) { const [k, v] = f.split(':'); if (k === 'own') OWN[word](s, rng); else if (FX[k]) FX[k](s, v, rng); }
  }

  // Fuse two kanji. Returns {ok, word, isNew, unlocked}
  function fuse(s, a, b, rng = Math.random) {
    const word = a + b;
    if (s.trial) return trialAnswer(s, word);
    if (!WORDS[word]) {
      const bonus = X.BONUS[word];
      if (bonus) {
        const isNew = !s.bonus[word]; s.bonus[word] = 1; s.misses = 0;
        s.out.push({ type: 'bonus', word, isNew });
        say(s, [`${word}！辞書にある言葉ですね。`, `${bonus[0]}！ じしょに ある ことばですね。`, `“${bonus[1]}”. That one is in the dictionary! Saved in your bonus words.`]);
        return { ok: true, word, isNew: false, unlocked: [] };
      }
      if (WORDS[b + a] && canMake(s)(b + a)) say(s, [`${word}？逆ではありませんか。`, `${word}？ ぎゃくでは ありませんか。`, `${word}? Is it not the other way round?`]);
      else if (X.RARE.includes(word)) say(s, [`${word}？とても珍しい言葉です。`, `${word}？ とても めずらしい ことばです。`, `${word}? That is a very rare word. We do not use it here.`]);
      else say(s, [`${word}？聞いたことがありません。`, `${word}？ きいた ことが ありません。`, `${word}? We have never heard of it.`]);
      if (++s.misses >= 3) { s.misses = 0; clue(s, rng); }
      return { ok: false, word };
    }
    s.misses = 0;
    if (!possible(s, word)) { say(s, NEEDS[word].slice(1)); return { ok: false, word }; }
    const isNew = !s.found[word];
    s.found[word] = 1; s.last[word] = ++s.tick;
    effect(s, word, rng);
    s.out.push({ type: 'word', word, isNew });
    say(s, WORDS[word].say);
    if (s.wish && s.wish.words.includes(word)) { learn(s, word); grant(s); }
    const wasReady = s.ready, unlocked = grow(s);
    s.ready = trialReady(s);
    if (s.ready && !wasReady) say(s, ['神様、海の様子が変です。準備ができたら、教えてください。', 'かみさま、うみの ようすが へんです。じゅんびが できたら、おしえて ください。', 'God, something is wrong with the sea. Tell us when you are ready.'], 'trial');
    return { ok: true, word, isNew, unlocked };
  }
  // A word recalled from its meaning gets stronger, up to three marks
  const learn = (s, w) => { s.str[w] = Math.min(3, (s.str[w] || 0) + 1); s.out.push({ type: 'learned', word: w }); };

  function grant(s) {
    s.wish = null; s.wishWait = 6;
    const more = s.pop < MAX_POP; if (more) s.pop++;
    say(s, more ? ['ありがとうございます、神様！仲間が増えました。', 'ありがとうございます、かみさま！ なかまが ふえました。', 'Thank you, God! Someone new has joined us.'] : ['ありがとうございます、神様！', 'ありがとうございます、かみさま！', 'Thank you, God!'], 'thanks');
    s.out.push({ type: 'granted' });
  }
  // After three misses, an islander points at a word that can be made right now
  function clue(s, rng) {
    const can = canMake(s), list = ALL.filter(w => !s.found[w] && can(w) && possible(s, w));
    if (!list.length) return;
    const w = list[Math.floor(rng() * list.length)];
    say(s, [`「${w[0]}」で始まる言葉が欲しいです。`, `「${w[0]}」で はじまる ことばが ほしいです。`, `We want a word that starts with ${w[0]}. It means “${WORDS[w].en}”.`], 'clue');
  }

  // Boss fight: recall five of the chapter's words from their meaning, against the clock
  function startTrial(s, rng = Math.random) {
    if (!trialReady(s)) return false;
    const mine = ALL.filter(w => WORDS[w].ch === s.ch && s.found[w]).map(w => [w, (s.str[w] || 0) + rng() * 1.5]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    s.trial = { ch: s.ch, queue: mine.slice(0, TRIAL.words), total: TRIAL.words, hit: 0, hearts: TRIAL.hearts, t: TRIAL.secs, missed: {} };
    s.wish = s.parked = s.mood = null; s.day = 0.82; s.weather = null;
    const b = CHAPTERS[s.ch].boss; say(s, [b[4], b[5], b[6]], 'boss'); s.out.push({ type: 'trial', state: 'start' });
    return true;
  }
  function trialAnswer(s, word) {
    const t = s.trial, want = t.queue[0];
    if (word !== want && !(ALSO[want] || []).includes(word)) { s.out.push({ type: 'trial', state: 'wrong', word }); return { ok: false, word }; }
    learn(s, word === want ? want : word); s.last[want] = ++s.tick; t.queue.shift(); t.hit++; t.t = TRIAL.secs;
    s.out.push({ type: 'trial', state: 'hit', word });
    if (!t.queue.length) return winTrial(s, word);
    return { ok: true, word, isNew: false, unlocked: [] };
  }
  function winTrial(s, word) {
    s.trial = null; s.ch++; s.ready = false; s.wishWait = 8; s.day = 0.27; addPeople(s, 2);
    if (s.ch < 5) s.held[s.ch] = 4;
    const unlocked = s.ch < 5 ? chapterKanji(s, s.ch).concat(grow(s)) : [];
    say(s, s.ch < 5 ? ['帰りました！…あれ？島が大きくなりました。', 'かえりました！ …あれ？ しまが おおきく なりました。', 'It went home! ...Oh? The island got bigger.'] : ['大ダコが帰りました。椅子を買ってあげました。', 'おおダコが かえりました。いすを かって あげました。', 'The Great Octopus went home. We bought it a chair.'], 'news');
    s.out.push({ type: 'trial', state: 'won' });
    return { ok: true, word, isNew: false, unlocked };
  }
  function stepTrial(s, dt) {
    const t = s.trial; if ((t.t -= dt) > 0) return;
    const w = t.queue.shift(); t.queue.push(w); t.missed[w] = 1; t.hearts--; t.t = TRIAL.secs; s.str[w] = Math.max(0, (s.str[w] || 0) - 1);
    s.out.push({ type: 'trial', state: 'miss', word: w });
    if (t.hearts > 0) return;
    s.trial = null; s.wishWait = 5; s.day = 0.27;
    say(s, ['弁当を全部食べられました。明日、もう一度お願いします。', 'べんとうを ぜんぶ たべられました。あした、もういちど おねがいします。', 'It ate all our lunches. Please try again tomorrow.'], 'news');
    s.out.push({ type: 'trial', state: 'lost' });
  }

  function lawText(l) {
    const e = EVENTS[l.ev], a = ACTIONS[l.act], y = WORDS[l.ev].yomi;
    const head = { every: [`${l.ev}のたびに`, `${y}の たびに`], during: [`${l.ev}の間は`, `${y}の あいだは`], unless: e.unless, after: e.after }[l.gr];
    const en = { every: `Every time ${e.en[0]}, ${a[2]}.`, during: `For as long as ${e.en[1]}, ${a[2]}.`, unless: `Unless ${e.en[0]}, ${a[2]}.`, after: `As soon as ${e.en[2]}, ${a[2]}.` }[l.gr];
    return [`${head[0]}、${a[0]}。`, `${head[1]}、${a[1]}。`, en, `${head[0]}、`];
  }
  const grammar = s => Object.keys(GRAMMAR).filter(g => GRAMMAR[g][0] <= s.ch);
  function addLaw(s, ev, gr, act) {
    if (s.laws.length >= 3 || !s.found[ev] || !EVENTS[ev] || !grammar(s).includes(gr) || !ACTIONS[act]) return false;
    s.laws = s.laws.filter(l => !(l.ev === ev && l.gr === gr)); // one order per situation
    s.laws.push({ ev, gr, act, n: 0 });
    return true;
  }
  // The law being obeyed right now. If several apply, they take turns.
  function current(s) {
    if (s.once) return s.once.law;
    const turn = list => list[Math.floor(s.time / 12) % list.length];
    return turn(s.laws.filter(l => l.gr === 'during' && l.ev in s.active)) || turn(s.laws.filter(l => l.gr === 'unless' && !(l.ev in s.active))) || null;
  }
  // What everyone is doing right now
  function doing(s) {
    if (s.finale > 0) return 'dance';
    if (s.trial) return null;
    const l = current(s);
    if (s.mood && s.mood.act && !(l && l.gr !== 'unless')) return s.mood.act;
    return l && l.act;
  }

  function step(s, dt, rng = Math.random) {
    s.time += dt;
    if (s.mood && (s.mood.t -= dt) <= 0) s.mood = null;
    if (s.trial) { stepTrial(s, dt); return; }
    s.day = (s.day + dt / 120) % 1;
    if (s.finale > 0) s.finale -= dt;
    if (s.weather) {
      const k = s.weather.k; if (k === 'rain' || k === 'typhoon') { s.flood = Math.min(1, s.flood + dt * 0.035); douse(s); }
      if ((s.weather.t -= dt) <= 0) s.weather = k === 'cloud' ? { k: 'drizzle', t: 8 } : null;
    }
    for (const ev in s.active) if ((s.active[ev] -= dt) <= 0) end(s, ev);
    if (s.once && (s.once.t -= dt) <= 0) s.once = null;
    if (s.outage > 0 && (s.outage -= dt) <= 0) { powerOn(s); say(s, ['水車のおかげで、電気が戻りました。', 'すいしゃの おかげで、でんきが もどりました。', 'Thanks to the water wheel, the power is back.']); }
    s.huts.forEach((h, i) => {
      if (h.state === 'ok') return;
      if (h.state === 'fire' && rng() < dt * 0.03) { const n = s.huts[i + (rng() < 0.5 ? 1 : -1)]; if (n && n.state === 'ok') Object.assign(n, { state: 'fire', t: 14 }); }
      if ((h.t -= dt) <= 0) { if (h.state === 'fire') { h.state = 'burnt'; h.t = 16; } else h.state = 'ok'; }
    });

    const law = current(s), act = doing(s);
    if (law !== s.running) { s.running = law; if (law && (law.gr === 'during' || law.gr === 'unless') && ++law.n <= 2) say(s, OBEY[law.act], 'law'); }
    if (law && s.wish && s.wish.law && s.wish.law(law)) grant(s);
    if (act === 'water') {
      s.flood = Math.min(1, s.flood + dt * 0.08);
      if (burning(s)) { douse(s); say(s, ['火はすぐに消えました。もう水をまいていましたから。', 'ひは すぐに きえました。もう みずを まいていましたから。', 'The fire went straight out. We were already throwing water.'], 'law'); }
    }
    if (act === 'plant') s.flowers = Math.min(60, s.flowers + dt * 3.6); else if (s.flowers > 24) s.flowers -= dt * 0.15;
    if (s.flowers < 40) delete s.said.flowers;
    s.flood = Math.max(0, s.flood - dt * 0.02);
    if (s.flood > 0.5) douse(s);
    if (s.flood > 0.8) sayOnce(s, 'flood', ['神様、家の中に魚がいます。', 'かみさま、いえの なかに さかなが います。', 'God, there are fish in the house.']);
    if (s.flood < 0.3) delete s.said.flood;
    if (s.flowers >= 60 && act === 'plant') sayOnce(s, 'flowers', ['花が多すぎて、家が見つかりません。', 'はなが おおすぎて、いえが みつかりません。', 'There are so many flowers that we cannot find our houses.']);

    // Perverse incentive: islanders who like a law's reward cause its trigger themselves
    if ((s.mischief -= dt) <= 0) {
      s.mischief = 30 + rng() * 20;
      const list = s.laws.filter(l => WANT[l.act] && l.gr !== 'unless' && !(l.ev in s.active) && possible(s, l.ev)), l = list[Math.floor(rng() * list.length)];
      if (l) { s.out.push({ type: 'word', word: l.ev, mischief: true }); effect(s, l.ev, rng); const a = WANT[l.act], b = CAUSE[l.ev]; say(s, [a[0] + b[0], a[1] + b[1], a[2] + b[2]], 'mischief'); }
    }
    stepWish(s, dt, rng);
  }

  // Wishes ask for new words first, and mix in old ones that are weakest or longest unused
  function stepWish(s, dt, rng) {
    if (s.wish && ((s.wish.t -= dt) <= 0 || (s.wish.urgent && !burning(s)))) { s.wish = s.parked; s.parked = null; s.wishWait = 5; }
    const can = canMake(s);
    if (burning(s) && can('消火') && (!s.wish || !s.wish.urgent)) { if (s.wish) s.parked = s.wish; setWish(s, '消火'); s.wish.urgent = true; return; }
    if (s.wish || (s.wishWait -= dt) > 0) return;
    const law = LAW_WISHES.filter(w => s.found[w[3]] && w[0] !== s.lastWish && (!w[4] || grammar(s).includes(w[4])) && !s.laws.some(l => fits(w, l))).sort((a, b) => (s.last[a[0]] || 0) - (s.last[b[0]] || 0));
    if (count(s) > 5 && law.length && rng() < 0.25) {
      const w = law[0];
      s.wish = { jp: w[0], yomi: w[1], en: w[2], words: [], law: l => fits(w, l), t: 120 }; s.lastWish = w[0]; s.last[w[0]] = ++s.tick; s.out.push({ type: 'wish' }); return;
    }
    const pool = ALL.filter(w => can(w) && possible(s, w) && w !== '消火' && w !== s.lastWish);
    const fresh = pool.filter(w => !s.found[w]), old = pool.filter(w => s.found[w]);
    const from = fresh.length && (!old.length || count(s) < 4 || rng() < 0.65) ? fresh : old; if (!from.length) return;
    const age = w => (s.str[w] || 0) * 40 + Math.max(s.last[w] || 0, s.last['?' + w] || 0), low = Math.min(...from.map(age)), ties = from.filter(w => age(w) === low);
    setWish(s, ties[Math.floor(rng() * ties.length)]);
  }
  const fits = (w, l) => l.ev === w[3] && (w[4] ? l.gr === w[4] : l.gr !== 'unless') && (!w[5] || l.act === w[5]);
  function setWish(s, w) {
    const [jp, yomi, en] = WORDS[w].wish;
    s.wish = { jp, yomi, en, words: [w, ...(ALSO[w] || [])], hint: w[0], t: 90 }; s.lastWish = w; s.last['?' + w] = ++s.tick; s.out.push({ type: 'wish' });
  }

  // The island carries on for a few minutes while the player is away, then reports one thing
  function away(s, secs, rng = Math.random) {
    const flowers = s.flowers, seen = {};
    for (let t = 0; t < Math.min(secs, 240); t += 0.25) { step(s, 0.25, rng); for (const o of s.out.splice(0)) if (o.mischief) seen[o.word] = (seen[o.word] || 0) + 1; }
    douse(s); s.wish = s.parked = null; s.wishWait = 5; s.running = null;
    const ev = Object.keys(seen).sort((a, b) => seen[b] - seen[a])[0], act = doing(s);
    if (ev) return [`留守の間に、${ev}が${seen[ev]}回ありました。私たちではありません。`, `るすの あいだに、${WORDS[ev].yomi}が ${seen[ev]}かい ありました。わたしたちでは ありません。`, `While you were out, this happened ${seen[ev]} time${seen[ev] > 1 ? 's' : ''}: ${WORDS[ev].en}. It was not us.`];
    if (s.flood > 0.5) return ['留守の間に、島が沈みました。少しだけです。', 'るすの あいだに、しまが しずみました。すこしだけです。', 'The island sank while you were out. Only a little.'];
    if (s.flowers > flowers + 15) return ['留守の間に、花が増えすぎました。', 'るすの あいだに、はなが ふえすぎました。', 'While you were out, the flowers got out of hand.'];
    if (act === 'sleep') return ['留守の間、ずっと寝ていました。命令どおりです。', 'るすの あいだ、ずっと ねていました。めいれいどおりです。', 'We slept the whole time you were out. As ordered.'];
    if (act === 'dance') return ['留守の間、ずっと踊っていました。足が動きません。', 'るすの あいだ、ずっと おどっていました。あしが うごきません。', 'We danced the whole time you were out. Our legs have stopped working.'];
    if (act === 'sea') return ['留守の間、ずっと海にいました。寒いです。', 'るすの あいだ、ずっと うみに いました。さむいです。', 'We were in the sea the whole time you were out. It is cold.'];
    return ['お帰りなさい、神様。今日は何も燃えていません。', 'おかえりなさい、かみさま。きょうは なにも もえていません。', 'Welcome back, God. Nothing is on fire today.'];
  }

  const api = { ALL, TRIAL, create, save, count, kanji, tray, progress, trialReady, startTrial, fuse, addLaw, lawText, grammar, current, doing, step, away, burning, possible, canMake };
  if (node) module.exports = api; else root.Sim = api;
})(this);
