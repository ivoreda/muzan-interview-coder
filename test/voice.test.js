const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

function overlay(getUserMedia) {
  const handlers = {};
  const settings = { hidden: true };
  const help = { hidden: true, children: [] };
  const actions = [];
  const on = (name, fn) => { handlers[name] = fn; };
  const muzan = {
    on, keyStatus: async () => ({ configured: true }),
    shortcut: name => actions.push(name)
  };
  vm.runInNewContext(fs.readFileSync(require.resolve('../renderer.js'), 'utf8'), {
    window: { muzan, addEventListener: on },
    navigator: { mediaDevices: { getUserMedia } },
    document: { getElementById: id => id === 'key-settings' ? settings : id === 'shortcut-help' ? help : { style: {}, classList: { add() {}, remove() {} } } },
    hljs: { configure() {} }, marked: { use() {} }
  });
  return { handlers, settings, actions, help, presses: () => actions.length };
}

test('Space toggles once per press and leaves controls and settings alone', () => {
  const { handlers, settings, presses } = overlay();
  const press = overrides => handlers.keydown({ key: ' ', target: {}, preventDefault() {}, ...overrides });
  press();
  press({ repeat: true });
  assert.equal(presses(), 1);
  press();
  press({ shiftKey: true });
  press({ target: { closest: () => true } });
  press({ target: { isContentEditable: true } });
  settings.hidden = false;
  press();
  assert.equal(presses(), 2);
});

test('stopping while awaiting permission releases the late microphone stream', async () => {
  let stopped = false;
  const { handlers } = overlay(async () => ({
    getTracks: () => [{ stop() { stopped = true; } }]
  }));
  const start = handlers['start-listening']();
  handlers['stop-listening']();
  await start;
  assert.equal(stopped, true);
});

test('single keys dispatch once, navigation repeats, and system chords pass through', () => {
  const { handlers, actions } = overlay();
  const press = (key, options) => handlers.keydown({ key, target: {}, preventDefault() {}, ...options });
  for (const key of ['s', 'a', 'Enter', 'Escape', 'h']) {
    press(key);
    press(key, { repeat: true });
  }
  press('r');
  press('R', { shiftKey: true });
  press('s', { metaKey: true });
  press('a', { ctrlKey: true });
  press('ArrowDown', { repeat: true });
  press('ArrowUp', { shiftKey: true, repeat: true });
  for (const key of ['ArrowLeft', 'ArrowRight', '+', '=', '-']) {
    handlers.keydown({ key, target: {}, preventDefault() { assert.fail(key + ' should pass through'); } });
  }
  assert.deepEqual(actions, ['screenshot', 'multi', 'answer', 'cancel', 'toggleWindow',
    'reset', 'scrollDown', 'moveUp']);
});

test('inline shortcut list stays open across actions and banner updates', () => {
  const { handlers, actions, help } = overlay();
  const press = key => handlers.keydown({ key, target: {}, preventDefault() {} });
  press('?');
  press('a');
  handlers['update-instruction']('1 queued | ? keys');
  assert.equal(help.hidden, false);
  press('?');
  assert.equal(help.hidden, true);
  press('?');
  press('Escape');
  assert.equal(help.hidden, true);
  assert.deepEqual(actions, ['multi']);
});
