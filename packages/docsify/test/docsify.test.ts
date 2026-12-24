import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { JSDOM, ResourceLoader } from 'jsdom';

// A real docsify site in jsdom: docsify itself, the built plugin and two Markdown pages from a local server.
const require = createRequire(import.meta.url);
const LOADER = 'https://app.grades.com/embed/widget.js';

const files: Record<string, string> = {
  '/': `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app"></div>
<script>window.$docsify = { gradesReviews: { widget: 'site_default' } };</script>
<script src="/plugin.js"></script>
<script src="/docsify.js"></script></body></html>`,
  '/plugin.js': readFileSync(resolve(__dirname, '../dist/docsify-grades-reviews.min.js'), 'utf8'),
  '/docsify.js': readFileSync(require.resolve('docsify/lib/docsify.min.js'), 'utf8'),
  '/README.md': '# Home\n\n[grades-reviews widget=abc123]\n\n[grades-reviews]\n\n```md\n[grades-reviews widget=in_code]\n```\n',
  '/plain.md': '# Plain\n\nNo widget here.\n',
};

// The Grades.com loader itself is not fetched: the test only checks that the page asks for it.
class LocalOnly extends ResourceLoader {
  fetch(url: string, options: Parameters<ResourceLoader['fetch']>[1]) {
    return url.startsWith('http://127.0.0.1') ? super.fetch(url, options) : null;
  }
}

async function open(server: Server, hash: string): Promise<JSDOM> {
  const { port } = server.address() as AddressInfo;
  const dom = await JSDOM.fromURL(`http://127.0.0.1:${port}/${hash}`, {
    runScripts: 'dangerously',
    resources: new LocalOnly(),
    pretendToBeVisual: true,
  });

  for (let i = 0; i < 100 && !dom.window.document.querySelector('#main h1'); i++) {
    await new Promise((done) => setTimeout(done, 50));
  }

  await new Promise((done) => setTimeout(done, 100));
  return dom;
}

describe('in a real docsify site', () => {
  let server: Server;

  beforeAll(async () => {
    server = createServer((request, response) => {
      const body = files[(request.url || '/').split('?')[0]];
      response.statusCode = body === undefined ? 404 : 200;
      response.end(body === undefined ? 'not found' : body);
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  });

  afterAll(() => new Promise((done) => server.close(done)));

  it('renders the widgets, leaves code alone and asks for the loader once', async () => {
    const dom = await open(server, '');
    const document = dom.window.document;
    const main = document.querySelector('#main')!;

    expect(main.querySelector('h1')!.textContent).toContain('Home');
    expect(main.querySelector('div.grades-widget[data-grades-widget="saved"][data-widget-id="abc123"]')).not.toBeNull();
    expect(main.querySelector('div.grades-widget[data-widget-id="site_default"]')).not.toBeNull();
    expect(main.querySelectorAll('.grades-widget').length).toBe(2);
    expect(main.querySelector('pre')!.textContent).toContain('[grades-reviews widget=in_code]');
    expect(document.querySelectorAll(`script[src="${LOADER}"]`).length).toBe(1);
    dom.window.close();
  });

  it('does not ask for the loader on a page without a widget', async () => {
    const dom = await open(server, '#/plain');
    const document = dom.window.document;

    expect(document.querySelector('#main h1')!.textContent).toContain('Plain');
    expect(document.querySelector('.grades-widget')).toBeNull();
    expect(document.querySelector(`script[src="${LOADER}"]`)).toBeNull();
    dom.window.close();
  });
});
