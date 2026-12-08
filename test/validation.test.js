// Runs without MongoDB: these requests are rejected before any DB call.
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test-secret';
const app = require('../app');
const { buildFilter } = require('../routes/tasks');

let server;
let base;
const auth = { Authorization: `Bearer ${jwt.sign({ userId: 'u1' }, 'test-secret')}` };

before(async () => {
    server = app.listen(0);
    await new Promise((r) => server.once('listening', r));
    base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test('unknown route -> 404', async () => {
    assert.strictEqual((await fetch(`${base}/nope`)).status, 404);
});

test('malformed task id -> 400', async () => {
    const res = await fetch(`${base}/tasks/not-an-id`, { headers: auth });
    assert.strictEqual(res.status, 400);
});

test('malformed category id -> 400', async () => {
    const res = await fetch(`${base}/categories/123`, { method: 'DELETE', headers: auth });
    assert.strictEqual(res.status, 400);
});

test('invalid status filter -> 400 with allowed values', async () => {
    const res = await fetch(`${base}/tasks?status=done`, { headers: auth });
    assert.strictEqual(res.status, 400);
    assert.deepStrictEqual((await res.json()).allowedStatuses, [
        'Pending',
        'InProgress',
        'Completed',
    ]);
});

test('invalid JSON body -> 400', async () => {
    const res = await fetch(`${base}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{bad json',
    });
    assert.strictEqual(res.status, 400);
});

test('buildFilter normalizes status and builds a one-day range', () => {
    const { filter } = buildFilter({ status: 'pending', dueDate: '2026-08-30' });
    assert.strictEqual(filter.status, 'Pending');
    assert.strictEqual(filter.dueDate.$lt - filter.dueDate.$gte, 24 * 60 * 60 * 1000);
});
