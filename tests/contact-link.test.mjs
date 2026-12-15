import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const home = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const contact = fs.readFileSync(new URL('../recruit-contact.js', import.meta.url), 'utf8');
const linkTag = home.match(/<a\b[^>]*class="[^"]*\bcontact-link\b[^"]*"[^>]*>/)[0];
const href = linkTag.match(/href="([^"]+)"/)[1];

test('the contact link has a usable email fallback matching the existing public form destination', () => {
  assert.match(href, /^mailto:[^?\s]+@rio-works\.com$/);
  assert.ok(contact.includes('送信先：' + href.slice('mailto:'.length)));
  assert.doesNotMatch(linkTag, /お問い合わせ"/);
});

test('existing JavaScript initialization still opens the same contact modal', () => {
  const handlers = [];
  const link = { href, removeAttribute() {}, addEventListener(type, handler) { assert.equal(type, 'click'); handlers.push(handler); } };
  const document = {
    querySelector(selector) {
      if (selector === '#contact .contact-link') return link;
      assert.equal(selector, '#recruit .recruit-card');
      return null;
    },
    querySelectorAll(selector) { assert.equal(selector, '[data-partner-office]'); return []; }
  };
  let opened = 0;
  const start = contact.indexOf('  const apply=()=>{');
  const end = contact.indexOf('\n  const modal=', start);
  assert.ok(start >= 0 && end > start);
  const apply = new Function('document', 'openForm', contact.slice(start, end) + '\nreturn apply;')(document, () => { opened++; });
  apply();
  assert.equal(link.href, '#contact-form');
  assert.equal(handlers.length, 1);
  let prevented = false;
  handlers[0]({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(opened, 1);
});
