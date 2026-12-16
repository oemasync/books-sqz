/**
 * GitRoll regression tests (scan 6Zjl4H1diaiJUiKL8K8O, oemasync/books-sqz)
 *
 * Guards the 9 code-smell fixes so they cannot silently regress:
 * - role="group" replaced with semantic <fieldset>/<legend> (add.html x2, all.html x1)
 * - role="region" replaced with semantic <section> (all.html #well-section)
 * - lexical declarations scoped in switch case blocks (add.js genre/pages)
 * - loading state split into show/hide helpers instead of an isLoading flag (add.js)
 * - empty <h2 id="title"> given accessible content (view.html)
 * - unnecessary boolean literals removed from the CORS ternary (server.js)
 *
 * These are static source checks: the pages under test are static HTML/JS
 * assets served by Express, so reading the files directly is the behaviour
 * contract (the existing api-routes suite covers the HTTP API separately).
 */

const fs = require('fs');
const path = require('path');

const read = (rel) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');

describe('GitRoll fixes: semantic landmarks (no role=group / role=region)', () => {
  const addHtml = read('app/public/add.html');
  const allHtml = read('app/public/all.html');

  it('add.html does not use role="group"', () => {
    expect(addHtml).not.toContain('role="group"');
  });

  it('add.html uses fieldset/legend for both button groups', () => {
    expect(addHtml).toContain('<fieldset class="btn-group">');
    expect(addHtml).toContain(
      '<legend class="visually-hidden">Library navigation</legend>',
    );
    expect(addHtml).toContain('<fieldset class="btn-group btn-group-sm">');
    expect(addHtml).toContain(
      '<legend class="visually-hidden">Quick actions</legend>',
    );
    expect(addHtml).toContain('</fieldset>');
  });

  it('all.html does not use role="group" or role="region"', () => {
    expect(allHtml).not.toContain('role="group"');
    expect(allHtml).not.toContain('role="region"');
  });

  it('all.html uses fieldset/legend for the library navigation group', () => {
    expect(allHtml).toContain('<fieldset class="btn-group">');
    expect(allHtml).toContain(
      '<legend class="visually-hidden">Library navigation</legend>',
    );
  });

  it('all.html #well-section is a semantic <section> with its aria-label', () => {
    expect(allHtml).toMatch(/<section\s+id="well-section"/);
    expect(allHtml).toContain('aria-label="Book list"');
    expect(allHtml).not.toMatch(/<div\s+id="well-section"/);
  });
});

describe('GitRoll fixes: accessible heading content (view.html)', () => {
  const viewHtml = read('app/public/view.html');

  it('h2#title has accessible (screen-reader) content instead of being empty', () => {
    const match = viewHtml.match(/<h2 id="title">(.*?)<\/h2>/s);
    expect(match).not.toBeNull();
    const innerText = match[1].replace(/<[^>]+>/g, '').trim();
    expect(innerText.length).toBeGreaterThan(0);
    expect(viewHtml).toContain('<span class="sr-only">Book title</span>');
  });
});

describe('GitRoll fixes: switch case blocks and loading state (add.js)', () => {
  const addJs = read('app/public/js/add.js');

  it('scopes lexical declarations inside case blocks', () => {
    expect(addJs).toContain('case \'genre\': {');
    expect(addJs).toContain('case \'pages\': {');
  });

  it('does not branch on an isLoading flag to pick an action', () => {
    expect(addJs).not.toContain('isLoading');
    expect(addJs).not.toContain('setLoadingState');
  });

  it('provides separate show/hide loading helpers and calls both', () => {
    expect(addJs).toContain('function showLoadingState()');
    expect(addJs).toContain('function hideLoadingState()');
    expect(addJs).toContain('showLoadingState();');
    expect(addJs).toContain('hideLoadingState();');
  });
});

describe('GitRoll fixes: CORS boolean literals (server.js)', () => {
  const serverJs = read('server.js');

  it('does not use a ternary returning boolean literals', () => {
    expect(serverJs).not.toMatch(/\?\s*false\s*:\s*true/);
    expect(serverJs).not.toMatch(/\?\s*true\s*:\s*false/);
  });

  it('derives the CORS origin from the production check', () => {
    expect(serverJs).toContain(
      'const isProduction = process.env.NODE_ENV === \'production\';',
    );
    expect(serverJs).toContain('origin: !isProduction');
  });
});
