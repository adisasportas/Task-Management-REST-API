// Runs without MongoDB: every case is rejected by middleware before any DB call.
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test-secret';
const app = require('../app');

let server;
let base;

before(async () => {
    server = app.listen(0);
    await new Promise((r) => server.once('listening', r));
    base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const VICTIM = '64b000000000000000000001';
const tokenFor = (userId) => jwt.sign({ userId, username: 'u' }, process.env.JWT_SECRET);

test('ping works without auth', async () => {
    const res = await fetch(`${base}/ping`);
    assert.strictEqual(res.status, 200);
});

for (const [method, path] of [
    ['GET', '/tasks'],
    ['GET', '/categories'],
    ['GET', '/users'],
    ['PUT', '/users/abc'],
    ['DELETE', '/users/abc'],
]) {
    test(`${method} ${path} without token -> 401`, async () => {
        const res = await fetch(base + path, { method });
        assert.strictEqual(res.status, 401);
    });
}

test('invalid token -> 401', async () => {
    const res = await fetch(`${base}/tasks`, { headers: { Authorization: 'Bearer nope' } });
    assert.strictEqual(res.status, 401);
});

test("cannot delete another user's account -> 403", async () => {
    const res = await fetch(`${base}/users/${VICTIM}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenFor('attacker')}` },
    });
    assert.strictEqual(res.status, 403);
});

test("cannot change another user's email -> 403", async () => {
    const res = await fetch(`${base}/users/${VICTIM}/email`, {
        method: 'PATCH',
        headers: { Authorization: tokenFor('attacker'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'x@y.z' }),
    });
    assert.strictEqual(res.status, 403);
});
