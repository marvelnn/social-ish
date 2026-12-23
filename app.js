// Runs the games. The words on the cards live in cards.js, the colors in styles.css.
(() => {
  const app = document.getElementById('app');
  const LEVELS = ['Easy', 'Medium', 'Hard'];
  const SAVE_KEY = 'social-ish';
  const TWO_HOURS = 2 * 60 * 60 * 1000;

  const fresh = () => ({
    screen: 'home', players: 6, know: 'close', drinks: false,
    game: 'point', length: 5, level: 'Easy',
    deck: [], at: 0, phase: 'prompt', round: 1, count: 0, score: [0, 0], used: [], message: ''
  });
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
  function find(game, id) {
    const [level, n] = id.split('-');
    return GAMES[game] && GAMES[game].cards[level] && GAMES[game].cards[level][+n];
  }
  const useId = (game, id) => game + ':' + id;
  // Groups with strangers in them only get cards that need no shared history.
  function allowed(game, level) {
    return GAMES[game].cards[level].map((c, n) => ({ c, id: level + '-' + n }))
      .filter(({ c }) => s.know === 'close' || !c.needsHistory).map(({ id }) => id);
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
  const logo = '<svg class="logo" viewBox="-20 -900 4904 960" role="img" aria-label="social-ish"><path d="M298 15Q198 15 138 -16Q79 -48 52 -96Q24 -144 20 -192H174Q179 -166 196 -144Q212 -123 240 -111Q267 -99 306 -99Q354 -99 375 -116Q396 -132 396 -158Q396 -182 376 -198Q357 -215 313 -229L241 -253Q189 -271 145 -292Q101 -314 74 -348Q48 -382 48 -436Q48 -516 109 -566Q170 -615 282 -615Q363 -615 414 -590Q466 -565 492 -524Q518 -482 522 -432H374Q369 -468 344 -488Q319 -507 276 -507Q237 -507 218 -492Q198 -477 198 -451Q198 -425 219 -408Q240 -391 283 -377L355 -354Q407 -338 450 -316Q494 -295 520 -260Q546 -226 546 -171Q546 -87 482 -36Q419 15 298 15ZM878 15Q729 15 656 -70Q582 -156 582 -300Q582 -444 656 -530Q729 -615 878 -615Q1027 -615 1100 -530Q1174 -444 1174 -300Q1174 -156 1100 -70Q1027 15 878 15ZM878 -93Q944 -93 975 -145Q1006 -197 1006 -301Q1006 -404 975 -456Q944 -507 878 -507Q812 -507 781 -456Q750 -404 750 -301Q750 -197 781 -145Q812 -93 878 -93ZM1505 15Q1366 15 1293 -70Q1220 -155 1220 -300Q1220 -453 1298 -534Q1375 -615 1507 -615Q1626 -615 1694 -552Q1762 -489 1775 -380H1615Q1608 -439 1580 -470Q1552 -501 1508 -501Q1450 -501 1419 -449Q1388 -397 1388 -300Q1388 -203 1418 -151Q1449 -99 1507 -99Q1552 -99 1580 -130Q1608 -162 1615 -220H1775Q1761 -113 1692 -49Q1624 15 1505 15ZM1858 0V-600H2020V0ZM2350 12Q2266 12 2212 -28Q2158 -69 2132 -140Q2106 -211 2106 -301Q2106 -394 2132 -464Q2159 -534 2213 -573Q2267 -612 2349 -612Q2412 -612 2452 -588Q2493 -563 2514 -522H2538V-600H2688V0H2538V-78H2514Q2493 -40 2453 -14Q2413 12 2350 12ZM2392 -102Q2453 -102 2490 -156Q2526 -209 2526 -300Q2526 -392 2490 -445Q2453 -498 2392 -498Q2337 -498 2306 -448Q2274 -399 2274 -300Q2274 -201 2306 -152Q2337 -102 2392 -102ZM2863 0Q2835 -32 2824 -72Q2812 -113 2812 -179V-800H2974V-196Q2974 -120 2991 -78Q3008 -35 3036 -6V0ZM3080 -244V-376H3344V-244ZM3444 0V-600H3606V0ZM3956 15Q3856 15 3796 -16Q3737 -48 3710 -96Q3682 -144 3678 -192H3832Q3837 -166 3854 -144Q3870 -123 3898 -111Q3925 -99 3964 -99Q4012 -99 4033 -116Q4054 -132 4054 -158Q4054 -182 4034 -198Q4015 -215 3971 -229L3899 -253Q3847 -271 3803 -292Q3759 -314 3732 -348Q3706 -382 3706 -436Q3706 -516 3767 -566Q3828 -615 3940 -615Q4021 -615 4072 -590Q4124 -565 4150 -524Q4176 -482 4180 -432H4032Q4027 -468 4002 -488Q3977 -507 3934 -507Q3895 -507 3876 -492Q3856 -477 3856 -451Q3856 -425 3877 -408Q3898 -391 3941 -377L4013 -354Q4065 -338 4108 -316Q4152 -295 4178 -260Q4204 -226 4204 -171Q4204 -87 4140 -36Q4077 15 3956 15ZM4280 0V-800H4442V-528H4466Q4486 -566 4522 -590Q4557 -615 4620 -615Q4720 -615 4770 -552Q4820 -489 4820 -381V0H4658V-354Q4658 -416 4636 -450Q4614 -483 4564 -483Q4506 -483 4474 -438Q4442 -392 4442 -324V0Z" fill="currentColor"></path><circle cx="1973" cy="-765" r="122" fill="#FF8370"></circle><circle cx="3491" cy="-765" r="122" fill="#86ABFF"></circle></svg>';
  const color = (id) => `style="--c:var(--${id})"`;
  const option = (move, value, label, on, off) => `<button class="option" data-move="${move}" data-value="${value}" aria-pressed="${on}"${off ? ' disabled' : ''}>${label}</button>`;
  const big = (move, label, line, value = '') => `<button class="big${line ? ' line' : ''}" data-move="${move}" data-value="${value}">${label}</button>`;

  function home() {
    return `<div class="screen home"><div class="inner">
      <div class="bar"><button class="solid" data-move="catalog"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3.5" cy="3.5" r="3"/><circle cx="12.5" cy="3.5" r="3"/><circle cx="3.5" cy="12.5" r="3"/><circle cx="12.5" cy="12.5" r="3"/></svg>Catalog</button>
      <button class="link" data-move="catalog" aria-label="${s.players} people, drinks ${s.drinks ? 'on' : 'off'}. Change">${s.players} people, drinks ${s.drinks ? 'on' : 'off'}</button></div>
      <h1 tabindex="-1">Social-ish games that get you talking</h1>
      <p class="intro">A socially acceptable excuse to get a little too personal.</p>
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
    if (locked) notes.push('Deeper cards here are for groups who know each other very well.');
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
    let text = c.prompt, hint = '', extra = '', actions = '';
    const choices = () => `<div><div class="choice"><b>A</b><span>${c.a}</span></div><div class="choice"><b>B</b><span>${c.b}</span></div></div>`;
    if (s.phase === 'handoff') {
      text = `Hand the phone to Team ${reads}`; hint = `Someone new reads this time. Keep the screen away from Team ${plays}.`; actions = big('show', 'Show the card');
    } else if (s.phase === 'prompt') {
      if (s.game === 'point') { hint = teams ? `Read it aloud. Team ${plays} closes their eyes.` : 'Read it aloud. Point at anyone but yourself.'; actions = big('count', 'Count down from 5', false, 5); }
      else if (s.game === 'deeper') { hint = 'Ask everyone. Take ten quiet seconds, then each person answers or passes. You go last.'; actions = big('talk', 'Everyone’s had a turn'); }
      else { hint = s.game === 'take' ? 'Thumbs up if you agree. Thumbs down if you don’t.' : s.game === 'spectrum' ? 'Show your number on your fingers.' : ''; actions = big('count', 'Count to vote', false, 3); }
      if (s.game === 'dilemma') extra = choices();
      if (s.game === 'spectrum') extra = `<div><div class="scale" aria-hidden="true">${Array.from({ length: 10 }, (_, n) => `<i style="height:${14 + n * 9.5}%"></i>`).join('')}</div><div class="ends"><span>1. ${c.low}</span><span>10. ${c.high}</span></div></div>`;
    } else if (s.phase === 'go') {
      actions = teams ? big('match', 'They all matched') + big('talk', 'No match', true) : s.game === 'dilemma' && s.round === 1 ? big('twist', 'Show the twist') : big('talk', 'Talk about it');
    } else if (s.phase === 'twist') {
      text = c.twist; hint = 'Same two choices. Vote again.'; extra = choices(); actions = big('again', 'Count to vote');
    } else if (s.phase === 'after') {
      text = c.followUp; hint = { point: 'One person shares why they pointed. The person chosen gets the last word.', deeper: 'Ask before you follow up.' }[s.game] || 'Hear from two people who answered differently.';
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
