// Runs the games. Cards live in cards.js, rules in games.js, colors in styles.css.
(() => {
  const app = document.getElementById('app');
  const LEVELS = ['Easy', 'Medium', 'Hard'];
  const SAVE_KEY = 'social-ish-2';
  const TWO_HOURS = 2 * 60 * 60 * 1000;

  const fresh = () => ({
    screen: 'home', players: 6, know: 'close', drinks: false,
    game: 'point', length: 5, level: 'Easy',
    deck: [], at: 0, phase: 'prompt', round: 1, count: 0, score: [0, 0], used: [], message: ''
  });
  const byId = {};
  for (const game of ORDER) for (const level of LEVELS) for (const c of CARDS[game][level]) byId[game + ':' + c.id] = c;
  let s = load();
  let timer = null, origin = null, wakeLock = null;

  // ---------- Saving: only settings and the place in the game, never anyone's answers ----------
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (saved && Date.now() - saved.time < TWO_HOURS) {
        const state = { ...fresh(), ...saved.state };
        const cardsStillExist = state.deck.every((id) => find(state.game, id));
        if (!GAMES[state.game] || !cardsStillExist) return fresh();
        if (state.phase === 'count') state.phase = state.round > 1 ? 'twist' : 'prompt';
        if (state.screen === 'catalog') state.screen = 'home';
        return state;
      }
    } catch (e) { /* private mode or damaged save: start over */ }
    return fresh();
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ time: Date.now(), state: s })); } catch (e) { /* fine without it */ }
  }

  // ---------- Cards ----------
  function find(game, id) { return byId[game + ':' + id]; }
  // Each card always gets the same follow-up, and neighbors get different ones.
  function followUp(game, id) { const list = GAMES[game].followUps; return list[(parseInt(id.replace(/\D/g, ''), 10) || 0) % list.length]; }
  const plain = (text) => String(text).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const useId = (game, id) => game + ':' + id;
  // Some levels only make sense for groups who know each other very well.
  function allowed(game, level) {
    if (s.know !== 'close' && (GAMES[game].closeOnly || []).includes(level)) return [];
    return CARDS[game][level].map((c) => c.id);
  }
  const unused = (game, level) => allowed(game, level).filter((id) => !s.used.includes(useId(game, id)));
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const inTeams = () => s.game === 'point' && s.players >= 6;
  const wanted = () => (inTeams() ? s.length * 2 : s.length);
  const even = (list) => (inTeams() && list.length % 2 ? list.slice(0, -1) : list);

  // ---------- Moves ----------
  function set(change) { Object.assign(s, change); save(); render(); }
  function stop() { clearInterval(timer); timer = null; try { speechSynthesis.cancel(); } catch (e) { /* no voice */ } }
  function say(text) {
    try { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 1.1; speechSynthesis.speak(u); } catch (e) { /* the holder counts aloud */ }
  }
  async function stayAwake(on) {
    try {
      if (on && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
      if (!on && wakeLock) await wakeLock.release();
    } catch (e) { /* not supported */ }
  }

  function openGame(id, button) {
    if (button) {
      const r = button.getBoundingClientRect();
      origin = [r.left + r.width / 2, r.top + r.height / 2];
    }
    history.pushState({ inside: true }, '');
    set({ screen: 'rules', game: id, level: 'Easy', message: '' });
  }
  function goHome() { stop(); stayAwake(false); set({ screen: 'home', message: '' }); }

  function start() {
    const enough = inTeams() ? 2 : 1;
    if (unused(s.game, s.level).length < enough) {
      const again = allowed(s.game, s.level).map((id) => useId(s.game, id));
      s.used = s.used.filter((u) => !again.includes(u));
    }
    const deck = even(shuffle(unused(s.game, s.level)).slice(0, wanted()));
    stayAwake(true);
    set({ screen: 'play', deck, at: 0, phase: inTeams() ? 'handoff' : 'prompt', round: 1, score: [0, 0], message: '' });
    markUsed();
  }
  function markUsed() {
    const u = useId(s.game, s.deck[s.at]);
    if (!s.used.includes(u)) { s.used.push(u); save(); }
  }
  function countdown(from) {
    stop();
    set({ phase: 'count', count: from, message: '' });
    say(String(from));
    timer = setInterval(() => {
      if (s.count > 1) { set({ count: s.count - 1 }); say(String(s.count)); }
      else { clearInterval(timer); timer = null; set({ phase: 'go' }); say(GAMES[s.game].go); }
    }, 1000);
  }
  function next() {
    stop();
    if (s.at + 1 >= s.deck.length) { stayAwake(false); return set({ screen: 'done', message: '' }); }
    set({ at: s.at + 1, round: 1, phase: inTeams() ? 'handoff' : 'prompt', message: '' });
    markUsed();
  }
  function changeLevel(by) {
    const level = LEVELS[LEVELS.indexOf(s.level) + by];
    const played = s.deck.slice(0, s.at + 1);
    const more = shuffle(unused(s.game, level)).slice(0, s.deck.length - played.length);
    if (!more.length) return set({ message: s.deck.length === played.length ? 'This is the last card.' : 'No new ' + level.toLowerCase() + ' cards left.' });
    set({ level, deck: even(played.concat(more)), message: 'Next cards are ' + level.toLowerCase() + '.' });
  }
  function replace() {
    stop();
    const spare = shuffle(unused(s.game, s.level).filter((id) => !s.deck.includes(id)))[0];
    if (!spare) return set({ phase: s.phase === 'count' || s.phase === 'go' ? 'prompt' : s.phase, message: 'No spare cards left at this level.' });
    const deck = s.deck.slice(); deck[s.at] = spare;
    set({ deck, round: 1, phase: 'prompt', message: 'New card.' });
    markUsed();
  }

  const moves = {
    home: () => goHome(),
    catalog: () => set({ screen: 'catalog' }),
    game: (v, b) => openGame(v, b),
    random: (v, b) => openGame(ORDER[Math.floor(Math.random() * ORDER.length)], b),
    fewer: () => set({ players: Math.max(3, s.players - 1) }),
    more: () => set({ players: Math.min(12, s.players + 1) }),
    know: (v) => set({ know: v }),
    drinks: (v) => set({ drinks: v === 'on' }),
    length: (v) => set({ length: +v }),
    level: (v) => set({ level: v }),
    start, next, replace,
    show: () => set({ phase: 'prompt', message: '' }),
    count: (v) => countdown(+v),
    again: () => { s.round = 2; countdown(3); },
    twist: () => set({ phase: 'twist' }),
    talk: () => set({ phase: 'after', message: '' }),
    match: () => { const team = s.at % 2 ? 0 : 1; const score = s.score.slice(); score[team] += 1; set({ score, phase: 'after', message: 'Point for Team ' + 'AB'[team] + '.' }); },
    deeper: () => changeLevel(1),
    easier: () => changeLevel(-1),
    pass: () => set({ message: 'Passed. No reason needed.' }),
    finish: () => { stop(); stayAwake(false); set({ screen: 'done', message: '' }); },
    end: () => { stop(); stayAwake(false); s = fresh(); set({}); }
  };

  // ---------- Drawing ----------
  const shape = ([x, y, w, h, r, turn, line]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${turn ? ` transform="rotate(${turn})"` : ''} ${line ? `fill="none" stroke="currentColor" stroke-width="${line}"` : 'fill="currentColor"'}/>`;
  const art = (g) => `<svg class="art" viewBox="0 0 100 100" aria-hidden="true">${g.art.map(shape).join('')}</svg>`;
  const logo = '<svg class="logo" viewBox="23 -867 5782 897" role="img" aria-label="social-ish"><path fill="currentColor" d="M739 -191Q739 -122 696 -76Q654 -29 576 -6Q499 17 393 17Q284 17 202 -9Q120 -35 73 -82Q26 -130 23 -193H256Q262 -173 281 -158Q300 -144 331 -137Q362 -130 405 -130Q459 -130 488 -140Q516 -149 516 -168Q516 -185 494 -193Q471 -201 418 -205L321 -212Q216 -219 154 -242Q92 -265 65 -303Q38 -341 38 -393Q38 -459 80 -503Q122 -547 198 -568Q273 -590 373 -590Q472 -590 549 -565Q626 -540 672 -495Q719 -450 727 -390H494Q489 -408 473 -422Q457 -435 430 -443Q403 -451 363 -451Q312 -451 287 -442Q262 -432 262 -414Q262 -398 278 -390Q293 -382 336 -379L466 -370Q569 -364 629 -342Q689 -319 714 -282Q739 -244 739 -191ZM1137 17Q1026 17 942 -21Q858 -59 811 -128Q764 -196 764 -286Q764 -378 811 -446Q858 -515 942 -552Q1026 -590 1138 -590Q1249 -590 1333 -552Q1417 -515 1464 -446Q1510 -378 1510 -286Q1510 -196 1464 -128Q1417 -59 1333 -21Q1249 17 1137 17ZM1138 -151Q1183 -151 1214 -167Q1246 -183 1262 -214Q1279 -244 1279 -286Q1279 -329 1262 -360Q1246 -390 1214 -406Q1183 -422 1138 -422Q1093 -422 1061 -406Q1029 -390 1012 -360Q996 -329 996 -287Q996 -244 1012 -214Q1029 -183 1061 -167Q1093 -151 1138 -151ZM2260 -247Q2252 -168 2203 -108Q2154 -49 2076 -16Q1997 17 1899 17Q1792 17 1710 -21Q1627 -59 1581 -128Q1535 -197 1535 -286Q1535 -377 1581 -445Q1627 -513 1710 -552Q1792 -590 1899 -590Q1997 -590 2076 -557Q2154 -524 2203 -465Q2252 -406 2260 -326H2033Q2023 -373 1987 -398Q1951 -422 1899 -422Q1859 -422 1829 -406Q1799 -391 1783 -360Q1767 -330 1767 -286Q1767 -242 1783 -212Q1799 -182 1829 -166Q1859 -151 1899 -151Q1951 -151 1987 -178Q2023 -204 2033 -247ZM2304 -584 2419 -560 2533 -584V0H2304ZM3119 0 3092 -204 3120 -286 3092 -367 3119 -573H3357L3319 -287L3357 0ZM3170 -286Q3158 -195 3118 -126Q3077 -58 3014 -20Q2950 17 2868 17Q2785 17 2721 -21Q2657 -59 2622 -128Q2586 -196 2586 -286Q2586 -378 2622 -446Q2657 -515 2721 -552Q2785 -590 2868 -590Q2950 -590 3014 -553Q3077 -516 3118 -448Q3159 -379 3170 -286ZM2817 -286Q2817 -248 2832 -219Q2848 -190 2876 -173Q2904 -156 2940 -156Q2977 -156 3011 -173Q3045 -190 3071 -219Q3097 -248 3109 -286Q3097 -324 3071 -354Q3045 -383 3011 -400Q2977 -417 2940 -417Q2904 -417 2876 -400Q2848 -383 2832 -354Q2817 -324 2817 -286ZM3417 -770H3646V0H3417ZM3722 -439H3994V-259H3722ZM4068 -584 4183 -560 4297 -584V0H4068ZM5059 -191Q5059 -122 5016 -76Q4974 -29 4896 -6Q4819 17 4713 17Q4604 17 4522 -9Q4440 -35 4393 -82Q4346 -130 4343 -193H4576Q4582 -173 4601 -158Q4620 -144 4651 -137Q4682 -130 4725 -130Q4779 -130 4808 -140Q4836 -149 4836 -168Q4836 -185 4814 -193Q4791 -201 4738 -205L4641 -212Q4536 -219 4474 -242Q4412 -265 4385 -303Q4358 -341 4358 -393Q4358 -459 4400 -503Q4442 -547 4518 -568Q4593 -590 4693 -590Q4792 -590 4869 -565Q4946 -540 4992 -495Q5039 -450 5047 -390H4814Q4809 -408 4793 -422Q4777 -435 4750 -443Q4723 -451 4683 -451Q4632 -451 4607 -442Q4582 -432 4582 -414Q4582 -398 4598 -390Q4613 -382 4656 -379L4786 -370Q4889 -364 4949 -342Q5009 -319 5034 -282Q5059 -244 5059 -191ZM5109 -770H5338V0H5109ZM5543 -590Q5626 -590 5684 -557Q5743 -524 5774 -464Q5805 -403 5805 -322V0H5576V-289Q5576 -345 5546 -375Q5517 -405 5462 -405Q5424 -405 5396 -389Q5368 -373 5353 -344Q5338 -315 5338 -274L5269 -310Q5282 -403 5322 -465Q5361 -527 5418 -558Q5475 -590 5543 -590Z"/><circle cx="2444" cy="-726" r="137" fill="#FF8370"/><circle cx="4157" cy="-726" r="137" fill="#86ABFF"/></svg>';
  const color = (id) => `style="--c:var(--${id})"`;
  const option = (move, value, label, on, off) => `<button class="option" data-move="${move}" data-value="${value}" aria-pressed="${on}"${off ? ' disabled' : ''}>${label}</button>`;
  const big = (move, label, line, value = '') => `<button class="big${line ? ' line' : ''}" data-move="${move}" data-value="${value}">${label}</button>`;

  function home() {
    return `<div class="screen home"><div class="inner">
      <div class="bar"><button class="solid" data-move="catalog"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3.5" cy="3.5" r="3"/><circle cx="12.5" cy="3.5" r="3"/><circle cx="3.5" cy="12.5" r="3"/><circle cx="12.5" cy="12.5" r="3"/></svg>Catalog</button>
      <button class="link" data-move="catalog" aria-label="${s.players} people, drinks ${s.drinks ? 'on' : 'off'}. Change">${s.players} people, drinks ${s.drinks ? 'on' : 'off'}</button></div>
      <h1 tabindex="-1">Get a little personal.</h1>
      <p class="intro">Games for strangers, friends, and everyone in between.</p>
      <h2 class="pick">Pick a game</h2>
      <div class="grid">${ORDER.map((id) => `<button class="tile" data-move="game" data-value="${id}" ${color(id)}><svg class="grain" aria-hidden="true"><rect width="100%" height="100%" filter="url(#grain)"/></svg>${art(GAMES[id])}<span>${GAMES[id].name}</span></button>`).join('')}
      <button class="tile random" data-move="random"><span>Pick one for us</span></button></div>
      ${logo}
    </div></div>`;
  }
  function catalog() {
    return `<div class="screen catalog"><div class="inner">
      <div class="bar"><h2 tabindex="-1">Catalog</h2><button class="solid" data-move="home">Done</button></div>
      <h3>Games</h3><div class="rows">${ORDER.map((id) => `<button class="row" data-move="game" data-value="${id}" ${color(id)}>${art(GAMES[id])}<span><b>${GAMES[id].name}</b><small>${GAMES[id].tag}</small></span></button>`).join('')}</div>
      <h3>Where</h3><div class="options"><button class="option" aria-pressed="true">In person</button><button class="option later" disabled>Online, later</button></div>
      <div class="players"><h3>Players</h3><div class="stepper"><button class="round" data-move="fewer" aria-label="Fewer players">−</button><output aria-live="polite">${s.players}</output><button class="round" data-move="more" aria-label="More players">+</button></div></div>
      <h3>How well do you know each other?</h3><div class="options">${option('know', 'new', 'Just met', s.know === 'new')}${option('know', 'mixed', 'A mix', s.know === 'mixed')}${option('know', 'close', 'Very well', s.know === 'close')}</div>
      <h3>Drinks</h3><div class="options">${option('drinks', 'off', 'Off', !s.drinks)}${option('drinks', 'on', 'On', s.drinks)}</div>
      <p class="note">${s.drinks ? 'Everyone sips together after each card. Water counts.' : 'Every game works without drinks.'}</p>
      ${logo}
    </div></div>`;
  }
  function rules() {
    const g = GAMES[s.game], teams = inTeams();
    const steps = teams ? g.teamRules : g.rules;
    const have = even(allowed(s.game, s.level)).length, left = unused(s.game, s.level).length;
    const locked = LEVELS.some((l) => !allowed(s.game, l).length);
    const notes = [];
    if (have < wanted()) notes.push(`This level has ${teams ? have / 2 + ' cards per team' : have + ' cards'} so far.`);
    if (locked) notes.push('Hard is for groups who know each other very well.');
    return `<div class="screen rules${origin ? ' flood' : ''}" style="--c:var(--${s.game})${origin ? `;--ox:${origin[0]}px;--oy:${origin[1]}px` : ''}"><div class="inner">
      <div class="top"><button class="solid" data-move="home">All games</button>${art(g)}</div>
      <div><h2 tabindex="-1">${g.name}</h2><p class="learn">${g.learn} About ${g.minutes} minutes.</p></div>
      <ol>${steps.map((t, n) => `<li><b>${n + 1}</b><span>${t}</span></li>`).join('')}</ol>
      <div><h3>${teams ? 'Cards per team' : 'Cards'}</h3><div class="options">${[3, 5, 10].map((n) => option('length', n, n, s.length === n)).join('')}</div></div>
      <div><h3>How deep</h3><div class="options">${LEVELS.map((l) => option('level', l, l, s.level === l, !allowed(s.game, l).length)).join('')}</div>${notes.length ? `<p class="note">${notes.join(' ')}</p>` : ''}</div>
    </div><div class="start"><button class="big ink" data-move="start">${left < (teams ? 2 : 1) ? 'Reshuffle and start' : 'Start'}</button></div></div>`;
  }
  function play() {
    const g = GAMES[s.game], c = find(s.game, s.deck[s.at]), teams = inTeams();
    const [reads, plays] = s.at % 2 ? ['B', 'A'] : ['A', 'B'], last = s.at + 1 >= s.deck.length;
    const progress = teams ? `Card ${Math.floor(s.at / 2) + 1} of ${s.deck.length / 2} for Team ${plays}` : `Card ${s.at + 1} of ${s.deck.length}`;
    let text = plain(c.prompt), hint = '', extra = '', actions = '';
    const choices = () => `<div><div class="choice"><b>A</b><span>${plain(c.a)}</span></div><div class="choice"><b>B</b><span>${plain(c.b)}</span></div></div>`;
    if (s.phase === 'handoff') {
      text = `Hand the phone to Team ${reads}`; hint = `Someone new reads this time. Keep the screen away from Team ${plays}.`; actions = big('show', 'Show the card');
    } else if (s.phase === 'prompt') {
      if (s.game === 'point') { hint = teams ? `Read it aloud. Team ${plays} closes their eyes.` : 'Read it aloud. Point at anyone but yourself.'; actions = big('count', 'Count down from 5', false, 5); }
      else if (s.game === 'deeper') { hint = 'Ask everyone. Take ten quiet seconds, then each person answers or passes. You go last.'; actions = big('talk', 'Everyone’s had a turn'); }
      else { hint = s.game === 'take' ? 'Thumbs up if you agree. Thumbs down if you don’t.' : s.game === 'spectrum' ? 'Show your number on your fingers.' : ''; actions = big('count', 'Count to vote', false, 3); }
      if (s.game === 'dilemma') extra = choices();
      if (s.game === 'spectrum') extra = `<div><div class="scale" aria-hidden="true">${Array.from({ length: 10 }, (_, n) => `<i style="height:${14 + n * 9.5}%"></i>`).join('')}</div><div class="ends"><span>1. ${plain(c.low)}</span><span>10. ${plain(c.high)}</span></div></div>`;
    } else if (s.phase === 'go') {
      actions = teams ? big('match', 'They all matched') + big('talk', 'No match', true) : s.game === 'dilemma' && s.round === 1 ? big('twist', 'Show the twist') : big('talk', 'Talk about it');
    } else if (s.phase === 'twist') {
      text = plain(c.twist); hint = 'Same two choices. Vote again.'; extra = choices(); actions = big('again', 'Count to vote');
    } else if (s.phase === 'after') {
      text = followUp(s.game, c.id); hint = { point: 'One person shares why they pointed. The person chosen gets the last word.', deeper: 'Ask before you follow up.' }[s.game] || 'Hear from two people who answered differently.';
      if (s.drinks) extra = '<p class="sip">Everyone take a sip together. Any drink counts.</p>';
      actions = big('next', last ? 'Finish' : s.game === 'deeper' ? 'Pass the phone left' : 'Next card');
      const up = LEVELS[LEVELS.indexOf(s.level) + 1];
      if (s.at === (teams ? 3 : 1) && !last && up && unused(s.game, up).length) actions += big('deeper', 'Go deeper', true);
    }
    const counting = s.phase === 'count' || s.phase === 'go';
    const middle = counting
      ? `<div class="count${s.phase === 'go' ? ' word' : ''}" role="status">${s.phase === 'go' ? g.go : s.count}</div>`
      : `<p class="prompt${text.length > 95 ? ' long' : ''}" tabindex="-1">${text}</p>${extra}${hint ? `<p class="hint">${hint}</p>` : ''}`;
    return `<div class="screen dark play" ${color(s.game)}><div class="inner">
      <div class="bar"><span>${progress}</span><button class="link" data-move="finish">End game</button></div>
      <div class="middle">${middle}</div>
      <div class="actions">${actions}<div class="minor"><button data-move="pass">Pass</button>${s.level !== 'Easy' ? '<button data-move="easier">Make it easier</button>' : ''}${s.phase !== 'handoff' ? '<button data-move="replace">Replace card</button>' : '<span></span>'}</div>
      <p class="message" role="status">${s.message}</p></div>
    </div></div>`;
  }
  function done() {
    return `<div class="screen play done" ${color(s.game)}><div class="inner">
      <div class="middle"><h2 class="prompt" tabindex="-1">What’s one thing you want to ask someone about again?</h2>${inTeams() ? `<p class="hint"><b>Team A ${s.score[0]}, Team B ${s.score[1]}</b></p>` : ''}</div>
      <div class="actions">${big('start', 'Play again')}${big('home', 'Switch game', true)}<button class="link" data-move="end">End session</button></div>
      ${logo}
    </div></div>`;
  }

  let shown = '';
  function render() {
    app.innerHTML = { home, catalog, rules, play, done }[s.screen]();
    const view = s.screen + (s.screen === 'play' ? s.at + s.phase : '');
    if (view !== shown) {
      if (shown) { window.scrollTo(0, 0); const target = app.querySelector('[tabindex="-1"]'); if (target) target.focus({ preventScroll: true }); }
      shown = view;
    }
    origin = null;
    const top = s.screen === 'play' ? '--ink' : s.screen === 'rules' || s.screen === 'done' ? '--' + s.game : '--pale';
    const value = getComputedStyle(document.documentElement).getPropertyValue(top).trim();
    document.querySelector('meta[name="theme-color"]').content = value;
    document.body.style.background = value;
  }

  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-move]');
    if (!b || b.disabled) return;
    const { move, value } = b.dataset, screen = s.screen;
    moves[move](value, b);
    if (s.screen === screen && screen !== 'play') { // keep keyboard focus on the option just chosen
      const same = app.querySelector(`[data-move="${move}"]${value ? `[data-value="${value}"]` : ''}`);
      if (same) same.focus({ preventScroll: true });
    }
  });
  window.addEventListener('popstate', () => { if (s.screen !== 'home') goHome(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && s.screen === 'play') stayAwake(true); });
  render();
})();
