import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {dimensions} from '../server/model.js';
import {VERSION, publicConfig} from '../server/assessment.js';
import {handleApi} from '../server/handler.js';

// Exercise the published artifact, including its browser adapter and copied engine.
await import('../scripts/build-pages.mjs');
const {requestAssessment} = await import('../dist/pages/assets/static-client.js');
const all = n => Object.fromEntries(Array.from({length:36}, (_, i) => [i + 1, n]));
const payload = (answers, extra = {}) => ({version: VERSION, role: 0, answers, ...extra});
async function compare(body) {
  const response = await handleApi(new Request('https://example.test/api/assessment/submit', {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body),
  }));
  const expected = {...await response.json(), httpStatus: response.status};
  assert.deepEqual(await requestAssessment('/api/assessment/submit', body), expected);
}

test('Pages results match original HTTP engine for 1,041 answer sets, with and without confirmation', async () => {
  const cases = Array.from({length:5}, (_, i) => all(i));
  for (let i = 0; i < 8; i++) {
    const answers = all(2);
    dimensions[i].ids.forEach(id => { answers[id] = 0; });
    cases.push(answers);
    for (let j = i + 1; j < 8; j++) {
      const tied = {...answers};
      dimensions[j].ids.forEach(id => { tied[id] = 0; });
      cases.push(tied);
    }
  }
  let seed = 0x41315054;
  const random = () => {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return (seed >>> 0) % 5;
  };
  for (let i = 0; i < 1000; i++) {
    cases.push(Object.fromEntries(Array.from({length:36}, (_, j) => [j + 1, random()])));
  }
  assert.equal(cases.length, 1041);
  for (const [i, answers] of cases.entries()) {
    for (const confirmed of [false, true]) {
      await compare(payload(answers, {role: i % 5, confirmed}));
    }
  }
});

test('Pages retains original validation and rejects incomplete or invalid answers', async () => {
  const missing = all(2); delete missing[3];
  for (const body of [null, [], {}, payload(missing), payload({...all(2), 1:5}),
    payload({...all(2), 37:0}), payload(all(2), {version:'old'}),
    payload(all(2), {role:9}), payload(all(4), {primary:0, scores:[10,10]})]) {
    await compare(body);
  }
});

test('Pages configuration and randomized sessions preserve isolated JSON data', async () => {
  assert.deepEqual(await requestAssessment('/api/config'), {...publicConfig(), httpStatus:200});
  const config = await requestAssessment('/api/config');
  config.profiles[0].name = 'changed';
  assert.notEqual((await requestAssessment('/api/config')).profiles[0].name, 'changed');
  const one = await requestAssessment('/api/assessment-sessions', {});
  const two = await requestAssessment('/api/assessment-sessions', {});
  assert.notEqual(one.session_id, two.session_id);
  assert.equal(new Set(one.order).size, 36);
  one.questions[0].options[0] = 'changed';
  assert.notEqual(two.questions[0].options[0], 'changed');
  for (const session of [one, two]) {
    for (const order of Object.values(session.option_order)) {
      assert.deepEqual([...order].sort(), [0,1,2,3,4]);
    }
  }
});

test('Pages ships byte-identical scoring modules and subdirectory-compatible local assets', async () => {
  for (const name of ['model.js', 'questions.js', 'assessment.js']) {
    assert.deepEqual(await readFile(new URL('../server/' + name, import.meta.url)),
      await readFile(new URL('../dist/pages/engine/' + name, import.meta.url)));
  }
  await import('../scripts/validate-pages.mjs');
});
