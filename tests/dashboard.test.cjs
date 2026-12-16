const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function dashboard() {
  const calculations = {};
  const views = {};
  const sum = (rows, value) => rows.reduce((total, row) => total + value(row), 0);
  const context = vm.createContext({
    window: {},
    document: {querySelectorAll: () => [], querySelector: () => null},
    clearInterval() {},
    setInterval() {},
    d3: {sum, mean: (rows, value) => sum(rows, value) / rows.length,
         utcFormat: () => date => date.toISOString()},
    dash: {
      calc(name, spec) { calculations[name] = spec.fn; },
      draw(name, render) { views[name] = render; },
      onData() {}
    }
  });
  const read = file => fs.readFileSync(path.join(__dirname, '../dashboard', file), 'utf8');
  // Classic scripts share one global scope in the browser.
  for (const match of read('index.html').matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    vm.runInContext(match[1], context);
  }
  vm.runInContext(read('live.js'), context);
  return {calculations, views, dash: context.dash};
}

test('scores originals only and picks the earliest open deadline', () => {
  const {calculations} = dashboard();
  const entries = calculations.score_entries([
    {id: 1, outcome_3m: 1, p3: 95, closes_3m: '2026-01-01'},
    {id: 2, outcome_3m: 0, p3: 10},
    {id: 3, closes_3m: '2027-04-01'},
    {id: 4, closes_3m: '2027-02-01'}
  ], [
    {id: 1, date: '2025-12-20', p3: 95},
    {id: 1, date: '2025-12-01', p3: 20}
  ]);
  const scores = calculations.scoring(entries);
  assert.equal(scores[0].unscored, 1);
  assert.equal(calculations.accuracy(scores, [])[0].brier, 0.64);
  assert.equal(calculations.scoring_next(scores)[0].date, '2027-02-01');
});

test('valid zero is scored and malformed originals are excluded', () => {
  const {calculations} = dashboard();
  for (const p3 of [0, null, '', 101, -1, 'unknown']) {
    const [entry] = calculations.score_entries(
      [{id: 1, outcome_3m: 0}], [{id: 1, date: '2026-01-01', p3}]);
    assert.equal(entry.brier, p3 === 0 ? 0 : null);
  }
});

test('traffic status distinguishes delayed updates from failed collection', () => {
  const {dash, views} = dashboard();
  const feed = {kind: 'feed', box: 'ais', status: 'ok'};
  dash.data = id => ({status: 'ok', data: id === 'traffic_boxes' ? [feed] : []});
  const element = {style: {}};
  const minutesAgo = minutes => new Date(Date.now() - minutes * 60000).toISOString();
  feed.at = minutesAgo(89);
  views.trafficage(element);
  assert.match(element.textContent, /Traffic updated/);
  feed.at = minutesAgo(91);
  views.livestat(element);
  assert.match(element.textContent, /0 of 1 feeds current · 1 stale/);
  feed.status = 'failed';
  feed.last_success = minutesAgo(60);
  views.trafficage(element);
  assert.match(element.textContent, /Traffic offline/);
  assert.ok(element.textContent.includes(feed.last_success));
});
