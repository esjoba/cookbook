/*
  Kitchen-score scheduler.

  Every dish is aimed to be ready at the same moment (serving time). Steps are
  placed backwards from there, as late as possible, while respecting:
    - order inside a recipe ("after"), and across dishes ("recipe:step") when both are on the menu
    - equipment: each pan/oven/board can hold one step at a time
    - your hands: one 'full' step at a time, plus one 'light' step alongside
  Steps whose result keeps (prep, dips, anything with a long `holds`) are then
  pulled as early as possible, so the work bunches up front and the last
  stretch before serving stays calm.
*/
(function () {
  var LOAD = { full: 2, light: 1, none: 0 };
  var CAP = 3; // full + light together is fine; two full steps are not

  function buildSchedule(items, equipment) {
    var steps = [];
    items.forEach(function (item, ri) {
      item.recipe.steps.forEach(function (s) {
        steps.push(Object.assign({}, s, {
          uid: item.recipe.id + ':' + s.id,
          recipe: item.recipe,
          ri: ri,
          servings: item.servings,
          vesselKey: item.recipe.id + ':' + (s.vessel || s.equipment),
          load: LOAD[s.hands || 'none'],
          succ: [], pred: [], placed: false
        }));
      });
    });
    if (!steps.length) return { steps: [], total: 0, handsOn: 0, free: [], lanes: [] };

    var byUid = {};
    steps.forEach(function (s) { byUid[s.uid] = s; });
    steps.forEach(function (s) {
      (s.after || []).forEach(function (a) {
        // 'other-recipe:step' waits for a step of another dish, when that dish is on the menu
        var cross = a.indexOf(':') > 0;
        var p = byUid[cross ? a : s.recipe.id + ':' + a];
        if (!p && cross) return;
        if (!p) throw new Error('Unknown step "' + a + '" in ' + s.recipe.id);
        p.succ.push(s); s.pred.push(p);
      });
    });

    function head(s) {
      if (s._head == null) s._head = s.duration + Math.max.apply(null, [0].concat(s.pred.map(head)));
      return s._head;
    }
    steps.forEach(head);

    function holdOf(s) {
      if (s.holds != null) return s.holds;
      return (s.equipment === 'board' || s.equipment === 'counter') ? Infinity : 0;
    }

    var placed = [];
    var vesselInst = {};

    function handsOk(start, end, load, self) {
      if (!load) return true;
      var ov = placed.filter(function (p) { return p !== self && p.load && p.start < end && p.end > start; });
      if (!ov.length) return true;
      var pts = [start].concat(ov.map(function (p) { return p.start; }).filter(function (t) { return t > start && t < end; }));
      return pts.every(function (t) {
        var sum = ov.reduce(function (a, p) { return a + (p.start <= t && p.end > t ? p.load : 0); }, 0);
        return sum + load <= CAP;
      });
    }
    function instFree(eq, inst, start, end, self) {
      return !placed.some(function (p) {
        return p !== self && p.equipment === eq && p.instance === inst && p.start < end && p.end > start;
      });
    }
    function pickInst(s, start, end, anyInst) {
      var fixed = vesselInst[s.vesselKey];
      if (fixed != null && instFree(s.equipment, fixed, start, end, s)) return fixed;
      if (fixed != null && !anyInst) return null;
      var count = (equipment[s.equipment] || { count: 1 }).count;
      for (var i = 0; i < count; i++) if (instFree(s.equipment, i, start, end, s)) return i;
      return null;
    }

    // 1. Backward pass
    var remaining = steps.slice();
    while (remaining.length) {
      var best = null, bestKey = -Infinity;
      remaining.forEach(function (s) {
        if (!s.succ.every(function (x) { return x.placed; })) return;
        s.latest = s.succ.length ? Math.min.apply(null, s.succ.map(function (x) { return x.start; })) : 0;
        // things that keep can yield to things that must be eaten hot
        var key = s.latest - Math.min(holdOf(s), 30);
        if (!best || key > bestKey || (key === bestKey && s._head > best._head)) { best = s; bestKey = key; }
      });
      placeBackward(best);
      remaining.splice(remaining.indexOf(best), 1);
    }

    function placeBackward(s) {
      for (var end = s.latest, g = 0; g < 5000; g++, end--) {
        var start = end - s.duration;
        if (!handsOk(start, end, s.load, s)) continue;
        var inst = pickInst(s, start, end);
        if (inst == null) continue;
        s.start = start; s.end = end; s.instance = inst; s.placed = true;
        placed.push(s);
        if (vesselInst[s.vesselKey] == null) vesselInst[s.vesselKey] = inst;
        return;
      }
      throw new Error('Could not place ' + s.uid);
    }

    // 2. Pull work that keeps to the front
    var minStart = Math.min.apply(null, steps.map(function (s) { return s.start; }));
    steps.filter(function (s) { return holdOf(s) >= 60; })
      .sort(function (a, b) { return a.start - b.start; })
      .forEach(function (s) {
        var from = Math.max.apply(null, [minStart].concat(s.pred.map(function (p) { return p.end; })));
        var succStart = s.succ.length ? Math.min.apply(null, s.succ.map(function (x) { return x.start; })) : 0;
        var lowestEnd = succStart - holdOf(s);
        for (var start = from; start < s.start; start++) {
          var end = start + s.duration;
          if (end < lowestEnd) continue;
          if (!handsOk(start, end, s.load, s)) continue;
          // a bowl on the counter or a spot on the board can be any free one
          var inst = pickInst(s, start, end, s.equipment === 'counter' || s.equipment === 'board');
          if (inst == null) continue;
          s.start = start; s.end = end; s.instance = inst;
          break;
        }
      });

    // 3. Normalise to start at 0
    minStart = Math.min.apply(null, steps.map(function (s) { return s.start; }));
    steps.forEach(function (s) { s.start -= minStart; s.end -= minStart; });
    var total = Math.max.apply(null, steps.map(function (s) { return s.end; }));

    // waits: how long a result sits before it is used
    steps.forEach(function (s) {
      var next = s.succ.length ? Math.min.apply(null, s.succ.map(function (x) { return x.start; })) : total;
      s.wait = next - s.end;
      s.waitTooLong = s.wait > holdOf(s) + 2;
    });

    // hands-on minutes and free stretches
    var handsOn = 0, free = [], runStart = null;
    for (var t = 0; t <= total; t++) {
      var busy = t < total && steps.some(function (s) { return s.load && s.start <= t && s.end > t; });
      if (busy) handsOn++;
      if (!busy && t < total) { if (runStart == null) runStart = t; }
      else if (runStart != null) { if (t - runStart >= 8) free.push({ start: runStart, end: t }); runStart = null; }
    }

    // lanes: one per piece of equipment in use, numbered when there are several
    var laneMap = {};
    steps.forEach(function (s) {
      var k = s.equipment + '#' + s.instance;
      if (!laneMap[k]) laneMap[k] = { key: k, equipment: s.equipment, instance: s.instance, first: s.start };
      laneMap[k].first = Math.min(laneMap[k].first, s.start);
    });
    var lanes = Object.keys(laneMap).map(function (k) { return laneMap[k]; });
    lanes.sort(function (a, b) {
      var oa = (equipment[a.equipment] || {}).order || 0, ob = (equipment[b.equipment] || {}).order || 0;
      return oa - ob || a.first - b.first;
    });
    var perEq = {};
    lanes.forEach(function (l) { perEq[l.equipment] = (perEq[l.equipment] || 0) + 1; });
    var seen = {};
    lanes.forEach(function (l) {
      seen[l.equipment] = (seen[l.equipment] || 0) + 1;
      var label = (equipment[l.equipment] || { label: l.equipment }).label;
      l.label = perEq[l.equipment] > 1 ? label + ' ' + seen[l.equipment] : label;
    });
    steps.forEach(function (s) { s.lane = laneMap[s.equipment + '#' + s.instance]; });

    steps.sort(function (a, b) { return a.start - b.start || a.lane.label.localeCompare(b.lane.label); });
    return { steps: steps, total: total, handsOn: handsOn, free: free, lanes: lanes };
  }

  window.buildSchedule = buildSchedule;
})();
