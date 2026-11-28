import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fold, esc, BOOK, QUESTION } from '../js/html.js';

test('search folding: Vietnamese tone marks and letters fold to plain ones', () => {
  assert.equal(fold('Cà Phê'), 'ca phe');
  assert.equal(fold('ĐÂU'), 'dau');
  assert.equal(fold('đi'), 'di');
  assert.equal(fold('Ổ bánh mì'), 'o banh mi');
  assert.equal(fold('muỗng'), 'muong');
});

test('search folding: Swedish letters fold too', () => {
  assert.equal(fold('Får'), 'far');
  assert.equal(fold('Här'), fold('har'));
  assert.equal(fold('ÖL'), 'ol');
  assert.equal(fold('Åka'), 'aka');
  assert.equal(fold('idé'), 'ide');
});

test('esc escapes HTML, and the book and question icons are SVGs', () => {
  assert.match(QUESTION, /^<svg[^>]*aria-hidden="true"/);
  assert.equal(esc(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.match(BOOK,/^<svg[^>]*aria-hidden="true"/);
});
