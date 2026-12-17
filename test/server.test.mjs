import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

let child;
let origin;

async function start() {
  child = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('../', import.meta.url),
    env: {...process.env, PORT: '0'},
    stdio: ['ignore', 'pipe', 'inherit']
  });
  for await (const chunk of child.stdout) {
    const match = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/);
    if (match) {
      origin = match[0];
      return;
    }
  }
  throw new Error('Server exited before listening.');
}

async function stop() {
  if (child.kill()) await once(child, 'exit');
}

before(start);
after(stop);

async function api(path, status = 200, method = 'GET') {
  const response = await fetch(origin + path, {method});
  assert.equal(response.status, status, method + ' ' + path);
  assert.match(response.headers.get('content-type'), /^application\/json/);
  const body = await response.json();
  if (status >= 400) assert.ok(body.error);
  return body;
}

test('health check', async () => {
  assert.deepEqual(await api('/api/health'), {status: 'ok'});
});

test('metadata describes the running service and browser storage', async () => {
  assert.deepEqual(await api('/api/info'), {
    application: 'Waymark', runtime: 'Node.js', framework: 'Express',
    storage: 'localStorage', status: 'online'
  });
});

test('version matches package.json', async () => {
  assert.deepEqual(await api('/api/version'), {version: '1.0.0'});
});

test('each supported travel stage has its own advice', async () => {
  const texts = new Set();
  for (const status of ['saved', 'planned', 'visited']) {
    const stage = await api('/api/stages/' + status);
    assert.equal(stage.status, status);
    assert.ok(stage.advice);
    texts.add(stage.advice);
  }
  assert.equal(texts.size, 3);
});

test('unknown stages and routes return JSON errors', async () => {
  await api('/api/stages/unknown', 404);
  await api('/api/stages/constructor', 404);
  await api('/api/missing', 404);
});

test('missing files and project sources are not served', async () => {
  for (const path of ['/missing.css', '/server.mjs', '/package.json']) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 404);
    assert.match(response.headers.get('content-type'), /^text\/plain/);
    assert.equal(await response.text(), 'File not found.');
  }
});

test('the server offers no place collection or writes', async () => {
  await api('/api/places', 404);
  await api('/api/places', 404, 'POST');
});

test('Express serves the travel wishlist and local discovery sample from public/', async () => {
  for (const [path, contentType] of [
    ['/', 'text/html'], ['/styles.css', 'text/css'], ['/script.js', 'javascript']
  ]) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    assert.ok(response.headers.get('content-type').includes(contentType));
    const text = await response.text();
    assert.ok(text.trim());
    if (path === '/') assert.match(text, /Waymark/i);
  }
  const sample = await api('/sample-places.json');
  assert.ok(sample.results.some(place => place.name === 'Porto'));
});
