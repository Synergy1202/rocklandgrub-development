const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const destination = 'https://order.toasttab.com/online/grub-719-west-nyack-road';
const pages = ['index', 'menu', 'takehome', 'catering', 'reservations', 'location', 'about', 'gallery', 'contact', 'thank-you', '404'];
const read = page => fs.readFileSync(path.join(root, page + '.html'), 'utf8');
const anchorWith = (html, target) => (html.match(/<a\s[^>]*>/gi) || []).find(tag => tag.includes('href="' + target + '"'));
const scope = (html, start, end) => {
  const i = html.indexOf(start), j = html.indexOf(end, i);
  assert.ok(i !== -1 && j !== -1, 'expected HTML section to exist');
  return html.slice(i, j);
};

test('all public pages use the verified Toast URL in navigation, footer, and mobile quick actions', () => {
  for (const page of pages) {
    const html = read(page);
    assert.ok(!html.includes('https://www.toasttab.com/grub-719-west-nyack-road'), page + ': legacy redirect remains');
    for (const section of [
      scope(html, '<header', '</header>'),
      scope(html, '<footer>', '</footer>'),
      scope(html, '<div class="mobile-call-bar mobile-action-bar"', '</div>')
    ]) {
      const order = anchorWith(section, destination);
      assert.ok(order, page + ': missing order link');
      assert.ok(order.includes('target="_blank"') && order.includes('noopener noreferrer'), page + ': unsafe outbound link');
    }
    const mobile = scope(html, '<div class="mobile-call-bar mobile-action-bar"', '</div>');
    assert.ok(anchorWith(mobile, 'tel:+18455353580'), page + ': missing call action');
    assert.equal((html.match(/id="mobileCallBar"/g) || []).length, 1, page + ': duplicate bar');
  }
});

test('home hero retains the menu and reservation buttons and adds online ordering', () => {
  const hero = scope(read('index'), '<section class="hero hero-refresh"', '</section>');
  for (const href of ['/menu', destination, '/reservations']) assert.ok(anchorWith(hero, href), 'missing ' + href);
  assert.match(hero, /fa-utensils/);
});

test('menu and take-home tray heroes and planning panels link to the live checkout', () => {
  for (const page of ['menu', 'takehome']) {
    const html = read(page);
    assert.ok(anchorWith(scope(html, '<section class="hero">', '</section>'), destination));
    const panel = scope(html, '<div id="order-fab">', '<button class="order-pill"');
    assert.ok(anchorWith(panel, destination));
    assert.ok(anchorWith(panel, 'tel:+18455353580'));
    assert.match(panel, /Select your items again in Toast/);
  }
});

test('the former menu, tray, private-event, reservation and visitor routes remain configured', () => {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json')));
  for (const page of pages.filter(p => !['index', '404'].includes(p))) {
    assert.ok(config.rewrites.some(r => r.source === '/' + page && r.destination === '/' + page + '.html'), 'missing /' + page);
  }
});
