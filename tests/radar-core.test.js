'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const core = require('../radar-core.js');

test('verdict thresholds include both boundaries', () => {
  assert.equal(core.verdict(18), 'Learn now');
  assert.equal(core.verdict(17), 'Learn later');
  assert.equal(core.verdict(13), 'Learn later');
  assert.equal(core.verdict(12), 'Watch');
  assert.equal(core.verdict(7), 'Watch');
  assert.equal(core.verdict(6), 'Ignore');
});

test('score formula applies role, demand, maturity and effort', () => {
  const topic = {
    id:'test', demand:4, maturity:'Established', effort:'Medium',
    w:{dm:5}
  };
  assert.equal(core.scoreTopic(topic,'dm').score, 20);
});

test('scored sorts by descending score', () => {
  const topics = [
    {id:'low',demand:1,maturity:'Experimental',effort:'High',w:{dm:1}},
    {id:'high',demand:5,maturity:'Standard',effort:'Low',w:{dm:5}}
  ];
  assert.deepEqual(core.scored(topics,'dm').map(topic => topic.id), ['high','low']);
});

test('roadmap skips high-effort topics for juniors in first two phases', () => {
  const list = [
    {id:'method',cat:'Standards & methods',score:20,effort:'Medium'},
    {id:'high',cat:'Automation & coding',score:19,effort:'High'},
    {id:'skill',cat:'Automation & coding',score:18,effort:'Medium'}
  ];
  const phases = core.roadmap(list,{level:'junior',goal:'grow'});
  assert.equal(phases[0].s.id,'skill');
  assert.equal(phases[0].m.id,'method');
  assert.equal(phases[1].s, undefined);
  assert.equal(phases[2].s.id,'high');
});
