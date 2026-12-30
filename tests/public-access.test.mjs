import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

const source = await readFile(new URL('../dist/server/index.js', import.meta.url));
const { default: worker } = await import('data:text/javascript;base64,' + source.toString('base64'));
const routes = JSON.parse(await readFile(new URL('../src/routes.json', import.meta.url), 'utf8'));
const migration = await readFile(new URL('../drizzle/0002_api_decoy_counts.sql', import.meta.url), 'utf8');
const origin = 'https://karstation.example';

function makeDb() {
  const sql = new DatabaseSync(':memory:');
  sql.exec(migration);
  const DB = {
    prepare(query) {
      return {
        bind(...params) {
          return { run: async () => sql.prepare(query).run(...params) };
        },
      };
    },
  };
  return { sql, DB };
}

test('decoy endpoints are inert across HTTP methods and only record bounded aggregate sightings', async (t) => {
  const midnight = 200 * 86_400_000;
  const clock = t.mock.method(Date, 'now', () => midnight);
  const outbound = t.mock.method(globalThis, 'fetch');
  const { DB, sql } = makeDb();
  const scheduled = [];
  const ctx = { waitUntil(promise) { scheduled.push(promise); } };
  const path = '/api/internal/connection-check';
  for (const method of ['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'OPTIONS']) {
    const response = await worker.fetch(new Request(origin + path + '?example=private-value', {
      method, headers: { Authorization: 'Bearer test-value', Cookie: 'example=private-value' },
      body: ['POST', 'PUT'].includes(method) ? 'private-value' : undefined,
    }), { DB, IPINFO_TOKEN: 'test-token' }, ctx);
    assert.equal(response.status, 404);
    assert.equal(await response.text(), method === 'HEAD' ? '' : 'Not found\n');
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    for (const header of ['Location', 'Set-Cookie', 'Access-Control-Allow-Origin']) {
      assert.equal(response.headers.get(header), null);
    }
  }
  assert.equal(scheduled.length, 1);
  await Promise.all(scheduled);
  const sightings = sql.prepare('SELECT name, day, sightings FROM api_decoy_daily');
  assert.deepEqual(sightings.all().map(row => Object.values(row)), [['connection-check', 200, 1]]);
  assert.equal(outbound.mock.callCount(), 0);

  clock.mock.mockImplementation(() => midnight + 14 * 86_400_000);
  await worker.fetch(new Request(origin + path), { DB }, ctx);
  await Promise.all(scheduled);
  assert.deepEqual(sightings.all().map(row => Object.values(row)), [['connection-check', 214, 1]]);
  const unavailable = await worker.fetch(new Request(origin + '/.well-known/karstation-service'), {
    DB: { prepare() { throw new Error('Offline'); } },
  }, ctx);
  assert.equal(unavailable.status, 404);
  await Promise.all(scheduled);
});


test('every public page opens directly with or without a database binding', async () => {
  const unavailableDb = { prepare() { throw new Error('Unexpected database access'); } };
  for (const env of [{}, { DB: unavailableDb }]) {
    for (const { path } of routes.filter(route => route.path !== '/404.html')) {
      const response = await worker.fetch(new Request(origin + path + '?example=1'), env);
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get('set-cookie'), null, path);
      assert.match(response.headers.get('content-type'), /text\/html/, path);
      const html = await response.text();
      assert.match(html, /<div id="root">/, path);
      assert.doesNotMatch(html, /name="confirmHuman"|name="position" type="range"|action="\/unlock/, path);
      const head = await worker.fetch(new Request(origin + path, { method: 'HEAD' }), env);
      assert.equal(head.status, 200, path);
      assert.equal(await head.text(), '', path);
    }
  }
});

test('the removed unlock endpoint cannot issue a challenge or session', async () => {
  for (const method of ['GET', 'POST']) {
    const response = await worker.fetch(new Request(origin + '/unlock', { method }), {
      DB: { prepare() { throw new Error('Unexpected database access'); } },
    });
    assert.equal(response.status, method === 'GET' ? 404 : 405);
    assert.equal(response.headers.get('set-cookie'), null);
  }
});
