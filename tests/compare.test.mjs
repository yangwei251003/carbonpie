import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareCommute } from '@/features/log/compare';

test('single route, two modes and an adjustable distance assumption', () => {
  const result = compareCommute('5', false, 10);
  assert.deepEqual(result.bus, { low: .6975, value: .775, high: .8525 });
  assert.deepEqual(result.bike, { low: .9, value: 1, high: 1.1 });
  assert.equal(result.difference, .225);
  assert.equal(compareCommute('2,5', true, 20).bus.low, .62);
  assert.equal(compareCommute('.5', true, 10).bike.value, .2);
});

test('limit applies separately to each whole trip including the upper estimate', () => {
  const value = compareCommute('24', true, 20);
  assert.equal(value.highCapped, true);
  assert.equal(value.bike.high, 10);
  assert.equal(value.bike.value, 9.6);
  const full = compareCommute('50', true, 20);
  assert.equal(full.included, 50);
  assert.equal(full.total, 100);
  assert.deepEqual(full.bus, { low: 7.75, value: 7.75, high: 7.75 });
});

test('invalid input suppresses all results', () => {
  for (const text of [' ', '-', '0', '-2', '1e1', '2km', '50.01', 'NaN', 'Infinity', '0.009']) {
    assert.equal(compareCommute(text, true, 20), null);
  }
});
