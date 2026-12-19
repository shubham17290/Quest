const assert = require('assert');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';

const models = require('./models/models');
const { User } = models;
const middleware = require('./middleware/middleware');
const controllers = require('./controllers/controllers');

function mockRes() {
  const res = {};
  res.statusCode = 200;
  res.status = function(code) { this.statusCode = code; return this; };
  res.body = null;
  res.json = function(payload) { this.body = payload; return this; };
  return res;
}

async function run(name, fn) {
  try {
    await fn();
    console.log('PASS:', name);
    return true;
  } catch (e) {
    console.error('FAIL:', name);
    console.error(e && e.stack ? e.stack : e);
    return false;
  }
}

function applySelect(doc, select) {
  if (!doc || typeof doc !== 'object' || !select) return doc;
  if (Array.isArray(doc)) return doc.map(d => applySelect(d, select));
  const out = { ...doc };
  const fields = String(select).split(/\s+/).filter(Boolean);
  for (const f of fields) {
    if (f.startsWith('-')) delete out[f.slice(1)];
  }
  return out;
}

function mockQuery(result, { trackSelect } = {}) {
  const q = {
    _select: null,
    select(val) { this._select = val; if (trackSelect) trackSelect(val); return this; },
    then(resolve, reject) { return Promise.resolve(applySelect(result, this._select)).then(resolve, reject); },
    catch(reject) { return Promise.resolve(applySelect(result, this._select)).catch(reject); }
  };
  return q;
}

async function main() {
  const results = [];

  results.push(await run('middleware rejects missing token with 401', async () => {
    const req = { headers: {} };
    const res = mockRes();
    let nextCalled = false;
    await middleware(req, res, () => { nextCalled = true; });
    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 401);
  }));

  results.push(await run('middleware rejects malformed token with 401', async () => {
    const req = { headers: { authorization: 'Bearer not-a-jwt' } };
    const res = mockRes();
    let nextCalled = false;
    await middleware(req, res, () => { nextCalled = true; });
    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 401);
  }));

  results.push(await run('middleware rejects expired token with 401', async () => {
    const token = jwt.sign({ id: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET, { expiresIn: -1 });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    let nextCalled = false;
    await middleware(req, res, () => { nextCalled = true; });
    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 401);
  }));

  results.push(await run('middleware rejects valid JWT for deleted user with 401', async () => {
    const token = jwt.sign({ id: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const orig = User.findById;
    User.findById = () => mockQuery(null);
    try {
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = mockRes();
      let nextCalled = false;
      await middleware(req, res, () => { nextCalled = true; });
      assert.strictEqual(nextCalled, false);
      assert.strictEqual(res.statusCode, 401);
    } finally {
      User.findById = orig;
    }
  }));

  results.push(await run('middleware attaches user without password for valid token', async () => {
    const token = jwt.sign({ id: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const orig = User.findById;
    let selected = null;
    User.findById = () => mockQuery({ _id: '507f1f77bcf86cd799439011', name: 'A', email: 'a@b.com', password: 'hashed' }, { trackSelect: (v) => { selected = v; } });
    try {
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = mockRes();
      let nextCalled = false;
      await middleware(req, res, () => { nextCalled = true; });
      assert.strictEqual(nextCalled, true);
      assert(req.user);
      assert.strictEqual(req.user.password, undefined);
      assert.strictEqual(selected, '-password');
    } finally {
      User.findById = orig;
    }
  }));

  results.push(await run('getProfile response does not contain password', async () => {
    const orig = User.findById;
    User.findById = () => mockQuery({ _id: '507f1f77bcf86cd799439011', name: 'A', email: 'a@b.com' });
    try {
      // Use valid ObjectId and matching self user (hardened ownership check)
      const req = { params: { userId: '507f1f77bcf86cd799439011' }, user: { id: '507f1f77bcf86cd799439011' } };
      const res = mockRes();
      await controllers.getProfile(req, res);
      assert.strictEqual(res.statusCode, 200);
      assert(res.body.user);
      assert.strictEqual(res.body.user.password, undefined);
    } finally { User.findById = orig; }
  }));

  results.push(await run('searchProfiles response does not contain password', async () => {
    const orig = User.find;
    User.find = () => mockQuery([{ _id: 'u1', name: 'Ann', email: 'a@b.com' }]);
    try {
      const req = { query: { q: 'Ann' } };
      const res = mockRes();
      await controllers.searchProfiles(req, res);
      assert.strictEqual(res.statusCode, 200);
      assert(Array.isArray(res.body.profiles));
      assert(res.body.profiles.every(p => p.password === undefined));
    } finally { User.find = orig; }
  }));

  results.push(await run('register response does not contain password', async () => {
    const origFind = User.findOne;
    const origSave = User.prototype.save;
    User.findOne = () => mockQuery(null);
    User.prototype.save = async function() { this._id = '507f1f77bcf86cd799439011'; return this; };
    try {
      const req = { body: { name: 'New', email: 'new@example.com', password: 'secret123' } };
      const res = mockRes();
      await controllers.register(req, res);
      assert.strictEqual(res.statusCode, 201);
      assert.strictEqual(res.body.password, undefined);
      assert.strictEqual(res.body.user, undefined);
      assert(res.body.token);
    } finally { User.findOne = origFind; User.prototype.save = origSave; }
  }));

  results.push(await run('login response does not contain password and works with select(+password)', async () => {
    const origFind = User.findOne;
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash('secret123', 10);
    let selected = null;
    User.findOne = () => mockQuery({ _id: 'u1', email: 'a@b.com', password: hash }, { trackSelect: (v) => { selected = v; } });
    try {
      const req = { body: { email: 'a@b.com', password: 'secret123' } };
      const res = mockRes();
      await controllers.login(req, res);
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.body.password, undefined);
      assert.strictEqual(res.body.user, undefined);
      assert(res.body.token);
      assert.strictEqual(selected, '+password');
    } finally { User.findOne = origFind; }
  }));

  results.push(await run('updateProfile strips password from updates', async () => {
    const orig = User.findByIdAndUpdate;
    let capturedUpdate = null;
    User.findByIdAndUpdate = (id, update, opts) => {
      capturedUpdate = update;
      return mockQuery({ _id: id, name: 'A', email: 'a@b.com' });
    };
    try {
      const req = { user: { id: 'u1' }, body: { name: 'New', password: 'plaintext' } };
      const res = mockRes();
      await controllers.updateProfile(req, res);
      assert.strictEqual(res.statusCode, 200);
      assert(capturedUpdate);
      const updatePayload = (capturedUpdate && capturedUpdate.$set) ? capturedUpdate.$set : capturedUpdate;
      assert.strictEqual(updatePayload.password, undefined);
      assert.strictEqual(updatePayload.name, 'New');
      assert.strictEqual(res.body.user.password, undefined);
    } finally { User.findByIdAndUpdate = orig; }
  }));

  results.push(await run('middleware rejects token with missing id claim with 401', async () => {
    const token = jwt.sign({ foo: 'bar' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    let nextCalled = false;
    await middleware(req, res, () => { nextCalled = true; });
    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 401);
  }));

  const pass = results.filter(Boolean).length;
  const fail = results.length - pass;
  console.log(`\nResults: ${pass} passed, ${fail} failed`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
