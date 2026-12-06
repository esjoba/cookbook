(function () {
  'use strict';

  var C = window.COOKBOOK;
  var recipeById = {};
  C.recipes.forEach(function (r) { recipeById[r.id] = r; });
  var menuById = {};
  C.menus.forEach(function (m) { menuById[m.id] = m; });
  var app = document.getElementById('app');

  /* ------------------------------------------------------------------ */
  /* State (kept in this browser)                                         */
  /* ------------------------------------------------------------------ */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('cookbook.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('cookbook.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  var staples = Object.keys(C.pantry).filter(function (k) { return C.pantry[k].staple; });
  // Spices are always at home, so they start ticked
  var spices = Object.keys(C.pantry).filter(function (k) { return C.pantry[k].aisle === 'Spices'; });
  var defaultHave = staples.concat(spices.filter(function (k) { return staples.indexOf(k) < 0; }));

  var state = {
    dinner: store.get('dinner', { items: [], menuId: null }),
    have: new Set(store.get('have', defaultHave)),
    bought: new Set(store.get('bought', [])),
    done: new Set(store.get('done', [])),
    dinnerAt: store.get('dinnerAt', ''),
    basket: store.get('basket', []),   // ingredients added with + on recipe pages
    rf: { cuisine: new Set(), cat: new Set(), q: '' }, // Recipes page filters
    shown: 0,                          // tiles drawn so far on a scrolling page
    pocket: false,                     // widget panel open?
    pocketTab: 'ing',                  // 'ing' (this recipe) | 'shop' (shopping list)
    soloDone: new Set(store.get('soloDone', [])),   // steps ticked on a single recipe
    insp: { types: new Set(), ings: new Set(), no: new Set(), q: '', pick: null }, // Inspire
    servings: {},
    textSize: store.get('textSize', 's')  // 's' | 'm' | 'l', for reading at arm's length
  };
  state.dinner.items = state.dinner.items.filter(function (i) { return recipeById[i.id]; });
  if (!state.dinner.people) state.dinner.people = commonServings(state.dinner.items) || 4;
  if (!store.get('spicesAtHome', false)) {
    spices.forEach(function (k) { state.have.add(k); });
    store.set('spicesAtHome', true);
  }

  function save() {
    store.set('dinner', state.dinner);
    store.set('have', Array.from(state.have));
    store.set('bought', Array.from(state.bought));
    store.set('done', Array.from(state.done));
    store.set('soloDone', Array.from(state.soloDone));
    store.set('dinnerAt', state.dinnerAt);
    store.set('basket', state.basket);
  }

  /* ------------------------------------------------------------------ */
  /* Helpers                                                              */
  /* ------------------------------------------------------------------ */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function colorVar(r) { return 'var(--' + (r.color || 'sage') + ')'; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function fmtMin(m) {
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' h' + (r ? ' ' + r + ' min' : '');
  }
  function clock(base, add) {
    var t = ((base + add) % 1440 + 1440) % 1440;
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  }
  function parseClock(s) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(s || '');
    return m ? (+m[1]) * 60 + (+m[2]) : null;
  }

  var FR = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
  function fmtNum(v) {
    var w = Math.floor(v + 1e-9), f = Math.round((v - w) * 4) / 4;
    if (f === 1) { w += 1; f = 0; }
    if (Math.abs(v - (w + f)) > 0.08) return String(Math.round(v * 10) / 10);
    if (!f) return String(w);
    return (w ? w : '') + FR[f];
  }
  function roundQty(q, unit) {
    if (unit === 'g' || unit === 'ml') return q >= 100 ? Math.round(q / 10) * 10 : q >= 20 ? Math.round(q / 5) * 5 : Math.round(q);
    return Math.max(0.25, Math.round(q * 4) / 4);
  }
  var UNIT_PL = { clove: 'cloves', can: 'cans', sachet: 'sachets', handful: 'handfuls', pinch: 'pinches', bunch: 'bunches', jar: 'jars', block: 'blocks', head: 'heads' };
  function qtyValue(q) { return Array.isArray(q) ? q[1] : q; }
  function fmtQty(q, unit, f) {
    if (q == null) return '';
    // only round when scaling; the recipe's own amounts are shown exactly
    var parts = (Array.isArray(q) ? q : [q]).map(function (x) { return fmtNum(f === 1 ? x : roundQty(x * f, unit)); });
    var n = parts.join('–');
    var max = qtyValue(q) * f;
    var u = unit ? (max > 1 && UNIT_PL[unit] ? UNIT_PL[unit] : unit) : '';
    return u ? n + ' ' + u : n;
  }
  function ingName(ing, f) {
    var name = ing.name || ing.key;
    if (ing.qty != null && !ing.unit && ing.plural && qtyValue(ing.qty) * f > 1) name = ing.plural;
    return name;
  }
  function fmtIng(ing, f, withNote) {
    var q = fmtQty(ing.qty, ing.unit, f);
    var s = (q ? q + ' ' : '') + ingName(ing, f);
    if (withNote && ing.note) s += ', ' + ing.note;
    return s;
  }
  function stepText(recipe, text, f) {
    return esc(text).replace(/\{([^}]+)\}/g, function (m, id) {
      id = id.replace(/&#39;/g, "'").replace(/&amp;/g, '&');
      var ing = recipe.ingredients.filter(function (i) { return (i.id || i.key) === id; })[0];
      return ing ? '<span class="q-inline">' + esc(fmtIng(ing, f)) + '</span>' : m;
    });
  }
  function factorOf(recipe, servings) { return servings / recipe.servings; }
  function servingsLabel(recipe, servings) {
    if (recipe.yields && servings === recipe.servings) return recipe.yields;
    return plural(servings, 'serving');
  }

  var scheduleCache = {};
  function scheduleFor(items) {
    var key = items.map(function (i) { return i.id + 'x' + i.servings; }).join('|');
    if (!scheduleCache[key]) {
      scheduleCache[key] = window.buildSchedule(items.map(function (i) {
        return { recipe: recipeById[i.id], servings: i.servings };
      }), C.equipment);
    }
    return scheduleCache[key];
  }
  function recipeStats(r) { return scheduleFor([{ id: r.id, servings: r.servings }]); }

  function keysOf(recipe) {
    var seen = {};
    return recipe.ingredients.map(function (i) { return i.key; }).filter(function (k) {
      if (seen[k]) return false; seen[k] = 1; return true;
    });
  }
  function inspireKeys(recipe) {
    return shoppableKeys(recipe).filter(function (k) { return (C.pantry[k] || {}).aisle !== 'Spices'; });
  }
  function shoppableKeys(recipe) {
    return keysOf(recipe).filter(function (k) { return !(C.pantry[k] && C.pantry[k].staple); });
  }
  function inDinner(id) { return state.dinner.items.some(function (i) { return i.id === id; }); }
  function dinnerItem(id) { return state.dinner.items.filter(function (i) { return i.id === id; })[0]; }
  function dinnerName() {
    if (state.dinner.menuId && menuById[state.dinner.menuId]) return menuById[state.dinner.menuId].name;
    return 'Dinner';
  }

  var toastTimer;
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ------------------------------------------------------------------ */
  /* Dinner actions                                                       */
  /* ------------------------------------------------------------------ */
  // Dinner is cooked for a number of people; every dish scales to it, except batch bakes
  function commonServings(items) {
    var n = {}, best = 0, bestN = 0;
    items.forEach(function (i) { var r = recipeById[i.id]; if (r && !r.batch) n[i.servings] = (n[i.servings] || 0) + 1; });
    Object.keys(n).forEach(function (v) { v = +v; if (n[v] > bestN || (n[v] === bestN && v > best)) { best = v; bestN = n[v]; } });
    return best;
  }
  function dinnerServingsFor(r) { return r.batch ? r.servings : state.dinner.people; }
  function setPeople(n) {
    state.dinner.people = Math.max(1, Math.min(24, n));
    state.dinner.items.forEach(function (i) { var r = recipeById[i.id]; if (!r.batch) i.servings = state.dinner.people; });
    save();
  }
  function addToDinner(id) {
    var r = recipeById[id];
    if (!r || inDinner(id)) return;
    state.dinner.items.push({ id: id, servings: dinnerServingsFor(r) });
    state.dinner.menuId = null;
    state.done.clear();
    save();
  }
  function removeFromDinner(id) {
    state.dinner.items = state.dinner.items.filter(function (i) { return i.id !== id; });
    state.dinner.menuId = null;
    state.done.clear();
    save();
  }
  function loadMenu(id) {
    var m = menuById[id];
    var people = commonServings(m.items) || 4;
    state.dinner = { people: people, items: m.items.map(function (i) { return { id: i.id, servings: recipeById[i.id].batch ? i.servings : people }; }), menuId: id };
    state.bought.clear(); state.done.clear();
    save();
  }

  /* ------------------------------------------------------------------ */
  /* Shopping                                                             */
  /* ------------------------------------------------------------------ */
  function neededIngredients(items) {
    var byKey = {}, order = [];
    items.forEach(function (it) {
      var r = recipeById[it.id], f = factorOf(r, it.servings);
      r.ingredients.forEach(function (ing) {
        var k = ing.key;
        if (!byKey[k]) { byKey[k] = { key: k, ings: [], recipes: [], amounts: {} }; order.push(k); }
        var e = byKey[k];
        e.ings.push(ing);
        if (e.recipes.indexOf(r) < 0) e.recipes.push(r);
        if (ing.qty != null) {
          var u = ing.unit || '';
          e.amounts[u] = (e.amounts[u] || 0) + qtyValue(ing.qty) * f;
        }
      });
    });
    return order.map(function (k) { return byKey[k]; });
  }
  var COUNT_UNITS = { '': 1, clove: 1, can: 1, sachet: 1, handful: 1, bunch: 1, jar: 1, block: 1, head: 1 };
  var SMALL_UNITS = { tsp: 1, tbsp: 1, pinch: 1 };
  function shopLine(e) {
    var info = C.pantry[e.key] || {};
    var units = Object.keys(e.amounts);
    var name = e.key;
    if (info.plural && Math.ceil((e.amounts[''] || 0) - 1e-9) > 1) name = info.plural;
    if (!units.length) return { text: name, aisle: info.aisle || 'Other' };
    var big = [], small = [];
    units.forEach(function (u) {
      var v = e.amounts[u];
      if (COUNT_UNITS[u]) v = Math.ceil(v - 1e-9);
      var s = fmtQty(v, u, 1);
      (SMALL_UNITS[u] ? small : big).push(s);
    });
    var text = big.length ? big.join(' + ') + ' ' + name : name;
    if (small.length) text += big.length ? ' (+ ' + small.join(' + ') + ')' : ' (' + small.join(' + ') + ')';
    return { text: text, aisle: info.aisle || 'Other' };
  }
  function byAisle(list) {
    var groups = {};
    list.forEach(function (x) { (groups[x.aisle] = groups[x.aisle] || []).push(x); });
    return C.aisles.filter(function (a) { return groups[a]; }).map(function (a) { return { aisle: a, items: groups[a] }; });
  }

  /* ------------------------------------------------------------------ */
  /* Kitchen score                                                        */
  /* ------------------------------------------------------------------ */
  function renderScore(sched, startClock, doneSet) {
    if (!sched.steps.length) return '';
    var PX = 9, MIN = 30, GAP = 54, COMPRESS = 15;
    var times = {};
    times[0] = 1; times[sched.total] = 1;
    sched.steps.forEach(function (s) { times[s.start] = 1; times[s.end] = 1; });
    times = Object.keys(times).map(Number).sort(function (a, b) { return a - b; });

    // Each stretch between two moments gets a base height from its length;
    // fitScore() later stretches them so every block's text fits.
    var segs = [];
    for (var i = 0; i < times.length - 1; i++) {
      var a = times[i], b = times[i + 1];
      var hands = sched.steps.some(function (s) { return s.load && s.start < b && s.end > a; });
      var compress = (b - a) >= COMPRESS && !hands;
      segs.push([a, b, compress ? GAP : Math.max((b - a) * PX, MIN), compress ? 1 : 0]);
    }
    function label(t) { return startClock == null ? String(t) : clock(startClock, t); }

    var axis = '', rules = '', bands = '';
    times.forEach(function (t) {
      axis += '<div class="tick" data-t="' + t + '">' + label(t) + '</div>';
      rules += '<div class="rule" data-t="' + t + '"></div>';
    });
    segs.forEach(function (sg, j) {
      if (!sg[3]) return;
      bands += '<div class="gap-band" data-seg="' + j + '"></div>';
      axis += '<div class="tick break" data-seg="' + j + '" title="' + (sg[1] - sg[0]) + ' minutes, shortened">≈</div>';
    });
    sched.free.forEach(function (f) {
      bands += '<div class="free-label" data-a="' + f.start + '" data-b="' + f.end + '">~' + (f.end - f.start) + ' min free</div>';
    });

    var cols = sched.lanes.map(function (lane) {
      var blocks = sched.steps.filter(function (s) { return s.lane === lane; }).map(function (s) {
        var f = factorOf(s.recipe, s.servings);
        var meta = s.duration + ' min';
        return '<button type="button" class="blk ' + (s.hands || 'none') + (doneSet && doneSet.has(s.uid) ? ' done' : '') + '" data-act="blk" data-uid="' + esc(s.uid) + '" ' +
          'data-a="' + s.start + '" data-b="' + s.end + '" style="--c:' + colorVar(s.recipe) + '" ' +
          'title="' + esc(s.recipe.name + ': ' + s.title) + '">' +
          '<b>' + esc(s.title) + '</b>' +
          '<span class="txt">' + stepText(s.recipe, s.text, f) + '</span> ' +
          '<span class="meta">' + meta + '</span></button>';
      }).join('');
      return '<div class="col">' + blocks + '</div>';
    }).join('');

    var heads = sched.lanes.map(function (l) { return '<div>' + esc(l.label) + '</div>'; }).join('');
    var recipes = [];
    sched.steps.forEach(function (s) { if (recipes.indexOf(s.recipe) < 0) recipes.push(s.recipe); });

    // The lane names sit in their own strip, pinned under the site header while you scroll down;
    // it follows the chart when that scrolls sideways (see syncScoreHead).
    return '<div class="score-box" style="--lanes:' + sched.lanes.length + '">' +
      '<div class="score-sticky"><div class="score"><div class="score-head"><div></div>' + heads + '</div></div></div>' +
      '<div class="score-wrap"><div class="score">' +
      '<div class="score-body" data-segs="' + JSON.stringify(segs) + '">' +
      '<div class="axis">' + axis + '</div>' + cols + rules + bands +
      '</div></div></div></div>' +
      '<div class="legend">' +
      (recipes.length > 1 ? recipes.map(function (r) { return '<span><i class="dot" style="--c:' + colorVar(r) + '"></i>' + esc(r.name) + '</span>'; }).join('') : '') +
      '<span><i class="sw full"></i>Needs your hands</span>' +
      '<span><i class="sw light"></i>Check every few min</span>' +
      '<span><i class="sw none"></i>Runs on its own</span>' +
      '</div>';
  }

  // Lay out a kitchen score so no block ever crops its text. Blocks are first
  // measured at their natural height; any stretch of time that is too short for
  // a block covering it is made taller, then everything is placed.
  var SCORE_PAD = 12, BLK_GAP = 3;
  function fitScore(body) {
    var segs = JSON.parse(body.getAttribute('data-segs')).map(function (s) { return { a: s[0], b: s[1], h: s[2], gap: s[3] }; });
    var blks = Array.prototype.slice.call(body.querySelectorAll('.blk'));
    body.classList.add('measuring');
    var need = blks.map(function (el) { return el.offsetHeight; });
    body.classList.remove('measuring');
    blks.forEach(function (el, i) {
      var a = +el.getAttribute('data-a'), b = +el.getAttribute('data-b');
      var span = segs.filter(function (s) { return s.a >= a && s.b <= b; });
      var have = span.reduce(function (t, s) { return t + s.h; }, 0);
      var want = need[i] + BLK_GAP + 1;
      if (have > 0 && have < want) span.forEach(function (s) { s.h += (want - have) * s.h / have; });
    });
    var y = SCORE_PAD;
    segs.forEach(function (s) { s.y = y; y += s.h; });
    function yOf(t) {
      for (var j = 0; j < segs.length; j++) {
        var s = segs[j];
        if (t >= s.a && t <= s.b) return s.y + (t - s.a) / (s.b - s.a) * s.h;
      }
      return y;
    }
    function at(sel, fn) { body.querySelectorAll(sel).forEach(fn); }
    at('[data-t]', function (el) { el.style.top = yOf(+el.getAttribute('data-t')) + 'px'; });
    at('.gap-band', function (el) { var s = segs[+el.getAttribute('data-seg')]; el.style.top = (s.y + 6) + 'px'; el.style.height = Math.max(s.h - 12, 0) + 'px'; });
    at('.tick.break', function (el) { var s = segs[+el.getAttribute('data-seg')]; el.style.top = (s.y + s.h / 2) + 'px'; });
    at('.free-label', function (el) { el.style.top = (yOf(+el.getAttribute('data-a')) + yOf(+el.getAttribute('data-b'))) / 2 + 'px'; });
    blks.forEach(function (el) {
      var top = yOf(+el.getAttribute('data-a')), h = yOf(+el.getAttribute('data-b')) - top - BLK_GAP;
      el.style.top = top + 'px'; el.style.height = h + 'px'; el.style.setProperty('--h', h + 'px');
    });
    body.style.height = (y + SCORE_PAD) + 'px';
  }
  function fitScores() {
    app.querySelectorAll('.score-body[data-segs]').forEach(fitScore);
    app.querySelectorAll('.score-wrap').forEach(syncScoreHead);
  }
  var fitTimer;
  window.addEventListener('resize', function () { clearTimeout(fitTimer); fitTimer = setTimeout(fitScores, 100); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitScores);

  function syncScoreHead(wrap) {
    var head = wrap.parentNode.querySelector('.score-sticky .score');
    if (head) head.style.transform = 'translateX(' + (-wrap.scrollLeft) + 'px)';
  }
  app.addEventListener('scroll', function (e) {
    if (e.target.classList && e.target.classList.contains('score-wrap')) syncScoreHead(e.target);
  }, true);

  /* Cooking tools: text size and keep the screen awake ------------------ */
  var TEXT_SIZES = [['s', 'Small text', 13], ['m', 'Medium text', 16], ['l', 'Large text', 19]];
  function applyTextSize() { document.documentElement.setAttribute('data-text', state.textSize); }
  var wake = { on: false, lock: null };
  function canWake() { return 'wakeLock' in navigator; }
  function requestWake(quiet) {
    navigator.wakeLock.request('screen').then(function (lock) {
      wake.lock = lock;
      lock.addEventListener('release', function () { if (wake.lock === lock) wake.lock = null; });
    }, function () {
      wake.on = false; syncCookTools();
      if (!quiet) toast('This browser won\'t keep the screen on');
    });
  }
  function setWake(on) {
    wake.on = on;
    if (on) requestWake(false);
    else if (wake.lock) { wake.lock.release(); wake.lock = null; }
    syncCookTools();
  }
  // the browser drops the lock when you switch away; take it again on return
  document.addEventListener('visibilitychange', function () {
    if (wake.on && !wake.lock && document.visibilityState === 'visible') requestWake(true);
  });
  function cookTools() {
    return '<div class="cook-tools no-print">' +
      '<div class="seg" role="group" aria-label="Text size">' + TEXT_SIZES.map(function (t) {
        return '<button type="button" data-act="text-size" data-key="' + t[0] + '" aria-label="' + t[1] + '" aria-pressed="' + (state.textSize === t[0]) + '">' +
          '<span style="font-size:' + t[2] + 'px">A</span></button>';
      }).join('') + '</div>' +
      (canWake() ? '<button type="button" class="switch" data-act="wake" role="switch" aria-checked="' + wake.on + '"><span class="track" aria-hidden="true"></span>Keep screen on</button>' : '') +
      '</div>';
  }
  function syncCookTools() {
    app.querySelectorAll('[data-act="wake"]').forEach(function (b) { b.setAttribute('aria-checked', wake.on); });
    app.querySelectorAll('[data-act="text-size"]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-key') === state.textSize); });
  }

  // One step, tap to mark done (greyed and struck through), tap again to undo
  function stepRow(o) {
    return '<li class="step-row' + (o.done ? ' done' : '') + (o.when ? ' timed' : '') + '" data-uid="' + esc(o.key) + '">' +
      '<button class="step-hit" data-act="step-done" data-scope="' + o.scope + '" data-key="' + esc(o.key) + '" aria-pressed="' + !!o.done + '" aria-label="' + esc(o.title) + (o.done ? ', done' : ', mark as done') + '"></button>' +
      '<span class="mark" aria-hidden="true">' + (o.done ? '✓' : (o.n || '')) + '</span>' +
      (o.when ? '<span class="when">' + o.when + '</span>' : '') +
      '<div class="t"><div class="head"><b>' + esc(o.title) + '</b><span class="dur">' + o.dur + ' min</span></div>' +
      '<p>' + o.text + '</p>' + (o.sub || '') + '</div></li>';
  }
  function doneSetFor(scope) { return scope === 'solo' ? state.soloDone : state.done; }

  /* ------------------------------------------------------------------ */
  /* Pages                                                                */
  /* ------------------------------------------------------------------ */
  /* Home: a full-bleed mosaic of menus and recipes, shuffled on every visit */
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  // Row shapes in quarters of the width: [2,2] halves, [1,1,2] and [2,1,1] quarter-quarter-half, [4] full
  var ROWS = [[2, 2], [1, 1, 2], [2, 1, 1], [2, 2], [1, 1, 2], [2, 1, 1], [4]];
  function buildMosaic() {
    var queue = shuffle(
      C.menus.map(function (m) { return { kind: 'menu', item: m }; })
        .concat(C.recipes.map(function (r) { return { kind: 'recipe', item: r }; }))
    );
    var rows = [], lastFull = true;
    function takeMenu() {
      for (var i = 0; i < queue.length; i++) if (queue[i].kind === 'menu') return queue.splice(i, 1)[0];
      return queue.shift();
    }
    // menus need room for their dish list, so quarter tiles pass over them
    function take(big) {
      if (!big) {
        for (var i = 0; i < queue.length; i++) if (queue[i].kind !== 'menu') return queue.splice(i, 1)[0];
      }
      return queue.shift();
    }
    function hasMenu() { return queue.some(function (t) { return t.kind === 'menu'; }); }
    function ok(shape) {
      if (shape.length > queue.length) return false;
      if (shape.length === 1) return !lastFull && hasMenu() && queue.length !== 2; // full width is for menus only
      return queue.length - shape.length !== 1;                       // never leave a single tile for the last row
    }
    while (queue.length) {
      var shape, tries = 0;
      do { shape = ROWS[Math.floor(Math.random() * ROWS.length)]; } while (!ok(shape) && ++tries < 50);
      if (!ok(shape)) shape = queue.length >= 2 ? [2, 2] : [4];
      lastFull = shape.length === 1;
      var paperAt = Math.floor(Math.random() * shape.length);
      rows.push(shape.map(function (span, i) {
        var t = span === 4 ? takeMenu() : take(span >= 2);
        return { span: span, kind: t.kind, item: t.item, paper: i === paperAt && t.kind !== 'menu' };
      }));
    }
    return rows;
  }
  var mosaic = buildMosaic();

  function tile(t) {
    var x = t.item, href, eyebrow, meta, style = '', cls = 'tile s' + t.span;
    if (t.kind === 'menu') {
      var sched = scheduleFor(x.items);
      href = '#/menu/' + x.id;
      eyebrow = 'Menu';
      meta = esc(x.items.map(function (i) { return recipeById[i.id].name; }).join(', '));
      cls += ' menu';
      meta += '<br>' + fmtMin(sched.total);
    } else {
      var st = recipeStats(x);
      href = '#/recipes/' + x.id;
      eyebrow = (x.tags[0] || 'Recipe');
      meta = fmtMin(st.total) + (x.source ? '<br>' + esc(x.source.name) : '');
      style = ' style="--c:' + colorVar(x) + '"';
      cls += t.paper ? ' paper' : ' tone';
    }
    if (x.image) cls += ' has-img';
    return '<a class="' + cls + '" href="' + href + '"' + style + '>' +
      (x.image ? '<img src="' + esc(x.image) + '" alt="" loading="lazy" decoding="async">' : '') +
      '<span class="tile-text"><span class="tile-eyebrow">' + esc(eyebrow) + '</span>' +
      '<span class="tile-title">' + esc(x.name) + '</span>' +
      '<span class="tile-meta">' + meta + '</span></span></a>';
  }

  var HOME_ROWS = 5;
  function homeRows(from, to) {
    return mosaic.slice(from, to).map(function (row) { return row.map(tile).join(''); }).join('');
  }
  function pageHome() {
    state.shown = Math.min(HOME_ROWS, mosaic.length);
    return '<h1 class="sr-only">Hygge &amp; Mums</h1><div class="mosaic" id="feed">' + homeRows(0, state.shown) + '</div>' +
      '<div class="sentinel" aria-hidden="true"></div>';
  }

  function pageMenu(id) {
    var m = menuById[id];
    if (!m) return notFound();
    var sched = scheduleFor(m.items);
    var isCurrent = state.dinner.menuId === id;
    return '<header class="page-head"><h1>' + esc(m.name) + '</h1><p class="lede">' + esc(m.intro) + '</p>' +
      '<div class="facts">' +
      fact('Dishes', m.items.length) + fact('Total', fmtMin(sched.total)) + fact('Hands-on', fmtMin(sched.handsOn)) +
      '</div>' +
      '<div class="row" style="margin-top:14px"><button class="btn primary" data-act="cook-menu" data-id="' + id + '">' + (isCurrent ? 'Continue planning' : 'Plan this dinner') + ' →</button></div>' +
      '</header>' +
      '<section class="section"><h2>Dishes</h2><div class="swatch-grid">' + m.items.map(function (i, k) { return swatch(recipeById[i.id], k, { plain: true }); }).join('') + '</div></section>';
  }

  function fact(k, v) { return '<div class="fact"><span class="k">' + k + '</span><span>' + v + '</span></div>'; }

  /* Recipes overview: swatch grid, sticky filters, loads in batches as you scroll */
  var CUISINES = [['indian', 'Indian'], ['thai', 'Thai'], ['italian', 'Italian'], ['jamaican', 'Jamaican'], ['mexican', 'Mexican']];
  var CATEGORIES = [['snack', 'Snack'], ['salad', 'Salad'], ['dessert', 'Dessert'], ['breakfast', 'Breakfast'], ['pasta', 'Pasta'], ['bread', 'Bread'], ['menu', 'Full menu']];
  var PAGE = 12;

  // Recipes and menus share the grid; a menu has `items` (its dishes)
  function isMenu(x) { return !!x.items; }
  function menuDishes(m) { return m.items.map(function (i) { return recipeById[i.id]; }); }
  function filteredRecipes() {
    var q = state.rf.q.trim().toLowerCase();
    return C.recipes.concat(C.menus).filter(function (r) {
      var menu = isMenu(r), dishes = menu ? menuDishes(r) : [r];
      // a menu counts as a cuisine when any of its dishes is
      if (state.rf.cuisine.size && !dishes.some(function (d) { return state.rf.cuisine.has(d.cuisine); })) return false;
      if (state.rf.cat.size && !(menu ? state.rf.cat.has('menu') : r.tags.some(function (t) { return state.rf.cat.has(t); }))) return false;
      if (!q) return true;
      var text = [r.name, r.intro, r.tags.join(' ')].concat(dishes.map(function (d) {
        return [menu ? d.name : '', d.cuisine || ''].concat(d.ingredients.map(function (i) { return (i.name || '') + ' ' + i.key; })).join(' ');
      })).join(' ').toLowerCase();
      return q.split(/\s+/).every(function (w) { return text.indexOf(w) >= 0; });
    }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
  // every few tiles one is twice as wide or twice as tall
  function shapeAt(i) { var m = i % 9; return m === 2 ? ' wide' : m === 6 ? ' tall' : ''; }
  function swatch(r, i, o) {
    o = o || {};
    var added = inDinner(r.id);
    var action = o.action || ('<button class="swatch-add' + (added ? ' on' : '') + '" data-act="' + (added ? 'remove' : 'add') + '" data-id="' + r.id + '">' +
      (added ? '✓ Dinner' : '+ Dinner') + '</button>');
    return '<article class="swatch' + (o.plain ? '' : shapeAt(i)) + '" style="--c:' + colorVar(r) + '">' +
      '<a class="swatch-fill" href="#/recipes/' + r.id + '" tabindex="-1" aria-hidden="true">' +
      (r.image ? '<img src="' + esc(r.image) + '" alt="" loading="lazy" decoding="async">' : '') + '</a>' +
      '<div class="swatch-foot"><div><a class="swatch-name" href="#/recipes/' + r.id + '">' + esc(r.name) + '</a>' +
      '<span class="swatch-time">' + (o.sub || fmtMin(recipeStats(r).total)) + '</span></div>' +
      action + '</div></article>';
  }
  // A menu card: one stripe per dish in that dish's colour; Plan → goes straight to planning it
  function menuSwatch(m, i) {
    var dishes = menuDishes(m), href = '#/menu/' + m.id;
    var planning = state.dinner.menuId === m.id;
    return '<article class="swatch menu' + shapeAt(i) + '">' +
      '<a class="swatch-fill menu-fill" href="' + href + '" tabindex="-1" aria-hidden="true">' +
      dishes.map(function (d) { return '<span style="--c:' + colorVar(d) + '"></span>'; }).join('') + '</a>' +
      '<div class="swatch-foot"><div><a class="swatch-name" href="' + href + '">' + esc(m.name) + '</a>' +
      '<span class="swatch-time">' + dishes.length + (dishes.length === 1 ? ' dish' : ' dishes') + ' · ' + fmtMin(scheduleFor(m.items).total) + '</span></div>' +
      '<button class="swatch-add' + (planning ? ' on' : '') + '" data-act="cook-menu" data-id="' + m.id + '">' + (planning ? 'Planning →' : 'Plan →') + '</button></div></article>';
  }
  function swatches(list, from, to) {
    return list.slice(from, to).map(function (r, j) { return isMenu(r) ? menuSwatch(r, from + j) : swatch(r, from + j); }).join('');
  }
  function filterChips(group, items) {
    return items.map(function (c) {
      return '<button class="chip" data-act="rf" data-group="' + group + '" data-key="' + c[0] + '" aria-pressed="' + state.rf[group].has(c[0]) + '">' + c[1] + '</button>';
    }).join('');
  }
  function resultLine(list) {
    var any = state.rf.cuisine.size || state.rf.cat.size || state.rf.q.trim();
    var menus = list.filter(isMenu).length, recipes = list.length - menus;
    var parts = [];
    if (recipes || !menus) parts.push(plural(recipes, 'recipe'));
    if (menus) parts.push(plural(menus, 'menu'));
    return parts.join(' · ') + (any ? ' <button class="linkish" data-act="rf-clear">Clear filters</button>' : '');
  }
  function gridInner(list) {
    if (!list.length) return '<p class="swatch-empty">Nothing matches yet. Try another filter, or <button class="linkish" data-act="rf-clear">clear them</button>.</p>';
    return swatches(list, 0, state.shown);
  }
  function pageRecipes() {
    var list = filteredRecipes();
    state.shown = Math.min(PAGE, list.length);
    return '<header class="page-head"><h1>Recipes</h1></header>' +
      '<div class="filters" role="search">' +
      '<label class="search-field"><span class="sr-only">Search recipes</span>' +
      '<input id="rsearch" type="search" autocomplete="off" placeholder="Search" value="' + esc(state.rf.q) + '"></label>' +
      '<div class="filter-row"><div class="filter-group" aria-label="Cuisine">' + filterChips('cuisine', CUISINES) + '</div>' +
      '<span class="filter-sep" aria-hidden="true"></span>' +
      '<div class="filter-group" aria-label="Category">' + filterChips('cat', CATEGORIES) + '</div></div>' +
      '<p class="result-line" id="result-line">' + resultLine(list) + '</p></div>' +
      '<div class="swatch-grid" id="feed">' + gridInner(list) + '</div><div class="sentinel" aria-hidden="true"></div>';
  }
  function refreshRecipes() {
    var list = filteredRecipes();
    state.shown = Math.min(PAGE, list.length);
    document.getElementById('feed').innerHTML = gridInner(list);
    document.getElementById('result-line').innerHTML = resultLine(list);
    app.querySelectorAll('[data-act="rf"]').forEach(function (b) {
      b.setAttribute('aria-pressed', state.rf[b.getAttribute('data-group')].has(b.getAttribute('data-key')));
    });
  }

  // Endless scroll: when the sentinel nears the screen, draw the next batch
  var feedObserver = null;
  function loadMore() {
    var feed = document.getElementById('feed');
    if (!feed) return;
    var page = location.hash.replace(/^#\/?/, '').split('/')[0];
    if (page === '') {
      if (state.shown >= mosaic.length) return;
      var nextRows = Math.min(state.shown + HOME_ROWS, mosaic.length);
      feed.insertAdjacentHTML('beforeend', homeRows(state.shown, nextRows));
      state.shown = nextRows;
    } else if (page === 'recipes') {
      var list = filteredRecipes();
      if (state.shown >= list.length) return;
      var next = Math.min(state.shown + PAGE, list.length);
      feed.insertAdjacentHTML('beforeend', swatches(list, state.shown, next));
      state.shown = next;
    }
  }
  function watchFeed() {
    if (feedObserver) { feedObserver.disconnect(); feedObserver = null; }
    var sentinel = app.querySelector('.sentinel');
    if (!sentinel) return;
    if (!('IntersectionObserver' in window)) { for (var i = 0; i < 20; i++) loadMore(); return; }
    feedObserver = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) loadMore();
    }, { rootMargin: '600px 0px' });
    feedObserver.observe(sentinel);
  }

  var TABS = [['', 'Ingredients'], ['steps', 'Steps'], ['workflow', 'Workflow']];

  function recipeServings(r) {
    var item = dinnerItem(r.id);
    return item ? item.servings : (state.servings[r.id] || r.servings);
  }
  function basketKey(r, i) { return r.id + ':' + i; }
  function inBasket(k) { return state.basket.some(function (b) { return b.k === k; }); }

  function ingredientRows(r, f, withAdd) {
    return r.ingredients.map(function (ing, i) {
      var q = fmtQty(ing.qty, ing.unit, f), k = basketKey(r, i), added = inBasket(k);
      return '<li><span class="q">' + esc(q) + '</span>' +
        '<span class="n">' + esc(ingName(ing, f)) + (ing.note ? ' <span class="muted">' + esc(ing.note) + '</span>' : '') + '</span>' +
        (withAdd ? '<button class="plus' + (added ? ' on' : '') + '" data-act="basket" data-id="' + r.id + '" data-i="' + i + '" aria-pressed="' + added + '" aria-label="' +
          (added ? 'Remove ' : 'Add ') + esc(ingName(ing, f)) + (added ? ' from' : ' to') + ' shopping list">' + (added ? '✓' : '+') + '</button>' : '') +
        '</li>';
    }).join('');
  }

  // Header widget: a basket icon that opens this recipe's ingredients or the shopping list
  var pocketEl = document.getElementById('pocket');
  var BASKET_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M4 9h16l-1.5 10.5a1.5 1.5 0 0 1-1.5 1.3H7a1.5 1.5 0 0 1-1.5-1.3L4 9z"/><path d="M8.5 9 11 3.5M15.5 9 13 3.5"/><path d="M9.5 13v4M14.5 13v4"/></svg>';

  function currentRecipe() {
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    return parts[0] === 'recipes' && recipeById[parts[1]] ? recipeById[parts[1]] : null;
  }
  function shoppingBody() {
    if (!state.basket.length) return '<p class="muted small pocket-empty">Tap + next to an ingredient to add it here.</p>';
    var groups = {}, order = [];
    state.basket.forEach(function (b) { if (!groups[b.recipe]) { groups[b.recipe] = []; order.push(b.recipe); } groups[b.recipe].push(b); });
    return order.map(function (rid) {
      var rec = recipeById[rid];
      return '<div class="pocket-group"><h3>' + esc(rec ? rec.name : rid) + '</h3><ul class="pocket-list">' + groups[rid].map(function (b) {
        return '<li><span class="n">' + esc(b.text) + '</span><button class="x" data-act="basket-remove" data-key="' + esc(b.k) + '" aria-label="Remove ' + esc(b.text) + '">×</button></li>';
      }).join('') + '</ul></div>';
    }).join('') +
      '<div class="pocket-actions"><button class="btn small primary" data-act="basket-copy">Copy</button><button class="btn small ghost" data-act="basket-clear">Clear</button></div>';
  }
  function renderPocket() {
    var r = currentRecipe(), n = state.basket.length;
    if (!r && state.pocketTab === 'ing') state.pocketTab = 'shop';
    var panel = '';
    if (state.pocket) {
      var tabs = r
        ? '<div class="pocket-tabs" role="tablist">' +
          '<button role="tab" data-act="pocket-tab" data-key="ing" aria-selected="' + (state.pocketTab === 'ing') + '">Ingredients</button>' +
          '<button role="tab" data-act="pocket-tab" data-key="shop" aria-selected="' + (state.pocketTab === 'shop') + '">Shopping list' + (n ? '<sup>' + n + '</sup>' : '') + '</button></div>'
        : '<div class="pocket-tabs"><span class="pocket-title">Shopping list</span></div>';
      var body = state.pocketTab === 'ing' && r
        ? '<ul class="pocket-list">' + ingredientRows(r, factorOf(r, recipeServings(r)), false) + '</ul>'
        : shoppingBody();
      panel = '<div class="pocket-panel" role="dialog" aria-label="' + (r ? 'Ingredients and shopping list' : 'Shopping list') + '">' + tabs + '<div class="pocket-body">' + body + '</div></div>';
    }
    pocketEl.innerHTML = '<button class="pocket-btn" data-act="pocket-toggle" aria-expanded="' + state.pocket + '" aria-label="' +
      (r ? 'Ingredients and shopping list' : 'Shopping list') + (n ? ', ' + n + ' to buy' : '') + '">' + BASKET_ICON +
      (n ? '<span class="badge">' + n + '</span>' : '') + '</button>' + panel;
  }
  function openPocket() { state.pocket = true; state.pocketTab = currentRecipe() ? 'ing' : 'shop'; renderPocket(); }
  function closePocket() { if (state.pocket) { state.pocket = false; renderPocket(); } }
  // keep the + buttons on the page in step with the basket, without redrawing the page
  function syncPlus() {
    app.querySelectorAll('button.plus').forEach(function (b) {
      var rec = recipeById[b.getAttribute('data-id')], k = basketKey(rec, +b.getAttribute('data-i')), on = inBasket(k);
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? '✓' : '+';
    });
  }
  function basketText() {
    return state.basket.map(function (b) { return '- ' + b.text; }).join('\n');
  }

  function pageRecipe(id, tab) {
    var r = recipeById[id];
    if (!r) return notFound();
    if (['', 'steps', 'workflow'].indexOf(tab) < 0) tab = '';
    var item = dinnerItem(id);
    var servings = recipeServings(r);
    var f = factorOf(r, servings);
    var sched = window.buildSchedule([{ recipe: r, servings: servings }], C.equipment);

    var counts = { '': r.ingredients.length, steps: r.steps.length, workflow: fmtMin(sched.total) };
    var tabs = '<div class="tab-row"><nav class="tabs" aria-label="Recipe">' + TABS.map(function (t) {
      return '<a href="#/recipes/' + id + (t[0] ? '/' + t[0] : '') + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '>' +
        t[1] + '<sup>' + counts[t[0]] + '</sup></a>';
    }).join('') + '</nav>' +
      '<button class="btn small' + (item ? '' : ' primary') + '" data-act="' + (item ? 'remove' : 'add') + '" data-id="' + id + '">' + (item ? 'In dinner ✓' : 'Add to dinner') + '</button></div>';

    var body;
    if (tab === 'steps') {
      var notes = (r.notes || []).map(function (n) { return '<div class="note"><h3>' + esc(n.title) + '</h3><p>' + esc(n.text) + '</p></div>'; }).join('');
      var byId = {};
      sched.steps.forEach(function (s) { byId[s.id] = s; });
      var anyDone = r.steps.some(function (st) { return state.soloDone.has(r.id + ':' + st.id); });
      body = '<div class="steps-head"><span class="muted small">Tap a step when it\'s done.</span>' +
        '<button class="linkish" data-act="solo-reset" data-id="' + id + '"' + (anyDone ? '' : ' hidden') + '>Clear ticks</button></div>' +
        '<ol class="steps">' + r.steps.map(function (st) { return byId[st.id]; }).map(function (s, i) {
        return stepRow({ scope: 'solo', key: s.uid, n: i + 1, title: s.title, dur: s.duration, text: stepText(r, s.text, f), done: state.soloDone.has(s.uid) });
      }).join('') + '</ol>' +
        (notes ? '<section class="section"><h2>How it works</h2><div class="notes">' + notes + '</div></section>' : '');
    } else if (tab === 'workflow') {
      body = '<div class="stats">' + stat(fmtMin(sched.total), 'Total') + stat(fmtMin(sched.handsOn), 'Hands-on') + '</div>' +
        renderScore(sched, null, state.soloDone);
    } else {
      body = '<p class="lede recipe-intro">' + esc(r.intro) + '</p>' +
        '<div class="ing-head"><span class="stepper"><button data-act="serv" data-id="' + id + '" data-d="-1" aria-label="Fewer servings">−</button><span>' + servingsLabel(r, servings) + '</span><button data-act="serv" data-id="' + id + '" data-d="1" aria-label="More servings">+</button></span>' +
        '<button class="btn small ghost" data-act="basket-all" data-id="' + id + '">Add all to shopping list</button></div>' +
        '<ul class="ingredients">' + ingredientRows(r, f, true) + '</ul>';
    }

    return '<header class="page-head"><h1>' + esc(r.name) + '</h1></header>' + tabs + cookTools() +
      '<div class="tab-body">' + body + '</div>' + sourceBlock(r);
  }

  function hostOf(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; }
  }
  function sourceBlock(r) {
    if (r.source) {
      return '<footer class="section source"><span class="k">Original recipe</span>' +
        '<a href="' + esc(r.source.url) + '" target="_blank" rel="noopener" title="' + esc(hostOf(r.source.url)) + '">' + esc(r.source.name) + ' ↗</a></footer>';
    }
    if (r.draft) {
      return '<footer class="section source"><span class="k">Draft</span><span class="muted">Written for this cookbook and not cooked from yet. Replace it with your own version when you have one.</span></footer>';
    }
    return '';
  }

  /* Inspire: type of food -> key ingredients -> results -> quick ingredient check */
  var TYPES = [['pasta', 'Pasta'], ['curry', 'Curry'], ['salad', 'Salad'], ['soup', 'Soup'], ['fish', 'Fish'], ['chicken', 'Chicken'],
    ['vegetarian', 'Vegetarian'], ['bread', 'Bread'], ['breakfast', 'Breakfast'], ['dessert', 'Dessert'], ['snack', 'Snack'], ['dip', 'Dips']];
  function isType(r, t) {
    if (r.tags.indexOf(t) >= 0) return true;
    if (t === 'chicken') return keysOf(r).some(function (k) { return k.indexOf('chicken') === 0 && k !== 'chicken stock'; });
    if (t === 'fish') return keysOf(r).some(function (k) { return k === 'salmon' || k === 'white fish'; });
    return false;
  }
  var activeTypes = TYPES.filter(function (t) { return C.recipes.some(function (r) { return isType(r, t[0]); }); });
  // The main ingredient of a dish; each stands for a group of pantry items
  var PRIMARY = [
    ['chicken', 'chicken', ['chicken thighs', 'chicken breasts', 'chicken drumsticks']],
    ['mince', 'minced meat', ['beef mince', 'pork mince']],
    ['tomatoes', 'tomatoes', ['tomatoes', 'canned tomatoes', 'passata']],
    ['eggplant', 'eggplant', ['eggplant']],
    ['beetroot', 'beetroot', ['beetroot']],
    ['eggs', 'eggs', ['eggs']],
    ['pasta', 'pasta', ['pasta', 'spaghetti', 'rigatoni', 'risoni', 'lasagne sheets', 'gnocchi', 'tipo 00 flour']]
  ];
  var primaryById = {};
  PRIMARY.forEach(function (g) { primaryById['g:' + g[0]] = { label: g[1], keys: g[2] }; });
  function tokenKeys(t) { return primaryById[t] ? primaryById[t].keys : [t]; }
  function tokenLabel(t) { return primaryById[t] ? primaryById[t].label : t; }
  var inspireIngs = (function () {
    var n = {};
    C.recipes.forEach(function (r) { inspireKeys(r).forEach(function (k) { n[k] = (n[k] || 0) + 1; }); });
    return Object.keys(n).sort(function (a, b) { return n[b] - n[a] || a.localeCompare(b); });
  })();

  function inspireResults() {
    var I = state.insp;
    return C.recipes.map(function (r) {
      var keys = keysOf(r);
      var hits = Array.from(I.ings).filter(function (t) { return tokenKeys(t).some(function (k) { return keys.indexOf(k) >= 0; }); }).map(tokenLabel);
      return { r: r, hits: hits };
    }).filter(function (x) {
      if (I.types.size && !Array.from(I.types).some(function (t) { return isType(x.r, t); })) return false;
      if (I.ings.size && !x.hits.length) return false;
      return true;
    }).sort(function (a, b) { return b.hits.length - a.hits.length || a.r.name.localeCompare(b.r.name); });
  }
  function ingChips() {
    var I = state.insp, q = I.q.trim().toLowerCase();
    var chosen = Array.from(I.ings).map(function (t) {
      return '<button class="chip" data-act="ing" data-key="' + esc(t) + '" aria-pressed="true">' + esc(tokenLabel(t)) + ' ×</button>';
    }).join('');
    // no search: the primary ingredients; searching: groups and single ingredients that match
    var pool = q
      ? Object.keys(primaryById).filter(function (t) { return tokenLabel(t).indexOf(q) >= 0; })
          .concat(inspireIngs.filter(function (k) { return k.indexOf(q) >= 0 && !primaryById['g:' + k]; }))
      : Object.keys(primaryById);
    var sugg = pool.filter(function (t) { return !I.ings.has(t); }).slice(0, 10).map(function (t) {
      return '<button class="chip" data-act="ing" data-key="' + esc(t) + '" aria-pressed="false">' + esc(tokenLabel(t)) + '</button>';
    }).join('');
    return chosen + sugg + (q && !pool.length ? '<span class="muted small">No ingredient called “' + esc(I.q) + '”.</span>' : '');
  }
  function resultsHtml() {
    var list = inspireResults(), I = state.insp;
    if (!list.length) return '<p class="swatch-empty">Nothing matches that yet. Try fewer ingredients or another type.</p>';
    return list.map(function (x, i) {
      var sub = I.ings.size ? 'Has ' + esc(x.hits.join(', ')) : fmtMin(recipeStats(x.r).total);
      return swatch(x.r, i, { plain: true, sub: sub, action: '<button class="swatch-add" data-act="check-open" data-id="' + x.r.id + '">Check</button>' });
    }).join('');
  }
  function resultCount() { var n = inspireResults().length; return plural(n, 'recipe'); }

  function pageInspire() {
    var I = state.insp;
    return '<header class="page-head"><h1>Inspire</h1></header>' +
      '<section class="insp-step"><h2><span class="n">1</span>What kind of food?</h2><div class="chips">' +
      activeTypes.map(function (t) { return '<button class="chip" data-act="type" data-key="' + t[0] + '" aria-pressed="' + I.types.has(t[0]) + '">' + t[1] + '</button>'; }).join('') +
      '</div></section>' +
      '<section class="insp-step"><h2><span class="n">2</span>Any key ingredients?</h2>' +
      '<label class="search-field"><span class="sr-only">Find an ingredient</span><input id="ing-q" type="search" autocomplete="off" placeholder="Find an ingredient" value="' + esc(I.q) + '"></label>' +
      '<div class="chips" id="ing-chips">' + ingChips() + '</div></section>' +
      '<section class="insp-step"><h2><span class="n">3</span>Ideas <span class="muted small" id="insp-count">' + resultCount() + '</span>' +
      '<button class="linkish" data-act="insp-clear"' + (I.types.size || I.ings.size ? '' : ' hidden') + '>Start over</button></h2>' +
      '<div class="swatch-grid" id="insp-results">' + resultsHtml() + '</div></section>' +
      '<aside class="check-panel" id="check-panel" hidden></aside>';
  }
  function refreshInspire() {
    var I = state.insp;
    document.getElementById('ing-chips').innerHTML = ingChips();
    document.getElementById('insp-results').innerHTML = resultsHtml();
    document.getElementById('insp-count').textContent = resultCount();
    app.querySelector('[data-act="insp-clear"]').hidden = !(I.types.size || I.ings.size);
    app.querySelectorAll('[data-act="type"]').forEach(function (b) { b.setAttribute('aria-pressed', I.types.has(b.getAttribute('data-key'))); });
  }

  // Step 4: do I have the rest? Tick what you have, add the rest to the shopping list
  function checkMissing(r) {
    return neededIngredients([{ id: r.id, servings: r.servings }]).filter(function (e) {
      var p = C.pantry[e.key] || {};
      return !p.staple && p.aisle !== 'Spices' && e.key !== 'water';
    }).map(function (e) { return { key: e.key, text: shopLine(e).text, k: r.id + ':' + e.key }; });
  }
  function hasIt(k) {
    if (state.insp.no.has(k)) return false;
    return state.have.has(k) || Array.from(state.insp.ings).some(function (t) { return tokenKeys(t).indexOf(k) >= 0; });
  }
  function renderCheck() {
    var panel = document.getElementById('check-panel');
    if (!panel) return;
    var r = recipeById[state.insp.pick];
    if (!r) { panel.hidden = true; panel.innerHTML = ''; return; }
    var rows = checkMissing(r);
    var need = rows.filter(function (x) { return !hasIt(x.key) && !inBasket(x.k); });
    panel.hidden = false;
    panel.innerHTML = '<div class="check-head"><h2>' + esc(r.name) + '</h2><button class="x" data-act="check-close" aria-label="Close">×</button></div>' +
      '<p class="muted small">Tick what you have. The rest goes on your shopping list in one tap.</p>' +
      '<ul class="check-list">' + rows.map(function (x) {
        var have = hasIt(x.key), listed = inBasket(x.k);
        return '<li><label class="check"><input type="checkbox" data-act="check-have" data-key="' + esc(x.key) + '"' + (have ? ' checked' : '') + '>' +
          '<span class="what"><span>' + esc(x.text) + '</span>' + (listed && !have ? '<span class="for">On your shopping list</span>' : '') + '</span></label></li>';
      }).join('') + '</ul>' +
      '<div class="check-actions">' +
      (need.length ? '<button class="btn primary" data-act="check-add" data-id="' + r.id + '">Add ' + plural(need.length, 'item') + ' to shopping list</button>'
        : '<span class="muted small">You have everything, or it is on your list.</span>') +
      '<a class="btn ghost" href="#/recipes/' + r.id + '">Open recipe</a></div>';
  }

  /* Dinner flow ------------------------------------------------------- */
  var FLOW = [['', 'Dishes'], ['have', 'What you have'], ['shop', 'Shopping list'], ['cook', 'Cook']];
  function flowNav(cur) {
    return '<nav class="flow" aria-label="Dinner steps">' + FLOW.map(function (f, i) {
      return '<a href="#/dinner' + (f[0] ? '/' + f[0] : '') + '"' + (f[0] === cur ? ' aria-current="step"' : '') + '><span class="n">' + (i + 1) + '</span>' + f[1] + '</a>';
    }).join('') + '</nav>';
  }
  function nextRow(prev, next, nextLabel) {
    return '<div class="next-row">' +
      (prev != null ? '<a class="btn ghost" href="#/dinner' + (prev ? '/' + prev : '') + '">← Back</a>' : '<span></span>') +
      (next != null ? '<a class="btn primary" href="#/dinner/' + next + '">' + nextLabel + ' →</a>' : '<span></span>') + '</div>';
  }
  function dinnerHead(step) {
    var n = state.dinner.items.length;
    var people = state.dinner.people;
    return '<header class="page-head"><h1>' + esc(dinnerName()) + '</h1>' +
      (n ? '<div class="dinner-meta"><span class="stepper"><button data-act="people" data-d="-1" aria-label="Fewer people">−</button><span>' + plural(people, 'person').replace('persons', 'people') + '</span><button data-act="people" data-d="1" aria-label="More people">+</button></span>' +
        '<span class="muted">' + n + (n === 1 ? ' dish' : ' dishes') + ', all ready at the same time</span></div>' : '') + '</header>' + flowNav(step);
  }
  function emptyDinner() {
    return '<div class="empty"><p>No dishes yet. Start from a menu, or add recipes one by one.</p>' +
      '<div class="row" style="justify-content:center">' + C.menus.map(function (m) { return '<button class="btn" data-act="cook-menu" data-id="' + m.id + '">' + esc(m.name) + '</button>'; }).join('') +
      '<a class="btn ghost" href="#/recipes">Browse recipes</a></div></div>';
  }

  function pageDinner(step) {
    var items = state.dinner.items;
    if (step === 'shop' && !items.length) return dinnerHead(step) + emptyDinner();
    if (!items.length) return dinnerHead(step) + emptyDinner();
    if (step === 'have') return dinnerHead(step) + stepHave(items);
    if (step === 'shop') return dinnerHead(step) + stepShop(items);
    if (step === 'cook') return dinnerHead(step) + stepCook(items);
    return dinnerHead('') + stepDishes(items);
  }

  function stepDishes(items) {
    var list = items.map(function (it) {
      var r = recipeById[it.id];
      return '<li><span class="name"><i class="dot" style="--c:' + colorVar(r) + '"></i><a href="#/recipes/' + r.id + '">' + esc(r.name) + '</a></span>' +
        (r.batch ? '<span class="muted small">Makes ' + esc(r.yields || plural(r.servings, 'serving')) + '</span>' : '') +
        '<button class="btn ghost small" data-act="remove" data-id="' + r.id + '">Remove</button></li>';
    }).join('');
    var others = C.recipes.filter(function (r) { return !inDinner(r.id); });
    var sched = scheduleFor(items);
    return '<div class="stats">' + stat(fmtMin(sched.total), 'Start to table') + stat(fmtMin(sched.handsOn), 'Hands-on') + '</div>' +
      '<ul class="dish-list">' + list + '</ul>' +
      (others.length ? '<section class="section"><h2>Add a dish</h2><div class="chips">' + others.map(function (r) {
        return '<button class="chip" data-act="add" data-id="' + r.id + '">+ ' + esc(r.name) + '</button>';
      }).join('') + '</div></section>' : '') +
      nextRow(null, 'have', 'What do you have');
  }
  function stat(v, k) { return '<div class="stat"><div class="v">' + v + '</div><div class="k">' + k + '</div></div>'; }

  function stepHave(items) {
    var need = neededIngredients(items).filter(function (e) { return e.key !== 'water'; });
    var groups = byAisle(need.map(function (e) {
      return { e: e, aisle: (C.pantry[e.key] || {}).aisle || 'Other' };
    }));
    var missing = need.filter(function (e) { return !state.have.has(e.key); }).length;
    return '<p class="lede" style="margin-bottom:20px;color:var(--ink-2)">Tick everything you already have at home. The rest goes on the shopping list.</p>' +
      '<div class="row" style="margin-bottom:18px"><span class="muted small" id="have-count">' + plural(missing, 'thing') + ' to buy</span><span class="spacer"></span>' +
      '<button class="btn ghost small" data-act="have-all">I have everything</button><button class="btn ghost small" data-act="have-none">Clear</button></div>' +
      '<div class="checklist cols">' + groups.map(function (g) {
        return '<div class="aisle"><h3>' + g.aisle + '</h3>' + g.items.map(function (x) {
          var e = x.e, line = shopLine(e);
          var has = state.have.has(e.key);
          return '<label class="check"><input type="checkbox" data-act="have-check" data-key="' + esc(e.key) + '"' + (has ? ' checked' : '') + '>' +
            '<span class="what"><span>' + esc(line.text) + '</span><span class="for">' + esc(e.recipes.map(function (r) { return r.name; }).join(', ')) + '</span></span></label>';
        }).join('') + '</div>';
      }).join('') + '</div>' +
      nextRow('', 'shop', 'Shopping list');
  }

  function shoppingList(items) {
    var need = neededIngredients(items).filter(function (e) { return e.key !== 'water' && !state.have.has(e.key); });
    return byAisle(need.map(function (e) { var l = shopLine(e); return { key: e.key, text: l.text, aisle: l.aisle }; }));
  }
  // One "- item" per line, nothing else: pastes straight into a list in Notes
  function shoppingText(items) {
    var lines = [];
    shoppingList(items).forEach(function (g) {
      g.items.forEach(function (x) { lines.push('- ' + x.text); });
    });
    return lines.join('\n');
  }

  function stepShop(items) {
    var groups = shoppingList(items);
    if (!groups.length) {
      return '<div class="empty"><p>You have everything. Nothing to buy.</p><a class="btn primary" href="#/dinner/cook">Start cooking →</a></div>' + nextRow('have', null);
    }
    var count = groups.reduce(function (a, g) { return a + g.items.length; }, 0);
    return '<div class="row" style="margin-bottom:20px"><span class="muted">' + plural(count, 'item') + '</span><span class="spacer"></span>' +
      '<button class="btn primary" data-act="copy-list">Copy</button>' +
      (navigator.share ? '<button class="btn" data-act="share-list">Share…</button>' : '') + '</div>' +
      '<div class="checklist cols">' + groups.map(function (g) {
        return '<div class="aisle"><h3>' + g.aisle + '</h3>' + g.items.map(function (x) {
          var b = state.bought.has(x.key);
          return '<label class="check' + (b ? ' done' : '') + '"><input type="checkbox" data-act="bought" data-key="' + esc(x.key) + '"' + (b ? ' checked' : '') + '>' +
            '<span class="what"><span>' + esc(x.text) + '</span></span></label>';
        }).join('') + '</div>';
      }).join('') + '</div>' +
      '<section class="section no-print"><h2>As text</h2><p class="muted small" style="margin:-8px 0 12px">What <b>Copy</b> puts on your clipboard, ready to paste into a note.</p><div class="copy-box">' + esc(shoppingText(items)) + '</div></section>' +
      nextRow('have', 'cook', 'Cook');
  }

  function stepCook(items) {
    var sched = scheduleFor(items);
    var serveAt = parseClock(state.dinnerAt);
    var startClock = serveAt == null ? null : serveAt - sched.total;
    function when(t) { return startClock == null ? '+' + t + ' min' : clock(startClock, t); }
    var run = sched.steps.map(function (s) {
      return stepRow({ scope: 'dinner', key: s.uid, when: when(s.start), title: s.title, dur: s.duration,
        text: stepText(s.recipe, s.text, factorOf(s.recipe, s.servings)), done: state.done.has(s.uid),
        sub: '<span class="sub"><i class="dot" style="--c:' + colorVar(s.recipe) + '"></i>' + esc(s.recipe.name) + '</span>' });
    }).join('');
    return '<div class="stats">' +
      '<div class="stat"><div class="k" style="margin-bottom:6px">Dinner at</div><input class="time-input" type="time" id="dinner-at" value="' + esc(state.dinnerAt) + '"></div>' +
      stat(startClock == null ? fmtMin(sched.total) : clock(startClock, 0), startClock == null ? 'Start to table' : 'Start cooking') +
      stat(fmtMin(sched.handsOn), 'Hands-on') +
      '<span class="spacer"></span>' + cookTools() + '<button class="btn ghost small" data-act="print">Print</button></div>' +
      '<section><h2 style="margin-bottom:6px">Kitchen score</h2><p class="muted small" style="margin-bottom:14px">Every lane is a piece of kitchen kit. Read top to bottom. Tap a block for the whole step.</p>' +
      renderScore(sched, startClock, state.done) + '</section>' +
      '<section class="section" style="margin-top:28px"><div class="row" style="margin-bottom:14px"><h2>Step by step</h2><span class="spacer"></span>' +
      '<button class="linkish" data-act="done-reset"' + (state.done.size ? '' : ' hidden') + '>Clear ticks</button></div>' +
      '<p class="muted small" style="margin:-6px 0 12px">Tap a step when it\'s done.</p>' +
      '<ol class="steps">' + run + '</ol></section>' +
      nextRow('shop', null);
  }

  function notFound() {
    return '<div class="page-head"><h1>Not found</h1><p class="lede"><a href="#/">Back home</a></p></div>';
  }

  /* ------------------------------------------------------------------ */
  /* Router                                                               */
  /* ------------------------------------------------------------------ */
  function render(keepScroll) {
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    var page = parts[0] || '', arg = parts[1] || '', sub = parts[2] || '';
    var html, nav = page;
    if (page === '') html = pageHome();
    else if (page === 'inspire') html = pageInspire();
    else if (page === 'recipes' && arg) { html = pageRecipe(arg, sub); }
    else if (page === 'recipes') html = pageRecipes();
    else if (page === 'menu') { html = pageMenu(arg); nav = ''; }
    else if (page === 'dinner') html = pageDinner(arg);
    else html = notFound();

    var y = window.scrollY;
    app.classList.toggle('bleed', page === '');
    app.innerHTML = html;
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    updateDinnerCount();
    var titles = { '': 'Hygge & Mums', inspire: 'Inspire', recipes: 'Recipes', dinner: 'Dinner', menu: 'Menu' };
    if (page === 'recipes' && recipeById[arg]) document.title = recipeById[arg].name;
    else document.title = titles[page] || 'Hygge & Mums';
    if (keepScroll) window.scrollTo(0, y);
    fitScores();
    renderPocket();
    watchFeed();
  }
  function updateDinnerCount() {
    var cnt = document.getElementById('dinner-count');
    cnt.hidden = !state.dinner.items.length;
    cnt.textContent = state.dinner.items.length;
  }

  function routeBase() { return location.hash.replace(/^#\/?/, '').split('/').slice(0, 2).join('/'); }
  var lastBase = routeBase();
  window.addEventListener('hashchange', function () {
    scheduleCache = {};
    var base = routeBase(), sameRecipe = base === lastBase && /^recipes\/./.test(base);
    if (!sameRecipe) { state.pocket = false; state.insp.pick = null; }
    lastBase = base;
    render(sameRecipe);              // switching tabs keeps your place
    if (!sameRecipe) window.scrollTo(0, 0);
  });

  /* ------------------------------------------------------------------ */
  /* Events                                                               */
  /* ------------------------------------------------------------------ */
  function rerender() { scheduleCache = {}; render(true); }

  app.addEventListener('input', function (e) {
    if (e.target.id === 'rsearch') { state.rf.q = e.target.value; refreshRecipes(); }
    if (e.target.id === 'ing-q') { state.insp.q = e.target.value; document.getElementById('ing-chips').innerHTML = ingChips(); }
  });

  app.addEventListener('change', function (e) {
    var t = e.target, act = t.getAttribute('data-act'), key = t.getAttribute('data-key');
    if (t.id === 'dinner-at') { state.dinnerAt = t.value; save(); rerender(); return; }
    if (act === 'have-check') { t.checked ? state.have.add(key) : state.have.delete(key); save(); rerender(); }
    if (act === 'check-have') {
      if (t.checked) { state.have.add(key); state.insp.no.delete(key); } else { state.have.delete(key); state.insp.no.add(key); }
      save(); renderCheck();
    }
    if (act === 'bought') { t.checked ? state.bought.add(key) : state.bought.delete(key); save(); t.closest('.check').classList.toggle('done', t.checked); }
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePocket(); });
  // a tap anywhere outside the widget closes its panel
  document.addEventListener('click', function (e) { if (state.pocket && !e.target.closest('#pocket')) closePocket(); });

  pocketEl.addEventListener('click', function (e) {
    e.stopPropagation();   // the panel redraws itself, so don't let the outside-click check see this tap
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act'), key = el.getAttribute('data-key');
    if (act === 'pocket-toggle') { if (state.pocket) closePocket(); else openPocket(); return; }
    if (act === 'pocket-tab') { state.pocketTab = key; renderPocket(); return; }
    if (act === 'basket-copy') {
      var txt = basketText(), ok = function () { toast('Shopping list copied'); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, function () { fallbackCopy(txt); ok(); });
      else { fallbackCopy(txt); ok(); }
      return;
    }
    if (act === 'basket-remove') state.basket = state.basket.filter(function (b) { return b.k !== key; });
    if (act === 'basket-clear') state.basket = [];
    save(); renderPocket(); syncPlus();
  });

  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'INPUT') return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id'), key = el.getAttribute('data-key');

    switch (act) {
      case 'text-size':
        state.textSize = key; store.set('textSize', key); applyTextSize(); syncCookTools(); fitScores(); break;
      case 'wake':
        setWake(!wake.on); break;
      case 'add':
      case 'remove':
        if (act === 'add') { addToDinner(id); toast(recipeById[id].name + ' added to dinner'); } else removeFromDinner(id);
        if (el.classList.contains('swatch-add')) {
          var on = act === 'add';
          el.classList.toggle('on', on); el.setAttribute('data-act', on ? 'remove' : 'add'); el.textContent = on ? '✓ Dinner' : '+ Dinner';
          updateDinnerCount();
        } else rerender();
        break;
      case 'rf': {
        var g = el.getAttribute('data-group'), set = state.rf[g];
        if (set.has(key)) set.delete(key); else set.add(key);
        refreshRecipes(); break;
      }
      case 'rf-clear':
        state.rf.cuisine.clear(); state.rf.cat.clear(); state.rf.q = '';
        var rs = document.getElementById('rsearch'); if (rs) rs.value = '';
        refreshRecipes(); break;
      case 'cook-menu':
        if (state.dinner.menuId !== id) loadMenu(id);
        location.hash = '#/dinner/have'; break;
      case 'serv': {
        var d = +el.getAttribute('data-d'), it = dinnerItem(id), r = recipeById[id];
        var cur = it ? it.servings : (state.servings[id] || r.servings);
        var nv = Math.max(1, Math.min(24, cur + d));
        if (it && !r.batch) setPeople(nv);
        else if (it) { it.servings = nv; save(); }
        else state.servings[id] = nv;
        rerender(); break;
      }
      case 'people':
        setPeople(state.dinner.people + (+el.getAttribute('data-d'))); rerender(); break;
      case 'type':
        if (state.insp.types.has(key)) state.insp.types.delete(key); else state.insp.types.add(key);
        refreshInspire(); break;
      case 'ing':
        if (state.insp.ings.has(key)) state.insp.ings.delete(key); else { state.insp.ings.add(key); state.insp.q = ''; var iq = document.getElementById('ing-q'); if (iq) iq.value = ''; }
        refreshInspire(); renderCheck(); break;
      case 'insp-clear':
        state.insp.types.clear(); state.insp.ings.clear(); state.insp.no.clear(); state.insp.q = ''; state.insp.pick = null; rerender(); break;
      case 'check-open':
        state.insp.pick = id; renderCheck(); break;
      case 'check-close':
        state.insp.pick = null; renderCheck(); break;
      case 'check-add': {
        var rc = recipeById[id];
        checkMissing(rc).forEach(function (x) {
          if (!hasIt(x.key) && !inBasket(x.k)) state.basket.push({ k: x.k, recipe: rc.id, text: x.text });
        });
        save(); renderPocket(); renderCheck(); toast('Added to your shopping list'); break;
      }
      case 'step-done': {
        var scope = el.getAttribute('data-scope'), set = doneSetFor(scope), now = !set.has(key);
        if (now) set.add(key); else set.delete(key);
        save();
        var row = el.closest('.step-row');
        row.classList.toggle('done', now);
        el.setAttribute('aria-pressed', now);
        row.querySelector('.mark').textContent = now ? '✓' : (scope === 'solo' ? String(Array.prototype.indexOf.call(row.parentNode.children, row) + 1) : '');
        app.querySelectorAll('.blk[data-uid="' + key.replace(/"/g, '') + '"]').forEach(function (b) { b.classList.toggle('done', now); });
        var reset = app.querySelector(scope === 'solo' ? '[data-act="solo-reset"]' : '[data-act="done-reset"]');
        if (reset) reset.hidden = !set.size || (scope === 'solo' && !app.querySelector('.step-row.done'));
        break;
      }
      case 'solo-reset': {
        var rr = recipeById[id];
        rr.steps.forEach(function (st) { state.soloDone.delete(rr.id + ':' + st.id); });
        save(); rerender(); break;
      }
      case 'have-all':
        neededIngredients(state.dinner.items).forEach(function (x) { state.have.add(x.key); }); save(); rerender(); break;
      case 'have-none':
        neededIngredients(state.dinner.items).forEach(function (x) { if (!(C.pantry[x.key] || {}).staple) state.have.delete(x.key); }); save(); rerender(); break;
      case 'copy-list': {
        var text = shoppingText(state.dinner.items);
        var done = function () { toast('Shopping list copied'); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
        else { fallbackCopy(text); done(); }
        break;
      }
      case 'share-list':
        navigator.share({ title: 'Shopping list', text: shoppingText(state.dinner.items) }).catch(function () {}); break;
      case 'done-reset':
        state.done.clear(); save(); rerender(); break;
      case 'print':
        window.print(); break;
      case 'blk':
        el.classList.toggle('open'); break;
      case 'basket': {
        var rec = recipeById[id], idx = +el.getAttribute('data-i'), bk = basketKey(rec, idx);
        if (inBasket(bk)) state.basket = state.basket.filter(function (b) { return b.k !== bk; });
        else state.basket.push({ k: bk, recipe: rec.id, text: fmtIng(rec.ingredients[idx], factorOf(rec, recipeServings(rec)), false) });
        save(); syncPlus(); renderPocket(); break;
      }
      case 'basket-all': {
        var ra = recipeById[id], fa = factorOf(ra, recipeServings(ra));
        ra.ingredients.forEach(function (ing, i) {
          var k2 = basketKey(ra, i);
          if (!inBasket(k2) && !(C.pantry[ing.key] || {}).staple) state.basket.push({ k: k2, recipe: ra.id, text: fmtIng(ing, fa, false) });
        });
        save(); syncPlus(); renderPocket(); toast('Added to your shopping list'); break;
      }
    }
  });

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0'; ta.style.fontSize = '16px'; // 16px: no zoom on iOS
    document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
    try { document.execCommand('copy'); } catch (err) { /* ignore */ }
    document.body.removeChild(ta);
  }

  applyTextSize();
  render(false);
})();
