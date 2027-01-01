const test = require('node:test');
const assert = require('node:assert/strict');
const requireVideo = require('../src/middlewares/requireVideo');
test('missing and empty uploads return a client error before storage', () => {
  for (const file of [undefined, {}, {buffer: Buffer.alloc(0)}]) {
    let status;
    const res = {status(value) {status = value; return this;}, json(body) {
      assert.equal(status, 400); assert.match(body.message, /video file/);
    }};
    requireVideo({file}, res, () => assert.fail('invalid upload reached storage'));
  }
  let next = false;
  requireVideo({file: {buffer: Buffer.from('video')}}, {}, () => {next = true;});
  assert.equal(next, true);
});
