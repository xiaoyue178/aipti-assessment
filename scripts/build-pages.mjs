import assert from 'node:assert/strict';
import {cp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist/pages');
await rm(output, {recursive: true, force: true});
await cp(resolve(root, 'web'), output, {recursive: true});
await mkdir(resolve(output, 'engine'), {recursive: true});
for (const name of ['model.js', 'questions.js', 'assessment.js']) {
  // Copy byte-for-byte. Both hosting versions share the same scoring rules.
  await cp(resolve(root, 'server', name), resolve(output, 'engine', name));
}

const appPath = resolve(output, 'assets/app.js');
let app = await readFile(appPath, 'utf8');
const apiFunction = /^async function api\(path,data\)\{[^\n]+\}$/m;
assert.equal((app.match(new RegExp(apiFunction.source, 'gm')) || []).length, 1,
  'Expected exactly one HTTP adapter; review the Pages build after changing it.');
app = "import {requestAssessment} from './static-client.js';\n" +
  app.replace(apiFunction, 'async function api(path,data){return requestAssessment(path,data);}');
assert(!app.includes('fetch('), 'Pages app must not depend on a scoring server.');
await writeFile(appPath, app);

const htmlPath = resolve(output, 'index.html');
const html = (await readFile(htmlPath, 'utf8')).replaceAll('="/assets/', '="./assets/');
await writeFile(htmlPath, html);
const cssPath = resolve(output, 'assets/style.css');
const css = (await readFile(cssPath, 'utf8')).replaceAll("url('/assets/", "url('./");
await writeFile(cssPath, css);
await writeFile(resolve(output, '.nojekyll'), '');
console.log('Built static Pages site at dist/pages; original scoring modules copied unchanged.');
