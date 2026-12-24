// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { LOADER_URL, ensureLoader, renderLoader, renderWidget, widgetAttributes } from './widget';

describe('widgetAttributes', () => {
  it('renders a saved widget', () => {
    expect(renderWidget({ widget: 'abc123' })).toBe(
      '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc123"></div>',
    );
  });

  it('renders a layout with a publishable key and settings', () => {
    expect(renderWidget({ type: 'carousel', publishableKey: 'gk_pub_x', theme: 'dark', showRatingWord: true })).toBe(
      '<div class="grades-widget" data-grades-widget="carousel" data-key="gk_pub_x" data-theme="dark" data-show-rating-word="true"></div>',
    );
  });

  it('treats a gk_ value given as widget as a key and defaults to the carousel', () => {
    expect(widgetAttributes({ widget: 'gk_pub_x' }).attributes).toEqual([
      ['data-grades-widget', 'carousel'],
      ['data-key', 'gk_pub_x'],
    ]);
  });

  it('uses a span for the pill, which sits in a line of text', () => {
    expect(widgetAttributes({ type: 'pill', key: 'gk_pub_x' }).tag).toBe('span');
  });

  it('merges options, skips false, null, objects and bad names, and keeps the first of a duplicate', () => {
    const { attributes } = widgetAttributes({
      widget: 'w1',
      min_rating: 4,
      options: { minRating: 5, count: 6, off: false, none: null, 'bad name': 'x' },
      nested: { a: 1 },
    });
    expect(attributes).toEqual([
      ['data-grades-widget', 'saved'],
      ['data-widget-id', 'w1'],
      ['data-min-rating', '4'],
      ['data-count', '6'],
    ]);
  });

  it('escapes values', () => {
    expect(renderWidget({ widget: 'w1', accent: '"><script>' })).toContain('data-accent="&quot;&gt;&lt;script&gt;"');
  });

  it('throws without a widget or key, and on impossible values', () => {
    expect(() => widgetAttributes()).toThrow(/give a widget id/);
    expect(() => widgetAttributes({ widget: 'a b' })).toThrow(/characters/);
    expect(() => widgetAttributes({ widget: 'w1', type: 'Carousel!' })).toThrow(/not a widget type/);
  });
});

describe('loader', () => {
  it('renders the script tag', () => {
    expect(renderLoader()).toBe(`<script src="${LOADER_URL}" defer></script>`);
  });

  it('adds the script once', () => {
    ensureLoader();
    ensureLoader();
    const scripts = document.querySelectorAll(`script[src="${LOADER_URL}"]`);
    expect(scripts.length).toBe(1);
    expect((scripts[0] as HTMLScriptElement).defer).toBe(true);
  });

  it('does nothing without a document', () => {
    expect(() => ensureLoader(undefined)).not.toThrow();
  });
});
