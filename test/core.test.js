const test = require('node:test');
const assert = require('node:assert');
const SMS = require('../js/core.js');

test('card text keeps the link and fits the platform', () => {
  const card = { name: 'Launch day', desc: 'x'.repeat(400), url: 'https://trello.com/c/abc' };
  const text = SMS.cardText(card, 'TWITTER');
  assert.ok(Array.from(text).length <= 280);
  assert.ok(text.endsWith('\n\nhttps://trello.com/c/abc'));
  assert.ok(text.includes('…'));
  assert.strictEqual(SMS.cardText({ name: 'Hi', desc: '', url: '' }, 'LINKEDIN'), 'Hi');
});

test('local time keeps its offset', () => {
  assert.strictEqual(SMS.localIso('2030-01-02T09:30', 360), '2030-01-02T09:30:00+06:00');
  assert.strictEqual(SMS.localIso('2030-01-02T09:30', -330), '2030-01-02T09:30:00-05:30');
  assert.strictEqual(SMS.localIso('2030-01-02T09:30', 0), '2030-01-02T09:30:00+00:00');
});

test('badges say what happened last', () => {
  assert.strictEqual(SMS.badgeFor([]), null);
  assert.deepStrictEqual(SMS.badgeFor([{ status: 'SCHEDULED' }]), { text: 'Scheduled', color: 'blue' });
  assert.deepStrictEqual(SMS.badgeFor([{ status: 'POSTED' }, { status: 'PENDING' }]), { text: 'Shared ×2', color: 'green' });
});

test('errors read the API words', () => {
  assert.match(SMS.apiError(401, '{}'), /refused/);
  assert.strictEqual(SMS.apiError(400, JSON.stringify({ message: ['a', 'b'] })), 'a; b');
  assert.strictEqual(SMS.apiError(500, JSON.stringify({ message: 'x', customerMessage: 'Reconnect X' })), 'Reconnect X');
});

test('requests carry the key and parse errors', async () => {
  const calls = [];
  const fake = async (url, init) => {
    calls.push({ url, init });
    return { ok: false, status: 400, text: async () => JSON.stringify({ message: 'Text exceeds 280 characters' }) };
  };
  await assert.rejects(SMS.request(fake, 'k', 'POST', '/v1/posts', { text: 'x' }), /280/);
  assert.strictEqual(calls[0].url, 'https://api.so-me.studio/v1/posts');
  assert.strictEqual(calls[0].init.headers['X-API-Key'], 'k');
  assert.strictEqual(calls[0].init.headers['Content-Type'], 'application/json');
});
