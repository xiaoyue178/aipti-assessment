import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist/pages');
for (const name of ['model.js', 'questions.js', 'assessment.js']) {
  assert.deepEqual(await readFile(resolve(output, 'engine', name)),
    await readFile(resolve(root, 'server', name)), `Scoring source changed: ${name}`);
}
const html = await readFile(resolve(output, 'index.html'), 'utf8');
assert(!/(?:src|href)=["']\//.test(html), 'Assets must work under a repository subdirectory.');
const css = await readFile(resolve(output, 'assets/style.css'), 'utf8');
assert(!/url\(["']?\//.test(css), 'CSS assets must use relative URLs.');
const app = await readFile(resolve(output, 'assets/app.js'), 'utf8');
assert(!app.includes('fetch('), 'Pages build must calculate results without HTTP API calls.');
assert(!html.includes('https://'), 'No externally hosted runtime resources.');
assert.equal((await readdir(output)).includes('server'), false);
const {requestAssessment} = await import(pathToFileURL(resolve(output, 'assets/static-client.js')));
assert.equal((await requestAssessment('/api/config')).profiles.length, 8);
assert.equal((await requestAssessment('/api/assessment-sessions', {})).questions.length, 36);
console.log('Pages artifact validated: original engine, relative assets, no scoring service.');
