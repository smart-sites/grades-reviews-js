// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseSettings, transformMarkdown } from '../src/plugin';

const LOADER = 'https://app.grades.com/embed/widget.js';
const bundle = readFileSync(resolve(__dirname, '../dist/docsify-grades-reviews.min.js'), 'utf8');

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  delete (window as any).$docsify;
});

describe('transformMarkdown', () => {
  it('reads settings', () => {
    expect(parseSettings(' widget=abc theme="dark" show-rating-word autoplay=false')).toEqual({
      widget: 'abc',
      theme: 'dark',
      'show-rating-word': true,
      autoplay: false,
    });
  });

  it('replaces a [grades-reviews] line with the widget element', () => {
    expect(transformMarkdown('# Reviews\n\n[grades-reviews widget=abc123]\n\nText')).toBe(
      '# Reviews\n\n\n<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc123"></div>\n\n\nText',
    );
  });

  it('supports a layout with a key, and the default widget from the config', () => {
    expect(transformMarkdown('[grades-reviews type=grid key=gk_pub_x theme=dark]')).toContain(
      '<div class="grades-widget" data-grades-widget="grid" data-key="gk_pub_x" data-theme="dark"></div>',
    );
    expect(transformMarkdown('[grades-reviews]', { widget: 'site_default' })).toContain('data-widget-id="site_default"');
  });

  it('leaves links, inline mentions and code blocks alone', () => {
    const markdown = [
      '[grades-reviews](https://example.com)',
      'Write [grades-reviews widget=abc] in a page.',
      '```md',
      '[grades-reviews widget=abc]',
      '```',
      '~~~',
      '[grades-reviews widget=abc]',
      '~~~',
    ].join('\n');
    expect(transformMarkdown(markdown)).toBe(markdown);
  });

  it('shows a readable message instead of breaking the page', () => {
    const html = transformMarkdown('[grades-reviews]');
    expect(html).toContain('grades-widget-error');
    expect(html).toContain('give a widget id');
    expect(transformMarkdown('[grades-reviews widget=a<b>]')).toContain('&lt;');
  });
});

describe('the built script', () => {
  function start(config: Record<string, unknown> = {}) {
    (window as any).$docsify = { ...config };
    window.eval(bundle);

    const hooks: { beforeEach?: (markdown: string) => string; doneEach?: () => void } = {};
    const plugins = (window as any).$docsify.plugins as Array<(hook: unknown, vm: unknown) => void>;
    plugins[0](
      {
        beforeEach: (fn: (markdown: string) => string) => (hooks.beforeEach = fn),
        doneEach: (fn: () => void) => (hooks.doneEach = fn),
      },
      { config: (window as any).$docsify },
    );

    return { hooks, plugins };
  }

  it('registers before plugins that were already there', () => {
    const other = () => {};
    const { plugins } = start({ plugins: [other] });
    expect(plugins.length).toBe(2);
    expect(plugins[1]).toBe(other);
  });

  it('renders the widget and adds the loader once when a page has a widget', () => {
    const { hooks } = start({ gradesReviews: { widget: 'site_default' } });

    hooks.doneEach!();
    expect(document.querySelector('script')).toBeNull();

    document.body.innerHTML = hooks.beforeEach!('[grades-reviews]');
    expect(document.querySelector('[data-widget-id="site_default"]')).not.toBeNull();

    hooks.doneEach!();
    hooks.doneEach!();
    expect(document.querySelectorAll(`script[src="${LOADER}"]`).length).toBe(1);
  });

  it('also works when window.$docsify is a function (docsify 5)', () => {
    const other = () => {};
    (window as any).$docsify = () => ({ name: 'Docs', plugins: [other] });
    window.eval(bundle);

    const config = (window as any).$docsify({});
    expect(config.name).toBe('Docs');
    expect(config.plugins.length).toBe(2);
    expect(config.plugins[1]).toBe(other);
  });

  it('skips the loader with loader: false', () => {
    const { hooks } = start({ gradesReviews: { loader: false } });
    document.body.innerHTML = hooks.beforeEach!('[grades-reviews widget=abc]');
    hooks.doneEach!();
    expect(document.querySelector('script')).toBeNull();
  });
});
