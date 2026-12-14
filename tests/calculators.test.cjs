const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../js/main.js'), 'utf8');

function calculator(fields) {
  const elements = Object.fromEntries(Object.entries(fields).map(([id, attributes]) => [
    '#' + id,
    {
      value: '', innerHTML: '', textContent: '', callbacks: {},
      classList: { add() {}, remove() {} },
      addEventListener(name, callback) { this.callbacks[name] = callback; },
      ...attributes,
    },
  ]));
  const document = {
    readyState: 'complete',
    querySelector: selector => elements[selector],
    querySelectorAll: () => [],
  };

  vm.runInNewContext(source, { document, window: {} });

  return {
    result: id => elements['#' + id],
    trigger(id, event) { elements['#' + id].callbacks[event]({ preventDefault() {} }); },
  };
}

test('BMI gives equivalent results for centimeters and imperial units', () => {
  const view = calculator({
    'bmi-form': {},
    'bmi-unit': { value: 'metric' },
    'bmi-height': { value: '175', min: '80', max: '272', step: '0.1' },
    'bmi-weight': { value: '70', min: '20', max: '500', step: '0.1' },
    'bmi-result': {},
  });
  view.trigger('bmi-form', 'submit');
  assert.match(view.result('bmi-result').innerHTML, /BMI: 22\.9/);
  view.result('bmi-unit').value = 'imperial';
  view.trigger('bmi-unit', 'change');
  assert.ok(Number(view.result('bmi-height').value) < 70);
  view.trigger('bmi-form', 'submit');
  assert.match(view.result('bmi-result').innerHTML, /BMI: 22\.9/);
});

test('calorie validation uses the field limits', () => {
  const view = calculator({
    'calorie-form': {},
    'calorie-bmr': { value: '799', min: '800', max: '4000' },
    'calorie-activity': { value: '1.2' },
    'calorie-result': {},
  });
  view.trigger('calorie-form', 'submit');
  assert.match(view.result('calorie-result').textContent, /800 and 4000/);
  view.result('calorie-bmr').value = '1600';
  view.trigger('calorie-form', 'submit');
  assert.match(view.result('calorie-result').innerHTML, /1920 kcal\/day/);
});
