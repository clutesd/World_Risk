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

test('expired risks and missing values cannot create headline estimates', () => {
  const {calculations} = dashboard();
  const risk = {kind:'risk', impact:5, p3:85, p12:90, closes_3m:'2001-02-01'};
  assert.equal(calculations.top_risk([risk]).length, 0);
  assert.equal(calculations.expected_events([risk])[0].next3, 0);
  assert.equal(calculations.expected_events([{...risk, p12:null}])[0].next12, null);
  assert.equal(calculations.market_gap([{p3:null, market_p3:40}])[0].gap3, null);
});

test('post-resolution entries cannot be scored and string outcomes resolve', () => {
  const {calculations} = dashboard();
  const [entry] = calculations.score_entries(
    [{id:1, outcome_3m:'0', resolved_3m_on:'2026-02-01'}],
    [{id:1, date:'2026-02-02', p3:0}]);
  assert.equal(entry.outcome, 0);
  assert.equal(entry.brier, null);
});

test('only dated evidence available at assessment affects corroboration', () => {
  const {calculations} = dashboard();
  const [row] = calculations.evidence_quality([{id:'a',as_of:'2026-01-01'}], [
    {hotspot:'a',date:'2026-01-01',grade:'A',corroborated:'false'},
    {hotspot:'a',date:'2026-01-02',grade:'A',corroborated:true}
  ]);
  assert.equal(row.readings, 1);
  assert.equal(row.quality, 64);
});

test('a future window cannot lead the report or accept a pre-window score', () => {
  const {calculations} = dashboard();
  const rows = [{id: 1, kind:'risk', window_open:'2099-01-01', p3:90}];
  assert.equal(calculations.top_risk(rows).length, 0);
  const log = [{id:1, date:'2026-01-01', p3:90}];
  assert.equal(calculations.score_entries(rows, log)[0].original, null);
});
