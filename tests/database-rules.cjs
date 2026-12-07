const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const host = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '127.0.0.1:19090';
if (!/^(127\.0\.0\.1|localhost):\d+$/.test(host)) throw Error('Tests require a local emulator');
const base = `http://${host}`;
const namespace = 'demo-sodalicious';
let checks = 0;
async function request(location, method = 'GET', value, admin = false) {
  const response = await fetch(`${base}/${location}.json?ns=${namespace}`, {
    method,
    headers: admin ? { Authorization: 'Bearer owner' } : {},
    body: value === undefined ? undefined : JSON.stringify(value),
    signal: AbortSignal.timeout(10000),
  });
  return { status: response.status, value: await response.json() };
}
async function expect(status, location, method, value) {
  const result = await request(location, method, value);
  assert.equal(result.status, status, `${method || 'GET'} /${location}: ${JSON.stringify(result.value)}`);
  checks++;
  return result.value;
}
const id = n => `test${n}`.padEnd(20, 'x');
const click = { timestamp: new Date().toString(), waited: 5, useragent: 'Rules test' };

(async () => {
  const rules = JSON.parse(fs.readFileSync(path.join(__dirname, '../database.rules.json')));
  assert.equal((await request('.settings/rules', 'PUT', rules, true)).status, 200);
  const fixture = { count: 100, clicks: { [id('old')]: click } };
  assert.equal((await request('', 'PUT', fixture, true)).status, 200);

  await expect(401, '');
  await expect(401, 'clicks');
  await expect(401, `clicks/${id('old')}`);
  assert.equal(await expect(200, 'count'), 100);
  await expect(200, 'count', 'PUT', 101);
  for (const invalid of [101, 100, 0, 1000000, 102.5, '102', { value: 102 }, null]) {
    await expect(401, 'count', 'PUT', invalid);
  }
  await expect(401, '', 'PUT', { count: 0 });
  await expect(401, '', 'DELETE');
  await expect(401, 'unexpected', 'PUT', 'payload');
  await expect(200, `clicks/${id('new')}`, 'PUT', click);
  await expect(401, `clicks/${id('new')}`, 'PUT', { ...click, waited: 6 });
  await expect(401, `clicks/${id('new')}/waited`, 'PUT', 6);
  await expect(401, `clicks/${id('new')}`, 'DELETE');
  await expect(401, 'clicks', 'DELETE');
  await expect(401, 'clicks/bad-id', 'PUT', click);
  const invalidClicks = [
    {}, { timestamp: click.timestamp, waited: 1 },
    { ...click, unexpected: true }, { ...click, timestamp: 1 },
    { ...click, timestamp: '' }, { ...click, timestamp: 'a'.repeat(101) },
    { ...click, waited: -1 }, { ...click, waited: 1.5 },
    { ...click, waited: '5' }, { ...click, waited: 31536001 },
    { ...click, useragent: {} }, { ...click, useragent: 'a'.repeat(2049) },
  ];
  for (const [i, value] of invalidClicks.entries()) {
    await expect(401, `clicks/${id(i)}`, 'PUT', value);
  }
  await expect(401, '', 'PATCH', { count: 102, unexpected: 'payload' });
  assert.equal(await expect(200, 'count'), 101);
  await expect(200, '', 'PATCH', { count: 102, [`clicks/${id('multi')}`]: click });
  const final = (await request('', 'GET', undefined, true)).value;
  assert.equal(final.count, 102);
  assert.deepEqual(final.clicks[id('old')], click);
  assert.equal(Object.keys(final.clicks).length, 3);
  console.log(`${checks} security checks passed; existing records preserved`);
})().catch(error => { console.error(error); process.exitCode = 1; });
