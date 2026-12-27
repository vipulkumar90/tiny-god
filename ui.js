(function () {
  const $ = id => document.getElementById(id), KEY = 'tiny-god-v2', { CHAPTERS, KANJI, WORDS, EVENTS, GRAMMAR, ACTIONS, CAST } = Lang;
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const btn = (text, cls) => { const b = el('button', text, cls); b.type = 'button'; return b; };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const saved = read(), s = Sim.create(saved);
  let sound = !saved || saved.sound !== false, picked = [], fresh = [], cardTimer, resetArmed = false, open = Math.min(4, s.ch), lawsSeen = !!(saved && saved.lawsSeen), erased = false;
  const persist = () => { if (erased) return; try { localStorage.setItem(KEY, JSON.stringify({ ...Sim.save(s), sound, lawsSeen, at: Date.now() })); } catch { /* private mode: play without saving */ } };

  // ---- Sound: one music track at a time, short effects on top
  const clips = {}, music = {}; let playing = '';
  function sfx(name, vol = .5) { if (!sound) return; const a = clips[name] = clips[name] || new Audio(`audio/${name}.wav`); a.volume = vol; a.currentTime = 0; a.play().catch(() => {}); }
  function tune() {
    const want = !sound || document.hidden ? '' : s.trial ? 'boss' : s.finale > 0 ? 'party' : s.day > .8 || s.day < .22 ? 'night' : 'day';
    if (want === playing) return; if (music[playing]) music[playing].pause(); playing = want; if (!want) return;
    const a = music[want] = music[want] || Object.assign(new Audio(`audio/${want}.ogg`), { loop: true }); a.volume = want === 'boss' ? .35 : .25; a.play().catch(() => { playing = ''; });
  }
  const SOUND = { 放火: 'boom', 発火: 'boom', 噴火: 'boom', 花火: 'boom', 放水: 'water', 噴水: 'water', 消火: 'water', 火花: 'spark', 放電: 'spark', 火車: 'spirit', 花見: 'bird' };
  const FXSOUND = { ignite: 'boom', bolt: 'spark', splash: 'water', ghost: 'spirit', flowers: 'grass', bloom: 'grass', puff: 'yes', ray: 'spirit' }, WX = { rain: 'rain', drizzle: 'rain', typhoon: 'wind', wind: 'wind', snow: 'wind' };
  function wordSound(w) { let n = SOUND[w]; for (const f of WORDS[w].fx) { const [k, v] = f.split(':'); n = n || FXSOUND[k] || (k === 'weather' && WX[v]); } sfx(n || 'accept', .35); }
  function speak(kana) { if (!sound || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(kana); u.lang = 'ja-JP'; u.rate = .9; speechSynthesis.speak(u); }

  // ---- Messages: a reply to the player shows at once, anything else waits its turn and never closes an open translation
  let queue = [], freeAt = 0; const log = [];
  const close = box => { if (!box.dataset.open) return; box.dataset.open = ''; box.querySelectorAll('small').forEach(x => x.remove()); box.querySelector('i').textContent = 'English'; };
  function message(box, m) {
    const boss = m.who >= 20, face = el('span', '', 'face'), body = el('span'), text = el('b', m.jp), tag = el('i', 'English');
    face.style.backgroundPosition = `${-48 * m.who}px 0`; face.style.setProperty('--who', m.who); const name = el('em', boss ? CHAPTERS[m.who - 20].boss[1] : CAST[m.who][1]); name.lang = text.lang = 'ja'; body.append(name, text);
    box.replaceChildren(face, body, tag); box.dataset.open = ''; box.dataset.hint = '';
    const show = () => { [$('wish'), $('say')].forEach(b => b !== box && close(b)); box.dataset.open = 1; const y = el('small', m.yomi); y.lang = 'ja'; body.append(y, el('small', m.en)); tag.textContent = m.hint ? 'Hint' : 'Hide'; };
    box.onclick = () => {
      if (!box.dataset.open) return show();
      if (m.hint && !box.dataset.hint) { box.dataset.hint = 1; body.append(el('small', `It starts with ${m.hint}.`)); tag.textContent = 'Hide'; return; }
      box.dataset.hint = ''; close(box);
    };
    if (m.kind === 'clue') show();
  }
  function show(m) {
    if (m.who === undefined) m.who = m.kind === 'boss' ? 20 + s.trial.ch : m.kind === 'thanks' && lastWisher !== null ? lastWisher : Math.floor(Math.random() * s.pop);
    message($('say'), m); freeAt = performance.now() + 3800; if (m.who < 20) { World.react(m.who, m.kind === 'thanks' ? 27 : m.kind === 'mischief' ? 9 : 21); sfx('voice' + (1 + m.who % 3), .2); }
    log.unshift(m); log.length = Math.min(log.length, 12);
    $('log').replaceChildren(...log.map(x => { const li = el('li', x.jp), e = el('small', x.en); li.lang = 'ja'; e.lang = 'en'; li.append(e); return li; }));
  }
  let lastWisher = null;
  // Rebuild a panel without throwing keyboard users back to the top
  function keep(box, build) {
    const all = () => [...box.querySelectorAll('button, select')], at = all().indexOf(document.activeElement); build();
    if (at >= 0) { const a = all(); (a[at] && !a[at].disabled ? a[at] : a.find(x => !x.disabled))?.focus(); }
  }

  // ---- Kanji tab
  function stats() { $('stats').textContent = `${Sim.count(s)} of 100 words, ${s.pop} islanders`; }
  function slots() {
    document.body.classList.toggle('trial', !!s.trial);
    [0, 1].forEach(i => { const b = $('s' + i); b.textContent = picked[i] || ''; b.className = picked[i] ? 'on' : ''; b.setAttribute('aria-label', `${i ? 'Second' : 'First'} kanji, ${picked[i] || 'empty'}`); });
    const p = s.ch < 5 && Sim.progress(s, s.ch), can = Sim.canMake(s), left = picked[0] && !s.trial ? Sim.ALL.filter(w => w[0] === picked[0] && !s.found[w] && can(w)).length : -1;
    $('next').textContent = s.trial ? 'Answer the red question. Misses only cost time.' : left >= 0 ? (left ? `${left} new ${left === 1 ? 'word starts' : 'words start'} with ${picked[0]}` : `No new words start with ${picked[0]}`)
      : !Sim.count(s) ? 'Tap two kanji to make a word. Order matters.' : p ? `${CHAPTERS[s.ch].en}: ${p.found} of ${p.total} words` : `${Sim.count(s)} of 100 words, ${Object.keys(s.bonus).length} bonus words`;
    const f = $('fight'); f.hidden = !Sim.trialReady(s); if (!f.hidden) f.textContent = `Face ${CHAPTERS[s.ch].boss[3]}`;
  }
  function chapters() {
    $('chapters').hidden = !s.ch;
    $('chapters').replaceChildren(...CHAPTERS.slice(0, Math.min(5, s.ch + 1)).map((c, i) => { const b = btn('一二三四五'[i]); b.lang = 'ja'; b.setAttribute('aria-label', `Chapter ${i + 1}, ${c.en}`); b.setAttribute('aria-pressed', String(i === open)); b.onclick = () => { open = i; keep($('chapters'), chapters); tiles(); }; return b; }));
  }
  function tiles() {
    const t = Sim.tray(s, open), tile = (k, cls) => { const [yomi, en] = KANJI[k], b = btn('', 'tile ' + cls + (fresh.includes(k) ? ' fresh' : '')), g = el('small', en.split(',')[0]); g.lang = 'en'; b.append(el('b', k), el('small', yomi.split('・')[0]), g); b.onclick = () => pick(k); return b; };
    const locked = Array.from({ length: open === s.ch ? 12 - t.own.length : 0 }, () => { const b = btn('', 'tile'); b.disabled = true; b.setAttribute('aria-label', 'Locked kanji'); return b; });
    const older = t.older.map(k => tile(k, 'older')); $('tiles').replaceChildren(...t.own.map(k => tile(k, '')), ...locked, ...(older.length ? [Object.assign(el('p', 'Older kanji that work here'), { lang: 'en' }), ...older] : []));
  }
  function pick(k) {
    picked.push(k); sfx('tap', .4); slots(); if (picked.length < 2) return;
    // Fuse at once so fast taps are never lost; the pair just stays in view for a moment
    const pair = picked, inTrial = !!s.trial, r = Sim.fuse(s, ...pair); picked = [];
    if (r.ok) { if (r.unlocked.length) { fresh = r.unlocked; sfx('kanji', .4); } } else { sfx('no', .35); $('slots').className = 'no'; setTimeout(() => $('slots').className = '', 320); }
    if (!inTrial || !s.trial) refresh(); else slots(); flush(true); persist();
    if (!picked.length) { [0, 1].forEach(i => { $('s' + i).textContent = pair[i]; $('s' + i).className = 'on'; }); setTimeout(() => { if (!picked.length) slots(); }, 450); }
  }
  function refresh() { keep($('tiles'), tiles); chapters(); slots(); book(); keep($('laws'), laws); markLaws(); stats(); }
  $('s0').onclick = $('s1').onclick = () => { if (picked.length === 1) picked = []; slots(); };
  $('fight').onclick = () => { if (Sim.startTrial(s)) { document.querySelector('[data-tab=fuse]').click(); open = s.trial.ch; picked = []; refresh(); flush(true); $('tiles').querySelector('button')?.focus(); } };

  // ---- Words tab
  function book() {
    const can = Sim.canMake(s), out = [], cell = (w, known, strength, onclick) => { const b = btn(known ? w : '？', known ? '' : 'gap'); b.lang = 'ja'; if (known && strength !== null) { const m = el('i'); m.style.setProperty('--n', strength); b.append(m); b.setAttribute('aria-label', `${w}, recalled ${strength} of 3 times`); } if (!known) b.setAttribute('aria-label', 'Undiscovered word'); b.onclick = onclick; return b; };
    const grid = (title, note, cells) => { const h = el('h2', title), n = el('small', '  ' + note), d = el('div'); h.append(n); d.append(...cells); out.push(h, d); };
    CHAPTERS.slice(0, Math.min(5, s.ch + 1)).forEach((c, i) => { const ws = Sim.ALL.filter(w => WORDS[w].ch === i);
      grid(c.en, `${ws.filter(w => s.found[w]).length} of ${ws.length}`, ws.map(w => cell(w, s.found[w], s.str[w] || 0, () => {
        if (s.found[w]) { $('detail').textContent = `${w}（${WORDS[w].yomi}） ${WORDS[w].en}`; speak(WORDS[w].yomi); } else $('detail').textContent = can(w) ? `“${WORDS[w].en}” It uses ${w[0]}.` : 'You do not have the kanji for this one yet.';
      }))); });
    const extra = Object.keys(s.bonus); if (extra.length) grid('Bonus words', `${extra.length} of ${Object.keys(Extra.BONUS).length}`, extra.map(w => cell(w, true, null, () => { const [y, e] = Extra.BONUS[w]; $('detail').textContent = `${w}（${y}） ${e}`; speak(y); })));
    $('book').replaceChildren(...out);
  }

  // ---- Laws tab
  const lawEvents = () => Object.keys(EVENTS).filter(e => s.found[e]);
  const markLaws = () => { $('newlaw').hidden = lawsSeen || !lawEvents().length; };
  function laws() {
    const box = $('laws'), evs = lawEvents();
    if (!evs.length) { box.replaceChildren(el('p', 'You need something to make laws about. Put flowers in the sky first.')); return; }
    const old = [...box.querySelectorAll('select')].map(x => x.value), form = el('form');
    const sel = (opts, name, i) => { const x = el('select'); x.lang = 'ja'; x.setAttribute('aria-label', name); opts.forEach(([v, label]) => { const o = el('option', label); o.value = v; x.append(o); }); if (opts.some(o => o[0] === old[i])) x.value = old[i]; form.append(x); return x; };
    const a = sel(evs.map(e => [e, `${e}（${WORDS[e].yomi}）`]), 'Situation', 0), g = sel(Sim.grammar(s).map(k => [k, '']), 'Grammar', 1), z = sel(Object.entries(ACTIONS).map(([k, v]) => [k, v[0] + '。']), 'Order', 2);
    const label = () => [...g.options].forEach(o => { o.textContent = Sim.lawText({ ev: a.value, gr: o.value, act: 'dance' })[3]; }); a.onchange = label; label();
    const go = el('button', s.laws.length >= 3 ? 'Three laws is the limit' : 'Make it law'); go.disabled = s.laws.length >= 3; form.append(go);
    form.onsubmit = e => { e.preventDefault(); if (Sim.addLaw(s, a.value, g.value, z.value)) { sfx('accept', .4); keep(box, laws); persist(); } };
    const ul = el('ul');
    s.laws.forEach((l, i) => {
      const t = Sim.lawText(l), li = el('li'), d = el('div'), text = btn(t[0], 'law'), off = btn('Repeal'), y = el('small', t[1]), e = el('small', t[2]); text.lang = y.lang = 'ja'; y.hidden = e.hidden = true; text.setAttribute('aria-expanded', 'false');
      text.onclick = () => { y.hidden = e.hidden = !e.hidden; text.setAttribute('aria-expanded', String(!e.hidden)); }; off.onclick = () => { s.laws.splice(i, 1); keep(box, laws); persist(); }; d.append(text, y, e); li.append(d, off); ul.append(li);
    });
    box.replaceChildren(form, ul);
  }

  // ---- What the simulation wants shown
  function card(jp, yomi, en, isNew) { const k = $('card'); k.hidden = true; k.children[0].textContent = jp; k.children[1].textContent = yomi; k.children[2].textContent = en; k.className = isNew ? 'new' : ''; void k.offsetWidth; k.hidden = false; clearTimeout(cardTimer); cardTimer = setTimeout(() => k.hidden = true, 3400); }
  function flush(mine) {
    let first = mine;
    for (const o of s.out.splice(0)) {
      if (o.type === 'say') { if (first || o.kind === 'boss' || o.kind === 'news') { queue = queue.filter(q => q.kind === 'thanks'); show(o); first = false; } else { queue.push(o); if (queue.length > 5) queue.shift(); } }
      if (o.type === 'word') { const w = WORDS[o.word]; World.onWord(o.word, s); wordSound(o.word); if (!o.mischief) speak(w.yomi); card(o.word, w.yomi, w.en, o.isNew); }
      if (o.type === 'bonus') { const [y, e] = Extra.BONUS[o.word]; sfx('yes', .3); speak(y); card(o.word, y, 'Bonus: ' + e, o.isNew); }
      if (o.type === 'granted') { sfx('thanks', .4); stats(); if (s.pop > pop) World.arrive(); pop = s.pop; $('wish').hidden = false; $('wish').className = 'msg done'; $('wish').querySelector('i').textContent = 'Granted'; doneUntil = performance.now() + 2000; persist(); }
      if (o.type === 'trial') {
        World.trial(o.state, s); const w = o.word && WORDS[o.word];
        if (o.state === 'start') sfx('alert', .4);
        if (o.state === 'hit') { sfx('hit', .5); speak(w.yomi); card(o.word, w.yomi, w.en); }
        if (o.state === 'miss') { sfx('boom', .4); card(o.word, w.yomi, w.en); }
        if (o.state === 'won' || o.state === 'lost') { sfx(o.state === 'won' ? 'win' : 'lose', .4); open = Math.min(4, s.ch); pop = s.pop; if (o.state === 'won' && s.ch < 3) lawsSeen = false; /* new grammar arrived */ refresh(); persist(); }
      }
    }
  }
  let shownWish = null, doneUntil = 0, pop = s.pop;
  function wish(now) {
    const box = $('wish'), t = s.trial;
    if (t) {
      const w = t.queue[0], key = 'boss' + w + t.hearts + t.hit;
      if (shownWish !== key) { shownWish = key; const m = WORDS[w].wish; box.hidden = false; message(box, { jp: m[0], yomi: m[1], en: m[2], who: 20 + t.ch, hint: t.missed[w] && w[0] }); box.className = 'msg boss'; box.querySelector('em').textContent = `${CHAPTERS[t.ch].boss[1]}  ${'●'.repeat(t.total - t.hit)}${'○'.repeat(t.hit)}  ${'♥'.repeat(t.hearts)}`; box.append(el('span', '', 'bar')); }
      box.querySelector('.bar').style.transform = `scaleX(${Math.max(0, t.t / Sim.TRIAL.secs)})`; return;
    }
    if (now < doneUntil || s.wish === shownWish) return;
    shownWish = s.wish; box.className = 'msg'; box.hidden = !s.wish; if (!s.wish) return;
    if (s.wish.who === undefined) s.wish.who = Math.floor(Math.random() * s.pop); lastWisher = s.wish.who;
    message(box, { ...s.wish, en: s.wish.law ? `${s.wish.en} ${s.laws.length < 3 ? '(Make a law for this.)' : '(Repeal a law, then make one for this.)'}` : s.wish.en });
  }

  // The law in force: のたびに counts, の間は drains, the others just stay
  let shownLaw = '';
  function decree() {
    const l = s.finale > 0 || s.trial ? null : Sim.current(s), box = $('decree'), key = l ? l.ev + l.gr + l.act + l.n : '';
    if (key !== shownLaw) { shownLaw = key; box.hidden = !l; if (l) box.firstChild.textContent = Sim.lawText(l)[0] + (l.gr === 'every' || l.gr === 'after' ? ` ${l.n}回目` : ''); }
    if (l) { const total = EVENTS[l.ev].secs || 14, left = l.ev === '停電' ? s.outage || total : s.active[l.ev]; box.lastChild.style.transform = `scaleX(${l.gr === 'during' ? Math.max(0, Math.min(1, left / total)) : 0})`; }
  }

  document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
    document.querySelectorAll('nav button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); document.querySelectorAll('.tab').forEach(t => t.hidden = t.id !== b.dataset.tab);
    if (b.dataset.tab === 'laws' && lawEvents().length) { lawsSeen = true; persist(); } markLaws();
  });
  const soundLabel = () => { $('sound').textContent = sound ? 'Sound on' : 'Sound off'; };
  $('sound').onclick = () => { sound = !sound; if (!sound && window.speechSynthesis) speechSynthesis.cancel(); soundLabel(); tune(); persist(); };
  $('reset').onclick = () => { if (!resetArmed) { resetArmed = true; $('reset').textContent = 'Tap again to erase this island'; return; } erased = true; try { localStorage.removeItem(KEY); } catch { /* nothing was saved */ } location.reload(); };
  addEventListener('pagehide', persist); document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); tune(); });
  addEventListener('pointerdown', tune); addEventListener('keydown', tune);
  let grab = null; const cv = $('world');
  cv.onpointerdown = e => { grab = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (grab) { World.drag(e.clientX - grab[0], e.clientY - grab[1]); grab = [e.clientX, e.clientY]; } }; cv.onpointerup = cv.onpointercancel = () => { grab = null; };
  new ResizeObserver(World.resize).observe($('stage'));

  const gone = saved && saved.at ? (Date.now() - saved.at) / 1000 : 0, old = Sim.count(s) > 0;
  const hello = old && gone > 120 ? Sim.away(s, gone) : old ? ['お帰りなさい、神様。', 'おかえりなさい、かみさま。', 'Welcome back, God.'] : ['神様、この島には何もありません。言葉をください。', 'かみさま、このしまには なにも ありません。ことばを ください。', 'God, there is nothing on this island. Please give us words.'];
  pop = s.pop; soundLabel(); refresh();
  World.ready.then(() => {
    World.resize(); const f = World.focusOf(Math.min(4, s.ch)); World.look(f.x, f.y, 1); show({ jp: hello[0], yomi: hello[1], en: hello[2], who: 0 });
    let last = performance.now(), tick = 0;
    (function frame(now) {
      requestAnimationFrame(frame); // first, so one bad frame can never freeze the island
      const dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now; Sim.step(s, dt); if (s.out.length) flush();
      if (queue.length && now > freeAt && !$('say').dataset.open && !s.trial) show(queue.shift()); wish(now); decree(); World.draw(s, dt); if ((tick += dt) > 1) { tick = 0; tune(); }
    })(last);
  }).catch(e => { $('say').textContent = `Could not load ${e.message}. Keep the art folder next to index.html.`; });
  window.game = s;
})();
