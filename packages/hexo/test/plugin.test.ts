import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Hexo = require('hexo');
const plugin = require('../dist/index.js');
const LOADER = '<script src="https://app.grades.com/embed/widget.js" defer></script>';

describe('parseTagArguments', () => {
  it('reads a widget id, settings and flags', () => {
    expect(plugin.parseTagArguments(['abc123'])).toEqual({ widget: 'abc123' });
    expect(plugin.parseTagArguments(['type=carousel', 'key=gk_pub_x', 'theme="dark"', 'show_rating_word'])).toEqual({
      type: 'carousel',
      key: 'gk_pub_x',
      theme: 'dark',
      show_rating_word: true,
    });
    expect(plugin.parseTagArguments(['w1', 'autoplay=false'])).toEqual({ widget: 'w1', autoplay: false });
  });
});

describe('hexo-grades-reviews in a real Hexo site', () => {
  let dir: string;
  let hexo: any;

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'hexo-grades-'));
    writeFileSync(join(dir, '_config.yml'), 'title: Test\ngrades_reviews:\n  widget: site_default\n');
    writeFileSync(join(dir, 'package.json'), '{"name":"site","private":true,"hexo":{"version":""}}');
    hexo = new Hexo(dir, { silent: true });
    await hexo.init();
    // The way Hexo loads a plugin from node_modules: the file runs with a global named hexo.
    await hexo.loadPlugin(resolve(__dirname, '../dist/index.js'));
  });

  afterAll(async () => {
    await hexo.exit();
    rmSync(dir, { recursive: true, force: true });
  });

  it('renders the tag with a widget id', async () => {
    expect(await hexo.extend.tag.render('{% grades_reviews abc123 %}', {})).toBe(
      '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc123"></div>',
    );
  });

  it('renders a layout with a key and settings', async () => {
    expect(await hexo.extend.tag.render('{% grades_reviews type=grid key=gk_pub_x theme=dark %}', {})).toBe(
      '<div class="grades-widget" data-grades-widget="grid" data-key="gk_pub_x" data-theme="dark"></div>',
    );
  });

  it('uses the widget from _config.yml for a bare tag', async () => {
    expect(await hexo.extend.tag.render('{% grades_reviews %}', {})).toContain('data-widget-id="site_default"');
  });

  it('fails the build on an impossible widget id', async () => {
    await expect(hexo.extend.tag.render('{% grades_reviews a<b %}', {})).rejects.toThrow();
  });

  it('adds the loader script before </body>', () => {
    expect(hexo.extend.injector.getText('body_end', 'default')).toContain(LOADER);
  });
});

describe('register', () => {
  it('skips the loader with loader: false and throws without any widget', () => {
    const tags: Record<string, (args: string[]) => string> = {};
    const injected: string[] = [];
    plugin.register({
      config: { grades_reviews: { loader: false } },
      extend: {
        tag: { register: (name: string, fn: (args: string[]) => string) => (tags[name] = fn) },
        injector: { register: (_entry: string, value: string) => injected.push(value) },
      },
    });

    expect(injected).toEqual([]);
    expect(() => tags.grades_reviews([])).toThrow(/give a widget id/);
  });
});
