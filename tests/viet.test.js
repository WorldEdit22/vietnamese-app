import { test } from 'node:test';
import assert from 'node:assert/strict';
import { viForm, capVi, compareVi } from '../js/viet.js';

const cho = { vi: 'chó', cl: 'con' };
const nuoc = { vi: 'nước', m: 1 };

test('a noun as written', () => {
  assert.equal(viForm(cho, ''), 'chó');
  assert.equal(viForm(cho), 'chó');
});

test('the classifier phrase, and the counted form with một', () => {
  assert.equal(viForm(cho, 'cl'), 'con chó');
  assert.equal(viForm(cho, 'mot'), 'một con chó');
});

test('a mass noun takes neither', () => {
  assert.equal(viForm(nuoc, 'cl'), 'nước');
  assert.equal(viForm(nuoc, 'mot'), 'nước');
});

test('a mass noun served in a container shows it, but is never counted', () => {
  const caPhe = { vi: 'cà phê', m: 1, cl: 'ly' };
  assert.equal(viForm(caPhe, 'cl'), 'ly cà phê');
  assert.equal(viForm(caPhe, 'mot'), 'cà phê');
});

test('a countable word without a classifier is counted directly', () => {
  const ngay = { vi: 'ngày' };
  assert.equal(viForm(ngay, 'cl'), 'ngày');
  assert.equal(viForm(ngay, 'mot'), 'một ngày');
});

test('an unknown form is an error, not a silent blank', () => {
  assert.throws(() => viForm(cho, 'pl'), /pl/);
});

// ă, â, đ, ê, ô, ơ and ư are letters of their own, each after its plain letter (Swedish order
// would put ăn before anh and ôm after ư).
test('compareVi sorts in Vietnamese alphabet order', () => {
  const words = ['ăn', 'anh', 'đa', 'dzo', 'ơi', 'ôm', 'oa', 'ư', 'uy'];
  assert.deepEqual([...words].sort(compareVi), ['anh', 'ăn', 'dzo', 'đa', 'oa', 'ôm', 'ơi', 'uy', 'ư']);
});

test('capVi capitalises the first letter and keeps its marks', () => {
  assert.equal(capVi('đi chợ'), 'Đi chợ');
  assert.equal(capVi('ăn cơm chưa?'), 'Ăn cơm chưa?');
  assert.equal(capVi('ở đây'), 'Ở đây');
  assert.equal(capVi(''), '');
});
